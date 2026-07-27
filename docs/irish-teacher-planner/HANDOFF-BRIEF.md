# Handoff brief — copy and paste this into a new chat

Everything below the line is self-contained. Paste it into a fresh Claude Desktop conversation to
resume this work with full context. No repo access is required.

---

I'm working on a new product idea and I want to continue a brainstorm that started elsewhere.
Here is the full context. Please read it, then help me continue — don't re-derive what's already
settled below.

## The idea

A curriculum planning web app for **Irish primary (national) school teachers**. It would cover
long-term plans, short-term plans (weekly/fortnightly/monthly), daily plans, and the **Cúntas
Míosúil** (the monthly report of work actually taught).

**My design partner is my wife, who is taking 2nd and 3rd class combined in 2026/27.** Multi-grade
classrooms — one teacher, two year groups — are common in Ireland and badly served.

## Where the research got to

### The verbatim problem, from a 12,900-member private Facebook group ("Irish Primary Teachers")

Two threads were analysed in July 2026. Key quotes:

- Framing of the whole thread: *"Really struggled last year with work/life balance. **Felt burnt out
  in June**."* → the emotional frame is **burnout**, not compliance or efficiency.
- **Four of six commenters used the phrase "copy and paste" unprompted.** The job is not "help me
  plan" — it's *"stop making me retype my own long-term plan twelve times a year."*
- *"Long terms I print the scheme and stick it in a folder as **I never look at them again**."* and
  *"**no one reads long term plans**"* → the long-term plan is a compliance ritual. It should be
  treated as **the database**, not a document.
- *"**I use Chat GPT.** Takes me 20 minutes each fortnight and I do them during Golden Time."*
  followed by another teacher: *"can you explain how you go about this? What directions do you give
  chat GPT? **genuinely haven't a clue** 🙈"* → **ChatGPT is the real competitor**, but it needs
  prompting skill most teachers don't have. The gap between those two people is the market.
- *"print off short term, tick as you go, write all over it. **Scan it back in at the end of the
  month and there's your CM done**"* → someone has invented the killer feature with a printer.
  **Paper stays in the workflow.**
- *"I plan monthly in everything **except the cores**"* → planning cadence varies **per subject**.
- *"We work on a **year A/year B for SESE and SPHE**"* → two-year topic rotation is real.
- *"I **bought sets of long term plans online**… they were so cheap"* → willingness to pay is proven.
- *"I keep a **little grid for myself with a yearly overview**… so I can make sure everything gets
  covered"* → two teachers hand-build a personal coverage grid. Cheap feature, high delight.
- A teacher blocked in late July: *"I haven't heard what new subject area we are focusing on this
  year yet so I'm waiting to edit them. **It also means I haven't looked at my first fortnight plan
  either — no point until it's confirmed.**"*

### Verified curriculum facts (checked against NCCA / gov.ie / circulars, July 2026)

- Ireland is mid-transition from the **1999 Primary School Curriculum** to the **redeveloped Primary
  Curriculum Framework**.
- Five areas: **Arts Education; Social & Environmental Education; Wellbeing; STEM; Language (incl.
  MFL)**.
- **Maths (PMC) and English + Irish (PLC) are already on new specs.** Each school picks **at least
  one further area** to enact from **September 2026** (Wellbeing must be in the first three).
  **Everything else stays on 1999.**
- So curriculum framework assignment is **per-subject, per-school, per-year** — and it shifts every
  September. Word docs break on this annually; structured data doesn't. **This is the strongest
  product argument and it gets stronger each year.**
- **Short-term planning may now be weekly, fortnightly OR monthly** — *except* for **SETs and NQTs,
  who must still plan weekly**.
- Updated guidance says plans should be *"concise, useful and flexible"* and **"for the teacher's
  own use rather than external scrutiny"** — this *weakens* the compliance tailwind.
- **New time allocations must be implemented by the end of the 2027/28 school year.** Total
  instruction time is unchanged (23.5 hrs/week standard, 18.5 infants) — the framework
  redistributes within it.
- Governing docs: **Circular 0052/2026**, **Circular 0067/2025**.

### Competitors

1. **ChatGPT — the real competitor.** Free, zero setup, already adopted. Fails on: specification
   cost (re-explaining everything every fortnight), prompting skill, hallucinated learning outcomes,
   not knowing which curriculum applies in her school, **inability to compute over its own memory**
   (can't total her Gaeilge hours or diff a cohort's exposure), no longitudinal record, and it costs
   the same 20 minutes forever.
2. **Pleanáil (pleanail.ie)** — a direct competitor that has already built most of the obvious MVP.
   **€5/month or €49/year.** 641 learning outcomes encoded, 1999 + redeveloped side by side,
   auto-drafts the Cúntas Míosúil, claims multigrade support ("one plan, not four"), PDF + Word
   export, EU-hosted. **About four months old** (first blog post 20 March 2026; 14 of 18 posts in
   July 2026), almost certainly solo (`ciaran@pleanail.ie`), **no public evidence of traction** — it
   was never mentioned in the Facebook thread where teachers were actively swapping solutions, and
   its trial went from 14 days to 3 months. **Observed weakness: onboarding is long forms per
   subject per single year level** (~22 passes for a 2nd/3rd teacher), which breaks their own
   multigrade claim at the setup step.
3. **teachingplans.ie** — sells editable Word/Docs plan templates, €5–13 per subject, €45–47
   bundles, banded Infants / 1st&2nd / 3rd&4th / 5th&6th. **A 2nd/3rd teacher must buy two bundles
   and merge by hand.** Content layer — a likely partner or import source, not a rival.
4. **Publishers** (Folens, CJ Fallon) give scope-and-sequence and ready planning away **free**. So
   content is commoditised — **don't build a resource library as the moat.**
5. **Word / Google Docs / Drive** — the actual incumbent. Zero switching cost, ferocious template
   loyalty.
6. **Global AI teacher tools** (MagicSchool, TeachMate, Diffit, Brisk) — **not yet researched.**
   Treat as a live threat.

### The four axes the product must beat ChatGPT on

1. **Easier** — the product *is* the prompt; she never writes one. Zero text input to a usable
   plan. **90 seconds** from open to printable plan. Never a blank page — correcting beats authoring.
2. **More thorough** — every learning outcome **quoted verbatim from the spec with its code**,
   retrieved never generated. All checks run **ambiently** (hours ledger, coverage gaps, Year A/B
   repeats). *Rule: thoroughness that costs a form field is homework, not thoroughness.*
3. **Deeper memory** — structured state, not a vector blob: school facts, class lanes, planned vs
   actually taught, outcome ledger, cohort exposure, preference model, her voice, her pace.
   **Every edit she makes is a training signal.** Be honest: ChatGPT has memory — the claim is that
   it **can't reason over a year of your teaching**, because that needs a schema.
4. **Longer-lasting** — *ChatGPT gives you a plan; this gives you a teaching history.* Year 2 rolls
   forward 80% done. **ChatGPT costs the same 20 minutes forever; this gets cheaper every year.**

### The multi-grade problem (the differentiator)

The curriculum is written in **two-year bands** (Infants, 1st/2nd, 3rd/4th, 5th/6th).

- **3rd/4th sits inside a band** → same outcomes, differentiated activities. Easy.
- **2nd/3rd straddles the boundary** → two separate sets of outcomes in **every subject, all day**.
  Plus: 2nd is the **First Holy Communion** year and 3rd isn't (so Religion — taught daily — is the
  least combinable subject in the room); 2nd sits standardised tests and 3rd doesn't; cursive
  handwriting transitions; different textbooks throughout.
- **Design rule: dual-lane is the default view, not a toggle. Year level must be an attribute of a
  lane inside one plan — never a setup axis you multiply by.**
- **The straddle inverts the rotation problem:** this year's 2nd class become next year's 3rd class
  *in the same room*, having already overheard the 3rd lane. So **exposure must attach to the
  cohort, not the class or year level** — and the second pass should be deliberate deepening.
- The real work is **"what is the other group doing?"** — the parallel independent task. A library
  of those, tagged by strand unit and level, may be the highest willingness-to-pay feature.

### Design decisions already made

- **The main dashboard is NOT a calendar.** Her week is fixed and repeating; a calendar tells her
  what she already knows. Home answers *"what do I need to do next, and is anything wrong?"* and is
  **contextual** — it changes by season and time of day. **Three tabs only: Home / Plan / Year.**
  The timetable is a setup-and-print artifact, not a destination. *The document looks like a grid;
  the app doesn't.*
- **Onboarding is the whole game** — one adoption window per teacher per year (late August), and
  the competition (Word, ChatGPT) has zero setup cost. Target **90 seconds to a printed artifact**.
  Never show a blank form; pick your school from the Department's public list rather than describing
  it; **import last year's Word plans** rather than entering anything; set up one subject not
  eleven; defaults over questions.
- **UI references:** Things 3 (restraint), Linear (speed/defaults), **Granola** (minimal capture →
  polished artifact — the closest analogue to the Cúntas Míosúil), ClassDojo/Seesaw (warmth —
  teachers aren't enterprise buyers), Toddle (presenting hundreds of outcomes without drowning
  the user), Duolingo (never a blank page), Monzo (onboarding).
- **Make the AI invisible** — sell "already filled in", not "AI planning". Keep a chat escape hatch
  buried for power users.
- **Sell the integrity angle** — grounding outcomes in the real spec and recording her edits makes
  the plan defensibly *hers*. That's why a principal would prefer this to staff using ChatGPT.

### Strategy

- **Positioning: "the multi-grade planner"**, not "a planner for Irish primary teachers." Candidate
  lines: *"Plan it once"* / *"Your plans keep themselves current"* / *"It already knows your class."*
- **Pricing:** I originally wanted €10/month individual. **Pleanáil anchors at €5/month, €49/year.**
  Annual billing sold in late August (the whole market buys in a three-week window).
- **Channel:** the Facebook group (12.9k members) — but **promotion is banned in-group**, so give
  value and let members recommend. Free lead magnets: a multi-grade planning template, and the
  **coverage grid** two teachers said they hand-build.
- **Moat, ranked honestly:** (1) her longitudinal record — strong, accrues, uncopyable;
  (2) the structured versioned Irish curriculum corpus — expensive and boring, which is the point;
  (3) workflow integration; (4) **the AI itself — worth zero.**
- **Cold-start problem:** memory is the moat but there's none on day one, which is exactly when
  acquisition happens. That's why "drop in last year's plans" import is load-bearing.
- **Market maths (inputs unverified):** ~40,000 primary teachers, maybe 10–13k multi-grade. At
  €100/yr, 10% of multi-grade ≈ €125k ARR. **A strong one-or-two-person business, not venture-scale.**

### Still unverified — don't build on these without checking

- Number of Irish primary teachers (~40,000) and schools (~3,100)
- **Proportion of classrooms that are multi-grade** (~⅓ assumed — materially affects sizing)
- Whether Pleanáil's multigrade is genuine dual-lane or only document de-duplication
- The global AI teacher-tool landscape (MagicSchool, TeachMate, Diffit, Brisk) and whether any does
  Irish curriculum alignment
- Whether **Aladdin** (the dominant Irish school management system) has shipped planning features

### Agreed next steps

1. **Put my wife on Pleanáil for one evening**, planning her real 2nd/3rd year — pay the €49 rather
   than take the trial. This answers every open question. If it works for her, that's a genuine win
   and saves months. If it breaks on 2nd/3rd, I have a validated wedge.
2. Get into the Facebook group; search it for "Pleanáil".
3. Get her actual long-term plan and a fortnightly plan as real artifacts to model against.
4. Verify the numbers above.
5. Then decide go / no-go.

### Open questions I still need to answer myself

- Is the goal a real business, a tool for my wife plus side income, or a portfolio build?
- What do I bring beyond the design partner — build capacity, design, marketing, capital, time?
- Compete with Pleanáil, complement it, or partner? (Current thinking: build the **classroom layer**
  they don't own — timetable, hours compliance, daily plans, dual-lane teaching, tick-as-you-go — be
  genuinely useful to the founder without pitching, and have a partnership conversation in
  **October**, after the September window, when both sides have data.)

---

**What I'd like from you now:** [replace this line with what you want next — e.g. "mock up the home
screen and dual-lane plan editor", "design the structured long-term plan schema", "research the
global AI teacher tool landscape", "write the free coverage-grid lead magnet", or "help me plan the
Pleanáil evaluation evening with my wife".]
