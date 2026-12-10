import { fetchJson } from './http.js';

const PAGE_SIZE = 50; // máximo que permite la API de VTEX por página

// Convierte un producto crudo de VTEX en una fila limpia.
export function normalize(product, store) {
  const item = product.items?.[0] ?? {};
  const offer = item.sellers?.[0]?.commertialOffer ?? {};
  const price = offer.Price ?? null;
  const listPrice = offer.ListPrice ?? null;
  return {
    supermercado: store.name,
    producto: product.productName?.trim(),
    marca: product.brand ?? '',
    ean: item.ean ?? '',
    categoria: (product.categories?.[0] ?? '').split('/').filter(Boolean).join(' > '),
    precio: price,
    precio_lista: listPrice,
    descuento_pct:
      price && listPrice && listPrice > price
        ? Math.round((1 - price / listPrice) * 100)
        : 0,
    disponible: (offer.AvailableQuantity ?? 0) > 0,
    url: product.link,
    fecha: new Date().toISOString(),
  };
}

// Busca un término y recorre todas las páginas hasta llegar a `max`.
export async function searchStore(store, query, max = 200) {
  const rows = [];
  for (let from = 0; from < max; from += PAGE_SIZE) {
    const to = Math.min(from + PAGE_SIZE, max) - 1;
    const url =
      `${store.baseUrl}/api/catalog_system/pub/products/search` +
      `?ft=${encodeURIComponent(query)}&_from=${from}&_to=${to}`;
    const page = await fetchJson(url);
    if (!Array.isArray(page) || page.length === 0) break;
    rows.push(...page.map((p) => normalize(p, store)));
    if (page.length < to - from + 1) break; // última página
  }
  return rows;
}
