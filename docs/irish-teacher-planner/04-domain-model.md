# 04 — Domain model and the hard problems

## Curriculum structure

The Irish primary curriculum is written in **two-year bands**:

| Band | Classes |
|---|---|
| Infants | Junior & Senior Infants |
| 1st / 2nd | 1st and 2nd class |
| 3rd / 4th | 3rd and 4th class |
| 5th / 6th | 5th and 6th class |

This banding is the single most important structural fact in the domain, because it determines
whether a multi-grade class is easy or hard.

## The multi-grade problem

Roughly a third of Irish primary classrooms are multi-grade (**figure needs verification**).

### Easy case — combination sits *inside* a band (e.g. 3rd/4th)
Same learning outcomes for both year groups. Differentiate activities and success criteria. One
lesson, two outcome columns.

### Hard case — combination *straddles* a band (e.g. **2nd/3rd**, 4th/5th)
Two entirely separate sets of learning outcomes, in **every subject, all day, every day**. There is
no shared band anywhere.

**2nd/3rd — the reference case for this product — is the worst combination in the system:**

- **First Holy Communion.** 2nd class is the sacramental year (Grow in Love 2nd, Do This in Memory
  masses, rehearsals, ceremony). 3rd class has no sacrament. So **Religion — the one subject taught
  every single day — is the least combinable subject in the room, for a full year**, plus a calendar
  of one-off events that eat into other subjects.
- **Standardised testing.** 2nd class sits Drumcondra/Micra-T/Sigma-T; 3rd does not. May becomes a
  split-timetable month.
- **Handwriting transition.** Cursive typically lands right at this boundary.
- **Maths jumps.** 3rd formalises fractions, long multiplication/division, heavier written load;
  2nd is still concrete/pictorial with tables.
- **Different textbooks in every subject.** Double the resource management.
- **Written output changes shape.** 3rd is usually where the journal and longer writing start.

### The design consequence

**Dual-lane is the default view, not a toggle.** Most tools treat multi-grade as an exception you
configure; for a straddle class, single-grade is the exception.

**Year level must be an attribute of a lane inside one plan — never a setup axis you multiply by.**
If choosing two year levels doubles the work anywhere in the product, the abstraction is backwards.
(This is exactly where Pleanáil appears to fail — see `03-competitive-landscape.md`.)

### The lesson shape that actually happens

```
Session
├── whole-class hook / input        (~8 min)   shared stimulus
├── ── split ──
│   ├── 2nd lane: direct teaching   (~15 min)  3rd on independent task
│   └── 3rd lane: direct teaching   (~15 min)  2nd on independent task
└── whole-class plenary / share     (~5 min)
```

Make this a first-class primitive, not free text. Two consequences:

1. **The honest timing display.** A "45-minute Maths lesson" is really ~15 minutes of direct
   teaching per group. Show that number — it is the biggest reality check in multi-grade planning
   and every template hides it.
2. **"What is the other group doing?" is the real work.** Planning the taught lane is easy; planning
   a meaningful, self-starting, no-teacher-needed parallel task is what burns the evening. A curated
   library of independent tasks tagged by strand unit and class level may be the single highest
   willingness-to-pay feature.

## The rotation problem — and how straddle classes invert it

**Same-band combo (3rd/4th):** the cohort stays two years, so run **Year A / Year B** topic cycles
to avoid repeats. Confirmed in the group as applying to **SESE and SPHE** specifically.

**Straddle combo (2nd/3rd):** this year's 2nd class become next year's 3rd class **in the same room
with the same teacher**. They will have overheard the entire 3rd-class lane already, then receive it
again as their own lane.

So the model is not "avoid repeating topics" — it is **track what each cohort has been exposed to
and plan the second pass as deliberate deepening rather than accidental repetition.** Multi-grade
teachers know this instinctively; the younger group absorbs a lot by osmosis and arrives primed.

**Data implication: exposure lives on the _cohort_, not on the class or the year level.**

```
Cohort (the pupils who were 2nd in 2026/27)
  └── exposures: [strand_unit, year, role: taught | ambient]
```

No existing tool handles this.

## The framework-assignment problem

Curriculum framework is **per-subject, per-school, per-year** (see `02-market-research.md`).

```
SchoolYear(school, 2026/27)
  └── subject_framework_map:
        maths      → PMC (redeveloped)
        english    → PLC (redeveloped)
        gaeilge    → PLC (redeveloped)
        pe         → redeveloped   ← because the school chose Wellbeing
        sphe       → redeveloped   ← because the school chose Wellbeing
        history    → 1999
        geography  → 1999
        science    → 1999
        art/drama/music → 1999
        religion   → patron programme (e.g. Grow in Love)
```

Changing the school's chosen area must be a **dropdown that re-renders**, never a rewrite. That is
the demo (a teacher was observed blocked in late July precisely because of this).

## Proposed schema sketch

```
School ── roll_number, patron/ethos, term_dates, bell_times, break_times,
          subject_framework_map (per year), two_year_cycle_position
  └ ClassGroup ── year_levels: [2nd, 3rd]     ← ARRAY, never scalar
      ├ lanes: [Lane(2nd), Lane(3rd)]
      └ Teacher(s) ── class teacher, SET, team teaching

CurriculumFramework (1999 | redeveloped, versioned + effective-dated)
  └ Area / Subject → Strand → StrandUnit → LearningOutcome
        LearningOutcome.band = infants | 1-2 | 3-4 | 5-6
        LearningOutcome.code = quoted verbatim, never generated

LongTermPlan (per subject, per band)         ← the DATABASE, not a document
  └ ShortTermPlan (cadence PER SUBJECT: weekly | fortnightly | monthly)
      └ DayPlan
          └ Session
                ├ whole_class_intro
                ├ lane_outcomes[]   (per lane)
                ├ lane_activities[] (per lane)
                ├ parallel_task[]   (what the OTHER lane is doing)
                ├ plenary
                └ actual_taught + note   → feeds Cúntas Míosúil

Cohort ── exposures[]                        ← the straddle-class problem
TimeLedger ── per subject: required vs banked, running, effective-dated
```

## Design rules to fix now

1. **`year_levels` is an array everywhere.** Retrofitting multi-grade onto a single-grade schema is
   a rewrite.
2. **Time allocations are versioned, effective-dated config — never constants.** New allocations land
   by end of 2027/28. Totals are unchanged (23.5 hrs/week standard, 18.5 infants); the framework
   redistributes within them.
3. **Planning cadence is per-subject.** Cores finer-grained than the rest. **Exception: SETs and NQTs
   must plan weekly** regardless.
4. **Learning outcomes are retrieved and quoted verbatim with their code — never generated.**
5. **Exposure attaches to the cohort, not the class.**
6. **Every teacher edit is a stored preference signal.**

## Timetable constraints worth encoding

Outsiders miss most of these:

- Roll call + morning prayer as a fixed opening block
- English, Gaeilge, Maths and Religion **every day**; SESE ~3×/week
- Religion often parked at the end of the day so opt-out pupils can be withdrawn cleanly
- **Irish exemptions** — exempt pupils need alternative provision *during* Gaeilge, so that slot
  needs a parallel lane
- Aistear play stations for infants (rotating, not a single block)
- Station teaching for literacy/numeracy — one slot, 3–4 rotating groups
- SET withdrawal times and team-teaching overlaps
- Shared-resource constraints (hall for PE, computer room)
- Wet-day / half-day / short-day variants
- Junior and senior yards may have **different break times** in larger schools

Build a **constraint checker first, a solver second.** Teachers want to drag blocks and be told
when they have broken something — not receive a black-box timetable they do not trust. Offer
auto-generate as "suggest a starting point".
