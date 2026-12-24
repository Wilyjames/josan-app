// C4-ABNAHME-3, défaut 2 (24.12.2026) — UN LEISTUNGSNACHWEIS QUI MANQUE COMPTE UNE FOIS, UN LN REÇU JAMAIS.
// Le Postfach-Radar (assistenten.js#postfachRadarKonstate) publie une ligne par Kasten ; le Kompass publie les mêmes Schichten, une par une, pour la semaine
// ouverte. Les deux restaient dans la file commune : 4 devenait 24. Et les lignes écrites avant ce jour comptaient aussi les LN déjà reçus : elles ne se
// ferment que si chaque compte qui les a écrites rouvre le Postfach. Une ligne d'aujourd'hui nomme ses Schichten (`daten.nr`, hachées) ; sans elles, elle n'est plus montrée. PUR.
import { kurzHash } from "./kurzHash.js";

const RADAR = "ln_postfach_radar";
export const istRadar = (f) => !!f && f.regel === "ln_fehlt" && (f.herkunft === RADAR || String(f.id || "").includes(`${RADAR}:`));
const schichtenVon = (f) => (f.daten && Array.isArray(f.daten.nr) ? f.daten.nr : null);
/** Une ligne écrite par une version d'avant : on ne sait pas si ses LN sont déjà là. */
export const radarVonGestern = (f) => istRadar(f) && !schichtenVon(f);
export const radarTitel = (name, n) => `LN fehlt · ${String(name || "Baustelle").slice(0, 120)} · ${n} ${n === 1 ? "Schicht" : "Schichten"}`;

/** La file sans ce que le Kompass nomme déjà. Sans ligne du Radar : le même tableau. */
export function radarEinmal(fakten) {
  if (!Array.isArray(fakten) || !fakten.some(istRadar)) return fakten;
  const genannt = new Set(fakten.filter((f) => f && f.regel === "ln_fehlt" && f.offen !== false && !istRadar(f) && f.daten && f.daten.sid).map((f) => kurzHash(f.daten.sid)));
  const aus = [];
  for (const f of fakten) {
    if (!istRadar(f)) { aus.push(f); continue; }
    const alle = schichtenVon(f); if (!alle) continue;
    const rest = alle.filter((s) => !genannt.has(s)); if (!rest.length) continue;
    if (rest.length === alle.length) { aus.push(f); continue; }
    aus.push({ ...f, titel: String(f.titel || "").replace(/ · \d+ Schicht(?:en)?$/, ` · ${rest.length} ${rest.length === 1 ? "Schicht" : "Schichten"}`), daten: { ...f.daten, anzahl: rest.length, nr: rest } });
  }
  return aus;
}
