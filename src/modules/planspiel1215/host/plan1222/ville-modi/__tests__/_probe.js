// Données inventées : quatre Dienste de la forme de lesen/engagement1221.js, bâtis par sa propre fonction.
import { engagementsAus } from "../../../../lesen/engagement1221.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";

export const HEUTE = "2026-12-22";
export const JETZT = berlinMinuten(HEUTE, "11:00");
const s = (id, iso, baustelle, funktion, von, bis, o = {}) => ({ id, iso, baustelle, block: 0, funktion, von, bis, stunden: 7.5, besetzt: true, bestaetigt: true, durchgefuehrt: null, ln: false, fahrer: true, ...o });
export const schichten = [
  s("a1", "2026-12-21", "Musterhausen", "100 SI", "07:00", "15:00", { durchgefuehrt: true, ln: true }),
  s("b1", "2026-12-22", "Musterhausen", "100 SI", "22:00", "06:00"), s("b2", "2026-12-22", "Musterhausen", "150 SA", "22:00", "06:00", { bestaetigt: false }),
  s("c1", "2026-12-24", "Probeheim", "100 SI", "07:00", "15:00"), s("c2", "2026-12-24", "Probeheim", "200 HELFER", "07:00", "15:00", { besetzt: false, bestaetigt: false }),
  s("d1", "2027-01-05", "Probeheim", "100 SI", "07:00", "15:00"),
];
export const zusagen = () => engagementsAus(schichten, { heute: HEUTE });
export const quellen = { eintraege: [{ titel: "Wochenplan", zustand: "gelesen", kritisch: true }, { titel: "Bilanz", zustand: "nicht gelesen", kritisch: false }] };
export const stand = (o = {}) => ({ heute: HEUTE, jetzt: JETZT, zusagen: zusagen(), gelesenVon: "2026-12-14", gelesenBis: "2027-01-10", kw: "KW 52", quellen, gelesenUm: "22.12.2026, 11:00",
  glieder: [{ nr: 4, wert: 7.5 }, { nr: 5, wert: null }, { nr: 6, wert: null }], bezug: { jetzt: true, gelesen: true, text: "Diese Woche", art: "Geplant" },
  bauIds: { Musterhausen: "bau.1", Probeheim: "bau.2" }, profile: ["chefin", "einsatzleiter", "material", "unterkunft"], namen: { chefin: "Geschäftsführung", einsatzleiter: "Einsatzleitung", material: "Materialwirtschaft", unterkunft: "Unterkunft" }, vertretung: { einsatzleiter: "chefin" }, ...o });
