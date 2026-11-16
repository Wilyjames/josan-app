// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DU BESOIN FACE AU LAGER (bedarfLager.js)
//
//  ① l'appariement : nom, table, catégorie, saisie ; jamais deviné ;
//  ② stock suffisant, insuffisant, à louer ;
//  ③ une autre Baustelle aux mêmes dates ;
//  ④ la demande prête (lignes du Kasten) et le CSV ;
//  ⑤ la section à l'écran (rendu statique, méthode de bereich.test.js).
//  Plans, Baustellen et articles inventés.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { siplaModell } from "../siplaModell.js";
import { planen } from "../logic.js";
import { schichtenZumPlan } from "../wochenplan.js";
import { emptyBlock } from "../../../lib/woche.js";
import { schulfall } from "./siplaFixture.js";
import { bedarfVon } from "../bedarf.js";
import { ZUORDNUNG_STANDARD, artikelFuerPosition, bedarfCsv, lagerAbgleich, lagerMeldung, zuordnungTabelle } from "../bedarfLager.js";
import { BEDARF_TEXT, FAMILIE_WORT } from "../hinweisTextBedarf.js";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
globalThis.sessionStorage = globalThis.sessionStorage || globalThis.localStorage;
const { default: BedarfAbschnitt, BedarfAbschnitt: Benannt } = await import("../components/BedarfAbschnitt.jsx");

const VZUL = { agl1: 120, ngl1: 110, ngl2: 80 };
const GEMISCHT = { ngl1: { massnahme: 4 }, ngl2: { massnahme: 2 }, tabellen: { vzul: VZUL, v: { agl1: 0, ngl1: 110, ngl2: 80 }, fahrten: { agl1: "Nein", ngl1: "Ja, aus beiden", ngl2: "Ja, aus beiden" } } };
const modell = siplaModell(schulfall(GEMISCHT));

/** Une semaine : [titre, { jour: sipla }, lignes de matériel]. */
function woche(montag, kaesten) {
  return {
    tag: montag, monday: new Date(`${montag}T00:00:00`),
    blocks: kaesten.map(([titel, tage, mat = []]) => {
      const b = emptyBlock();
      b.addr = titel; b.titles = Array(7).fill(titel); b.mat = mat;
      for (const [d, sipla] of Object.entries(tage)) b.days[d] = { ...b.days[d], uhrzeit: "08:00-16:00", z: sipla ? { sipla } : undefined };
      return b;
    }),
  };
}
const zeile = (name, menge, tag = 0, mehr = {}) => ({ tag, artikelId: "", name, menge: String(menge), status: "", standort: "", ...mehr });
const art = (id, name, kategorie, einheit, bestand) => ({ id, name, kategorie, einheit, bestand, mindest: 0, preis: 0 });
const INVENTAR = [
  art("a-sh2", "SH2 Scheibe", "sh2_scheiben", "Stück", 10),
  art("a-wg", "Warngeber", "atws_komponenten", "Stück", 1),
  art("a-fa", "FA Normal", "absperrung", "Meter", 400),
  art("a-fam", "FA Magnet", "absperrung", "Meter", 100),
  art("a-pc", "Sender", "buero_it", "Stück", 5),
];
const WEEKS = [woche("2026-03-09", [["Musterstadt Nord", { 0: `SiPla ${modell.kopf.nummer}`, 2: `SiPla ${modell.kopf.nummer}` }]])];

function rechne({ optionen = {}, weeks = WEEKS, lager = { inventar: INVENTAR, bewegungen: [], miete: [] }, tabelle } = {}) {
  const plan = planen(modell, { haus: {}, ...optionen });
  const liste = bedarfVon(plan, { optionen, modell, schichten: schichtenZumPlan(weeks, modell.kopf) });
  const abgleich = lagerAbgleich(liste, lager, { weeks, tabelle });
  return { plan, liste, abgleich };
}
const z = (abgleich, k) => abgleich.zeilen.find((x) => x.schluessel === k);

describe("① l'appariement position ↔ article", () => {
  const { abgleich } = rechne();
  it("par le nom de la table, par la catégorie propre ; un article de bureau ne compte pas", () => {
    expect(z(abgleich, "warngeber_funk")).toMatchObject({ weg: "tabelle", artikel: { id: "a-wg" } });
    expect(z(abgleich, "sh2")).toMatchObject({ artikel: { id: "a-sh2" } });
    expect(z(abgleich, "sender")).toMatchObject({ artikel: null, lage: "nicht_zugeordnet" });
    expect(artikelFuerPosition({ schluessel: "sh2", art: "sh2", bezeichnung: "x", einheit: "Stück" }, [art("s1", "Haltscheibe rot", "sh2_scheiben", "Stück", 1)])).toMatchObject({ weg: "kategorie", artikel: { id: "s1" } });
  });
  it("deux articles répondent : la question reste posée, avec les candidats", () => {
    const fa = z(abgleich, "fa_meter");
    expect(fa).toMatchObject({ artikel: null, lage: "mehrere_kandidaten", fehlt: null });
    expect(fa.kandidaten.map((a) => a.id).sort()).toEqual(["a-fa", "a-fam"]);
    expect(abgleich.hinweise).toContainEqual(expect.objectContaining({ code: "bedarf_mehrere_kandidaten", name: "fa_meter" }));
    expect(z(abgleich, "zentrale").lage).toBe("nicht_zugeordnet");
    expect(abgleich.summe.nichtZugeordnet).toBeGreaterThanOrEqual(2);
  });
  it("la saisie du dossier (bedarf.zuordnung) tranche ; un article disparu se dit", () => {
    const r = rechne({ optionen: { bedarf: { zuordnung: { fa_meter: "a-fa", zentrale: "weg" } } } }).abgleich;
    expect(z(r, "fa_meter")).toMatchObject({ weg: "manuell", artikel: { id: "a-fa" }, bedarf: 600, imLager: 400, fehlt: 200, zuMieten: 200, lage: "teilweise" });
    expect(r.hinweise).toContainEqual(expect.objectContaining({ code: "bedarf_zuordnung_artikel_fehlt", name: "zentrale" }));
  });
  it("une unité d'une autre famille ne se compare jamais", () => {
    const r = rechne({ optionen: { bedarf: { zuordnung: { sender: "a-fa" } } } }).abgleich;
    expect(z(r, "sender")).toMatchObject({ lage: "einheit_passt_nicht", einheitKonflikt: true, fehlt: null });
  });
  it("la table de la maison passe devant celle par défaut", () => {
    const tabelle = zuordnungTabelle({ zentrale: { namen: ["Warngeber"] } });
    expect(tabelle.sh2).toBe(ZUORDNUNG_STANDARD.sh2);
    expect(z(rechne({ tabelle }).abgleich, "zentrale")).toMatchObject({ weg: "tabelle", artikel: { id: "a-wg" } });
  });
});

describe("② suffisant, insuffisant, à louer", () => {
  const { abgleich } = rechne();
  it("10 Sh 2 au Lager pour 2 : couvert", () => {
    expect(z(abgleich, "sh2")).toMatchObject({ bedarf: 2, imLager: 10, ausLager: 2, fehlt: 0, zuMieten: 0, lage: "gedeckt" });
  });
  it("1 Warngeber possédé pour 2 (punktuelle Warnung 1 + 1) : il en manque 1, à louer", () => {
    // wandernd, 60 m → punktuelle Warnung : 1 + 1 = 2 ; 2 − 1 au Lager = 1 à louer
    expect(z(abgleich, "warngeber_funk")).toMatchObject({ bedarf: 2, imLager: 1, fehlt: 1, zuMieten: 1, gebunden: 0, lage: "teilweise" });
    expect(abgleich.summe).toMatchObject({ fehlt: 1, zuMieten: 1 }); // une position (la somme compte des lignes)
    expect(abgleich.hinweise.map((h) => h.code)).toEqual(expect.arrayContaining(["bedarf_lager_reicht_nicht", "bedarf_zu_mieten"]));
    for (const h of abgleich.hinweise) expect(BEDARF_TEXT[h.code], h.code).toBeTruthy();
  });
  it("ce qui est déjà sur la Baustelle, et une location ouverte, comptent", () => {
    const lager = { inventar: INVENTAR, bewegungen: [{ id: "b1", artikelId: "a-wg", typ: "ausgabe", menge: 1, baustelle: "Musterstadt Nord" }],
      miete: [{ id: "m1", bezeichnung: "Warngeber", menge: 1, baustelle: "Musterstadt Nord", beginn: "2026-03-09", rueckgabeGeplant: "2026-03-13" }] };
    // wandernd, 60 m → punktuelle Warnung : 1 + 1 = 2 demandés − 1 déjà sur place − 1 loué = 0 manquent
    expect(z(rechne({ lager }).abgleich, "warngeber_funk")).toMatchObject({ bedarf: 2, imLager: 0, schonDort: 1, gemietet: 1, fehlt: 0 });
  });
  it("sans Lager chargé : la liste sort, sans rapprochement", () => {
    const r = rechne({ lager: null }).abgleich;
    expect(r.lagerBekannt).toBe(false);
    expect(z(r, "sh2").lage).toBe("lager_unbekannt");
    expect(r.hinweise).toContainEqual({ code: "bedarf_lager_nicht_geladen" });
  });
});

describe("③ une autre Baustelle aux mêmes dates", () => {
  const weeks = [woche("2026-03-09", [
    ["Musterstadt Nord", { 0: `SiPla ${modell.kopf.nummer}` }],
    ["Dorfhausen Süd", { 0: "" }, [zeile("SH2 Scheibe", 9, 0)]],
  ])];
  it("son besoin lie le stock : possédé mais pris ailleurs, pas à louer", () => {
    const r = rechne({ weeks }).abgleich;
    expect(z(r, "sh2")).toMatchObject({ imLager: 10, reserviertAndere: 9, frei: 1, fehlt: 1, zuMieten: 0, gebunden: 1 });
    expect(z(r, "sh2").konflikte).toEqual([expect.objectContaining({ baustelle: "Dorfhausen Süd", menge: 9 })]);
    expect(r.hinweise).toContainEqual(expect.objectContaining({ code: "bedarf_konflikt_andere_baustelle", name: "sh2" }));
    expect(r.summe.konflikte).toBe(1);
  });
  it("un besoin qui commence après la dernière Schicht ne lie rien", () => {
    const spaeter = [weeks[0], woche("2026-03-16", [["Dorfhausen Süd", { 1: "" }, [zeile("SH2 Scheibe", 9, 1)]]])];
    spaeter[0] = woche("2026-03-09", [["Musterstadt Nord", { 0: `SiPla ${modell.kopf.nummer}` }]]);
    expect(z(rechne({ weeks: spaeter }).abgleich, "sh2")).toMatchObject({ reserviertAndere: 0, fehlt: 0, lage: "gedeckt" });
  });
});

describe("④ la demande prête et le CSV", () => {
  it("une ligne de Kasten par position et par Schicht ; reste posé : une par Kasten", () => {
    const { liste, abgleich } = rechne();
    const m = lagerMeldung(abgleich, liste, { weeks: WEEKS });
    const sh2 = m.zeilen.filter((x) => x.schluessel === "sh2");
    expect(sh2.map((x) => [x.wi, x.bi, x.tag])).toEqual([[0, 0, 0], [0, 0, 2]]);
    expect(sh2[0].zeile).toEqual({ tag: 0, artikelId: "a-sh2", name: "SH2 Scheibe", menge: "2", einheit: "Stück", status: "", standort: "" });
    expect(sh2[0].wochenTag).toBe("2026-03-09");
    expect(m.miete).toContainEqual(expect.objectContaining({ bezeichnung: "Warngeber", menge: 1 /* punktuelle Warnung 1 + 1 = 2, − 1 au Lager */, beginn: "2026-03-09", rueckgabeGeplant: "2026-03-11" }));
    expect(m.ausgelassen).toContainEqual({ schluessel: "fa_element", grund: "angabe_fehlt" });
    const bleibt = rechne({ optionen: { bedarf: { bleibtLiegen: true } } });
    expect(lagerMeldung(bleibt.abgleich, bleibt.liste, { weeks: WEEKS }).zeilen.filter((x) => x.schluessel === "sh2")).toHaveLength(1);
  });
  it("ce que le Kasten demande déjà est déduit", () => {
    const weeks = [woche("2026-03-09", [["Musterstadt Nord", { 0: `SiPla ${modell.kopf.nummer}` }, [zeile("Sh2 Scheiben", 2, 0)]]])];
    const { liste, abgleich } = rechne({ weeks });
    expect(z(abgleich, "sh2")).toMatchObject({ imPlan: 2, nochZuMelden: 0 });
    expect(lagerMeldung(abgleich, liste, { weeks }).zeilen.filter((x) => x.schluessel === "sh2")).toEqual([]);
  });
  it("le CSV : une ligne par position, virgule décimale, avec ou sans Lager", () => {
    const { liste, abgleich } = rechne();
    const csv = bedarfCsv(abgleich, FAMILIE_WORT).split("\r\n");
    expect(csv[0].split(";")).toHaveLength(16);
    expect(csv).toHaveLength(liste.positionen.length + 2);
    expect(csv.find((l) => l.includes("Sh 2 Wärterhaltscheibe"))).toContain("SH2 Scheibe;10");
    expect(bedarfCsv(liste).split("\r\n")).toHaveLength(liste.positionen.length + 2);
  });
});

describe("⑤ la section à l'écran", () => {
  const plan = planen(modell, { haus: {} });
  const props = { plan, modell, optionen: {}, setzen: () => true, data: { weeks: WEEKS }, schichten: schichtenZumPlan(WEEKS, modell.kopf), nurLesen: false, lager: { inventar: INVENTAR, bewegungen: [], miete: [] } };
  const html = (p) => renderToStaticMarkup(createElement(BedarfAbschnitt, p));
  it("tuiles, tableau par famille, puces, réglages, export", () => {
    const text = html(props);
    expect(Benannt).toBe(BedarfAbschnitt);
    expect(text).toContain("MATERIALBEDARF");
    for (const anker of ["projektierung-bedarf-kacheln", "projektierung-bedarf-familie-warnsystem", "projektierung-bedarf-familie-feste_absperrung", "projektierung-bedarf-familie-signalisierung",
      "projektierung-bedarf-reserve-prozent", "projektierung-bedarf-bleibt", "projektierung-bedarf-csv", "projektierung-bedarf-artikel-fa_meter", "projektierung-bedarf-schichten",
      "projektierung-bedarf-lage-gedeckt", "projektierung-bedarf-lage-teilweise", "projektierung-bedarf-lage-angabe_fehlt"]) expect(text, anker).toContain(`data-anker="${anker}"`);
    expect(text).toContain("kf-chip gruen");
    expect(text).toContain("kf-chip orange");
    expect(text).not.toContain("projektierung-bedarf-melden");
  });
  it("« An das Lager melden » seulement avec onLagerBedarf ; verrouillé : champs fermés", () => {
    expect(html({ ...props, onLagerBedarf: () => {} })).toContain("projektierung-bedarf-melden");
    expect(html({ ...props, nurLesen: true })).toMatch(/data-anker="projektierung-bedarf-reserve-prozent"[^>]*disabled/);
  });
  it("sans Lager, sans options, sans Schichten : se peint et le dit ; sans plan : rien", () => {
    const text = html({ plan, modell });
    expect(text).toContain("ohne Abgleich");
    expect(text).toContain(BEDARF_TEXT.bedarf_lager_nicht_geladen);
    expect(html({})).toBe("");
  });
});
