// ============================================================
//  DER ZWILLING LÖST · AUFGABE ÜBERFÄLLIG UND PLANUNGSFALL (A1, 25.12.2026). PUR : die Knöpfe ; die Türen in u-vorgang-tueren.js. Vertrag : vertrag.js.
//  Dinge : aufgabe:<id> (die Stadt ordnet sie nach ihrem Titel, also unter jeder Ursache) · planungsfall:<id> (jemand mit Zusage ist inzwischen abwesend).
//  Wem die Aufgabe gehört, der meldet sie erledigt ; wer nur wartet, erinnert. Das liest die Tür WISSEN, bis dahin stehen die Wege da, die immer gehen.
// ============================================================
import { DIENST, URSACHEN, viele } from "./vertrag.js";

export const VORGANG_TUER = Object.freeze({ WISSEN: "vorgangWissen", ERLEDIGT: "vorgangErledigt", ERINNERN: "vorgangErinnern", FRIST: "vorgangFrist", GEBEN: "vorgangGeben", WEITER: "vorgangWeiter", ERSATZ: "vorgangErsatz", GEKLAERT: "vorgangGeklaert", ZURUECK: "vorgangZurueck" });
/** Je Ding : { eigen, melden, erinnern, blockiert } (Aufgabe) ; { ersatz: [Namen] | false, geklaert } (Planungsfall). */
const WISSEN = new Map(), weiss = (d) => WISSEN.get(d.id) || null;
export function vorgangWissenSetzen(je) { if (!je) return WISSEN.clear(); for (const [id, w] of Object.entries(je)) WISSEN.set(id, w); }

const AUFGABE = (d) => /^aufgabe:.+/u.test(d.id), FALL = (d) => /^planungsfall:.+/u.test(d.id);
const wenn = (art, f, unbekannt = false) => (d) => art(d) && (weiss(d) ? !!f(weiss(d)) : unbekannt);
const args = (dinge, { eingabe = "" } = {}) => ({ dinge: dinge.map((d) => d.id), ...(eingabe ? { eingabe } : {}) });
const n1 = (n, ein, mehr) => (n === 1 ? ein : mehr(n)), dienste = () => Object.entries(DIENST).map(([k, w]) => [k, w.replace(/^(?:die|den|das) /u, "")]);

const aufgabe = (u) => {
  const K = { ursache: u, recht: ["koordination"], wissen: VORGANG_TUER.WISSEN, einzeln: true, args }; return [
    { ...K, id: `${u}-vorgang-erledigt`, kurz: "Erledigt", haupt: true, passt: wenn(AUFGABE, (w) => w.eigen && w.melden), porte: VORGANG_TUER.ERLEDIGT, knopf: (n) => n1(n, "Ist erledigt", (z) => `Alle ${z} sind erledigt`), wirkung: () => "Die Aufgabe ist erledigt gemeldet. Wer sie gegeben hat, bekommt Bescheid." },
    { ...K, id: `${u}-vorgang-erinnern`, kurz: "Erinnern", haupt: true, passt: wenn(AUFGABE, (w) => w.erinnern, true), porte: VORGANG_TUER.ERINNERN, knopf: (n) => n1(n, "Jetzt erinnern", (z) => `An ${z} Aufgaben erinnern`), wirkung: (n) => `Wer dran ist, bekommt eine Nachricht mit ${n === 1 ? "dieser Aufgabe" : "allen seinen Aufgaben"} und der Frist.` },
    { ...K, id: `${u}-vorgang-weiter`, kurz: "Geht weiter", haupt: false, passt: wenn(AUFGABE, (w) => w.blockiert), porte: VORGANG_TUER.WEITER, knopf: (n) => n1(n, "Geht wieder weiter", (z) => `${z} Aufgaben gehen wieder weiter`), wirkung: () => "Die Aufgabe ist nicht mehr blockiert und steht wieder in Arbeit." },
    { ...K, id: `${u}-vorgang-frist`, kurz: "Neue Frist", haupt: false, passt: wenn(AUFGABE, (w) => w.offen, true), porte: VORGANG_TUER.FRIST, eingabe: { art: "tag", wort: "Neue Frist" }, knopf: (n) => n1(n, "Neue Frist geben", (z) => `Neue Frist für ${z} Aufgaben`), wirkung: () => "Die Aufgabe ist bis zu diesem Tag nicht mehr überfällig." },
    { ...K, id: `${u}-vorgang-geben`, aufgabe: true, kurz: "Weitergeben", haupt: false, passt: wenn(AUFGABE, (w) => w.offen, true), porte: VORGANG_TUER.GEBEN, eingabe: { art: "wahl", wort: "Abteilung", wahl: dienste }, knopf: (n) => n1(n, "An eine andere Abteilung geben", (z) => `${z} Aufgaben weitergeben`), wirkung: () => "Die neue Abteilung hat die Aufgabe in ihrer Liste und bekommt Bescheid." },
    { ...K, id: `${u}-vorgang-doch-erledigt`, kurz: "Erledigt", haupt: false, passt: wenn(AUFGABE, (w) => !w.eigen && w.melden), porte: VORGANG_TUER.ERLEDIGT, knopf: (n) => n1(n, "Ist schon erledigt", (z) => `${z} sind schon erledigt`), wirkung: () => "Die Aufgabe ist mit deinem Namen erledigt gemeldet." },
  ]; };
const fall = (u) => [
  { ursache: u, recht: ["plan"], wissen: VORGANG_TUER.WISSEN, args, id: `${u}-planungsfall-ersatz`, kurz: (n, dinge) => { const w = weiss(dinge[0]); return n === 1 && w && w.ersatz.length === 1 ? `${w.ersatz[0].split(" ")[0]} einsetzen` : "Ersatz holen"; }, haupt: true, einzeln: true, passt: wenn(FALL, (w) => w.ersatz), porte: VORGANG_TUER.ERSATZ,
    knopf: (n, dinge) => { const l = [...new Set(dinge.flatMap((d) => (weiss(d) || {}).ersatz || []))]; return l.length === 1 ? `${l[0]} einsetzen` : `${viele(l.length, "Person", "Personen")} einsetzen`; }, wirkung: (n) => `${n === 1 ? "Der Ersatz" : "Jeder Ersatz"} kommt in den Wochenplan und bekommt den Plan. ${n === 1 ? "Der Fall ist" : "Die Fälle sind"} damit entschieden.` },
  { ursache: u, recht: ["bestaetigung"], wissen: VORGANG_TUER.WISSEN, args, id: `${u}-planungsfall-geklaert`, kurz: "Geklärt", haupt: false, einzeln: true, passt: wenn(FALL, (w) => w.offen, true), porte: VORGANG_TUER.GEKLAERT, knopf: (n) => n1(n, "Ist geklärt", (z) => `Alle ${z} sind geklärt`), wirkung: () => "Der Fall ist als entschieden markiert, mit deinem Namen. Am Plan ändert sich nichts." },
];
export const LOESUNGEN = Object.freeze([...Object.keys(URSACHEN).flatMap(aufgabe), ...["ja", "anders"].flatMap(fall)].map(Object.freeze));
