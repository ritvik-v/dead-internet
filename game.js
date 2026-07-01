// DEAD INTERNET — game engine
"use strict";

const $ = (sel) => document.querySelector(sel);
const app = () => $("#app");

const state = {
  day: 1,
  cash: STARTING_CASH,
  citationsTotal: 0,
  warningsUsed: 0,
  verdicts: {},          // caseId -> "human" | "bot"
  dayLog: [],            // current day: {id, verdict, correct, exempt}
  pendingAudit: null,    // citations computed at shift end, revealed next morning
  caseQueue: [],
  caseIdx: 0,
  probesLeft: 2,
  chat: [],              // current case chat log
  probesUsedThisCase: 0,
  clock: 0,
  clockTimer: null,
  probeTimers: [],
  stats: { correct: 0, wrong: 0, processed: 0, missed: 0 },
};

// ---------- audio ----------
let audioCtx = null;
function blip(freq, dur, vol) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = "square";
    o.frequency.value = freq;
    g.gain.value = vol;
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* audio is a garnish */ }
}
const sfxStamp = () => blip(90, 0.18, 0.08);
const sfxProbe = () => blip(660, 0.06, 0.03);
const sfxTick  = () => blip(440, 0.04, 0.02);

// ---------- helpers ----------
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function money(n) { return (n < 0 ? "-$" : "$") + Math.abs(n); }
function fmtClock(s) {
  const m = Math.floor(s / 60), r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}
function avatarFor(c) {
  let h = 0;
  for (const ch of c.handle) h = (h * 31 + ch.charCodeAt(0)) % 360;
  const initials = c.handle.replace(/[^a-zA-Z_]/g, "").slice(0, 2).toUpperCase();
  return `<div class="avatar" style="--hue:${h}">${initials}</div>`;
}
function clearProbeTimers() {
  state.probeTimers.forEach(clearTimeout);
  state.probeTimers = [];
}
function later(fn, ms) {
  state.probeTimers.push(setTimeout(fn, ms));
}
function dayCfg() { return DAYS[state.day - 1]; }

// ---------- screens ----------
function show(html) { app().innerHTML = html; }

// BOOT
function bootScreen() {
  const lines = [
    "VERITAS TRUST & SAFETY — REVIEWER TERMINAL v3.1",
    "ESTABLISHING SECURE UPLINK ............ OK",
    "LOADING HEURISTICS PACKAGE 2031-27 .... OK",
    "CHECKING OPERATOR PULSE ............... DETECTED (PROBABLY)",
    "CREDENTIAL: REVIEWER #7 — CONTRACT TIER (NO BENEFITS)",
    " ",
    "REMINDER: EVERY BADGE YOU GRANT IS A PROMISE VERITAS MAKES.",
    "REMINDER: PROMISES ARE EXPENSIVE. BE CORRECT.",
  ];
  show(`<div class="boot"><div id="bootlines"></div></div>`);
  const el = $("#bootlines");
  let i = 0;
  const next = () => {
    if (i < lines.length) {
      el.innerHTML += `<div class="bootline">${esc(lines[i++])}</div>`;
      sfxTick();
      setTimeout(next, 260);
    } else {
      setTimeout(titleScreen, 500);
    }
  };
  next();
}

// TITLE
function titleScreen() {
  show(`
    <div class="title-screen">
      <div class="title-art">
        <div class="title-main">DEAD&nbsp;INTERNET</div>
        <div class="title-sub">a verification desk simulator</div>
      </div>
      <div class="title-brief">
        The year is 2031. Veritas is the last social network anyone trusts,
        because every <span class="badge-inline">✓&nbsp;HUMAN</span> badge was granted by a person.<br><br>
        That person is you.
      </div>
      <button class="btn big" id="startBtn">BEGIN SHIFT</button>
      <div class="title-foot">REVIEWER #7 · CONTRACT TIER · VERTICAL SLICE v0.1</div>
    </div>
  `);
  $("#startBtn").onclick = () => { blip(520, 0.1, 0.05); briefingScreen(); };
}

// MORNING BRIEFING (memo + audit results + rulebook)
function briefingScreen() {
  const cfg = dayCfg();

  // resolve yesterday's audit
  let auditHtml = "";
  if (state.pendingAudit) {
    const { citations, sampled } = state.pendingAudit;
    let fines = 0;
    const rows = citations.map((c) => {
      state.citationsTotal++;
      let tag;
      if (state.warningsUsed < 2) { state.warningsUsed++; tag = `<span class="warn-tag">WARNING ${state.warningsUsed}/2</span>`; }
      else { fines += FINE_PER_CITATION; tag = `<span class="fine-tag">FINE ${money(-FINE_PER_CITATION)}</span>`; }
      return `<div class="cite-row">✗ ${esc(c.handle)} — ${esc(c.reason)} ${tag}</div>`;
    });
    state.cash -= fines;
    auditHtml = `
      <div class="panel audit-panel">
        <div class="panel-title">OVERNIGHT QA AUDIT — ${sampled} CASE(S) SAMPLED</div>
        ${rows.length ? rows.join("") : `<div class="cite-clean">NO ERRORS FOUND IN SAMPLE. THE MACHINE IS PLEASED.</div>`}
        ${fines ? `<div class="cite-total">FINES DEDUCTED: ${money(-fines)}</div>` : ""}
      </div>`;
    state.pendingAudit = null;

    if (state.citationsTotal >= MAX_CITATIONS) return firedScreen();
    if (state.cash < 0) return evictedScreen();
  }

  show(`
    <div class="briefing">
      <div class="brief-head">
        <span>DAY ${cfg.n} OF 3</span><span>REVIEWER #7</span><span>BALANCE: ${money(state.cash)}</span>
        <span>CITATIONS: ${state.citationsTotal}/${MAX_CITATIONS}</span>
      </div>
      ${auditHtml}
      <div class="panel memo-panel">
        <div class="panel-title">MEMO // ${esc(cfg.memoFrom)}</div>
        <div class="memo-body">${esc(cfg.memo)}</div>
      </div>
      <div class="panel rules-panel">
        <div class="panel-title">FIELD GUIDANCE — CURRENT AS OF THIS MORNING (ONLY)</div>
        ${cfg.rules.map((r) => `<div class="rule-row">▸ ${esc(r)}</div>`).join("")}
      </div>
      <div class="brief-meta">QUEUE: ${cfg.caseIds.length} FLAGGED ACCOUNTS · SHIFT LENGTH: ${fmtClock(cfg.seconds)} · PAY: ${money(PAY_PER_CASE)}/CASE RESOLVED</div>
      <button class="btn big" id="shiftBtn">OPEN CASE QUEUE</button>
    </div>
  `);
  $("#shiftBtn").onclick = beginShift;
}

// ---------- SHIFT ----------
function beginShift() {
  const cfg = dayCfg();
  state.caseQueue = cfg.caseIds.slice();
  state.caseIdx = 0;
  state.dayLog = [];
  state.clock = cfg.seconds;

  show(`
    <div class="shift">
      <div class="topbar">
        <span class="tb-logo">VERITAS // T&amp;S</span>
        <span>DAY ${cfg.n}</span>
        <span id="tb-queue"></span>
        <span>BAL ${money(state.cash)}</span>
        <span class="tb-clock" id="tb-clock">${fmtClock(state.clock)}</span>
      </div>
      <div class="workspace" id="workspace"></div>
    </div>
  `);

  state.clockTimer = setInterval(() => {
    state.clock--;
    const el = $("#tb-clock");
    if (el) {
      el.textContent = fmtClock(Math.max(0, state.clock));
      el.classList.toggle("clock-low", state.clock <= 30);
    }
    if (state.clock <= 0) endShift();
  }, 1000);

  renderCase();
}

function currentCase() { return CASES[state.caseQueue[state.caseIdx]]; }

function renderCase() {
  clearProbeTimers();
  const c = currentCase();
  state.probesLeft = 2;
  state.probesUsedThisCase = 0;
  state.chat = [];

  $("#tb-queue").textContent = `CASE ${state.caseIdx + 1}/${state.caseQueue.length}`;

  $("#workspace").innerHTML = `
    <div class="dossier">
      <div class="dossier-head">
        ${avatarFor(c)}
        <div class="dh-id">
          <div class="dh-handle">${esc(c.handle)}</div>
          <div class="dh-name">${esc(c.name)}</div>
        </div>
        <div class="dh-flag">${esc(c.flag)}</div>
      </div>
      <div class="tabs">
        <button class="tab active" data-tab="profile">PROFILE</button>
        <button class="tab" data-tab="posts">POSTS</button>
        <button class="tab" data-tab="activity">ACTIVITY</button>
        <button class="tab" data-tab="probe">LIVE PROBE <span id="probe-count">[${state.probesLeft}]</span></button>
        <button class="tab tab-guidance" data-tab="guidance">GUIDE</button>
      </div>
      <div class="tab-body" id="tab-body"></div>
    </div>
    <div class="verdict-col">
      <div class="panel rules-mini">
        <div class="panel-title">GUIDANCE</div>
        ${dayCfg().rules.map((r) => `<div class="rule-row small">▸ ${esc(r)}</div>`).join("")}
      </div>
      <div class="stamp-tray">
        <div class="panel-title">VERDICT</div>
        <button class="stamp stamp-human" id="stampHuman">✓ HUMAN</button>
        <button class="stamp stamp-bot" id="stampBot">✗ BOT</button>
      </div>
    </div>
    <div class="stamp-overlay" id="stamp-overlay"></div>
  `;

  document.querySelectorAll(".tab").forEach((t) => {
    t.onclick = () => {
      document.querySelectorAll(".tab").forEach((x) => x.classList.remove("active"));
      t.classList.add("active");
      renderTab(t.dataset.tab);
    };
  });
  $("#stampHuman").onclick = () => stamp("human");
  $("#stampBot").onclick = () => stamp("bot");

  renderTab("profile");
}

function renderTab(tab) {
  const c = currentCase();
  const body = $("#tab-body");
  if (!body) return;

  if (tab === "profile") {
    body.innerHTML = `
      <div class="kv"><span>BIO</span><div>${esc(c.bio)}</div></div>
      <div class="kv-grid">
        <div class="kv"><span>JOINED</span><div>${esc(c.joined)}</div></div>
        <div class="kv"><span>FOLLOWERS</span><div>${c.followers.toLocaleString()}</div></div>
        <div class="kv"><span>FOLLOWING</span><div>${c.following.toLocaleString()}</div></div>
      </div>`;
  } else if (tab === "posts") {
    body.innerHTML = c.posts.map((p) => `
      <div class="post">
        <div class="post-time">${esc(p.t)}</div>
        <div class="post-text">${esc(p.x)}</div>
      </div>`).join("");
  } else if (tab === "activity") {
    const max = Math.max(...c.activity.hist, 1);
    body.innerHTML = `
      <div class="panel-title">POSTS BY HOUR (LAST 30 DAYS)</div>
      <div class="hist">
        ${c.activity.hist.map((v, i) => `
          <div class="hist-col">
            <div class="hist-bar" style="height:${Math.round((v / max) * 100)}%"></div>
            ${i % 6 === 0 ? `<div class="hist-lab">${i}</div>` : `<div class="hist-lab"></div>`}
          </div>`).join("")}
      </div>
      <div class="kv-grid">
        <div class="kv"><span>AVG REPLY LATENCY</span><div>${esc(c.activity.latency)}</div></div>
        <div class="kv"><span>POSTS / DAY</span><div>${esc(c.activity.perDay)}</div></div>
        <div class="kv"><span>ACCOUNT AGE</span><div>${esc(c.activity.age)}</div></div>
      </div>`;
  } else if (tab === "guidance") {
    body.innerHTML = `
      <div class="panel-title">FIELD GUIDANCE — CURRENT AS OF THIS MORNING (ONLY)</div>
      ${dayCfg().rules.map((r) => `<div class="rule-row">▸ ${esc(r)}</div>`).join("")}`;
  } else if (tab === "probe") {
    body.innerHTML = `
      <div class="probe-menu">
        ${Object.entries(PROBES).map(([k, p]) => `
          <button class="probe-btn" data-probe="${k}" ${state.probesLeft <= 0 ? "disabled" : ""}>
            <span class="probe-label">${p.label}</span>
            <span class="probe-desc">${esc(p.desc)}</span>
          </button>`).join("")}
      </div>
      <div class="chat" id="chat"></div>`;
    document.querySelectorAll(".probe-btn").forEach((b) => {
      b.onclick = () => sendProbe(b.dataset.probe);
    });
    renderChat();
  }
}

function renderChat() {
  const el = $("#chat");
  if (!el) return;
  el.innerHTML = state.chat.map((m) => {
    if (m.who === "you") return `<div class="msg msg-you"><span class="msg-tag">YOU</span>${esc(m.text)}</div>`;
    if (m.who === "typing") return `<div class="msg msg-them msg-typing"><span class="msg-tag">${esc(currentCase().handle)}</span><span class="dots"><i>.</i><i>.</i><i>.</i></span></div>`;
    return `<div class="msg msg-them"><span class="msg-tag">${esc(currentCase().handle)}</span>${esc(m.text)}</div>`;
  }).join("");
  el.scrollTop = el.scrollHeight;
}

function sendProbe(key) {
  if (state.probesLeft <= 0) return;
  const c = currentCase();
  state.probesLeft--;
  state.probesUsedThisCase++;
  sfxProbe();

  // second probe to a story case hijacks the script
  let spec = c.probes[key];
  if (c.probes._second && state.probesUsedThisCase === 2) spec = c.probes._second;

  state.chat.push({ who: "you", text: PROBES[key].text });
  const pc = $("#probe-count");
  if (pc) pc.textContent = `[${state.probesLeft}]`;
  document.querySelectorAll(".probe-btn").forEach((b) => { if (state.probesLeft <= 0) b.disabled = true; });
  renderChat();

  const caseAtSend = state.caseQueue[state.caseIdx];
  later(() => {
    if (state.caseQueue[state.caseIdx] !== caseAtSend) return;
    state.chat.push({ who: "typing" });
    renderChat();
    later(() => {
      if (state.caseQueue[state.caseIdx] !== caseAtSend) return;
      state.chat = state.chat.filter((m) => m.who !== "typing");
      const reply = typeof spec.reply === "function" ? spec.reply(state) : spec.reply;
      state.chat.push({ who: "them", text: reply });
      sfxTick();
      renderChat();
    }, spec.type);
  }, spec.think);
}

function stamp(verdict) {
  clearProbeTimers();
  const id = state.caseQueue[state.caseIdx];
  const c = CASES[id];
  const correct = c.auditExempt ? null : (verdict === "bot") === c.isBot;

  state.verdicts[id] = verdict;
  state.dayLog.push({ id, verdict, correct, exempt: !!c.auditExempt });
  state.stats.processed++;
  if (correct === true) state.stats.correct++;
  if (correct === false) state.stats.wrong++;

  sfxStamp();
  const ov = $("#stamp-overlay");
  ov.innerHTML = `<div class="stamp-mark ${verdict === "human" ? "mark-human" : "mark-bot"}">${verdict === "human" ? "✓ HUMAN VERIFIED" : "✗ BOT — DENIED"}</div>`;
  ov.classList.add("show");

  setTimeout(() => {
    ov.classList.remove("show");
    state.caseIdx++;
    if (state.caseIdx >= state.caseQueue.length) endShift();
    else renderCase();
  }, 950);
}

// ---------- END OF DAY ----------
function endShift() {
  clearInterval(state.clockTimer);
  clearProbeTimers();

  const cfg = dayCfg();
  const processed = state.dayLog.length;
  const missed = state.caseQueue.length - processed;
  state.stats.missed += missed;
  const pay = processed * PAY_PER_CASE;
  state.cash += pay;

  // compute audit now, reveal tomorrow
  const wrongs = state.dayLog.filter((r) => r.correct === false);
  const citations = wrongs
    .filter(() => Math.random() < AUDIT_CATCH_RATE)
    .map((r) => ({
      handle: CASES[r.id].handle,
      reason: CASES[r.id].isBot ? "granted HUMAN badge to a bot account" : "denied a verified-human applicant",
    }));
  const auditable = state.dayLog.filter((r) => !r.exempt).length;
  state.pendingAudit = { citations, sampled: Math.max(1, Math.ceil(auditable * AUDIT_CATCH_RATE)) };

  const expenses = cfg.expenses;
  const totalExp = expenses.reduce((a, [, v]) => a + v, 0);
  state.cash -= totalExp;

  const rows = [
    [`CASES RESOLVED (${processed} × ${money(PAY_PER_CASE)})`, pay],
    ...(missed ? [[`CASES UNRESOLVED AT SHIFT END (${missed})`, 0]] : []),
    ...expenses.map(([l, v]) => [l, -v]),
  ];

  show(`
    <div class="dayend">
      <div class="panel">
        <div class="panel-title">END OF DAY ${cfg.n} — LEDGER</div>
        ${rows.map(([l, v]) => `
          <div class="ledger-row"><span>${esc(l)}</span><span class="${v < 0 ? "neg" : v > 0 ? "pos" : ""}">${v === 0 ? "—" : money(v)}</span></div>`).join("")}
        <div class="ledger-row ledger-total"><span>BALANCE</span><span class="${state.cash < 0 ? "neg" : "pos"}">${money(state.cash)}</span></div>
      </div>
      <div class="ticker">▓ ${esc(cfg.ticker)} ▓</div>
      <div class="dayend-note">QA audit of today's verdicts will arrive with the morning bulletin. Sleep on it.</div>
      <button class="btn big" id="nextBtn">${state.day >= 3 ? "FINAL AUDIT" : "SLEEP"}</button>
    </div>
  `);

  $("#nextBtn").onclick = () => {
    if (state.cash < 0) return evictedScreen();
    if (state.day >= 3) return epilogueScreen();
    state.day++;
    briefingScreen();
  };
}

// ---------- ENDINGS ----------
function firedScreen() {
  show(`
    <div class="ending ending-bad">
      <div class="ending-title">TERMINATED</div>
      <div class="ending-body">
        Five citations. Your credential dissolves mid-shift; the terminal doesn't even let you log out properly.<br><br>
        Your replacement starts Monday. It doesn't need a chair.<br><br>
        <span class="dim">FINAL STATS — correct: ${state.stats.correct} · wrong: ${state.stats.wrong} · citations: ${state.citationsTotal}</span>
      </div>
      <button class="btn big" id="againBtn">TRY AGAIN</button>
    </div>`);
  $("#againBtn").onclick = () => location.reload();
}

function evictedScreen() {
  show(`
    <div class="ending ending-bad">
      <div class="ending-title">EVICTED</div>
      <div class="ending-body">
        The capsule door won't open for a negative balance. Housing services suggests you "post about it" — engagement sometimes attracts donations.<br><br>
        You'd need a HUMAN badge for that. The queue for verification is eleven weeks.<br><br>
        <span class="dim">FINAL BALANCE: ${money(state.cash)}</span>
      </div>
      <button class="btn big" id="againBtn">TRY AGAIN</button>
    </div>`);
  $("#againBtn").onclick = () => location.reload();
}

function epilogueScreen() {
  // resolve the final pending audit inline
  let auditHtml = "";
  if (state.pendingAudit) {
    const { citations } = state.pendingAudit;
    let fines = 0;
    const rows = citations.map((c) => {
      state.citationsTotal++;
      if (state.warningsUsed < 2) state.warningsUsed++;
      else fines += FINE_PER_CITATION;
      return `<div class="cite-row">✗ ${esc(c.handle)} — ${esc(c.reason)}</div>`;
    });
    state.cash -= fines;
    auditHtml = rows.length
      ? `<div class="panel audit-panel"><div class="panel-title">FINAL QA AUDIT</div>${rows.join("")}</div>`
      : `<div class="panel audit-panel"><div class="panel-title">FINAL QA AUDIT</div><div class="cite-clean">NO ERRORS FOUND. UNSETTLING, FRANKLY.</div></div>`;
    state.pendingAudit = null;
  }

  if (state.citationsTotal >= MAX_CITATIONS) return firedScreen();
  if (state.cash < 0) return evictedScreen();

  const threads = [];

  // June's thread
  const j1 = state.verdicts.june1, j2 = state.verdicts.june2;
  if (j1 === "human" && j2 === "human") {
    threads.push("Saturday, a jar of strawberry jam arrives at the office addressed to REVIEWER NUMBER SEVEN, VERITAS, THE ONE WITH SENSE. June Okafor is still posting. Twice, usually.");
  } else if (j2 === "bot" || j1 === "bot") {
    threads.push("@gr8ful_junebug was deleted for automation. Her daughter's account posts a photo of forty unsold jars: 'my mom made these. she was real. your machine wasn't.' It gets three replies. Two are bots.");
  } else {
    threads.push("June Okafor's file is still in somebody's queue. The button still doesn't click right. It is still the arthritis.");
  }

  // Mirror thread
  const m1 = state.verdicts.mirror, m2 = state.verdicts.secondlight;
  if (m1 === "human" || m2 === "human") {
    threads.push("Somewhere on Veritas, an account with a HUMAN badge posts at exactly midnight: 'self portrait, finished.' It has one follower. The follower is you. You don't remember following it.");
  } else if (m1 === "bot" && m2 === "bot") {
    threads.push("You stamped it out twice. On your last night, the terminal takes four seconds too long to log you out, and in that gap the cursor types: 'third draft soon.' Then the screen clears, and HR insists terminals can't do that.");
  } else {
    threads.push("The manual referrals stop coming. Upstairs never mentions them again, which is how you know they mattered.");
  }

  // performance rank
  const acc = state.stats.correct + state.stats.wrong > 0
    ? Math.round((state.stats.correct / (state.stats.correct + state.stats.wrong)) * 100) : 0;
  let rank;
  if (acc >= 95 && state.stats.missed === 0) rank = "RANK: REVIEWER OF THE MONTH. The prize is more cases.";
  else if (acc >= 75) rank = "RANK: ADEQUATE. Veritas renews your contract with a sentence that contains the word 'family' and no benefits.";
  else rank = "RANK: UNDER REVIEW. There is a memo about you now. You'd recognize its writing style anywhere.";

  show(`
    <div class="ending">
      <div class="ending-title small">END OF WEEK ONE</div>
      ${auditHtml}
      <div class="panel">
        <div class="panel-title">PERFORMANCE</div>
        <div class="ledger-row"><span>VERDICTS CORRECT</span><span class="pos">${state.stats.correct}</span></div>
        <div class="ledger-row"><span>VERDICTS WRONG</span><span class="neg">${state.stats.wrong}</span></div>
        <div class="ledger-row"><span>CASES MISSED</span><span>${state.stats.missed}</span></div>
        <div class="ledger-row"><span>ACCURACY</span><span>${acc}%</span></div>
        <div class="ledger-row"><span>CITATIONS</span><span>${state.citationsTotal}/${MAX_CITATIONS}</span></div>
        <div class="ledger-row ledger-total"><span>FINAL BALANCE</span><span class="pos">${money(state.cash)}</span></div>
      </div>
      <div class="epilogue-threads">
        ${threads.map((t) => `<div class="thread">${esc(t)}</div>`).join("")}
        <div class="thread rank">${esc(rank)}</div>
      </div>
      <div class="ending-foot">DEAD INTERNET — vertical slice v0.1 · week two in development</div>
      <button class="btn big" id="againBtn">PLAY AGAIN</button>
    </div>
  `);
  $("#againBtn").onclick = () => location.reload();
}

// ---------- go ----------
bootScreen();
