// ============================================================
//  HF-TEXTE premium (14.12.2026) — « Verbindungen (Stufe) » dans « Einstellungen des Netzes » (zwilling:cockpit_fuenf_offen_1214).
//  Capture DOK (pose2b) : « Hier entscheiden Sie … » sur un écran en « du » ; chaque groupe, une pastille brute
//  « Titel (78 · erlaubt 0 · offen 78 · aus 0) » qui casse sur trois lignes à 390.
//   ① premium (prop posée par CockpitFuenf seul) : « du » ; une ligne par groupe, l'intitulé puis des badges lisibles
//      (« 78 offen » ; « erlaubt » / « aus » seulement s'ils ne sont pas à 0) ; aucun compte brut « (n · erlaubt … · aus …) » ;
//      le même bouton (aria-expanded, geste de dépliage) ; la confirmation de « Ja » en « du » ;
//   ② sans premium (Expertenansicht, Regler › Erweitert, clé AUS) : l'écran d'hier, mot pour mot ;
//   ③ CockpitFuenf passe `premium` ; ni px (sauf 1px), ni #000, ni select dans les fichiers touchés.
//  Mini-rendu sans DOM (mod-1111). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen, ruhe } from "../../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import NetzVerbindungen from "../../../tagesbericht/components/NetzVerbindungen.jsx";

const zeile = (id, entscheidung, stufe, version) => ({ draht_id: id, entscheidung, stufe, version, geaendert_am: "2026-11-30T08:00:00Z" });
const repoMit = (rows) => ({ lesen: vi.fn(async () => rows), entscheiden: vi.fn(async () => ({})) });
const ROWS = [zeile("S08", "ja", 1, 2), zeile("S06", "nein", 0, 1)];
const BRUT = /\(\d+ · erlaubt \d+ · offen \d+ · aus \d+\)/;

async function offen(props) {
  const el = createElement(NetzVerbindungen, { repo: repoMit(ROWS), startOffen: true, ...props });
  let r = zeichnen(el); await ruhe(); r = zeichnen(el); await ruhe(); r = zeichnen(el);
  return r;
}
const gruppenKnoepfe = (r) => r.finde((k) => k.tag === "button" && k.props["aria-controls"] && String(k.props["aria-controls"]).includes("-gruppe-"));

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); });

describe("① premium : « du », une ligne par Verbindung", () => {
  it("le satz en « du », aucun « Sie », aucun compte brut ; badges lisibles", async () => {
    const r = await offen({ premium: true });
    const t = r.allesText();
    expect(t).toContain("Hier entscheidest du, welche Verbindung des Netzes Vorschläge machen darf.");
    expect(t).not.toMatch(/\bSie\b|\bIhr\b/);
    expect(t).not.toMatch(BRUT);
    const k = gruppenKnoepfe(r);
    expect(k.length).toBeGreaterThan(0);
    for (const b of k) expect(b.props.className).toBe("zcf-vb-zeile");
    const badges = r.finde((x) => x.props && x.props.className === "zcf-vb-badge").map((x) => r.text(x));
    expect(badges.length).toBeGreaterThan(0);
    for (const b of badges) expect(b).toMatch(/^\d+ (offen|erlaubt|aus|Verbindungen?)$/);
    expect(badges).not.toContain("0 erlaubt");
    expect(badges).not.toContain("0 aus");
    expect(badges).not.toContain("0 offen");
    expect(badges).toContain("1 erlaubt");   // S08 : « ja »
    expect(badges).toContain("1 aus");       // S06 : « nein »
  });
  it("le même geste : la ligne déplie son groupe", async () => {
    const el = createElement(NetzVerbindungen, { repo: repoMit(ROWS), startOffen: true, premium: true });
    let r = zeichnen(el); await ruhe(); r = zeichnen(el);
    const b = gruppenKnoepfe(r)[0];
    expect(b.props["aria-expanded"]).toBe(false);
    b.props.onClick(); r = zeichnen(el);
    expect(gruppenKnoepfe(r)[0].props["aria-expanded"]).toBe(true);
  });
});

describe("② sans premium : l'écran d'hier, mot pour mot", () => {
  it("« Sie », les comptes d'hier, le bouton tb-knopf", async () => {
    const r = await offen({});
    const t = r.allesText();
    expect(t).toContain("Hier entscheiden Sie, welche Verbindung des Netzes Vorschläge machen darf. Höchstens „Vorschlagen“: nichts startet von allein.");
    expect(t).toMatch(BRUT);
    for (const b of gruppenKnoepfe(r)) expect(b.props.className).toBe("tb-knopf");
    expect(r.finde((x) => x.props && x.props.className === "zcf-vb-badge")).toHaveLength(0);
  });
});

describe("③ le montage et les règles de la maison", () => {
  it("CockpitFuenf passe `premium` ; ni px (sauf 1px), ni #000, ni select", () => {
    expect(fs.readFileSync("src/modules/zwillingRegler/cockpitFuenf/CockpitFuenf.jsx", "utf8")).toContain("<NetzVerbindungen modelle={daten.modelle} startOffen premium />");
    for (const f of ["src/modules/zwillingRegler/cockpitFuenf/CockpitFuenf.jsx", "src/modules/zwillingRegler/cockpitFuenf/VerbindungZeile.jsx"]) {
      const q = fs.readFileSync(f, "utf8");
      expect(q, f).not.toMatch(/<select|type="date"|type="time"|#000\b/);
      expect((q.match(/\d+px/g) || []).filter((x) => x !== "1px"), f).toEqual([]);
    }
  });
});
