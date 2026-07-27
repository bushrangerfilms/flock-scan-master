# 06 — Strategy, pricing, go-to-market and open questions

## Positioning

Candidate lines, in order of preference:

1. **"Plan it once."** — attacks the copy-paste, which is the verbatim complaint
2. **"Your plans keep themselves current."** — attacks the framework transition, and this argument
   *strengthens* every September for the next several years
3. **"It already knows your class."** — attacks ChatGPT's specification cost
4. **"ChatGPT gives you a plan. This gives you a teaching history."** — the compounding argument

Emotional frame from the market: **burnout and June**, not compliance or efficiency.

**Positioning decision: launch as "the multi-grade planner", not "a planner for Irish primary
teachers."** Single-grade teachers are adequately served by a Word doc; multi-grade teachers are
drowning. *"Finally, something built for 2nd/3rd"* gets shared in a teacher group. *"A better
planning app"* does not.

## Speak the dialect

Decisive for credibility: *long terms, short terms, termlies, fortnightlies, CM / cúntas míosúil,
SSPs, cores, cigire, OIDE, ISM, PLC, PMC, Year A/Year B, Aistear, Droichead*.

If the landing page says "lesson planning solution for educators", it is dead on arrival.

## Pricing

**Original intent: €10/month individual. That is now anchored down** — Pleanáil is at €5/month or
€49/year. Either match it or be visibly twice the product.

Structural decisions that follow from an individual (not school) buyer:

1. **Single-player from second one.** No "ask your principal to set up the school first." She signs
   up, picks 2nd/3rd, enters bell times, and has a working timetable in ten minutes. School-level
   shared plans become a later upsell, not a prerequisite.
2. **Annual billing, sold in August.** Individual education subscriptions have vicious seasonality —
   signups spike late August, churn spikes in June. Push the annual plan and market hard into the
   last two weeks of August. Most revenue books in a three-week window.
3. **The trial must span a real planning cycle.** 14 days is useless — value only lands after a
   month of daily plans produce a CM. Either a generous permanent free tier or a trial deliberately
   started in late August.
4. **Retention is the monthly CM cadence, then the annual rollover.** The CM pulls her back every
   month. Year two makes the product unremovable: *"roll forward last year's plans, adjusted for the
   new cohort."* Make rollover excellent — it is the whole retention story.

### Rough market maths (inputs need verification)

Assume ~40,000 primary teachers, of whom maybe 10–13k are in multi-grade classrooms, at €100/year:

| Multi-grade penetration | Teachers | ARR |
|---|---|---|
| 2% | ~250 | €25k |
| 5% | ~600 | €60k |
| 10% | ~1,250 | €125k |
| 25% | ~3,000 | €300k |

Then broaden to single-grade to double the pond, then a school tier at €800–1,500.

**Honest assessment: a strong one-or-two-person business. Not venture-scale in Ireland alone.**
Build accordingly — self-serve only, no sales team, low support burden (at €5–10/month a single
support email eats the month's margin). The *engine* is portable to Scotland's CfE, Northern
Ireland, NZ and Australia; the curriculum data is not.

## Go-to-market

The channel is **the Irish Primary Teachers Facebook group (12.9k members)** and similar teacher
groups — not app stores, not school procurement. **Promotion is explicitly banned in-group**, so
value must be given and members must do the recommending. This already happens organically.

1. Give away a genuinely excellent **free multi-grade planning template** (2nd/3rd first), and the
   **coverage grid** — the artifact two teachers said they hand-build. No signup.
2. Free tier: timetable builder + hours compliance meter. Shareable, screenshot-able.
3. Paid tier converts on what a template cannot do: one-click short-terms from long-terms,
   auto-CM, and rollover.
4. **Get into the group and read it.** Membership was pending at time of writing. Search it for
   "Pleanáil" — if it is mentioned and praised, that is the answer; if absent, the field is open.

## The moat — ranked honestly

| Rank | Moat | Assessment |
|---|---|---|
| 1 | **The longitudinal record of her teaching** | Genuinely strong. Accrues, unique to her, uncopyable, switching cost grows monthly |
| 2 | **Structured, versioned Irish curriculum corpus** with per-school framework mapping | Expensive and boring to build — which is the point. Copyable, but not quickly |
| 3 | **Workflow integration** — timetable, hours ledger, print/tick, CM | Unglamorous; nobody wants to rebuild it |
| 4 | **The AI itself** | **Worth zero.** Assume model quality is a commodity you rent |

**The cold-start problem:** memory is the moat, but on day one there is no memory — the product is
weakest exactly at the moment of acquisition. This is what makes *"drop in last year's plans"*
import strategically load-bearing rather than merely convenient. It fakes a year of memory in 60
seconds.

## Risks

- **Thin-wrapper risk.** If the answer to "what is it?" is *"ChatGPT with a nicer form"*, it dies in
  18–24 months as model providers ship better memory, file context and agentic workflows.
- **Curriculum data is the moat and the millstone.** Encoding strands, strand units and outcomes
  across two frameworks is weeks of unglamorous work, and it changes annually.
- **Seasonality.** One adoption window per year. Miss August, wait twelve months.
- **The compliance tailwind just weakened.** Updated guidance says plans are *"for the teacher's own
  use rather than external scrutiny"* — reducing the pressure that drives tool adoption. Value must
  come from genuine daily usefulness, not from inspection anxiety.
- **Template loyalty.** Import from Word or teachers will not switch.
- **GDPR / children's data.** Keep pupil-identifiable data out of scope for v1 — plan at group
  level, not named-child level. Storing SEN details or Continuum of Support plans means DPIA
  territory.
- **A funded global incumbent** (MagicSchool, TeachMate et al.) could add Irish curriculum in a
  sprint. Research pending.
- **Aladdin** — the dominant Irish school management system — owns school distribution. Check
  whether they have shipped or announced planning features.

## Recommended next steps, in order

1. **Put the design partner on Pleanáil for a full evening**, planning her real 2nd/3rd year. Pay
   the €49 rather than taking the trial. This is free, takes one evening, and answers every open
   strategic question. Two outcomes, both valuable:
   - **It works for her** → six months and real money saved, and she has a good tool. A genuine win.
   - **It falls down on 2nd/3rd** → validated market, named competitor, price anchor, and a specific
     demonstrable wedge. A better starting position than a blank page.
2. **Get into the Facebook group** and search it for Pleanáil, planning, multi-grade.
3. **Get her actual long-term plan and one fortnightly plan** as real artifacts to model against.
4. **Verify the unverified numbers** (see `02-market-research.md`) — especially the multi-grade
   proportion, which materially affects market sizing.
5. **Decide go / no-go.** If go: build the free timetable + compliance meter as the front door, and
   the dual-lane plan editor as the product.

## Open questions requiring the founder's decision

- **What is the goal?** A real business, a tool for one teacher plus side income, or a portfolio
  build? This changes everything downstream, including whether the curriculum-data cost is worth
  paying.
- **What does the founder bring** beyond the design partner — build capacity, design, marketing,
  capital, time?
- **Compete, complement, or partner with Pleanáil?** Current recommendation: build the classroom
  layer (which they do not own), be useful to the founder without pitching, and have a partnership
  conversation in **October** — after the September window, when there is data on both sides.
- **Match €5 or price at €10?** Recommendation: do not decide until after step 1 above.
