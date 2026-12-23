// C2-PS-INNEN-W1 · 23.12.2026 — chaque écart trouvé entre une maison et l'écran de l'app reste corrigé (monde inventé, aucun vrai nom, aucun montant réel).
import { describe, it, expect } from "vitest";
import { projektStundenFlach, projektVertrag } from "../projektVertrag1223.js";
import { einsaetzeAus, REGELN } from "../innenModellEinsatz1222.js";
import { einsatzModell } from "../../lesen/innen/modell1222/einsatzWoche.js";
import { bestaetigungenFlach } from "../innenW1Lesen1222.js";
import { wochenStatus } from "../../../bestaetigung/logic.js";
import { offenePosten } from "../../../../lib/planung/wochenVorschlag.js";
import { postenOffen } from "../../lesen/innen/modell1222/domaenen/_w1.js";
import { modell as projekte } from "../../lesen/innen/modell1222/domaenen/projekte.js";
import { modell as projektmanager } from "../../lesen/innen/modell1222/domaenen/projektmanager.js";
import { modell as wochenplan } from "../../lesen/innen/modell1222/domaenen/wochenplan.js";
import { modell as baustellen } from "../../lesen/innen/modell1222/domaenen/baustellen.js";

import { schichtZeit, uhrVon } from "../../lesen/innen/modell1222/schichtZeit1223.js";

const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d));
/** Une Baustelle du lundi au vendredi, 07:00–15:00 (7,5 Std.), deux personnes ; `leer` : jours avec une ligne « 100 SI » sans nom. */
const woche = ({ leer = [], soll = null } = {}) => ({ tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [{ titles: sieben((d) => (d < 5 ? "Probeort" : "")), addr: "", soll, mat: [],
  days: sieben((d) => ({ uhrzeit: d < 5 ? "07:00-15:00" : "", status: "", ln: "", anr: d < 5 ? "A-1" : "", pnr: d < 5 ? "P-1" : "", kunde: d < 5 ? "K" : "" })),
  pers: [["m1", "Alba Test", "150 SA"], ["m2", "Bruno Test", "100 SI"]].map(([maId, gemeldet, funktion]) => ({ perDay: sieben((d) => (d < 5 ? { maId, gemeldet, funktion } : {})) })).concat({ perDay: sieben((d) => (leer.includes(d) ? { gemeldet: "", funktion: "100 SI" } : {})) }) }] });
const RECHTE = ["plan", "ln", "projekte", "unbest", "durchfuehrung"], HEUTE = "2026-12-23";
const gelesen = (w, x = {}) => ({ weeks: [w], mitarbeiter: [{ id: "m1", name: "Alba Test" }, { id: "m2", name: "Bruno Test" }], baustellen: [{ id: "Probeort", name: "Probeort" }], sperren: [], lnStaende: [], lnDigital: [], nachtraege: [],
  bestaetigungen: sieben((d) => [0, 1].map((pi) => ({ montag: "2026-12-21", bi: 0, d, pi, st: "bestaetigt" }))).flat(), durchfuehrung: [0, 1].flatMap((d) => [0, 1].map((pi) => ({ montag: "2026-12-21", bi: 0, d, pi, st: "durchgefuehrt" }))), ...x });
const o = (g) => ({ gelesen: g, heute: HEUTE, rechte: RECHTE, profil: "chefin" });

describe("Projekte et Projektmanager = l'écran Projekte", () => {
  const P = { id: "p1", titel: "Probe", pnr: "P-1", kunde: "K", zeitraum: { von: "2026-10-01", bis: "2027-03-31" }, sollStunden: { 100: 20 }, budget: { gesamt: 0 }, lose: [{ id: "l1", positionen: [{ nr: "1", einheit: "h", preis: 1, mengeLV: 20 }] }] };
  const W = { projekte: [P], nachtraege: [], kataloge: {}, weeks: [woche()] };
  it("les heures GEARBEITET jusqu'à aujourd'hui contre le contrat, pas le plan des semaines chargées", () => {
    const [h] = projektStundenFlach(W, HEUTE); expect(h.soll).toBe(20); expect(h.ist).toBeGreaterThan(20); expect(h.ist).toBeLessThan(75); expect(h.mehr).toBeCloseTo(h.ist - 20, 5);
    const b = projekte(o(gelesen(woche(), { projekte: [P], projektStunden: [h] }))).objekte.find((x) => x.id === "projekt:p1").bedingungen.find((x) => x.id === "verbrauch");
    expect(b.zustand).toBe("blockiert"); expect(b.name).toMatch(/^Gearbeitet: /);
    const v = projektVertrag(W, { lvDaten: { reg: [], zuordnung: {}, nachtraege: [] }, heute: HEUTE })(P); expect(v).toMatchObject({ gesamt: 20, stundenIst: h.ist, stundenSoll: 20 });
    const m = projektmanager({ ...o({ projekte: [{ id: "p1", titel: "Probe", baustellen: [], von: null, bis: null, budget: { ...v, stunden: v.stundenIst } }], nachtraege: [] }) }).objekte[0];
    expect(m).toMatchObject({ stufe: "ueber", zustand: "blockiert", stunden: h.ist }); expect(m.grund).toMatch(/mehr als im Vertrag/); expect(m.grund).not.toMatch(/Kein Vertragswert/);
  });
  it("lecture tombée : « nicht gelesen », jamais 0", () => {
    expect(projektStundenFlach({ ...W, weeks: [] }, HEUTE)).toEqual([]); expect(projektStundenFlach(null, HEUTE)).toBeNull();
    const b = projekte(o(gelesen(woche(), { projekte: [P], projektStunden: [] }))).objekte[0].bedingungen.find((x) => x.id === "verbrauch"); expect(b).toMatchObject({ zustand: "ohne", name: "Gearbeitete Stunden: nicht gelesen" });
  });
});
describe("« Posten offen » = l'écran Wochenplan", () => {
  it.each([[{}], [{ leer: [3, 4] }], [{ leer: [4], soll: [{ funktion: "100 SI", anzahl: 2 }] }], [{ soll: [{ funktion: "100 SI", anzahl: 3 }, { funktion: "150 SA", anzahl: 1 }] }]])("%j", (x) => {
    const w = woche(x), app = offenePosten(w).length; expect(sieben((d) => (d < 5 ? postenOffen(w.blocks[0], d) : [])).flat().reduce((a, f) => a + f.fehlt, 0)).toBe(app);
  });
  it("une place vide arrête la Schicht à venir ; les heures « geplant » restent celles des personnes", () => {
    const M = wochenplan(o(gelesen(woche({ leer: [4] })))), f = M.objekte.find((x) => x.id === "schicht:2026-12-21:0-4"); expect(f).toMatchObject({ zustand: "blockiert", stunden: 15 }); expect(f.grund).toMatch(/es fehlt 1 × 100 SI/);
    expect(M.antwort).toBe("Nein: 1 Schicht kann so nicht stattfinden (22,5 Std.).");
  });
});
describe("ce qui est passé ne « peut » plus « nicht stattfinden »", () => {
  it("un LN refusé d'hier se dit à part, et la Baustelle travaille", () => {
    const g = gelesen(woche(), { lnStaende: [{ montag: "2026-12-21", bi: 0, d: 0, st: "geprueft" }, { montag: "2026-12-21", bi: 0, d: 1, st: "abgelehnt" }] });
    expect(wochenplan(o(g)).antwort).toBe("Noch nicht: 1 vergangene Schicht ist nicht abgeschlossen (Leistungsnachweis: abgelehnt)."); expect(baustellen(o(g)).antwort).toBe("Keine. Bei 1 Baustelle ist noch etwas zu tun, Probeort (22.12.2026: Leistungsnachweis: abgelehnt).");
  });
});
describe("Bestätigungen et Durchführung = leurs écrans", () => {
  it("un vieux refus sans empreinte est jugé par la règle de l'écran", () => {
    const w = woche(), conf2 = { [`${w.tag}_Bruno Test`]: { ts: "2026-12-20T08:00:00Z", schichten: { "b0:t1:p1": { st: "abgelehnt", ts: "2026-12-22T08:00:00Z" } } } };
    const e = bestaetigungenFlach([w], {}, conf2, wochenStatus).filter((x) => x.d === 1 && x.pi === 1); expect(e).toHaveLength(1); expect(e[0].st).not.toBe("nicht gelesen");
  });
  it("Einsatzleitung : la Durchführung vient de sa lecture, plus d'un écran ouvert avant ; non lue = « nicht gelesen »", async () => {
    const R = await REGELN(), w = woche(), st = (durch) => { const E = einsaetzeAus(w, R, { durch }); return [E.durchfuehrungGelesen, ...E.einsaetze.filter((e) => e.tag === 0).map((e) => e.durch)]; };
    expect(st([{ montag: "2026-12-21", bi: 0, d: 0, pi: 0, st: "durchgefuehrt" }])).toEqual([true, "ja", "offen"]); expect(st(null)).toEqual([false, "nicht gelesen", "nicht gelesen"]);
  });
});
describe("une Schicht est passée quand elle est finie", () => {
  const z = (datum, von, bis, uhr) => { const r = schichtZeit({ datum, von, bis, heute: HEUTE, uhr }); return r.vorbei ? "vorbei" : r.imGang ? "im Gang" : "kommt"; };
  it("la nuit d'hier court jusqu'à 06:00 ; celle d'aujourd'hui finie à 14:00 est passée ; sans heure, la règle du jour", () => {
    expect([z("2026-12-22", "22:00", "06:00", "02:30"), z("2026-12-22", "22:00", "06:00", "06:00"), z("2026-12-21", "22:00", "06:00", "02:30"), z("2026-12-22", "07:00", "15:00", "02:30")]).toEqual(["im Gang", "vorbei", "vorbei", "vorbei"]);
    expect([z("2026-12-23", "06:00", "14:00", "13:59"), z("2026-12-23", "06:00", "14:00", "14:00"), z("2026-12-23", "22:00", "06:00", "23:30"), z("2026-12-24", "06:00", "14:00", "23:30")]).toEqual(["im Gang", "vorbei", "im Gang", "kommt"]);
    expect([z("2026-12-22", "22:00", "06:00", null), z("2026-12-23", "06:00", "14:00", null), z("2026-12-22", null, null, "02:30")]).toEqual(["vorbei", "im Gang", "vorbei"]);
  });
  it("l'heure de Berlin, seulement si le jour montré est aujourd'hui", () => { const t = Date.parse("2026-12-22T23:30:00Z"); expect(uhrVon("2026-12-23", t)).toBe("00:30"); expect(uhrVon("2026-12-22", t)).toBeNull(); });
  it("elle compte dans la maison : en cours, ni constat ni Nachweis demandés", () => {
    const w = woche(); w.blocks[0].days[1].uhrzeit = "22:00-06:00"; const s = (uhr) => wochenplan({ ...o(gelesen(w, { lnStaende: [], durchfuehrung: [] })), uhr }).objekte.find((x) => x.id === "schicht:2026-12-21:0-1");
    expect(s("02:30")).toMatchObject({ stufe: "einsatz", zustand: "ok" }); expect(s("07:00").zustand).toBe("offen");
  });
  it("Einsatzleitung « x von y bis jetzt fällig » : une nuit en cours déjà marquée n'entre ni dans x ni dans y", async () => {
    const R = await REGELN(), w = woche(); w.blocks[0].days[1].uhrzeit = "22:00-06:00";
    const E = einsaetzeAus(w, R, { durch: [0, 1].map((pi) => ({ montag: "2026-12-21", bi: 0, d: 1, pi, st: "durchgefuehrt" })) });   // lundi : rien d'inscrit
    const x = (uhr) => einsatzModell({ weeks: [w], ...E }, { heute: HEUTE, uhr, rechte: RECHTE, profil: "einsatzleiter" }).kette.find((k) => k.nr === 4);
    expect(x("02:30")).toMatchObject({ stunden: 0, luecke: 15 }); expect(x("07:00").stunden).toBeGreaterThan(0);
  });
  it("sans heure reçue, celle de la lecture (quellenAm) : direkt/innenViele.js appelle le modèle sans l'hôte", () => {
    const w = woche(); w.blocks[0].days[1].uhrzeit = "22:00-06:00"; const s = (am) => wochenplan(o(gelesen(w, { durchfuehrung: [], quellenAm: { durchfuehrung: am } }))).objekte.find((x) => x.id === "schicht:2026-12-21:0-1").zustand;
    expect(s("2026-12-23T01:30:00Z")).toBe("ok"); expect(s("2026-12-23T06:00:00Z")).toBe("offen"); expect(s(undefined)).toBe("offen");
  });
});
