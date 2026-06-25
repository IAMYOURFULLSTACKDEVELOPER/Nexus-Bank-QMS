/** Generates a reasonably unique id for client-side entities (tickets, counters). */
export function generateId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${random}`;
}
