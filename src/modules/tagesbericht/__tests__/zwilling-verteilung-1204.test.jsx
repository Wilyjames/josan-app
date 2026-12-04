// ============================================================
//  ZWILLING · « NEUE VERTEILUNG » (lot T16, M10 04.12) — la liste, le jumeau, la carte. DONNÉES : catalogue 1204 (ids, fonctions,
//  délais ; aucun titre, aucun nom), fixture prod 28.11 (titres d'ÉTAPE), données inventées du Cockpit.
//   ① la liste fermée : 18 étapes (§4, ln_anforderung#4 reste ; fahrzeug#2 et #3 → Lager & Fuhrpark), 1 Einstufung U-liste,
//      9 Aufgaben, 17 Vertretungen, 2 Abteilungen ; aucune Lohn ; titres ≤ 120 ; « avant » = la fixture prod et les classes
//      posées par 20261202000480 ; client = serveur À L'OCTET (la liste écrite dans la migration) ; aucun titre complet d'Aufgabe
//   ② le jumeau : avant / après = les chiffres de l'analyse (EL 38 → 27, charge 141 → 84, absence 63 → 44, deux semaines 58 → 37…)
//   ③ la clé : absente, « aus », « AN » = AUS ; Leitung seule (l'octet du Cockpit : zwilling-verteilung-1204-aus.test.jsx)
//   ④ AN (Leitung) : la carte repliée seule (0 appel au rendu) ; « Anzeigen » = UNE lecture ; « Simulieren » sans appel ;
//      « Übernehmen » (Bestätigen) envoie la liste lue, le motif, le stand, le résumé chiffré ; PT409 → « bitte neu laden » ;
//      « Zurücksetzen » sur la version qui « gilt » ; aucun nom de personne dans le DOM
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { VERTEILUNG_1204, VERTEILUNG_SCHALTER, zwillingVerteilungAn, verteilungDarf, verteilungAnwenden, verteilungStatisch, VERTEILUNG_TEXT as T } from "../zwillingVerteilung.js";
import { verteilungSimulieren } from "../zwillingVerteilungSim.js";
import VerteilungKarte from "../components/VerteilungKarte.jsx";
import KAT from "../../../lib/zwilling/katalogModelle-1204.gen.json";

const RACINE = process.cwd();
const lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
const MIG = lies("supabase/migrations/20261204200500_netz_verteilung.sql");
const KLASSEN = lies("supabase/migrations/20261202000480_netz_schutz_erweitert.sql");
const PROD = JSON.parse(lies("src/lib/zwilling/__tests__/fixtures/ablaeufe-prod-20261128-schutz.json")).ablaeufe;
const art = (a) => VERTEILUNG_1204.filter((e) => e.art === a);

describe("① la liste fermée", () => {
  it("contenu : 18 + 1 + 9 + 17 + 2 ; ids uniques ; décisions M10", () => {
    expect([art("schritt").length, art("einstufung").length, art("aufgabe").length, art("vertretung").length, art("abteilung").length]).toEqual([18, 1, 9, 17, 2]);
    expect(new Set(VERTEILUNG_1204.map((e) => e.id)).size).toBe(VERTEILUNG_1204.length);
    const s = Object.fromEntries(art("schritt").map((e) => [`${e.ablauf_id}#${e.nr}`, e]));
    expect(s["ln_anforderung#4"]).toBeUndefined();
    expect([s["fahrzeug#3"].nach, s["fahrzeug#2"].nach]).toEqual(["lager_fuhrpark", "lager_fuhrpark"]);
    expect(art("schritt").filter((e) => e.von === "einsatzleitung")).toHaveLength(11);
    expect(art("aufgabe").filter((e) => e.aktion === "verschieben").map((e) => [e.funktion_id, e.position, e.nach]))
      .toEqual([["einsatzleitung", 9, "fuhrpark_uebergabe"], ["qm", 4, "lager_fuhrpark"]]);
    expect(art("aufgabe").filter((e) => e.aktion === "entfaellt").map((e) => `${e.funktion_id}#${e.position}`).sort())
      .toEqual(["lager_fuhrpark#2", "lager_fuhrpark#3", "material_logistik#3", "rechnung_unterkunft#4", "steuer#10", "steuer#9", "verwaltung#5"]);
    expect(art("abteilung").map((e) => [e.funktion_id, e.rolle])).toEqual([["projekt_altlasten_steuer", "projektmanager"], ["ausschreibung_qm", "qm"]]);
    expect(art("vertretung").filter((e) => e.ausnahme).map((e) => [e.funktion_id, e.ausnahme.schritt, e.ausnahme.an]))
      .toEqual([["einsatzleitung", "sicherungsplan#2", "geschaeftsfuehrung"], ["buchhaltung", "eingangsrechnung#3", "geschaeftsfuehrung"]]);
    expect(art("vertretung").find((e) => e.funktion_id === "einsatzleitung").vertreten_durch).toBe("sicherung");
  });
  it("Lohn : aucune étape ni Aufgabe de personal_lohn ; geld reste geld (sauf U-liste) ; titres 1–120, Frist absente (inchangée)", () => {
    for (const e of [...art("schritt"), ...art("einstufung"), ...art("aufgabe")]) {
      expect([e.von, e.nach, e.funktion_id, e.bleibt && e.bleibt.funktion_id], e.id).not.toContain("personal_lohn");
    }
    const U = ["material_verlust#2", "mietmaterial#3", "tank_kontrolle#2"];
    for (const e of art("schritt")) {
      expect(e.titel_nachher.length, e.id).toBeGreaterThan(0); expect(e.titel_nachher.length, e.id).toBeLessThanOrEqual(120);
      expect("frist_werktage" in e).toBe(false);
      expect(e.klasse, e.id).not.toBe("paie");
      if (!U.includes(`${e.ablauf_id}#${e.nr}`)) expect(e.klasse_nachher, e.id).toBe(e.klasse);
    }
    expect(art("schritt").filter((e) => e.klasse !== e.klasse_nachher).map((e) => `${e.ablauf_id}#${e.nr}:${e.klasse_nachher}`).sort())
      .toEqual(["material_verlust#2:plan", "mietmaterial#3:plan", "tank_kontrolle#2:plan"]);
    expect(art("einstufung").map((e) => [`${e.ablauf_id}#${e.nr}`, e.klasse, e.klasse_nachher])).toEqual([["material_qr#3", "geld", "frei"]]);
  });
  it("« avant » = la fixture prod (fonction, titre) et la classe posée par 20261202000480", () => {
    const P = new Map(PROD.flatMap((a) => a.schritte.map((s, i) => [`${a.id}#${s.nr ?? i + 1}`, s])));
    for (const e of [...art("schritt"), ...art("einstufung")]) {
      const k = `${e.ablauf_id}#${e.nr}`;
      expect(P.get(k).funktion_id, k).toBe(e.von || e.funktion_id);
      expect(P.get(k).titel, k).toBe(e.titel_vorher || e.titel);
      const m = KLASSEN.match(new RegExp(`\\('schritt', '${k}', '([a-z]+)'`));
      expect(m && m[1], k).toBe(e.klasse);
    }
  });
  it("client = serveur à l'octet : la liste de netz_verteilung_liste() dans la migration", () => {
    const sql = MIG.match(/select \$j\$([\s\S]*?)\$j\$::jsonb;/)[1];
    expect(JSON.parse(sql)).toEqual(JSON.parse(JSON.stringify(VERTEILUNG_1204)));
    expect(sql).toBe(`[\n${VERTEILUNG_1204.map((e) => `    ${JSON.stringify(e)}`).join(",\n")}\n  ]`);
  });
  it("aucun titre complet d'Aufgabe qui porterait un nom : les débuts seulement (sans parenthèse)", () => {
    for (const e of art("aufgabe")) expect(e.titel_anfang, e.id).not.toMatch(/[()·]/);
  });
});

describe("② le jumeau = l'analyse", () => {
  const r = verteilungSimulieren(KAT.modelle);
  it("statique par fonction (étapes, Abläufe, Σ Frist, départs)", () => {
    const st = (x) => Object.fromEntries(Object.entries(x).map(([f, z]) => [f, [z.schritte, z.ablaeufe, z.fristSumme, z.ersteSchritte]]));
    expect(st(r.vorher.statisch).einsatzleitung).toEqual([38, 35, 48, 11]);
    expect(st(r.nachher.statisch)).toMatchObject({ einsatzleitung: [27, 26, 39, 9], verwaltung: [19, 13, 41, 6], lager_fuhrpark: [10, 6, 26, 2],
      rechnung_unterkunft: [21, 13, 49, 3], qm: [15, 10, 43, 4], sicherung: [10, 8, 23, 2], tank_ln: [17, 12, 34, 4], material_logistik: [12, 7, 22, 3],
      fuhrpark_uebergabe: [20, 13, 21, 5], buchhaltung: [26, 23, 72, 1], ln_ausgang: [11, 9, 15, 2], personal_lohn: [17, 13, 61, 3], steuer: [7, 7, 31, 0],
      rechnungswesen: [12, 8, 33, 3], bilanz_eingang: [11, 11, 31, 1], projekt_altlasten_steuer: [9, 4, 42, 3], ausschreibung_qm: [7, 4, 27, 2] });
    expect(st(r.nachher.statisch).personal_lohn).toEqual(st(r.vorher.statisch).personal_lohn);
    expect(r.abweichend).toEqual([]);
  });
  it("cascades, absence de l'Einsatzleitung, deux semaines, ausfallWirkung", () => {
    expect([r.vorher.signale, r.vorher.schritteGeplant, r.vorher.last.einsatzleitung, r.vorher.anteilProzentEL]).toEqual([72, 839, 141, 16.8]);
    expect([r.nachher.schritteGeplant, r.nachher.last.einsatzleitung, r.nachher.anteilProzentEL]).toEqual([839, 84, 10]);
    expect(r.nachher.last).toMatchObject({ qm: 105, fuhrpark_uebergabe: 94, buchhaltung: 85, verwaltung: 75, rechnung_unterkunft: 63, lager_fuhrpark: 55,
      tank_ln: 51, bilanz_eingang: 35, ln_ausgang: 33, personal_lohn: 31, sicherung: 31, material_logistik: 30, rechnungswesen: 25, ausschreibung_qm: 18,
      steuer: 15, projekt_altlasten_steuer: 9 });
    expect([r.vorher.ausfallEL, r.nachher.ausfallEL]).toEqual([{ blockiert: 63, signale: 57, realisiert: 176 }, { blockiert: 44, signale: 39, realisiert: 289 }]);
    expect([r.vorher.fenster.wartendeSchritte, r.vorher.fenster.verschiebungWerktage, r.nachher.fenster.wartendeSchritte, r.nachher.fenster.verschiebungWerktage]).toEqual([58, 430, 37, 272]);
    expect([r.vorher.fensterVorher.wartendeSchritte, r.vorher.fensterVorher.verschiebungWerktage, r.nachher.fensterVorher.wartendeSchritte, r.nachher.fensterVorher.verschiebungWerktage]).toEqual([35, 141, 12, 49]);
    expect([r.vorher.wirkungEL, r.nachher.wirkungEL, r.vorher.wirkungFU, r.nachher.wirkungFU]).toEqual([
      { ablaeufe: 35, schritteDahinter: 101 }, { ablaeufe: 26, schritteDahinter: 82 }, { ablaeufe: 13, schritteDahinter: 39 }, { ablaeufe: 13, schritteDahinter: 37 }]);
    expect([r.vorher.ausfallFU, r.nachher.ausfallFU]).toEqual([{ blockiert: 32, signale: 31, realisiert: 522 }, { blockiert: 39, signale: 32, realisiert: 520 }]);
  });
  it("le résumé envoyé au serveur : des nombres, ≤ 4 000 signes ; verteilungAnwenden sur les titres prod : 18, rien d'abweichend", () => {
    expect(r.ergebnis).toMatchObject({ art: "verteilung", el_schritte: [38, 27], el_last: [141, 84], el_ausfall_blockiert: [63, 44], el_2wochen_wartend: [58, 37], abweichend: 0 });
    expect(JSON.stringify(r.ergebnis).length).toBeLessThan(4000);
    const mit = PROD.map((a) => ({ id: a.id, schritte: a.schritte.map((s, i) => ({ nr: s.nr ?? i + 1, funktion_id: s.funktion_id, titel: s.titel, frist_werktage: 1 })) }));
    const n = verteilungAnwenden(mit);
    expect(n.abweichend).toEqual([]);
    expect(verteilungStatisch(n.modelle).einsatzleitung.schritte).toBe(verteilungStatisch(mit).einsatzleitung.schritte - 11);
  });
  it("mesure : la simulation complète (avant + après) < 1 s", () => {
    const t = performance.now(); verteilungSimulieren(KAT.modelle); const ms = performance.now() - t;
    expect(ms).toBeLessThan(1000);
  });
});

describe("③ la clé", () => {
  it("absente, « aus », « AN », sans tagesbericht:netz : AUS ; Leitung seule", () => {
    const k = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an" };
    for (const [karte, w] of [[k, false], [{ ...k, [VERTEILUNG_SCHALTER]: "aus" }, false], [{ ...k, [VERTEILUNG_SCHALTER]: "AN" }, false],
      [{ ...k, "tagesbericht:netz": "aus", [VERTEILUNG_SCHALTER]: "an" }, false], [{ ...k, [VERTEILUNG_SCHALTER]: "an" }, true]]) {
      schalterLeserSetzen(() => karte);
      try { expect(zwillingVerteilungAn(), JSON.stringify(karte)).toBe(w); } finally { schalterLeserSetzen(null); }
    }
    expect(verteilungDarf("chefin")).toBe(true);
    for (const d of ["verwaltung", "einsatzleiter", "lohn", "qm", "fuhrpark", undefined]) expect(verteilungDarf(d), String(d)).toBe(false);
  });
});

describe("④ la carte (Leitung)", () => {
  const F = [{ id: "einsatzleitung", name: "Einsatzleitung" }, { id: "lager_fuhrpark", name: "Lager & Fuhrpark" }, { id: "fuhrpark_uebergabe", name: "Fuhrpark" }];
  const M = KAT.modelle.map((m) => ({ ...m, name: `Ablauf ${m.id.length}` }));
  const LESEN = { liste: JSON.parse(JSON.stringify(VERTEILUNG_1204)), stand: "a".repeat(32), ab: "2026-12-05",
    eintraege: VERTEILUNG_1204.map((e) => ({ id: e.id, zustand: "offen" })), versionen: [], ohne_inhaber: [], vertretung_rang: true };
  const repo = (antworten = {}) => {
    const rufe = [];
    const r = (n) => async (a) => { rufe.push([n, a]); const x = antworten[n]; return typeof x === "function" ? x(a) : x; };
    return { rufe, lesen: r("lesen"), uebernehmen: r("uebernehmen"), zurueck: r("zurueck") };
  };
  const knopf = (r, w) => r.finde((k) => k.tag === "button" && k.props["data-verteilung-geste"] === w)[0];
  beforeEach(() => { zuruecksetzen(); globalThis.window = { addEventListener() {}, removeEventListener() {} }; });
  afterEach(() => { abbauen(); delete globalThis.window; });

  it("repliée : rien lu, rien calculé ; « Anzeigen » = UNE lecture ; « Simulieren » 0 appel ; avant / après par fonction", async () => {
    const rp = repo({ lesen: LESEN });
    const el = createElement(VerteilungKarte, { modelle: M, funktionen: F, repo: rp });
    let r = zeichnen(el);
    expect(rp.rufe).toEqual([]);
    expect(r.finde((k) => k.props && k.props["data-verteilung"] === "daten")).toHaveLength(0);
    await knopf(r, "anzeigen").props.onClick(); r = zeichnen(el);
    expect(rp.rufe.map(([n]) => n)).toEqual(["lesen"]);
    expect(knopf(r, "uebernehmen").props.disabled).toBe(true);   // pas sans simulation
    expect(knopf(r, "zuruecksetzen")).toBeUndefined();
    await knopf(r, "simulieren").props.onClick(); r = zeichnen(el);
    expect(rp.rufe).toHaveLength(1);
    const el38 = r.finde((k) => k.props && k.props["data-verteilung-funktion"] === "einsatzleitung")[0];
    expect(r.text(el38)).toContain("38 → 27");
    expect(r.text(el38)).toContain("141 → 84");
    expect(r.text(r.finde((k) => k.props && k.props["data-verteilung-zahl"] === "ausfall")[0])).toContain("63 → 44");
    expect(r.text(r.finde((k) => k.props && k.props["data-verteilung-zahl"] === "fenster")[0])).toContain("58 → 37");
    expect(r.allesText()).toContain(T.titel);
    expect(knopf(r, "uebernehmen").props.disabled).toBe(false);
    // cibles ≥ 44 px : chaque bouton porte la hauteur du thème (--tap)
    for (const b of r.finde((k) => k.tag === "button")) expect(b.props.style && b.props.style.minHeight, b.props["data-verteilung-geste"]).toBe("var(--tap)");
  });
  it("« Übernehmen » : Bestätigen, puis la liste lue, le motif, le stand, le résumé chiffré ; relit ; « Zurücksetzen » sur la version qui gilt", async () => {
    const NACH = { ...LESEN, stand: "b".repeat(32), eintraege: VERTEILUNG_1204.map((e) => ({ id: e.id, zustand: "uebernommen" })),
      versionen: [{ version: 1, art: "uebernehmen", gilt: true }] };
    let lesungen = 0;
    const rp = repo({ lesen: () => (lesungen++ === 0 ? LESEN : NACH), uebernehmen: { version: 1 }, zurueck: { version: 2 } });
    const el = createElement(VerteilungKarte, { modelle: M, funktionen: F, repo: rp });
    let r = zeichnen(el);
    await knopf(r, "anzeigen").props.onClick(); r = zeichnen(el);
    await knopf(r, "simulieren").props.onClick(); r = zeichnen(el);
    knopf(r, "uebernehmen").props.onClick(); r = zeichnen(el);
    expect(r.allesText()).toContain(T.frage_titel);
    expect(rp.rufe.map(([n]) => n)).toEqual(["lesen"]);   // rien avant « Ja »
    const ok = r.finde((k) => k.tag === "button" && r.text(k).includes(T.frage_ok))[0];
    await ok.props.onClick(); await ruhe(); r = zeichnen(el);
    const [, a] = rp.rufe.find(([n]) => n === "uebernehmen");
    expect(a.vorschlag).toEqual(LESEN.liste);
    expect(a.stand).toBe(LESEN.stand);
    expect(a.grund).toBe(T.grund_vorschlag);
    expect(a.simulation).toMatchObject({ art: "verteilung", stand: LESEN.stand, el_schritte: [38, 27] });
    expect(rp.rufe.map(([n]) => n)).toEqual(["lesen", "uebernehmen", "lesen"]);
    expect(r.allesText()).toContain(T.uebernommen);
    expect(knopf(r, "simulieren").props.disabled).toBe(true);   // plus rien d'ouvert
    knopf(r, "zuruecksetzen").props.onClick(); r = zeichnen(el);
    const ja = r.finde((k) => k.tag === "button" && r.text(k).includes(T.zurueck_ok))[0];
    await ja.props.onClick(); await ruhe(); r = zeichnen(el);
    expect(rp.rufe.find(([n]) => n === "zurueck")[1]).toEqual({ version: 1, grund: T.grund_vorschlag });
  });
  it("PT409 → « bitte neu laden » ; aucun nom de personne dans le DOM", async () => {
    const rp = repo({ lesen: LESEN, uebernehmen: { fehler: "x", code: "40001" } });
    const el = createElement(VerteilungKarte, { modelle: M, funktionen: F, repo: rp });
    let r = zeichnen(el);
    await knopf(r, "anzeigen").props.onClick(); r = zeichnen(el);
    await knopf(r, "simulieren").props.onClick(); r = zeichnen(el);
    knopf(r, "uebernehmen").props.onClick(); r = zeichnen(el);
    await r.finde((k) => k.tag === "button" && r.text(k).includes(T.frage_ok))[0].props.onClick(); r = zeichnen(el);
    expect(r.allesText()).toContain(T.veraltet);
    // aucun nom : le DOM ne porte que les noms de fonction (Stamm), des Abläufe, des titres d'étape et les débuts d'Aufgabe de la liste
    const erlaubt = [...F.map((f) => f.name), ...M.map((m) => m.name), ...VERTEILUNG_1204.flatMap((e) => [e.titel_nachher, e.grund, e.ausnahme && e.ausnahme.grund, e.rolle]).filter(Boolean),
      ...Object.values(T)];
    const rest = erlaubt.sort((a, b) => b.length - a.length).reduce((t, x) => t.split(x).join(" "), r.allesText());
    // ce qui reste : chiffres, ponctuation, ids techniques et les petits mots de la carte — aucun mot à majuscule hors de ces sources
    const woerter = [...new Set(rest.match(/\b[A-ZÄÖÜ][a-zäöüß]{2,}\b/g) || [])].sort();
    expect(woerter.filter((w) => !["Abläufe", "Anzeigen", "Aufgabe", "Einstufung", "Geschäftsführung", "Schritt"].includes(w))).toEqual([]);
  });
});
