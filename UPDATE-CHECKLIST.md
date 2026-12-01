# Monthly rate check

Instructions for the monthly rate check (a scheduled Claude task). Edit this file to change what it does.

## Goal

Find each utility's current **residential** rate, draft an updated `rates.json`, and show the owner
the changes with sources. **Never publish (commit/push) without the owner's yes in chat.**

## Utilities and where to look

| id | Utility | Where it posts rates |
|----|---------|----------------------|
| meco | Mactan Electric Company (Lapu-Lapu & Cordova) | mecomactan.com (PDF postings, e.g. "Breakdown" of generation charge), MECO Facebook page, Cebu news (SunStar Cebu, The Freeman / Philstar) |

Utilities to add when the owner asks (not in the app yet):

| id | Utility | Where it posts rates |
|----|---------|----------------------|
| veco | Visayan Electric (Cebu City, Mandaue, Talisay, …) | visayanelectric.com/post, SunStar Cebu, The Freeman / Philstar (monthly "residential rate" articles) |
| cepalco | Cagayan Electric Power & Light (Cagayan de Oro) | official website and Facebook page, Mindanao news |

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
7. Only after the owner says yes:
   - `git add rates.json; git commit -m "Rates for <month>"; git push`
   - Copy `rates.json` to `..\kuryente-calc\src\data\rates.json` so the next app release ships with
     them too.
   If the owner says no, restore the scratch copy.

## Never

- Publish without the owner's yes.
- Remove or rename a utility `id`.
- Guess a number or fill one in from an old month.
- Use a business/commercial or lifeline rate in place of the regular residential rate.
