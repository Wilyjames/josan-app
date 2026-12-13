// ============================================================
//  Z1 · N3 (13.12) — ligne 339, part (1) : la trace du Verlauf dans l'écran de l'objet (le fil de la bande, C16).
//  Clé n3:q2_reste_1213 (avec zwilling:concept_reste_1213 qui monte le fil). Rendu serveur, monde INVENTÉ.
//   ① AN : le fil d'une Schicht montre les gestes du Verlauf de CETTE Schicht (Einsatzsteuerung, Durchführung, LN),
//      en allemand, à leur heure — sans auteur, sans détail ; ceux d'une autre Schicht n'y sont pas
//   ② jamais paie, absences, Zeitbefund, accident, maladie : ni par le domaine, ni par l'action
//   ③ AUS : le fil d'hier à l'octet ; personne / projet : aucune trace ; écran de paie : aucun fil
//   ④ pur : les objets visés = ceux de gesteZuObjekt (t7) ; trois domaines lus, aucun autre ; au plus SPUR_MAX lignes
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { WEEKS, LN_STATE, DURCH_STATE, FAELLE, FAKTEN, HEUTE } from "../../modules/zwillingRegler/__tests__/fixtures/conceptReste.js";

vi.setConfig({ testTimeout: 120000 });
const C = { "zwilling:stundenkette_1213": "an", "zwilling:profil_regelkreis_1213": "an", "zwilling:modul_band_1213": "an", "zwilling:regler_1213": "an", "zwilling:concept_reste_1213": "an" };
const AN = { ...C, "n3:q2_reste_1213": "an" };
const SID_REF = { weekTag: "KW51-erf", bi: 1, d: 1 };   // FAELLE[0] : sid « KW51-erf-b1-d1 »
const GEHEIM = "Disponent Geheim (erfunden)";
const VERLAUF = {
  planung: [
    { domaene: "planung", aktion: "schicht_zugewiesen", ref: SID_REF, akteur: GEHEIM, details: { notiz: "GEHEIM" }, ts: "2026-12-12T09:15:00Z" },
    { domaene: "planung", aktion: "schicht_zugewiesen", ref: { weekTag: "KW51-erf", bi: 0, d: 1 }, akteur: GEHEIM, ts: "2026-12-12T10:00:00Z" },
    { domaene: "planung", aktion: "abwesenheit_eingetragen", ref: SID_REF, akteur: GEHEIM, ts: "2026-12-12T11:00:00Z" },
    { domaene: "planung", aktion: "krankmeldung_uebernommen", ref: SID_REF, akteur: GEHEIM, ts: "2026-12-12T11:30:00Z" },
  ],
  durchfuehrung: [{ domaene: "durchfuehrung", aktion: "durchgefuehrt", ref: { tag: "KW51-erf", bi: 1, d: 1 }, akteur: GEHEIM, ts: "2026-12-12T16:40:00Z" }],
  ln: [{ domaene: "ln", aktion: "ln_abgelehnt", ref: "KW51-erf|1|1", akteur: GEHEIM, grund: "GEHEIM", ts: "2026-12-11T13:00:00Z" }],
  abwesenheit: [{ domaene: "abwesenheit", aktion: "urlaub_genehmigt", ref: SID_REF, ts: "2026-12-12T12:00:00Z" }],
  lohn: [{ domaene: "lohn", aktion: "lohn_freigegeben", ref: SID_REF, ts: "2026-12-12T12:30:00Z" }],
};

async function lade(karte, verlauf = VERLAUF) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => karte);
  const OV = await import("../../modules/zwillingRegler/q2rest/objektVerlauf.js");
  OV._verlaufSpurSetzen(verlauf);
  const { planSchichten } = await import("../../modules/zwillingRegler/conceptReste/plan.js");
  const { FadenKnoepfe } = await import("../../modules/zwillingRegler/conceptReste/BandReste.jsx");
  const S = planSchichten(WEEKS, { lnState: LN_STATE, durchState: DURCH_STATE });
  const zeige = (e, offenStart, mehr = {}) => r(h(FadenKnoepfe, { e, schichten: S, faelle: FAELLE, fakten: FAKTEN.fakten, heute: HEUTE, offenStart, ...mehr }));
  return { OV, S, zeige };
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const text = (html) => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const zeilen = (html) => [...html.matchAll(/data-art="verlauf"[^>]*>([\s\S]*?)<\/div>/g)].map((m) => text(m[1]).trim());

describe("① AN : la trace de la Schicht", () => {
  it("trois gestes de cette Schicht, en allemand, datés, rangés avec le fil ; aucun auteur ni détail", async () => {
    const { zeige } = await lade(AN);
    const html = zeige(FAELLE[0], "schicht");
    const z = zeilen(html);
    expect(z).toEqual(["12.12. Durchgeführt Verlauf · Durchführung", "12.12. Schicht zugewiesen Verlauf · Einsatzsteuerung", "11.12. Leistungsnachweis abgelehnt Verlauf · Leistungsnachweise"]);
    const t = text(html);
    expect(t).toContain("besetzt");   // le fil d'hier reste là
    expect(t).toContain("Plan geändert");
    expect(t).not.toMatch(/Geheim|GEHEIM/);
    expect(html).not.toMatch(/<select|type="date"/);
    expect(t).not.toMatch(/undefined|NaN|\[object|\b[a-z]+_[a-z_]+\b/);
  });
});

describe("② jamais paie, absences, Zeitbefund, accident, maladie", () => {
  it("ni par le domaine (abwesenheit, lohn) ni par l'action (abwesenheit_…, krank…)", async () => {
    const { zeige } = await lade(AN);
    const t = text(zeige(FAELLE[0], "schicht"));
    expect(t).not.toMatch(/Urlaub|Lohn|Abwesenheit|Krank|Zeitbefund|Unfall/i);
  });
  it("le module ne lit que trois domaines", async () => {
    const { OV } = await lade(AN);
    const lesen = vi.fn(async (d) => VERLAUF[d] || []);
    await OV.verlaufSpurLesen({ lesen });
    expect(lesen.mock.calls.map((c) => c[0])).toEqual(["planung", "durchfuehrung", "ln"]);
  });
});

describe("③ AUS et les autres objets", () => {
  it("AUS : le fil d'hier, à l'octet (même rendu que sans Verlauf)", async () => {
    const a = await lade(C);
    const mit = a.zeige(FAELLE[0], "schicht");
    const b = await lade(C, null);
    expect(mit).toBe(b.zeige(FAELLE[0], "schicht"));
    expect(mit).not.toContain('data-art="verlauf"');
  });
  it("AN : le fil d'une personne ou d'un projet ne reçoit aucune trace ; écran de paie : aucun fil", async () => {
    const { zeige } = await lade(AN);
    expect(zeige(FAELLE[1], "person")).not.toContain('data-art="verlauf"');
    expect(zeige(FAELLE[0], "projekt")).not.toContain('data-art="verlauf"');
    expect(zeige(FAELLE[0], "schicht", { schutz: "lohn" })).toBe("");
  });
});

describe("④ pur", () => {
  it("les objets visés sont ceux de gesteZuObjekt (Schicht et son LN)", async () => {
    const { OV, S } = await lade(AN);
    const { gesteZuObjekt } = await import("../../modules/zwillingRegler/q5t7/gesteObjekt.js");
    const z = OV.spurObjekteFuer({ art: "schicht", sid: "KW51-erf-b1-d1" }, S);
    expect(z).toEqual([gesteZuObjekt({ domaene: "planung", ref: SID_REF, aktion: "x" }), gesteZuObjekt({ domaene: "ln", ref: "KW51-erf|1|1", aktion: "x" })]);
    expect(OV.spurObjekteFuer({ art: "person", name: "Person A (erfunden)" }, S)).toEqual([]);
    expect(OV.spurObjekteFuer({ art: "schicht", sid: "gibt-es-nicht" }, S)).toEqual([]);
  });
  it("au plus SPUR_MAX lignes, les plus récentes", async () => {
    const { OV, S } = await lade(AN);
    const viele = Array.from({ length: 30 }, (_, i) => ({ domaene: "planung", aktion: "schicht_zugewiesen", ref: SID_REF, ts: `2026-12-${String(i + 1).padStart(2, "0")}T08:00:00Z` }));
    const l = OV.verlaufSpurZeilen(viele, OV.spurObjekteFuer({ art: "schicht", sid: "KW51-erf-b1-d1" }, S));
    expect(l.length).toBe(OV.SPUR_MAX);
    expect(l[0].zeit).toBe("2026-12-30T08:00:00Z");
    expect(OV.mitVerlaufSpur(null, l)).toBe(null);
    const f = { eintraege: [{ zeit: "2026-12-31T00:00:00Z", art: "schicht" }] };
    expect(OV.mitVerlaufSpur(f, null)).toBe(f);
  });
});
