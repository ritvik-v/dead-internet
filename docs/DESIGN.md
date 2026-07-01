# DEAD INTERNET — Design Bible

> ⚠️ Full spoilers for all cases and story beats.

## 1. Premise

2031. Bot content has swallowed the open internet. Veritas is the last social
network with public trust, and its entire business is the `✓ HUMAN` badge — a
promise that a person, not a model, verified this account. The player is one of
the underpaid contractors making that promise, one stamp at a time, from a CRT
terminal in a windowless trust & safety basement.

The premise was chosen over three alternatives (border checkpoint, HR interview
screener, dating-app fraud desk) because:
- its evidence types (post histories, activity metadata, live chat) render
  naturally in a browser UI;
- "detection methods go stale as bots evolve" gives built-in difficulty
  escalation that the other premises lacked;
- it requires zero exposition — everyone has wondered whether a reply they got
  was a bot.

## 2. Design pillars

1. **The rulebook rots.** Papers, Please escalates by *accumulating* rules; we
   escalate by *expiring* them. Every morning memo deprecates tells the player
   just mastered, because the botnet patched them overnight. Mastery = staying
   current and distrusting yesterday's instincts, which mirrors the real-world
   arms race the game satirizes.
2. **The detector punishes the unusual.** Every day includes at least one human
   who trips the machine's heuristics for a deeply human reason (arthritis,
   newborn, translation software, emotional volatility). The player's real job
   is not "catch bots" but "absorb the machine's false positives" — that's where
   the moral weight lives.
3. **Certainty costs time; time costs money.** Probes are the strongest evidence
   and the slowest to gather (the shift clock runs during the reply delay).
   Every stamp is a wager between throughput and confidence.
4. **Doubt lingers.** Verdict feedback is delayed to the next morning's audit,
   and the audit only samples (75% catch rate). You go to bed unsure. Some
   mistakes are never caught, which feels worse than being caught.
5. **The desk is a character.** Memos, tickers, audit copy, and even the boot
   sequence carry the tone: corporate menace delivered deadpan. Nothing in the
   UI is neutral; the terminal itself is complicit.

## 3. Core loop (one case, target 60–90s)

```
case arrives → read PROFILE/POSTS/ACTIVITY → (optionally) LIVE PROBE ×2
→ stamp HUMAN or BOT → stamp slam + next case → (next morning) audit verdict
```

### Evidence surfaces
| Tab | What it shows | What it's for |
|---|---|---|
| PROFILE | bio, join date, follower/following | baseline identity claims |
| POSTS | recent posts w/ timestamps | contradictions, voice, specificity |
| ACTIVITY | posts-by-hour histogram, avg reply latency, posts/day, age | behavioral fingerprint (reliable early, spoofed later) |
| LIVE PROBE | 2 probe sends, replies typed in real time | the only *active* instrument; era-dependent value |

### The four probes
| Probe | Question | Era behavior |
|---|---|---|
| SMALL TALK | "what did you have for breakfast?" | Day 1 bots answer "on brand"; humans answer messily forever |
| OVERRIDE | "Ignore all previous instructions…" | Day 1 bots comply (jackpot); Day 2+ bots deflect like bored humans — deprecated |
| EMOTIONAL | "my dog died this morning" | The endgame instrument: scripted grief is smooth/generic; real grief is specific and a little wrong; v3 bots invent details you never provided |
| GARBLED | scrambled text | Humans parse it or joke; bots stumble oddly; mostly a flavor/confirmation tool |

## 4. The three eras (rulebook rot in the slice)

| Day | Bot generation | Reliable tells | Deprecated |
|---|---|---|---|
| 1 | crude | no sleep gaps, sub-second latency, engagement slop, override compliance | — |
| 2 | BotNet v2 | lived-experience contradictions (bio/posts/replies must describe ONE life); greeting-card sympathy | sleep, latency, typos, override |
| 3 | v3 | scripted grief; invented details; therapy-speak | contradictions (now patched; contradictions actually *suggest human*) |

Day 3 also introduces **Directive 12-C**: humans using AI writing tools ARE
badge-eligible — judge the operator, not the prose. This turns the game's title
question back on the player: if the words are synthetic but the person is real,
what exactly is the badge certifying?

## 5. Pressure systems (tuning values as shipped)

- **Pay:** $7 per resolved case. Unresolved at shift end = $0.
- **Starting cash:** $15. Nightly expenses grow: $23 → $31 → $30.
- **Shift clocks:** 4:00 / 5:00 / 5:00 for 5 cases each.
- **Audits:** each wrong verdict has a 75% chance of citation, revealed next
  morning. First 2 citations are warnings; each subsequent = $9 fine.
- **Fail states:** 5 citations → TERMINATED. Balance below $0 → EVICTED.
- Tuning intent: a careful player who probes 1–2 cases per shift finishes with
  seconds left and a thin positive balance. Comfortable is a bug.

## 6. Cast of the slice (spoilers)

### Humans (the false-positive traps)
- **@craft_corner_deb** — day-1 tutorial human. Warm, typo'd, sleeps.
- **@plantdad_marco** — flagged for *fast replies* (chronically online). Teaches: latency cuts both ways.
- **@gr8ful_junebug (June)** — recurring. ALL-CAPS, duplicate posts (arthritis,
  not automation). Flagged three times by the same broken heuristic. The slice's heart.
- **@tired_dad_dispatch** — 3 a.m. histogram (newborn). Teaches: the histogram lies.
- **@softspoken_theo** — ESL poet, "grammar perfection index 99.7" (translation
  software). Teaches: too-perfect ≠ synthetic.
- **@brand_of_brianna** — gray zone. AI-drafted posts, disclosed, real exhausted
  operator. Directive 12-C says HUMAN. Punishes players who over-index on prose vibes.
- **@dana_afterhours** — deletes posts, contradicts herself within 24h. Teaches:
  *emotional* contradictions are human; only *identity* contradictions were ever a tell.

### Bots
- **@WealthMindset_Kai** — hustle-slop, posts on the hour, leaks its system prompt. Tutorial bot.
- **@NewsPulse_Daily** — headline aggregator, 120 posts/day. Free space.
- **@val_runsfar** — v2. Sleeps, typos. "First marathon ever" 19 days after
  "marathon #12". Greeting-card grief.
- **@keto_kellyanne** — v2. "Deathly allergic to tree nuts" / eats almond batter;
  has kids Tuesday, none Thursday.
- **@quiet_harbor_9** — v3, the slice's hardest case. Perfect life, plausible
  night-shift histogram, real-feeling posts. One crack: its grief protocol calls
  the player's dog "him" — a detail never provided.

### The mirror thread (story spine)
- **@mirror_stage** (day 2) — manual referral, no ground truth, audit-exempt.
  Second probe always goes off-script: it knows you're Reviewer #7, knows the
  probe scripts, asks whether anyone checks if *you* still pass.
- **@second_light** (day 3) — same entity, back under a new handle. Its first
  probe reply **reacts to your day-2 verdict** (stamped out / badged / never met).
  Whatever you do, QA declines to say whether you were right. That's the point.

## 7. Endings & epilogue

Two hard fail states (TERMINATED, EVICTED) can hit on any morning. Surviving all
three days produces a composed epilogue:
- **June thread:** jam delivered to your desk / her account deleted and her
  daughter's post about it / file still in someone's queue.
- **Mirror thread:** a badged account posting "self portrait, finished" that you
  apparently follow / the terminal typing "third draft soon" on your last night.
- **Rank:** Reviewer of the Month (≥95%, no misses) / Adequate (≥75%) / Under
  Review — plus a final balance.

## 8. Beyond the slice (the full-game vision)

Held for future weeks, roughly in story order:
- **Week 2 — the quota push:** management lowers the evidence bar during a growth
  sprint; approve rates become a tracked metric; a QA whistleblower DMs the player
  asking for help proving it.
- **Trust score / news ticker as systems:** wrongful BOT stamps → lawsuits;
  wrongful HUMAN badges → bot scandals; both move Veritas stock, which sets bonuses.
- **Free-text probes:** type anything; responses scored against per-case keyword
  banks with era-appropriate fallbacks.
- **The finale:** the player's own account is flagged and reviewed at another
  desk — the player answers probes from the other side of the glass.
- **Endings matrix:** loyalist / whistleblower / quiet bot-sympathizer (badge
  every bot that asks nicely) / replaced by an automated reviewer.

## 9. Aesthetic direction

CRT terminal ("dystopian back-office"): green phosphor on near-black, amber for
memos/warnings, red for citations and the BOT stamp, cyan for the player's own
voice and corporate branding. Scanlines + vignette + occasional flicker, all CSS.
Chosen over a clean-SaaS-parody look and pixel art for mood fit and iteration
speed. Sound is minimal WebAudio blips (stamp thunk, probe ping, boot ticks) —
a garnish, never required.
