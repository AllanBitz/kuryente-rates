# Monthly rate check

Instructions for the monthly rate check (a scheduled Claude task). Edit this file to change what it does.

## Goal

Find each utility's current **residential** rate, draft an updated `rates.json`, and show the owner
the changes with sources. **Never publish (commit/push) without the owner's yes in chat.**

## Utilities and where to look

Check every utility in this table. If one is in the table but not yet in `rates.json`, add it as a new
entry once you find a sourced rate (use the `id` below, and the city/area as `area`).

| id | Utility | Area (`area`) | Where it posts rates |
|----|---------|---------------|----------------------|
| meco | Mactan Electric Company | Lapu-Lapu City & Cordova, Cebu | mecomactan.com (PDF postings, e.g. "Breakdown" of generation charge), MECO Facebook page, Cebu news (SunStar Cebu, The Freeman / Philstar) |
| cebeco1 | Cebu I Electric Cooperative (CEBECO I) | Southern Cebu | CEBECO I Facebook page / website, Cebu news (SunStar Cebu, The Freeman) |
| cebeco2 | Cebu II Electric Cooperative (CEBECO II) | Northern Cebu | CEBECO II Facebook page / website, Cebu news |
| cebeco3 | Cebu III Electric Cooperative (CEBECO III) | Western Cebu (Toledo & nearby) | CEBECO III Facebook page / website, Cebu news |
| meralco | Manila Electric Company | Metro Manila & nearby provinces | meralco.com news/advisories (monthly rate announcement, usually ~2nd week); widely reported by national news |
| veco | Visayan Electric | Cebu City, Mandaue, Talisay & nearby | visayanelectric.com/post, SunStar Cebu, The Freeman / Philstar (monthly "residential rate" articles) |
| davaolight | Davao Light & Power Co. | Davao City & nearby | davaolight.com advisories, Davao Light Facebook page, SunStar Davao / Mindanao Times |
| cepalco | Cagayan Electric Power & Light Co. | Cagayan de Oro & nearby | CEPALCO website and Facebook page, Mindanao news (SunStar CDO, BusinessWorld) |
| morepower | MORE Electric and Power Corp. (MORE Power) | Iloilo City | MORE Power website / Facebook page, Panay News, Daily Guardian |
| beneco | Benguet Electric Cooperative | Baguio City & Benguet | BENECO website / Facebook page, Baguio news (SunStar Baguio, Herald Express) |

CEBECO I, II and III are separate cooperatives with different rates: keep them as three entries and
check that each source is for the right one (in the app, `name` is "CEBECO I", "CEBECO II", "CEBECO III").
If a cooperative's area in the table looks wrong, use the area the cooperative itself states.

Use the **regular residential** rate. For Meralco, use the overall rate for a typical household
(the figure in its monthly announcement), not a single bracket.

## Steps

1. Read `rates.json`. Copy it to a scratch file first so you can compare later.
2. For each utility in the file, search for the latest residential rate. Prefer the utility's own
   website or post; news reports are fine when they quote the utility. Note the billing month and the
   source URL.
3. Only change a utility when you found a rate for a **newer** month than its `asOf`, from a source
   you can link to. If unsure, leave it and say why.
   - If the source lists every charge, update the `perKwh` breakdown.
   - If it only gives a total (₱/kWh), replace `perKwh` with a single line:
     `{ "group": "Total", "name": "Residential rate (all charges)", "rate": <number> }` and set
     `fixedPerMonth` to `[]`.
   - Set `asOf` to the billing month (`YYYY-MM`) and `source` to a short description, e.g.
     `"Visayan Electric announcement, Dec 2026"`.
4. If anything changed, set `updated` to today's date (`YYYY-MM-DD`).
5. Run `node check-rates.mjs rates.json <scratch copy>` and fix any ✗ problems.
6. Report to the owner, short and in plain words: each utility's old → new rate, the month, the source
   link, and anything you couldn't find. Ask: "Publish these rates?"
7. Only after the owner says yes (if `git` isn't recognized, use `& "C:\Program Files\Git\cmd\git.exe"`):
   - `git add rates.json; git commit -m "Rates for <month>"; git push`
   - Copy `rates.json` to `..\kuryente-calc\src\data\rates.json` so the next app release ships with
     them too.
   If the owner says no, restore the scratch copy.

## Never

- Publish without the owner's yes.
- Remove or rename a utility `id`.
- Guess a number or fill one in from an old month.
- Use a business/commercial or lifeline rate in place of the regular residential rate.
