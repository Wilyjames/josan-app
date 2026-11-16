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

import { alsSaatSitzung } from "./demo/saatSitzung.js";

/** Les semis, dans l'ordre. Un module absent du dépôt n'est pas une erreur du
 *  semis : son chargement échoue, et l'échec est NOMMÉ dans `fehler`. */
const SCHRITTE = Object.freeze([
  // 08.11.2026 · MA-DESIGN (jeton A) : monde « palette » seulement (DEV) — ses trois documents AVANT le semis général.
  ["palette", () => import("./demo/palette.demodata.js")],
  ["dokumente", () => import("./demo/dokumente.demodata.js")],
  ["erfahrung", () => import("./demo/erfahrung.demodata.js")],
  ["unterkunftPruefung", () => import("./demo/unterkunftPruefung.demodata.js")],
  ["qualitaet", () => import("./demo/qualitaet.demodata.js")],
  // 07.10.2026 — APRÈS « qualitaet » : la Kontrolle lit la QM-Freigabe que ce semis pose.
  ["kontrolle", () => import("./demo/kontrolle.demodata.js")],
  ["schichtDetail", () => import("./demo/schichtDetail.demodata.js")],
  ["datencenter", () => import("./demo/datencenter.demodata.js")],
  // 08.10.2026 · Wortlaut 484 — les écrans nés dans la nuit du 07 au 08.10.
  // APRÈS « datencenter » : les propositions lisent le registre qu'il pose.
  ["datencenterVorschlaege", () => import("./demo/datencenterVorschlaege.demodata.js")],
  // Les dossiers et le bilan lisent les demandes de carburant et la file.
  ["smart", () => import("./demo/smart.demodata.js")],
  // La Mappe lit les projets que le semis du reste a posés.
  ["auditMappe", () => import("./demo/auditMappe.demodata.js")],
  // Les écrans anciens que l'inventaire du 08.10 a trouvés vides.
  ["altSchirme", () => import("./demo/altSchirme.demodata.js")],
  // La chaîne d'absence et la variante du Zwilling : les deux comptes de la
  // Lage qui valaient 0 sur les quinze profils.
  ["zwillingKette", () => import("./demo/zwillingKette.demodata.js")],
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
// ============================================================
//  07.10.2026 — CE QUE CE SEMIS DIT N'ÉTAIT ENTENDU PAR PERSONNE.
//
//  Ce fichier a été écrit pour NOMMER celui qui échoue au lieu de se taire :
//  il rend `{ stand, fehler }`, et `fehler` porte le module et son motif. Ses
//  deux appelants, dans `src/legacy/App.jsx`, jetaient ce retour. Ils
//  n'attrapaient qu'une exception — que le `try` de la boucle empêche
//  justement de sortir. Un semis de module raté était donc MUET par
//  construction.
//
//  CE QUE ÇA A COÛTÉ, mesuré le 07.10 : le registre des Abweichungen était à
//  zéro sur ses cinq filtres alors que le semis « qualitaet » doit y poser
//  cinq dossiers, et rien ne l'a dit. Cinq pas d'un chapitre du Tutorial
//  visaient des ancres qui, faute de dossier, n'existaient pas.
//
//  `semisOktoberSatz` transforme le retour en UNE phrase, ou en `null` quand
//  il n'y a rien à dire. Les trois états sont distincts, et c'est le fond :
//  un retour ABSENT n'est pas un semis réussi, et un `fehler` vide n'est pas
//  un inconnu. L'appelant montre cette phrase ; il ne décide pas de ce
//  qu'elle contient.
// ============================================================
/** La phrase à montrer, ou `null` si tout a posé. */
export function semisOktoberSatz(ergebnis) {
  if (!ergebnis || typeof ergebnis !== "object") return "Demo-Saat: kein Ergebnis gelesen.";
  const fehler = Array.isArray(ergebnis.fehler) ? ergebnis.fehler : null;
  if (fehler === null) return "Demo-Saat: kein Ergebnis gelesen.";
  if (!fehler.length) return null;
  const namen = fehler.map((f) => String(f).split(":")[0].trim()).filter(Boolean);
  return `Demo-Saat unvollständig: ${namen.join(", ")} (${fehler.length} von ${SCHRITTE.length})`;
}

export async function seedeDemoOktober(d, { schritte = SCHRITTE } = {}) {
  return alsSaatSitzung(() => seedeDemoOktoberOhneSitzung(d, schritte));   // R33 : die Saat ist keine Sitzung (demo/saatSitzung.js)
}
async function seedeDemoOktoberOhneSitzung(d, schritte) {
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
  // 08.10.2026 · Wortlaut 484 — LES ÉCRANS ONT LU AVANT LE SEMIS. La coque
  // monte, lit ses magasins (les dossiers, le Wörterbuch, la Koordination)
  // et les garde en cache ; le semis tourne ensuite. Sans cette relecture,
  // la Lage montrait « 0 dossier » sur une démo qui en porte quatre, mesuré
  // au navigateur le 08.10. Toutes les lectures sont donc refaites une fois.
  try {
    const { queryClient } = await import("../data/queryClient.js");
    await queryClient.invalidateQueries();
  } catch (e) { fehler.push(`relecture: ${String((e && e.message) || e).slice(0, 80)}`); }
  return { stand, fehler };
}
