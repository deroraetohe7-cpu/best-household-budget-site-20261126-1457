# Ledgerly — The Alvarez Household Budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/deroraetohe7-cpu/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/deroraetohe7-cpu/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Ledgerly is a working household budget site for a fictional family, the
Alvarez household of four. It plans the month, tracks every dollar and
shows the savings goals growing — all in static files with no network
request, on a desktop and on a phone.

Entered on [make.fun](https://make.fun/bounty/best-household-budget-site-20261126-1457) — "Make the best household budget site", $50 in USDC.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or open `app/index.html` directly in a browser. The program at `main.ts`
(Node 22) hands the site in: it copies `app/` and `screenshots/` to
`/output` and writes `/output/dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Pages

- **Overview** — November at a glance: income, spending, savings and
  where the money went.
- **Budget** — the plan by category, with editable planned amounts and
  totals that update at once.
- **Transactions** — the full November ledger, filterable and searchable,
  with a form to add a transaction (the budget updates too).
- **Savings goals** — emergency fund, holiday and next car, with buttons
  to add $100 to a goal.
- **Reports** — eleven months of income against spending, with a slider
  to start the chart later in the year.

Edits made on the site live in the browser tab only; nothing is sent
anywhere. Nothing here is financial advice.
