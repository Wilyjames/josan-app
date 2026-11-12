// ============================================================
//  25.10.2026 · HOTFIX (le propriétaire) — LA SAP-NUMMER ET LA SHARE-ID VIENNENT DU
//  WOCHENPLAN, PAS DES STAMMDATEN.
//
//  Mot de le propriétaire, 25.10 : « le SAP Nummer et le Share-ID doivent être pris du
//  Wochenplan, pas de Stammdaten ».
//
//  CE QUE CE FICHIER DISAIT AVANT, ET POURQUOI C'ETAIT FAUX. Le train 5
//  (23.10, A4 #3) avait posé ici DEUX CHAMPS DE FICHE — `sapNr` et `shareId`
//  sur le Mitarbeiter, saisis par la Disposition à l'écran Stammdaten, rangés
//  dans `app:stammdaten → mitarbeiter[]` (colonne `weitere` en régime tables).
//  Ces deux numéros n'appartiennent PAS à l'homme : ils appartiennent à la
//  MESURE, au chantier, au jour — le plan les porte par cellule de jour
//  (`D.sap`, `D.shareId`, lib/woche.js, numéros de facturation du n°107) et
//  ils changent d'une Schicht à l'autre. Un seul numéro sur une fiche de
//  personne ne pouvait être vrai que par hasard, et il devenait faux dès la
//  deuxième Baustelle. Les deux champs de saisie des Stammdaten sont donc
//  retirés : UNE SEULE AUTORITE DE MOT POUR UN SEUL FAIT (n°326), et c'est le
//  Wochenplan.
//
//  CE QUI NE BOUGE PAS. La carte de Schicht du Mitarbeiter lisait DEJA le
//  plan (`schichtModell` : `sap: e.sap`, `shareId: e.shareId`, peints par
//  `components/MaSchichtInfo.jsx`) — rien n'y est touché, et c'est la lecture
//  que le train 3 avait posée. Les deux libellés restent ceux du dictionnaire
//  (« SAP-Nr. », « Share-ID »), présents dans les cinq blocs, et les deux
//  ancres d'écran (`sapnr`, `shareid`) gardent leur nom.
//
//  CE QUE CE FICHIER FAIT MAINTENANT : il lit le PLAN. `feld` nomme donc le
//  champ du JOUR du Wochenplan, et non plus une clé de fiche.
//
//  UNE VALEUR ABSENTE SE DIT « — », JAMAIS INVENTEE (F2) : un plan qui ne
//  porte aucun numéro pour cette personne rend du vide, et l'écran écrit le
//  tiret. Plusieurs chantiers, plusieurs numéros : on les rend TOUS, dans
//  l'ordre du plan (la semaine la plus récente d'abord) — en taire un serait
//  en choisir un au hasard.
// ============================================================
import { clean, namensSchluessel } from "./format.js";
import { effektiveZelle } from "./woche.js";

/** Les deux champs, dans l'ordre de la fiche. `feld` est la clé que le JOUR
 *  du Wochenplan porte, `label` la clé du dictionnaire. */
export const MA_KENNUNGEN = Object.freeze([
  Object.freeze({ feld: "sap", label: "SAP-Nr.", anker: "sapnr" }),
  Object.freeze({ feld: "shareId", label: "Share-ID", anker: "shareid" }),
]);

/** Une valeur du plan devient une valeur d'écran : bords retirés, blancs
 *  intérieurs ramenés à un seul. Rien d'autre — un numéro ne se « corrige »
 *  pas. */
export const kennungWert = (v) => clean(v);

/** Les semaines de la plus récente à la plus ancienne. Une semaine sans
 *  `monday` garde sa place relative plutôt que de passer devant : on ne
 *  devine pas une date absente. */
function neuesteZuerst(wochen) {
  return (Array.isArray(wochen) ? wochen : [])
    .filter((w) => w && typeof w === "object")
    .map((w, index) => ({ w, index }))
    .sort((a, b) => String(b.w.monday || "").localeCompare(String(a.w.monday || "")) || a.index - b.index)
    .map(({ w }) => w);
}

/** Cette cellule est-elle celle de CETTE personne ? L'identifiant quand les
 *  deux côtés en portent un (n°321 : l'homonyme ne décide de rien), le nom
 *  sinon — une semaine ancienne ne porte pas d'`maId`. */
function istSeine(zelle, ma) {
  const id = clean(ma && ma.id);
  if (id && zelle.maId) return clean(zelle.maId) === id;
  const n = namensSchluessel(ma && ma.name);
  return !!n && namensSchluessel(zelle.name) === n;
}

/** Les deux numéros que le WOCHENPLAN porte pour cette personne :
 *  `{ sap: "…", shareId: "…" }`, valeurs distinctes jointes par « · », la
 *  semaine la plus récente d'abord. Vide quand le plan n'en porte aucun. */
export function kennungenAusPlan(ma, wochen) {
  const gefunden = { sap: [], shareId: [] };
  if (!ma) return { sap: "", shareId: "" };
  for (const w of neuesteZuerst(wochen)) {
    for (const b of (Array.isArray(w.blocks) ? w.blocks : [])) {
      if (!b) continue;
      for (let d = 0; d < 7; d++) {
        const D = (Array.isArray(b.days) && b.days[d]) || {};
        const sap = kennungWert(D.sap), share = kennungWert(D.shareId);
        if (!sap && !share) continue;                 // ce jour ne porte aucun numéro
        const seine = (Array.isArray(b.pers) ? b.pers : [])
          .some((p) => istSeine(effektiveZelle((p && p.perDay && p.perDay[d]) || {}), ma));
        if (!seine) continue;
        if (sap && !gefunden.sap.includes(sap)) gefunden.sap.push(sap);
        if (share && !gefunden.shareId.includes(share)) gefunden.shareId.push(share);
      }
    }
  }
  return { sap: gefunden.sap.join(" · "), shareId: gefunden.shareId.join(" · ") };
}

/** Les deux lignes nommées de la fiche d'information, LUES DU WOCHENPLAN.
 *  Valeur vide quand le plan ne les porte pas (l'écran dit alors « — »). */
export function maKennungen(ma, wochen) {
  const werte = kennungenAusPlan(ma, wochen);
  return MA_KENNUNGEN.map((k) => ({ ...k, wert: werte[k.feld] || "" }));
}
