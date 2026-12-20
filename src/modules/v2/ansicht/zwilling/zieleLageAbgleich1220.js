// ============================================================
//  V2 · ZWILLING · zieleLageAbgleich1220.js (compte 3, lot K-CONCEPT-LOTS n°23, 20.12.2026) — CONCEPT 2.1 (l. 136) :
//  Zwilling-Steuerung · Ziele : « Afficher séparément le passage entre maillons, l'écart à la cible et la perte
//  définitivement constatée. Proposer ‹ Aligner avec Lage › ».
//  LE MOTEUR SEUL : l'hôte (Steuerung) reste OFF par décision ; aucun écran n'appelle ce fichier aujourd'hui.
//  Clé concept:v2_ziele_lage_abgleich_1220, livrée AUS : `zieleLageAbgleich` rend null (rien n'est calculé, rien n'est
//  montré) ; AN : la comparaison, maillon par maillon, des DEUX chaînes déjà lues (celle de Ziele, celle de Lage), avec
//  UNE règle de valeur pour les deux (heures wirksam du maillon), et les trois grandeurs séparées pour Ziele :
//   · Durchgang     — part des heures du maillon précédent qui passent au maillon (jamais 0 % pour « non mesuré ») ;
//   · Zielabstand   — heures (Ist + encore en route) moins le Soll du maillon, quand un Soll est réglé ;
//   · Verlust festgestellt — seulement les heures perdues d'un maillon MESURÉ ; « noch offen » reste à part, ce n'est
//     pas une perte.
//  « Mit Lage abgleichen » : si les périodes diffèrent, la différence d'heures est dite « anderer Zeitraum », jamais
//  « zu klären » ; même période → la différence est à expliquer. Dates TT.MM.JJJJ, heures « Std. ».
//  Le maillon 6 (paie) n'est JAMAIS lu. PUR : aucune horloge, aucune lecture, aucune écriture.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_ZIELE_LAGE_ABGLEICH_SCHALTER = "concept:v2_ziele_lage_abgleich_1220";
export const zieleLageAbgleichAn = (karte) => {
  try {
    if (karte && typeof karte === "object") return karte[V2_ZIELE_LAGE_ABGLEICH_SCHALTER] === "an";
    return schalterAn(V2_ZIELE_LAGE_ABGLEICH_SCHALTER) === true;
  } catch { return false; }
};

/** Les maillons comparés : 1 Beauftragt … 5 Nachweis. Le 6 (paie) n'en fait jamais partie. */
export const GLIEDER_NR = Object.freeze([1, 2, 3, 4, 5]);

const txt = (v) => (v == null ? "" : String(v)).trim();
const R1 = (x) => Math.round(x * 10) / 10;
const zahl = (x) => (typeof x === "number" && Number.isFinite(x) ? x : null);
const de = (x) => R1(x).toLocaleString("de-DE", { minimumFractionDigits: 0, maximumFractionDigits: 1 });
const std = (x) => `${de(x)} Std.`;
const signiert = (x) => `${x > 0 ? "+" : x < 0 ? "−" : "±"}${de(Math.abs(x))} Std.`;
const tagDe = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(txt(iso)); return m ? `${m[3]}.${m[2]}.${m[1]}` : null; };
const zeitraumDe = (z) => { const v = tagDe(z && z.von), b = tagDe(z && z.bis); return v && b ? (v === b ? v : `${v}–${b}`) : "Zeitraum unbekannt"; };

/** La même règle de valeur des deux côtés : les heures wirksam d'un maillon mesuré ; sinon null (« nicht gemessen »). */
const wert = (g) => (g && g.gemessen === true ? zahl(g.wirksam) : null);
const glied = (kette, nr) => (kette && Array.isArray(kette.glieder) ? kette.glieder.find((g) => g && g.nr === nr) || null : null);

/** Les trois grandeurs séparées d'une chaîne (Ziele). `soll` : { [nr]: part 0..1 } (facultatif). */
export function dreiGroessen(kette, soll = {}) {
  const basis = wert(glied(kette, 1));
  return GLIEDER_NR.filter((nr) => nr > 1).map((nr) => {
    const g = glied(kette, nr), vor = glied(kette, nr - 1);
    const ist = wert(g), istVor = wert(vor);
    const offen = g && g.gemessen === true ? R1(zahl(g.offen) || 0) : null;
    const s = soll && zahl(soll[nr]);
    const sollH = s != null && basis != null ? R1(basis * s) : null;
    return {
      nr, label: txt(g && g.label) || `Glied ${nr}`,
      durchgang: ist != null && istVor ? { wert: R1((ist / istVor) * 100), text: `${de((ist / istVor) * 100)} %` } : { wert: null, text: "nicht gemessen" },
      zielabstand: ist != null && sollH != null ? { wertH: R1(ist + offen - sollH), text: signiert(ist + offen - sollH) } : { wertH: null, text: sollH == null ? "kein Soll" : "nicht gemessen" },
      verlustFestgestellt: ist != null ? { wertH: R1(zahl(g.verlust) || 0), text: std(zahl(g.verlust) || 0) } : { wertH: null, text: "nicht gemessen" },
      nochOffen: offen != null ? { wertH: offen, text: `${std(offen)} noch offen · kein Verlust` } : { wertH: null, text: "nicht gemessen" },
    };
  });
}

/**
 * « Mit Lage abgleichen ».
 * @param ziele { glieder, von, bis }  la chaîne lue par Ziele (Steuerung)
 * @param lage  { glieder, von, bis }  la chaîne lue par la Lage
 * @param o     { soll, karte }
 * @returns null (clé AUS) | { zeitraum, zeilen, drei, satz }
 */
export function zieleLageAbgleich(ziele, lage, { soll = {}, karte = undefined } = {}) {
  if (!zieleLageAbgleichAn(karte)) return null;
  const zZ = zeitraumDe(ziele), zL = zeitraumDe(lage);
  const gleich = zZ !== "Zeitraum unbekannt" && zZ === zL;
  const zeilen = GLIEDER_NR.map((nr) => {
    const a = wert(glied(ziele, nr)), b = wert(glied(lage, nr));
    const label = txt((glied(ziele, nr) || glied(lage, nr) || {}).label) || `Glied ${nr}`;
    if (a == null || b == null) return { nr, label, zieleH: a, lageH: b, differenzH: null, text: "nicht gemessen · kein Abgleich" };
    const d = R1(a - b);
    const text = d === 0 ? "gleich" : gleich ? `${signiert(d)} · zu klären` : `${signiert(d)} · anderer Zeitraum`;
    return { nr, label, zieleH: a, lageH: b, differenzH: d, text };
  });
  const offen = zeilen.filter((z) => z.differenzH != null && z.differenzH !== 0);
  const satz = gleich
    ? (offen.length ? `Gleicher Zeitraum (${zZ}) · ${offen.length} ${offen.length === 1 ? "Glied weicht ab" : "Glieder weichen ab"} · zu klären` : `Gleicher Zeitraum (${zZ}) · Ziele und Lage stimmen überein`)
    : `Ziele ${zZ} · Lage ${zL} · andere Zeiträume: Abweichungen sind nicht zu klären, sondern verschieden gezählt`;
  return { zeitraum: { ziele: zZ, lage: zL, gleich }, zeilen, drei: dreiGroessen(ziele, soll), satz };
}
