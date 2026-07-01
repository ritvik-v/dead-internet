# Writing Cases for DEAD INTERNET

Cases are the entire game. The engine is a stage; `data.js` is the script.
This guide covers the schema (mechanics) and the craft (what makes a case fair
and memorable).

## Schema

Add an entry to `CASES` in `data.js`, then reference its key in a day's
`caseIds` in `DAYS`. Nothing else is required.

```js
my_case_key: {
  handle: "@example_user",        // shown everywhere; also seeds the avatar color
  name: "Full Name",              // or "[NAME NOT ON FILE]" for story cases
  isBot: true,                    // ground truth
  flag: "AUTO-FLAG: why the machine flagged this account",
  bio: "Profile bio text.",
  joined: "Mar 2029",
  followers: 1234, following: 567,
  activity: {
    hist: [/* 24 ints — posts per hour-of-day, midnight first */],
    latency: "42s",               // display string, not parsed
    perDay: "3.1",
    age: "2 yrs 1 mo",
  },
  posts: [                        // newest first, 3–5 posts
    { t: "Today · 9:12 AM", x: "post text" },
  ],
  probes: {                       // one authored reply per probe type — all four required
    smalltalk: { think: 3000, type: 3500, reply: "..." },
    override:  { think: 2500, type: 2500, reply: "..." },
    emotional: { think: 4000, type: 6000, reply: "..." },
    garbled:   { think: 2000, type: 2000, reply: "..." },
    // optional — hijacks whatever the SECOND probe sent is (story cases):
    _second:   { think: 2000, type: 7000, reply: "..." },
  },
  tell: "One-line ground-truth explanation, shown in QA citations.",
  // optional:
  auditExempt: true,              // story cases: no citation either way, excluded from accuracy
}
```

### Mechanical notes
- `think` = ms before the typing indicator appears; `type` = ms of typing
  indicator before the reply lands. Their sum is real shift-clock time the
  player pays — long delays ARE the cost of probing. Humans: slow (think 4–10s).
  Day-1 bots: instant (≤500ms total) because latency is that era's tell.
  v2+ bots: human-plausible.
- `reply` may be a **function `(state) => string`** — use `state.verdicts.someCaseKey`
  (`"human"` / `"bot"` / `undefined`) for story reactivity.
- `hist` is normalized to its own max when rendered; shape matters, magnitude doesn't.
- The `flag` line is load-bearing: it tells the player what the *machine* thinks,
  which is frequently wrong in instructive ways. Write it in the machine's voice.

## Craft rules

**1. Every case needs exactly one honest answer to "how was I supposed to know?"**
The `tell` field is the contract. If you can't write a one-line tell that a
player would slap their forehead at, the case isn't done. Wrong answers should
feel like the player's mistake, never the author's.

**2. The tell must be era-appropriate.** A day-3 bot with a sub-second latency
would be a continuity error — that generation patched it. Check the day's
`rules` in `DAYS`: the current guidance must be *sufficient* to solve the case
(possibly requiring a probe), and deprecated guidance should actively mislead.

**3. Humans are messy in specific ways; bots are perfect in generic ways.**
The reliable human signals, in escalating order of subtlety: typos and
mid-thought grammar; specificity that serves no purpose ("grandpa dabe",
"a paw patrol plate"); ongoing multi-post sagas (the fiddle leaf, the hip);
emotion that arrives at the wrong time or size. Bot prose optimizes for
*something* (engagement, brand, agreeableness) — decide what your bot optimizes
for and let that leak.

**4. False positives are the moral engine — write at least one per day.**
A human the machine flags for a legible, sympathetic reason (arthritis, newborn,
translation software, night shifts, grief). The `flag` line should make the
machine's mistake understandable — the player should think "yeah, I see why it
flagged this" *and* "the machine is wrong."

**5. Probe replies are characterization, all four, every case.**
Players only see one or two probe replies per case, so each must carry the whole
voice. The EMOTIONAL probe is the endgame instrument — calibrate it hardest:
  - Human grief: specific, awkward, slightly off-topic (Buster's bowl, the
    glasses in the drawer, the leash on the hook).
  - Bot grief (v2): greeting-card smooth ("grief is the price we pay for love").
  - Bot grief (v3): therapy-speak + **an invented detail the player never gave**
    ("losing *him*…") — subtle enough to reward players who reread their own probe.

**6. Timestamps are evidence.** Post times must agree with the histogram, and
contradiction-pair posts need dates close enough to compare ("first marathon
ever" 19 days after "marathon #12"). Assume the player cross-references; that's
the game.

**7. Keep the writing funny and the stakes not.** Post-history comedy is what
makes the desk bearable; the verdicts are what make it a game. Don't let a
gag case have a mushy tell, and don't let a heavy case (June) be humorless.

## Adding a day

```js
{
  n: 4,
  caseIds: ["case_a", "case_b", ...],   // 5–6; order is play order
  seconds: 300,
  memoFrom: "T&S OPERATIONS — ...",
  memo: "What changed overnight, in corporate-menace voice.",
  rules: [ "4–5 field guidance lines; explicitly DEPRECATE old tells" ],
  expenses: [ ["Rent (Sector 9 capsule)", 14], ... ],
  ticker: "ONE-LINE NEWS HEADLINE FOR THE DAY-END SCREEN",
}
```

A day is a *lesson*: introduce the new tell in the memo, provide one clean case
that rewards it, one false-positive trap that punishes the old tell, and one
case where old instincts and new guidance point in opposite directions.

Balance targets per day: at least 2 humans and 2 bots, one trap, and total
probe-think time low enough that probing ~2 cases still beats the clock.

## Checklist before shipping a case

- [ ] `tell` is one line and would survive an angry player reading it
- [ ] Solvable using only the current day's guidance (+ probes)
- [ ] All four probe replies written, in voice, with era-correct `think`/`type`
- [ ] Histogram, timestamps, latency, and posts/day all agree with the fiction
- [ ] `flag` written in the machine's voice and plausibly wrong (if human)
- [ ] Playtested once at full speed: solvable inside ~90 seconds
