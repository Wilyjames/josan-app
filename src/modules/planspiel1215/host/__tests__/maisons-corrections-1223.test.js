// C2-PS-INNEN-W2 · 23.12.2026 — les corrections d'avant h96 (C4-ABNAHME-3 M1, M4 ; K9 ; K4). Monde inventé, aucun vrai nom.
import { describe, it, expect } from "vitest";
import { einsaetzeAus, REGELN } from "../innenModellEinsatz1222.js";
import { nachweisAus, nachweisLesen } from "../nachweisGilt1223.js";
import { maPlanbar, funktionenVon, istMedizinisch } from "../../../verwaltung/logic.js";
import { mitStandardFunktion } from "../../../../lib/funktionen.js";
import { einsatzModell } from "../../lesen/innen/modell1222/einsatzWoche.js";
import { einsatzleitungModell } from "../../lesen/innen/modell1222/einsatzleitung.js";
import { fahrtRegel } from "../../lesen/innen/modell1222/fahrtRegel1223.js";
import { dranSagen } from "../../lesen/innen/modell1222/hilfeGesten.js";
import { modell as wochenplan } from "../../lesen/innen/modell1222/domaenen/wochenplan.js";
import { modell as mitarbeiter } from "../../lesen/innen/modell1222/domaenen/mitarbeiter.js";
import { modell as fahrgemeinschaft } from "../../lesen/innen/modell1222/domaenen/fahrgemeinschaft.js";
import { modell as material } from "../../lesen/innen/modell1222/domaenen/material.js";
import { modell as verwaltung } from "../../lesen/innen/modell1222/domaenen/verwaltung.js";
import { modell as qm } from "../../lesen/innen/modell1222/domaenen/qm.js";
import { modell as signale } from "../../lesen/innen/modell1222/domaenen/signale.js";
import { modell as berichte } from "../../lesen/innen/modell1222/domaenen/berichte.js";

const sieben = (f) => Array.from({ length: 7 }, (_, d) => f(d)), MO = "2026-12-21", HEUTE = "2026-12-23", RECHTE = ["plan", "ln", "berichte", "unbest", "durchfuehrung", "dokumente", "material", "fahrgemeinschaft", "abweichungen", "stamm"];
const MA = [{ id: "m1", name: "Alba Test" }, { id: "m2", name: "Bruno Test" }, { id: "m3", name: "Cora Test" }], BS = [{ id: "Probeort", name: "Probeort" }];
/** Montag bis Freitag 07:00–15:00, drei Personen ; `je(pi, d)` : ce qu'une cellule porte en plus. */
const plan = ({ mat = [], je = () => ({}) } = {}) => ({ tag: "21.12-27.12.26", monday: MO, blocks: [{ titles: sieben((d) => (d < 5 ? "Probeort" : "")), soll: null, mat, days: sieben((d) => ({ uhrzeit: d < 5 ? "07:00-15:00" : "", status: "" })),
  pers: [["m1", "Alba Test", "150 SA"], ["m2", "Bruno Test", "100 SI"], ["m3", "Cora Test", "100 SI"]].map(([maId, gemeldet, funktion], pi) => ({ perDay: sieben((d) => (d < 5 ? { maId, gemeldet, funktion, ...je(pi, d) } : {})) })) }] });
const ja = sieben((d) => [0, 1, 2].map((pi) => ({ montag: MO, bi: 0, d, pi, st: "bestaetigt" }))).flat();
const basis = (w, x = {}) => ({ weeks: [w], mitarbeiter: MA, baustellen: BS, sperren: [], bestaetigungen: ja, durchfuehrung: [], lnStaende: [], lnDigital: [], ...x });
const o = (g, x = {}) => ({ gelesen: g, heute: HEUTE, rechte: RECHTE, profil: "chefin", ...x });
const einsatz = async (w, x = {}) => { const E = einsaetzeAus(w, await REGELN(), { durch: [] }); return einsatzleitungModell(einsatzModell({ weeks: [w], mitarbeiter: MA, baustellen: BS, ...E, einsaetze: E.einsaetze.map((e) => ({ ...e, bestaetigt: true })), lnState: {}, sperren: [], fahrzeuge: [], zuordnungen: [], fahrgemeinschaften: [], vorschlaege: [], unterkuenfte: [], tankanfragen: [], material: [], ...x }, { profil: "chefin", heute: HEUTE, uhr: "10:00", rechte: RECHTE })); };
const schicht = (M, d) => M.objekte.find((x) => x.art === "schicht" && new RegExp(`0-${d}$`).test(x.id)), bed = (x, id) => x.bedingungen.find((b) => b.id === id);

describe("1 · Material fehlt : l'Einsatzleitung le dit comme le Wochenplan", () => {
  it("la même Schicht, orange dans les deux maisons, avec le nom et le Stand", async () => {
    const w = plan({ mat: [{ tag: 3, name: "Handlampe", menge: "3", status: "nicht im Bestand" }, { tag: 4, name: "Warnweste", menge: "1", status: "reserviert" }] });
    const e = await einsatz(w), a = schicht(e, 3), b = schicht(wochenplan(o(basis(w))), 3);
    expect(a).toMatchObject({ zustand: "offen", stufe: "bereitstellung", grund: "Material nicht bereit: Handlampe", verantwortlich: "Materialwirtschaft" }); expect(b.zustand).toBe("offen");
    expect(bed(a, "material")).toMatchObject({ zustand: "offen", name: "Material: Handlampe (nicht im Bestand)" }); expect(a.fuenf.fehlt).toContain("Handlampe"); expect(schicht(e, 4).zustand).toBe("ok");
  });
});

describe("2 · ein Nachweis gilt am Tag der Schicht nicht", () => {
  const typen = [{ id: "t1", name: "100 SI", voraussetzungFuerFunktionen: ["100"] }, { id: "t2", name: "Ersthelfer", voraussetzungFuerFunktionen: [] }, { id: "t3", name: "Untersuchung", kategorie: "medizinisch", voraussetzungFuerFunktionen: ["150"] }];
  const dok = (id, ma, typId, ablaufAm) => ({ id, mitarbeiterId: ma, typId, ablaufAm, pruefung: { status: "geprueft" } }), roh = { dokumentTypen: typen, maDokumente: [dok("d1", "m2", "t1", "2026-12-23"), dok("d2", "m3", "t2", "2026-01-01"), dok("d3", "m1", "t3", "2026-01-01")] };
  const regeln = { mitarbeiter: MA, maPlanbar, funktionenVon, mitStandardFunktion, istMedizinisch };
  it("la porte de l'app, au jour de la Schicht ; un document que rien ne demande n'arrête personne ; un document médical ne se nomme pas", () => {
    const N = nachweisAus([plan()], roh, regeln);
    expect(N.filter((x) => x.ma === "m2").map((x) => [x.datum, x.dok])).toEqual([["2026-12-24", ["d1"]], ["2026-12-25", ["d1"]]]);
    expect(N.some((x) => x.ma === "m3")).toBe(false); expect(N.filter((x) => x.ma === "m1").every((x) => x.st === "ungueltig" && x.dok.length === 0)).toBe(true); expect(JSON.stringify(N)).not.toMatch(/Untersuchung|100 SI/);
  });
  it("refusée ou tombée : null, jamais « gilt »", async () => {
    const P = (x) => ({ sGet: async () => roh, frisch: () => true, fehler: () => false, regeln, ...x });
    expect(await nachweisLesen({ weeks: [plan()], ports: P({ frisch: () => false }) })).toBeNull(); expect(await nachweisLesen({ weeks: [plan()], ports: P({ sGet: async () => { throw new Error("42501"); } }) })).toBeNull(); expect(await nachweisLesen({ weeks: null, ports: P() })).toBeNull();
    expect((await nachweisLesen({ weeks: [plan()], mitarbeiter: MA, ports: P() })).length).toBeGreaterThan(0);
  });
  it("Wochenplan, Einsatzleitung et la personne : les mêmes deux Schichten arrêtées, les mêmes heures, chez la Verwaltung", async () => {
    const nachweise = nachweisAus([plan()], { ...roh, maDokumente: roh.maDokumente.slice(0, 2) }, regeln), w = wochenplan(o(basis(plan(), { nachweise }))), e = await einsatz(plan(), { nachweise });
    for (const M of [w, e]) expect([0, 1, 2, 3, 4].filter((d) => schicht(M, d).zustand === "blockiert")).toEqual([3, 4]);
    expect(schicht(w, 3)).toMatchObject({ grund: "Nachweis gilt nicht: Bruno Test.", verantwortlich: "Verwaltung", stufe: "besetzung" }); expect(schicht(e, 3)).toMatchObject({ grund: "Nachweis von Bruno Test gilt nicht", verantwortlich: "Verwaltung", stufe: "besetzung" }); expect(bed(schicht(e, 3), "person").zustand).toBe("blockiert");
    expect(mitarbeiter(o(basis(plan(), { nachweise }))).objekte.find((x) => x.id === "mitarbeiter:m2")).toMatchObject({ zustand: "blockiert", verantwortlich: "Verwaltung" });
  });
  it("pas lue : dite « nicht gelesen », la Schicht reste jugée sur le reste ; pas demandée : rien ne change", async () => {
    const w = wochenplan(o(basis(plan(), { nachweise: null }))), e = await einsatz(plan(), { nachweise: null });
    expect(schicht(w, 4).zustand).toBe("ok"); expect(bed(schicht(w, 4), "gilt")).toMatchObject({ zustand: "ohne", name: "Nachweise der Personen: nicht gelesen" }); expect(w.nichtGelesen).toContain("Nachweise der Mitarbeiter");
    expect(bed(schicht(e, 4), "person")).toMatchObject({ zustand: "ohne", name: "Person einsatzbereit: niemand abwesend, Nachweise der Personen nicht gelesen" }); expect(e.nichtGelesen).toContain("Nachweise der Mitarbeiter"); expect(bed(schicht(wochenplan(o(basis(plan()))), 4), "gilt")).toBeUndefined();
  });
});

describe("3 · « ohne Fahrt » : une règle, une Schicht", () => {
  it("la maison Fahrgemeinschaft et l'Einsatzleitung nomment les mêmes Schichten", async () => {
    const w = plan({ je: (pi, d) => (d === 4 && pi === 2 ? { auto: "X" } : {}) }), FG = (id, datum, wer, status = "Bestätigt") => ({ id, datum, baustelle: "Probeort", status, fahrer: { maId: wer[0] }, mitfahrer: wer.slice(1).map((maId) => ({ maId, status: "bestaetigt" })) });
    const fg = [FG("a", "2026-12-23", ["m1", "m2", "m3"]), FG("b", "2026-12-24", ["m1", "m2"]), FG("c", "2026-12-25", ["m1", "m2"])], autos = [{ ma: "m3", datum: "2026-12-25", baustelle: "Probeort" }];
    const e = await einsatz(w, { fahrgemeinschaften: fg, fahrten: [], autos }), sch = sieben((d) => (d < 5 ? MA.map((m) => ({ baustelle: "Probeort", baustelleName: "Probeort", datum: `2026-12-${21 + d}`, von: "07:00", bis: "15:00", kasten: 0, ma: m.id, abwesend: false })) : [])).flat();
    const h = fahrgemeinschaft({ gelesen: { fahrgemeinschaften: fg, vorschlaege: [], probleme: [], fahrten: [], fahrzeuge: [], scheine: [], autos, fzZuordnungen: [], schichten: sch, mitarbeiter: MA, baustellen: BS }, heute: HEUTE, rechte: ["fahrgemeinschaft"], profil: "chefin" });
    const haus = h.objekte.filter((x) => /^ohnefahrt:/.test(x.id)).map((x) => x.id.split(":")[1]), leitung = [2, 3, 4].filter((d) => /ohne eingetragene Fahrt|keine Fahrt/.test(bed(schicht(e, d), "fahrt").text)).map((d) => `2026-12-${21 + d}`);
    expect(haus).toEqual(["2026-12-24"]); expect(leitung).toEqual(haus); expect(bed(schicht(e, 3), "fahrt")).toMatchObject({ text: "1 von 3 ohne eingetragene Fahrt" }); expect(bed(schicht(e, 4), "fahrt")).toMatchObject({ zustand: "ok", text: "2 Personen mit eingetragener Fahrt, 1 Person mit Auto" });
  });
  it("Fahrt da, Baustelle prüfen : le même compte des deux côtés, ni réglé ni « ohne Fahrt »", async () => {
    const FG = (id, datum, baustelle, wer) => ({ id, datum, baustelle, status: "Bestätigt", fahrer: { maId: wer[0] }, mitfahrer: wer.slice(1).map((maId) => ({ maId, status: "bestaetigt" })) });
    const fg = [FG("a", "2026-12-23", "Probeort", ["m1", "m2", "m3"]), FG("b", "2026-12-24", "Anderer Ort", ["m1", "m2"]), FG("c", "2026-12-24", "Probeort", ["m3"]), FG("d", "2026-12-25", "", ["m1"]), FG("e", "2026-12-25", "Probeort", ["m2"])];
    const e = await einsatz(plan(), { fahrgemeinschaften: fg, fahrten: [], autos: [] }), sch = [2, 3, 4].flatMap((d) => MA.map((m) => ({ baustelle: "Probeort", baustelleName: "Probeort", datum: `2026-12-${21 + d}`, von: "07:00", bis: "15:00", kasten: 0, ma: m.id, abwesend: false })));
    const h = fahrgemeinschaft({ gelesen: { fahrgemeinschaften: fg, vorschlaege: [], probleme: [], fahrten: [], fahrzeuge: [], scheine: [], autos: [], fzZuordnungen: [], schichten: sch, mitarbeiter: MA, baustellen: BS }, heute: HEUTE, rechte: ["fahrgemeinschaft"], profil: "chefin" });
    const haus = (art) => h.objekte.filter((x) => x.id.startsWith(`${art}:`)).map((x) => [x.id.split(":")[1], x.name, x.stufe]);
    expect(haus("fahrtpruefen")).toEqual([["2026-12-24", "Probeort: 2 Personen, Fahrt da, Baustelle prüfen", "anpassen"], ["2026-12-25", "Probeort: 1 Person, Fahrt da, Baustelle prüfen", "anpassen"]]);
    expect(haus("ohnefahrt")).toEqual([["2026-12-25", "Probeort: 1 Person ohne eingetragene Fahrt", "bedarf"]]);
    expect([2, 3, 4].map((d) => { const b = bed(schicht(e, d), "fahrt"); return [b.zustand, b.text, b.ohne]; })).toEqual([["ok", "3 Personen mit eingetragener Fahrt", 0], ["offen", "2 Personen: Fahrt da, Baustelle prüfen", 0], ["offen", "1 von 3 ohne eingetragene Fahrt, 1 Person: Fahrt da, Baustelle prüfen", 1]]);
    const x = h.objekte.find((o) => o.id.startsWith("fahrtpruefen:2026-12-24")); expect(x).toMatchObject({ zustand: "offen", grund: "In der Fahrt steht „Anderer Ort“, im Wochenplan „Probeort“." }); expect(x.links).toContain("fahrgemeinschaft:b");
    expect(h.objekte.find((o) => o.id.startsWith("fahrtpruefen:2026-12-25")).grund).toBe("In der Fahrt steht keine Baustelle, im Wochenplan „Probeort“."); expect(h.objekte.find((o) => o.id.startsWith("ohnefahrt:2026-12-25")).fuenf.getan).toMatch(/^1 davon mit eingetragener Fahrt/);
  });
  it("une voiture pour deux Baustellen : les deux maisons la comptent partout, sans « prüfen »", async () => {
    const w = plan({ je: (pi, d) => (d === 3 && pi === 2 ? { maId: "", gemeldet: "" } : {}) }); w.blocks.push({ titles: sieben((d) => (d === 3 ? "Anderer Ort" : "")), soll: null, mat: [], days: sieben((d) => ({ uhrzeit: d === 3 ? "07:00-15:00" : "", status: "" })), pers: [{ perDay: sieben((d) => (d === 3 ? { maId: "m3", gemeldet: "Cora Test", funktion: "100 SI" } : {})) }] });
    const fahrten = [{ id: "h", datum: "2026-12-24", baustelle: "Probeort", zielOrt: "Probeort", fahrerId: "m1", mitfahrer: [{ maId: "m2" }, { maId: "m3" }] }], S = (baustelle, kasten, ma) => ({ baustelle, baustelleName: baustelle, datum: "2026-12-24", von: "07:00", bis: "15:00", kasten, ma, abwesend: false });
    const h = fahrgemeinschaft({ gelesen: { fahrgemeinschaften: [], vorschlaege: [], probleme: [], fahrten, fahrzeuge: [], scheine: [], autos: [], fzZuordnungen: [], schichten: [S("Probeort", 0, "m1"), S("Probeort", 0, "m2"), S("Anderer Ort", 1, "m3")], mitarbeiter: MA, baustellen: BS }, heute: HEUTE, rechte: ["fahrgemeinschaft"], profil: "chefin" });
    expect(h.objekte.filter((x) => /^(ohnefahrt|fahrtpruefen):/.test(x.id)).map((x) => x.id)).toEqual([]);
    const e = await einsatz(w, { fahrten, autos: [] }); expect(e.objekte.filter((x) => x.art === "schicht" && /-3$/.test(x.id)).map((x) => [x.id, bed(x, "fahrt").zustand, bed(x, "fahrt").text])).toEqual([["schicht:0-3", "ok", "2 Personen mit eingetragener Fahrt"], ["schicht:1-3", "ok", "1 Person mit eingetragener Fahrt"]]);
  });
  it("deux Kästen de la même Baustelle le même jour sont deux Schichten ; les Fahrten écrites à la main pas lues : « nicht gelesen »", async () => {
    const s = (kasten, von, ma) => ({ baustelle: "Probeort", baustelleName: "Probeort", datum: "2026-12-24", von, bis: "15:00", kasten, ma, abwesend: false });
    const h = fahrgemeinschaft({ gelesen: { fahrgemeinschaften: [], vorschlaege: [], probleme: [], fahrten: [], fahrzeuge: [], scheine: [], autos: [], fzZuordnungen: [], schichten: [s(0, "07:00", "m1"), s(1, "09:00", "m2")], mitarbeiter: MA, baustellen: BS }, heute: HEUTE, rechte: ["fahrgemeinschaft"], profil: "chefin" });
    expect(h.objekte.filter((x) => /^ohnefahrt:/.test(x.id)).map((x) => x.name)).toEqual(["Probeort, 07:00 Uhr: 1 Person ohne eingetragene Fahrt", "Probeort, 09:00 Uhr: 1 Person ohne eingetragene Fahrt"]);
    expect(bed(schicht(await einsatz(plan(), { fahrten: null }), 4), "fahrt")).toMatchObject({ zustand: "ohne", text: "nicht gelesen: von Hand eingetragene Fahrten" });
  });
  it("une Fahrt écrite à la main suit sa Fahrgemeinschaft ; une Baustelle absente de la liste ne disparaît pas", () => {
    const f = { datum: "2026-12-24", baustelle: "Probeort", fahrerId: "m1", mitfahrer: [{ maId: "m2" }] }, G = (status) => ({ id: "g", datum: "2026-12-24", baustelle: "Probeort", status, fahrer: { maId: "m1" }, mitfahrer: [{ maId: "m2" }] });
    expect(fahrtRegel({ fahrgemeinschaften: [G("Problem")], fahrten: [f] })("m2", "2026-12-24")).toBeNull(); expect(fahrtRegel({ fahrgemeinschaften: [G("Bestätigt")], fahrten: [f] })("m2", "2026-12-24")).toBe("fahrt"); expect(fahrtRegel({ fahrgemeinschaften: [], fahrten: [f] })("m2", "2026-12-24")).toBe("fahrt");
    const h = fahrgemeinschaft({ gelesen: { fahrgemeinschaften: [], vorschlaege: [], probleme: [], fahrten: [], fahrzeuge: [], scheine: [], autos: [], fzZuordnungen: [], schichten: [{ baustelle: null, baustelleName: "Neuer Ort", datum: "2026-12-24", von: "07:00", bis: "15:00", kasten: 5, ma: "m1", abwesend: false }], mitarbeiter: MA, baustellen: BS }, heute: HEUTE, rechte: ["fahrgemeinschaft"], profil: "chefin" });
    expect(h.objekte.find((x) => /^ohnefahrt:/.test(x.id)).name).toBe("Neuer Ort: 1 Person ohne eingetragene Fahrt");
  });
});

describe("4 · ce qui est caché est dit", () => {
  it("une chose ouverte sans geste permis dit à qui c'est, jamais « Nichts zu tun »", () => {
    const X = (zustand, geste, gesten = [], verantwortlich = "Einsatzleitung") => ({ id: "x", zustand, verantwortlich, gesten, fuenf: { geste } }), g = (x) => dranSagen({ objekte: [x] }).objekte[0].fuenf.geste;
    expect(g(X("blockiert", "Nichts zu tun."))).toBe("Dran ist: Einsatzleitung. Dein Profil hat hier keinen Handgriff."); expect(g(X("offen", "Hier ist gerade nichts zu tun.", [], null))).toBe("Dein Profil hat hier keinen Handgriff."); expect(g(X("offen", null))).toMatch(/^Dran ist/);
    expect(g(X("ok", "Nichts zu tun."))).toBe("Nichts zu tun."); expect(g(X("ohne", "Nichts zu tun."))).toBe("Nichts zu tun."); expect(g(X("offen", "Ersatz einteilen", [{ name: "Ersatz einteilen", ziel: "/x" }]))).toBe("Ersatz einteilen");
    const M = { objekte: [X("ok", "Keine")] }; expect(dranSagen(M)).toBe(M);
  });
  it("la raison d'un refus : écrite, absente ou cachée", () => {
    const grund = (x) => berichte(o(basis(plan(), { lnStaende: [{ montag: MO, bi: 0, d: 0, st: "abgelehnt", ...x }] }))).objekte.find((y) => y.id === `ln:${MO}:0-0`).grund;
    expect(grund({ motiv: "unleserlich" })).toBe("Abgelehnt: unleserlich"); expect(grund({})).toBe("Abgelehnt, ohne Begründung."); expect(grund({ motivZu: true })).toBe("Abgelehnt. Den Grund zeigt dein Profil nicht.");
  });
  it("Material : sans le Lager, les pièces vides et la phrase du haut le disent", () => {
    const M = material({ gelesen: { verwaltung: { psaArtikel: [], psaBestellungen: [] }, schichten: [], mitarbeiter: MA, baustellen: BS }, heute: HEUTE, rechte: ["psakleidung"], profil: "verwaltung" });
    expect(M.antwort).toBe("Lager: für dein Profil nicht sichtbar. Bei PSA und Kleidung ist nichts offen"); expect(M.achse.stufen.length).toBeGreaterThan(0); for (const s of M.achse.stufen) expect(s.leer).toMatch(/^Lager: für dein Profil nicht sichtbar\./);
  });
  it("QM : qui ne voit que ses propres Abweichungen le lit", () => {
    const g = { abweichungen: [], einweisungen: [], schulungen: [], unfaelle: [], auditmappen: [], mitarbeiter: MA, baustellen: BS, schichten: [], belege: { zeilen: [] } }, leer = (x) => qm(o({ ...g, ...x })).achse.stufen.find((s) => s.id === "festgestellt").leer;
    expect(leer({})).toMatch(/^Keine neue Abweichung/); expect(leer({ teilweise: ["abweichungen"] })).toBe("Abweichungen: Du siehst nur einen Teil. Hier kann mehr offen sein.");
  });
  it("chaque Meldung ouverte a quelqu'un « dran », le Baustellen-Hinweis aussi", () => {
    const m = (id, x) => ({ id, created_at: "2026-12-22T08:00:00Z", ...x }), M = signale(o({ meldungen: [m("a", { typ: "baustellen_hinweis", titel: "Baustellen-Hinweis" }), m("b", { typ: "etwas_neues", titel: "Etwas Neues" })], mitarbeiter: MA, baustellen: BS }));
    expect(M.objekte).toHaveLength(2); expect(M.objekte.find((x) => x.id === "signal:a").verantwortlich).toBe("Einsatzleitung"); expect(M.objekte.every((x) => !!x.verantwortlich)).toBe(true);
  });
});

describe("5 · Verwaltung : rouge seulement si l'app arrête la personne", () => {
  const typen = [{ id: "t1", name: "Führerschein", pflicht: true }, { id: "t2", name: "Ersthelfer", pflicht: false }], D = (id, ma, typId, ablaufAm) => ({ id, mitarbeiterId: ma, typId, ablaufAm, ausgestelltAm: "2024-01-10", status: "geprueft" });
  const sch = [2, 3].flatMap((d) => ["m1", "m2"].map((ma) => ({ baustelle: "Probeort", datum: `2026-12-${21 + d}`, von: "07:00", bis: "15:00", kasten: 0, ma }))), M = (gesperrt) => verwaltung(o({ verwaltung: { typen, dokumente: [D("d1", "m1", "t2", "2026-12-01"), D("d2", "m2", "t2", "2026-12-01")], ...(gesperrt ? { gesperrt } : {}) }, personen: [], schichten: sch, mitarbeiter: MA, baustellen: BS, belege: { zeilen: [] } }));
  it("exigé : rouge avec ses heures ; pas exigé : orange, sans heures en jeu", () => {
    const m = M([{ dok: "d2", ma: "m2", datum: "2026-12-24", kasten: 0 }]), [a, b] = ["d1", "d2"].map((id) => m.objekte.find((x) => x.id === `dokument:${id}`));
    expect(a).toMatchObject({ zustand: "offen", stunden: null }); expect(a.grund).toContain("für die Schichten dieser Woche kein Sperrgrund"); expect(a.bedingungen.find((x) => x.id === "woche").zustand).toBe("ok"); expect(b).toMatchObject({ zustand: "blockiert", stunden: 7.5 }); expect(b.grund).toContain("1 Schicht dieser Woche betroffen");
  });
  it("la porte de l'app pas lue : rien n'est dit bloqué, et la raison dit « nicht gelesen » (ordre du Chef, 23.12.)", () => { const l = M(null).objekte.filter((x) => /^dokument:/.test(x.id)); expect(l.filter((x) => x.zustand === "blockiert")).toHaveLength(0); expect(l.every((x) => x.grund.includes("nicht gelesen"))).toBe(true); });
});
