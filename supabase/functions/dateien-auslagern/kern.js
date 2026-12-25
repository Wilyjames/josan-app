// 25.12.2026 — der Lauf, ohne Netz und ohne Deno (Bank : src/__tests__/w4/dateien-lauf-1225-pglite.test.js).
// Jede Datei : Objekt ZURÜCKLESEN, sha256 messen, erst dann handeln. Die Basis misst ihren Wert selbst noch einmal.
// Ausgabe : nur Zahlen und feste Wörter, nie ein Schlüssel, ein Name oder ein Inhalt.
export async function lauf({ auftrag, objekt, sha256, auslagern, zurueckholen, uhr = Date.now, budgetMs = 90_000 }) {
  const b = { aktion: auftrag.aktion, dateien: auftrag.zeilen.length, bearbeitet: 0, bytes: 0, woerter: {}, fehler: 0, angehalten: false };
  const keys = [], ende = uhr() + budgetMs;
  for (const z of auftrag.zeilen) {
    if (uhr() > ende || b.fehler >= 3) { b.angehalten = true; break; }
    let wort;
    try {
      const text = await objekt(z.key);
      if (text == null) wort = "objekt_fehlt";
      else if ((await sha256(text)) !== z.sha256) wort = "objekt_anders";
      else if (auftrag.aktion === "auslagern") wort = await auslagern(z.key, z.sha256);
      else if (auftrag.aktion === "zurueck") wort = await zurueckholen(z.key, text);
      else wort = "gleich";
    } catch { b.fehler += 1; continue; }   // nicht bearbeitet : der nächste Lauf nimmt sie wieder
    keys.push(z.key); b.bearbeitet += 1;
    b.woerter[wort] = (b.woerter[wort] || 0) + 1;
    if (wort === "gleich" || wort === "ausgelagert" || wort === "zurueck") b.bytes += z.bytes || 0;
  }
  return { bericht: b, keys };
}
