// C2-PS-INNEN-W3 — les lectures des intérieurs 1222 : lecteurs INJECTÉS (la vraie base n'est jamais touchée), données inventées, puis le modèle.
import { describe, it, expect, vi } from "vitest";
import { innenW3Quellen1222, W3_QUELLEN, W3_ANSICHTEN, W3_LESER, INNEN_MODELL_1222_SCHALTER } from "../innenW3Lesen1222.js";
import { innenLesen } from "../innen.js";
import { innenW3Modell1222, W3_MODELLE } from "../innenW3Modell1222.js";
import { ansichtenVon, SCHREIB_BEREICHE } from "../../../../lib/roles.js";
import { W3_BEREICHE } from "../innenW3Lesen1222.js";
import { zeile as zeileW } from "./_wirtschaftSzene1222.js";
import { wirtschaftBild } from "../wirtschaftModell1222.js";
import { vertrag, von, bed, gesten } from "../../lesen/innen/modell1222/domaenen/__tests__/_w3Pruefen.js";
import { modell as antraege } from "../../lesen/innen/modell1222/domaenen/antraege.js";
import { modell as finanzen } from "../../lesen/innen/modell1222/domaenen/finanzen.js";
import { modell as qm } from "../../lesen/innen/modell1222/domaenen/qm.js";
import { modell as kommunikation } from "../../lesen/innen/modell1222/domaenen/kommunikation.js";
import { modell as statistiker } from "../../lesen/innen/modell1222/domaenen/statistiker.js";
import { modell as projektmanager } from "../../lesen/innen/modell1222/domaenen/projektmanager.js";
import { modell as administrator } from "../../lesen/innen/modell1222/domaenen/administrator.js";
import { modell as verwaltung } from "../../lesen/innen/modell1222/domaenen/verwaltung.js";
import { modell as chefin } from "../../lesen/innen/modell1222/domaenen/chefin.js";

const AN = (k) => k === INNEN_MODELL_1222_SCHALTER;
const zelle = (maId, name) => ({ maId, gemeldet: name, funktion: "Helfer" });
const tagLeer = () => ({});
const week = { tag: "21.12-27.12.26", monday: "2026-12-21T00:00:00.000Z", blocks: [{
  titles: Array(7).fill("Probebaustelle Nord"),
  days: [{ uhrzeit: "07:00-15:00", z: { einweisung: { pflicht: true, status: "zu_tun" } } }, { uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00", z: { einweisung: { pflicht: true, status: "geplant" } } }, { uhrzeit: "07:00-15:00", status: "Storniert", z: { einweisung: { pflicht: false } } }, tagLeer(), tagLeer(), tagLeer()],
  pers: [{ name: "Anna Muster", perDay: [zelle("m1", "Anna Muster"), zelle("m1", "Anna Muster"), zelle("m1", "Anna Muster"), zelle("m1", "Anna Muster"), null, null, null] }],
}] };
const SD = { mitarbeiter: [{ id: "m1", name: "Anna Muster", funktionen: ["Helfer"], eintritt: "2020-01-01" }, { id: "m2", name: "Bernd Beispiel", funktionen: ["Helfer"], austritt: "2026-12-23" }] };
const quellen = { karte: {}, weeks: [week], mitarbeiter: [{ id: "m1", name: "Anna Muster" }, { id: "m2", name: "Bernd Beispiel" }], baustellen: [{ id: "b1", name: "Probebaustelle Nord" }] };
const KEYS = {
  "app:stammdaten": SD,
  "state:sonstige_antraege": { antraege: [{ id: "a1", typ: "tausch", status: "pruefung", mitarbeiterId: "m1", name: "Anna Muster", zielMitarbeiterId: "m2", zielName: "Bernd Beispiel", kollegeAntwort: "ja", grund: "GEHEIM", createdAt: "2026-12-20T08:00:00Z", schichtRef: { weekTag: week.tag, block: 0, tag: 2, pi: 0 } }, { id: "v", typ: "vorschuss", status: "beantragt", betrag: 5 }] },
  "state:antraege": [{ id: "w1", typ: "krank", grund: "GEHEIM", name: "Anna Muster", status: "eingereicht", von: "2026-12-23", bis: "2026-12-23", erstellt: "2026-12-21T07:00:00Z" }],
  "state:statistik_befunde": { befunde: [{ id: "f1", baustelle: "Probebaustelle Nord", titel: "Fahrten prüfen", besitzerName: "Anna Muster", frist: "2026-12-30", nachweis: "Beleg", status: "offen" }] },
};
const zeile = (baustelle, mehr) => ({ baustelle, kosten: 100, erloes: 50, gewinn: -50, erloesFehlt: false, pauschalUmlage: 0, lohn: 77, ...mehr });
const P = { id: "p1", titel: "Projekt Probe", kunde: "Musterkunde", baustellen: ["Probebaustelle Nord"], budget: { gesamt: 1000 }, zeitraum: { von: "2026-01-01", bis: "2027-01-31" } };
const bildW = (kosten, projekte) => wirtschaftBild({ projekte, nachtraege: [{ id: "n1", projektId: "p1", betrag: 40, status: "eingereicht" }], kataloge: {}, weeks: [], heute: "2026-12-22", registerGelesen: kosten, forderungen: [],
  lvDaten: { reg: [], zuordnung: {}, nachtraege: [] }, jahre: kosten ? [{ jahr: "2026", zeilen: [zeileW("Probebaustelle Nord", 100, 50)] }] : null });
const leser = (mehr = {}) => ({
  schluessel: vi.fn(async (k, leer) => KEYS[k] ?? leer),
  statistik: vi.fn(async () => ({ rent: { zeilen: [zeile("Probebaustelle Nord"), zeile("Probebaustelle Süd", { lohnkostenFehlen: true }), zeile("Dritte", { gewinn: 10 }), zeile("—")] }, rechnungen: [], kostenListe: [{ id: "k1", bezeichnung: "Werkzeug", betrag: 9, datum: "2026-12-01", status: "vorschlag", vorschlag: { baustelle: "Probebaustelle Nord" } }, { id: "k2", bezeichnung: "Lohnkosten Büro", status: "vorschlag" }, { id: "k3", bezeichnung: "Miete", status: "bestaetigt" }] })),
  projekte: vi.fn(async () => ({ projekte: [P], nachtraege: [{ id: "n1", projektId: "p1", betreff: "Mehrstunden", betrag: 40, status: "eingereicht", ts: "2026-12-10T08:00:00Z" }], kataloge: {}, weeks: [] })),
  wirtschaft: vi.fn(async ({ kosten }) => bildW(kosten, [P])),
  abweichungen: vi.fn(async () => [{ id: "NK-1", titel: "Absperrung fehlt", ziel: { art: "baustelle", id: "Probebaustelle Nord" }, erfasstAm: "2026-12-19T08:00:00Z", massnahmen: [] }, { id: "NK-2", titel: "GEHEIM Anna", ziel: { art: "person", id: "m1" }, erfasstAm: "2026-12-19T08:00:00Z", massnahmen: [] }]),
  verwaltung: vi.fn(async () => ({ typen: [{ id: "t1", name: "Führerschein", pflicht: true }], dokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t1", ablaufAm: "2026-12-20", status: "geprueft" }], schulungen: [] })),
  qm: async () => ({ unfaelle: async () => [], auditmappen: async () => [] }),
  rechnreg: vi.fn(async () => ({ stand: "", rows: [] })),
  tauschDaten: async (a) => { const T = await import("../../../antraege/tauschPruefung1213.js"); return { schicht: T.tauschSchichtLesen(week, a.schichtRef, a), stammdaten: SD, maFunktionen: null, qualis: [] }; },
  post: async () => ({ ich: { id: "u1", email: "ich@example.test" }, roh: [{ id: "x1", from: "bernd.beispiel@example.test", fromName: "Bernd Beispiel", to: ["ich@example.test"], art: "frage", antworten: ["Ja", "Nein"], text: "GEHEIM", ts: "2026-12-22T07:00:00Z", readBy: [] }, { id: "x2", from: "a@example.test", to: ["b@example.test"], text: "GEHEIM fremd", ts: "2026-12-22T07:00:00Z" }] }),
  abteilungPost: vi.fn(async () => [{ konvId: "k1", wer: "Anna Muster", maId: "m1", abteilung: "Fuhrpark", ungelesen: 2, letzteTs: "2026-12-21T08:00:00Z", letzterText: "GEHEIM" }, { konvId: "k2", wer: "Anna Muster", ungelesen: 0 }, { konvId: "k3", wer: "Anna Muster", ungelesen: 1, archiviert: true }]),
  konten: async () => [{ id: "u1", role: "mitarbeiter", aktiv: true, email: "geheim@example.test", mitarbeiter_id: null, confirmed: true }],
  meldungen: vi.fn(async () => [{ id: "s1", typ: "fz_panne", an: "dispo:fuhrpark", created_at: "2026-12-21T08:00:00Z" }]), ...mehr,
});
const lies = (d, profil = "chefin", L = leser()) => innenW3Quellen1222(d, quellen, { rechte: ansichtenVon(profil), profil, heute: "2026-12-22", kw: "2026-W52", an: AN, leser: L, jetzt: Date.parse("2026-12-22T10:00:00Z") })
  .then((gelesen) => ({ gelesen, heute: "2026-12-22", kw: "2026-W52", rechte: ansichtenVon(profil), profil }));

describe("les messages des Mitarbeiter au bureau, comptés comme l'écran Team", () => {
  const M = (id, mehr = {}) => ({ id, from: "ma", maId: "m1", name: "Anna Muster", topic: "material", text: "GEHEIM", ts: "2026-12-21T08:00:00Z", rd: false, ...mehr });
  const msgs = [M("1"), M("2", { rd: true }), M("3", { from: "dispo" }), M("4", { ts: "2026-10-01T08:00:00Z" }), M("5", { topic: "lohn" }), M("6", { topic: undefined })];
  const L = (v = msgs) => leser({ schluessel: vi.fn(async (k, leer) => (k === "state:msgs" ? v : KEYS[k] ?? leer)) });
  it("non lus, des sujets du profil, depuis le jour de référence ; jamais le texte", async () => {
    const g = (await lies("kommunikation", "chefin", L())).gelesen;
    expect(g.teamPost.map((m) => m.id)).toEqual(["1", "5", "6"]); expect(g.abteilungPost).toEqual([{ id: "k1", maId: "m1", name: "Anna Muster", abteilung: "Fuhrpark", anzahl: 2, ts: "2026-12-21T08:00:00Z" }]);
    expect(JSON.stringify([g.teamPost, g.abteilungPost])).not.toContain("GEHEIM");
    expect((await lies("kommunikation", "einsatzleiter", L())).gelesen.teamPost.map((m) => m.id)).toEqual(["6"]);   // ni le fil de paie, ni le Material
  });
  it("lecture tombée : « nicht gelesen », jamais 0 ; la lecture des Abteilungen part sans profil, elle ne peut donc rien réparer", async () => {
    const e = await lies("kommunikation", "chefin", L(null)); expect(e.gelesen.teamPost).toBeUndefined(); expect(kommunikation(e).nichtGelesen).toContain("Nachrichten der Mitarbeiter");
    const { readFileSync } = await import("node:fs"), t = readFileSync(new URL("../innenW3Lesen1222.js", import.meta.url), "utf8");
    expect(t).toMatch(/abteilungPosteingang\(\{ abteilungIds: ids, michId/); expect(t).not.toMatch(/abteilungPosteingang\(\{[^}]*drole/);
  });
});

describe("l'accroche dans l'hôte (innenLesen)", () => {
  const innen = (ref, anFn) => innenLesen(ref, { profil: "chefin", heute: "2026-12-22", kw: "2026-W52", quellen, an: anFn, jeLaden: async (d, q) => q });
  const BASIS = (k) => k === "planspiel:innen_antraege_1218" || k === "planspiel:innen_profile_1218";
  it("AUS : aucun champ de plus, la sortie d'hier", async () => {
    const r = await innen({ domaene: "antraege" }, BASIS);
    expect(r.art).toBe("innen"); expect("modell1222" in r.modell).toBe(false);
  });
  it("AN : la sortie d'hier reste, plus `modell1222` ; lieu d'une autre fenêtre ou refus : rien", async () => {
    const aus = await innen({ domaene: "antraege" }, BASIS), r = await innen({ domaene: "antraege" }, (k) => BASIS(k) || AN(k)), { modell1222, ...hier } = r.modell;
    expect(hier).toEqual(aus.modell);
    const { kw, ort, ...ohneOrt } = modell1222;   // le socle (host/innenModell1222.js) y ajoute la semaine et le lieu dans la ville
    vertrag(ohneOrt); expect(kw).toMatch(/^\d{4}-W\d\d$/); expect(ort).toMatchObject({ schluessel: "antraege" });
    expect(modell1222.inhalte.length).toBeGreaterThan(0);
    const alt = { objekte: [] }, L = leser(), o = { rechte: ansichtenVon("chefin"), profil: "chefin", heute: "2026-12-22", kw: "2026-W52", an: AN, leser: L };
    expect(await innenW3Modell1222({ domaene: "fuhrpark" }, alt, quellen, o)).toBe(alt);
    const v = { verweigert: true }; expect(await innenW3Modell1222({ domaene: "qm" }, v, quellen, o)).toBe(v);
    for (const ort of Object.keys(W3_MODELLE)) { const [domaene, ziel] = ort.split("/"); vertrag((await innenW3Modell1222({ domaene, ziel }, alt, quellen, o)).modell1222); }
  });
});

describe("les lectures W3", () => {
  it("clé AUS, ou lieu d'une autre fenêtre : le même objet, aucune lecture", async () => {
    const L = leser();
    for (const d of Object.keys(W3_QUELLEN)) expect(await innenW3Quellen1222(d, quellen, { rechte: ansichtenVon("chefin"), profil: "chefin", heute: "2026-12-22", an: () => false, leser: L })).toBe(quellen);
    expect(await innenW3Quellen1222("fuhrpark", quellen, { an: AN, leser: L })).toBe(quellen);
    for (const f of Object.values(L)) if (f.mock) expect(f).not.toHaveBeenCalled();
  });
  it("chaque source a ses écrans ; chaque droit d'écrire existe dans la matrice de l'app", () => {
    for (const n of new Set(Object.values(W3_QUELLEN).flat())) expect(Object.keys(W3_ANSICHTEN)).toContain(n);
    for (const b of W3_BEREICHE) expect(Object.keys(SCHREIB_BEREICHE)).toContain(b);
  });
  it("Anträge : le Tausch vérifié par la règle de l'écran, l'absence sans motif, la paie absente", async () => {
    const m = vertrag(antraege(await lies("antraege"))), o = von(m, "antrag:a1");
    expect(bed(o)).toEqual({ zusage: "ok", funktion: "ok", nachweis: "ok", einweisung: "offen" });
    expect(o).toMatchObject({ frist: "23.12.2026", stunden: 8, links: ["mitarbeiter:m1", "mitarbeiter:m2", "baustelle:b1"] });
    expect(von(m, "abwesenheit:w1")).toMatchObject({ frist: "23.12.2026", stunden: 8 });
    expect(m.nichtGelesen).toEqual([]);
    expect(JSON.stringify(m)).not.toMatch(/GEHEIM|krank|vorschuss/i);
  });
  it("QM : les Einweisungen dues viennent du Wochenplan ; une personne visée n'est pas nommée", async () => {
    const m = vertrag(qm(await lies("qm")));
    expect(m.objekte.filter((o) => o.art === "schicht").map((o) => [o.zustand, o.frist, o.stunden])).toEqual([["blockiert", "21.12.2026", 8], ["offen", "23.12.2026", 8]]);
    expect(von(m, "abweichung:NK-1").links).toEqual(["baustelle:b1"]);
    expect(von(m, "abweichung:NK-2").name).toBe("Abweichung");
    expect(JSON.stringify(m)).not.toContain("GEHEIM");
    expect(m.nichtGelesen).toEqual([]);
  });
  it("Finanzen : le verdict de l'écran ; des coûts incomplets ne donnent jamais « bestätigt »", async () => {
    const e = await lies("finanzen"), m = vertrag(finanzen(e));
    expect(e.gelesen.ergebnisse.map((x) => x.urteil)).toEqual(["defizit", "defizit_vermutet", "kein_defizit"]);
    expect(m.objekte.filter((o) => o.art === "baustelle").map((o) => o.name)).toEqual(["Probebaustelle Nord", "Probebaustelle Süd"]);
    // M.7 : le projet, son contrat, l'année de sa Baustelle, le Nachtrag en route
    expect(e.gelesen.wirtschaft).toMatchObject([{ id: "p1", kosten: 100, erloes: 50, gewinn: -50, urteil: "defizit", geteilt: false, nachtragOffen: { anzahl: 1, betrag: 40 }, vertrag: { gesamt: 1000 } }]);
    expect(von(m, "projekt:p1")).toMatchObject({ stufe: "defizit", verantwortlich: "Geschäftsführung", links: ["baustelle:b1"] });
    expect(JSON.stringify(e.gelesen)).not.toMatch(/"lohn"/);
  });
  it("M.7 : une Baustelle partagée n'est attribuée à aucun projet ; sans l'écran des coûts, l'année n'est pas lue", async () => {
    const zwei = leser({ wirtschaft: async () => bildW(true, [P, { ...P, id: "p2" }]) });
    expect((await lies("finanzen", "chefin", zwei)).gelesen.wirtschaft.map((x) => [x.geteilt, x.kosten, x.urteil])).toEqual([[true, null, "unbekannt"], [true, null, "unbekannt"]]);
    const L = leser(), o = { rechte: ["finanzen", "projekte"], profil: "teamleiter", heute: "2026-12-22", kw: "2026-W52", an: AN, leser: L }, g = await innenW3Quellen1222("finanzen", quellen, o);
    expect(L.statistik).not.toHaveBeenCalled(); expect(L.wirtschaft).toHaveBeenCalledWith({ heute: "2026-12-22", kosten: false }); expect(g.wirtschaft[0]).toMatchObject({ gebucht: null, kosten: null, urteil: "unbekannt" });
  });
  it("Statistik, Projektleitung, Verwaltung, Kommunikation, Administration, Geschäftsführung", async () => {
    expect(vertrag(statistiker(await lies("statistiker", "statistiker"))).objekte.map((o) => o.id)).toEqual(["kosten:k1", "ergebnis:b1", "ergebnis:Probebaustelle Süd", "befund:f1", "ergebnis:Dritte"]);
    const p = vertrag(projektmanager(await lies("projektmanager", "projektmanager")));
    expect(p.objekte.map((o) => o.id).sort()).toEqual(["nachtrag:n1", "projekt:p1"]);
    expect(gesten(von(p, "nachtrag:n1"))).toEqual([]);   // la Projektleitung ne décide pas son propre Nachtrag
    const v = vertrag(verwaltung(await lies("verwaltung", "verwaltung")));
    expect(von(v, "dokument:d1")).toMatchObject({ zustand: "blockiert", stunden: 16 });
    expect(von(v, "austritt:m2").zustand).toBe("ok");
    const k = vertrag(kommunikation(await lies("kommunikation")));
    expect(k.objekte.map((o) => [o.name, o.stufe])).toEqual([["2 Nachrichten von Anna Muster", "ungelesen"], ["Frage von Bernd Beispiel", "frage"]]);
    expect(JSON.stringify(k)).not.toMatch(/GEHEIM|@/);
    const a = vertrag(administrator(await lies("master", "master")));
    expect(a.objekte.map((o) => o.stufe)).toEqual(["signal", "ohne_zugang", "ohne_zugang", "ohne_akte"]);
    expect(JSON.stringify(a)).not.toMatch(/@|geheim/);
    const L = leser(), c = vertrag(chefin(await lies("chefin", "chefin", L)));
    expect(c.objekte.map((o) => o.stufe)).toEqual(expect.arrayContaining(["entscheidung", "geld", "qualitaet", "signal"]));
    expect(L.statistik.mock.calls.map(([x]) => x.art).sort()).toEqual(["monat"]); expect(L.verwaltung).toHaveBeenCalledTimes(1); expect(L.projekte).toHaveBeenCalledTimes(1);
  });
  it("sans l'écran : rien n'est lu ; lecture tombée : « nicht gelesen », jamais 0", async () => {
    const L = leser(), m = finanzen(await lies("finanzen", "material", L));
    expect(L.statistik).not.toHaveBeenCalled(); expect(L.rechnreg).toHaveBeenCalledTimes(1);   // le Rechnungsausgang : les écrans d'aujourd'hui (finanzen.js, ANSICHTEN)
    expect(m.nichtGelesen).toEqual(["Projekte mit Vertrag und Ergebnis", "Kosten und Ergebnis der Baustellen"]);
    const tot = () => Promise.reject(new Error("weg")), kaputt = Object.fromEntries(Object.keys(leser()).map((k) => [k, tot]));
    const n = chefin(await lies("chefin", "chefin", kaputt));
    expect(n.nichtGelesen).toContain("Anträge"); expect(n.nichtGelesen).toContain("Signale"); expect(n.objekte.every((o) => o.id.startsWith("einweisung:"))).toBe(true);
  });
  it("les vraies lectures se chargent (magasin local vide du banc) et rendent leur forme", async () => {
    const s = await W3_LESER.statistik({ art: "monat", von: "2026-12-01", bis: "2026-12-31" });
    expect(Array.isArray(s.rent.zeilen)).toBe(true); expect(Array.isArray(s.kostenListe)).toBe(true);
    const p = await W3_LESER.projekte({ art: "monat", von: "2026-12-01", bis: "2026-12-31" });
    expect(Array.isArray(p.projekte)).toBe(true); expect(Array.isArray(p.nachtraege)).toBe(true);
    expect(await W3_LESER.schluessel("state:antraege", [])).toEqual([]);
  });
});
