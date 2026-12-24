// ============================================================
//  REPRISE K7/13 (15.12.2026) — clé client `hotfix:abdeckung_nenner_1215`. Fiche : docs/schalter/hotfix-abdeckung-nenner-1215.md.
//  Correction 7 (concept V2 ch. 18, R39) : « Deckung −53 » à côté de « Machbarkeit 6 offen · machbar ». Les deux tuiles du
//  Vorausblick ne comptaient pas la même chose et ne disaient pas quoi : la Deckung compte des SCHICHTTAGE (un poste un
//  jour ; une personne une fois par jour, déficit Σ max(0, bedarf_t − kap_t), correction 1 de d9fc6c4134), la Machbarkeit
//  comptait des POSTES ouverts et des lignes « Lücke » (bloc × jour × fonction), toute la semaine, passé compris.
//  Sous la clé (« an »), la Machbarkeit prend le MÊME dénominateur que la Deckung :
//   · l'unité : le Posten d'un jour (un poste ouvert, un jour) ; à partir d'aujourd'hui, comme la prévision ;
//   · le chiffre : les Posten ouverts SANS PERSONNE SÛRE (comme `defizit` de la Deckung) — « 2 · Posten fehlen », « 1 · Posten fehlt » (Z-VO2-01) ;
//   · la base : « 3 offen » ; la semaine : la KW de la tuile ; les blocs (un chantier un jour) en défaut, À PART :
//     « in 2 Blöcken » ; les places tenues seulement par une personne « zu bestätigen », à part ;
//   · `machbarkeitKachel` (vorausO2.js) rend cette tuile, clé AN — le registre Z (Z-VO2-02/03, E4, E5) la lit là ;
//   · les nombres viennent de « Diese Woche prüfen » (wochePruefen, intouché) : `offen`, `fehlt`, `zugeteilt` de chaque
//     ligne. Avec hotfix:machbarkeit_paar_1215 (une personne, un poste par créneau, tous blocs confondus) : le chiffre
//     sûr ; sans elle, chaque bloc est jugé seul — la tuile le dit (« je Block einzeln geprüft »), jamais un faux « 0 ».
//  Aucun moteur neuf : on recompte les lignes du juge d'aujourd'hui, rien d'autre. Lecture seule.
//  AUS (absente, « aus », autre valeur, carte illisible) : rien n'est appelé — l'app d'aujourd'hui, à l'octet.
//  Pur : aucun React, aucun DOM ; ne lève jamais.
// ============================================================
import { schalterAn } from "./schalterKarte.js";
import { paarAn } from "./zwilling/paar1215.js";
import { isoDay, revDate } from "./dates.js";

export const HF_NENNER_SCHALTER = "hotfix:abdeckung_nenner_1215";

/** La clé est-elle allumée ? Sans carte, ou carte illisible : éteinte. */
export function nennerAn() {
  try { return schalterAn(HF_NENNER_SCHALTER) === true; } catch { return false; }
}

const zahl = (x) => Math.max(0, Number(x) || 0);

/**
 * Le dénominateur de la Machbarkeit d'une KW, celui de la Deckung. `r` : le résultat de wochePruefen ; `jetzt` : l'instant
 * (le jour d'aujourd'hui se lit comme dans la prévision, bedarfsprognose). → { offen, ohneSicher, fehlen, zuBestaetigen,
 * bloecke, gemeinsam, ab } ; non lu : null.
 */
export function machbarkeitNenner(r, jetzt = null) {
  try {
    if (!r || !r.gelesen || !Array.isArray(r.zeilen)) return null;
    const d = jetzt ? revDate(jetzt) : null;
    const ab = d && !isNaN(d) ? isoDay(d) : "";
    const gemeinsam = Number.isFinite(r.fehlen);   // hotfix:machbarkeit_paar_1215 : le couplage commun a été fait
    let offen = 0, ohneSicher = 0, fehlen = 0;
    const bloecke = new Set();
    for (const z of r.zeilen) {
      if (!z || (ab && String(z.iso || "") < ab)) continue;
      const o = zahl(z.offen);
      if (!o) continue;
      const f = Math.min(o, zahl(z.fehlt));
      const ohne = gemeinsam && z.zugeteilt ? Math.min(o, Math.max(f, o - zahl(z.zugeteilt.sicher))) : f;
      offen += o; fehlen += f; ohneSicher += ohne;
      if (ohne > 0) bloecke.add(`${z.block}|${z.iso}`);
    }
    return { offen, ohneSicher, fehlen, zuBestaetigen: ohneSicher - fehlen, bloecke: bloecke.size, gemeinsam, ab: ab || null };
  } catch { return null; }
}

/**
 * La tuile Machbarkeit (allemand), clé AN. `w` : une semaine de machbarkeitJeKw. Sans dénominateur : null.
 * Le chiffre est un nombre de Posten (« 2 », comme le « −2 » de la Deckung) ; le pied dit l'unité, la base, les blocs.
 */
export function nennerKachel(w) {
  try {
    if (!w || !w.gelesen) return { wert: "–", fuss: "nicht gemessen", ton: "grau" };
    const n = w.nenner;
    if (!n) return null;
    if (!n.offen) return { wert: "✓", fuss: n.ab ? "ab heute kein Posten offen" : "kein Posten offen", ton: "ok" };
    const teile = [n.zuBestaetigen ? "Posten noch nicht sicher besetzt" : fehlenWort(n.ohneSicher), `${n.offen} offen`];
    if (n.bloecke) teile.push(`in ${n.bloecke} ${n.bloecke === 1 ? "Block" : "Blöcken"}`);
    if (n.zuBestaetigen) teile.push(`${n.zuBestaetigen} zu bestätigen`);
    if (!n.gemeinsam) teile.push("je Block einzeln geprüft");
    return { wert: String(n.ohneSicher), fuss: teile.join(" · "), ton: n.fehlen > 0 ? "gefahr" : "warn" };
  } catch { return null; }
}

/** Le pied de la tuile Deckung (VorausblickPremium), clé AN : la même unité, dite. `w` : une semaine d'abdeckung4Wochen. */
export function deckungFuss(w) {
  try {
    if (w.defizit > 0) return [`${fehlenWort(w.defizit)} · Bedarf ${w.bedarf}`, w.funktionen.slice(0, 2).map((f) => f.funktion).join(", ")].filter(Boolean).join(" · ");
    return `Personen verfügbar · Bedarf ${w.bedarf} Posten`;
  } catch { return ""; }
}

/** L'étiquette du chiffre fort du Vorausblick, clé AN (sans nombre : le pluriel). */
export const DECKUNG_HELD = "Posten fehlen";

/** Le verbe s'accorde au nombre (Z-VO2-01) : « 1 · Posten fehlt », « 2 · Posten fehlen », « 0 · Posten fehlen ». */
export function fehlenWort(n) {
  return Number(n) === 1 ? "Posten fehlt" : "Posten fehlen";
}

/** La phrase sous la rangée Machbarkeit, clé AN : ce qui est compté, et comment. */
export function nennerHinweis() {
  const wie = paarAn()
    ? "Eine Person zählt je Zeitfenster nur einmal, über alle Blöcke."
    : "Jeder Block wird einzeln geprüft: dieselbe Person kann in zwei Blöcken zählen.";
  return `Gezählt wie „Deckung je KW“: Posten je Tag ab heute, noch nicht sicher besetzt — dort alle Posten des Plans, hier die offenen. ${wie} Block = eine Baustelle an einem Tag. Nichts wird geschrieben.`;
}
