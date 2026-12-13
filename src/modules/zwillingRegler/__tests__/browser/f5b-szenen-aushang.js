// Z1 · F5b (13.12.2026) — scènes « Aushang vor der Schicht » (tableau C l. 104), données INVENTÉES, aucune personne réelle.
// Format de f5b-szenen.js : { el } (la ligne pure, aucun réseau). Clé : aushang_vor_schicht (Bestätigung, Einsatzleitung).
// À brancher dans f5b-szenen.js par Z1 (`...SZENEN_AUSHANG`).
import { createElement as h } from "react";
import { aushangVorSchicht } from "../../verhalten/aushangVorSchicht.js";
import { AushangVorSchichtZeile } from "../../verhalten/AushangVorSchicht.jsx";

export const AUSHANG_JETZT = new Date(2026, 11, 13, 12, 0, 0);   // So 13.12.2026 12:00, heure locale
export const AUSHANG_MA = [
  { id: "m1", name: "Anna Beispiel", funktion: "SiPo" }, { id: "m2", name: "Bero Probe", funktion: "SiPo" },
  { id: "m3", name: "Carl Muster", funktion: "SiPo" }, { id: "m4", name: "Dora Test", funktion: "HFP" },
];
const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "" });
function block(titel, zeilen) {   // [name, jourIndex, uhrzeit]
  const b = { addr: "", rechnr: "", titles: Array(7).fill(titel), days: Array(7).fill(null).map(leer), pers: [], mat: [] };
  for (const [name, i, uhr] of zeilen) {
    b.days[i] = { ...b.days[i], uhrzeit: uhr, kunde: "Musterkunde" };
    const p = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
    p.perDay[i] = { funktion: "SiPo", gemeldet: name, abgerechnet: name, auto: "" };
    b.pers.push(p);
  }
  return b;
}
// Woche ab Mo 14.12.2026 : Anna Mo 06:00 (< 24 h), Bero Mi 07:00, Carl Do 07:00 (a lu), Dora : aucune Schicht.
export const AUSHANG_DATA = { weeks: [{ tag: "14.12-20.12.26", monday: "2026-12-14T00:00:00.000Z", blocks: [
  block("Baustelle Nord", [["Anna Beispiel", 0, "06:00 - 14:00"], ["Bero Probe", 2, "07:00 - 15:00"]]),
  block("Baustelle West", [["Carl Muster", 3, "07:00 - 15:00"]]),
] }] };
export const AUSHANG_STORE = { items: [{ id: "an1", titel: "Gleissperrung Abschnitt 3", text: "Neue Sperrzeiten ab Montag.", zielgruppe: "alle", erstelltAm: "2026-12-10T08:00:00Z" }] };
export const AUSHANG_LESUNGEN = { an1: { m3: "2026-12-11T09:00:00Z" } };
export const AUSHANG_LISTE = aushangVorSchicht({ anschlaege: AUSHANG_STORE, lesungen: AUSHANG_LESUNGEN, mitarbeiter: AUSHANG_MA, data: AUSHANG_DATA, jetzt: AUSHANG_JETZT });

export const SZENEN_AUSHANG = {
  aushang_vor_schicht: [
    { el: h(AushangVorSchichtZeile, { liste: AUSHANG_LISTE }) },
    { el: h(AushangVorSchichtZeile, { liste: AUSHANG_LISTE.filter((x) => !x.rot) }) },
    { el: h(AushangVorSchichtZeile, { liste: [
      ...AUSHANG_LISTE, { name: "Emil Versuch", tag: "Fr 18.12.", baustelle: "Baustelle West an der Autobahnausfahrt", rot: false },
      { name: "Dora Test", tag: "Sa 19.12.", baustelle: "Baustelle Nord", rot: false }] }) },
  ],
};
