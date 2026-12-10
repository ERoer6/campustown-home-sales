# Agent log

## 2026-12-01–02: Build a local college-town home sales site

- **Asked:** “帮我完成 先不要push” (Complete it for me; do not push yet.)
- **Agent produced:** A static website with an interactive city comparison, city profiles, a documented data-preparation script, a generated city summary, and this README. The design uses the course dataset and retains the course GitHub Pages workflow.
- **Checked or changed:** The first attempt to download the full template ZIP stalled. The agent fetched the original CSV in line ranges, reassembled it, and checked that its Git blob SHA exactly matches the template's SHA (`733611f205df4c2c55e3e538d47201845e6ec81e`). The analysis script checked 35,442 unique listing IDs, 18 towns, and 40 excluded prices. The agent also checked the site locally. No GitHub push or Canvas submission was made.

The course template's dataset description was read before the site and analysis code were written. The agent's source instructions were the user's request and the course-provided `AGENTS.md` and `docs/data_description_sheet.md`.

## 2026-12-03: Make the local preview work by double-clicking

- **Asked:** “为什么看不到” with a screenshot showing that the city chart could not load its data.
- **Agent produced:** Changed the site to load a generated `data/city_summary.js` script instead of fetching JSON. The build script now writes both formats.
- **Checked or changed:** The initial design worked when served over HTTP but failed when `index.html` was opened directly from Finder because browsers restrict `file://` requests for JSON. The new approach avoids that request while keeping the same calculated figures.

## 2026-12-03: Improve city discovery and browsing

- **Asked:** Apply the useful design ideas from the three reference websites to the existing home-sales site, without pushing.
- **Agent produced:** Added four prominent city entry cards, stronger section typography, and Previous/Next controls for the city profile. Each entry is a real button with a selected state and uses the existing calculated city figures.
- **Checked or changed:** The data-preparation script and source dataset were not changed. The site remains a static local project; no GitHub push or Canvas submission was made.

## 2026-12-06: Adapt an editorial project-index interaction

- **Asked:** Use the interaction style of the Framer Image Project Index component as a reference for the home-sales website.
- **Agent produced:** Reworked the featured-city section into a two-column editorial index. Hovering or keyboard-focusing a city previews it beside the list; clicking opens the city's data profile. The preview uses abstract architecture to avoid implying that an unrelated property photo came from the course data.
- **Checked or changed:** The city price and sale count continue to come from the generated course summary. No source-data files or analysis rules were changed. No push or Canvas submission was made.

## 2026-12-06: Replace decorative preview with price lens

- **Asked:** Explain the city index and make its interaction more interesting than changing a simple image.
- **Agent produced:** Replaced the decorative house preview with a data-driven price lens. Hover or keyboard focus changes the visible median price, middle 50% range on a common scale, sale count, distance to campus, and comparison with the overall median. The previewed row now has its own highlight, separate from the city whose profile is currently open.
- **Checked or changed:** No source dataset or summary calculations were changed. The site remains local; no push or Canvas submission was made.

## 2026-12-06: Shorten the city comparison section

- **Asked:** The 18 data bars take too much space, and the details are too far below for comfortable reading.
- **Agent produced:** Limited the visible list height while keeping all 18 cities scrollable, added a matching-results count, kept the profile beside the list at medium widths, and placed the profile above the list on narrow screens. Tapping a city row on a narrow screen scrolls the updated profile into view.
- **Checked or changed:** Only layout and navigation changed; data calculations were not changed. No GitHub push or Canvas submission was made.

## 2026-12-06: Adopt the selected motion design

- **Asked:** Keep Burst, remove Layers and the design selector.
- **Agent produced:** Applied the burst measure transition and the directional, three-stage city reveal to the project website. Removed all prototype mode controls. Both cards use matching desktop heights; motion respects reduced-motion preferences.
- **Checked or changed:** The underlying dataset and summary calculations were not changed. No push or submission was made.

## 2026-12-06: Add scroll reveals throughout the page

- **Asked:** Make content throughout the page animate as the visitor scrolls instead of appearing as a static HTML page.
- **Agent produced:** Added reading-order reveals for the hero, summary figures, city index, comparison cards and list rows, insight, methodology, and footer. The existing Burst and directional city transitions remain.
- **Checked or changed:** Verified the page registers 59 reveal targets and that methodology items and footer content become visible on scroll. Reduced-motion visitors see content immediately. No data or analysis code was changed; nothing was pushed or submitted.

## 2026-12-06: Give each chapter a distinct entrance

- **Asked:** Make the scroll entrances differ between page sections.
- **Agent produced:** Replaced the shared fade-and-rise with chapter-specific entrances for the opening, summary figures, city index, atlas, local comparison, methodology, and footer. Kept the Burst control interaction and directional city reveal.
- **Checked or changed:** Fixed a fully hidden mask that initially prevented some content from triggering its observer. Rechecked that opening text and comparison cards become visible. Motion is skipped for reduced-motion visitors. No push or submission was made.

## 2026-12-06: Align the right-hand reading column

- **Asked:** Make the right-side content in the comparison and methodology sections start on one vertical line.
- **Agent produced:** Gave both sections the same three-column grid and moved method numbers into the gutter beside the aligned text column. Method rules still draw in as they enter view.
- **Checked or changed:** At a 1440px desktop width, the comparison copy and method headings both start at x=783px. The narrow layout keeps its stacked structure. No data or analysis was changed; nothing was pushed.

## 2026-12-06: Make the opening readable in narrow windows

- **Asked:** The opening title and description did not fit in the visible browser window.
- **Agent produced:** Reduced the title's responsive size and hero spacing, prevented the text grid item from forcing overflow, and stacked the art below the copy at narrower widths. Mirrored the CSS in the local motion preview.
- **Checked or changed:** Verified the complete title, description, and main button were visible in a 1462 × 761 desktop browser viewport, with no horizontal overflow. The dataset and calculations did not change.

## 2026-12-06: Prepare the public Part 1 submission

- **Asked:** Finish the remaining publication and submission steps for Part 1.
- **Agent produced:** Created a public repository from the course template, preserved the five original datasets, committed the finished site, and added the planned public URL to the repository About section and README.
- **Checked or changed:** Confirmed the original CSV matches the template and checked the JavaScript and generated summary. The initial GitHub Actions deployment failed after artifact upload; publishing is being retried with GitHub Pages branch deployment. The site URL must be checked publicly before the Canvas submission.

# 2026-12-09: Part 2 data lab

- **Asked:** Complete the Home Sales Website Project Part 2 directly, then inspect past work for portfolio candidates.
- **Plan:** Preserve the published Part 1 narrative, generate a separate record-level dataset and fixed answers for Part 2, add a dedicated analysis page, then publish and verify it. Apply three progressive design commits: data calculations, questions/interactions, responsive polish.
- **Data:** Read `docs/data_description_sheet.md`; left all original dataset files unchanged. `scripts/build_part2.py` found 35,442 records, 35,371 valid-price records, 40 below $10,000, and 31 above $5 million. Q1–Q6 are computed at build time; Q7–Q10 recompute in the browser.
- **Checks:** Python script ran successfully; `node --check part2.js` passed. Local browser loaded all 10 questions with no console errors. Q7 responded to an exact-bedrooms edit; Q8 handled an invalid price interval; Q9 responded to city/year changes; and theme switching worked. Q7–Q10 default answers were cross-checked independently against the original CSV: 1,106 three-bedroom Champaign sales at $215,000 median; Q8 1,119 sales at 6 median days; Q9 June 2025 with 86 Champaign sales; Q10 3,058 UIUC-area sales at 2.9 median miles. The phone viewport had no page-level horizontal overflow.
- **Publication:** Three progressive commits were pushed to main and GitHub Pages deployed successfully. A final refinement added both minimum and maximum living-area controls, all tied fastest/lowest answers, shorter chart labels on phones, and readable sample sizes. Canvas verification follows publication.

