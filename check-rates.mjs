// Checks rates.json before it is published, and shows what changed.
//
//   node check-rates.mjs                      check rates.json
//   node check-rates.mjs rates.json old.json  check, and compare against an older copy
//
// Exits with code 1 if the file would be rejected by the app.
// Keep the rules in sync with isValidRates() in kuryente-calc/src/lib/rates.ts.

import { readFileSync } from 'node:fs';

const MIN_RATE = 5;
const MAX_RATE = 40;
const BIG_CHANGE = 0.15; // flag month-to-month moves over 15% for a second look

const [file = 'rates.json', oldFile] = process.argv.slice(2);
const load = (f) => JSON.parse(readFileSync(f, 'utf8').replace(/^﻿/, ''));
const isNum = (n) => typeof n === 'number' && Number.isFinite(n);
const total = (u) => u.perKwh.reduce((s, c) => s + c.rate, 0);
const fixed = (u) => u.fixedPerMonth.reduce((s, f) => s + f.amount, 0);

const errors = [];
const warnings = [];
let data;
try {
  data = load(file);
} catch (e) {
  console.error(`✗ ${file} is not valid JSON: ${e.message}`);
  process.exit(1);
}

if (typeof data.updated !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.updated)) errors.push('"updated" must be a date like 2026-12-02');
if (!Array.isArray(data.utilities) || data.utilities.length === 0) errors.push('"utilities" must be a non-empty list');

const ids = new Set();
for (const u of data.utilities ?? []) {
  const who = u?.id ?? '(no id)';
  if (typeof u?.id !== 'string' || !u.id) errors.push('a utility is missing "id"');
  else if (ids.has(u.id)) errors.push(`${who}: duplicate id`);
  ids.add(u?.id);
  for (const k of ['name', 'fullName', 'area', 'asOf', 'source']) {
    if (typeof u?.[k] !== 'string') errors.push(`${who}: "${k}" must be text`);
  }
  if (typeof u?.asOf === 'string' && !/^\d{4}-\d{2}$/.test(u.asOf)) warnings.push(`${who}: "asOf" should look like 2026-11`);
  if (!Array.isArray(u?.perKwh) || u.perKwh.length === 0) {
    errors.push(`${who}: "perKwh" needs at least one charge`);
    continue;
  }
  if (!Array.isArray(u.fixedPerMonth)) {
    errors.push(`${who}: "fixedPerMonth" must be a list (can be empty)`);
    continue;
  }
  for (const c of u.perKwh) {
    if (typeof c?.name !== 'string' || typeof c?.group !== 'string' || !isNum(c?.rate) || c.rate < 0) {
      errors.push(`${who}: bad per-kWh charge ${JSON.stringify(c)}`);
    }
  }
  for (const f of u.fixedPerMonth) {
    if (typeof f?.name !== 'string' || !isNum(f?.amount) || f.amount < 0 || f.amount >= 500) {
      errors.push(`${who}: bad fixed charge ${JSON.stringify(f)}`);
    }
  }
  const t = total(u);
  if (isNum(t) && (t < MIN_RATE || t > MAX_RATE)) errors.push(`${who}: total ₱${t.toFixed(4)}/kWh is outside ₱${MIN_RATE}–${MAX_RATE}`);
}

let old = null;
if (oldFile) {
  try {
    old = load(oldFile);
  } catch {
    warnings.push(`could not read ${oldFile} to compare`);
  }
}
if (old) {
  if (typeof data.updated === 'string' && data.updated <= old.updated) {
    errors.push(`"updated" (${data.updated}) must be newer than the published one (${old.updated}), or phones will ignore it`);
  }
  for (const ou of old.utilities ?? []) {
    if (!ids.has(ou.id)) errors.push(`${ou.id}: was removed. Users who picked it would lose their rate. Keep every utility.`);
  }
}

console.log(`\nRates file ${file} (updated ${data.updated})\n`);
for (const u of data.utilities ?? []) {
  if (!Array.isArray(u?.perKwh) || !Array.isArray(u?.fixedPerMonth)) continue;
  const t = total(u);
  const ou = old?.utilities?.find((x) => x.id === u.id);
  let change = '  (new)';
  if (ou) {
    const ot = total(ou);
    const diff = t - ot;
    const pct = ot ? diff / ot : 0;
    change = Math.abs(diff) < 0.00005 ? '  (no change)' : `  (was ₱${ot.toFixed(4)}, ${diff > 0 ? '+' : ''}${diff.toFixed(4)}, ${(pct * 100).toFixed(1)}%)`;
    if (Math.abs(pct) > BIG_CHANGE) warnings.push(`${u.id}: rate moved ${(pct * 100).toFixed(1)}%. Double-check the source.`);
  }
  const fx = fixed(u);
  console.log(`  ${u.name.padEnd(10)} ₱${t.toFixed(4)}/kWh${fx ? ` + ₱${fx.toFixed(2)}/month` : ''}  as of ${u.asOf}${change}`);
  console.log(`  ${''.padEnd(10)} ${u.source}`);
}
console.log('');

for (const w of warnings) console.log(`⚠ ${w}`);
for (const e of errors) console.log(`✗ ${e}`);
if (errors.length) {
  console.log(`\n✗ Not safe to publish (${errors.length} problem${errors.length > 1 ? 's' : ''}).`);
  process.exit(1);
}
console.log('✓ Looks valid. The app will accept this file.');
