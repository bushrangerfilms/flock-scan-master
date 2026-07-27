# 01 — Product brief

## The user

An Irish primary (national) school class teacher. Primary design partner for this project is
taking **2nd and 3rd class combined** in 2026/27 — a multi-grade classroom.

Secondary personas, in rough order of value:

| Persona | Note |
|---|---|
| Multi-grade class teacher | Hardest case, worst served, most acute pain |
| Single-grade class teacher | Larger pool, adequately served by Word today |
| NQT (newly qualified) | **Must still plan weekly** — no monthly relief. Time-poor, no legacy templates, low switching cost |
| SET (Special Education Teacher) | **Must still plan weekly.** Student Support Plans (SSPs) act as their short-term plans |
| Principal / ISM | Buyer for a future school tier; owns whole-school plans and the curriculum-area choice |

## The planning hierarchy

```
Long-term plan (yearly or termly, per subject)
   └── Short-term plan (weekly / fortnightly / monthly, per subject)
          └── Daily plan  →  the day's teaching
                 └── Cúntas Míosúil (CM) — monthly report of work actually taught
```

## The job to be done

Verbatim from the market (see `02-market-research.md`), the current workflow is:

```
SUMMER          write long terms / termlies from teacher manuals (weeks, unpaid)
                  ↑ blocked if the school has not confirmed its curriculum focus area
FORTNIGHT/MONTH  one evening staying late after school, COPY-PASTING from the long term
                  ↑ "eating at my desk during break so I could get home earlier"
DAILY            update Google Slides before going home
MONTH END        print short term, tick as you go, write all over it, scan it back in = CM
JUNE             burnt out
```

**The product's promise, in their words: get rid of the evening you stay late.**

## The core insight

Four of six teachers in the source thread used the exact phrase **"copy and paste"**, unprompted.
The job is not "help me plan". It is *"stop making me retype my own long-term plan twelve times
a year."*

If the long-term plan is **structured data rather than a document**, the copy-paste stops
existing, and the Cúntas Míosúil falls out of the bottom of the workflow for free.

Second insight: **nobody reads long-term plans.** Two teachers said so independently. The LTP is a
compliance ritual whose only real downstream use is as the source for short-term plans. So it
should be treated as *the database*, not as a document to be made beautiful.

## The four axes the product must win on

The real competitor is **ChatGPT** (see `03-competitive-landscape.md`). To beat it:

### 1. Easier
ChatGPT's cost is not generation, it is **specification** — re-explaining the class, timetable,
curriculum and format every fortnight. The product *is* the prompt, and the teacher never writes it.

- Zero text input required to reach a usable plan. Every interaction is a choice, not a composition.
- **90 seconds** from open to printable fortnightly plan.
- Never show a blank page. Correcting beats authoring.

### 2. More thorough
- Every learning outcome **quoted verbatim from the specification, with its code** — retrieved,
  never generated. Claim ChatGPT cannot make: *"Nothing in your plan is invented."*
- Checks run **ambiently**, never as extra form fields: hours banked vs required, coverage gaps,
  daily subject requirements, Year A/B repeat detection, cohort exposure.
- **Rule: thoroughness that costs a form field is not thoroughness, it is homework.**

### 3. Deeper memory of the user
Structured state, not a vector blob:

| Layer | Examples |
|---|---|
| School facts | bell times, breaks, term dates, chosen curriculum area, patron programme, textbooks |
| Class facts | the two lanes and their sizes, Irish exemptions, SET withdrawal slots, EAL |
| Taught history | planned vs *actually* taught, per lesson, per date |
| Outcome ledger | which outcomes covered, when, to which lane |
| Cohort exposure | what this group met as the junior lane last year |
| Preference model | every edit the teacher makes is a training signal |
| Voice | her phrasing, for CM drafting |
| Pace | "you run two weeks behind in Maths by November" |

Capture must be nearly free: a 10-second Friday check-in, the print→tick→capture loop, and
"didn't get to it" as a first-class button that auto-carries forward.

**Honest framing:** ChatGPT *does* have memory and Projects. The gap is not recall — it is that
ChatGPT's memory is unstructured and **cannot compute over itself**. It cannot total her Gaeilge
hours or diff a cohort's exposure, because those need a schema. Claim that, not "it can't remember."

### 4. Longer-lasting benefit
> ChatGPT gives you a plan. This gives you a teaching history.

- Year 1: it drafts, she corrects, it learns.
- Year 2: roll forward — 80% done before she starts, adjusted for the new cohort.
- Year 3: she changes class level and it knows what that cohort already met.

**ChatGPT costs the same 20 minutes forever. This gets cheaper every year.**

## MVP scope

1. Structured long-term plan — **imported**, not authored (from her Word docs, teachingplans.ie
   bundles, or publisher scope-and-sequence)
2. **One-click** generation of the fortnightly / monthly short-term plan from it, with cadence
   configurable **per subject** (cores finer-grained than the rest — this is real, see research)
3. Dual-lane multi-grade differentiation throughout (2nd/3rd as the reference case)
4. Timetable + live hours-compliance meter
5. Tick-as-you-go + excellent annotatable print → auto-drafted Cúntas Míosúil
6. Roll forward to next year

## Explicitly out of MVP scope

Resource library (content is commoditised and free — publishers give it away), school/principal
tier, daily Google Slides generation, assessment tracking, SET/SSP workflows, parent-facing
anything, native mobile apps.

## Non-obvious product calls

- **Make the AI invisible.** Sell "already filled in", not "AI planning". Teachers and inspectors
  are wary, and the teacher who "hasn't a clue" how to prompt does not want a chat box — she wants
  a plan. Keep a chat escape hatch, buried, for power users.
- **Sell the integrity angle.** Plans obviously pasted from ChatGPT are a live professional worry.
  Grounding every outcome in the real specification and recording that she reviewed and edited it
  makes the plan defensibly *hers*. That is the reason a principal would rather staff used this
  than ChatGPT. Nobody is selling it yet.
- **Paper stays in the loop.** One teacher's existing CM process is *print, tick, annotate, scan*.
  Do not fight it — print output must be first-class and designed to be written on.
