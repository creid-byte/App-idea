# Equity Power Plan

A one-file tool for building the second-meeting "draft plan" presentation for prospects who get paid partly in company stock (RSUs, ESPP, stock options). Aimed at medical professionals at biotech, pharma, med-device and health-tech employers, but it works for anyone with equity pay.

You type in what you learned in the first meeting. It builds a client-facing deck organized the way the Power Plan conversation runs:

**Where you are today → Where you could be → What might be missing**

across the five areas:

- Protect from the Unexpected
- Optimize Income
- Wealth Protection & Growth
- Estate Planning
- Reducing Taxes

## How to use it

1. Open `index.html` in any browser. No install, no server, no account.
2. **Inputs** tab: fill in the client's numbers. A live snapshot on the right updates as you type. Press "Load sample client" to see a filled example.
3. **Presentation** tab: the 8-slide draft plan. Press "Print or save as PDF" to hand it over or screen-share it.
4. **Advisor notes** tab: the private math and playbook behind every item. This never appears in the deck or the print-out.
5. **Save / load**: copies the client as text you can paste into a note or file, and load back later. The browser also remembers the last client you worked on.

## What it keeps private

The deck names each gap and puts a rough dollar value on it. It does not explain *how* to fix it. The "how" lives on the Advisor notes tab only. That is the "don't give away secrets" line: the prospect sees the map, you hold the directions.

## What the deck shows

| Slide | Content |
|---|---|
| 1 | Cover with the client's name, the three-part framing, and the five areas |
| 2 | Snapshot: net worth, total pay, vesting in the next 12 months, company-stock concentration, pay mix, vesting by year |
| 3 to 7 | One slide per Power Plan area: today's facts, where they could be, what might be missing, what they are doing well |
| 8 | Scorecard across all five areas with estimated yearly value, plus the next step |

## The math, in plain words

- **Total pay** = salary + bonus + RSUs vesting this year + the ESPP discount they actually capture.
- **Tax bracket** is estimated from household income minus 401(k), HSA and the standard deduction, using the year's federal brackets. FICA and a flat state rate are added for the all-in rate.
- **RSU tax surprise** = this year's vest × (bracket − withholding rate). Most employers withhold 22%.
- **Concentration** = company stock you own ÷ everything you have invested. Unvested shares are shown separately.
- **Life insurance need** = years-of-income multiple × total pay + debts, minus liquid assets.
- **Disability** compares what group + individual policies would pay per month against a target share of *total* pay. Group plans cover base salary only, so bonus and stock are shown as uninsured.
- **Where you could be** projects investable assets to retirement age on the current savings, then again with the found items added: missed match, ESPP discount not captured, tax saved by filling 401(k) and HSA room, and half of any unassigned cash flow. Same growth rate on both lines.

Every limit and assumption (growth rate, 401(k) and HSA limits, standard deduction, Roth phase-out, estate exemption, thresholds) is editable in the last section of the Inputs tab. The federal bracket tables live near the top of the script in `index.html` and should be checked each January.

## Not advice

The output is a discussion draft. It rounds, it estimates, and it is not tax, legal or investment advice.
