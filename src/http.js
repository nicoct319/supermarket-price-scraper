// fetch con reintentos, backoff exponencial y timeout.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function fetchJson(url, { retries = 4, timeoutMs = 20000 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; supermarket-price-scraper/1.0)',
          Accept: 'application/json',
        },
      });
      // VTEX devuelve 206 (Partial Content) en búsquedas paginadas: es válido.
      if (res.status === 429 || res.status >= 500) {
        throw new Error(`HTTP ${res.status}`);
      }
      if (!res.ok) return [];
      return await res.json();
    } catch (err) {
      lastError = err;
      const wait = 500 * 2 ** attempt + Math.random() * 300;
      await sleep(wait);
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error(`Falló ${url}: ${lastError?.message}`);
}
