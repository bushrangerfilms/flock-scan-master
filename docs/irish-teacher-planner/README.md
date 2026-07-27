# Irish Primary Teacher Planner — discovery docs

Product research for a curriculum planning web app for Irish primary (national) school teachers.
**No code exists yet.** This folder is the output of a discovery and strategy session.

## Status

| | |
|---|---|
| Stage | Discovery / pre-build |
| Decision | **Not yet made** — go / no-go pending a competitor trial (see `06-strategy.md`) |
| Design partner | A teacher taking **2nd & 3rd class combined** in 2026/27 |
| Date of research | July 2026 |

## Read in this order

| File | What it covers |
|---|---|
| `01-product-brief.md` | The problem, the user, the job to be done, the MVP |
| `02-market-research.md` | Evidence from teachers, verified curriculum facts, sources |
| `03-competitive-landscape.md` | Pleanáil, teachingplans.ie, and ChatGPT (the real competitor) |
| `04-domain-model.md` | Data model, multi-grade, curriculum structure, the hard problems |
| `05-ux-and-design.md` | Onboarding, dashboard, UI references, design principles |
| `06-strategy.md` | Moat, pricing, go-to-market, open questions, recommended next steps |
| `HANDOFF-BRIEF.md` | Self-contained brief to paste into a fresh chat session |

## The one-paragraph version

Irish primary teachers spend an evening a fortnight writing short-term plans by copy-pasting from
their own long-term plans, plus a monthly Cúntas Míosúil that repeats the same information again.
Roughly a third of classrooms are multi-grade (one teacher, two year groups), which doubles the
work and which no existing tool handles well. The curriculum is mid-transition, differently per
school, which breaks document-based planning every September. Teachers are already using ChatGPT
for this and most cannot prompt it well. The opportunity is a planning tool that removes the
copy-paste, holds a persistent structured memory of the individual teacher's year, and compounds
in value across years — sold direct to individual teachers.

## Health warnings

- Facts marked **VERIFIED** have a primary source cited. Everything else is a teacher's claim in a
  Facebook group and must be checked before it is built on.
- A direct competitor (**Pleanáil**) already ships most of the obvious MVP. Read
  `03-competitive-landscape.md` before writing any code.
