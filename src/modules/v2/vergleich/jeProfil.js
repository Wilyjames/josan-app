// ============================================================
//  V2 · VERGLEICH · jeProfil.js (compte 2, fenêtre C2-PILOT-PROFIL, lot F10 = R11 pilote ; concept 17.3, 17.4)
//  LE REGISTRE DES DIFFÉRENCES V1/V2 PAR PROFIL. Part du résultat de `v1v2Vergleichen` (vergleich.js, déjà livré par
//  C2-VERGLEICH, non refait) et des verdicts V2 de la même semaine ; range chaque différence chez le(s) profil(s)
//  qui doivent l'expliquer (17.4 : « décision motivée du responsable »).
//   · Fachbereich d'une différence = les domaines V2 dont l'état n'est pas celui de la V1 (`domaenen` du verdict).
//     Défaut posé (DOMAENE_PROFIL) : personal → Einsatzleitung + Teamleiter ; fahrzeug → Fuhrpark ; bett → Unterkunft ;
//     material → Materialwirtschaft ; buero → Verwaltung (noms : anschluss/gesamtEcht.js DOMAENE_NAME).
//   · Geschäftsführung et Administrator (Leitung, 17.3 phase « Vergleich ») lisent TOUTES les différences.
//   · Une différence sans domaine lisible (« nur V1 », V2 inconnue) va à la Leitung seulement, marquée « ohne Fachbereich ».
//   · Un profil sans domaine dans la comparaison : « nicht zuständig », jamais 0. Comparaison non mesurée : « nicht gemessen ».
//   · Lohnbuchhaltung, Projektmanager : manuell, auf Wunsch des Chefs — jamais destinataires.
//  `karte` (optionnelle) : dit si le profil VOIT l'écran de comparaison (pilot/profilSchalter.js `sichtbarFuer`).
//  PUR : aucune horloge, aucune lecture, aucune écriture ; rien n'est décidé à la place du responsable.
// ============================================================
import { PROFILE, PROFIL_NAME } from "../pilot/plan.js";
import { sichtbarFuer } from "../pilot/profilSchalter.js";

export const NICHT = "nicht gemessen";
export const LEITUNG = Object.freeze(["chefin", "master"]);
export const DOMAENE_PROFIL = Object.freeze({
  personal: Object.freeze(["einsatzleiter", "teamleiter"]), fahrzeug: Object.freeze(["fuhrpark"]), bett: Object.freeze(["unterkunft"]),
  material: Object.freeze(["material"]), buero: Object.freeze(["verwaltung"]),
});
export const MANUELL = Object.freeze(["lohn", "projektmanager"]);
/** L'écran où la comparaison se lit (17.3 phase « Vergleich », plan.js SCHLUESSEL). */
export const VERGLEICH_BILDSCHIRM = "concept:v2_ecran_vergleich_1217";
const ZUSTAENDIG = new Set([...LEITUNG, ...Object.values(DOMAENE_PROFIL).flat()]);
const RANG = Object.freeze({ bereit: 0, zu_bestaetigen: 1, nicht_moeglich: 2 });

/** Les domaines d'une ligne du registre dont l'état V2 diffère de la classe V1 (ceux qui expliquent l'écart). */
export function fachbereiche(zeile, verdikt) {
  const dom = verdikt && verdikt.domaenen && typeof verdikt.domaenen === "object" ? verdikt.domaenen : null;
  if (!dom || !zeile) return [];
  const v1 = zeile.v1Klasse ?? null;
  return Object.keys(dom).filter((d) => DOMAENE_PROFIL[d] && dom[d] in RANG && dom[d] !== v1).sort();
}

/**
 * @param o.vergleich le résultat de `v1v2Vergleichen`
 * @param o.v2        les verdicts V2 de la même semaine (engagementId, domaenen)
 * @param o.karte     la carte read_from (optionnelle) → `liest` par profil ; absente : null (« nicht gelesen »)
 * → { stand, grund?, profile: [{ profil, name, zustaendig, liest, zeilen, summe, kriterium }], ohneFachbereich }
 */
export function registerJeProfil({ vergleich = null, v2 = null, karte = undefined } = {}) {
  const liest = (p) => (karte && typeof karte === "object" ? sichtbarFuer(VERGLEICH_BILDSCHIRM, p, karte) : null);
  if (!vergleich || vergleich.stand !== "gemessen") {
    const grund = (vergleich && vergleich.grund) || "V1/V2-Vergleich nicht gelesen";
    return Object.freeze({ stand: NICHT, grund, ohneFachbereich: null,
      profile: PROFILE.map((p) => Object.freeze({ profil: p, name: PROFIL_NAME[p], zustaendig: ZUSTAENDIG.has(p), manuell: MANUELL.includes(p), liest: liest(p), zeilen: null, summe: null,
        kriterium: Object.freeze({ erfuellt: null, offen: null }), text: NICHT })) });
  }
  const je = new Map((Array.isArray(v2) ? v2 : []).map((v) => [v.engagementId, v]));
  const klasse = new Map((vergleich.zeilen || []).map((z) => [z.engagementId, z.v1Klasse ?? null]));
  const zeilen = (vergleich.register || []).map((r) => {
    const bereiche = fachbereiche({ v1Klasse: klasse.get(r.engagementId) }, je.get(r.engagementId));
    const an = [...new Set([...LEITUNG, ...bereiche.flatMap((d) => DOMAENE_PROFIL[d])])];
    return Object.freeze({ ...r, fachbereiche: bereiche, an, ohneFachbereich: bereiche.length === 0 });
  });
  const profile = PROFILE.map((p) => {
    const basis = { profil: p, name: PROFIL_NAME[p], zustaendig: ZUSTAENDIG.has(p), manuell: MANUELL.includes(p), liest: liest(p) };
    if (!ZUSTAENDIG.has(p)) {
      return Object.freeze({ ...basis, zeilen: null, summe: null, kriterium: Object.freeze({ erfuellt: null, offen: null }),
        text: MANUELL.includes(p) ? "nicht zuständig · Lohn/Projekte: manuell, auf Wunsch des Chefs" : "nicht zuständig im V1/V2-Vergleich" });
    }
    const meine = zeilen.filter((z) => z.an.includes(p));
    const offen = meine.filter((z) => z.wichtig && !z.entscheidung).length;
    const summe = Object.freeze({ abweichend: meine.length, wichtig: meine.filter((z) => z.wichtig).length, wichtigOffen: offen,
      motivOffen: meine.filter((z) => !z.motiv).length, v2Strenger: meine.filter((z) => z.richtung === "V2 strenger").length,
      v2Milder: meine.filter((z) => z.richtung === "V2 milder").length });
    return Object.freeze({ ...basis, zeilen: meine, summe,
      kriterium: Object.freeze({ text: "Alle wichtigen Abweichungen erklärt oder korrigiert", erfuellt: offen === 0, offen }),
      text: `${summe.abweichend} Abweichung(en) · ${summe.wichtig} wichtig · ${offen} wichtig offen` });
  });
  return Object.freeze({ stand: "gemessen", profile, ohneFachbereich: zeilen.filter((z) => z.ohneFachbereich).length,
    verglichen: vergleich.summe ? vergleich.summe.verglichen : null });
}
