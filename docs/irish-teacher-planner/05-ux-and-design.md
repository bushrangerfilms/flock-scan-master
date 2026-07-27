# 05 — UX and design

## Onboarding is the whole game

Three things make activation unusually decisive in this category:

1. **One shot per teacher per year.** If she bounces off setup in late August she is not back in
   October — she is already planning in Word. Seasonality turns a leaky funnel into a lost year.
2. **Evaluation happens at the worst possible moment.** Late August, exhausted, unpaid, long to-do
   list. Anything that feels like work loses to the document that already exists.
3. **The competition has zero setup cost.** Word: open last year's, save-as. ChatGPT: paste a
   prompt. Both free, both instant.

**Observed competitor weakness:** Pleanáil's onboarding appears to be long forms **per subject, per
single year level** — roughly 22 passes for a 2nd/3rd teacher before seeing anything. Their trial
moving from 14 days to 3 months is consistent with people not reaching value.

**So the wedge is activation, not features: a shorter path to value.**

### Target: 90 seconds from landing to a printed artifact she would actually use

**1. Never show a blank form.** She picks "2nd/3rd" and immediately sees a *filled* fortnightly
plan — real outcomes, real activities, dual lanes. Wrong in the details, but it proves the product
in five seconds and turns the job from **authoring** into **correcting**. People will edit a draft
they would never write from scratch.

**2. Pick your school, don't describe it.** The Department publishes every primary school with roll
numbers and patron. Prefill ethos, likely religion programme and — once there are a few users per
school — bell times, term dates and the school's chosen curriculum area. She types four letters
instead of filling a profile.

**3. Import, don't enter.** She already has last year's plans in Word or Google Docs. Upload →
parse → structured data. **This is the single best use of an LLM in the product** and precisely what
a documents-era competitor struggles to match. It also swallows teachingplans.ie bundles and
publisher scope-and-sequence PDFs whole. *"Drop in last year's plan"* is a far better first screen
than any form.

**4. Set up one subject, not eleven.** She is planning English for the first fortnight of September.
Set up English. Ask about SESE in October. **Just-in-time configuration** — the full-year setup
wizard is what kills competitors.

**5. Defaults over questions.** Every field pre-answered with the likely value (9:20 start, 11:00
small break, 12:30 lunch, 3:00 finish). Confirming ten defaults takes 30 seconds; entering ten
values takes ten minutes and feels like data entry.

**6. Ship a printable at the end.** Finish on her September plan or her coverage grid — not a
"setup complete" screen. Something she prints and shows the teacher next door.

### Two moves that sidestep onboarding entirely

**The free tool front door.** Lead with one single-purpose free thing needing three inputs and no
account: the **timetable builder + hours compliance meter**. Enter bell times, drag blocks, get a
printable timetable that tells you Gaeilge is 15 minutes short. Immediately useful, and a
*shareable artifact* in a group where promotion is banned but recommendation is not. When she later
wants plans, you already hold her timetable and her onboarding is done.

**Concierge onboarding for the first 50.** She emails her Word docs; you set the account up by
hand; she logs into something fully populated. It does not scale and does not need to — you need
twenty delighted teachers in one September, not two thousand signups. It also teaches you what the
real setup is before you automate the wrong thing. A solo competitor in a content sprint cannot
spare the hours for this; you can.

---

## The main dashboard should NOT be a calendar

A calendar home is the obvious choice and it is wrong here.

**Her week is fixed and repeating.** She set the timetable in August. Tuesday has PE. She knows
this. A calendar home spends the most valuable real estate telling her something she already knows.

The variable is not *when* — it is **what goes in the slots** and **whether anything is slipping**.
A calendar-first UI implies scheduling is the job; scheduling is a once-a-year job. Calendars are
also dense and gridded — structurally opposed to "clean and easy".

> **The document should look like a grid. The app should not.**

### What the home screen answers

One question: **"What do I need to do next, and is anything wrong?"**

Entry contexts are few and very distinct:

| When | What she wants |
|---|---|
| Late August | Set up the year |
| Fortnight boundary, evening, tired | Write the next short-term plan ← *the big one* |
| Sunday evening | What's on tomorrow |
| In class, phone in hand | What's next; tick off what happened |
| Last week of the month | The Cúntas Míosúil |
| Occasionally | "Have I covered X?" |

So the home screen is **contextual — it changes by date and time of day.**

```
┌─────────────────────────────────────────────┐
│  Tuesday 8 September            2nd & 3rd   │
├─────────────────────────────────────────────┤
│                                             │
│   Fortnight 2 starts Monday                 │
│   Your draft is ready — 12 min to review    │
│                                             │
│              [ Review draft → ]             │
│                                             │
├─────────────────────────────────────────────┤
│  Gaeilge  ●●●●●●●○○  25 min behind          │
│  Coverage ●●●●●●●●●  on track               │
├─────────────────────────────────────────────┤
│  TODAY                                      │
│  ✓ 9.20  Roll & prayer                      │
│  ✓ 9.40  English      2nd ▸ 3rd ▸           │
│  ○ 10.20 Maths        2nd ▸ 3rd ▸           │
│  ○ 11.15 Gaeilge      2nd ▸ 3rd ▸           │
└─────────────────────────────────────────────┘
```

One hero card that swaps by season — *"Set up your year"* in August, *"Tomorrow"* on Sunday
evening, *"Your Cúntas Míosúil is ready"* in the last week of the month. A two-line health strip.
Today's list with one-tap ticking. Nothing else.

### Three tabs, and only three

| Tab | Contents |
|---|---|
| **Home** | Now / next / what needs you |
| **Plan** | The fortnight editor. *This* is where the grid lives — and it should look like her Word doc, because that is her mental model and her existing artifact |
| **Year** | The coverage grid and hours ledger — the thing she currently hand-builds in a spreadsheet |

The **timetable is a setup and print artifact, not a destination.** Built in August, printed, stuck
on the wall, forgotten. Put it in settings.

### The one dashboard element nobody else has

A single line, on the home screen, all year:

> **"You're 25 minutes behind in Gaeilge and 40 ahead in Maths."**

Honest, useful, impossible for ChatGPT to produce, and exactly the kind of thing a teacher
screenshots and posts in a Facebook group.

---

## UI references, and what specifically to steal

| App | Steal |
|---|---|
| **Things 3** | The best reference for "clean and easy feeling". Almost no chrome, generous whitespace, one obvious action per screen. **Steal the restraint** — the confidence to leave a screen mostly empty |
| **Linear** | Instant transitions with no spinners, sensible defaults instead of configuration, the sense the app has an opinion. Ignore its coldness |
| **Granola** | Minimal capture → polished artifact, AI stays out of the way. **The closest structural analogue to the Cúntas Míosúil.** Steal the whole interaction model for the Friday check-in → CM flow |
| **ClassDojo / Seesaw** | Warmth. Irish primary teachers are not enterprise buyers — grey B2B reads as *"not for me"*. Rounded, warm, some colour and personality. **But not childish** — she is a professional |
| **Toddle** | Actual curriculum-planning software (IB schools). Study how they present hundreds of learning outcomes without drowning the user — chips, progressive filtering, search-first. That is the hardest information-design problem here |
| **Duolingo** | Never a blank page; always exactly one next action; progress made visible |
| **Monzo / Revolut onboarding** | Many tiny steps, each pre-filled — confirm rather than enter. Steal wholesale for August setup |
| **Notion Calendar (ex-Cron)** | If a time view is ever needed, this is how to make one feel light rather than dense |

## Visual principles

- **Warm, not corporate.** Cream/off-white rather than pure white. One accent colour.
- **Typography-led.** The core artifact is a document she will print and read. Get the type right
  and half the "clean" feeling is free.
- **Colour carries status only.** Hours ledger green/amber/red, coverage ticks. Never decoration.
- **Two lanes = two columns**, separated by a subtle tint rather than heavy rules. The 2nd and 3rd
  lanes must be distinguishable at a glance, **in print as well as on screen**.
- **Chips and taps, not dropdowns and text fields.** Every text input removed is a second off the
  90-second target.
- **Every screen has a good print.** She will print, and the printout is what colleagues see.
- **Mobile-real, not mobile-responsive.** She plans on the couch and ticks in class — Home and the
  tick flow must be usable one-handed. (Evidence: *"I do them during Golden Time"* — planning is
  snatched during class.)

## Print output is a first-class deliverable

An existing teacher workflow is literally *print → tick as you go → write all over it → scan back
in → that's the CM done*. Do not fight paper:

- Plans designed to be annotated, with space to write
- Tick-as-you-go view that captures "what actually happened" digitally for those who prefer it
- PDF **and** editable Word export (competitors offer both; teachers expect it)
