// ------------------------------------------------------------
//  n°1065f · FUHRPARK LOT 2 — trois clés neuves, AUS par défaut.
//  Personnes, maisons et véhicules INVENTÉS ; aucun montant réel.
//   ① fuhrpark:akte_journal_1124      — onglet Journal (profil qui lit déjà le Verlauf)
//   ② fuhrpark:akte_unterkunft_1124   — Unterkunft du détenteur (profil qui a déjà la vue Unterkunft)
//   ③ fuhrpark:glocke_ohne_uebergabe_1124 — cloche quotidienne au seul dispo:fuhrpark
//   ④ fuhrpark:akte_wochenplan_1124   — correctif lot 1 : le Wochenplan arrive dans l'Akte
// ------------------------------------------------------------
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { unterkunftRepository, UNTERKUNFT_QK } from "../../unterkunft/repository.js";
import * as verlauf from "../../../lib/verlauf.js";
import { fahrzeugAkteSetzen } from "../fahrzeugAkte.js";
import {
  lot2Setzen, AKTE_JOURNAL_SCHALTER, AKTE_UNTERKUNFT_SCHALTER, OHNE_UEBERGABE_SCHALTER, AKTE_WOCHENPLAN_SCHALTER, planEinsaetze, akteMitarbeiter,
  akteJournalSichtbar, akteUnterkunftSichtbar, journalFuerFahrzeug, journalWert, ohneBetrag,
  aktuellerHalter, halterUnterkunft, ohneUebergabeGlocken, ohneUebergabePlan, ohneUebergabeSender,
} from "../akteLot2.js";
import { ohneUebergabeSenden } from "../ohneUebergabeGlocke.js";
import { FahrzeugAkteSheet, AkteJournal, AkteUnterkunftKachel } from "../components/FahrzeugAkte.jsx";

const H = 3600000;
const T0 = Date.parse("2026-11-02T07:00:00Z");
const at = (h) => new Date(T0 + h * H).toISOString();
const P = (id, art, maId, maName, h, km, extra = {}) => ({ id, fahrzeugId: "fz-1", kennzeichen: "XX-TS 700", art, maId, maName, km, tank: "voll", ts: at(h), ...extra });
const FZ = { id: "fz-1", kennzeichen: "XX-TS 700", name: "Testwagen", typ: "auto", status: "verfuegbar", mitarbeiterId: "ma-a", tuevBis: "2027-10-01" };
const fpDaten = (extra = {}) => ({ geladen: true, fahrzeuge: [FZ], zuordnungen: [], ereignisse: [], dokumente: [],
  protokolle: [P("s1", "uebernahme", "ma-a", "Anna Test", 0, 1000)], ...extra });
const maName = (id) => ({ "ma-a": "Anna Test", "ma-b": "Bert Test" }[id] || null);

const JOURNAL = Object.assign([
  { id: "e1", ts: at(5), domaene: "fuhrpark", aktion: "fahrzeug_uebernommen", akteur: "Fuhrpark-Manager", ref: "p-9", vorher: null, nachher: "ma-a", details: { fahrzeugId: "fz-1" } },
  { id: "e2", ts: at(4), domaene: "fuhrpark", aktion: "fahrzeug_ereignis_angelegt", akteur: "Fuhrpark-Manager", ref: "ev-1", vorher: null, nachher: "panne · 1.234,50 €", details: { fahrzeugId: "fz-1" } },
  { id: "e3", ts: at(3), domaene: "fuhrpark", aktion: "zuordnung_nach_protokoll_offen", akteur: null, ref: "fz-1", vorher: "Bert Test", nachher: "Anna Test", details: { protokollId: "p-1" } },
  { id: "e4", ts: at(2), domaene: "fuhrpark", aktion: "fahrzeug_uebernommen", akteur: "Fuhrpark-Manager", ref: "p-8", details: { fahrzeugId: "fz-ANDERS" } },
], { unvollstaendig: false });
const HAEUSER = [{ id: "uk-1", name: "Haus Test-Nord", adresse: "Teststraße 1", kostenMonat: 999, miete: 888,
  belegungen: [{ id: "b-1", maId: "ma-a", name: "Anna Test", von: "2026-11-01", bis: "2026-11-30" }] }];

function client({ journal = null, uk = null } = {}) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  qc.setQueryData(["kraftstoff", "leitstand"], { anfragen: [], bewegungen: [], konten: {}, chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [] });
  if (journal) qc.setQueryData(["eventlog", "fuhrpark"], journal);
  if (uk) qc.setQueryData(UNTERKUNFT_QK, uk);
  return qc;
}
const mit = (qc, el) => renderToStaticMarkup(createElement(QueryClientProvider, { client: qc }, el));
const sheet = (drole, qc = client({ journal: JOURNAL, uk: HAEUSER })) =>
  mit(qc, createElement(FahrzeugAkteSheet, { fahrzeug: FZ, fp: fpDaten(), data: {}, maName, toast: () => {}, onClose: () => {}, drole }));

let liesJournal, liesUk;
beforeEach(() => {
  fahrzeugAkteSetzen(true);
  liesJournal = vi.spyOn(verlauf, "verlaufListe");
  liesUk = vi.spyOn(unterkunftRepository, "liste");
});
afterEach(() => {
  fahrzeugAkteSetzen(null);
  for (const k of [AKTE_JOURNAL_SCHALTER, AKTE_UNTERKUNFT_SCHALTER, OHNE_UEBERGABE_SCHALTER, AKTE_WOCHENPLAN_SCHALTER]) lot2Setzen(k, null);
  vi.restoreAllMocks();
});

describe("AUS (clés absentes) : l'Akte d'aujourd'hui, au mot près", () => {
  it("les trois clés lisent AUS sans carte", () => {
    expect(akteJournalSichtbar("chefin")).toBe(false);
    expect(akteUnterkunftSichtbar("chefin")).toBe(false);
    expect(ohneUebergabePlan({ fp: fpDaten(), data: { weeks: [{ monday: "2026-11-02", blocks: [] }] }, tag: "2026-11-02", darf: () => true })).toBeNull();
  });
  it("même markup pour un profil qui a tous les droits, sans profil, et clés AN sans droit ; aucune lecture", () => {
    const basis = sheet("");
    const chefinAus = sheet("chefin");
    expect(chefinAus).toBe(basis);
    expect(basis).not.toMatch(/fp\.akte-reiter|fp\.akte-journal|fp\.akte-unterkunft|Unterkunft des Fahrers/);
    expect(basis).toMatch(/data-anker="fp\.akte"/);
    lot2Setzen(AKTE_JOURNAL_SCHALTER, true); lot2Setzen(AKTE_UNTERKUNFT_SCHALTER, true);
    for (const ohneRecht of ["fuhrpark", "kraftstoff", "mitarbeiter", ""]) expect(sheet(ohneRecht), ohneRecht).toBe(basis);
    expect(liesJournal).not.toHaveBeenCalled();
    expect(liesUk).not.toHaveBeenCalled();
  });
});

describe("① fuhrpark:akte_journal_1124", () => {
  beforeEach(() => lot2Setzen(AKTE_JOURNAL_SCHALTER, true));
  it("l'onglet n'existe que pour un profil qui a la vue Verlauf", () => {
    expect(akteJournalSichtbar("chefin")).toBe(true);
    expect(akteJournalSichtbar("master")).toBe(true);
    expect(akteJournalSichtbar("fuhrpark")).toBe(false);
    expect(akteJournalSichtbar("einsatzleiter")).toBe(false);
    expect(akteJournalSichtbar("")).toBe(false);
    const html = sheet("chefin");
    expect(html).toMatch(/data-anker="fp\.akte-reiter"/);
    expect(html).toMatch(/fp\.akte-reiter-journal[^>]*>Journal</);
    expect(html, "l'Akte reste l'onglet ouvert").toMatch(/data-anker="fp\.akte-chronik"/);
  });
  it("filtre sur details.fahrzeugId (et ref = véhicule), sans montant, l'id du MA devient son nom", () => {
    expect(journalFuerFahrzeug(JOURNAL, "fz-1").map((e) => e.id)).toEqual(["e1", "e2", "e3"]);
    expect(journalFuerFahrzeug(JOURNAL, "")).toEqual([]);
    expect(journalFuerFahrzeug([{ domaene: "lohn", details: { fahrzeugId: "fz-1" } }], "fz-1")).toEqual([]);
    expect(ohneBetrag("panne · 1.234,50 €")).toBe("panne · •••");
    expect(journalWert("ma-a", maName)).toBe("Anna Test");
    const html = mit(client({ journal: JOURNAL }), createElement(AkteJournal, { f: FZ, maName }));
    expect(html).toMatch(/Journal \(3\)/);
    expect(html).toMatch(/data-anker="fp\.akte-journal"/);
    expect(html).toMatch(/— → Anna Test/);
    expect(html).not.toMatch(/€|1\.234/);
    expect(html).not.toMatch(/fz-ANDERS|p-8/);
  });
  it("revue M3 r9i9 : aucune entrée de Lohnabzug ni du domaine lohn, quel que soit le profil", () => {
    const mitLohn = Object.assign([
      ...JOURNAL,
      { id: "l1", ts: at(6), domaene: "fuhrpark", aktion: "fuhrpark_lohnabzug_vorgeschlagen", akteur: "Fuhrpark-Manager", ref: "fz-1", nachher: "vorgeschlagen", details: { fahrzeugId: "fz-1", mitarbeiter: "Anna Test", grund: "Schaden" } },
      { id: "l2", ts: at(6), domaene: "fuhrpark", aktion: "fuhrpark_lohnabzug_zurueckgezogen", ref: "ev-1", details: { fahrzeugId: "fz-1" } },
      { id: "l3", ts: at(6), domaene: "lohn", aktion: "fuhrpark_lohnabzug_bestaetigt", ref: "fz-1", details: { fahrzeugId: "fz-1" } },
      { id: "l4", ts: at(6), domaene: "lohn", aktion: "irgendwas_anderes", ref: "fz-1", details: { fahrzeugId: "fz-1" } },
      { id: "l5", ts: at(6), domaene: null, aktion: "lohnabzug_bestaetigt", details: { fahrzeugId: "fz-1" } },
      { id: "l6", ts: at(6), domaene: "fuhrpark", aktion: "eintrag_richtiggestellt", ref: "l1", details: { fahrzeugId: "fz-1", korrigierteAktion: "fuhrpark_lohnabzug_vorgeschlagen" } },
    ], { unvollstaendig: false });
    expect(journalFuerFahrzeug(mitLohn, "fz-1").map((e) => e.id)).toEqual(["e1", "e2", "e3"]);
    for (const drole of ["chefin", "master", "qm"]) {
      lot2Setzen(AKTE_JOURNAL_SCHALTER, true);
      const html = mit(client({ journal: mitLohn }), createElement(AkteJournal, { f: FZ, maName })).replace(/<!-- -->/g, "");
      expect(html, drole).toMatch(/Journal \(3\)/);
      expect(html).not.toMatch(/lohnabzug|Lohnabzug|Schaden|vorgeschlagen|zurueckgezogen/i);
    }
  });
  it("une lecture incomplète se dit", () => {
    const html = mit(client({ journal: Object.assign([], { unvollstaendig: true }) }), createElement(AkteJournal, { f: FZ, maName }));
    expect(html).toMatch(/Journal unvollständig/);
  });
});

describe("② fuhrpark:akte_unterkunft_1124", () => {
  beforeEach(() => lot2Setzen(AKTE_UNTERKUNFT_SCHALTER, true));
  it("la tuile n'existe que pour un profil qui a la vue Unterkunft", () => {
    expect(akteUnterkunftSichtbar("einsatzleiter")).toBe(true);
    expect(akteUnterkunftSichtbar("fuhrpark")).toBe(false);
    expect(akteUnterkunftSichtbar("kraftstoff")).toBe(false);
    expect(sheet("fuhrpark")).not.toMatch(/fp\.akte-unterkunft/);
  });
  it("la maison du détenteur au jour, ni loyer ni montant", () => {
    const html = sheet("einsatzleiter").replace(/<!-- -->/g, "");
    const kachel = /data-anker="fp\.akte-unterkunft"[\s\S]*?<\/div>/.exec(html)[0];
    expect(kachel).toMatch(/Unterkunft des Fahrers/);
    // le jour est celui du banc : la belegung couvre novembre 2026
    const k2 = renderToStaticMarkup(createElement(QueryClientProvider, { client: client({ uk: HAEUSER }) },
      createElement(AkteUnterkunftKachel, { f: FZ, fp: fpDaten(), maName, heute: "2026-11-10" }))).replace(/<!-- -->/g, "");
    expect(k2).toMatch(/<b>Haus Test-Nord<\/b>/);
    expect(k2).toMatch(/Anna Test · 01\.11\.2026 → 30\.11\.2026/);
    expect(k2).not.toMatch(/999|888|€|Teststraße/);
  });
  it("sans lecture : « nicht gemessen » ; sans détenteur : « kein Fahrer » ; hors séjour : « keine Unterkunft »", () => {
    const k = (qc, fp, heute = "2026-11-10") => renderToStaticMarkup(createElement(QueryClientProvider, { client: qc },
      createElement(AkteUnterkunftKachel, { f: FZ, fp, maName, heute })));
    expect(k(client(), fpDaten())).toMatch(/nicht gemessen/);
    expect(k(client({ uk: HAEUSER }), fpDaten({ protokolle: [P("s1", "uebernahme", "ma-a", "Anna Test", 0, 1), P("s2", "rueckgabe", "ma-a", "Anna Test", 2, 5)] }))).toMatch(/kein Fahrer/);
    expect(k(client({ uk: HAEUSER }), fpDaten(), "2026-12-10")).toMatch(/keine Unterkunft/);
  });
  it("détenteur : protocole d'abord, dossier sans protocole, personne après une Rückgabe", () => {
    expect(aktuellerHalter(FZ, [P("x", "uebernahme", "ma-b", "Bert Test", 0, 1)], maName)).toEqual({ maId: "ma-b", name: "Bert Test" });
    expect(aktuellerHalter(FZ, [], maName)).toEqual({ maId: "ma-a", name: "Anna Test" });
    expect(aktuellerHalter(FZ, [P("x", "rueckgabe", "ma-b", "Bert Test", 0, 1)], maName)).toBeNull();
    expect(halterUnterkunft(HAEUSER, { maId: null, name: "Anna Test" }, "2026-11-05")).toEqual({ haus: "Haus Test-Nord", von: "2026-11-01", bis: "2026-11-30" });
  });
});

describe("③ fuhrpark:glocke_ohne_uebergabe_1124", () => {
  const TAG = "2026-11-10";
  const ZWEI = [FZ, { id: "fz-2", kennzeichen: "XX-TS 701", status: "verfuegbar", mitarbeiterId: null }, { id: "fz-3", kennzeichen: "XX-TS 702", status: "stillgelegt", mitarbeiterId: "ma-b" }];
  it("dossier sans protocole → une cloche, au seul dispo:fuhrpark, id stable véhicule+jour", () => {
    const { lot, soll } = ohneUebergabeGlocken({ fahrzeuge: ZWEI, protokolle: [], tag: TAG });
    expect(soll).toEqual(["fp-ohne-uebergabe:fz-1:2026-11-10"]);
    expect(lot).toHaveLength(1);
    expect(lot[0]).toMatchObject({ an: "dispo:fuhrpark", typ: "fz_ohne_uebergabe", ziel: { view: "fzprotokoll" } });
    expect(lot[0].text).toBe("XX-TS 700 · Testwagen — ausgegeben, aber ohne Übergabe-Protokoll (10.11.2026).");
  });
  it("cohérent → rien ; rendu au protocole mais encore attribué (frei_laut_protokoll) → rien ; autre détenteur → rien", () => {
    expect(ohneUebergabeGlocken({ fahrzeuge: [FZ], protokolle: [P("s1", "uebernahme", "ma-a", "Anna Test", 0, 1)], tag: TAG }).lot).toEqual([]);
    const r = [P("s1", "uebernahme", "ma-a", "Anna Test", 0, 1), P("s2", "rueckgabe", "ma-a", "Anna Test", 3, 2)];
    expect(ohneUebergabeGlocken({ fahrzeuge: [FZ], protokolle: r, tag: TAG }).lot, "frei_laut_protokoll ne sonne pas").toEqual([]);
    expect(ohneUebergabeGlocken({ fahrzeuge: [FZ], protokolle: [P("s1", "uebernahme", "ma-b", "Bert Test", 0, 1)], tag: TAG }).lot, "anderer ne sonne pas").toEqual([]);
    expect(ohneUebergabeGlocken({ fahrzeuge: [{ ...FZ, mitarbeiterId: null }], protokolle: [P("s1", "uebernahme", "ma-b", "Bert Test", 0, 1)], tag: TAG }).lot, "nicht_zugeordnet ne sonne pas").toEqual([]);
  });
  it("Wochenplan : roule aujourd'hui sans détenteur au protocole → cloche ; même texte que l'écart du dossier", () => {
    const frei = { ...FZ, mitarbeiterId: null };
    const zuordnungen = [{ id: "z1", fahrzeugId: "fz-1", mitarbeiterId: "ma-b", von: "2026-11-01", bis: null }];
    const einsaetze = [{ id: "e1", name: "Bert Test", auto: true, baustelle: "Test-Baustelle", datumIso: TAG }];
    const mitarbeiter = [{ id: "ma-b", name: "Bert Test" }];
    const plan = ohneUebergabeGlocken({ fahrzeuge: [frei], protokolle: [], zuordnungen, einsaetze, mitarbeiter, tag: TAG });
    expect(plan.soll).toEqual(["fp-ohne-uebergabe:fz-1:2026-11-10"]);
    expect(ohneUebergabeGlocken({ fahrzeuge: [frei], protokolle: [], zuordnungen, einsaetze, mitarbeiter, tag: "2026-11-11" }).lot, "un autre jour : rien").toEqual([]);
    const dossier = ohneUebergabeGlocken({ fahrzeuge: [FZ], protokolle: [], tag: TAG });
    expect(plan.lot[0].text, "texte stable, quelle que soit la source de l'écart : pas de résurrection par un texte changé").toBe(dossier.lot[0].text);
  });
  it("AUS, hors cercle (sans fuhrpark.write), ou source pas lue : null — aucun appel", async () => {
    const data = { weeks: [{ monday: "2026-11-09", blocks: [] }] };
    const darf = (r) => r === "fuhrpark.write";
    expect(ohneUebergabePlan({ fp: fpDaten({ protokolle: [] }), data, tag: TAG, darf })).toBeNull();
    lot2Setzen(OHNE_UEBERGABE_SCHALTER, true);
    expect(ohneUebergabeSender(() => false)).toBe(false);
    expect(ohneUebergabePlan({ fp: fpDaten({ protokolle: [] }), data, tag: TAG, darf: (r) => r === "fuhrpark.select" })).toBeNull();
    expect(ohneUebergabePlan({ fp: { ...fpDaten({ protokolle: [] }), geladen: false }, data, tag: TAG, darf })).toBeNull();
    expect(ohneUebergabePlan({ fp: fpDaten({ protokolle: [] }), data: {}, tag: TAG, darf })).toBeNull();
    const repo = { sendeAlle: vi.fn(), raeumeAuf: vi.fn() };
    expect(await ohneUebergabeSenden(null, repo)).toBe(false);
    expect(repo.sendeAlle).not.toHaveBeenCalled();
    expect(repo.raeumeAuf).not.toHaveBeenCalled();
    const plan = ohneUebergabePlan({ fp: fpDaten({ protokolle: [] }), data, tag: TAG, darf });
    expect(plan.soll).toEqual(["fp-ohne-uebergabe:fz-1:2026-11-10"]);
  });
  it("AN : envoi par la porte des cloches, puis retrait de ce qui sort du soll ; jamais un Mitarbeiter", async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setGlobalDemo(false); _resetDemo();
    lot2Setzen(OHNE_UEBERGABE_SCHALTER, true);
    const gesendet = [];
    const orig = notificationsRepository.sendeAlle.bind(notificationsRepository);
    vi.spyOn(notificationsRepository, "sendeAlle").mockImplementation(async (l) => { gesendet.push(...l); return orig(l); });
    const data = { weeks: [{ monday: "2026-11-09", blocks: [] }] };
    const darf = (r) => r === "fuhrpark.write";
    await ohneUebergabeSenden(ohneUebergabePlan({ fp: fpDaten({ protokolle: [] }), data, tag: TAG, darf }));
    expect(gesendet.map((n) => [n.id, n.an])).toEqual([["fp-ohne-uebergabe:fz-1:2026-11-10", "dispo:fuhrpark"]]);
    const posee = (await notificationsRepository.meldungenVomTyp(["fz_ohne_uebergabe"])).filter((n) => !n.zurueckgezogen && !n.zurueckgezogenAm);
    expect(posee.map((n) => n.id)).toContain("fp-ohne-uebergabe:fz-1:2026-11-10");
    // l'Übergabe est faite : la cloche se retire
    const raeume = vi.spyOn(notificationsRepository, "raeumeAuf");
    await ohneUebergabeSenden(ohneUebergabePlan({ fp: fpDaten(), data, tag: TAG, darf }));
    expect(raeume).toHaveBeenCalledWith({ praefix: "fp-ohne-uebergabe:", typen: ["fz_ohne_uebergabe"], sollIds: [] });
    const r = await raeume.mock.results[0].value;
    expect(r.ids).toEqual(["fp-ohne-uebergabe:fz-1:2026-11-10"]);
    for (const n of gesendet) expect(String(n.an)).not.toMatch(/^ma:|^dispo:\*$|^dispo$/);
  });
});

describe("④ fuhrpark:akte_wochenplan_1124 (correctif lot 1)", () => {
  // Semaine du 09.11.2026 : Anna (détentrice au protocole) roule mardi, Bert (Zuordnung du véhicule) mercredi.
  const DATA = {
    weeks: [{ tag: "KW46", monday: "2026-11-09", blocks: [{ titles: [null, "Test-Baustelle", "Test-Baustelle"],
      days: [{}, { uhrzeit: "07:00-15:00" }, { uhrzeit: "07:00-15:00" }],
      pers: [{ perDay: [{}, { gemeldet: "Anna Test", auto: "x" }, {}] }, { perDay: [{}, {}, { gemeldet: "Bert Test", auto: "x" }] }] }] }],
    stammdaten: { mitarbeiter: [{ id: "ma-a", name: "Anna Test" }, { id: "ma-b", name: "Bert Test" }] },
  };
  const ZU = [{ id: "z1", fahrzeugId: "fz-1", mitarbeiterId: "ma-b", von: "2026-11-11", bis: "2026-11-11" }];
  const akte = (data) => mit(client(), createElement(FahrzeugAkteSheet, { fahrzeug: FZ, fp: fpDaten({ zuordnungen: ZU }), data, maName, toast: () => {}, onClose: () => {}, drole: "fuhrpark" })).replace(/<!-- -->/g, "");
  it("le plan du banc porte deux Einsätze « mit Auto »", () => {
    expect(planEinsaetze(DATA).map((e) => [e.name, e.datumIso])).toEqual([["Anna Test", "2026-11-10"], ["Bert Test", "2026-11-11"]]);
  });
  it("AUS : l'Akte d'aujourd'hui — liste vide, aucune ligne du Wochenplan (même markup que sans plan)", () => {
    expect(akteMitarbeiter(DATA)).toEqual([]);
    const html = akte(DATA);
    expect(html).toBe(akte({}));
    expect(html).not.toMatch(/Wochenplan \(mit Auto\)|data-anker="fp\.akte-plan"/);
  });
  it("AN : les lignes du Wochenplan entrent dans la chronique, et l'écart plan ↔ protocole se voit", () => {
    lot2Setzen(AKTE_WOCHENPLAN_SCHALTER, true);
    expect(akteMitarbeiter(DATA)).toBe(DATA.stammdaten.mitarbeiter);
    const html = akte(DATA);
    expect((html.match(/Wochenplan \(mit Auto\)/g) || []).length).toBe(2);
    expect(html).toMatch(/data-anker="fp\.akte-plan"/);
    expect(html).toMatch(/<b>11\.11\.2026<\/b> · geplant Bert Test · <span class="kf-chip orange">Fahrzeug bei Anna Test<\/span> · Test-Baustelle/);
    expect(html, "Anna tient le véhicule le 10.11 : pas d'écart").not.toMatch(/10\.11\.2026<\/b> · geplant Anna Test/);
  });
});
