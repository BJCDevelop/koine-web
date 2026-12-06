// Límite por clave en memoria. Es por instancia: se reinicia con cada arranque en frío y no se
// comparte entre instancias. Frena el abuso simple; el tope global va en el firewall de Vercel.

const WINDOW_MS = 10 * 60 * 1000;
const MAX_HITS = 5;
const MAX_KEYS = 5000;

const hits = new Map<string, { count: number; resetAt: number }>();

/** Registra un intento. Devuelve 0 si se permite, o los segundos que faltan para reintentar. */
export function hitRateLimit(key: string, now = Date.now()): number {
  const entry = hits.get(key);

  if (entry && entry.resetAt > now) {
    if (entry.count >= MAX_HITS) return Math.ceil((entry.resetAt - now) / 1000);
    entry.count += 1;
    return 0;
  }

  // Se reinserta al final: el Map queda ordenado por vencimiento.
  hits.delete(key);
  for (const [k, v] of hits) {
    if (v.resetAt > now && hits.size < MAX_KEYS) break;
    hits.delete(k);
  }
  hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
  return 0;
}
