// ============================================================
//  FIX-CHIFFRES 16.12.2026 (audit 1, B1) — clé `hotfix:kette_historie_1216` (AUS par défaut).
//  Fiche : docs/schalter/hotfix-kette-historie-1216.md.
//  Constat vérifié dans le code : la Vorwoche était écrite UNE fois (zwilling_kette_woche_schreiben : « on conflict do
//  nothing »), par le premier compte de la Leitung qui ouvre la Lage après lundi 00:00. Si à cet instant la carte des
//  clés n'est pas encore chargée (schalterAn → false), `wahrheitAn()` est faux, `daten.wahr` vaut null et la mesure
//  repasse par le chemin d'avant la « Wahrheit » : le marqueur `konstatOffen`, posé au démarrage même sans saisie, fait
//  croire le constat « lu » → Durchgeführt 0, Nachgewiesen 0, Freigegeben 0 figés pour toujours (KW 49 et KW 50 en prod).
//  Clé AN :
//   ① un maillon 4–6 n'est écrit que si la mesure « Wahrheit » l'a jugé (au moins une heure ja/nein d'une vraie saisie) ;
//     sans `wahr` lu, les maillons 4–6 valent null (« nicht gemessen »), jamais 0 ;
//   ② les semaines closes de moins de 21 jours (depuis leur dimanche) sont recalculées à chaque ouverture par la
//     Leitung : absente → écrite ; présente et différente → réécrite par zwilling_kette_woche_korrigieren (qui garde la
//     trace : avant, après, qui, quand, raison). Une réécriture n'a lieu que si le constat a été lu par le chemin
//     « Wahrheit » et les LN lus (quellenVoll) : sans eux, l'historique reste tel quel.
//  AUS (absente, autre valeur, carte illisible) : vorwocheSichern ne vient pas ici — l'écriture d'hier, à l'octet.
//  Pur : aucun React, aucun DOM, aucune horloge implicite ; les portes et le calcul sont donnés par l'appelant.
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const KETTE_HISTORIE_SCHALTER = "hotfix:kette_historie_1216";
export const NACHTRAG_TAGE = 21;
export const NACHTRAG_GRUND = "Nachtrag 1216: Erfassung läuft noch (Woche jünger als 21 Tage)";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function ketteHistorieAn() {
  try { return schalterAn(KETTE_HISTORIE_SCHALTER) === true; } catch { return false; }
}

const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const isoOk = (s) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const montagVon = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7)); return d.toISOString().slice(0, 10); };
const zahl = (v) => (v == null || v === "" ? null : Number.isFinite(Number(v)) ? Number(v) : null);

/** Les lundis des semaines closes encore ouvertes à la saisie (dimanche il y a 1 à 21 jours), la plus récente d'abord. */
export function nachtragWochen(heute) {
  if (!isoOk(heute)) return [];
  const mo = montagVon(heute), out = [];
  for (let k = 1; k <= 5; k += 1) {
    const m = plus(mo, -7 * k), sonntag = plus(m, 6);
    const alter = Math.round((Date.parse(`${heute}T12:00:00Z`) - Date.parse(`${sonntag}T12:00:00Z`)) / 86400000);
    if (alter >= 1 && alter <= NACHTRAG_TAGE) out.push(m);
  }
  return out;
}

/** ① La ligne à écrire : sans `wahr` lu, les maillons 4–6 sont « nicht gemessen » (null), jamais le 0 du marqueur. */
export function zeileOhneFalscheNull(glieder, { wahrGelesen }) {
  const g = { ...(glieder || {}) };
  if (!wahrGelesen) for (const nr of [4, 5, 6]) if (nr in g) g[nr] = null;
  return g;
}

/**
 * Le constat a-t-il été lu par le chemin « Wahrheit » (wahr) et les LN lus ? Sinon : jamais de réécriture.
 * (Un magasin vide et un magasin tombé se lisent tous deux null dans `wahr` : une lecture tombée ne fait qu'un recul
 * passager, recalculé à l'ouverture suivante tant que la semaine a moins de 21 jours.)
 */
export function quellenVoll(daten) {
  const o = (x) => !!x && typeof x === "object";
  return !!(daten && o(daten.wahr) && o(daten.lnState));
}

/** Ce qui diffère entre l'historique et le recalcul : { [nr]: neu } (null compris). Vide : rien à réécrire. */
export function unterschiede(alt, neu) {
  const d = {};
  for (const [nr, v] of Object.entries(neu || {})) {
    const a = zahl(alt ? alt[nr] : undefined), b = zahl(v);
    if (a == null && b == null) continue;
    if (a == null || b == null || Math.abs(a - b) >= 0.05) d[nr] = b;
  }
  return d;
}

/**
 * ② La réécriture des semaines encore ouvertes. `rechnen(montag)` → { glieder } | null (calcul de l'appelant :
 * ketteVoll + wochenZeile) ; `porten` : { historieSchreiben(montag, glieder), historieKorrigieren(montag, glieder, grund) }.
 * → [{ montag, art: "neu"|"korrigiert"|"gleich"|"ohne_plan"|"quellen_fehlen", glieder? }]
 */
export async function historieNachtragen(daten, heute, { rechnen, porten }) {
  if (!daten || !Array.isArray(daten.weeks) || !daten.historie || typeof rechnen !== "function" || !porten) return [];
  const zeilen = Array.isArray(daten.historie.zeilen) ? daten.historie.zeilen : [];
  const voll = quellenVoll(daten);
  const out = [];
  for (const montag of nachtragWochen(heute)) {
    const r = rechnen(montag);
    if (!r || !r.glieder) { out.push({ montag, art: "ohne_plan" }); continue; }
    const neu = zeileOhneFalscheNull(r.glieder, { wahrGelesen: !!daten.wahr });
    const alt = {};
    let da = false;
    for (const z of zeilen) if (z && z.montag === montag) { alt[Number(z.glied)] = z.stunden; da = true; }
    if (!da) { await porten.historieSchreiben(montag, neu); out.push({ montag, art: "neu", glieder: neu }); continue; }
    if (!voll) { out.push({ montag, art: "quellen_fehlen" }); continue; }
    const diff = unterschiede(alt, neu);
    if (!Object.keys(diff).length) { out.push({ montag, art: "gleich" }); continue; }
    await porten.historieKorrigieren(montag, diff, NACHTRAG_GRUND);
    out.push({ montag, art: "korrigiert", glieder: diff });
  }
  return out;
}
