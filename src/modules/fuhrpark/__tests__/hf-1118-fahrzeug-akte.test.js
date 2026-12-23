// ------------------------------------------------------------
//  HF-FUHRPARK-ÜBERGABE (18.11.2026) — L'AKTE DU VÉHICULE, LE FAHRTENBUCH ET
//  LA CLOCHE DU MITARBEITER, sous `fuhrpark:fahrzeug_akte` (AUS par défaut).
//  Personnes et véhicules INVENTÉS.
//   ① détention : de main en main, Rückgabe, révoqué ignoré, Rückgabe orpheline
//   ② Fahrtenbuch : filtres véhicule / personne / période
//   ③ écart dossier ↔ protocole : signalé, jamais corrigé
//   ④ chronique, plan contre réalité, nom du fichier, lignes du PDF
//   ⑤ cloche AUS : celle d'avant, au mot près ; aucune cloche Papier
//   ⑥ cloche AN : exactement le MA concerné (et celui d'avant), idempotente
//   ⑦ écran AUS : rien de neuf ; AN : dernier mouvement + Verlauf + Fahrtenbuch
// ------------------------------------------------------------
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import {
  fahrzeugAkteSetzen, fahrzeugAkteAn, haltePerioden, fahrtenbuch, halterAbweichung, letzteBewegung,
  akteChronik, planGegenIst, protokollDateiname, protokollMaMeldungen, papierMaMeldung, dauerText,
} from "../fahrzeugAkte.js";
import { protokollZeilen } from "../protokollPdf.js";

const H = 3600000;
const T0 = Date.parse("2026-11-02T07:00:00Z");
const at = (h) => new Date(T0 + h * H).toISOString();
const P = (id, art, maId, maName, h, km, extra = {}) => ({ id, fahrzeugId: "fz-x", kennzeichen: "XX-TS 101", art, maId, maName, km, tank: "voll", ts: at(h), ...extra });

afterEach(() => fahrzeugAkteSetzen(null));

describe("① périodes de détention", () => {
  const prot = [
    P("p1", "uebernahme", "ma-a", "Anna Test", 0, 1000),
    P("p2", "uebernahme", "ma-b", "Bert Test", 24, 1200),           // de main en main
    P("p3", "rueckgabe", "ma-b", "Bert Test", 48, 1350),
    P("p4", "uebernahme", "ma-c", "Cora Test", 50, 1350, { widerrufen: true }),
    P("p5", "rueckgabe", "ma-d", "Dino Test", 60, 1400),            // sans Übernahme
    P("p6", "uebernahme", "ma-a", "Anna Test", 70, 1400),
  ];
  it("ferme par Weitergabe, par Rückgabe ; ignore le révoqué ; signale la Rückgabe orpheline ; la dernière court", () => {
    const h = haltePerioden(prot, "fz-x", T0 + 80 * H);
    const par = Object.fromEntries(h.map((x) => [x.vonId || "orph:" + x.bisId, x]));
    expect(par.p1).toMatchObject({ maName: "Anna Test", ende: "weitergabe", bisId: "p2", dauerMs: 24 * H, kmVon: 1000, kmBis: 1200 });
    expect(par.p2).toMatchObject({ maName: "Bert Test", ende: "rueckgabe", bisId: "p3", dauerMs: 24 * H });
    expect(par["orph:p5"]).toMatchObject({ hinweis: "ohne_uebernahme", maName: "Dino Test" });
    expect(par.p6).toMatchObject({ bis: null, dauerMs: 10 * H });
    expect(h.some((x) => x.vonId === "p4"), "un protocole révoqué n'ouvre aucune détention").toBe(false);
    expect(dauerText(24 * H + 2 * H)).toBe("1 T 2 h");
  });
  it("le dernier mouvement valable saute le révoqué", () => {
    expect(letzteBewegung(prot.slice(0, 4), "fz-x").id).toBe("p3");
  });
  it("l'heure DÉCLARÉE (zeitpunkt) range le protocole, pas l'heure de saisie", () => {
    const l = [P("q1", "uebernahme", "ma-a", "Anna Test", 10, 5), P("q2", "rueckgabe", "ma-a", "Anna Test", 30, 9, { zeitpunkt: at(5) })];
    expect(letzteBewegung(l, "fz-x").id).toBe("q1");
  });
  it("② Fahrtenbuch : filtre personne, période, véhicule", () => {
    const jetzt = T0 + 80 * H;
    expect(fahrtenbuch(prot, { person: "bert" }, jetzt).map((x) => x.vonId)).toEqual(["p2"]);
    expect(fahrtenbuch(prot, { person: "ma-a" }, jetzt).map((x) => x.vonId).sort()).toEqual(["p1", "p6"]);
    expect(fahrtenbuch(prot, { von: "2026-11-05", bis: "2026-11-05" }, jetzt).map((x) => x.vonId)).toEqual(["p6"]);
    expect(fahrtenbuch(prot, { fahrzeugId: "fz-autre" }, jetzt)).toEqual([]);
  });
});

describe("③ écart dossier ↔ dernier protocole", () => {
  const name = (id) => ({ "ma-a": "Anna Test", "ma-b": "Bert Test" }[id] || null);
  const u = [P("u1", "uebernahme", "ma-a", "Anna Test", 0, 10)];
  const r = [...u, P("r1", "rueckgabe", "ma-a", "Anna Test", 5, 20)];
  it("les quatre écarts, et le silence quand tout concorde", () => {
    expect(halterAbweichung({ id: "fz-x", mitarbeiterId: "ma-a" }, u, name)).toBeNull();
    expect(halterAbweichung({ id: "fz-x", mitarbeiterId: null }, r, name)).toBeNull();
    expect(halterAbweichung({ id: "fz-x", mitarbeiterId: null }, [], name)).toBeNull();
    expect(halterAbweichung({ id: "fz-x", mitarbeiterId: "ma-b" }, [], name).art).toBe("ohne_protokoll");
    expect(halterAbweichung({ id: "fz-x", mitarbeiterId: "ma-a" }, r, name).art).toBe("frei_laut_protokoll");
    expect(halterAbweichung({ id: "fz-x", mitarbeiterId: null }, u, name).art).toBe("nicht_zugeordnet");
    const a = halterAbweichung({ id: "fz-x", mitarbeiterId: "ma-b" }, u, name);
    expect(a.art).toBe("anderer");
    expect(a.text).toMatch(/Anna Test.*Bert Test/);
  });
});

describe("④ chronique, plan contre réalité, fichier, PDF", () => {
  const prot = [P("c1", "uebernahme", "ma-a", "Anna Test", 0, 10), P("c2", "rueckgabe", "ma-a", "Anna Test", 30, 90)];
  it("une chronologie unique, la plus récente d'abord, tous les types", () => {
    const c = akteChronik({ fahrzeugId: "fz-x", protokolle: prot,
      dokumente: [{ id: "d1", fahrzeugId: "fz-x", art: "uebergabeprotokoll", dateiId: "f1", ts: at(40) }, { id: "d2", fahrzeugId: "fz-x", art: "tuev", ts: at(41) }],
      ereignisse: [{ id: "e1", fahrzeugId: "fz-x", typ: "panne", datum: "2026-11-03", beschreibung: "Reifen" }],
      zuordnungen: [{ id: "z1", fahrzeugId: "fz-x", mitarbeiterName: "Anna Test", von: "2026-11-01" }],
      fahrten: [{ id: "w1", quelle: "plan", datumIso: "2026-11-04", name: "Anna Test", zweck: "Baustelle Test" }, { id: "k1", quelle: "anfrage", datumIso: "2026-11-04T10:00:00Z", name: "Anna Test", km: 40 }] });
    expect(c.map((x) => x.typ).sort()).toEqual(["ereignis", "papier", "plan", "protokoll", "protokoll", "tank", "zuordnung"]);
    expect(c[0].id).toBe("k:k1");
    for (let i = 1; i < c.length; i++) expect(String(c[i - 1].wann) >= String(c[i].wann)).toBe(true);
  });
  it("planifié X, tenu par Y — ou sorti sans Übergabe", () => {
    const fahrten = [
      { quelle: "plan", datumIso: "2026-11-02", name: "Anna Test" },     // tenu par Anna : pas d'écart
      { quelle: "plan", datumIso: "2026-11-02", name: "Bert Test" },     // tenu par Anna : écart
      { quelle: "plan", datumIso: "2026-11-09", name: "Anna Test" },     // personne : sans Übergabe
      { quelle: "anfrage", datumIso: at(10), name: "Anna Test" },        // Tank par la détentrice : pas d'écart
      { quelle: "anfrage", datumIso: at(12), name: "Bert Test" },        // Tank par un autre : écart
    ];
    const g = planGegenIst({ fahrzeugId: "fz-x", fahrten, protokolle: prot }, T0 + 400 * H);
    expect(g).toHaveLength(3);
    expect(g[0].tag, "le plus récent d'abord").toBe("2026-11-09");
    expect(g).toEqual(expect.arrayContaining([
      expect.objectContaining({ tag: "2026-11-09", art: "ohne_uebergabe", geplant: "Anna Test" }),
      expect.objectContaining({ tag: "2026-11-02", quelle: "anfrage", art: "anderer", geplant: "Bert Test", gehalten: ["Anna Test"] }),
      expect.objectContaining({ tag: "2026-11-02", quelle: "plan", art: "anderer", geplant: "Bert Test", gehalten: ["Anna Test"] }),
    ]));
  });
  it("le fichier se range : Kennzeichen_Datum_Uebergabe.pdf", () => {
    expect(protokollDateiname({ kennzeichen: "xx-ts 101", art: "uebernahme", ts: "2026-11-02T23:30:00Z" })).toBe("XX-TS-101_2026-11-03_Uebergabe.pdf");
    expect(protokollDateiname({ kennzeichen: "XX-TS 101", art: "rueckgabe", ts: at(0) })).toBe("XX-TS-101_2026-11-02_Rueckgabe.pdf");
  });
  it("le PDF porte véhicule, personne, heure, km, carburant, état, révocation", () => {
    const z = Object.fromEntries(protokollZeilen({ ...prot[0], zustand: "gut", widerrufen: true, widerrufGrund: "Irrtum" }, { name: "Testwagen" }));
    expect(z.Fahrzeug).toBe("XX-TS 101 · Testwagen");
    expect(z.Mitarbeiter).toBe("Anna Test");
    expect(z.Kilometerstand).toBe("10 km");
    expect(z.Tankstand).toBe("voll");
    expect(z.Zustand).toBe("gut");
    expect(z.Protokoll).toMatch(/WIDERRUFEN/);
    expect(z.Widerruf).toMatch(/Irrtum/);
  });
});

describe("⑤ ⑥ la cloche du Mitarbeiter", () => {
  const IN_TAGEN = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);
  let gesendet;
  beforeEach(async () => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); setGlobalDemo(false); _resetDemo();
    setVerlaufAkteur({ name: "Test-Fuhrpark", rolle: "Fuhrpark" });
    gesendet = [];
    const orig = notificationsRepository.sende.bind(notificationsRepository);
    vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => { gesendet.push(n); return orig(n); });
    await sSet(FUHRPARK_KEY, {
      fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-TS 700", name: "Testwagen", typ: "auto", tuevBis: IN_TAGEN(300), status: "verfuegbar", mitarbeiterId: "ma-alt" }],
      zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [],
      fuehrerscheine: { "ma-neu": { nummer: "B-1", gueltigBis: IN_TAGEN(300), klassen: "B" } },
      protokolle: [], dokumente: [], fahrzeugAnfragen: [], einstellungen: {} });
  });
  afterEach(() => vi.restoreAllMocks());
  const uebernahme = (extra = {}) => fuhrparkRepository.protokollAnlegen({ fahrzeugId: "fz-1", art: "uebernahme",
    maId: "ma-neu", maName: "Neu Test", km: 42000, tank: "voll", zustand: "gut", bedingungen: "Schäden/Strafen",
    bedingungenOk: true, schaedenUebernahme: true, unterschriftId: "file:sig-1", wer: "Fuhrpark-Manager", rolle: "fuhrpark", ...extra });
  const flush = () => new Promise((r) => setTimeout(r, 0));
  const anMa = () => gesendet.filter((n) => String(n.an).startsWith("ma:"));
  const protokollGlocken = () => gesendet.filter((n) => n.typ === "fz_protokoll" && String(n.an).startsWith("ma:"));

  it("⑤ AUS : la cloche MA d'avant, au mot près ; personne d'autre ; aucune cloche Papier", async () => {
    expect(fahrzeugAkteAn()).toBe(false);
    await uebernahme(); await flush();
    const g = protokollGlocken();
    expect(g.map((n) => n.an)).toEqual(["ma:ma-neu"]);
    expect(g[0].text).toBe("XX-TS 700 — Protokoll gespeichert, unterschrieben am Telefon.");
    expect(g[0].ziel).toEqual({ tab: "profil" });
    gesendet.length = 0;
    await fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: "fz-1", art: "uebergabeprotokoll", titel: "Scan", dateiId: "f-1", dateiName: "scan.pdf", wer: "Test-Fuhrpark", maId: "ma-neu", rolle: "fuhrpark" });
    await flush();
    expect(anMa()).toEqual([]);
  });

  it("⑥ AN, de main en main : exactement celui qui prend et celui qui tenait ; jamais de diffusion", async () => {
    fahrzeugAkteSetzen(true);
    const p = await uebernahme(); await flush();
    const g = protokollGlocken();
    expect(g.map((n) => n.an).sort()).toEqual(["ma:ma-alt", "ma:ma-neu"]);
    const neu = g.find((n) => n.an === "ma:ma-neu");
    expect(neu.text).toMatch(/^Übernahme XX-TS 700 · \d\d\.\d\d\.\d{4}, \d\d:\d\d · km 42000 · protokolliert von Fuhrpark$/);
    expect(neu.id).toBe(`fz-protokoll-ma:${p.id}`);
    expect(neu.ziel).toEqual({ tab: "profil", fzProtokoll: p.id });
    expect(g.find((n) => n.an === "ma:ma-alt").text).toMatch(/übernommen von Neu Test/);
    for (const n of gesendet) expect(String(n.an), "aucune diffusion").not.toMatch(/^(ma:\*|dispo:\*|alle)/);
    expect(anMa().every((n) => ["ma:ma-neu", "ma:ma-alt"].includes(n.an))).toBe(true);
  });

  it("⑥ AN, idempotente : le même geste rejoué ne sonne pas deux fois", async () => {
    fahrzeugAkteSetzen(true);
    const a = await uebernahme({ clientRequestId: "geste-1" }); await flush();
    const vorher = protokollGlocken().length;
    const b = await uebernahme({ clientRequestId: "geste-1" }); await flush();
    expect(b.schon).toBe(true);
    expect(b.id).toBe(a.id);
    expect(protokollGlocken().length).toBe(vorher);
    const ids = protokollGlocken().map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("⑥ AN, Rückgabe : la cloche va à celui qui rend, à lui seul", async () => {
    fahrzeugAkteSetzen(true);
    await uebernahme(); await flush(); gesendet.length = 0;
    await fuhrparkRepository.protokollAnlegen({ fahrzeugId: "fz-1", art: "rueckgabe", maId: "ma-neu", maName: "Neu Test",
      km: 42100, tank: "1/2", zustand: "gut", bedingungen: "x", bedingungenOk: true, schaedenUebernahme: true,
      unterschriftId: "file:sig-2", wer: "Fuhrpark-Manager", rolle: "fuhrpark" });
    await flush();
    const g = protokollGlocken();
    expect(g.map((n) => n.an)).toEqual(["ma:ma-neu"]);
    expect(g[0].text).toMatch(/^Rückgabe XX-TS 700 · .* · km 42100 · protokolliert von Fuhrpark$/);
  });

  it("⑥ AN, Papier-Protokoll : la personne nommée sur la pièce ; personne sans nom", async () => {
    fahrzeugAkteSetzen(true);
    const d = await fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: "fz-1", art: "uebergabeprotokoll", titel: "Scan", dateiId: "f-1", dateiName: "scan.pdf", wer: "Test-Fuhrpark", maId: "ma-neu", rolle: "fuhrpark" });
    await flush();
    expect(anMa().map((n) => [n.an, n.id])).toEqual([["ma:ma-neu", `fz-papier-ma:${d.id}`]]);
    expect(anMa()[0].text).toMatch(/^Papier-Protokoll XX-TS 700 · .* · protokolliert von Fuhrpark$/);
    gesendet.length = 0;
    await fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: "fz-1", art: "uebergabeprotokoll", titel: "Scan 2", dateiId: "f-2", dateiName: "scan2.pdf", wer: "Test-Fuhrpark", maId: null, rolle: "fuhrpark" });
    await fuhrparkRepository.fahrzeugDokumentAnlegen({ fahrzeugId: "fz-1", art: "tuev", titel: "TÜV", dateiId: "f-3", dateiName: "tuev.pdf", wer: "Test-Fuhrpark", maId: "ma-neu", rolle: "fuhrpark" });
    await flush();
    expect(anMa()).toEqual([]);
  });

  it("les constructeurs purs ne rendent rien sans destinataire", () => {
    expect(protokollMaMeldungen({ id: "x", art: "rueckgabe", maId: null })).toEqual([]);
    expect(papierMaMeldung({ id: "d", art: "uebergabeprotokoll", maId: null })).toBeNull();
  });
});

describe("⑦ l'écran Übergabe/Rückgabe", () => {
  const fpDaten = () => ({
    fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-TS 700", name: "Testwagen", typ: "auto", status: "verfuegbar", mitarbeiterId: "ma-b", tuevBis: "2027-10-01" }],
    zuordnungen: [], einstellungen: {}, ereignisse: [], kfzKosten: [], versicherungen: [], fuehrerscheine: {}, dokumente: [], fahrzeugAnfragen: [],
    protokolle: [P("s1", "uebernahme", "ma-a", "Anna Test", 0, 1000, { fahrzeugId: "fz-1", kennzeichen: "XX-TS 700" })],
  });
  const rendern = async (an, drole = "fuhrpark") => {
    fahrzeugAkteSetzen(an);
    vi.resetModules();
    vi.doMock("../hooks.js", () => ({ useFuhrpark: () => ({ laedt: false, geladen: true, ...fpDaten() }) }));
    const akte = await import("../fahrzeugAkte.js"); akte.fahrzeugAkteSetzen(an);
    const { default: Bereich } = await import("../components/FuhrparkBereich.jsx");
    const html = renderToStaticMarkup(createElement(Bereich, { view: "fzprotokoll", mitarbeiter: [{ id: "ma-a", name: "Anna Test" }, { id: "ma-b", name: "Bert Test" }], data: {}, toast: () => {}, drole }));
    vi.doUnmock("../hooks.js"); vi.resetModules();
    return html;
  };
  it("AUS : ni Verlauf, ni Fahrtenbuch, ni écart", async () => {
    const html = await rendern(false);
    expect(html).not.toMatch(/fp\.akte-verlauf|fp\.fahrtenbuch|fp\.akte-abweichung/);
  });
  it("AN : dernier mouvement, bouton Verlauf, écart signalé, Fahrtenbuch — même en lecture seule", async () => {
    for (const drole of ["fuhrpark", "kraftstoff"]) {
      const html = await rendern(true, drole);
      expect(html, drole).toMatch(/data-anker="fp\.akte-verlauf"/);
      expect(html).toMatch(/Übernahme<\/b> · Anna Test/);
      expect(html).toMatch(/1000 km/);
      expect(html).toMatch(/data-anker="fp\.akte-abweichung" data-art="anderer"/);
      expect(html).toMatch(/data-anker="fp\.fahrtenbuch"/);
      expect(html).toMatch(/FAHRTENBUCH/);
    }
  });
});

describe("⑧ côté Mitarbeiter : la cloche ouvre SA pièce, en lecture", () => {
  const fp = {
    fahrzeuge: [{ id: "fz-x", kennzeichen: "XX-TS 101" }],
    protokolle: [P("m1", "uebernahme", "ma-a", "Anna Test", 0, 10), P("m2", "uebernahme", "ma-b", "Bert Test", 5, 20), P("m3", "rueckgabe", "ma-b", "Bert Test", 9, 30)],
    dokumente: [{ id: "d1", fahrzeugId: "fz-x", art: "uebergabeprotokoll", dateiId: "f", maId: "ma-a", ts: at(1) }, { id: "d2", fahrzeugId: "fz-x", art: "uebergabeprotokoll", dateiId: "g", maId: "ma-b", ts: at(2) }],
  };
  it("AUS : la cloche ne dépose rien", async () => {
    const { fzZielMerken, fzZielNehmen } = await import("../fahrzeugAkte.js");
    fahrzeugAkteSetzen(false);
    expect(fzZielMerken({ tab: "profil", fzProtokoll: "m1" })).toBe(false);
    expect(fzZielNehmen()).toBeNull();
  });
  it("AN : ses pièces seulement, et la pièce visée s'ouvre d'elle-même", async () => {
    const akte = await import("../fahrzeugAkte.js");
    akte.fahrzeugAkteSetzen(true);
    expect(akte.meineStuecke(fp, "ma-a").map((x) => x.art + ":" + x.id)).toEqual(["papier:d1", "protokoll:m1"]);
    expect(akte.fzZielMerken({ tab: "profil", fzProtokoll: "m1" })).toBe(true);
    const { MeineProtokolle } = await import("../protokollAnsicht.jsx");
    const html = renderToStaticMarkup(createElement(MeineProtokolle, { fp, me: { id: "ma-a", name: "Anna Test" }, toast: () => {} }));
    expect(html).toMatch(/Meine Übergabe-Protokolle \(2\)/);
    expect(html).not.toMatch(/Bert Test/);
    expect(html).toMatch(/data-anker="fp\.akte-protokoll" data-id="m1"/);
    expect(html).toMatch(/Herunterladen \(PDF\)/);
    expect(akte.fzZielNehmen(), "la pièce est prise une fois").toBeNull();
  });
  it("l'app MA dépose la pièce au clic de la cloche (le Profil la prend au montage ou à l'écoute)", async () => {
    const { readFileSync } = await import("node:fs");
    const app = readFileSync("src/legacy/App.jsx", "utf8");
    expect(app).toContain("onOpen={(n)=>{const z=n&&n.ziel;if(!z)return;setTab(maZielTab(z));{const ts=maTeamStart(z,n);if(ts)setTeamZiel(ts);}fzZielMerken(z);");
  });
});
