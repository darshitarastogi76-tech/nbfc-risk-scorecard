# NBFC Risk Scorecard

An interactive credit risk dashboard for ten Indian non-banking financial companies (NBFCs). Each lender gets a score from **1 (safe)** to **5 (risky)**, based on bad loans, capital, debt and credit rating.

**Live dashboard: https://nbfc-risk-app.vercel.app**

![Overview screen showing the Mar 2026 risk ranking](docs/overview.jpg)

## What it does

| Screen | Purpose |
|---|---|
| Overview | Ranks eight lenders by risk for each year from Mar 2023 to Mar 2026 |
| Compare | Shows up to three lenders side by side |
| Lender | Breaks one lender's score into its four measures |
| Score lab | Shows how the score changes when the numbers change |
| Method | Explains the points, weights and limits |

## How the score works

Each measure gets 1 to 5 points. The points are multiplied by their weights and added up.

| Points | Gross NPA (30%) | CAR (25%) | Debt to equity (25%) | Credit rating (20%) |
|---|---|---|---|---|
| 1 | Up to 1.5% | 25% or more | Below 3 | AAA |
| 2 | Above 1.5 to 3% | 21 to below 25% | 3 to below 4 | AA group |
| 3 | Above 3 to 5% | 18 to below 21% | 4 to below 6 | A group |
| 4 | Above 5 to 8% | 15 to below 18% | 6 to 8 | BBB group |
| 5 | Above 8% | Below 15% | Above 8, or negative | Below BBB− |

**Risk level:** up to 2 is Low, above 2 and up to 3 is Moderate, above 3 is High.

- **Gross NPA:** share of loans that have gone bad
- **CAR:** capital adequacy ratio, the lender's cushion against losses

## Key findings

- **Cholamandalam** scores highest in this model for Mar 2026 (3.05), mainly because of its debt to equity ratio. It is rated AA+ by the rating agency.
- **PNB Housing** improved from 2.55 to 1.45 between Mar 2023 and Mar 2026 as its bad loans fell.
- **The model tracked DHFL's collapse.** Its score rose from 2.75 to 3.70 to 5.00 between Mar 2018 and Mar 2020.
- **The model missed Sammaan Capital's downgrade.** It scored 1.75 (Low) in Mar 2019, before its rating was cut to AA by Mar 2020.

## Limits

- The point ranges and weights are my judgement, not an official standard.
- Liquidity is not included, although it mattered in DHFL's collapse.
- DHFL and Sammaan Capital use 2018 to 2021 data, so they are kept out of the current ranking.

## Disclaimer

This is a student project, solely for educational purposes. The scores are the output of a simple model based on my own judgement and publicly available data, and may contain errors. They are not official credit ratings, investment advice, or a statement about any company's actual financial health.

This project is not affiliated with or endorsed by any company or rating agency named here. If you spot an error, please open an issue and I will check it.

## Data

39 company-years of data from Screener.in, annual reports, company results and rating agency reports. The figures are in [`src/data.json`](src/data.json).

## Built with

React 19, Vite and plain CSS. The charts are hand-written SVG, with no chart library. Hosted on Vercel.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm ci
npm run dev
```

Then open http://localhost:5173.

To look at it without installing anything, download [`Open-dashboard.html`](Open-dashboard.html) and open it in a browser.

## Project structure

```
src/
  data.json     scores and figures for each lender and year
  score.js      weights, point ranges and scoring functions
  App.jsx       the five screens
  charts.jsx    SVG charts and the risk meter
  style.css     colours and layout
```

## Author

Darshita, Economics Honours student
