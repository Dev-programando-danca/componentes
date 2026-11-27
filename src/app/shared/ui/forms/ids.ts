let seq = 0;

/** Gera ids únicos para ligar rótulo, ajuda e erro aos controles (acessibilidade). */
export function uniqueId(prefix: string): string {
  seq += 1;
  return `${prefix}-${seq}`;
}
