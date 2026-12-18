// ============================================================
//  V2 · SZENARIO · modellTeil.js (fenêtre V2, Lot F-branchement, 18.12.2026) — LE MODÈLE COMPLÉTÉ (F1, F3) DANS gesamtPruefen.
//  Clé concept:v2_modell_1218 (lue par l'appelant, jamais ici). gesamtPruefen n'appelle ce fichier que si `welt.modell` est
//  un objet ; l'appelant réel (anschluss/echt.js) ne le pose que clé AN. Clé AUS → `welt.modell` absent → sortie identique.
//
//  welt.modell = { auftraege, zuordnung, positionen, abgerufen, regeln, tag } — chaque champ null/absent = « nicht gelesen » :
//   · F1 (modell/auftrag.js) : la commande ferme est protégée, le reste à étudier ; un Auftrag illisible ou absent NE CHANGE
//     PAS la protection lue du plan (`geschuetzt`) : il devient une question (« Art der Anfrage nicht gelesen »), jamais une
//     valeur par défaut inventée ;
//   · F3 (modell/lv.js projektPruefen) : un domaine de plus, « projekt », dans le verdict d'engagement (le plus défavorable).
//     Lecteur absent → « Projektzuordnung nicht gelesen » / « LV-Position nicht gelesen » → zu bestätigen, jamais « bereit ».
//  PUR : modell seulement.
// ============================================================
import { auftragLesen, mandatAusAuftraegen } from "../modell/auftrag.js";
import { projektPruefen } from "../modell/lv.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();

/** F1 : la protection de chaque engagement et le mandat. → { engagements, mandat, auftraegeGelesen } */
export function modellVorbereiten(engagements, modell) {
  const gelesen = Array.isArray(modell.auftraege);
  const auftraege = liste(modell.auftraege);
  const je = new Map(auftraege.filter((a) => a && txt(a.engagementId)).map((a) => [txt(a.engagementId), auftragLesen(a)]));
  const aus = engagements.map((e) => {
    const l = je.get(txt(e.engagementId));
    if (!l || !l.art) return e;                                   // rien lu → la protection du plan reste telle quelle
    const fest = l.rolle === "schuetzen";
    if (fest === !!e.geschuetzt) return e;
    const { geschuetzt, ...rest } = e;
    return fest ? { ...rest, geschuetzt: true } : rest;
  });
  const mandat = gelesen
    ? mandatAusAuftraegen(auftraege, engagements)
    : { geschuetzt: null, ziel: { neue: null }, annahmen: [], fragen: [{ feld: "art", text: "Art der Anfrage nicht gelesen", entscheidet: true }] };
  return { engagements: aus, mandat, auftraegeGelesen: gelesen };
}

/** F3 : le verdict « projekt » de chaque engagement, dans la forme des autres domaines (zustand, gruende, fehlend). */
export function projektDomaene(engagements, modell) {
  const r = projektPruefen({
    bedarfe: engagements.map((e) => ({ engagementId: e.engagementId, segment: e.segment, ...(e.lv ? { lv: e.lv } : {}) })),
    zuordnung: modell.zuordnung || null,
    positionen: liste(modell.positionen),
    abgerufen: modell.abgerufen || null,
    auftraege: liste(modell.auftraege),
    regeln: liste(modell.regeln),
    tag: modell.tag || null,
  });
  return new Map(r.map((v) => [v.engagementId, { ...v, domaene: "projekt", fehlend: [] }]));
}
