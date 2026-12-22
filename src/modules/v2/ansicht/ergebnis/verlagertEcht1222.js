// ============================================================
//  V2 · ÉCRANS · ergebnis/verlagertEcht1222.js (C2-KONZEPT-RESTE, 22.12.2026) — concept 1.3 : « Le mois suivant, [la direction] peut
//  savoir si les interventions répétées ont amélioré le service ou seulement déplacé les problèmes. » Le jugement existait
//  (verlagert1220.js, clé AN en prod) mais AUCUN écran ne l'appelait. Clé concept:v2_verlagert_echt_1222 (AUS).
//  Deux périodes de quatre semaines COMPLÈTES, la seconde finit dimanche dernier :
//   · Problem = une Schicht « Problem » ou en Ausfall (toutes ses places comptent), ou une Schicht passée avec des places
//     restées sans personne (seules ces places comptent). Storniert ne compte pas. Std. = durée × places ;
//   · behandelt = les Baustellen visées par une décision EXÉCUTÉE pendant la première période (dossiers stockés) ;
//   · semaine manquante → « nicht gemessen » ; aucune décision exécutée → aucun jugement, seulement les deux nombres.
//  Corrélation, jamais une preuve d'effet. PUR : `heute` passé, aucun nom de Baustelle dans le texte.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { plusTage } from "../../kern/zeit.js";
import { verlagertBild } from "./verlagert1220.js";

export const V2_VERLAGERT_ECHT = "concept:v2_verlagert_echt_1222";
export const verlagertEchtAn = () => { try { return schalterAn(V2_VERLAGERT_ECHT) === true; } catch { return false; } };
export const WOCHEN = 4;

const txt = (v) => (v == null ? "" : String(v)).trim();
const norm = (v) => txt(v).toLowerCase().replace(/\s+/g, " ");
const montag = (tag) => plusTage(tag, -((new Date(`${tag}T12:00:00Z`).getUTCDay() + 6) % 7));
const de = (iso) => iso.split("-").reverse().join(".");

/** Le problème d'une Schicht passée, ou null. stunden absent quand la durée n'est pas lue. */
export function schichtProblem(s) {
  if (!s || /^storniert/i.test(s.status)) return null;
  const alle = /^(problem|ausfall)/i.test(s.status);
  const plaetze = alle ? Math.max(1, s.besetzt + s.offen) : s.offen;
  if (!plaetze) return null;
  return { objekt: norm(s.baustelle), ...(Number.isFinite(s.minuten) ? { stunden: Math.round(s.minuten * plaetze / 6) / 10 } : {}) };
}

/** Les Baustellen visées par les décisions exécutées entre `von` et `bis` (jours inclus). */
export function behandelteOrte(dossiers, schichten, von, bis) {
  const orte = new Set(schichten.map((s) => norm(s.baustelle)).filter((o) => o.length >= 3));
  const raus = new Set(); let entscheidungen = 0;
  for (const d of dossiers) {
    const a = d && d.auftrag, am = txt(a && a.ausgefuehrt_am).slice(0, 10);
    if (!a || a.status !== "ausgefuehrt" || a.rueckgaengig_am || am < von || am > bis) continue;
    entscheidungen += 1;
    const o = norm(d.objekt), kette = txt(d.objekt).replace(/^schicht:/, "");
    const s = schichten.find((x) => x.id === kette || (x.sid && x.sid === kette));
    if (s) raus.add(norm(s.baustelle));
    else for (const ort of orte) if (o === ort || o.includes(ort)) raus.add(ort);
  }
  return { orte: [...raus], entscheidungen };
}

/**
 * @param zeilen   src/lib/v2Verlagert1222.js, ou null ; dossiers : les dossiers stockés, ou null ; heute : jour de Berlin
 * @returns { zeitraum, urteil, zeilen: [texte], gemessen }
 */
export function verlagertEcht({ zeilen = null, dossiers = null, heute }, { bild = verlagertBild } = {}) {
  const ende = montag(heute), mitte = plusTage(ende, -7 * WOCHEN), anfang = plusTage(mitte, -7 * WOCHEN);
  const zeitraum = `${de(anfang)} – ${de(plusTage(mitte, -1))} gegen ${de(mitte)} – ${de(plusTage(ende, -1))}`;
  const nein = (text) => ({ zeitraum, urteil: "nicht_gemessen", gemessen: false, zeilen: [text] });
  if (!zeilen || !Array.isArray(zeilen.schichten)) return nein("Wochenplan nicht gelesen");
  const da = new Set(zeilen.wochen);
  const fehlend = Array.from({ length: 2 * WOCHEN }, (_, i) => plusTage(anfang, 7 * i)).filter((m) => !da.has(m)).length;
  if (fehlend) return nein(`Nicht gemessen: ${fehlend} von ${2 * WOCHEN} Wochen nicht gelesen`);
  const probleme = (von, bis) => zeilen.schichten.filter((s) => s.datum >= von && s.datum < bis).map(schichtProblem).filter(Boolean);
  const vor = probleme(anfang, mitte), nach = probleme(mitte, ende);
  const zahlen = `Problem-Schichten: ${vor.length} vorher, ${nach.length} nachher`;
  if (!Array.isArray(dossiers)) return { ...nein("Entscheidungen nicht gelesen: kein Urteil"), zeilen: [zahlen, "Entscheidungen nicht gelesen: kein Urteil"] };
  const b = behandelteOrte(dossiers, zeilen.schichten, anfang, plusTage(mitte, -1));
  if (!b.orte.length) return { zeitraum, urteil: "nicht_gemessen", gemessen: false, zeilen: [zahlen, b.entscheidungen
    ? `${b.entscheidungen} ausgeführte ${b.entscheidungen === 1 ? "Entscheidung" : "Entscheidungen"} im ersten Zeitraum, keiner Baustelle sicher zugeordnet: kein Urteil`
    : "Keine ausgeführte Entscheidung im ersten Zeitraum: kein Urteil"] };
  const r = bild({ vormonat: { wochen: WOCHEN, probleme: vor }, folgemonat: { wochen: WOCHEN, probleme: nach }, behandelt: b.orte }, { an: () => true });
  return { zeitraum, urteil: r.urteil, gemessen: true, zeilen: [...r.zeilen, zahlen, `${b.entscheidungen} ausgeführte ${b.entscheidungen === 1 ? "Entscheidung" : "Entscheidungen"} an ${b.orte.length} ${b.orte.length === 1 ? "Baustelle" : "Baustellen"}`] };
}
