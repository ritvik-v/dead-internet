# DEAD INTERNET — Status & Roadmap

## Implemented — vertical slice v0.1 (2026-07-01)

### Engine & flow
- [x] Screen flow: boot sequence → title → morning briefing → timed shift →
      end-of-day ledger → (next day …) → epilogue
- [x] Real-time shift clock with low-time warning; unresolved cases forfeit pay
- [x] Dossier UI: PROFILE / POSTS / ACTIVITY / LIVE PROBE tabs
      (+ GUIDE tab on narrow screens)
- [x] Activity histogram (posts-by-hour), latency/volume/age metrics
- [x] Live probe system: 4 probe types, 2 sends per case, think-delay →
      typing indicator → reply; timers cancelled safely on stamp/case change
- [x] Probe replies can be **functions of game state** (used for story reactivity)
- [x] Stamp verdicts with slam animation and overlay
- [x] Delayed QA audits: 75% sample catch rate, revealed next morning;
      2 warnings then $9 fines; audit-exempt story cases
- [x] Economy: $7/case, nightly expense ledger, news ticker
- [x] Fail states: TERMINATED (5 citations), EVICTED (negative balance)
- [x] Epilogue: performance rank + two reactive story threads (June, mirror)
- [x] CRT theme (scanlines, vignette, flicker, phosphor glow) in pure CSS;
      responsive narrow-screen layout (stamps dock to bottom, guidance becomes a tab)
- [x] Minimal WebAudio SFX (boot ticks, probe ping, stamp thunk), fail-silent

### Content
- [x] 3 days / 3 bot eras with memos and rotating field guidance
- [x] 15 hand-authored cases: 8 humans (incl. 4 false-positive traps and a
      Directive 12-C gray-zone case), 7 bots (crude → v2 contradiction bots →
      one near-perfect v3), each with 4 authored probe replies
- [x] Recurring characters: June (flagged 3×) and the mirror entity
      (@mirror_stage → @second_light, reacts to your prior verdict)

### Verified
- [x] Full 3-day playthrough exercised end-to-end in-browser: ledger math,
      warning→citation flow, audit exemption, story reactivity, epilogue variants

## Known gaps / debts (small, safe to fix anytime)

- `stamp()` and other engine functions are globals; fine for the slice, but the
  engine should become a module before it grows (also makes cheating from the
  console marginally harder).
- No persistence: a refresh restarts the run (currently doubles as the only
  "retry" mechanism — intentional for now).
- No pause; the shift clock runs if the tab is backgrounded.
- Case order within a day is fixed; light shuffling (keeping story beats pinned)
  would help replays.
- The final-audit path on the epilogue screen duplicates some briefing audit
  logic; consolidate when touched next.
- Accessibility pass needed: keyboard-only play (stamp hotkeys — see below),
  `prefers-reduced-motion` for flicker/scanlines, ARIA roles on tabs/chat.

## Next steps, in recommended order

### 1. Feel & flow polish (cheap, big payoff)
- Keyboard shortcuts: `1–5` tabs, `H`/`B` stamps, `Enter` to advance screens
- Sound pass: ambient room hum, keystroke clatter under the typing indicator,
  distinct morning-citation sting
- Case-transition beat: brief "INCOMING CASE" flicker instead of an instant swap

### 2. Evidence depth (makes day 2+ skills feel earned)
- **Pin board:** pin any two posts side-by-side to compare claims — the
  contradiction hunt currently lives entirely in the player's memory
- Clickable metadata cross-checks (e.g., click a post timestamp to highlight
  that hour in the histogram)
- Per-case "notes" scratch line that persists across tab switches

### 3. Content: week two (days 4–7)
- The quota-push arc: rising case minimums, memo pressure to approve, the QA
  whistleblower thread, and a day where the *guidance itself* is wrong
- New evidence type: reply threads (conversations between the suspect and other
  accounts — some of which are also bots)
- 20+ new cases; shuffled queues with pinned story beats
- The finale: the player's own dossier reviewed from the other side

### 4. Systems expansion
- Trust score + stock ticker as real systems (wrongful-BOT lawsuits vs.
  bot-scandal headlines), feeding a bonus/ending matrix
- Free-text probes with keyword-bank scoring and era-appropriate fallback replies
- ESCALATE stamp: limited uses per day, punts a case to QA — safe but unpaid
- Run seeds + daily-challenge mode once shuffling exists

### 5. Ship & share
- Persist best runs / unlocked endings in `localStorage`
- Static hosting (it's already a static site — GitHub Pages / Netlify drop-in)
- Optional: itch.io page with a proper cover

## Explicit non-goals (for now)

- **No LLM-generated case content at runtime.** The game's craft is that every
  tell is authored and fair; generated cases can't guarantee that, and an
  AI-detection game whose bots are literally an API call is a worse joke than
  it sounds. Revisit only for a post-1.0 endless mode, heavily curated.
- No backend, no accounts, no analytics. It's a single-page game; keep it one.
- No mobile-first redesign; the narrow-screen layout is a courtesy, the game is
  designed for a desk (thematically and literally).
