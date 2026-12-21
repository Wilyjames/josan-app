// C2-ECHT-R-SERIE (I161) — les exigences du concept V2 rejouées sur des données RÉELLES simulées dans le LECTEUR (appStand →
// anschluss → écrans). Une entrée par exigence :
//   bank   : le banc vert cité par le bilan (BILAN-GETESTET.md, annexe A), qui ne jouait que la Kopie ou un moteur pur ;
//   echt   : [{ stand, schirme, muss }] — l'état déposé, les écrans rendus, les textes qui DOIVENT y être (la vraie valeur) ;
//   fehlt  : { stand, schirme, muss } — la source manquante : « nicht gelesen », 0 [data-v2-kopie], et la vraie valeur absente.
// Données INVENTÉES (_welt.js) ; codes de la maison : SIPO → 100, SAKRA → 150. Aucune paie, aucun montant.
import { kasten, woche, P, verfuegbar, quali, stand } from "./_welt.js";
import { echtStand } from "../../modules/v2/anschluss/__tests__/_echtWelt.js";

const ohneWoche = (s) => ({ ...s, weeks: null, week: null });
const WOCHE_FEHLT = { schirme: ["wochenplan", "krise"], muss: [/Keine Woche gelesen/, /Wochenplan: nicht gelesen/] };
const zwei = (kw, tage, leute) => woche(kw, [kasten("A", tage, leute[0]), kasten("B", tage, leute[1])]);

// §9.2 — A et B fermes, C étudié : 3 sites × (SIPO + SAKRA) × 8 Std. ; trois SIPO, deux SAKRA → au plus 5 postes, 2 équipes.
const S92 = stand({ weeks: [woche("KW51", ["A", "B", "C"].map((t) => kasten(t, [[0, "22:00-06:00"]], [["SIPO", null], ["SAKRA", null]])))],
  personen: [1, 2, 3, 4, 5], verf: verfuegbar("KW51", { 1: [0], 2: [0], 3: [0], 4: [0], 5: [0] }),
  qualis: [quali(1, "SIPO"), quali(2, "SIPO"), quali(3, "SIPO"), quali(4, "SAKRA"), quali(5, "SAKRA")] });

// §11.2 — le Vertretungsplan projeté (fonction Disposition) : tenue lundi, en relais mardi (rang 1), personne mercredi.
const PLAN = { funktionen: [{ funktion_id: "f-dispo", name: "Disposition", zellen: {
  "2026-12-14": { art: "gehalten", traeger: [{ profil_id: "p1" }] }, "2026-12-15": { art: "vertreten", traeger: [{ profil_id: "p2", rang: 1 }] },
  "2026-12-16": { art: "offen", traeger: [] } } }],
  raenge: [{ funktion_id: "f-dispo", profil_id: "p2", rang: 1 }], fenster: [{ profil_id: "p1", von: "2026-12-15", bis: "2026-12-16" }] };

// E1 — un agent planifié deux fois la même nuit (SI 22–06 sur A et B)
const E1 = stand({ weeks: [zwei("KW51", [[0, "22:00-06:00"]], [[["SIPO", P(1)]], [["SIPO", P(1)]]])], personen: [1], verf: verfuegbar("KW51", { 1: [0] }), qualis: [quali(1, "SIPO")] });
// E2 — deux personnes libres deux jours chacune, jamais le même jour ; l'équipe SIPO + SAKRA est demandée du lundi au jeudi
const E2 = stand({ weeks: [woche("KW51", [kasten("Neu", [[0, "08:00-16:00"], [1, "08:00-16:00"], [2, "08:00-16:00"], [3, "08:00-16:00"]], [["SIPO", null], ["SAKRA", null]])])],
  personen: [1, 2], verf: verfuegbar("KW51", { 1: [0, 2], 2: [1, 3] }), qualis: [quali(1, "SIPO"), quali(2, "SAKRA")] });
// R04 / H1 — repos à la frontière dimanche–lundi (So 14–22 puis Mo 06–14 : 8 Std. de repos) et la même chose en semaine
const RUHE = (erst, dann) => { const v = verfuegbar("KW51", { 1: [6] }); return { ...v, e01: { ...v.e01, ...verfuegbar("KW52", { 1: [0] }).e01, ...erst } }; };
const R04 = stand({ weeks: [woche("KW51", [kasten("Nord", [[6, "14:00-22:00"]], [["SIPO", P(1)]])]), woche("KW52", [kasten("Süd", [[0, "06:00-14:00"]], [["SIPO", P(1)]])])],
  personen: [1], verf: RUHE({}), qualis: [quali(1, "SIPO")] });
const R04_WOCHE = stand({ weeks: [woche("KW51", [kasten("Nord", [[1, "14:00-22:00"]], [["SIPO", P(1)]]), kasten("Süd", [[2, "06:00-14:00"]], [["SIPO", P(1)]])])],
  personen: [1], verf: verfuegbar("KW51", { 1: [1, 2] }), qualis: [quali(1, "SIPO")] });
const R04_RUHIG = stand({ weeks: [woche("KW51", [kasten("Nord", [[6, "06:00-14:00"]], [["SIPO", P(1)]])]), woche("KW52", [kasten("Süd", [[0, "06:00-14:00"]], [["SIPO", P(1)]])])],
  personen: [1], verf: RUHE({}), qualis: [quali(1, "SIPO")] });
// R03 — une personne libre 4 jours, 4 postes le même lundi
const R03 = stand({ weeks: [woche("KW51", ["Nord", "Süd", "Ost", "West"].map((t) => kasten(t, [[0, "08:00-16:00"]], [["SIPO", P(1)]])))],
  personen: [1], verf: verfuegbar("KW51", { 1: [0, 1, 2, 3] }), qualis: [quali(1, "SIPO")] });
// R37 — A exige SIPO, B exige SAKRA, la même nuit ; un seul X qualifié des deux
const R37 = stand({ weeks: [zwei("KW51", [[0, "22:00-06:00"]], [[["SIPO", null]], [["SAKRA", null]]])], personen: [1], verf: verfuegbar("KW51", { 1: [0] }), qualis: [quali(1, "SIPO"), quali(1, "SAKRA")] });
// R38 — Y qualifié SIPO seulement, X des deux ; les Kästen dans l'ordre inverse
const R38 = stand({ weeks: [woche("KW51", [kasten("B", [[0, "22:00-06:00"]], [["SAKRA", null]]), kasten("A", [[0, "22:00-06:00"]], [["SIPO", null]])])],
  personen: [2, 1], verf: verfuegbar("KW51", { 1: [0], 2: [0] }), qualis: [quali(2, "SIPO"), quali(1, "SAKRA"), quali(1, "SIPO")] });
// R39 — un bloc de 3 SIPO et un candidat ; puis 3 blocs d'un SIPO
const R39_BLOCK = stand({ weeks: [woche("KW51", [kasten("Nord", [[0, "22:00-06:00"]], [["SIPO", null], ["SIPO", null], ["SIPO", null]])])], personen: [1], verf: verfuegbar("KW51", { 1: [0] }), qualis: [quali(1, "SIPO")] });
const R39_DREI = stand({ weeks: [woche("KW51", ["Nord", "Süd", "Ost"].map((t) => kasten(t, [[0, "22:00-06:00"]], [["SIPO", null]])))], personen: [1], verf: verfuegbar("KW51", { 1: [0] }), qualis: [quali(1, "SIPO")] });
// R40 — X libre lundi, Y mardi ; l'équipe SIPO + SAKRA est demandée lundi et mardi
const R40 = stand({ weeks: [woche("KW51", [kasten("Neu", [[0, "08:00-16:00"], [1, "08:00-16:00"]], [["SIPO", null], ["SAKRA", null]])])],
  personen: [1, 2], verf: verfuegbar("KW51", { 1: [0], 2: [1] }), qualis: [quali(1, "SIPO"), quali(2, "SAKRA")] });
// R41 — X et Y libres lundi ; le projet le lundi, puis limité au mardi
const R41 = (tag) => stand({ weeks: [woche("KW51", [kasten("Neu", [[tag, "08:00-16:00"]], [["SIPO", null], ["SAKRA", null]])])],
  personen: [1, 2], verf: verfuegbar("KW51", { 1: [0], 2: [0] }), qualis: [quali(1, "SIPO"), quali(2, "SAKRA")] });
// R50 — titre expiré la veille de « heute » (MA-05, 15.12.), preuve non lue (Mitarbeiter-Dokumente), contrôle en attente (« zu bestätigen »)
const R50 = stand({ weeks: [woche("KW51", [kasten("West", [[3, "08:00-16:30"]], [["SIPO", P(5)], ["SAKRA", P(6)]])])],
  personen: [5, 6], verf: verfuegbar("KW51", { 5: [3], 6: [3] }), qualis: [quali(5, "SIPO", "2026-12-15"), quali(6, "SAKRA")] });
// R55 — semaine lue mais vide
const LEER = stand({ weeks: [woche("KW51", [])], personen: [1], verf: verfuegbar("KW51", { 1: [0] }), qualis: [quali(1, "SIPO")] });

export const FAELLE = [
  { id: "§9.2", bank: "src/modules/v2/ziel/__tests__/ziel.test.js",
    echt: [{ stand: S92, schirme: ["krise", "vergleich"], muss: [/Dienst-Std\. im Plan \(alle Posten\) 48 Std\./, /Std\. möglich, wenn bestätigt 32 Std\./,
      /Teams vollständig 2 von 3/, /Mo 14\.12\., 22–6 Uhr: 1 × 150/, /Posten besetzt 5 von 6/] }],
    fehlt: { stand: ohneWoche(S92), ...WOCHE_FEHLT } },
  { id: "§11.2", bank: "src/modules/v2/szenario/__tests__/arbeit11.test.js",
    echt: [{ stand: echtStand({ vertretungsplan: PLAN }), schirme: ["wochenplan", "krise"], muss: [/Mo 14\.12\. · Büro · Disposition: bereit/,
      /Di 15\.12\. · Büro · Disposition: bereit/, /Mi 16\.12\. · Büro · Disposition: nicht möglich/, /Büro · Disposition · Mi 16\.12\.: niemand hält die Funktion/] }],
    fehlt: { stand: echtStand(), schirme: ["wochenplan"], muss: [/Büro: Vertretungsplan nicht gelesen/] } },
  { id: "E1", bank: "src/modules/v2/l0/__tests__/sechs-versuche.test.js",
    echt: [{ stand: E1, schirme: ["dossier", "krise"], muss: [/MA-01 · Mo 14\.12\., 22–6 Uhr/, /Baustellen: A · B/, /Nur eine Einteilung kann gelten/, /Teams vollständig 1 von 2/] }],
    fehlt: { stand: ohneWoche(E1), ...WOCHE_FEHLT } },
  { id: "E2", bank: "src/modules/v2/l0/__tests__/sechs-versuche.test.js",
    echt: [{ stand: E2, schirme: ["krise"], muss: [/Dienst-Std\. im Plan \(alle Posten\) 64 Std\./, /Std\. möglich, wenn bestätigt 0 Std\./, /Teams vollständig 0 von 4/] }],
    fehlt: { stand: { ...E2, verf: null }, schirme: ["wochenplan"], muss: [/Verfügbarkeit: nicht gelesen/] } },
  { id: "H1", bank: "src/modules/v2/recette/__tests__/rejeu-1218.test.js",
    echt: [{ stand: R04, heute: "2026-12-22", schirme: ["krise", "wochenplan"], muss: [/Süd · Mo 21\.12\., 6–14 Uhr: 1 × 100/, /Teams vollständig 0 von 1/, /Süd · Mo 21\.12\., 6–14 Uhr 100 SI · MA-01 nicht möglich/] },
      { stand: R04_WOCHE, schirme: ["krise"], muss: [/Süd · Mi 16\.12\., 6–14 Uhr: 1 × 100/] }],
    fehlt: { stand: ohneWoche(R04), heute: "2026-12-22", ...WOCHE_FEHLT } },
  { id: "R03", bank: "src/modules/v2/personal/__tests__/motor.test.js",
    echt: [{ stand: R03, schirme: ["krise", "dossier"], muss: [/Teams vollständig 1 von 4/, /MA-01 · Mo 14\.12\., 8–16 Uhr/, /MA-01 kann nur an einer Stelle arbeiten/] }],
    fehlt: { stand: ohneWoche(R03), ...WOCHE_FEHLT } },
  { id: "R04", bank: "src/modules/v2/personal/__tests__/motor.test.js",
    echt: [{ stand: R04, heute: "2026-12-22", schirme: ["krise"], muss: [/Süd · Mo 21\.12\., 6–14 Uhr: 1 × 100/] },
      { stand: R04_RUHIG, heute: "2026-12-22", schirme: ["krise"], muss: [/Teams vollständig 1 von 1/] }],
    fehlt: { stand: ohneWoche(R04), heute: "2026-12-22", ...WOCHE_FEHLT } },
  { id: "R14", bank: "src/modules/v2/dossier/__tests__/dossier.test.js",
    echt: [{ stand: R37, schirme: ["krise", "vergleich"], muss: [/B · Mo 14\.12\., 22–6 Uhr: 1 × 150/, /Rückfall: P0 · Plan wie gelesen: gilt, solange niemand eine Verstärkung zusagt\./,
      /1 Verstärkung angenommen, nichts gespeichert · Kosten: nicht gemessen/] }],
    fehlt: { stand: ohneWoche(R37), ...WOCHE_FEHLT } },
  { id: "R37", bank: "src/modules/v2/personal/__tests__/motor.test.js",
    echt: [{ stand: R37, schirme: ["krise", "wochenplan"], muss: [/B · Mo 14\.12\., 22–6 Uhr: 1 × 150/, /Teams vollständig 1 von 2/, /A · Mo 14\.12\., 22–6 Uhr 100 SI · offen zu bestätigen/] }],
    fehlt: { stand: ohneWoche(R37), ...WOCHE_FEHLT } },
  { id: "R38", bank: "src/modules/v2/personal/__tests__/motor.test.js",
    echt: [{ stand: R38, schirme: ["krise"], muss: [/Teams vollständig 2 von 2/, /Std\. möglich, wenn bestätigt 16 Std\./] }],
    fehlt: { stand: ohneWoche(R38), ...WOCHE_FEHLT } },
  { id: "R39", bank: "src/modules/v2/personal/__tests__/motor.test.js",
    echt: [{ stand: R39_BLOCK, schirme: ["krise"], muss: [/Nord · Mo 14\.12\., 22–6 Uhr: 2 × 100/, /Teams vollständig 0 von 1/] },
      { stand: R39_DREI, schirme: ["krise", "vergleich"], muss: [/Teams vollständig 1 von 3/, /Posten besetzt 1 von 3/] }],
    fehlt: { stand: ohneWoche(R39_BLOCK), ...WOCHE_FEHLT } },
  { id: "R40", bank: "src/modules/v2/l0/__tests__/sechs-versuche.test.js",
    echt: [{ stand: R40, schirme: ["krise"], muss: [/Std\. möglich, wenn bestätigt 0 Std\./, /Teams vollständig 0 von 2/] }],
    fehlt: { stand: { ...R40, verf: null }, schirme: ["wochenplan"], muss: [/Verfügbarkeit: nicht gelesen/] } },
  { id: "R41", bank: "src/modules/v2/l0/__tests__/sechs-versuche.test.js",
    echt: [{ stand: R41(0), schirme: ["krise"], muss: [/Std\. möglich, wenn bestätigt 16 Std\./, /Teams vollständig 1 von 1/] },
      { stand: R41(1), schirme: ["krise"], muss: [/Std\. möglich, wenn bestätigt 0 Std\./, /Teams vollständig 0 von 1/] }],
    fehlt: { stand: ohneWoche(R41(0)), ...WOCHE_FEHLT } },
  { id: "R50", bank: "src/modules/v2/recette/__tests__/rejeu-1218.test.js",
    echt: [{ stand: R50, schirme: ["lageVoll", "krise"], muss: [/MA-05 \(100: Nachweis für 100 abgelaufen – laut App nicht gesperrt, bitte bestätigen\)/,
      /Quelle nicht gelesen: Mitarbeiter-Dokumente/, /Teams vollständig 1 von 1/, /Qualifikationen: gelesen/] }],
    fehlt: { stand: { ...R50, qualis: null }, schirme: ["wochenplan"], muss: [/Qualifikationen: nicht gelesen/] } },
  { id: "R52", bank: "src/modules/v2/ansicht/lage/__tests__/lage-voll-1218.test.jsx",
    echt: [{ stand: echtStand(), schirme: ["steuerung", "krise", "lageVoll"], muss: [/Alle Schichten 14\.12\.–20\.12\. mit vollständigen Teams/, /Angestrebt 81 Std\./,
      /Dienst-Std\. im Plan \(alle Posten\) 81 Std\./, /Fenster 2026-12-14 – 2026-12-20/] }],
    fehlt: { stand: ohneWoche(echtStand()), schirme: ["steuerung", "wochenplan"], muss: [/Wochenplan nicht gelesen/, /Wochenplan: nicht gelesen/] } },
  { id: "R55", bank: "src/modules/v2/ansicht/lage/__tests__/lage-voll-1218.test.jsx",
    echt: [{ stand: LEER, schirme: ["wochenplan", "lageVoll"], muss: [/Wochenplan: gelesen/, /In dieser Woche ist keine Schicht mit Uhrzeit geplant\./, /Einsatzbereitschaft nicht gemessen|Kein Einsatz in diesem Umfang\./] }],
    fehlt: { stand: ohneWoche(LEER), ...WOCHE_FEHLT } },
];
