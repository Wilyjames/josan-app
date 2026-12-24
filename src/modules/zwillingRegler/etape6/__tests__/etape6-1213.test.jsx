// ============================================================
//  Z1 · ÉTAPE 6 (13.12.2026) — BANC CLIENT : contrôle du déroulé, « Warum? », prévision, détection (données INVENTÉES).
//   ① clé AUS : aucun appel serveur, la carte ne rend RIEN, la Lage est celle d'hier à l'octet
//   ② clé AN : la carte liste les écarts, triés (retard d'abord), compte par sorte ; calme vrai quand rien ; refus en
//      allemand simple ; aucun nom, porteur par profil ; aucun <select> ni champ date
//   ③ « Warum? » : une phrase par maillon, du constat au premier événement
//   ④ prévoir : couverture 4 KW, pièces qui expirent avant une Schicht planifiée, enveloppes LV — « nicht gemessen »
//      quand la source manque ; détecter : rien de fragile sans historique suffisant
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const CLE = "zwilling:ablauf_kontrolle_1213";
async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  return F;
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
vi.setConfig({ testTimeout: 120000 });   // le premier chargement de l'arbre des modules peut être lent sur une machine chargée

const START = { gelesen: true, tag: "2026-12-13", alles: true, befunde: [
  { art: "uebersprungen", kette_id: "funktion_folge:x:k2", name: "Neuer Auftrag", nr: 1, anzahl: 4, titel: "Angebot anlegen", traeger: { art: "profil", profil: "lohn" },
    ursachen: [{ art: "schritt", text: "Schritt 1 wurde nie angelegt." }, { art: "weiter", text: "Schritt 2 läuft bereits." }, { art: "start", am: "2026-12-10T08:00:00Z" }] },
  { art: "verspaetet", kette_id: "funktion_folge:x:k1", name: "Abwesenheit · Ersatz", nr: 2, anzahl: 3, titel: "Ersatz suchen", frist: "2026-12-11", tage: 2,
    traeger: { art: "person", profil: "fuhrpark" },
    ursachen: [{ art: "frist", am: "2026-12-11" }, { art: "abwesend", am: "2026-12-09", profil: "fuhrpark" }, { art: "keine_vertretung" }, { art: "start", am: "2026-12-05T07:00:00Z" }] },
] };

describe("① AUS", () => {
  it("aucun appel, rien rendu", async () => {
    await lade({});
    const { ablaufKontrolleLesen } = await import("../kontrolle.js");
    const rpc = vi.fn();
    expect(await ablaufKontrolleLesen({ rpc })).toBe(null);
    expect(rpc).not.toHaveBeenCalled();
    const AK = (await import("../components/AblaufKontrolle.jsx")).default;
    expect(r(h(AK, { start: START }))).toBe("");
  });
});

describe("② ③ AN : la carte", () => {
  it("les écarts, triés, comptés ; porteur par profil", async () => {
    await lade({ [CLE]: "an" });
    const AK = (await import("../components/AblaufKontrolle.jsx")).default;
    const html = r(h(AK, { start: START }));
    expect(html).toContain("Ablauf-Kontrolle");
    expect(html.indexOf("Ersatz suchen")).toBeLessThan(html.indexOf("Angebot anlegen"));
    expect(html).toContain("1 in Verzug");
    expect(html).toContain("1 übersprungen");
    expect(html).toContain("2 Tage über der Frist");
    expect(html).toContain("Träger: Fuhrpark");
    expect(html).toContain("Träger: Profil Lohnbuchhaltung");
    expect(html).toContain("Warum?");
    expect(html.replace(/<style>[^]*?<\/style>/g, "")).not.toMatch(/<select|type="date"|@/);   // la feuille porte des @media
  });
  it("rien : le calme vrai ; refus : une phrase allemande", async () => {
    await lade({ [CLE]: "an" });
    const AK = (await import("../components/AblaufKontrolle.jsx")).default;
    expect(r(h(AK, { start: { gelesen: true, befunde: [] } }))).toContain("Alle laufenden Abläufe sind im Plan");
    const f = r(h(AK, { start: { fehler: true, code: "XX000" } }));
    expect(f).toContain("Die Abläufe konnten nicht geprüft werden.");
    expect(f).not.toContain("XX000");
  });
  it("« Warum? » : une phrase par maillon, jusqu'au début", async () => {
    await lade({ [CLE]: "an" });
    const { ursacheText } = await import("../kontrolle.js");
    expect(START.befunde[1].ursachen.map(ursacheText)).toEqual([
      "Frist überschritten (11.12.)", "Träger abwesend seit 09.12.", "Keine anwesende Vertretung eingetragen", "Ablauf gestartet am 05.12."]);
    expect(ursacheText({ art: "vorgaenger_spaet", am: "2026-12-08", frist: "2026-12-06" })).toBe("Vorheriger Schritt erst am 08.12. erledigt (Frist 06.12.)");
    expect(ursacheText({ art: "vertretung", profil: "einsatzleiter" })).toBe("Vertretung: Einsatzleitung");
  });
  it("lecture : la porte, ses refus", async () => {
    await lade({ [CLE]: "an" });
    const { ablaufKontrolleLesen } = await import("../kontrolle.js");
    expect(await ablaufKontrolleLesen({ rpc: async () => START, an: () => true })).toBe(START);
    expect(await ablaufKontrolleLesen({ rpc: async () => { throw Object.assign(new Error("x"), { code: "42501" }); }, an: () => true })).toEqual({ fehler: true, code: "42501" });
    expect(await ablaufKontrolleLesen({ rpc: async () => ({ gelesen: false }), an: () => true })).toEqual({ fehler: true, code: "" });
  });
});

describe("④ prévoir, détecter", () => {
  it("couverture : 4 KW, déficit par semaine, triées ; non lu = nicht gemessen", async () => {
    const { abdeckung4Wochen, NICHT_GEMESSEN } = await import("../vorausblick.js");
    expect(abdeckung4Wochen({ zeilen: null }).stand).toBe(NICHT_GEMESSEN);
    const z = (kw, funktion, bedarf, kapazitaet) => ({ kw, isoJahr: 2026, funktion, funktionKurz: funktion, bedarf, kapazitaet, defizit: Math.max(0, bedarf - kapazitaet), unsicher: [] });
    const a = abdeckung4Wochen({ zeilen: [z(52, "SAKRA", 10, 8), z(51, "SIPO", 5, 6), z(51, "SAKRA", 4, 4), z(53, "x", 1, 1), z(50, "SAKRA", 3, 1), z(49, "y", 1, 1)], stand: { fehlendeQuellen: [] } });
    expect(a.wochen.map((w) => w.kw)).toEqual([49, 50, 51, 52]);
    expect(a.wochen.find((w) => w.kw === 52)).toMatchObject({ defizit: 2, ton: "gefahr", funktionen: [{ funktion: "SAKRA", defizit: 2 }] });
    expect(a.wochen.find((w) => w.kw === 51)).toMatchObject({ defizit: 0, ton: "ok" });
    expect(abdeckung4Wochen({ zeilen: [], stand: { fehlendeQuellen: ["verf"] } })).toMatchObject({ stand: "teilweise", fehlend: ["verf"] });
  });
  it("expirations contre le plan ; enveloppes LV", async () => {
    const { ablaufGegenPlan, lvBisEnde } = await import("../vorausblick.js");
    expect(ablaufGegenPlan(null).stand).toBe("nicht_gemessen");
    const v = ablaufGegenPlan({ dossiers: [
      { id: "a", stueck: { name: "G 25", gueltigBis: "2026-12-20" }, anzahl: 3, erste: { tag: "2026-12-22" }, funktionen: ["SAKRA"] },
      { id: "b", stueck: { name: "Führerschein", gueltigBis: "2026-12-15" }, anzahl: 0, erste: null },
      { id: "c", stueck: { name: "Sipo-Schein", gueltigBis: "2026-12-16" }, anzahl: 1, erste: { tag: "2026-12-17" } }] });
    expect(v.treffer.map((t) => t.id)).toEqual(["c", "a"]);
    expect(v.schichten).toBe(4);
    const lv = lvBisEnde({ meldungen: [{ id: "lv:p1:l1:chefin", titel: "P1 · Los 1" }, { id: "lv:p1:l1:projektmanager", titel: "P1 · Los 1" }, { id: "lv:p2:l3:chefin", titel: "P2 · Los 3" }] });
    expect(lv.alarme.map((a) => a.titel)).toEqual(["P1 · Los 1", "P2 · Los 3"]);
  });
  it("détecter : dès le premier point (ordre du 24.12), avec leur nombre ; rien sans aucun point ; un écart net sinon", async () => {
    const { ungewoehnlich, ZU_WENIG_VERLAUF } = await import("../vorausblick.js");
    const p = (w, i) => ({ titel: `KW ${i}`, wert: w, gemessen: true });
    expect(ungewoehnlich([10, 11, 12].map(p))).toMatchObject({ stand: "gemessen", punkte: 3, ausreisser: [] });
    expect(ungewoehnlich([null, "x"].map(p).map((x) => ({ ...x, gemessen: false }))).stand).toBe(ZU_WENIG_VERLAUF);
    const g = ungewoehnlich([10, 11, 12, 10, 11, 12, 60].map(p));
    expect(g.stand).toBe("gemessen");
    expect(g.ausreisser.map((a) => a.titel)).toEqual(["KW 6"]);
  });
});
