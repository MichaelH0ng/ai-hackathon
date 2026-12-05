# NorthStar

**Keep your financial goals in sight.**

Design reference: [NorthStar Brand Guidelines](BRAND_GUIDELINES.md)

NorthStar brings everyday accounts, savings plans, and spending choices into one beginner-friendly dashboard:

1. **See your money.** Add accounts manually or connect through Plaid to review balances, holdings, net worth, cash flow, top spending, upcoming bills, and recent transactions.
2. **Plan ahead.** Set savings goals, estimate retirement savings, and see how a purchase could affect a goal's timeline.
3. **Track your NorthStar.** A solar-system visualization brings planets into orbit as you reach savings-goal milestones.
4. **Ask Polaris.** Ask questions about balances, goals, spending, or retirement using your dashboard data. Financial-chat context is sent to the configured AI service.
5. **Check a price or study.** Compare a purchase with your goals, or create a day-by-day exam plan.

## Run it

```bash
npm install
npm run dev              # app on http://localhost:5173 (+ API on :8787)
```

With no accounts added, Home shows a three-step setup (add your money, set a goal, check a purchase), and every other tab says what it needs. Tap **Just exploring? Use sample accounts** for labeled sample balances, or **Settings → Load demo** for the $1,199 new phone and spring break goals.

Optional:
- **Photo reading**: `cp .env.example .env`, add an Anthropic API key, then restart. Typed prices work without a key.
- **Money dashboard (Plaid)**: add `PLAID_CLIENT_ID`, `PLAID_SANDBOX_SECRET` and `PLAID_ENV=sandbox` to `.env`. On the Money page, tap **Use a test student bank** (made-up data you can edit in `server/sandboxStudent.ts`), or **Connect a bank** and sign in with `user_good` / `pass_good` for Plaid's own test data. Bank connections are saved in `server/data/` (git-ignored).
- **On your phone** (same Wi-Fi): `npm run dev:phone` and open the "Network" URL.
- **Tests**: `npm test`

# Creates the 30-second demo for our North Star Pitch
## 30-second demo

1. **Home**: open **Settings → Load demo**. In "How much can you save this week?", turn the dial from $15 to $30. The $1,199 new phone goal moves closer as you increase weekly savings. Tap **Save $30/week to my plan**.
2. **Check a price**: take a photo of a price tag, or type AirPods for $129.
   - It shows 7h 10m of work, the new phone arriving 60 days later and the trip 36 days later.
   - Tap **Skip it and keep $129**.
3. **New phone goal**: in "What if I buy something?", enter dinner out for $20 and cook at home for $5.
   - Dinner out adds 9.3 days and cooking adds 2.3 days.
   - Tap **Get cook at home instead**.

## Code map

| | |
|---|---|
| `src/lib/finance.ts` | Weeks to goal, what-if delay, deadline amount, recommendation text, hours of work |
| `src/lib/storage.ts` | Browser storage (localStorage) + sample data |
| `src/components/Landing.tsx` | Home page: hero, `SavingsPlanner` (weekly-savings `CometDial`), three feature cards |
| `src/components/PriceCheck.tsx` | Photo or typed price → hours of work, delay per goal, skip / cheaper / buy |
| `src/components/Money*.tsx` | Savings-goal forms and goal pages |
| `src/lib/money.ts` | Net worth, cash flow, top categories, upcoming bills, transfer detection (ported from money-dashboard) |
| `src/components/WealthDashboard.tsx` | Accounts, goal progress, budget, opportunity cost, and retirement planning |
| `src/components/NorthStar.tsx` | Solar-system progress visualization tied to savings-goal milestones |
| `src/components/MoneyAssistant.tsx` | Polaris chat. Sends your question and a dashboard summary to `/api/financial-chat`, which calls Claude |
| `src/lib/moneyAssistant.ts` | Built-in template answers, used as a fallback when the AI answer is unavailable or doesn't match the computed facts |
| `src/lib/localData.ts` | Export and delete everything NorthStar keeps in browser storage |
| `src/components/FirstRunHome.tsx` | Home setup steps and the "no accounts yet" banner used on the other tabs |
| `src/components/MoneyDashboard.tsx` | Connected bank activity and spending details |
| `server/plaid.ts` | `/api/plaid/*`: link token, exchange, sandbox test bank, dashboard data, disconnect |
| `server/index.ts` | `/api/scan`: image → item, price and a cheaper option, via Claude |

**Formulas**
- Weeks to goal = (goal − saved) ÷ weekly savings.
- Delay = cost ÷ weekly savings × 7. This assumes the cost comes from savings.
- Suggested study hours grow with the gap between readiness (confidence or latest quiz) and the target grade. It's a rough estimate, not a grade prediction.

## Privacy and data

- **Saved in your browser (localStorage):** your profile, goals, history, manual account balances, and plan numbers. Nothing here leaves your device unless a feature below sends it.
- **Saved on the server (`server/data/`, git-ignored):** Plaid connections, including access tokens, plus synced transactions. Access tokens never reach the browser.
- **Sent to Claude (Anthropic) through the server:** Polaris questions with a summary of your dashboard data (balances, transactions, goals), photos for price scanning, and the data behind safe-to-spend explanations and savings plans. The API key stays on the server.
- **Hide amounts** (`src/lib/privacy.ts`) only masks numbers on screen. It does not change what is sent to Claude.
- **In the app:** Settings → **Your data** has **Export my data** (a JSON file of everything in this browser) and **Delete my data**, plus a link to a plain-language privacy page (`src/components/PrivacyPage.tsx`). Keep that page in step with the code whenever a feature starts saving or sending something new.

This is a single-user local app. It is not ready to host for other people until it has user accounts and per-user encrypted token storage (see `PRODUCT_READINESS_AUDIT.md`).

## Linked portfolios

In **Accounts**, choose **Connect portfolio** to link a brokerage or retirement account through Plaid Investments. Connected account balances appear once, with individual holdings expandable inside the matching account. Holdings are included in account balances and are not added to net worth a second time. **Refresh** retrieves the latest data available from Plaid; this is not a live market-price feed.

Set `PLAID_CLIENT_ID`, `PLAID_SANDBOX_SECRET`, and `PLAID_ENV=sandbox` in the ignored server `.env` file, then restart the API. A sandbox secret alone is not enough: the matching Client ID is required. **Test portfolio** creates a Plaid sandbox investment connection without real credentials. **Connect a portfolio** opens Plaid Link for supported investment accounts. Sandbox never connects real accounts.

Real portfolios require approved Plaid Production access with Investments, the Production secret in `PLAID_PRODUCTION_SECRET`, and `PLAID_ENV=production` (the older single `PLAID_SECRET` name still works). Production and sandbox connection files are kept separate. This local app uses a single local-user connection store; user authentication and per-user token storage are required before deploying it as a multi-user service.
