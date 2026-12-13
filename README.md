# SpendWise

**Spend smarter. Live better.**

SpendWise is a React Native + Expo personal finance mobile application built with the soft pastel **Ocean Breeze** design system. It helps users track daily expenses and income, compare weekly and monthly spending shifts, manage overall and category budgets, monitor savings goals, and uncover dynamic financial insights — all stored locally on-device.

---

## Features

- **Ocean Breeze Fintech UI**: Light, airy pastel-blue aesthetic (`#EFF6FF`, `#FFFFFF`, `#3987E8` → `#75BDF2` gradients), rounded `22px` cards, soft blue shadows, floating bottom navigation bar, and prominent `+` quick-add action.
- **Home Dashboard**:
  - Monthly Income, Monthly Expenses, Monthly Savings (`Income − Expenses`), Remaining Budget, and Current Savings Balance.
  - Period Switcher: **This Week**, **Last Week**, **This Month**, **Last Month**, and **Custom Date Range**.
  - Weekly & Monthly comparisons with directional percentage badges.
  - Smooth SVG Spending Trend Graph, 6-Month Income vs Expense Chart, Category Breakdown Donut, Budget Progress, and Recent Transactions.
- **Expense & Income Management**:
  - Add, edit, and delete transactions across 11 expense categories and 7 income categories.
  - Payment methods: UPI, Cash, Debit Card, Credit Card, Bank Transfer.
  - Default INR (`₹`) currency with support for USD (`$`), EUR (`€`), and GBP (`£`).
- **Transaction History (Activity)**:
  - Instant search, date filters, category filters, income/expense filters, sorting (newest/oldest/highest/lowest), and date-grouped sections.
- **Savings Tracker**:
  - Monthly savings target with animated progress ring.
  - Individual savings goals (e.g., New Laptop, Emergency Fund, Vacation) with target dates, remaining amounts, and contribution history (`Savings = Income − Expenses` — goal contributions never double-count as expenses).
- **Budget Management**:
  - Overall monthly budget and category-wise limits with color-coded progress bars and near-limit / exceeded warnings.
- **Analytics & Dynamic Insights**:
  - Weekly, Monthly, and Category breakdowns plus live generated financial insights based on actual transactions, budgets, and goals.
- **Habits, Reminders & CSV Export**:
  - No-spend day tracker, logging & under-budget streaks, recurring expense reminders with one-tap "Log Paid", and CSV export via native share sheet.

---

## Technology Stack

- **Framework**: React Native (`0.88.2`) + Expo (`~58.1.3`) + Expo Router (`~58.1.0`)
- **Language**: TypeScript (`~6.0.3`, strict mode)
- **Persistence**: `@react-native-async-storage/async-storage`
- **Charts & Icons**: `react-native-svg`, `lucide-react-native`, `expo-linear-gradient`, `react-native-reanimated`
- **Utilities**: `expo-file-system`, `expo-sharing`, `expo-haptics`
- **Expo Go Compatible**: 100% compatible with Expo Go on Android and iOS (no custom native build required for development).

---

## Project Structure

```text
SpendWise/
├── app/
│   ├── _layout.tsx             # Root stack & Ocean Breeze light theme
│   ├── (tabs)/
│   │   ├── _layout.tsx         # Floating white bottom navigation bar
│   │   ├── index.tsx           # Home Dashboard
│   │   ├── activity.tsx        # Transaction History & Filters
│   │   ├── analytics.tsx       # Weekly/Monthly/Category Analytics & Insights
│   │   ├── savings.tsx         # Savings Tracker & Goals
│   │   └── profile.tsx         # Summary, Streaks, Reminders, CSV Export & Settings
│   ├── transaction/
│   │   ├── add.tsx             # Add Transaction modal
│   │   └── [id].tsx            # Edit / Delete Transaction modal
│   ├── budget/
│   │   └── index.tsx           # Budget Management screen
│   └── savings/
│       ├── add.tsx             # Create Savings Goal modal
│       └── [id].tsx            # Savings Goal Detail & Contributions
├── components/
│   ├── cards/                  # HeroBalanceCard, ComparisonBannerCard, BudgetProgressCard, SavingsGoalCard
│   ├── charts/                 # ProgressRing, SpendingTrendChart, IncomeExpenseBarChart, CategoryBreakdownChart
│   ├── common/                 # ScreenWrapper, OceanCard, GradientButton, FloatingTabBar, CategoryIcon, PeriodSelector
│   └── transactions/           # TransactionRow, TransactionForm
├── constants/
│   ├── theme.ts                # Ocean Breeze palette, gradients, radii, shadows, typography
│   └── categories.ts           # Expense/Income categories, payment methods, currencies
├── database/
│   ├── storage.ts              # AsyncStorage persistence layer
│   └── seedData.ts             # Initial realistic INR dataset
├── hooks/
│   └── useSpendWise.tsx        # Reactive finance state & CRUD actions
├── services/
│   ├── financeCalculator.ts    # Pure calculation & comparison engine
│   ├── insightsEngine.ts       # Dynamic financial insights generator
│   └── csvExport.ts            # CSV builder & native file sharing
├── utils/
│   ├── currency.ts             # Currency formatting (INR ₹ default)
│   └── date.ts                 # Week/Month/Custom range helpers
└── types/
    └── finance.ts              # TypeScript domain models
```

---

## Installation & Running with Expo Go

1. **Clone the repository**:
   ```bash
   git clone https://github.com/lakshita1109/SpendWise.git
   cd SpendWise
   ```
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Start the Expo development server**:
   ```bash
   npx expo start
   ```
4. **Open on Android**:
   - Install **Expo Go** from the Google Play Store.
   - Ensure your laptop and Android phone are on the same Wi-Fi network.
   - Scan the QR code shown in the terminal using Expo Go.
   - If local Wi-Fi discovery is blocked by a firewall or AP isolation, run:
     ```bash
     npx expo start --tunnel
     ```

---

## Building an Installable Android APK (EAS Build)

To install SpendWise as a standalone Android `.apk` without Expo Go:

1. Install EAS CLI and log in:
   ```bash
   npm install -g eas-cli
   eas login
   ```
2. Build the preview APK (configured in `eas.json`):
   ```bash
   eas build -p android --profile preview
   ```
3. Download and install the generated `.apk` on your Android device when the build completes.

---

## Application Screenshots

| Home Dashboard | Activity History | Analytics & Insights | Savings Tracker |
| :---: | :---: | :---: | :---: |
| *Hero balance, period comparisons, trend & category charts* | *Search, filters, date-grouped ledger* | *Weekly, monthly & category insights* | *Monthly savings ring & goal cards* |

*(Run the app in Expo Go on your device to capture and add screenshots to `docs/screenshots/` if desired.)*
