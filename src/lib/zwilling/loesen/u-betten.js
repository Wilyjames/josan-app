// ============================================================
//  DER ZWILLING LÖST · IM HAUS ZU KLÄREN (A4, 25.12.2026) — ein Bett doppelt oder nicht eingetragen, ein Haus zu voll, eine Person in zwei Betten, ein gemeldetes Problem, ein Vertrag am Ende. PUR ; die Türen stehen in u-betten-tueren.js und rufen die Türen, die Wily schon hat.
//  Dinge : bett:<Haus>:<Bett> · belegung:<Id> · ueberbelegt:<Haus> · zweibetten:<Person> · problem:<Id> (« Problem gemeldet · … ») · vertrag:<Id>
//  Die Seite nennt sie « haus » ; bis sie neu gebaut ist, stehen sie dort noch unter anderen Ursachen (`WO`). Dieselben Knöpfe, überall wo so ein Ding liegt.
//  An den Vermieter geht von hier nichts.
// ============================================================
import { teile } from "./u-ressourcen.js";

const txt = (v) => String(v == null ? "" : v).trim(), satz = (s) => () => s;
const WO = ["haus", "ln", "anders", "doppelt", "nachweis", "bett", "ja"];
const ist = (art, re) => (d) => teile(d).art === art && (!re || re.test(txt(d && d.grund)));
const args = (dinge, { eingabe = "" } = {}) => ({ dinge: dinge.map((d) => d.id), eingabe }), UK = { recht: ["unterkunft"], args, einzeln: true };
const DOPPELT = ist("bett", /doppelt belegt/u), OHNE_BETT = ist("belegung"), ZU = ist("bett", /nicht mehr nutzbar/u), VOLL = ist("ueberbelegt"), PROBLEM = (d) => ist("problem")(d) && /^Problem gemeldet/u.test(txt(d.name)), ARBEIT = (d) => /In Bearbeitung/u.test(txt(d.grund)), VERTRAG = ist("vertrag", /Der Vertrag ende(?:t|te) am/u), VORBEI = ist("vertrag", /Der Vertrag endete am/u);
const haus = { art: "wahl", wort: "Andere Unterkunft", quelle: "btHaeuser" };

const KNOEPFE = [
  { id: "bett-frei", passt: (d) => DOPPELT(d) || OHNE_BETT(d), kann: "btFreiKann", haupt: true, porte: "btFreiesBett", danach: "Bett eingetragen", kurz: "Freies Bett", knopf: (n) => (n === 1 ? "Freies Bett eintragen" : `${n}-mal ein freies Bett eintragen`), wirkung: satz("Die Person bekommt im selben Haus ein Bett, das in ihrer ganzen Zeit frei ist. Liegen zwei in einem Bett, zieht um, wer zuletzt gekommen ist. Dann gibt es kein Rückgängig.") },
  { id: "haus-wechsel", passt: (d) => DOPPELT(d) || VOLL(d) || ZU(d), haupt: true, nurEinzeln: true, porte: "btUmzug", eingabe: haus, danach: "umgezogen", kurz: "Umziehen", knopf: satz("In ein anderes Haus umziehen"), wirkung: satz("Wer zuletzt gekommen ist, wohnt ab heute im anderen Haus und bekommt eine Nachricht mit der Adresse. Hier endet der Aufenthalt gestern.") },
  { id: "bett-gilt", passt: ist("zweibetten"), haupt: true, nurEinzeln: true, porte: "btGilt", eingabe: { art: "wahl", wort: "Wo wohnt die Person?", quelle: "btGiltWahl" }, danach: "geklärt", kurz: "Bett wählen", knopf: satz("Richtiges Bett wählen"), wirkung: satz("Das gewählte Bett bleibt. Die anderen Aufenthalte dieser Person enden, und die Betten sind wieder frei.") },
  { id: "problem-nehmen", passt: (d) => PROBLEM(d) && !ARBEIT(d), kann: "btProblemKann", haupt: true, porte: "btProblemNehmen", danach: "in Bearbeitung", kurz: "Übernehmen", knopf: (n) => (n === 1 ? "Problem übernehmen" : `${n} Probleme übernehmen`), wirkung: satz("Du kümmerst dich darum. Wer es gemeldet hat, bekommt eine Nachricht. Das lässt sich nicht zurücknehmen.") },
  { id: "problem-fertig", passt: PROBLEM, kann: "btProblemKann", haupt: true, porte: "btProblemFertig", eingabe: { art: "text", wort: "Antwort an die Person", vor: "Das Problem ist behoben." }, danach: "behoben", kurz: "Behoben", knopf: (n) => (n === 1 ? "Problem ist behoben" : `${n} Probleme sind behoben`), wirkung: satz("Schließt die Meldung. Wer es gemeldet hat, bekommt deine Antwort. Das lässt sich nicht zurücknehmen.") },
  { id: "vertrag-auszug", passt: VORBEI, haupt: true, porte: "btVertragAuszug", eingabe: { art: "tag", wort: "Letzter Tag im Haus", vor: "heute" }, danach: "Auszug eingetragen", kurz: "Auszug", knopf: satz("Auszug für alle eintragen"), wirkung: satz("Wer nach dem Ende des Vertrags noch eingetragen ist, zieht an diesem Tag aus und bekommt eine Nachricht.") },
  { id: "vertrag-bis", passt: VERTRAG, haupt: true, nurEinzeln: true, porte: "btVertragBis", eingabe: { art: "tag", wort: "Neues Ende" }, danach: "verlängert", kurz: "Verlängern", knopf: satz("Vertrag verlängern"), wirkung: satz("Trägt das neue Ende ein, die Miete läuft bis dahin weiter. Mit dem Vermieter sprichst du selbst.") },
  { id: "vertrag-ende", passt: VERTRAG, haupt: false, porte: "btVertragEnde", danach: "läuft aus", kurz: "Läuft aus", knopf: (n) => (n === 1 ? "Nicht verlängern" : `${n} Verträge nicht verlängern`), wirkung: satz("Der Vertrag endet am eingetragenen Tag, die Frage nach der Verlängerung ist beantwortet. Kündigen musst du beim Vermieter selbst.") },
];
export const LOESUNGEN = Object.freeze(WO.flatMap((u) => KNOEPFE.map((k) => Object.freeze({ ...UK, ...k, id: `${u}-uk-${k.id}`, ursache: u }))));
