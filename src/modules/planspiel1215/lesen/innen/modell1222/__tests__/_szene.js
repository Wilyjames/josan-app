// C2-PS-INTERIEURS-3 · la semaine INVENTÉE des bancs et des captures (KW 51/2026, « heute » = mercredi 16.12.2026). Aucun vrai nom,
// aucune vraie plaque, aucun montant. Elle passe par le VRAI hôte (host/innenModellEinsatz1222.js) et par lib/woche.js#weekEinsaetze.
import * as W from "../../../../../../lib/woche.js";
import { dwKey } from "../../../../../durchfuehrung/logic.js";
import { einsatzModellLesen, REGELN } from "../../../../host/innenModellEinsatz1222.js";
import { durchfuehrungFlach } from "../../../../host/innenW1Lesen1222.js";

export const HEUTE = "2026-12-16", KW = "2026-W51";
export const NAMEN = { m1: "Anna Muster", m2: "Bert Beispiel", m3: "Carla Probe", m4: "Dario Demo", m5: "Eva Entwurf", m6: "Franz Fiktiv", m7: "Greta Vorlage", m8: "Hugo Modell", m9: "Ida Skizze", m10: "Jan Schablone", m11: "Kira Umriss" };
const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
const kasten = (name, uhr, plan, x = {}) => ({
  titles: sieben((d) => (plan[d] ? name : "")), spur: x.spur || "", addr: "", soll: x.soll || null, mat: x.mat || [],
  days: sieben((d) => ({ uhrzeit: plan[d] ? uhr : "", status: (x.status && x.status[d]) || "", ln: "", anr: plan[d] && !x.ohneAuftrag ? "T-1" : "", kunde: "", marken: {} })),
  pers: Array.from({ length: Math.max(0, ...Object.values(plan).map((p) => p.length)) }, (_, i) => ({ perDay: sieben((d) => (plan[d] && plan[d][i] ? { maId: plan[d][i], gemeldet: NAMEN[plan[d][i]], funktion: x.soll ? x.soll[0].funktion : "" } : {})) })),
});
export const woche = () => ({ tag: "KW51", monday: "2026-12-14", blocks: [
  kasten("Bahnhof Musterstadt", "07:00-15:30", { 0: ["m1", "m2"], 1: ["m1", "m2"], 2: ["m1", "m2"], 3: ["m1", "m2"], 4: ["m1", "m2"] }, { soll: [{ funktion: "100 SI", anzahl: 2 }], mat: [{ tag: 2, artikelId: "a1", name: "Signalhorn", menge: 2, einheit: "Stk" }] }),
  kasten("Brücke Testtal", "21:00-05:00", { 1: ["m3", "m4", "m5"], 2: ["m3", "m4", "m5"], 3: ["m3", "m4", "m5"] }, { spur: "N" }),
  kasten("Strecke Beispielhausen", "06:00-14:30", { 2: ["m6"], 3: [], 4: ["m6", "m7"] }),
  kasten("Tunnel Probeberg", "08:00-16:00", { 0: ["m8"], 4: ["m8"], 5: ["m8"] }, { status: { 5: "Storniert" }, ohneAuftrag: true }),
] });
/** Mardi : Einweisung faite à Musterstadt ; jeudi : vorgeschrieben et pas encore faite. */
export const mitEinweisung = (w = woche()) => { w.blocks[0].days[0].z = { einweisung: { pflicht: true, status: "erfolgt" } }; w.blocks[2].days[2].z = { einweisung: { pflicht: true, status: "zu_tun" } }; return w; };
/** La Freigabe des temps (statut seul) de lundi, et un projet dont le LV compte des heures : lundi appelé, mardi pas encore. */
export const freigabe = async () => ({ ist: Object.fromEntries(W.weekEinsaetze(woche()).filter((e) => e.tag === 0 && e.block === 0).map((e) => [e.id, { st: "ok" }])),
  projekte: [{ id: "p1", titel: "Bahnhof", nummer: "T-1", baustellen: ["Bahnhof Musterstadt"], lose: [{ positionen: [{ nr: "1", einheit: "h" }], abrufe: [{ datum: "2026-12-14", mengen: { 1: 16 } }] }] }] });
const zu = (fahrzeugId, mitarbeiterId) => ({ id: `z${fahrzeugId}`, fahrzeugId, mitarbeiterId, von: "2026-11-01", bis: null });
const belegt = (id, maId, von, bis) => ({ id, maId, name: NAMEN[maId], von, bis });

export function basis() {
  return {
    weeks: [woche()], mitarbeiter: Object.entries(NAMEN).map(([id, name]) => ({ id, name })),
    baustellen: ["Bahnhof Musterstadt", "Brücke Testtal", "Strecke Beispielhausen", "Tunnel Probeberg"].map((name, i) => ({ id: `b${i}`, name })),
    lnState: { "KW51|0|0": { st: "akzeptiert" }, "KW51|0|1": { st: "eingereicht" }, "KW51|1|1": { st: "angefordert" }, "KW51|3|0": { st: "unterschrieben" } },
  };
}
export const QUELLEN = {
  fuhrpark: { uebersicht: { fahrzeuge: [{ id: "f1", kennzeichen: "XX-TE 101", typ: "Transporter", status: "aktiv", tuevBis: "2027-06-30" }, { id: "f2", kennzeichen: "XX-TE 102", typ: "Transporter", status: "aktiv", tuevBis: "2026-12-10" },
    { id: "f3", kennzeichen: "XX-TE 103", typ: "Kombi", status: "aktiv", tuevBis: "2027-02-28" }, { id: "f4", kennzeichen: "XX-TE 104", typ: "Kombi", status: "aktiv", tuevBis: "2027-09-30" }], zuordnungen: [zu("f1", "m1"), zu("f2", "m3"), zu("f3", "m8")] } },
  fahrgemeinschaft: { fahrgemeinschaften: [{ id: "g1", datum: "2026-12-16", baustelle: "Bahnhof Musterstadt", fahrer: { maId: "m1" }, mitfahrer: [{ maId: "m2" }], fahrzeugId: "f1", status: "Bestätigt" }], vorschlaege: [] },
  unterkunft: { unterkuenfte: [{ id: "h1", name: "Haus Testtal", plaetze: 4, status: "aktiv", belegungen: [belegt("b1", "m3", "2026-12-14", "2026-12-18"), belegt("b2", "m4", "2026-12-14", null), belegt("b3", "m5", "2026-12-14", null)] },
    { id: "h2", name: "Haus Musterstadt", plaetze: 2, status: "aktiv", belegungen: [belegt("b4", "m2", "2026-12-13", null)] }, { id: "h3", name: "Haus Reserve", plaetze: 3, status: "aktiv", belegungen: [] }] },
  kraftstoff: { leitstand: { anfragen: [{ id: "t1", maId: "m1", status: "offen", schichtInfo: { datum: "2026-12-16" } }] } },
};
export const RECHTE = ["plan", "unbest", "durchfuehrung", "unterkunft", "fahrgemeinschaft", "fzliste", "fzzuord", "fzwartung", "fuel"];
/** Durchführung : lundi fait partout, mardi seulement pour m1. */
export function durchfuehrung() {
  const st = {}, ja = (m, b, t, p) => { const k = dwKey("KW51", NAMEN[m]); (st[k] = st[k] || { schichten: {} }).schichten[`b${b}:t${t}:p${p}`] = { st: "durchgefuehrt" }; };
  ja("m1", 0, 0, 0); ja("m2", 0, 0, 1); ja("m8", 3, 0, 0); ja("m1", 0, 1, 0); ja("m2", 0, 1, 1);
  return st;
}
/** Zusage : Franz (Do, Fr) et Greta (Fr) n'ont pas répondu ; tous les autres ont dit oui. */
export const regeln = async () => ({ ...await REGELN(), bestaetigungsTorLesen: () => ({}), bestaetigungsStand: (e) => !((e.maId === "m7" || e.maId === "m6") && e.tag === 4) });
export async function modell({ basisWert = basis(), quellen = QUELLEN, profil = "einsatzleiter", rechte = RECHTE, heute = HEUTE, kw = null, sperren = [{ maId: "m5", datum: "2026-12-17" }, { maId: "m9", datum: "2026-12-16" }], ...o } = {}) {
  W.setDurchfuehrung(durchfuehrung());
  return einsatzModellLesen(basisWert, { profil, heute, kw, rechte, an: () => true, regeln, jeLaden: async (d, b) => ({ ...b, ...(quellen[d] || {}) }), sperrenLaden: async (d, b) => (sperren ? { ...b, sperren } : b),
    durchLesen: async (b, r) => (r.includes("durchfuehrung") ? durchfuehrungFlach(b.weeks, durchfuehrung()) : undefined), ...o });
}
