// K07.1 (Cockpit-Test, 30.10.2026) — die Antwort einer Wochen-Speicherung am Schirm.
export function serverWocheUebernehmen(d, tag, gesendet, serverWoche) {
  if (!d || !d.weeks || !serverWoche) return d;
  const i = d.weeks.findIndex((x) => x && x.tag === tag);
  if (i < 0) return d;
  const weeks = d.weeks.slice(); weeks[i] = serverWoche; return { ...d, weeks };
}
