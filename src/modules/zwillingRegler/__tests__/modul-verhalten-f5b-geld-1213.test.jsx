// ============================================================
//  Z1 · F5b (13.12.2026) — BANC DU GROUPE « GELD » (clé zwilling:modul_verhalten_1213) : Kosten-Zuordnung,
//  Kosten je Baustelle (Controlling et Personalakte), Wirtschaftlichkeit, Defizite, et Fuhrpark (Eingänge, Fahrten,
//  Kosten je Fahrzeug). Règle pure (rouge / orange / calme), AUS = rien rendu ni lu, montage sur une ligne existante,
//  nombre de lignes des hôtes = base. Données INVENTÉES, aucune personne réelle, aucun montant de paie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
const GELESEN = { keys: [] };
vi.mock("../../../lib/storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sGet: async (k, d) => { GELESEN.keys.push(k); return d; } };
});

import * as GZ from "../verhalten/geldZwilling.js";
import * as FZG from "../verhalten/fuhrparkGeldZwilling.js";
import { postenAusHerkunft, postenAusVerwaltung, einsatzTage, kostenBis } from "../verhalten/geldZwilling.js";
import GeldZwillingPanel, { VerwaltungKostenZwilling } from "../verhalten/GeldZwilling.jsx";
import { planFahrten } from "../verhalten/fuhrparkGeldZwilling.js";
// les montants portent une espace insécable (« 3.600 € » ne se coupe pas) : le banc lit l'espace ordinaire
const N = (fn) => (...a) => { const b = fn(...a); return JSON.parse(JSON.stringify(b, (k, v) => (typeof v === "string" ? v.replace(/\u00a0/g, " ") : v))); };
const zuordnungBefund = N(GZ.zuordnungBefund), kostenBefund = N(GZ.kostenBefund), wirtschaftBefund = N(GZ.wirtschaftBefund), defizitBefund = N(GZ.defizitBefund);
const fzKostenBefund = N(FZG.fzKostenBefund), fzFahrtenBefund = N(FZG.fzFahrtenBefund), fzPostfachBefund = N(FZG.fzPostfachBefund);
import FuhrparkZwillingPanel from "../verhalten/FuhrparkZwilling.jsx";

const SCHALTER = "zwilling:modul_verhalten_1213";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
function aufBestehenderZeile(datei, stueck) {
  const t = lies(datei);
  expect(t.split(stueck).length - 1, `${datei} : ${stueck}`).toBe(1);
  const l = t.split("\n").find((x) => x.includes(stueck));
  expect(l.replace(stueck, "").replace(/\/\*[^*]*\*\//g, "").trim().length, `${datei} : ligne neuve ?`).toBeGreaterThan(5);
}
const zeilenBasis = (f) => execSync(`git show a0b5dde6bc:${f} | wc -l`, { encoding: "utf8" }).trim();
const zeilenJetzt = (f) => String(lies(f).split("\n").length - 1);
function mitClient(el) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return r(h(QueryClientProvider, { client: qc }, el));
}
beforeEach(() => { KARTE.an = new Set(); GELESEN.keys = []; });

const HEUTE = "2026-12-13";
const ein = (baustelle, datum, zaehlt = true) => ({ baustelle, datum, zaehlt });
const tage = (bs, von, n, schritt = 1) => Array.from({ length: n }, (_, i) => { const d = new Date(`${von}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + i * schritt); return ein(bs, d.toISOString().slice(0, 10)); });

describe("① statzuord — Kosten-Zuordnung vorgeschlagen", () => {
  const kp = (id, x) => ({ id, kategorie: "unterkunft", bezeichnung: `Position ${id} (erfunden)`, betrag: 100, datum: "2026-12-10", status: "vorschlag", vorschlag: { baustelle: "Baustelle Nord", label: "Baustelle Nord" }, zielBaustelle: "Baustelle Nord", ...x });
  it("rouge : sans Baustelle ; orange : ancien ; une position Lohn ou décidée n'entre pas", () => {
    const b = zuordnungBefund({ heute: HEUTE, liste: [
      kp("a"), kp("b", { datum: "2026-11-01" }), kp("c", { vorschlag: { offen: true, label: "Direkt gewünscht — Baustelle fehlt" }, zielBaustelle: null }),
      kp("d", { status: "bestaetigt" }), kp("e", { kategorie: "lohn" }),
    ] });
    expect(b.titel).toBe("3 Kosten-Zuordnungen vorgeschlagen — 1 ohne Baustelle");
    expect(b.zeilen.map((z) => z.ton)).toEqual(["rot", "orange", "info"]);
    expect(b.zeilen[0].grund).toMatch(/Baustelle fehlt/);
    expect(b.zeilen[1].klein).toMatch(/wartet seit 42 Tagen/);
    expect(b.zahlen.map((z) => z.n)).toEqual([3, 1, "300 €"]);
  });
  it("calme : rien d'ouvert", () => {
    expect(zuordnungBefund({ liste: [kp("d", { status: "bestaetigt" })] }).ruhig).toBe(true);
  });
});

describe("② statkosten / kosten — Kosten je Baustelle, gemessen und vorhergesagt", () => {
  const einsaetze = [...tage("Nord", "2026-12-01", 10), ...tage("Nord", "2026-12-15", 5), ...tage("West", "2026-12-01", 10), ...tage("West", "2026-12-15", 4),
    ...tage("Süd", "2026-12-01", 10), ...tage("Süd", "2026-12-16", 2), ...tage("Teuer", "2026-12-01", 2), ...tage("Teuer", "2026-12-20", 3), ...tage("Neu", "2026-12-18", 3)];
  const posten = [{ baustelle: "Nord", datum: "2026-12-05", betrag: 500 }, { baustelle: "West", datum: "2026-12-05", betrag: 400 }, { baustelle: "Süd", datum: "2026-12-05", betrag: 600 },
    { baustelle: "Teuer", datum: "2026-12-02", betrag: 1000 }, { baustelle: "Alt", datum: "2026-12-10", betrag: 300 }, { baustelle: "Nord", datum: "2027-01-05", betrag: 999 }];
  it("projection : coût par jour mesuré × jours planifiés ; rouge (double du Schnitt), orange (coûts sans plan), info (pas mesuré)", () => {
    const b = kostenBefund({ posten, einsaetze, heute: HEUTE, von: "2026-12-01" });
    const z = Object.fromEntries(b.zeilen.map((x) => [x.wer, x]));
    expect(z.Teuer.ton).toBe("rot"); expect(z.Teuer.grund).toMatch(/500 € je Einsatztag — mehr als doppelt/);
    expect(z.Alt.ton).toBe("orange"); expect(z.Neu.ton).toBe("info"); expect(z.Neu.was).toMatch(/noch keine Kosten eingetragen/);
    expect(z.Nord.ton).toBe("ok"); expect(z.Nord.grund).toBe("Prognose aus 50 € je Einsatztag × 5 geplante Tage"); expect(z.Nord.was).toBe("gemessen 500 € · Prognose 250 €");
    expect(b.sub).toMatch(/Prognose aus den gemessenen Kosten je Einsatztag/);
    expect(b.zahlen[0].n).toBe("2.800 €");
  });
  it("calme : rien ; une Herkunft Lohn ou estimée et une position Verwaltung Lohn sont écartées", () => {
    expect(kostenBefund({ posten: [], einsaetze: [], heute: HEUTE, von: "2026-12-01" }).ruhig).toBe(true);
    expect(postenAusHerkunft([{ baustelle: "Nord", herkunft: [{ spalte: "unterkunft", datum: "2026-12-01", betrag: 10 }, { spalte: "lohn", kategorie: "lohn", betrag: 99 }, { quelle: "schaetzung", betrag: 5 }] }])).toEqual([{ baustelle: "Nord", datum: "2026-12-01", betrag: 10 }]);
    expect(postenAusVerwaltung([{ baustelle: "Nord", kategorie: "verpflegung", betrag: 20, datum: "2026-12-02" }, { baustelle: "Nord", kategorie: "lohn", betrag: 1 }, { kategorie: "schulung", betrag: 3 }])).toHaveLength(1);
  });
  it("les Einsätze storniert ne comptent pas", () => {
    const { mess, plan } = einsatzTage([ein("A", "2026-12-01"), ein("A", "2026-12-02", false), ein("A", "2026-12-20")], { von: "2026-12-01", bis: HEUTE, heute: HEUTE });
    expect(mess.get("A").size).toBe(1); expect(plan.get("A").size).toBe(1);
  });
});

describe("③ rentab — Wirtschaftlichkeit je Baustelle, gemessen und vorhergesagt", () => {
  const einsaetze = [...tage("Nord", "2026-12-01", 10), ...tage("Nord", "2026-12-15", 5), ...tage("West", "2026-12-01", 10), ...tage("West", "2026-12-15", 4), ...tage("Ohne", "2026-12-01", 2), ...tage("Ohne", "2026-12-16", 2)];
  const zeilen = [
    { baustelle: "Nord", erloes: 10000, kosten: 8000, kostenJeTag: { "2026-12-05": 8000, "2027-01-10": 5000 } },
    { baustelle: "West", erloes: 4000, kosten: 6000, kostenJeTag: { "2026-12-05": 6000 } },
    { baustelle: "Ohne", erloes: 0, kosten: 500, erloesFehlt: true, kostenJeTag: { "": 500 } },
  ];
  it("rouge : prévision négative ; orange : coûts sans Erlös ; ok : prévision dite avec sa base", () => {
    const b = wirtschaftBefund({ zeilen, einsaetze, heute: HEUTE, von: "2026-12-01", bis: "2026-12-31" });
    const z = Object.fromEntries(b.zeilen.map((x) => [x.wer, x]));
    expect(z.West.ton).toBe("rot"); expect(z.West.grund).toBe("Prognose: -800 € in 8 Wochen (4 geplante Tage)");
    expect(z.Ohne.ton).toBe("orange");
    expect(z.Nord.ton).toBe("ok"); expect(z.Nord.grund).toBe("Prognose 1.000 € · Marge 20 %");
    expect(z.Nord.warum.join(" ")).toMatch(/Je Einsatztag: Erlös 1.000 € − Kosten 800 €/);
    expect(b.titel).toBe("1 Baustelle laut Prognose im Minus");
    expect(JSON.stringify(b)).not.toMatch(/Lohn \d/);
    expect(kostenBis(zeilen[0], HEUTE)).toBe(8000);
  });
  it("calme : aucune Baustelle ; profil sans Lohn : le sous-titre le dit", () => {
    expect(wirtschaftBefund({ zeilen: [], heute: HEUTE }).ruhig).toBe(true);
    expect(wirtschaftBefund({ zeilen, einsaetze, heute: HEUTE, von: "2026-12-01", ohneLohn: true }).sub).toMatch(/Ohne Lohnkosten/);
  });
});

describe("④ defizit — Defizite mit ihrer Ursache in der Kette", () => {
  const z = (baustelle, x) => ({ baustelle, erloes: 1000, tage: 10, kosten: 800, kraftstoff: 80, material: 80, unterkunft: 80, kfz: 0, sonstigeRest: 0, pauschalUmlage: 80, gewinn: 200, marge: 20, ...x });
  it("rouge : cause Erlös ou Kostenposten ; orange : Rechnung fehlt ; Lohn manquant : info sans montant", () => {
    const b = defizitBefund({ zeilen: [z("A"), z("B"), z("Billig", { erloes: 500, gewinn: -300, marge: -60, defizit: true }),
      z("Hotel", { erloes: 1000, kosten: 1200, unterkunft: 600, gewinn: -200, marge: -20, defizit: true }), z("Offen", { erloes: 0, erloesFehlt: true, gewinn: -800 }), z("OhneLohn", { lohnkostenFehlen: true })] });
    const m = Object.fromEntries(b.zeilen.map((x) => [x.wer, x]));
    expect(m.Billig.ton).toBe("rot"); expect(m.Billig.tag).toBe("Erlös"); expect(m.Billig.grund).toBe("Ursache: Erlös je Einsatztag 50 € — Schnitt 100 €");
    expect(m.Hotel.tag).toBe("Unterkunft"); expect(m.Hotel.grund).toBe("Ursache: Unterkunft 50 % der Kosten — Schnitt 10 %");
    expect(m.Offen.ton).toBe("orange"); expect(m.OhneLohn.ton).toBe("info"); expect(m.OhneLohn.was).toBe("Lohn nicht hinterlegt");
    expect(b.zahlen.map((x) => x.n)).toEqual([2, "500 €", 1]);
  });
  it("calme : aucune Baustelle im Minus", () => {
    expect(defizitBefund({ zeilen: [z("A")] }).ruhig).toBe(true);
  });
});

describe("⑤ Fuhrpark — Kosten je Fahrzeug, Fahrten gegen den Plan, Eingänge", () => {
  const FZ = [{ id: "f1", kennzeichen: "XX-AA 1" }, { id: "f2", kennzeichen: "XX-AA 2" }, { id: "f3", kennzeichen: "XX-AA 3" }, { id: "f4", kennzeichen: "XX-AA 4" }, { id: "f5", kennzeichen: "XX-AA 5" }];
  const MA = [{ id: "m1", name: "Person A (erfunden)" }, { id: "m2", name: "Person B (erfunden)" }, { id: "m3", name: "Person C (erfunden)" }, { id: "m4", name: "Person D (erfunden)" }];
  const ZU = [{ fahrzeugId: "f1", mitarbeiterId: "m1", von: "2026-01-01" }, { fahrzeugId: "f2", mitarbeiterId: "m2", von: "2026-01-01" }, { fahrzeugId: "f3", mitarbeiterId: "m3", von: "2026-01-01" }, { fahrzeugId: "f4", mitarbeiterId: "m4", von: "2026-01-01" }];
  const fahrt = (id, name, datum, x = {}) => ({ id, name, datum, baustelle: "Baustelle Nord", auto: true, zaehlt: true, ...x });
  const plan = planFahrten({ fahrzeuge: FZ, mitarbeiter: MA, zuordnungen: ZU, einsaetze: [
    ...["01", "02", "03", "04"].map((d) => fahrt(`a${d}`, "Person A (erfunden)", `2026-12-${d}`)), fahrt("a20", "Person A (erfunden)", "2026-12-20"),
    ...["01", "02", "03", "04"].map((d) => fahrt(`b${d}`, "Person B (erfunden)", `2026-12-${d}`)), fahrt("b20", "Person B (erfunden)", "2026-12-20"),
    ...["01", "02", "03", "04"].map((d) => fahrt(`c${d}`, "Person C (erfunden)", `2026-12-${d}`)), fahrt("c20", "Person C (erfunden)", "2026-12-21"),
    fahrt("d01", "Person D (erfunden)", "2026-12-01"), fahrt("d20", "Person D (erfunden)", "2026-12-22"), fahrt("x1", "Person A (erfunden)", "2026-12-10", { auto: false }),
  ] });
  it("fzkosten : rouge (double du Schnitt), orange (coûte sans plan), projection dite", () => {
    const kfz = [{ fahrzeugId: "f1", betrag: 400, datum: "2026-06-01" }, { fahrzeugId: "f2", betrag: 400, datum: "2026-06-01" }, { fahrzeugId: "f3", betrag: 400, datum: "2026-06-01" },
      { fahrzeugId: "f4", betrag: 1000, datum: "2026-06-01" }, { fahrzeugId: "f5", betrag: 300, datum: "2026-11-01" }, { fahrzeugId: "", betrag: 50, datum: "2026-11-01" }];
    const b = fzKostenBefund({ fahrzeuge: FZ, kfzKosten: kfz, ereignisse: [{ fahrzeugId: "f1", kosten: 100, datum: "2026-10-01" }], plan, heute: HEUTE });
    const m = Object.fromEntries(b.zeilen.map((x) => [x.wer, x]));
    expect(m["XX-AA 4"].ton).toBe("rot"); expect(m["XX-AA 5"].ton).toBe("orange");
    expect(m["XX-AA 1"].grund).toBe("Prognose aus 125 € je Einsatztag × 1 geplante Tage"); expect(m["XX-AA 1"].was).toBe("Kfz-Kosten 500 € · Prognose 125 €");
    expect(b.sub).toMatch(/50 € Flottenkosten ohne Fahrzeug/);
    expect(fzKostenBefund({ fahrzeuge: FZ, kfzKosten: [], plan: [], heute: HEUTE }).ruhig).toBe(true);
  });
  it("fzfahrten : autre véhicule, Fahrt sans Schicht, plan sans auto → orange ; le reste passe", () => {
    const A = (id, fahrzeugId, schichtId, x = {}) => ({ id, status: "angenommen", fahrzeugId, schichtId, name: "Person A (erfunden)", schichtInfo: { datum: "2026-12-02" }, createdAt: "2026-12-02T08:00:00Z", ...x });
    const b = fzFahrtenBefund({ fahrzeuge: FZ, plan, heute: HEUTE, anfragen: [A("k1", "f1", "a01"), A("k2", "f5", "a02"), A("k3", "f1", null), A("k4", "f1", "x1"), A("k5", "f1", "a03", { status: "eingereicht" })] });
    expect(b.zahlen.map((x) => x.n)).toEqual([1, 3, 11]);
    expect(b.zeilen.map((x) => x.grund).sort()).toEqual(["Anderes Fahrzeug als geplant (Plan: XX-AA 1)", "Fahrt ohne Schicht im Plan", "Im Plan ohne Auto — Fahrt mit XX-AA 1 erfasst"]);
    const ruhig = fzFahrtenBefund({ fahrzeuge: FZ, plan, heute: HEUTE, anfragen: [A("k1", "f1", "a01")] });
    expect(ruhig.ruhig).toBe(true); expect(ruhig.ruhigText).toMatch(/Alle 1 erfassten Fahrten/);
  });
  it("fzpostfach : Pflichtpapier fehlt (rouge), Rechnung sans Kfz-Kosten (orange), Eingang neu (info) ; calme", () => {
    const voll = (id) => [{ id: `${id}s`, fahrzeugId: id, art: "fahrzeugschein", ts: "2026-01-01T00:00:00Z" }, { id: `${id}v`, fahrzeugId: id, art: "versicherung", ts: "2026-01-01T00:00:00Z" }];
    const doks = [...voll("f1"), ...voll("f2"), ...voll("f3"), { id: "d4", fahrzeugId: "f4", art: "fahrzeugschein", ts: "2026-01-01T00:00:00Z" },
      { id: "r1", fahrzeugId: "f2", art: "rechnung", titel: "Werkstatt (erfunden)", ts: "2026-12-01T09:00:00Z" }, { id: "n1", fahrzeugId: "f3", art: "tuev", titel: "HU-Bericht", ts: "2026-12-12T09:00:00Z" }];
    const b = fzPostfachBefund({ fahrzeuge: FZ, dokumente: doks, kfzKosten: [], plan, heute: HEUTE });
    expect(b.zeilen.map((x) => [x.wer, x.ton])).toEqual([["XX-AA 4", "rot"], ["XX-AA 2", "orange"], ["XX-AA 3", "info"]]);
    expect(b.zeilen[0].grund).toBe("Versicherung fehlt im Postfach");
    expect(fzPostfachBefund({ fahrzeuge: FZ, dokumente: doks, kfzKosten: [{ fahrzeugId: "f2", datum: "2026-12-02", betrag: 90 }], plan, heute: HEUTE }).zeilen.map((x) => x.wer)).toEqual(["XX-AA 4", "XX-AA 3"]);
    expect(fzPostfachBefund({ fahrzeuge: FZ, dokumente: [], plan: [], heute: HEUTE }).ruhig).toBe(true);
  });
});

describe("⑥ AUS = l'écran d'hier ; AN = le panneau ; montage sur des lignes existantes", () => {
  const RENTAB = { res: { zeilen: [{ baustelle: "Nord", erloes: 100, kosten: 200, gewinn: -100, marge: -100, defizit: true, tage: 1, kostenJeTag: { "2026-12-01": 200 } }] }, geld: { all: [] } };
  it("Controlling : AUS rien, AN le panneau de la vue ; vue étrangère rien", () => {
    for (const view of ["statzuord", "statkosten", "rentab", "defizit"]) expect(r(h(GeldZwillingPanel, { view, rentab: RENTAB, zuordnung: [] }))).toBe("");
    expect(r(h(GeldZwillingPanel, { an: true, view: "defizit", rentab: RENTAB }))).toContain("im Minus");
    expect(r(h(GeldZwillingPanel, { an: true, view: "statzuord", zuordnung: [] }))).toContain("Alle Kostenpositionen sind zugeordnet");
    expect(r(h(GeldZwillingPanel, { an: true, view: "rentab", rentab: RENTAB, heute: HEUTE }))).toContain("Zwilling · Wirtschaftlichkeit");
    expect(r(h(GeldZwillingPanel, { an: true, view: "statkosten", rentab: RENTAB, heute: HEUTE }))).toContain("Keine Kosten mit Baustelle");
    expect(r(h(GeldZwillingPanel, { an: true, view: "lohn", rentab: RENTAB }))).toBe("");
    KARTE.an.add(SCHALTER);
    expect(r(h(GeldZwillingPanel, { view: "defizit", rentab: RENTAB }))).toContain("im Minus");
  });
  it("Personalakte · Kosten : AUS rien ; AN le panneau ; rien lu", () => {
    const vw = { kostenPositionen: [{ baustelle: "Nord", kategorie: "verpflegung", betrag: 40, datum: "2026-12-01" }] };
    expect(r(h(VerwaltungKostenZwilling, { vw, weeks: [] }))).toBe("");
    expect(r(h(VerwaltungKostenZwilling, { an: true, vw, weeks: [], heute: HEUTE }))).toContain("Zwilling · Kosten je Baustelle");
    expect(GELESEN.keys).toEqual([]);
  });
  it("Fuhrpark : AUS rien ni lu ; AN le panneau des trois vues", () => {
    const fp = { fahrzeuge: [{ id: "f1", kennzeichen: "XX-AA 1" }], kfzKosten: [{ fahrzeugId: "f1", betrag: 100, datum: "2026-12-01" }], dokumente: [], zuordnungen: [], ereignisse: [] };
    for (const view of ["fzkosten", "fzpostfach", "fzfahrten"]) expect(mitClient(h(FuhrparkZwillingPanel, { view, fp, data: { weeks: [] } }))).toBe("");
    expect(GELESEN.keys).toEqual([]);
    expect(mitClient(h(FuhrparkZwillingPanel, { an: true, view: "fzkosten", fp, data: { weeks: [] }, heute: HEUTE }))).toContain("Zwilling · Kosten je Fahrzeug");
    expect(r(h(FuhrparkZwillingPanel, { an: true, view: "fzpostfach", fp, data: { weeks: [] }, heute: HEUTE }))).toContain("Fahrzeugschein und Versicherung");
    expect(mitClient(h(FuhrparkZwillingPanel, { an: true, view: "fzfahrten", fp, data: { weeks: [] }, heute: HEUTE }))).toBe("");   // le Leitstand pas encore lu : rien d'inventé
  });
  // 24.12.2026 : 543fa3d424b (Statistik-Gegenprobe) dit la répartition des Pauschalen par une fonction commune (pauschalZusatz) : cinq lignes deviennent trois, deux de moins. Tout autre écart reste rouge.
  const WENIGER = Object.freeze({ "src/modules/statistik/components/StatistikBereich.jsx": -7 });   // + 3 : 350cb8d81f3, « Zur Quelle » de Wily ouvre le bon mois (zielWunsch, 26.12.) ; -2 bis zug32 ; + 1 : 8f798c3edf1, « Welche Kosten fehlen? » (24.12) ; - 9 : die offenen Kosten zählt offeneKosten1225.js (Z1, 25.12.)
  it("montage : sur des lignes existantes, nombre de lignes des hôtes = base", () => {
    aufBestehenderZeile("src/modules/statistik/components/StatistikBereich.jsx", "<GeldZwillingPanel view={view} rentab={rentab} zuordnung={suchZuordnung} periode={periode} anker={anker} drole={drole} goto={goto} weeks={data.weeks} alleKosten={st.alleKosten} />");   // Z2 24.12 : statistik:zahl_oeffnet_1224
    aufBestehenderZeile("src/modules/statistik/components/StatistikBereich.jsx", 'import GeldZwillingPanel from "../../zwillingRegler/verhalten/GeldZwilling.jsx";');
    aufBestehenderZeile("src/modules/verwaltung/components/VerwaltungBereich.jsx", "<VerwaltungKostenZwilling vw={vw} weeks={weeks} drole={rolle} goto={goto} />");
    aufBestehenderZeile("src/modules/verwaltung/components/VerwaltungBereich.jsx", 'import { VerwaltungKostenZwilling } from "../../zwillingRegler/verhalten/GeldZwilling.jsx";');
    for (const f of ["src/modules/statistik/components/StatistikBereich.jsx", "src/modules/verwaltung/components/VerwaltungBereich.jsx", "src/modules/fuhrpark/components/FuhrparkBereich.jsx"]) expect(+zeilenJetzt(f), f).toBe(+zeilenBasis(f) + (WENIGER[f] || 0));
    expect(lies("src/modules/fuhrpark/components/FuhrparkBereich.jsx")).not.toMatch(/FuhrparkGeld/);
  });
});
