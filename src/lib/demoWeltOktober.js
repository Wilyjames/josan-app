// ============================================================
//  LA DÉMO SUIT LES UPDATES — le semis des modules nés depuis le 28.09.2026.
//  (Wortlaut 345, 02.10.2026 : « Il faut egalement update les données demo
//   que ca soit adaptée a tt les nouveaux updates du systeme.. ».)
//
//  LE FAIT. `demoData()` et `seedeDemoRest` (11.09) couvraient l'app d'avant
//  la semaine du 28.09. Depuis, sont nés le Planungsassistent, le Schicht-
//  Detail comme source des documents, la Checkliste par A-Nummer, la
//  Kontrolle, les trois Leistungsnachweise et leur signature, le Postfach des
//  LN, la vérification automatique de l'Unterkunft, le profil Qualitäts-
//  manager, la mémoire d'expérience. Un visiteur de la démo ouvrait ces
//  écrans sur du vide, et un écran vide ne montre rien de ce qu'il sait faire.
//
//  LA FORME. Un fichier par module sous `src/lib/demo/`, chacun écrit par la
//  fenêtre qui tient le module, chacun exportant `seede(lage)`. Ce fichier-ci
//  ne sait rien des modules : il les appelle dans l'ordre, relève ce que
//  chacun dit avoir posé, et NOMME celui qui échoue au lieu de se taire.
//
//  LE NOM DES FICHIERS. Chaque semis s'appelle `<module>.demodata.js` : ce
//  sont des DONNÉES de démonstration, des enregistrements écrits une fois
//  dans le magasin, et non des textes d'écran. Le garde des langues
//  (`i18n.logik`) range déjà sous ce nom les fichiers qui écrivent un
//  enregistrement ; le texte d'une leçon ou d'un écart de démonstration y
//  est une saisie, comme celle d'un utilisateur.
//
//  LES RÈGLES, les mêmes que le semis du 11.09 :
//   · par les PORTES des modules quand elles existent, jamais une forme devinée ;
//   · une clé ne s'écrit que si elle est VIDE : rejoué, le semis ne double rien ;
//   · les personnes et les chantiers sont ceux de `demoData()`, INVENTÉS ;
//     aucune vraie personne, aucune signature fabriquée (une zone de
//     signature reste ouverte, la démo ne signe à la place de personne) ;
//   · aucune date écrite en dur : tout suit les semaines de la démo.
// ============================================================

/** Les semis, dans l'ordre. Un module absent du dépôt n'est pas une erreur du
 *  semis : son chargement échoue, et l'échec est NOMMÉ dans `fehler`. */
const SCHRITTE = Object.freeze([
  ["dokumente", () => import("./demo/dokumente.demodata.js")],
  ["erfahrung", () => import("./demo/erfahrung.demodata.js")],
  ["unterkunftPruefung", () => import("./demo/unterkunftPruefung.demodata.js")],
  ["qualitaet", () => import("./demo/qualitaet.demodata.js")],
  // 07.10.2026 — APRÈS « qualitaet » : la Kontrolle lit la QM-Freigabe que ce semis pose.
  ["kontrolle", () => import("./demo/kontrolle.demodata.js")],
  ["schichtDetail", () => import("./demo/schichtDetail.demodata.js")],
  ["datencenter", () => import("./demo/datencenter.demodata.js")],
]);
export const DEMO_OKTOBER_SCHRITTE = Object.freeze(SCHRITTE.map(([name]) => name));

/** Ce que chaque semis reçoit : les personnes, les trois semaines, et la démo. */
export function lageVon(d) {
  const ma = ((d && d.stammdaten && d.stammdaten.mitarbeiter) || []).map((m) => ({ id: m.id, name: m.name }));
  const weeks = (d && d.weeks) || [];
  const w0 = weeks[0] || null, w1 = weeks[1] || weeks[0] || null, w2 = weeks[2] || w1;
  return { ma, w0, w1, w2, data: d };
}

/**
 *  Joué APRÈS `seedeDemoRest` (il lit ce que les semis précédents ont posé).
 *  Rend `{ stand, fehler }` : par semis, ce qu'il dit avoir posé ; et la liste
 *  des semis qui ont échoué, avec leur motif.
 */
export async function seedeDemoOktober(d, { schritte = SCHRITTE } = {}) {
  const l = lageVon(d);
  if (!l.ma.length || !l.w1) return { fehler: ["demoData sans Mitarbeiter ou sans semaine"], stand: {} };
  const stand = {}; const fehler = [];
  for (const [name, laden] of schritte) {
    try {
      const m = await laden();
      stand[name] = await m.seede(l);
    } catch (e) {
      fehler.push(`${name}: ${String((e && e.message) || e).slice(0, 160)}`);
      stand[name] = "Fehler";
    }
  }
  return { stand, fehler };
}
