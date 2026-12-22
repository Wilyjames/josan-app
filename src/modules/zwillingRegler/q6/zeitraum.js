// ============================================================
//  Z1 · Q6 (13.12.2026) — concept 15.6 : « un curseur de temps rejoue une semaine passée ou montre la prévision ».
//  Clé zwilling:q6_konzept_1213. Le curseur va de ZURUECK semaines en arrière à VOR semaines en avant (borne raisonnable :
//  au-delà, le plan n'est plus lu et l'historique serveur s'arrête à 26 semaines). Clé `w:N` (N en semaines, 0 = celle-ci).
//  Semaine passée : rejouée entière ; semaine courante : jusqu'à aujourd'hui ; semaine future : prévision (plan + confirmations).
//  Les trois clés d'hier (vorwoche / woche / naechste) restent valables.
// ============================================================
import { einFensterAn, WOCHE_SATZ_1222 } from "../../../lib/einFenster1222.js";
import { zeitraumFenster, montagVon } from "../leitstand/ausnahmen.js"; import { hotfixAnzeigeAn, WOCHE_SATZ_1214 } from "../../../lib/hotfixAnzeige1214.js";   // HOTFIX 14.12 ③

export const ZURUECK = 12;
export const VOR = 4;
export const HISTORIE_WOCHEN = 26;   // la borne du serveur (zwilling_kette_woche_spanne)

const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** `w:N` → N (borné) ; une clé d'hier → son décalage ; sinon null. */
export function versatz(key) {
  if (key === "vorwoche") return -1;
  if (key === "woche") return 0;
  if (key === "naechste") return 1;
  const m = /^w:(-?\d{1,2})$/.exec(String(key || ""));
  if (!m) return null;
  const n = Number(m[1]);
  return n >= -ZURUECK && n <= VOR ? n : null;
}

/** La fenêtre d'une position du curseur : { montag, bis, vorschau } — mêmes règles que zeitraumFenster. */
export function fensterFrei(key, heute) {
  const n = versatz(key);
  if (n == null) return zeitraumFenster(key, heute);   // Z1 fusion (13.12) : une clé que Q6 ne connaît pas (Q2 de t2 : « woche:<lundi> ») passe par zeitraumFenster, qui la juge (AUS : la semaine d'hier)
  if (n === 0 || n === -1 || n === 1) return zeitraumFenster(n === -1 ? "vorwoche" : n === 1 ? "naechste" : "woche", heute);
  const mo = plus(montagVon(heute), 7 * n);
  return n < 0 ? { montag: mo, bis: plus(mo, 6), vorschau: false } : { montag: mo, bis: null, vorschau: true };
}

/** Les bornes de lecture du plan : { von, bis } (lundis). */
export function spanne(heute) {
  const mo = montagVon(heute);
  return { von: plus(mo, -7 * ZURUECK), bis: plus(mo, 7 * VOR) };
}

/** « KW 50 · 07.12.–13.12. » ; la semaine ISO du lundi. */
export function wochenText(key, heute) {
  const f = fensterFrei(key, heute);
  const d = new Date(`${f.montag}T12:00:00Z`);
  const t = new Date(d); t.setUTCDate(t.getUTCDate() + 3);
  const j1 = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
  const kw = 1 + Math.round(((t - j1) / 86400000 - 3 + ((j1.getUTCDay() + 6) % 7)) / 7);
  const tt = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.`;
  return `KW ${kw} · ${tt(f.montag)}–${tt(plus(f.montag, 6))}`;
}

/** La phrase du héros pour une position : celle d'hier pour les trois clés, sinon passé / prévision. */
export function zeitraumSatz(key, ZEITRAEUME = []) {
  const n = versatz(key);
  const alt = ZEITRAEUME.find((z) => z.key === (n === -1 ? "vorwoche" : n === 1 ? "naechste" : n === 0 ? "woche" : key));
  if (alt) return alt.key === "woche" && einFensterAn() ? WOCHE_SATZ_1222 : alt.key === "woche" && hotfixAnzeigeAn() ? WOCHE_SATZ_1214 : alt.satz;   // HOTFIX 14.12 ③
  return n != null && n < 0 ? "Eine vergangene Woche, nachgespielt." : "Vorschau: geplant und bestätigt — noch nichts ist fällig.";
}
