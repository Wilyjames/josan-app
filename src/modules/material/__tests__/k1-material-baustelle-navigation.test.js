// K1-MATERIAL · 30.10.2026 — Inhaber-Auftrag « le Ausgabe et le Rückgabe ne
// se fait pas en pièce détachée mais Baustelle par Baustelle ».
//
// Bänke: ① Sammel-Rückgabe 1 ok + 1 defekt (Doppel-Scan-Sperre) ·
// ② Sammel-Rückgabe von QR-Einheiten (Register der Einheit) ·
// ③ Teilrückgabe / fehlt bleibt offen · ④ Gruppierung je Baustelle ·
// ⑤ offene Rückgaben: Zähler, Alter in Tagen · ⑥ Suche · ⑦ Filter ·
// ⑧ Sammel-Ausgabe · ⑨ eine Ablehnung hält die Sammel-Geste nicht an ·
// ⑩ Rechte der Türen unverändert.
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaterialVerfolgung from "../components/MaterialVerfolgung.jsx";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository } from "../repository.js";
import { artikelStand, einheitDraussen } from "../logic.js";
import { darfSchreiben } from "../../../lib/roles.js";
import {
  baustellenGruppen, baustellenZaehler, baustellenFiltern, sammelRueckgabePlan,
  sammelAusgabePlan, sammelAusfuehren, alterInTagen, SAMMEL_TUEREN, navFilter,
} from "../baustellenSicht.js";
import { _resetDemo as resetNotifications } from "../../notifications/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  resetNotifications();
});

const R = materialRepository;
const artikel = (name, bestand, extra = {}) => R.inventarSpeichern({ rolle: "material", name, kategorie: "absperrung", bestand, mindest: 0, preis: 1, ...extra });
const aus = (a, baustelle, menge, empfaenger = "Timon", extra = {}) => R.bewegungBuchen({ artikelId: a.id, typ: "ausgabe", baustelle, menge, wer: "Lager", empfaenger, ...extra });
const stand = async () => { const u = await R.uebersicht(); return u; };
const gruppen = async (now = new Date()) => { const u = await stand(); return baustellenGruppen({ ...u, weeks: [], now }); };
const bs = (gs, name) => gs.find((g) => g.baustelle === name);

describe("① Sammel-Rückgabe: 1 ok + 1 defekt derselben Position", () => {
  it("beide Buchungen gehen durch — keine falsche Doppel-Scan-Sperre", async () => {
    const a = await artikel("Leitkegel", 10);
    await aus(a, "Speyer Bf", 2);
    const plan = sammelRueckgabePlan(bs(await gruppen(), "Speyer Bf"), { [a.id]: { ok: 1, defekt: 1 } }, { wer: "Lager" });
    expect(plan.fehler).toEqual([]);
    expect(plan.buchungen).toHaveLength(2);
    const r = await sammelAusfuehren(R, plan);
    expect(r.abgelehnt.map((x) => x.fehler)).toEqual([]);
    const u = await stand();
    const st = artikelStand(u.inventar.find((x) => x.id === a.id), u.bewegungen);
    expect(st.draussen).toBe(0);
    expect(u.bewegungen.filter((b) => b.typ === "rueckgabe").map((b) => b.zustand).sort()).toEqual(["defekt", "einsatzbereit"]);
  });
  it("die echte Doppel-Buchung (gleicher Zustand) bleibt gesperrt", async () => {
    const a = await artikel("Leitkegel", 10);
    await aus(a, "Speyer Bf", 2);
    await R.bewegungBuchen({ artikelId: a.id, typ: "rueckgabe", baustelle: "Speyer Bf", menge: 1, wer: "Lager", zustand: "defekt" });
    await expect(R.bewegungBuchen({ artikelId: a.id, typ: "rueckgabe", baustelle: "Speyer Bf", menge: 1, wer: "Lager", zustand: "defekt" }))
      .rejects.toThrow(/Doppelter Scan/);
  });
});

describe("② Sammel-Rückgabe von QR-Einheiten", () => {
  it("jede Einheit kommt als Einheit zurück und kann wieder ausgegeben werden", async () => {
    const a = await artikel("Funkgerät", 5);
    await aus(a, "Mainz", 1, "Timon", { einheitNr: 1 });
    await aus(a, "Mainz", 1, "Timon", { einheitNr: 2 });
    const g = bs(await gruppen(), "Mainz");
    expect(g.positionen[0].einheiten).toEqual([1, 2]);
    const plan = sammelRueckgabePlan(g, {}, { wer: "Lager", alle: true });
    expect(plan.buchungen.map((b) => b.daten.einheitNr)).toEqual([1, 2]);
    const r = await sammelAusfuehren(R, plan);
    expect(r.abgelehnt).toEqual([]);
    const u = await stand();
    expect(einheitDraussen(a.id, 1, u.bewegungen)).toBe(false);
    expect(einheitDraussen(a.id, 2, u.bewegungen)).toBe(false);
    await expect(aus(a, "Worms", 1, "Timon", { einheitNr: 1 })).resolves.toBeTruthy();
  });
  it("defekte Einheit: gewählte Nummer geht defekt zurück, die andere ok", async () => {
    const a = await artikel("Funkgerät", 5);
    await aus(a, "Mainz", 1, "Timon", { einheitNr: 1 });
    await aus(a, "Mainz", 1, "Timon", { einheitNr: 2 });
    const g = bs(await gruppen(), "Mainz");
    const plan = sammelRueckgabePlan(g, { [a.id]: { ok: 1, defekt: 1, einheiten: [2, 1] } }, { wer: "Lager" });
    expect(plan.buchungen.map((b) => [b.daten.einheitNr, b.daten.zustand])).toEqual([[2, "einsatzbereit"], [1, "defekt"]]);
  });
});

describe("③ Teilrückgabe und „fehlt“", () => {
  it("1 von 3 zurück → 2 bleiben offen; fehlt bucht nichts", async () => {
    const a = await artikel("Bauzaun", 10);
    await aus(a, "Worms", 3);
    const plan = sammelRueckgabePlan(bs(await gruppen(), "Worms"), { [a.id]: { ok: 1, fehlt: 1 } }, { wer: "Lager" });
    expect(plan.buchungen).toHaveLength(1);
    expect(plan.buchungen[0].daten).toMatchObject({ typ: "rueckgabe", menge: 1, zustand: "einsatzbereit" });
    expect(plan.offenBleibt).toBe(2);
    await sammelAusfuehren(R, plan);
    const p = bs(await gruppen(), "Worms").positionen[0];
    expect(p.menge).toBe(2);
  });
  it("mehr als draußen ist wird abgelehnt, bevor etwas gebucht wird", async () => {
    const a = await artikel("Bauzaun", 10);
    await aus(a, "Worms", 3);
    const plan = sammelRueckgabePlan(bs(await gruppen(), "Worms"), { [a.id]: { ok: 3, defekt: 1 } });
    expect(plan.buchungen).toEqual([]);
    expect(plan.fehler[0]).toMatch(/nur 3 zurückzubuchen/);
  });
});

describe("④ Gruppierung je Baustelle", () => {
  it("je Baustelle: was dort ist, Menge und Person", async () => {
    const k = await artikel("Leitkegel", 20);
    const z = await artikel("Bauzaun", 20);
    await aus(k, "Speyer Bf", 4, "Timon");
    await aus(z, "Speyer Bf", 2, "Ayşe");
    await aus(k, "Mainz", 1, "Jonas");
    const gs = await gruppen();
    expect(gs.map((g) => g.baustelle).sort()).toEqual(["Mainz", "Speyer Bf"]);
    const sp = bs(gs, "Speyer Bf");
    expect(sp.positionen.map((p) => [p.name, p.menge, p.traeger.map((t) => t.name).join()]).sort())
      .toEqual([["Bauzaun", 2, "Ayşe"], ["Leitkegel", 4, "Timon"]]);
    expect(sp.mengeOffen).toBe(6);
    expect(sp.personen.sort()).toEqual(["Ayşe", "Timon"]);
  });
  it("Zurückgebuchtes erscheint unter seiner Baustelle, nicht mehr als offen", async () => {
    const k = await artikel("Leitkegel", 20);
    await aus(k, "Mainz", 2);
    await R.bewegungBuchen({ artikelId: k.id, typ: "rueckgabe", baustelle: "Mainz", menge: 2, wer: "Lager" });
    const g = bs(await gruppen(), "Mainz");
    expect(g.positionen).toEqual([]);
    expect(g.zurueck.map((z) => z.menge)).toEqual([2]);
  });
});

describe("⑤ offene Rückgaben: Zähler und Alter in Tagen", () => {
  it("Alter in Berliner Kalendertagen, Überfällige zuerst, Zähler", async () => {
    expect(alterInTagen("2026-10-20T10:00:00Z", new Date("2026-10-30T10:00:00Z"))).toBe(10);
    expect(alterInTagen("2026-10-30T21:30:00Z", new Date("2026-10-30T22:30:00Z"))).toBe(0);   // 22:30 → 23:30 Berlin, derselbe Tag
    expect(alterInTagen("2026-10-30T22:30:00Z", new Date("2026-10-30T23:30:00Z"))).toBe(1);   // 23:30 → 00:30 Berlin, Mitternacht dazwischen
    const k = await artikel("Leitkegel", 20);
    await aus(k, "Alt", 1);
    await aus(k, "Neu", 1);
    const u = await stand();
    // die Ausgabe auf „Alt“ liegt 9 Tage zurück
    const alt = u.bewegungen.find((b) => b.baustelle === "Alt");
    alt.ts = new Date(Date.now() - 9 * 86400000).toISOString();
    const gs = baustellenGruppen({ ...u, weeks: [], now: new Date() });
    expect(gs[0].baustelle).toBe("Alt");
    expect(gs[0].ueberfaellig).toBe(1);
    expect(gs[0].aeltesteTage).toBeGreaterThanOrEqual(8);
    const z = baustellenZaehler(gs);
    expect(z).toMatchObject({ baustellenOffen: 2, positionenOffen: 2, ueberfaellig: 1 });
  });
});

describe("⑥ Suche: Artikel, Nummer/QR, Baustelle, Person", () => {
  it("findet", async () => {
    const k = await artikel("Leitkegel", 20);
    const f = await artikel("Funkgerät", 5);
    await aus(k, "Speyer Bf", 4, "Timon");
    await aus(f, "Mainz", 1, "Jonas", { einheitNr: 3 });
    const gs = await gruppen();
    const namen = (r) => r.flatMap((g) => g.positionen.map((p) => `${g.baustelle}:${p.name}`));
    expect(namen(baustellenFiltern(gs, { suche: "kegel" }))).toEqual(["Speyer Bf:Leitkegel"]);
    expect(namen(baustellenFiltern(gs, { suche: "speyer" }))).toEqual(["Speyer Bf:Leitkegel"]);
    expect(namen(baustellenFiltern(gs, { suche: "jonas" }))).toEqual(["Mainz:Funkgerät"]);
    expect(namen(baustellenFiltern(gs, { suche: "#3" }))).toEqual(["Mainz:Funkgerät"]);
    const code = bs(gs, "Mainz").positionen[0].code;
    expect(code).toBeTruthy();
    expect(namen(baustellenFiltern(gs, { suche: code }))).toEqual(["Mainz:Funkgerät"]);
    expect(baustellenFiltern(gs, { suche: "gibtsnicht" })).toEqual([]);
  });
});

describe("⑦ Filter: Baustelle, Status, Kategorie, Zeitraum", () => {
  it("filtert", async () => {
    const k = await artikel("Leitkegel", 20);
    const b = await artikel("Laptop", 3, { kategorie: "buero_it" });
    await aus(k, "Speyer Bf", 4);
    await aus(b, "Mainz", 1);
    await aus(k, "Mainz", 2);
    await R.bewegungBuchen({ artikelId: k.id, typ: "rueckgabe", baustelle: "Mainz", menge: 2, wer: "Lager" });
    const gs = await gruppen();
    expect(baustellenFiltern(gs, { baustelle: "Mainz" }).map((g) => g.baustelle)).toEqual(["Mainz"]);
    const offen = baustellenFiltern(gs, { status: "offen" });
    expect(offen.every((g) => g.zurueck.length === 0)).toBe(true);
    const zur = baustellenFiltern(gs, { status: "zurueck" });
    expect(zur.map((g) => g.baustelle)).toEqual(["Mainz"]);
    expect(zur[0].positionen).toEqual([]);
    expect(baustellenFiltern(gs, { kategorie: "buero_it" }).flatMap((g) => g.positionen.map((p) => p.name))).toEqual(["Laptop"]);
    const heute = new Date().toISOString().slice(0, 10);
    expect(baustellenFiltern(gs, { von: "2000-01-01", bis: "2000-01-02" })).toEqual([]);
    expect(baustellenFiltern(gs, { von: heute }).length).toBe(2);
  });
});

describe("⑧ Sammel-Ausgabe auf eine Baustelle", () => {
  it("mehrere Artikel in einem Schritt, dieselbe Tür wie am Comptoir", async () => {
    const k = await artikel("Leitkegel", 20);
    const z = await artikel("Bauzaun", 20);
    const u0 = await stand();
    const plan = sammelAusgabePlan("Speyer Bf", [{ artikelId: k.id, menge: 5 }, { artikelId: z.id, menge: 2 }, { artikelId: z.id, menge: 0 }],
      { wer: "Lager", empfaenger: "Timon", inventar: u0.inventar });
    expect(plan.fehler).toEqual([]);
    expect(plan.buchungen.map((b) => b.tor)).toEqual(["bewegungBuchen", "bewegungBuchen"]);
    const r = await sammelAusfuehren(R, plan);
    expect(r.abgelehnt).toEqual([]);
    const sp = bs(await gruppen(), "Speyer Bf");
    expect(sp.positionen.map((p) => [p.name, p.menge]).sort()).toEqual([["Bauzaun", 2], ["Leitkegel", 5]]);
  });
  it("ohne Empfänger oder ohne Grund (nicht eingeplant) kein Plan", () => {
    expect(sammelAusgabePlan("X", [{ artikelId: "a", menge: 1 }], {}).fehler[0]).toMatch(/Empfänger ist Pflicht/);
    expect(sammelAusgabePlan("X", [{ artikelId: "a", menge: 1 }], { empfaenger: "T", empfaengerGeplant: false }).fehler[0]).toMatch(/Grund ist Pflicht/);
  });
});

describe("⑨ eine Ablehnung hält die Sammel-Geste nicht an", () => {
  it("die übrigen Buchungen gehen durch, die abgelehnte wird genannt", async () => {
    const k = await artikel("Leitkegel", 3);
    const z = await artikel("Bauzaun", 20);
    const u0 = await stand();
    const plan = sammelAusgabePlan("Mainz", [{ artikelId: k.id, menge: 9 }, { artikelId: z.id, menge: 2 }],
      { wer: "Lager", empfaenger: "Timon", inventar: u0.inventar });
    const r = await sammelAusfuehren(R, plan);
    expect(r.gebucht).toHaveLength(1);
    expect(r.abgelehnt.map((x) => x.fehler)).toEqual(["Diese Menge ist nicht im Lager verfügbar"]);
  });
});

describe("⑩ Rechte der Türen unverändert", () => {
  it("die Sammel-Gesten nutzen nur die bestehende Tür bewegungBuchen", async () => {
    expect(SAMMEL_TUEREN).toEqual(["bewegungBuchen"]);
    const r = await sammelAusfuehren({ verlustBuchen: () => { throw new Error("nie"); } },
      { buchungen: [{ tor: "verlustBuchen", daten: {} }] });
    expect(r.abgelehnt[0].fehler).toBe("Unbekannte Tür");
  });
  it("keine neue Tür im materialRepository", () => {
    expect(Object.keys(materialRepository).sort()).toEqual(MATERIAL_TUEREN_BASIS);
  });
  it("die Rechte-Matrix für material ist unverändert", () => {
    expect(["material", "einsatzleiter", "admin", "teamleiter", "mitarbeiter", "lohnbuero"]
      .map((r) => [r, darfSchreiben("material", r)])).toEqual(MATERIAL_RECHTE_BASIS);
  });
  it("die Sammel-Ansicht wird nur mit Schreibrecht bedienbar", () => {
    const src = readFileSync(new URL("../components/MaterialBaustellen.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/darfSchreiben\s*&&/);
  });
});


describe("⑪ die Hauptansicht zeigt das Material je Baustelle", () => {
  const ansicht = async (drole) => {
    const u = await stand();
    const mat = { ...u, inventar: u.inventar, bewegungen: u.bewegungen, rueckgaben: u.rueckgaben || [], verbrauch: u.verbrauch || [],
      vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [], refresh: () => {} };
    for (const k of Object.keys(materialRepository)) if (typeof mat[k] !== "function" && k !== "uebersicht") mat[k] = async () => {};
    return renderToStaticMarkup(createElement(MaterialVerfolgung, { mat, weeks: [], mitarbeiter: [], wer: "Lager", toast: () => {}, drole }));
  };
  it("Übersicht: je Baustelle eine Gruppe mit Zähler; Sammel-Gesten nur mit Schreibrecht", async () => {
    const k = await artikel("Leitkegel", 20);
    await aus(k, "Speyer Bf", 4, "Timon");
    await aus(k, "Mainz", 1, "Jonas");
    const html = await ansicht("material");
    expect(html).toContain('data-anker="material-je-baustelle"');
    expect((html.match(/data-anker="material-baustelle-gruppe"/g) || []).length).toBe(2);
    expect(html).toContain('data-baustelle="Speyer Bf"');
    expect(html).toContain('data-anker="material-sammel-rueckgabe-baustelle"');
    expect(html).toContain('data-anker="material-sammel-ausgabe-baustelle"');
    const nurLesen = await ansicht("teamleiter");
    expect(nurLesen).toContain('data-anker="material-je-baustelle"');
    expect(nurLesen).not.toContain('data-anker="material-sammel-rueckgabe-baustelle"');
    expect(nurLesen).not.toContain('data-anker="material-sammel-ausgabe-baustelle"');
  });
});


describe("⑫ gemeinsame Navigation (K1-NAVI) steuert die Sicht je Baustelle", () => {
  it("navFilter: Suche, Baustellen (mehrfach), Status, Kategorie, Zeitraum KW / letzte n Tage", () => {
    const f = navFilter({ suche: "kegel", kw: { jahr: 2026, kw: 44 }, filter: { baustelle: ["Mainz"], status: "offen", kategorie: "absperrung", zeitraum: "kw" } });
    expect(f).toMatchObject({ suche: "kegel", baustelle: ["Mainz"], status: "offen", kategorie: "absperrung", von: "2026-10-26", bis: "2026-11-01" });
    expect(navFilter({ filter: { zeitraum: "7" } }, { heute: "2026-10-30" })).toMatchObject({ von: "2026-10-23", bis: "2026-10-30" });
    expect(navFilter({ filter: {} })).toMatchObject({ von: "", bis: "", baustelle: "" });
  });
  it("Baustellen-Filter mit mehreren Baustellen", async () => {
    const k = await artikel("Leitkegel", 20);
    await aus(k, "Speyer Bf", 1); await aus(k, "Mainz", 1); await aus(k, "Worms", 1);
    const gs = await gruppen();
    expect(baustellenFiltern(gs, { baustelle: ["Mainz", "Worms"] }).map((g) => g.baustelle).sort()).toEqual(["Mainz", "Worms"]);
  });
  it("die Übersicht trägt die gemeinsame Kopfzeile über den Baustellen", async () => {
    const k = await artikel("Leitkegel", 20);
    await aus(k, "Speyer Bf", 1);
    const u = await stand();
    const mat = { ...u, rueckgaben: u.rueckgaben || [], verbrauch: u.verbrauch || [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [], refresh: () => {} };
    for (const n of Object.keys(materialRepository)) if (typeof mat[n] !== "function" && n !== "uebersicht") mat[n] = async () => {};
    const html = renderToStaticMarkup(createElement(MaterialVerfolgung, { mat, weeks: [], mitarbeiter: [], wer: "Lager", toast: () => {}, drole: "material" }));
    const i = html.indexOf('data-anker="material-je-baustelle"');
    const navAt = html.indexOf("data-modnav", i);
    expect(navAt).toBeGreaterThan(i);
    expect(navAt).toBeLessThan(html.indexOf('data-anker="material-baustelle-gruppe"'));
    expect(html).toContain("Artikel, Nummer/QR, Baustelle, Person suchen");
  });
});

// Stand von ext/train-r363.3m (0f1b13f0c), vor diesem Zweig abgelesen.
const MATERIAL_TUEREN_BASIS = BASIS_TUEREN();
const MATERIAL_RECHTE_BASIS = BASIS_RECHTE();
function BASIS_TUEREN() { return JSON.parse(readFileSync(new URL("./k1-material-baustelle-basis.json", import.meta.url), "utf8")).tueren; }
function BASIS_RECHTE() { return JSON.parse(readFileSync(new URL("./k1-material-baustelle-basis.json", import.meta.url), "utf8")).rechte; }
