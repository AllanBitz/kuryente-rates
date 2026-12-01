# Kuryente Calc rates

`rates.json` holds the published electricity rates the Kuryente Calc app downloads when it opens.
Change it here and every phone gets the new rates within a day, with no app update.

## Updating a rate by hand

1. Edit `rates.json`:
   - Change the utility's charges (see the two styles below).
   - Set that utility's `"asOf"` to the billing month, like `"2026-12"`.
   - Update `"source"` to say where the number came from.
   - Set `"updated"` at the top to today's date, like `"2026-12-15"`. **Phones ignore the file if this
     date isn't newer than the last one.**
2. Check it:
   ```powershell
   node check-rates.mjs
   ```
3. Commit and push (or upload it on github.com with **Add file → Upload files**).

## Two ways to write a utility's rate

**Full breakdown** (when the utility posts every charge, like MECO): list each charge under `perKwh`.

**One number** (when only the total residential rate is announced, like most news reports):

```json
"fixedPerMonth": [],
"perKwh": [
  { "group": "Total", "name": "Residential rate (all charges)", "rate": 14.96 }
]
```

## Adding a utility

Add a new entry to `utilities` with a short lowercase `id` (like `"veco"`). It shows up in the app's
utility list automatically. Never remove or rename an existing `id`: people who picked it would lose
their rate.

## Rules the app enforces

The app rejects the whole file (and keeps its last good rates) if any utility's total is outside
₱5–40/kWh, a field is missing, or the JSON is broken. `check-rates.mjs` runs the same checks.

## Where the rates come from

See `UPDATE-CHECKLIST.md`, which the monthly rate check follows.
