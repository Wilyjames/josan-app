// FIX-VITESSE 1216 · point 7 (audit 3 D2) — clé perf:zwilling_schnell_1216. DONNÉES INVENTÉES.
// ① zeitGarde : une lecture gardée 90 s par clé ; `frisch` relit et remplace ; une lecture tombée n'est pas gardée
// ② zwillingMeldenWennNeu : un dépôt identique ne réveille personne ; un champ changé réveille une fois
// ③ AN = AUS au caractère près : Leitstand (maillon ouvert, vue simple et premium), Was wäre wenn (plan, Ablauf), bande
// (le gain lui-même — moins de calcul, moins de lectures, moins de réveils — est mesuré au navigateur : rapport FIX-VITESSE.md)
import { describe, it, expect, vi, beforeEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";

const KARTE = { an: new Set() };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));

import { ZWILLING_SCHNELL_1216, zeitGarde, zeitGardeLeeren, ZEIT_MS, zwillingSchnell1216An } from "../../modules/zwillingRegler/perfVitesse1216.js";
import { zwillingMelden, zwillingMeldenWennNeu, zwillingStandJetzt } from "../../modules/zwillingRegler/etape5/zwillingStand.js";
import { LeitstandAnsicht } from "../../modules/zwillingRegler/leitstand/Leitstand.jsx";
import WasWaerePanel from "../../modules/zwillingRegler/etape5/WasWaerePanel.jsx";
import ZwillingModulBand from "../../modules/zwillingRegler/etape5/ZwillingModulBand.jsx";
import { MODUL_BAND_SCHALTER, WAS_WAERE_SCHALTER } from "../../modules/zwillingRegler/etape5/schalter.js";
import * as W from "../../modules/zwillingRegler/__tests__/hotfix-regler-1213.welt.js";

const S = ZWILLING_SCHNELL_1216;
const JETZT = "2026-12-13T08:00:00.000Z"; const HEUTE = "2026-12-13";
const WOCHE = (() => {
  const tag = (i) => ({ uhrzeit: i < 2 ? "06:00-14:00" : "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: `sid-${i}` });
  const pers = ["Person A (erfunden)", "Person B (erfunden)"].map((n) => ({ perDay: { 0: { gemeldet: n, funktion: "150" }, 1: { gemeldet: n, funktion: "150" } } }));
  return { tag: "KW50-erfunden", monday: "2026-12-07", blocks: [{ titles: ["Baustelle A", "Baustelle A", "", "", "", "", ""], days: Array.from({ length: 7 }, (_, i) => tag(i)), pers }] };
})();
const DATEN = { weeks: [WOCHE], lnState: {}, istState: {}, projekte: [], soll: { soll: [], darf_regeln: true }, historie: { zeilen: [] }, fristen: [], quellen: {}, stand: JETZT };
const FAELLE = [{ id: "f1", regel: "einweisung_fehlt", text: "Einweisung fehlt", sid: "sid-0", aktion: { view: "durchfuehrung" } }, { id: "f2", regel: "kraftstoff_offen", text: "Kraftstoff-Anfrage offen", aktion: { view: "fuel" }, anzahl: 4 }];
const NETZ = { modelle: [], funktionen: [{ id: "f-dispo", name: "Disposition" }], laufend: [], zuordnungen: [] };
const mit = (extra) => { KARTE.an = new Set(extra); };

beforeEach(() => { KARTE.an = new Set(); zeitGardeLeeren(); zwillingMelden(null); });

describe("① zeitGarde", () => {
  it("garde 90 s, relit après, `frisch` remplace, l'échec n'est pas gardé", async () => {
    let t = 1000, n = 0; const jetzt = () => t; const f = async () => ++n;
    expect(ZEIT_MS).toBe(90000);
    expect(await zeitGarde("k", f, { jetzt })).toBe(1);
    t += ZEIT_MS - 1; expect(await zeitGarde("k", f, { jetzt })).toBe(1);
    t += 1; expect(await zeitGarde("k", f, { jetzt })).toBe(2);
    expect(await zeitGarde("k", f, { jetzt, frisch: true })).toBe(3);
    expect(await zeitGarde("k", f, { jetzt })).toBe(3);
    expect(await zeitGarde("autre", f, { jetzt })).toBe(4);
    await expect(zeitGarde("x", async () => { throw new Error("tombé"); }, { jetzt })).rejects.toThrow();
    expect(await zeitGarde("x", async () => "ok", { jetzt })).toBe("ok");
  });
  it("seul « an » allume", () => { expect(zwillingSchnell1216An()).toBe(false); mit([S]); expect(zwillingSchnell1216An()).toBe(true); });
});

describe("② zwillingMeldenWennNeu", () => {
  it("identique : aucun réveil ; changé : un réveil", () => {
    const welt = {}; const band = {};
    expect(zwillingMeldenWennNeu({ profil: "chefin", view: "plan", welt, band })).toBe(true);
    expect(zwillingMeldenWennNeu({ profil: "chefin", view: "plan", welt, band })).toBe(false);
    expect(zwillingMeldenWennNeu({ profil: "chefin", view: "plan", welt: {}, band })).toBe(true);
    expect(zwillingMeldenWennNeu({ profil: "chefin", view: "plan", welt })).toBe(true);
    expect(zwillingMeldenWennNeu(null)).toBe(true);
    expect(zwillingStandJetzt()).toBe(null);
  });
});

describe("③ AN = AUS au caractère près", () => {
  const basis = ["zwilling:leitstand_voll_1213", "zwilling:stundenkette_1213"];
  const leitstand = (extra) => { mit([...basis, ...extra]); return r(h(LeitstandAnsicht, { daten: DATEN, faelle: FAELLE, heute: HEUTE, jetzt: new Date(JETZT), darf: true, offenStart: 2, porten: {} })); };
  it("Leitstand, maillon ouvert : vue simple et premium", () => {
    for (const p of [[], ["zwilling:premium_ueberall_1213"]]) {
      const aus = leitstand(p), an = leitstand([...p, S]);
      expect(aus).toContain("zwilling.leitstand");
      expect(an).toBe(aus);
    }
  });
  it("Was wäre wenn : plan (semaine) et Ablauf (réseau)", () => {
    const panel = (extra, start, view) => { mit([MODUL_BAND_SCHALTER, WAS_WAERE_SCHALTER, ...extra]); return r(h(WasWaerePanel, { view, drole: "chefin", jetzt: JETZT, quellen: { start } })); };
    for (const [view, start] of [["plan", { weeks: W.planWochen(HEUTE) }], ["koord", { netz: NETZ }]]) {
      const aus = panel([], start, view), an = panel([S], start, view);
      expect(aus).toContain("was-waere-panel");
      expect(an).toBe(aus);
    }
  });
  it("la bande (avec le panneau ouvert)", () => {
    const band = (extra) => { mit([MODUL_BAND_SCHALTER, WAS_WAERE_SCHALTER, ...extra]); return r(h(ZwillingModulBand, { view: "plan", drole: "chefin", ansichten: ["plan"], jetzt: JETZT, faelle: [], wasWaereOffen: true, wasWaereQuellen: { start: { weeks: W.planWochen(HEUTE) } } })); };
    expect(band([S])).toBe(band([]));
  });
});
