// AU-9.6 (24.12.2026, fix:frist_kunde_1222) — une Frist pour un client : ordre des portées, clé AUS, et le geste dans « Fristen ». Noms inventés.
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { buendeln, chromiumOeffnen } from "../../__tests__/mod-gemeinsam-1111/_chromium.js";
import { schalterLeserSetzen } from "../schalterKarte.js";

import { fristDesKunden, kundeGenau, kundenBekannt, kundenMerken, kundenVergessen, kundeVon, FRIST_KUNDE_SCHALTER } from "../fristKunde1222.js";
import { fristGefunden } from "../../modules/zwillingRegler/leitstand/fristenWirken.js";
import { fristFuer } from "../../modules/zwillingRegler/leitstand/ziele.js";

const WOCHE = { tag: "2026-12-21", l: [{ baustelle: "Haus Nord", anr: "A-1", kunde: "Muster Bau" }, { baustelle: "Haus Süd", kunde: "Muster  Bau" }, { baustelle: "Halle", kunde: "Beispiel AG" }, { baustelle: "Weg", kunde: "Alt GmbH", status: "Storniert" }, { baustelle: "Ohne" }] };
const f = (portee, ref, wert) => ({ art: "objektiv", element: "ln_3t", portee, portee_ref: ref, wert, einheit: "werktage", aktiv: true });
const LISTE = [f("firma", "", 3), f("kunde", "muster bau", 5), f("projekt", "Haus Süd", 1)];
const holen = (projekt, liste = LISTE) => (fristGefunden("objektiv", "ln_3t", { projekt }, liste) || {}).wert;
beforeEach(() => { schalterLeserSetzen(() => ({})); kundenVergessen(); });
afterEach(() => schalterLeserSetzen(null));
const schalten = () => schalterLeserSetzen(() => ({ [FRIST_KUNDE_SCHALTER]: "an" }));
const an = () => { schalten(); kundenMerken([WOCHE], (w) => w.l); };

describe("la règle", () => {
  it("clé AUS : rien n'est retenu, la Frist de client n'agit pas", () => { kundenMerken([WOCHE], (w) => w.l); expect(holen("Haus Nord")).toBe(3); expect(fristDesKunden(LISTE, "Haus Nord")).toBeNull(); schalten(); expect(kundenBekannt()).toBeNull(); });
  it("clé AN : Baustelle, puis client, puis Firma ; aussi par A-Nummer ; un client inconnu suit la Firma", () => {
    an(); expect(holen("Haus Süd")).toBe(1); expect(holen("Haus Nord")).toBe(5); expect(holen("a-1")).toBe(5); expect(holen("Halle")).toBe(3); expect(holen("Ohne")).toBe(3); expect(holen("nie gelesen")).toBe(3);
    expect(fristFuer(LISTE, "lnb", "ln_3t", "Haus Nord").wert).toBe(5); expect(fristFuer(LISTE, "lnb", "ln_3t").wert).toBe(3);
  });
  it("une Baustelle neuve suit son client dès que sa semaine est lue ; une semaine relue remplace la sienne", () => {
    an(); expect(holen("Haus Neu")).toBe(3); kundenMerken([{ tag: "2026-12-28", l: [{ baustelle: "Haus Neu", kunde: "Muster Bau" }] }], (w) => w.l); expect(holen("Haus Neu")).toBe(5);
    kundenMerken([{ tag: "2026-12-28", l: [] }], (w) => w.l); expect(kundeVon("Haus Neu")).toBeNull();
  });
  it("les clients connus une fois, sans les Schichten stornierten", () => { an(); expect(kundenBekannt()).toEqual(["Beispiel AG", "Muster Bau"]); expect(kundeGenau(" MUSTER bau ")).toBe("Muster Bau"); expect(kundeGenau("Alt GmbH")).toBe(""); expect(kundeGenau("")).toBe(""); });
});

const EINGANG = `
import React from "react"; import { createRoot } from "react-dom/client";
import FristenPremium from "src/modules/zwillingRegler/reglerPremium/FristenPremium.jsx";
import { schalterLeserSetzen } from "src/lib/schalterKarte.js"; import { kundenMerken, kundenVergessen } from "src/lib/fristKunde1222.js";
window.__log = []; const wurzel = createRoot(document.body.appendChild(document.createElement("div"))); let n = 0;
window.__zeigen = ({ an, wochen }) => { schalterLeserSetzen(() => (an ? { "${FRIST_KUNDE_SCHALTER}": "an" } : {})); kundenVergessen(); kundenMerken(wochen, (w) => w.l);
  wurzel.render(React.createElement(FristenPremium, { key: ++n, daten: { darf_regeln: true, fristen: [] }, P: { fristSetzen: async (a) => { window.__log.push(a); return {}; } }, melden: () => {}, neu: async () => {}, start: { art: "objektiv", element: "ln_3t", einheit: "werktage" } })); };
window.__bereit = true;`;
let C, skript;
beforeAll(async () => { C = await chromiumOeffnen().catch((e) => ({ grund: String(e) })); if (!C.grund) skript = await buendeln(EINGANG); }, 120000);
afterAll(async () => { if (C && C.browser) await C.browser.close(); });

describe("le geste, dans « Frist einstellen » (Chromium)", () => {
  const auf = async (o) => { const p = await C.seite(skript); await p.evaluate((x) => window.__zeigen(x), o); await p.waitForSelector('[aria-label="Wert"]'); return p; };
  const knopf = (p, name) => p.getByRole("button", { name, exact: true });
  const reichweite = (p, name) => p.getByRole("radio", { name, exact: true });
  it("clé AUS : trois Reichweiten, comme hier", async (ctx) => { if (C.grund) return ctx.skip(); const p = await auf({ an: false, wochen: [WOCHE] }); expect(await reichweite(p, "Projekt").count()).toBe(1); expect(await reichweite(p, "Kunde").count()).toBe(0); }, 60000);
  it("clé AN : quelques lettres, un toucher, Speichern écrit le nom du plan ; un nom inconnu ne se garde pas", async (ctx) => {
    if (C.grund) return ctx.skip();
    const p = await auf({ an: true, wochen: [WOCHE] }); await reichweite(p, "Kunde").click(); await p.fill('[aria-label="Wert"]', "7");
    await p.fill('input[aria-label="Kunde"]', "Fremd"); expect(await knopf(p, "Speichern").isDisabled()).toBe(true); expect(await p.getByText("Kein Kunde mit diesem Namen im Wochenplan.").count()).toBe(1);
    await p.fill('input[aria-label="Kunde"]', "must"); await knopf(p, "Muster Bau").click(); await knopf(p, "Speichern").click(); await p.waitForFunction(() => window.__log.length === 1);
    expect((await p.evaluate(() => window.__log))[0]).toMatchObject({ art: "objektiv", element: "ln_3t", portee: "kunde", ref: "Muster Bau", wert: 7, einheit: "werktage" }); expect(p.fehler).toEqual([]);
  }, 60000);
  it("plan pas lu : il le dit, rien ne se garde", async (ctx) => { if (C.grund) return ctx.skip(); const p = await auf({ an: true, wochen: [] }); await reichweite(p, "Kunde").click(); await p.fill('[aria-label="Wert"]', "7"); expect(await p.getByText(/noch nicht gelesen/).count()).toBe(1); expect(await knopf(p, "Speichern").isDisabled()).toBe(true); }, 60000);
});
