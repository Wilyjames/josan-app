// P2-PROJEKTIERUNG (23.12.2026) — lot 6 : ce que les papiers perdaient, et les listes trop longues. DONNÉES INVENTÉES.
import { describe, expect, it, vi } from "vitest";
vi.mock("react", async (orig) => { const { miniReact } = await import("../../../modules/anforderungen/__tests__/miniHooks.js"); const m = miniReact(await orig()); return { ...m, default: { ...m.default, ...m } }; });
const React = await import("react");
const { rendern, finden, text } = await import("../../../modules/anforderungen/__tests__/miniHooks.js");
const { beispielModell, beispielVon } = await import("../beispiel.js");
const D = await import("../dossier.js");
const { blattPlan } = await import("../blattPlan.js");
const { deckblattSeiten } = await import("../dossierPdfTeile.js");
const { planen } = await import("../logic.js");
const { WochenplanTafel } = await import("../components/WochenplanTafel.jsx");

const messen = (t, size) => String(t).length * size * 0.5;
const AK = { id: "p1", name: "Test Planer" };
function fall(id, { opt = {}, mod = (m) => m } = {}) {
  const modell = beispielModell(id); mod(modell);
  const { dossier } = D.dossierAnlegen({ id: "d1", modell, datei: { name: "x.pdf" }, akteur: AK, zeit: "2026-12-01T09:00:00.000Z" });
  dossier.optionen = { ...(dossier.optionen || {}), ...beispielVon(id).optionen, ...opt };
  return { dossier, modell: dossier.modell, plan: D.planVon(dossier, { haus: {} }) };
}
const ueberlappt = (a, b) => a.x < b.x + b.w - 0.01 && b.x < a.x + a.w - 0.01 && a.y < b.y + b.h - 0.01 && b.y < a.y + a.h - 0.01;

describe("P12 · les étiquettes des points d'enclenchement ne se recouvrent pas", () => {
  for (const n of [1, 2, 4]) for (const art of ["handschalter", "technisch"]) it(`${n} itinéraire(s) d'un côté, ${art}`, () => {
    const { plan } = fall("atws-handschalter");
    const punkte = Array.from({ length: n }, (_, i) => ({ seite: "links", fahrweg: `f${i}`, vonNach: `Prellbock Gleis 22G10${i}`, beginnKm: 12.1 + i / 100 }));
    const el = blattPlan({ ...plan.blaetter[0], einschaltArt: art, fahrwegPunkte: punkte }, messen, { nr: 1, von: 1 }).elemente;
    // Chaque ligne d'étiquette : 5,2 points, centrée ; sa boîte est ce que l'encre couvre.
    const boxen = el.filter((e) => e.t === "text" && e.size <= 5.2 && e.anker === "m").map((e) => ({ text: e.text, x: e.x - messen(e.text, e.size) / 2, w: messen(e.text, e.size), y: e.y - 4, h: 4 }));
    expect(boxen.length).toBeGreaterThanOrEqual((n + 2) * 2);
    const paare = boxen.flatMap((a, i) => boxen.slice(i + 1).filter((b) => ueberlappt(a, b)).map((b) => `${a.text} / ${b.text}`));
    expect(paare).toEqual([]);
    // Aucun personnage (ni point TD) sur l'étiquette « WG » : 20 points de large.
    const wg = el.filter((e) => e.t === "text" && e.text === "WG").map((e) => e.x);
    const figuren = el.filter((e) => (art === "technisch" ? e.t === "rect" && e.fill === "rot" && e.w === 6 : e.t === "bild" && e.art === "zfs")).map((e) => [e.x, e.x + e.w]);
    expect(figuren).toHaveLength(n + 2);
    for (const x of wg) for (const [a, b] of figuren) expect(b <= x - 10 || a >= x + 10).toBe(true);
    for (let i = 0; i < n; i++) expect(boxen.map((b) => b.text).join(" ")).toContain(`22G10${i}`);
  });
});

it("zone courte : le mot « Arbeitsstelle » reste entier", () => {
  const { plan } = fall("atws-handschalter", { mod: (m) => { m.gleise.forEach((g) => { g.kmVon = 12.4; g.kmBis = 12.42; }); m.abschnitte1[0].kmVon = 12.4; m.abschnitte1[0].kmBis = 12.42; } });
  const r = blattPlan(plan.blaetter[0], messen, { nr: 1, von: 1 });
  expect(r.elemente.filter((e) => e.t === "text" && e.farbe === "rot").map((e) => e.text)).toContain("Arbeitsstelle");
  expect(r.ueberlaeufe.filter((u) => u.feld === "arbeitsstelle")).toEqual([]);
});

describe("P15 · le Deckblatt garde toutes ses lignes", () => {
  const deckblatt = (gleise, fehlend = 0) => {
    const { dossier, modell, plan } = fall("bahnhof-mehrere-gleise", { mod: (m) => { const g0 = m.gleise[1]; for (let i = 0; i < gleise; i++) m.gleise.push({ ...g0, nr: 10 + i, name: `Gleis ${100 + i} Richtung Güterbahnhof Musterstadt Nord` }); } });
    const ctx = { dossier, modell, plan, kopf: { nummer: dossier.nummer, entwurf: true }, firma: "Musterfirma", datum: "23.12.2026", datumText: (t) => String(t), zeitText: () => "GEÄNDERT-ZEIT", status: "entwurf", optionen: {} };
    const r = deckblattSeiten(ctx, messen, { teile: [{ titel: "A", seite: 2, seiten: 1 }], fehlend: Array.from({ length: fehlend }, (_, i) => ({ titel: `Teil ${i}`, grund: "liegt nicht vor" })) });
    return { r, t: r.seiten[0].elemente.filter((e) => e.t === "text"), alles: r.seiten[0].elemente.filter((e) => e.t === "text").map((e) => e.text).join("\n") };
  };
  it("peu de voies : l'écriture habituelle, rien d'abrégé", () => { const { r, t } = deckblatt(0); expect(r.ueberlaeufe).toEqual([]); expect(t.some((e) => e.size === 8.5)).toBe(true); });
  for (const n of [18, 70]) it(`${n} voies de plus : Planer, Firma, Datei et les dates restent, dans le cadre`, () => {
    const { r, t, alles } = deckblatt(n);
    for (const w of ["Test Planer", "Musterfirma", "x.pdf", "GEÄNDERT-ZEIT", "23.12.2026"]) expect(alles).toContain(w);
    expect(Math.max(...t.filter((e) => e.x < 440 && e.y > 130 && e.y < 530).map((e) => e.y))).toBeLessThanOrEqual(520);
    if (n === 70) { expect(alles).toContain("… gekürzt"); expect(r.ueberlaeufe).toHaveLength(1); }
  });
  it("ce qui manque au dossier est nommé en entier", () => { const { alles } = deckblatt(0, 42); for (let i = 0; i < 42; i++) expect(alles).toContain(`Teil ${i}:`); });
});

describe("les Hinweise", () => {
  it("M6 : même code, même voie, deux Abschnitt 1 : deux alertes, deux clés ; un doublon exact n'en fait qu'une", () => {
    const m = beispielModell("atws-handschalter"); const g = m.gleise[0].name;
    m.hinweise = [...(m.hinweise || []), { code: "raeumzeit_ueber_grenze", gleis: g, abschnitt: 1, wert: 40 }, { code: "raeumzeit_ueber_grenze", gleis: g, abschnitt: 2, wert: 55 }, { code: "raeumzeit_ueber_grenze", gleis: g, abschnitt: 2, wert: 55 }];
    const h = planen(m, beispielVon("atws-handschalter").optionen).hinweise.filter((x) => x.code === "raeumzeit_ueber_grenze" && x.wert);
    expect(h.map((x) => x.wert)).toEqual([40, 55]);
    expect(new Set(h.map(D.hinweisSchluessel)).size).toBe(2);
  });
  it("une Annäherungsstrecke qui commence avant le km 0 se dit", () => {
    const { plan } = fall("atws-handschalter", { mod: (m) => { m.gleise.forEach((g) => { g.kmVon = 0.2; g.kmBis = 0.5; }); m.abschnitte1[0].kmVon = 0.2; m.abschnitte1[0].kmBis = 0.5; } });
    expect(plan.blaetter[0].links.beginnKm).toBeLessThan(0);
    expect(plan.hinweise.filter((h) => h.code === "as_beginn_vor_null")).toHaveLength(1);
    expect(fall("atws-handschalter").plan.hinweise.some((h) => h.code === "as_beginn_vor_null")).toBe(false);
  });
});

it("un dessin fait d'objets posés à la main seulement passe à la nouvelle lecture, ou se dit perdu", () => {
  const { dossier } = fall("atws-handschalter");
  dossier.zeichnungen = { 0: { seite: null, objekte: [{ id: "o1", art: "handschalter", x: 10, y: 10 }] } };
  const r = D.neueLesungUebernehmen(dossier, { id: "d2", modell: structuredClone(dossier.modell), datei: { name: "y.pdf" }, akteur: AK, zeit: "2026-12-02T09:00:00.000Z" }, { haus: {} });
  expect(r.fehler).toBeUndefined();
  expect(r.dossier.zeichnungen).toEqual(dossier.zeichnungen);
});

it("M3 · 59 Schichten sans Sicherungsplan : dix, puis toutes sur un geste", async () => {
  const tag = () => ({ uhrzeit: "08:00-16:00", z: { sipla: "folgt" }, status: "" });
  const blocks = Array.from({ length: 9 }, (_, b) => ({ addr: "Musterstadt", titles: Array(7).fill(`Gleisbau ${b} ATWS`), days: Array.from({ length: 7 }, () => tag()), pers: [] }));
  const e = React.createElement(WochenplanTafel, { data: { weeks: [{ tag: "KW1", monday: new Date("2026-03-09T00:00:00"), blocks }] }, eintraege: [], heute: "2026-03-09", oeffneZiel() {} });
  let b = await rendern(e, React, 2);
  const zeilen = (x) => finden(x, "data-anker", "projektierung-tafel-schicht-oeffnen").length;
  const knopf = (x) => finden(x, "data-anker", "projektierung-tafel-ohne-sipla-alle")[0];
  expect(zeilen(b)).toBe(10); expect(text(knopf(b))).toBe("Alle anzeigen (63)");
  knopf(b).props.onClick({}); b = await rendern(e, React, 2);
  expect(zeilen(b)).toBe(63); expect(text(knopf(b))).toBe("Weniger anzeigen");
});
