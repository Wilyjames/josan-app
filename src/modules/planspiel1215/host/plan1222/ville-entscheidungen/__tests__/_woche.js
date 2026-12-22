// Semaine INVENTÉE pour les bancs de K10 : une fonction rare partagée, une double affectation, un poste ouvert.
import { namenTafel } from "../../../../../v2/anschluss/namenSicht.js";
import { lauf, echteVerdikte } from "../../../../../v2/anschluss/echt.js";
import { berlinMinuten } from "../../../../../v2/kern/zeit.js";

const TAGE = [0, 1, 2, 3, 4, 5, 6];
export const PERSONEN = ["Alba Probe", "Bruno Probe", "Cleo Probe", "Dario Probe", "Elif Probe"].map((name, i) => ({ id: `probe-ma-${i + 1}`, name, kuerzel: `XP${i + 1}` }));
const kasten = (titel, tag, uhr, leute) => ({ titles: TAGE.map((t) => (t === tag ? titel : "")), days: TAGE.map((t) => (t === tag ? { uhrzeit: uhr } : {})), soll: [],
  pers: leute.map(([funktion, i]) => ({ perDay: TAGE.map((t) => (t !== tag ? {} : i == null ? { funktion } : { funktion, gemeldet: PERSONEN[i].name, maId: PERSONEN[i].id })) })) });
export const MONTAG = "2026-12-21", HEUTE = "2026-12-21";
export const JETZT = berlinMinuten(HEUTE, "05:00");
const SCHEIN = { "100 SI": "100 SI Sicherungsposten", "150 SA": "150 SA Sakra", "300 SAS": "300 SAS Schaltantragsteller" };
const ISO = TAGE.map((t) => `2026-12-${21 + t}`);

/** `blocks` : [titre, jour, heures, [[fonction, personne|null]]] ; `koennen` : { fonction: [personnes] }. */
export function stand(blocks, koennen, { ohneAntwort = [], extra = {} } = {}) {
  const w = { tag: "21.12-27.12.26", monday: `${MONTAG}T11:00:00.000Z`, blocks: blocks.map((b) => kasten(...b)) };
  return { weeks: [w], week: w, sd: { mitarbeiter: PERSONEN }, antraege: [], schulungen: [], maDokumente: [], dokumentTypen: [],
    verf: Object.fromEntries(PERSONEN.map((p, i) => [p.id, ohneAntwort.includes(i) ? {} : Object.fromEntries(ISO.map((d) => [d, "ja"]))])),
    qualis: Object.entries(koennen).flatMap(([f, L]) => L.map((i) => ({ maId: PERSONEN[i].id, name: `Prüfungsschein ${SCHEIN[f]}`, ablauf: "2027-06-30" }))), ...extra };
}
export function gelesen(s, { profil = "chefin" } = {}) {
  const l = lauf(s, { heute: HEUTE });
  return { w: { gelesen: true, von: l.von, bis: l.bis, l, tafel: namenTafel(s), profil, selbst: null }, verdikte: echteVerdikte(s, { heute: HEUTE }), jetzt: JETZT, heute: HEUTE, gelesen: "21.12.2026, 04:55 Uhr", stand: s, L: { profil, gelesen: true, darf: { plan: true, antraege: true, unterkunft: true } } };
}
