import fs from 'node:fs/promises';
import path from 'node:path';
import ExcelJS from 'exceljs';

const COLUMNS = [
  { header: 'Supermercado', key: 'supermercado', width: 14 },
  { header: 'Producto', key: 'producto', width: 50 },
  { header: 'Marca', key: 'marca', width: 18 },
  { header: 'EAN', key: 'ean', width: 16 },
  { header: 'Categoría', key: 'categoria', width: 40 },
  { header: 'Precio', key: 'precio', width: 12, style: { numFmt: '"$"#,##0.00' } },
  { header: 'Precio lista', key: 'precio_lista', width: 12, style: { numFmt: '"$"#,##0.00' } },
  { header: 'Desc. %', key: 'descuento_pct', width: 9 },
  { header: 'Disponible', key: 'disponible', width: 11 },
  { header: 'URL', key: 'url', width: 60 },
  { header: 'Fecha', key: 'fecha', width: 22 },
];

export async function toExcel(rows, file) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Precios');
  ws.columns = COLUMNS;
  ws.addRows(rows);
  ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
  ws.autoFilter = { from: 'A1', to: `K${rows.length + 1}` };
  ws.views = [{ state: 'frozen', ySplit: 1 }];

  // Hoja de comparación: mismo EAN en distintos supermercados.
  const byEan = new Map();
  for (const r of rows) {
    if (!r.ean || !r.precio) continue;
    if (!byEan.has(r.ean)) byEan.set(r.ean, { producto: r.producto, precios: {} });
    byEan.get(r.ean).precios[r.supermercado] = r.precio;
  }
  const stores = [...new Set(rows.map((r) => r.supermercado))];
  const cmp = wb.addWorksheet('Comparación');
  cmp.columns = [
    { header: 'EAN', key: 'ean', width: 16 },
    { header: 'Producto', key: 'producto', width: 50 },
    ...stores.map((s) => ({ header: s, key: s, width: 12, style: { numFmt: '"$"#,##0.00' } })),
    { header: 'Más barato', key: 'min', width: 14 },
  ];
  for (const [ean, { producto, precios }] of byEan) {
    if (Object.keys(precios).length < 2) continue;
    const min = Object.entries(precios).sort((a, b) => a[1] - b[1])[0][0];
    cmp.addRow({ ean, producto, ...precios, min });
  }
  cmp.getRow(1).font = { bold: true };

  await fs.mkdir(path.dirname(file), { recursive: true });
  await wb.xlsx.writeFile(file);
}

export async function toCsv(rows, file) {
  const keys = COLUMNS.map((c) => c.key);
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [keys.join(','), ...rows.map((r) => keys.map((k) => esc(r[k])).join(','))];
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, lines.join('\n'), 'utf8');
}
