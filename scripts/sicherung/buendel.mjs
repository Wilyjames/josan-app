// =============================================================================
// T18 · le contrôle du paquet d'export et son résumé — PUR (aucun import node:), partagé par
// exportieren.mjs / wiederherstellen.mjs (Node) et le Worker workers/sicherung (C).
// =============================================================================
export function buendelPruefen(text) {
  const b = JSON.parse(text);
  if (b?.format !== "josan-sicherung" || b.version !== 1 || !b.tabellen || typeof b.tabellen !== "object") {
    throw new Error("T18: kein josan-sicherung-Bündel v1");
  }
  for (const [t, v] of Object.entries(b.tabellen)) {
    if (!Array.isArray(v.zeilen) || v.zeilen.length !== v.anzahl || !(/^[0-9a-f]{32}$/.test(v.md5) || /^\d+-\d+$/.test(v.summe))) {
      throw new Error(`T18: Tabelle ${t} im Bündel unstimmig (anzahl/zeilen/md5)`);
    }
  }
  return b;
}

export function zusammenfassung(b) {
  const t = Object.values(b.tabellen);
  return { schema: b.schema, erstellt_am: b.erstellt_am, tabellen: t.length, zeilen: t.reduce((s, v) => s + v.anzahl, 0) };
}
