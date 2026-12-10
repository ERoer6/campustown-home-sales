# Campus Homes: college-town sale explorer

## What this site is for

Campus Homes helps students and prospective residents compare completed home sales across 18 towns near 11 universities. The page shows each city's median qualifying sale price and total completed sales, then provides a city profile with the middle 50% of qualifying prices, distance to campus, and days from listing to contract.

The opening section has an editorial city index: hovering or focusing a featured city updates a shared-scale price lens with that city's median, middle 50% price range, sale count, and median distance to campus. A dashed marker shows the overall median. Clicking a city opens its full data profile. The profile also has Previous and Next controls to browse all 18 places. These values come from the same generated summary as the comparison chart.

The full city comparison sits in a short, scrollable list so its profile stays nearby. In narrower layouts the profile appears above the list; selecting a list row brings the updated profile into view.

The comparison switches between median price and completed sales. The city profile follows that choice and uses a burst transition to show the measure change. Selecting a different city reveals its profile in the direction of the selected row: unrevealed content stays blank, then appears muted during the sweep, and becomes clear once the profile is complete. Previous and Next follow the displayed list order. Motion is skipped when the visitor prefers reduced motion.

As visitors scroll, each chapter uses its own entrance: the opening copy reveals vertically while its artwork assembles; summary figures turn upward; the city index approaches its price lens from both sides; comparison cards open from opposite edges; the local comparison turns and grows into place; method steps draw across the page; and the footer settles in. Chart rows reveal as their own list is scrolled. Each entrance runs once per element and is disabled when the visitor prefers reduced motion.

## Live site

[Open the public website](https://eroer6.github.io/campustown-home-sales/) · [View the public repository](https://github.com/ERoer6/campustown-home-sales)

## Part 2: the data lab

[Open the Part 2 data lab](https://eroer6.github.io/campustown-home-sales/part2.html). The page answers Q1–Q6 from the full course dataset and presents the city or campus results for each question. Q7–Q10 recalculate both the written answer and chart when the relevant controls change. The workbench also offers linked city, campus, year, price, bedroom, fireplace, and living-area filters; an interactive city map; synchronized living-area slider and number input; two-city comparison; sortable results; theme choice; and a copyable filtered URL.

The 10 questions use at least four visual forms: bars, dots, a diverging change chart, a rank comparison, and a monthly line chart. The page includes the data quality and coding-agent reflections, methods, empty results, keyboard controls, mobile layout, and reduced-motion support. The living-area filter has synchronized minimum and maximum sliders and number inputs. Design passes cover the data model, question layout, responsive polish, and final rubric refinements.

Run `python3 scripts/build_part2.py` to regenerate `data/part2_data.js` from the untouched source CSV. The script uses Python's standard library and emits 35,442 compact records plus fixed Q1–Q6 answers. Part 2's valid price range is **$10,000 through $5,000,000 inclusive**; 40 low and 31 high records fall outside it. Q2, one side of Q3, and Q9 deliberately use all sale rows, as their prompts specify. `sale_date` supplies year and month; days to contract is `contract_date - list_date`. Missing fireplace values stay Unknown.

The page is a static site, so it requires no backend or build step. Open `part2.html` on GitHub Pages or alongside the generated JavaScript file locally. It does not alter the Part 1 summary or the five original dataset files.

## Data notes

- Source: `data/college_town_home_sales.csv`, course dataset v1.0, 35,442 completed sales. The original CSV is byte-identical to the course template (`git hash-object`: `733611f205df4c2c55e3e538d47201845e6ec81e`). It is never edited by the build script.
- The price chart, overall median, and city profile median and quartiles use `sale_price >= $10,000`, excluding 40 implausibly low prices. This differs intentionally from the description sheet's examples that use $1,000; the rule is shown on the page.
- The sale-count chart and completed-sales profile count include all 35,442 rows, even the 40 low-price records. `listing_id` is the unique key; addresses are never deduplicated.
- The “middle 50%” range uses the 25th and 75th percentiles of qualifying sale prices within the city, with linear interpolation. Its bar is shown on a common $0–$1 million scale, capped at the end of the track; exact amounts are printed beside it.
- Days to contract is `contract_date - list_date`, reported as a median only for rows with both dates and a nonnegative difference. The sample size appears in the city profile. It is **not** `sale_date - list_date`, and missing dates are not treated as zero.
- Median distance to campus is computed from `miles_to_campus`, which is straight-line miles. The site does not use unreliable `home_type` labels, extreme lot sizes, or assessed values as sale prices.
- `scripts/build_city_summary.py` computes all displayed figures and writes `data/city_summary.json` and `data/city_summary.js`. To reproduce: run `python3 scripts/build_city_summary.py` from the repository root. The static site loads the small generated JavaScript file, so it works when opened directly or on GitHub Pages without a build step.

## Tools we used

ChatGPT Codex was the coding agent. The site uses plain HTML, CSS, and JavaScript with no framework or JavaScript dependencies. Python's standard library generates the city summary. The existing course GitHub Actions workflow can publish the files directly.

## Citation

College-town home sales dataset, version 1.0 (2026). University of Illinois-Deloitte Foundation Center for Business Emerging Technologies. Data collected March 2026.

## Local preview

Double-click `index.html` to preview it in a browser. If you prefer a local web server, run `python3 -m http.server 8000` and open `http://localhost:8000/`.

## Project files

The site is in `index.html`, `styles.css`, `motion.css`, `app.js`, and `motion.js`. `scripts/build_city_summary.py` generates `data/city_summary.json` and `data/city_summary.js` from the unchanged course CSV. The repository was created from the course template and retains all five original dataset files and the supplied Pages workflow.
