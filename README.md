# 🛒 Supermarket Price Scraper (Argentina)

Scraper en **Node.js** que extrae precios de los principales supermercados argentinos y los exporta a **Excel y CSV**, con una hoja que compara el mismo producto (por código EAN) entre cadenas.

> *Node.js scraper that collects product prices from Argentine supermarkets (Carrefour, Disco, Jumbo, Vea) and exports them to Excel/CSV, with a cross-store price comparison by EAN barcode.*

## ✨ Qué hace

- Busca cualquier producto en **Carrefour, Disco, Jumbo y Vea** al mismo tiempo.
- Recorre todas las páginas de resultados automáticamente.
- Limpia y normaliza los datos: producto, marca, EAN, categoría, precio, precio de lista, % de descuento, stock y URL.
- Exporta a **Excel** (encabezados con formato, filtros, formato moneda) y **CSV**.
- Genera una hoja **Comparación** con el mismo producto en cada supermercado y marca cuál es el más barato.
- Es tolerante a fallos: reintentos con *backoff* exponencial, timeouts, y si una tienda falla las demás siguen.

## 🚀 Uso

Requiere Node.js 18 o superior.

```bash
git clone https://github.com/nicoct319/supermarket-price-scraper.git
cd supermarket-price-scraper
npm install

# Buscar "yerba" en todos los supermercados (hasta 200 productos por tienda)
npm start -- --query "yerba"

# Elegir supermercados y cantidad
node src/index.js --query "aceite" --stores carrefour,vea --max 100
```

| Opción | Corto | Default | Descripción |
| --- | --- | --- | --- |
| `--query` | `-q` | `leche` | Término de búsqueda |
| `--stores` | `-s` | todos | `carrefour,disco,jumbo,vea` |
| `--max` | `-m` | `200` | Máximo de productos por tienda |
| `--out` | `-o` | `output` | Carpeta de salida |

## 📊 Ejemplo de salida

```
Buscando "yerba" en carrefour, disco, jumbo, vea (máx. 100 por tienda)...
  Carrefour: 100 productos
  Disco: 100 productos
  Jumbo: 100 productos
  Vea: 100 productos

400 productos en 2.6 s
Excel: output/precios-yerba-2026-12-10.xlsx
CSV:   output/precios-yerba-2026-12-10.csv
```

Hoja **Comparación** (extracto, precios del 10/12/2026):

| Producto | Carrefour | Disco | Jumbo | Vea | Más barato |
| --- | --- | --- | --- | --- | --- |
| Yerba mate Amanda tradicional 500 g | $2.675 | $2.850 | $2.800 | $2.690 | Carrefour |
| Yerba mate Cbsé naranja 500 g | $3.050 | $3.200 | $3.200 | $2.790 | Vea |
| Yerba mate Amanda tradicional 1 kg | $5.069 | $6.000 | – | $5.690 | Carrefour |

## 🧱 Estructura

```
src/
├── index.js    # CLI: lee opciones, corre las tiendas en paralelo y exporta
├── stores.js   # Configuración de cada supermercado
├── vtex.js     # Búsqueda paginada y normalización de productos
├── http.js     # fetch con reintentos, backoff y timeout
└── export.js   # Exportación a Excel (ExcelJS) y CSV
```

## 🔧 Cómo funciona

Estas cadenas usan la plataforma de e-commerce **VTEX**, que expone un catálogo público en JSON. En lugar de renderizar cada página con un navegador, el scraper consulta ese catálogo directamente: es mucho más rápido (cientos de productos en segundos), más liviano y menos frágil ante cambios de diseño. Para sitios sin API utilizo **Puppeteer** con manejo de selectores, esperas y bloqueos anti-bot.

Agregar otro supermercado VTEX es una línea en `src/stores.js`.

## 👤 Autor

**Nicolás Gustavo Villarreal**: Web Scraping & Automation Developer. Desde 2022 desarrollo scrapers que monitorean a diario precios y catálogos de unas diez cadenas de supermercados.

📧 nicoct2025@gmail.com · Disponible para trabajo remoto y proyectos freelance.

## ⚖️ Uso responsable

Proyecto con fines de demostración. Consulta solo información pública, con pocas solicitudes y reintentos espaciados. Respetá los términos de uso de cada sitio.

## Licencia

MIT
