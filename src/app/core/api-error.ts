/**
 * Devuelve el primer mensaje útil de un error de la API.
 *
 * DRF responde `{"campo": ["mensaje"]}` y, en errores generales, `{"detail": "mensaje"}`.
 * Si no hay ningún mensaje reconocible, se usa el texto de respaldo en español.
 */
export function firstApiError(error: unknown, fallback: string): string {
  if (!error || typeof error !== 'object') return fallback;

  const body = (error as { error?: unknown }).error;
  if (!body || typeof body !== 'object') return fallback;

  for (const value of Object.values(body as Record<string, unknown>)) {
    if (typeof value === 'string' && value.trim()) return value;

    if (Array.isArray(value)) {
      const message = value.find(
        (item): item is string => typeof item === 'string' && item.trim().length > 0,
      );
      if (message) return message;
    }
  }

  return fallback;
}
