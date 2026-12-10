#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { STORES } from './stores.js';
import { searchStore } from './vtex.js';
import { toExcel, toCsv } from './export.js';

const { values } = parseArgs({
  options: {
    query: { type: 'string', short: 'q', default: 'leche' },
    stores: { type: 'string', short: 's', default: Object.keys(STORES).join(',') },
    max: { type: 'string', short: 'm', default: '200' },
    out: { type: 'string', short: 'o', default: 'output' },
  },
});

const selected = values.stores.split(',').map((s) => s.trim().toLowerCase());
const unknown = selected.filter((s) => !STORES[s]);
if (unknown.length) {
  console.error(`Supermercados no soportados: ${unknown.join(', ')}`);
  process.exit(1);
}

const max = Number(values.max);
const started = Date.now();
console.log(`Buscando "${values.query}" en ${selected.join(', ')} (máx. ${max} por tienda)...`);

// Las tiendas se scrapean en paralelo; si una falla, las demás siguen.
const results = await Promise.allSettled(
  selected.map((key) => searchStore(STORES[key], values.query, max))
);

const rows = [];
results.forEach((r, i) => {
  const name = STORES[selected[i]].name;
  if (r.status === 'fulfilled') {
    console.log(`  ${name}: ${r.value.length} productos`);
    rows.push(...r.value);
  } else {
    console.warn(`  ${name}: error (${r.reason.message})`);
  }
});

const stamp = new Date().toISOString().slice(0, 10);
const slug = values.query.replace(/\W+/g, '-').toLowerCase();
const base = `${values.out}/precios-${slug}-${stamp}`;
await toExcel(rows, `${base}.xlsx`);
await toCsv(rows, `${base}.csv`);

console.log(`\n${rows.length} productos en ${((Date.now() - started) / 1000).toFixed(1)} s`);
console.log(`Excel: ${base}.xlsx\nCSV:   ${base}.csv`);
