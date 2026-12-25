// V7 (FONCTIONS-1, 25.12.2026) : welche Sachen einer Aufgabe brauchen eine Zeile für sich ? Zeichnung : components/loesen/AufgabeSachen.jsx. PUR.
import { loesungenFuer } from "./register.js";
import { loestWirklich } from "./relais.js";

const VIELE = 12;
/** Leer : ein Knopf für alle reicht, oder es sind zu viele. */
export function einzelneVon(sachen, wer) {
  const l = sachen.filter((x) => !x.meldung); if (l.length < 2 || l.length > VIELE) return [];
  if (loesungenFuer(l[0].u, l.filter((x) => x.u === l[0].u), wer).some((x) => x.loesung.haupt && !x.loesung.aufgabe && !/aufgabe/iu.test(String(x.loesung.porte)) && x.dinge.length === l.length)) return [];   // sieben Nachweise einer Person : ein Knopf fragt nach allen
  return l.some((d) => loesungenFuer(d.u, [d], wer, { zeile: true }).some((x) => x.loesung.nurEinzeln && loestWirklich(x.loesung.porte, x.loesung.id))) ? l : [];
}
