// 26.12.2026 (ZWILLING-SMART-2, clé team:wily_alles_1226) · « Tout ce que Smart et Willy peuvent faire … dans Team » : die Reiter des Schirms « Wily » stehen im Chat, niemand verlässt Team ; Schlüssel aus : der Chat von gestern.
import { afterEach, describe, expect, it, vi } from "vitest";
import { createElement as h } from "react"; import { renderToStaticMarkup as r } from "react-dom/server"; import fs from "node:fs";
import AssistentFrage from "../../assistent/components/AssistentFrage.jsx";
import WilyFaden from "../WilyFaden.jsx"; import Leiste, { TEAM_REITER } from "../buero/Leiste.jsx"; import { bueroFragen } from "../buero/fragen.js";
import { WILY_ALLES_SCHALTER, wilyAllesAn, wilyAllesSetzen, wilyBueroSetzen, wilyBueroWelt } from "../schalter.js"; import { REITER } from "../../wilyPlattform1224/reiter.js";
afterEach(() => { wilyAllesSetzen(null); wilyBueroSetzen(null); });
const quelle = (f) => fs.readFileSync(new URL(f, import.meta.url), "utf8");

describe("« Frag Wily » : alles im Team", () => {
  it("der Schlüssel gilt nur mit dem ersten", () => { expect(WILY_ALLES_SCHALTER).toBe("team:wily_alles_1226"); wilyAllesSetzen(true); wilyBueroSetzen(false); expect(wilyAllesAn()).toBe(false); wilyBueroSetzen(true); expect(wilyAllesAn()).toBe(true); wilyAllesSetzen(false); expect(wilyAllesAn()).toBe(false); });
  it("jeder Reiter des Schirms « Wily » hat seinen Platz im Team : als Reiter oder auf der Werkbank", () => {
    const werkbank = quelle("../buero/Werkbank.jsx"), dort = { smart: 'data-wpl="smart"', auftraege: 'data-wpl="auftraege"', stadt: "wtb-stadt" };
    for (const x of REITER) expect(TEAM_REITER.includes(x.id) || (dort[x.id] && werkbank.includes(dort[x.id])), x.id).toBeTruthy();
    const t = r(h(Leiste, { reiter: "heute", wechsle() {}, breit: true })); for (const w of ["Beispiele", "Unterhaltung", "Heute", "Verlauf", "Favoriten"]) expect(t).toContain(`>${w}<`); expect((t.match(/aria-pressed="true"/g) || []).length).toBe(1);
  });
  it("AssistentFrage zeigt « Heute », « Verlauf » und « Favoriten » im Kleid des Wirts ; ohne `mitReitern` : nichts davon", () => {
    const p = { sprache: "de", kontext: { drole: "einsatzleiter", person: { name: "Bruno Probe", maId: "" } }, welt: () => ({}), tueren: { gehZu() {} }, ohneKopf: true, ohneReiter: true, ohneKi: true, ohneBriefing: true };
    for (const id of ["heute", "verlauf", "favoriten"]) { const mit = r(h(AssistentFrage, { ...p, mitReitern: true, reiter: id })), ohne = r(h(AssistentFrage, { ...p, reiter: id })); expect(mit, id).toContain(`data-anker="assistent.${id}"`); expect(ohne, id).not.toContain(`data-anker="assistent.${id}"`); }
  });
  it("aus : die Leiste fehlt am Anfang wie bisher ; an : sie steht auch dort", () => {
    const wily = { Feld: AssistentFrage, sprache: "de", kontext: { drole: "lohn" }, welt: () => ({}), tueren: { gehZu() {} } }, buero = { fragen: bueroFragen("lohn"), stadt: null, stadtKnopf: () => null, leiste: () => h("i", { id: "leiste" }) };
    expect(r(h(WilyFaden, { wily, onZurueck() {}, buero }))).not.toContain('id="leiste"'); expect(r(h(WilyFaden, { wily, onZurueck() {}, buero: { ...buero, alles: true } }))).toContain('id="leiste"');
  });
  it("aus der Stadt zurück : wer von Smart in Team losging, kommt einmal wieder in « Frag Wily » an ; vom Schirm « Wily » aus nicht", async () => {
    const hoerer = {}; globalThis.window = { addEventListener: (n, f) => { hoerer[n] = f; } }; vi.resetModules();
    try {
      const { heimNehmen } = await import("../buero/platz.js"), { HIER, HIER_TEAM, vonSmart } = await import("../../wilyPlattform1224/daten/smartDossier.js"), los = (z) => hoerer["josan-dossier-zurueck"]({ detail: { zurueck: z } });
      expect(heimNehmen()).toBe(false); los(HIER_TEAM); expect(heimNehmen()).toBe(true); expect(heimNehmen()).toBe(false); los(HIER); expect(heimNehmen()).toBe(false);
      expect([HIER, HIER_TEAM, null, { view: "plan", reiter: "smart" }].map(vonSmart)).toEqual([true, true, false, false]);
    } finally { delete globalThis.window; }
  });
  it("eine zurückgenommene Abwesenheit schließt ihre Karte « Ersatzplan für … » ; Schlüssel aus, oder keine Karte da : nichts", async () => {
    const { ausfallVorbei } = await import("../../zwillingNacht/sofortTor.js"), S = await import("../schalter.js"), mit = { querySelector: () => null };
    S.wilyBueroSetzen(true); S.wilyAllesSetzen(false); expect(ausfallVorbei({ id: "a1" }, { querySelector: () => ({}) })).toBe(false); S.wilyAllesSetzen(true); expect(ausfallVorbei({ id: "a1" }, mit)).toBe(false); expect(ausfallVorbei(null, mit)).toBe(false);
    const { sofortVorbei } = await import("../../zwillingNacht/sofortZeigen.jsx"); expect(sofortVorbei({ id: "a1" })).toBe(false); S.wilyBueroSetzen(null); S.wilyAllesSetzen(null);
  });
  it("Team bekommt die Tagesliste und die drei Türen des Schirms « Wily » ; Schlüssel aus : nichts davon", async () => {
    const { mitWilyTueren } = await import("../buero/tueren.js"), file = { a: 1 }, wege = [];
    wilyBueroSetzen(true); wilyAllesSetzen(false); expect(wilyBueroWelt(file, [])).toEqual({}); wilyAllesSetzen(true); expect(wilyBueroWelt(file, [])).toEqual({ fileWelt: file, aufschuebe: [] });
    const t = mitWilyTueren({ gehZu: (z) => wege.push(z.view), sende: 1 }); expect(t.sende).toBe(1); expect(t.ketteStarten({ kette: "abwesenheit", person: "Bruno Probe" })).toMatchObject({ ok: true, geoeffnet: "abwesenheiten" }); expect(t.ketteStarten({ kette: "x" })).toMatchObject({ ok: false });
    expect(t.unterkunftEntscheiden({})).toMatchObject({ ok: true }); expect(wege).toEqual(["abwesenheiten", "unterkunft"]); expect(t.veilleSetzen({})).toMatchObject({ ok: false }); expect(mitWilyTueren(null)).toBe(null);
    const app = fs.readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8"); expect(app).toContain("{...wilyBueroWelt(menueWelt,smartAufschuebe)}"); for (const n of ["veilleSetzen:", "ketteStarten:", "unterkunftEntscheiden:"]) expect(app.split(n).length, n).toBe(2);
  });
  it("« ja » auf der Übersicht führt nichts Verdecktes aus : das Gespräch kommt zuerst nach vorn", async () => {
    const { nurAufGezeigtes } = await import("../../assistent/unterwegs.js");
    for (const q of ["ja", "Ja, bitte.", "ok", "mach das", "nein", "rückgängig", "Mach das rückgängig", "die erste", "Nummer 2", "alle"]) expect(nurAufGezeigtes(q), q).toBe(true);
    for (const q of ["Was ist heute wichtig?", "Ja, trag Bruno Probe krank ein", "Nimm Bruno Probe aus dem Plan", "", "zwei Decken für Bruno Probe"]) expect(nurAufGezeigtes(q), q).toBe(false);
    expect(quelle("../../assistent/components/AssistentFrage.jsx")).toMatch(/ohneBriefing && reiterWirt != null && reiter !== "gespraech" && faden\.length .{0,120}nurAufGezeigtes\(/);
  });
});
