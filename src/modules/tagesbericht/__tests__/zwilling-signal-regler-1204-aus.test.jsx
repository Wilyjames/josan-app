// ============================================================
//  ZWILLING · « Schwellen in Tagen und Priorität » (lot T6a, M10-A7 04.12) — RENDU SERVEUR, VRAI React. AUS = l'app d'hier
//  À L'OCTET : empreintes md5 prises sur la base ecb654f141 (prod 04.12) AVANT toute retouche de SignalSchwelleTeil.jsx
//  (commit 24be283fef, fixtures/zwilling-signal-regler-1204-aus.json), avec le MÊME rendu (_signal-regler-aus-render.js) :
//  la partie « Schwelle eines Signals » du lot S (ses Schwellen lues ; avant sa lecture), la carte du lot R sur un brouillon
//  signal_schwelle, le Cockpit (Leitung, Büro) — lots R et S allumés, sous la clé T6a absente, « aus », « AN », « true », « ».
//  AN : la partie du lot S d'hier est un PRÉFIXE intact ; la sous-partie neuve arrive REPLIÉE, sans aucun appel. DONNÉES INVENTÉES.
// ============================================================
import { ohneFristJahr } from "./_fristJahr1223.js";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { ALLES_AN, cockpit, regelKarte, SCHWELLE_ENTWURF, teil, teilLaedt } from "./_signal-regler-aus-render.js";
import { SIGNAL_REGLER_SCHALTER, zwillingSignalReglerAn, _bancReglerClientSetzen } from "../zwillingSignalRegler.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-signal-regler-1204-aus.json"), "utf8"));
const md5 = (s) => crypto.createHash("md5").update(ohneFristJahr(s)).digest("hex");
const AUS = [undefined, "aus", "AN", "true", ""];
const mitT = (w) => (w === undefined ? { ...ALLES_AN } : { ...ALLES_AN, [SIGNAL_REGLER_SCHALTER]: w });

describe("lot T6a — AUS à l'octet (base ecb654f141)", () => {
  it("la partie du lot S (Schwellen lues ; avant la lecture), la carte du lot R (brouillon signal_schwelle), le Cockpit (Leitung, Büro) : md5 = la base", async () => {
    for (const w of AUS) {
      const t = teil(mitT(w));
      expect(md5(t), String(w)).toBe(BASIS.teil);
      expect(t.length, String(w)).toBe(BASIS.teil_laenge);
      expect(md5(teilLaedt(mitT(w))), String(w)).toBe(BASIS.teil_laedt);
      expect(md5(await regelKarte(mitT(w), SCHWELLE_ENTWURF)), String(w)).toBe(BASIS.r_karte_schwelle);
      expect(md5(cockpit(mitT(w), "chefin")), String(w)).toBe(BASIS.cockpit_leitung);
      expect(md5(cockpit(mitT(w), "verwaltung")), String(w)).toBe(BASIS.cockpit_verwaltung);
      expect(t).not.toContain("data-regler");
    }
  });
  it("la clé : seule « an » (avec tagesbericht:netz) l'allume ; toute erreur du lecteur = AUS", () => {
    const an = (karte) => { schalterLeserSetzen(() => karte); try { return zwillingSignalReglerAn(); } finally { schalterLeserSetzen(null); } };
    for (const w of AUS) expect(an(mitT(w)), String(w)).toBe(false);
    expect(an(mitT("an"))).toBe(true);
    expect(an({ ...mitT("an"), "tagesbericht:netz": "aus" })).toBe(false);
    schalterLeserSetzen(() => { throw new Error("kaputt"); });
    try { expect(zwillingSignalReglerAn()).toBe(false); } finally { schalterLeserSetzen(null); }
  });
  it("AN : la partie d'hier reste un préfixe intact ; la sous-partie neuve arrive repliée — aucun appel au rendu ; Cockpit et carte repliée inchangés", async () => {
    const rufe = [];
    _bancReglerClientSetzen({ rpc: (n) => { rufe.push(n); return Promise.resolve({ data: null, error: null }); } });
    try {
      const an = mitT("an");
      const h = teil(an);
      expect(md5(h)).not.toBe(BASIS.teil);
      const i = h.indexOf('<div style="grid-column:1 / -1');
      expect(h).toContain('data-regler="teil"');
      expect(h).toContain('data-regler-geste="oeffnen"');
      expect(h).toContain('aria-expanded="false"');
      expect(h).not.toMatch(/data-regler-inhalt|data-regler-ergebnis|data-regler-versionen/);
      // tout ce qui précède la sous-partie = la partie d'hier ; et la partie d'hier se referme juste après
      const vor = h.slice(0, h.lastIndexOf('<div style="grid-column:1 / -1'));
      expect(i).toBeGreaterThan(-1);
      expect(vor.length).toBeGreaterThan(500);
      const alt = teil(mitT(undefined));
      expect(alt.slice(0, -"</div>".length)).toBe(vor);
      expect(md5(cockpit(an, "chefin"))).toBe(BASIS.cockpit_leitung);
      expect(md5(cockpit(an, "verwaltung"))).toBe(BASIS.cockpit_verwaltung);
      await Promise.resolve();
      expect(rufe).toEqual([]);
    } finally { _bancReglerClientSetzen(null); }
  });
});
