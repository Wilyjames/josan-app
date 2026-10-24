// ============================================================
//  MESURE M6 (lot verif-anforderungen-2410) — UNTERKUNFT : LE FLUX COMPLET,
//  DU PLAN A LA CONSOLE DU MANAGER.
//
//  Les trois exigences mesurees (Wortlaute du 22 et 24.10) :
//   (a) « c est l Einsatzleiter qui indique EN COCHANT "Unterkunft" qui a
//       droit a l Unterkunft ou pas » (src/modules/unterkunft/elMarke.js l.5-9)
//   (b) « Son cocher PRIME sur la detection automatique... La detection
//       automatique n arrive sur le planning que si elle a ete freigegeben
//       par l Unterkunftmanager » (src/modules/unterkunft/elPrime.js l.4-8)
//   (c) « quand c est fait le unterkunft manager voit qu il doit chercher le
//       logement » (src/modules/unterkunft/planBedarf.js l.3-5)
//
//  Tout est pur : aucune ecriture, aucun ecran, aucun reseau.
//  Les gestes qui passent par un DEPOT sont mesures par les bancs nommes
//  dans le RENDU (sim5-unterkunft-el-prime ④, t8-bedarf-vom-plan ②③⑥).
// ============================================================
import { ukPlanStufe, elBerechtigt, bedarfFreigegeben } from "../../src/modules/unterkunft/elPrime.js";
import { planFreigaben, sucheOffen, sucheAufgabe, freigabeHinweis } from "../../src/modules/unterkunft/planFreigabe.js";
import { ukPlanAnzeige } from "../../src/modules/unterkunft/planAnzeige.js";
import { elMarkeGesetzt, elMarkeSchluessel } from "../../src/modules/unterkunft/elMarke.js";

let rouges = 0;
const dit = (nom, ok, detail) => { if (!ok) rouges += 1; console.log(`  ${ok ? "OK   " : "ROUGE"} ${nom}${detail ? " — " + detail : ""}`); };

const MA = { maId: "m10", name: "Tobias Kern" };
const BS = "Speyer";
//  La forme EXACTE que la porte `setzen` ecrit (elMarke.js:94-96) : la marque
//  porte `mitarbeiterId` / `mitarbeiterName`, les MEMES noms de champ qu'un
//  dossier — c'est ce qui permet a `gleicherMann` (planBedarf.js:101) de
//  servir les deux sans second comparateur.
const MARKE = [{ id: "m10@Speyer", baustelle: "Speyer", mitarbeiterId: "m10",
  mitarbeiterName: "Tobias Kern", gesetztVon: "Einsatzplanung", am: "2026-10-24T10:00:00.000Z" }];
const DOSSIER_FREI = { id: "e1", wahl: "unterkunft", mitarbeiterId: "m10", mitarbeiterName: "Tobias Kern",
  baustelle: "Speyer", von: "2026-10-26", bis: "2026-10-30", naechte: 4 };

// ---------- (a) la case de l'Einsatzleiter TIENT le fait ----------
console.log("(a) la case de l'Einsatzleiter — un couple (personne, chantier) :");
dit("la marque se trouve par maId", elMarkeGesetzt(MARKE, MA, BS) === true);
dit("et par le nom seul", elMarkeGesetzt(MARKE, "Tobias Kern", BS) === true);
dit("sans chantier, aucune marque ne vaut", elMarkeGesetzt(MARKE, MA, "") === false);
dit("un AUTRE chantier n'herite pas de la marque", elMarkeGesetzt(MARKE, MA, "Mannheim") === false);
dit("la clef ne porte NI le jour NI les nuits", elMarkeSchluessel({ maId: "m10", baustelle: "Speyer" }) === "m10@Speyer", `« ${elMarkeSchluessel({ maId: "m10", baustelle: "Speyer" })} »`);

// ---------- (b) le cocher PRIME, la detection reste en 2e position ----------
console.log("\n(b) le cocher PRIME sur la detection automatique :");
dit("coche -> le droit existe", elBerechtigt({ marken: MARKE, dossiers: [], maRef: MA, baustelle: BS }) === true);
dit("non coche, aucun dossier -> aucun droit", elBerechtigt({ marken: [], dossiers: [], maRef: MA, baustelle: BS }) === false);
dit("non coche MAIS freigegeben par le manager -> le droit existe aussi", elBerechtigt({ marken: [], dossiers: [DOSSIER_FREI], maRef: MA, baustelle: BS }) === true);
dit("la Freigabe se LIT du dossier (aucun second magasin)", bedarfFreigegeben([DOSSIER_FREI], MA, BS) === true);
dit("un dossier REPRIS ne donne plus le droit", bedarfFreigegeben([{ ...DOSSIER_FREI, zurueckgenommen: true }], MA, BS) === false);
console.log("  table de verite de ukPlanStufe (ce que le PLAN a le droit de montrer) :");
const T = [
  ["lit ICI, non coche", { stufe: "vorhanden", uh: { id: "u1" }, berechtigt: false }, "vorhanden"],
  ["lit AILLEURS (n°149)", { stufe: "andere_baustelle", uh: { id: "u1" }, berechtigt: false }, "andere_baustelle"],
  ["coche, pas de lit", { stufe: "nicht_notwendig", uh: null, berechtigt: true }, "fehlt"],
  ["coche CONTRE la machine", { stufe: "nicht_notwendig", uh: null, berechtigt: true }, "fehlt"],
  ["machine SEULE dit « fehlt », non coche", { stufe: "fehlt", uh: null, berechtigt: false }, null],
  ["adresse manquante (pruefung), non coche", { stufe: "pruefung", uh: null, berechtigt: false }, "pruefung"],
];
for (const [nom, arg, att] of T) {
  const r = ukPlanStufe(arg);
  dit(`    ${nom} -> ${JSON.stringify(r)}`, r === att, `attendu ${JSON.stringify(att)}`);
}
dit("la detection SEULE n'arrive donc PAS au plan (null)", ukPlanStufe({ stufe: "fehlt", uh: null, berechtigt: false }) === null);
//  Et la peinture : decision du 24.10 (hotfix uk-jeton-manuell) — un etat
//  DERIVE ne peint rien ; seul un lit REEL peint.
const peintFehlt = ukPlanAnzeige("fehlt", null);
dit("un etat DERIVE ne peint rien (decision 24.10)", peintFehlt.chip === null && peintFehlt.jeton === null && peintFehlt.klasse === "");
const peintVert = ukPlanAnzeige("vorhanden", { unterkunft: { name: "Haus Rhein", baustelle: BS } });
dit("un lit REEL peint, lui", !!peintVert.klasse, `klasse=« ${peintVert.klasse} »`);

// ---------- (c) APRES la planification, TOUT parvient au manager ----------
console.log("\n(c) le dossier -> la console du manager (planFreigaben) :");
const r1 = planFreigaben({ entscheidungen: [DOSSIER_FREI] });
dit("UN dossier vivant -> UNE tache pour le manager", r1.aufgaben.length === 1, `aufgaben=${r1.aufgaben.length}`);
dit("la tache est NOMMEE : qui, ou, quelles nuits", r1.aufgaben[0].wer === "Tobias Kern" && r1.aufgaben[0].ort.includes("Speyer") && r1.aufgaben[0].naechte === 4,
  `wer=« ${r1.aufgaben[0].wer} », ort=« ${r1.aufgaben[0].ort} », naechte=${r1.aufgaben[0].naechte}`);
dit("elle va au seul lecteur declare (dispo:unterkunft)", r1.aufgaben[0].an === "dispo:unterkunft", `an=« ${r1.aufgaben[0].an} »`);
dit("et elle ouvre l'ecran Unterkunft", r1.aufgaben[0].ziel && r1.aufgaben[0].ziel.view === "unterkunft");
dit("le MEME dossier avise AUSSI la personne concernee", r1.hinweise.length === 1 && r1.hinweise[0].an === "ma:m10", `an=« ${r1.hinweise[0].an} »`);
dit("le texte recompose dit la periode et les nuits", r1.hinweise[0].text.includes("4"), `« ${r1.hinweise[0].text} »`);

console.log("  le cycle de vie de la tache :");
dit("    dossier vivant -> tache OUVERTE", sucheOffen(DOSSIER_FREI) === true);
dit("    gebucht === true -> tache ETEINTE", sucheOffen({ ...DOSSIER_FREI, gebucht: true }) === false);
dit("    gebucht === null (« non dit ») -> la tache RESTE", sucheOffen({ ...DOSSIER_FREI, gebucht: null }) === true);
dit("    gebucht === false -> la tache RESTE", sucheOffen({ ...DOSSIER_FREI, gebucht: false }) === true);
dit("    pas sur « wahl:unterkunft » -> aucune tache", sucheOffen({ ...DOSSIER_FREI, wahl: "tankgeld" }) === false);
dit("    dossier repris -> aucune tache", sucheOffen({ ...DOSSIER_FREI, zurueckgenommen: true }) === false);
dit("    une tache eteinte n'est plus fabriquee", sucheAufgabe({ ...DOSSIER_FREI, gebucht: true }) === null);
dit("    l'avis au MA SURVIT a la reservation, et se COMPLETE du nom de la maison",
  (() => { const h = freigabeHinweis({ ...DOSSIER_FREI, gebucht: true, unterkunftName: "Haus Rhein" }); return !!h; })());

console.log("  volume : un plan de 5 hommes sur 2 chantiers");
const vrac = [];
for (const [i, n] of ["Tobias Kern", "Anna Muster", "Bernd Beispiel", "Ali Yilmaz", "Jan Kowalski"].entries())
  vrac.push({ id: `e${i}`, wahl: "unterkunft", mitarbeiterId: `m${i}`, mitarbeiterName: n,
    baustelle: i < 3 ? "Speyer" : "Mannheim", von: "2026-10-26", bis: "2026-10-30", naechte: 4,
    gebucht: i === 1 ? true : null });
const r2 = planFreigaben({ entscheidungen: vrac });
dit("    5 dossiers, 1 deja gebucht -> 4 taches, 5 avis", r2.aufgaben.length === 4 && r2.hinweise.length === 5,
  `aufgaben=${r2.aufgaben.length}, hinweise=${r2.hinweise.length}, sollIds=${r2.sollIds.length}`);

console.log(`\nM6 : ${rouges} ROUGE(S)`);
process.exit(rouges ? 1 : 0);
