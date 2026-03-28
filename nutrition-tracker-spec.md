# Offline-First Data Strategy

## Overview

NutriLog ships with a large local food database derived from the Open Food Facts (OFF) dataset. This section describes how that database is built, loaded, and queried.

## Build Script

A Node.js TypeScript script at `scripts/build-food-db.ts` is run once at development time (or in CI) via `npm run build:db`. It:

1. Streams and decompresses `https://static.openfoodfacts.org/data/openfoodfacts-products.jsonl.gz` directly in memory (no temp file) using Node.js built-ins (`https`, `zlib`, `readline`).
2. Filters each product: all four macros must be present (`energy-kcal_100g`, `proteins_100g`, `fat_100g`, `carbohydrates_100g`) AND (`completeness >= 0.5` OR `unique_scans_n >= 10`).
3. Extracts a compact `ProcessedProduct` object per product (barcode, name, brand, image URL, per-100g macros + micros, serving quantity).
4. Keeps at most 80,000 products.
5. Writes `public/foods.json` (compact JSON array) and `public/db-meta.json` (`{ count, builtAt, version }`).

## App Startup: One-Time IndexedDB Import

On first launch, `DBInitializer.tsx` checks whether `nutrilog-foods-db` IndexedDB is already populated (keyed by version). If not, it fetches `/foods.json` and bulk-imports it into IndexedDB in 500-product chunks, showing a progress overlay. Subsequent launches skip the import entirely.

## Search Priority

Food search follows this priority order:

1. **Local common foods** (`src/data/commonFoods.ts`) — instant, synchronous, ~150 whole foods.
2. **IndexedDB OFF products** (`src/data/offDatabase.ts`) — async substring search over up to 80,000 OFF products, ~100 ms.
3. **Live OFF API** (optional) — only when the user enables "Live API fallback" in Settings (`localStorage['nutrilog-api-fallback'] = 'true'`). Disabled by default.

Sources are labeled in the search dropdown: green "Local", indigo "DB", blue "Live".

## Settings: DB Stats

The Settings page shows a "Food Database" section with:
- Number of products indexed (from `/db-meta.json`)
- Database build timestamp
- Toggle for live API fallback
- Reminder to re-run `npm run build:db` to refresh
- Graceful fallback message when `db-meta.json` is absent

---

# NutriLog — Daily Nutrition Tracker App

## Overview

A personal daily nutrition tracking web app that lets me log everything I eat by describing meals in natural language (e.g., "6 oz chicken thigh, 100g cooked rice, 1 cup broccoli"). The app calculates macro and micronutrient intake using the **Open Food Facts API** (free, no API key required) and a local database of common whole foods, stores all data persistently so I can look back at any day, and provides charts/visualizations to track my progress over time.

This is a tool I will use **every single day** — it needs to be fast, intuitive, and reliable.

---

## Tech Stack

- **Frontend:** React (with TypeScript)
- **Styling:** Tailwind CSS
- **Charts:** Recharts or Chart.js
- **Nutrition Data:** Open Food Facts API (free, no API key required) + local common foods database
- **Persistent Storage:** LocalStorage or IndexedDB (no backend needed — all data stays on the user's device)
- **Build Tool:** Vite
- **No paid APIs.** No OpenAI, no ChatGPT, no Claude API. All nutrition lookup is done via the free Open Food Facts API.

---

## Core Features

### 1. Food Input & Search

- A text input where I type a food item with quantity and unit, e.g.:
  - `6 oz chicken thigh`
  - `100g cooked white rice`
  - `1 cup broccoli`
  - `2 large eggs`
  - `1 tbsp olive oil`
- When I type, the app immediately shows matching results from the local common foods database, then searches the Open Food Facts API and appends those results below.
- Local results show a "Local" badge; Open Food Facts results show an "OFF" badge.
- I select the correct match, confirm the serving size/quantity, and it gets added to my log for that meal.
- Support common units: oz, g, cups, tbsp, tsp, pieces, slices, etc.
- Include a **unit converter** — data is per 100g, so the app needs to convert based on what I actually ate (e.g., 6 oz = 170g, so multiply the per-100g values by 1.7).

### 2. Meal Organization

- Each day is divided into meals:
  - **Breakfast**
  - **Lunch**
  - **Dinner**
  - **Snacks**
- I can add food items to any meal.
- I can delete or edit items after adding them.
- Show a running total of calories, protein, carbs, and fat for each meal and for the entire day.

### 3. Manual Entry (Critical Feature)

- A "Manual Entry" button/mode for when I eat out or the food isn't in the database.
- This button is made prominent since Open Food Facts has less whole food coverage than the local database.
- Manual entry form fields:
  - Food name (free text, e.g., "Restaurant burger")
  - Calories (required)
  - Protein (g)
  - Total Fat (g)
  - Carbohydrates (g)
  - Fiber (g)
  - Sugar (g)
  - Sodium (mg)
  - Any other fields are optional — user can leave them blank
- Manual entries appear in the log just like database-sourced entries, but with a small badge/indicator showing they were manually entered.

### 4. Nutrition Breakdown Display

For each food item and for daily totals, show:

**Macronutrients (always visible):**
- Calories (kcal)
- Protein (g)
- Total Fat (g)
  - Saturated Fat (g)
  - Trans Fat (g) — if available
- Carbohydrates (g)
  - Fiber (g)
  - Sugar (g)
- Cholesterol (mg)
- Sodium (mg)

**Micronutrients (expandable/collapsible section):**
- Vitamin A (mcg)
- Vitamin C (mg)
- Vitamin D (mcg)
- Vitamin E (mg)
- Vitamin K (mcg)
- B Vitamins (B1, B2, B3, B5, B6, B12, Folate)
- Calcium (mg)
- Iron (mg)
- Magnesium (mg)
- Phosphorus (mg)
- Potassium (mg)
- Zinc (mg)
- Selenium (mcg)

Show % Daily Value where applicable (based on FDA 2,000 cal reference diet).

When a nutrient value is absent, display "—" rather than "0".

### 5. Daily Goals & Targets

- Let me set custom daily targets:
  - Calorie goal (e.g., 2,200 kcal)
  - Protein goal (e.g., 180g)
  - Fat limit (optional)
  - Carb target (optional)
  - Fiber target (optional)
- Show progress bars or ring charts on the daily view showing how close I am to each goal.
- Goals persist across sessions (saved to local storage).

### 6. Persistent Data Storage

- All logged meals and nutrition data are saved to **IndexedDB** (preferred) or **LocalStorage**.
- Data structure should be organized by date, e.g.:
  ```
  {
    "2026-03-27": {
      meals: {
        breakfast: [ { name, calories, protein, fat, carbs, ... , source: "off" | "local" | "manual", offId? } ],
        lunch: [...],
        dinner: [...],
        snacks: [...]
      },
      goals: { calories: 2200, protein: 180, ... }
    }
  }
  ```
- I should be able to navigate to any past date and see exactly what I ate.
- Include an **export to JSON** button so I can back up my data.
- Include an **import from JSON** button so I can restore from a backup.

### 7. Calendar / History View

- A calendar view or date picker that lets me jump to any past day.
- Days with logged data should be visually indicated (e.g., a dot or highlight on the calendar).
- Clicking a date opens that day's full food log and nutrition summary.

### 8. Charts & Visualizations

This is the fun part. Include a **Dashboard / Trends** page with:

- **Calorie trend line chart** — daily calories over the past 7 / 14 / 30 / 90 days with a horizontal line showing my goal.
- **Protein trend line chart** — same as above but for protein.
- **Macro pie chart** — for any given day, show the calorie breakdown by macronutrient (protein vs fat vs carbs as % of total calories). Use the standard 4 cal/g protein, 4 cal/g carbs, 9 cal/g fat.
- **Weekly average bar chart** — average daily calories, protein, fat, carbs per week over the past month.
- **Streak tracker** — how many consecutive days I've hit my protein goal and/or stayed within my calorie target.
- **Micronutrient heatmap or bar chart** — for a selected day, show how I did against Daily Values for key vitamins and minerals (like a nutrition report card).

All charts should be interactive (tooltips on hover showing exact values).

---

## UI / UX Guidelines

- **Clean, minimal design.** Think health-app aesthetic — lots of white space, soft colors, easy on the eyes.
- **Mobile-first responsive layout.** I'll mostly use this on my phone during meals.
- **Dark mode support** (toggle in settings).
- **Fast.** Search should debounce input (300ms) and feel snappy. Local common food results appear instantly. No unnecessary loading spinners.
- **Today's date is the default view.** When I open the app, I see today's log immediately.
- **Navigation:** Simple top or bottom nav with tabs:
  - **Today** (daily log + food input)
  - **History** (calendar view)
  - **Trends** (charts/dashboard)
  - **Settings** (goals, dark mode, export/import)
- **Attribution footer** on every page: "Nutrition data from Open Food Facts (openfoodfacts.org)"

---

## Open Food Facts API Integration

- **Base URL:** `https://world.openfoodfacts.org/api/v2/`
- **Endpoints to use:**
  - Search: `https://world.openfoodfacts.org/cgi/search.pl?search_terms={query}&json=1&page_size=10`
  - Product lookup by barcode: `https://world.openfoodfacts.org/api/v2/product/{barcode}`
- **No API key required.**
- **Required header on all requests:** `User-Agent: NutriLog/1.0 (nutrilog-app)`
- **Attribution:** An attribution footer must appear on every page: "Nutrition data from Open Food Facts (openfoodfacts.org)" (data is licensed under ODbL)
- **Data format:** All nutrient values are per 100g, found in the `product.nutriments` object.

### Nutriment fields to extract (from `nutriments` object):

| Field | Nutrient |
|---|---|
| `energy-kcal_100g` | Calories (kcal) |
| `proteins_100g` | Protein (g) |
| `fat_100g` | Total Fat (g) |
| `saturated-fat_100g` | Saturated Fat (g) |
| `trans-fat_100g` | Trans Fat (g) |
| `carbohydrates_100g` | Carbohydrates (g) |
| `fiber_100g` | Fiber (g) |
| `sugars_100g` | Sugar (g) |
| `sodium_100g` | Sodium (g → multiply by 1000 for mg) |
| `cholesterol_100g` | Cholesterol (g → multiply by 1000 for mg) |
| `vitamin-a_100g` | Vitamin A |
| `vitamin-c_100g` | Vitamin C |
| `vitamin-d_100g` | Vitamin D |
| `vitamin-e_100g` | Vitamin E |
| `vitamin-k_100g` | Vitamin K |
| `vitamin-b1_100g` | B1 (Thiamine) |
| `vitamin-b2_100g` | B2 (Riboflavin) |
| `vitamin-pp_100g` | B3 (Niacin) |
| `vitamin-b5_100g` | B5 (Pantothenic Acid) |
| `vitamin-b6_100g` | B6 |
| `vitamin-b9_100g` | Folate |
| `vitamin-b12_100g` | B12 |
| `calcium_100g` | Calcium |
| `iron_100g` | Iron |
| `magnesium_100g` | Magnesium |
| `phosphorus_100g` | Phosphorus |
| `potassium_100g` | Potassium |
| `zinc_100g` | Zinc |
| `selenium_100g` | Selenium |

---

## Local Common Foods Database

A bundled `src/data/commonFoods.ts` file provides ~150 common whole foods with accurate per-100g nutrition data. This enables instant search results without any network request for everyday whole foods.

Categories covered:
- **Proteins:** chicken breast, chicken thigh, ground beef (80/20 and 93/7), salmon, canned tuna, eggs, turkey breast, pork loin, shrimp, tilapia, cod, Greek yogurt (0% fat), cottage cheese
- **Grains/Carbs:** white rice (cooked), brown rice (cooked), oats (dry), whole wheat bread, white bread, pasta (cooked), quinoa (cooked), sweet potato, baked potato, corn tortilla
- **Vegetables:** broccoli, spinach, kale, carrots, tomato, cucumber, bell pepper, onion, garlic, romaine lettuce, mushrooms, zucchini, asparagus, green beans, peas, edamame
- **Fruits:** banana, apple, orange, strawberries, blueberries, grapes, mango, avocado, watermelon, pineapple
- **Dairy:** whole milk, 2% milk, cheddar cheese, mozzarella, butter, cream cheese, sour cream
- **Nuts/Fats:** almonds, walnuts, peanut butter, olive oil, coconut oil, chia seeds, flaxseed
- **Legumes:** black beans (cooked), lentils (cooked), chickpeas (cooked), kidney beans (cooked)
- **Other:** tofu, tempeh, whey protein powder, dark chocolate

---

## Edge Cases & Details to Handle

- **Serving size math:** Data is per 100g. The app must correctly convert user input (e.g., "6 oz" = 170.1g → multiply all per-100g values by 1.701).
- **Common serving sizes:** For items like eggs, provide presets (1 large egg = ~50g) so the user doesn't have to always enter grams.
- **Missing nutrients:** When a nutrient value is absent from the data source, display "—" not "0".
- **Duplicate prevention:** If I accidentally add the same item twice, make it easy to delete one.
- **Offline resilience:** Since data is stored locally, the app should work fine without internet for viewing past logs and the local common foods database. Only the OFF search requires a connection.
- **Empty states:** Show friendly messages when no food is logged yet ("No meals logged yet — start by adding your breakfast!").
- **Product serving size:** If an OFF product includes a `serving_quantity`, offer a "Use product serving (Xg)" button to pre-fill the quantity.

---

## Folder Structure (Suggested)

```
nutrilog/
├── public/
├── src/
│   ├── components/
│   │   ├── FoodSearch.tsx        # OFF search + local common foods autocomplete
│   │   ├── ManualEntry.tsx       # Manual nutrition entry form
│   │   ├── MealSection.tsx       # Breakfast/Lunch/Dinner/Snacks
│   │   ├── FoodItem.tsx          # Individual food item row
│   │   ├── NutritionSummary.tsx  # Daily totals + macro breakdown
│   │   ├── GoalProgress.tsx      # Progress bars/rings for goals
│   │   ├── CalendarView.tsx      # History calendar
│   │   ├── Charts/
│   │   │   ├── CalorieTrend.tsx
│   │   │   ├── ProteinTrend.tsx
│   │   │   ├── MacroPieChart.tsx
│   │   │   ├── WeeklyAverages.tsx
│   │   │   ├── StreakTracker.tsx
│   │   │   └── MicronutrientReport.tsx
│   │   └── Layout/
│   │       ├── Navbar.tsx
│   │       └── Settings.tsx
│   ├── hooks/
│   │   ├── useNutritionDB.ts     # OFF API calls + local common foods search
│   │   └── useFoodLog.ts         # IndexedDB read/write
│   ├── data/
│   │   └── commonFoods.ts        # Local database of ~150 common whole foods
│   ├── utils/
│   │   ├── unitConversion.ts     # oz→g, cups→ml, etc.
│   │   ├── nutrientMapping.ts    # OFF nutriments → NutrientData mapper
│   │   └── dailyValues.ts       # FDA daily reference values
│   ├── types/
│   │   └── index.ts              # TypeScript interfaces
│   ├── App.tsx
│   └── main.tsx
├── .env                          # No API key needed for Open Food Facts
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```

---

## Summary

Build me a clean, mobile-first React + TypeScript nutrition tracking app that:
1. Lets me search and log foods using the free Open Food Facts API plus a local common foods database
2. Supports manual entry for foods not in the database
3. Organizes food into meals (breakfast, lunch, dinner, snacks)
4. Shows detailed macro + micronutrient breakdowns
5. Tracks progress toward custom daily calorie/protein goals
6. Stores all data locally in IndexedDB so I never lose my history
7. Has a calendar to browse past days
8. Shows cool interactive charts for trends over time
9. Supports dark mode and works great on mobile
10. Uses zero paid APIs — everything is free
