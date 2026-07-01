# DEAD INTERNET

*A verification desk simulator. Papers, Please for the age of bots.*

The year is 2031. **Veritas** is the last social network anyone trusts, because every
`✓ HUMAN` badge on it was granted by a person. That person is you: **Reviewer #7**,
contract tier, no benefits.

Flagged accounts arrive at your desk. You read their posts, study their activity
patterns, interrogate them in live chat — and stamp **HUMAN** or **BOT**. You're paid
per case. You're fined per mistake. And the bots get better every single day.

---

## Running the game

No build step, no dependencies. It's plain HTML/CSS/JS.

```sh
# from the project root, any static file server works:
npx serve .
# or
python3 -m http.server 8000
```

Then open the printed URL in a browser. (Opening `index.html` directly from disk
also works in most browsers, since there are no fetches or modules.)

## How to play

Each in-game day has three phases:

1. **Morning briefing** — read the memo and the day's *field guidance*, and receive
   the overnight QA audit of yesterday's verdicts (citations arrive a day late, so
   doubt lingers on every stamp).
2. **The shift** — a real-time timed queue of flagged accounts. For each case, work
   the dossier tabs:
   - **PROFILE** — bio, join date, follower ratio.
   - **POSTS** — recent post history. Read closely; fabricated lives leak at the seams.
   - **ACTIVITY** — posts-by-hour histogram, average reply latency, posts per day.
   - **LIVE PROBE** — send up to **2** probe messages and watch the account type back
     in real time. Four probes are available: small talk, a prompt-injection override,
     grief bait, and garbled text. Probes are powerful but slow — the shift clock keeps
     running while you wait for a reply.

   Then stamp **✓ HUMAN** or **✗ BOT**. Unresolved cases at shift end earn nothing.
3. **The ledger** — collect pay ($7 per resolved case), lose it to rent, groceries,
   and school fees. Go broke and you're evicted. Collect five citations and you're
   terminated.

**The central rule of the game: yesterday's rulebook is today's trap.** Detection
methods that worked on Monday are deprecated by Wednesday, because the bots patch
themselves. Read every memo.

## Design in one paragraph

The game borrows Papers, Please's skeleton — one desk, an escalating rulebook,
quotas versus conscience — but inverts its knowledge curve: instead of rules
*accumulating*, they **rot**. Each day's memo deprecates the previous day's tells
(sleep gaps, reply latency, prompt-injection compliance) and forces a subtler read
(lived-experience contradictions, then scripted grief). Meanwhile, real humans keep
tripping the machine's heuristics — the arthritic grandmother who double-posts, the
new dad posting at 3 a.m., the ESL poet whose translation software writes "too
perfect" grammar — so the pressure is never just *catch the bots*; it's *don't
punish people for being unusual*. Full design rationale lives in
[docs/DESIGN.md](docs/DESIGN.md).

## Project structure

```
index.html   — shell: CRT frame + script tags
style.css    — CRT terminal theme (scanlines, phosphor glow) + all screens
data.js      — ALL content: 15 hand-authored cases, probes, day configs, tuning constants
game.js      — engine: state, screen flow, shift clock, probe scheduling, audits, endings
docs/        — design bible, roadmap, case-authoring guide
.claude/launch.json — dev-server config for Claude Code's preview panel
```

The engine/content split is deliberate: **adding a new case or a new day requires
touching only `data.js`** (see [docs/CASE_AUTHORING.md](docs/CASE_AUTHORING.md)).

## Documentation

| Doc | What it covers |
|---|---|
| [docs/DESIGN.md](docs/DESIGN.md) | Full design bible: pillars, systems, story arcs, endings |
| [docs/ROADMAP.md](docs/ROADMAP.md) | What's implemented in v0.1 and what's next |
| [docs/CASE_AUTHORING.md](docs/CASE_AUTHORING.md) | How to write new cases (schema + craft guide) |

> ⚠️ **Spoilers:** all three docs discuss case tells and story beats openly.
> Play the slice once before reading.

## Status

**Vertical slice v0.1** — 3 days, 15 cases, complete core loop, two fail states,
reactive story thread, epilogue. See [docs/ROADMAP.md](docs/ROADMAP.md).
