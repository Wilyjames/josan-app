// ============================================================
//  HOTFIX LV-HÜLLE (REPRISE, 16.12.2026) — clé client hotfix:lv_huelle_gemessen_1215. DONNÉES INVENTÉES.
//  Le cas du téléphone de la Chefin : « 0 · Hülle reicht nicht · Prognose für 4 Projekte noch nicht gemessen » — un
//  faux 0, compté sur des projets dont la prévision n'est pas mesurée.
//   ① clé AUS (absente, « aus », « AN », « ja ») : le Befund d'aujourd'hui, À L'OCTET — relevé `fixtures/aus-8483d8f83e.json`
//     écrit par CE fichier exécuté sur 8483d8f83e (LVH_DUMP=1), avec R7 (chiffres_ressourcen_1215) éteinte et allumée ;
//   ② clé AN : 0 mesuré → « – … nicht gemessen » (jamais 0) ; partiel → « X von N gemessen », le nombre ne compte que
//     les mesurés ; tout mesuré → le vrai nombre ;
//   ③ la tuile « Funktion außerhalb LV » = le nombre de lignes de la liste, et dit ses Schichten.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync, writeFileSync } from "node:fs";
import * as W from "./welt.js";

const KEY = "hotfix:lv_huelle_gemessen_1215";
const R7 = "hotfix:chiffres_ressourcen_1215";
const FIX = new URL("./fixtures/aus-8483d8f83e.json", import.meta.url);

async function lade(karte) {
  vi.resetModules();
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; }, clear: () => ls.clear() });
  const F = await import("../../data/backendFlag.js");
  F._readFromFuerBank(karte);
  const S = await import("../../lib/schalterKarte.js");
  S.schalterLeserSetzen(() => karte);
  return import("../../modules/zwillingRegler/verhalten/projekteZwilling.js");
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
const ohneProjekt = (b) => JSON.stringify({ ...b, aktion: b.aktion ? { ...b.aktion, los: typeof b.aktion.los } : b.aktion, zeilen: (b.zeilen || []).map(({ projekt, ...z }) => z) });
const befund = (Z, welt) => Z.projekteBefund({ projekte: W.WELTEN[welt], nachtraege: [], weeks: W.WEEKS, kataloge: {}, heute: W.HEUTE, oeffnen: () => {} });

async function releve(karte) {
  const Z = await lade(karte);
  const out = {};
  for (const welt of Object.keys(W.WELTEN)) out[welt] = ohneProjekt(befund(Z, welt));
  return out;
}

describe("hotfix:lv_huelle_gemessen_1215 — LV-Hülle : « nicht gemessen », jamais un faux 0", () => {
  it("① AUS : à l'octet de 8483d8f83e (clé absente, « aus », « AN », « ja » ; R7 éteinte et allumée)", async () => {
    const ist = {};
    for (const r7 of [false, true]) for (const v of [undefined, "aus", "AN", "ja"]) {
      const karte = { ...(r7 ? { [R7]: "an" } : {}), ...(v === undefined ? {} : { [KEY]: v }) };
      ist[`r7=${r7}|key=${v}`] = await releve(karte);
    }
    if (process.env.LVH_DUMP) writeFileSync(FIX, JSON.stringify(ist, null, 1) + "\n");
    const soll = JSON.parse(readFileSync(FIX, "utf8"));
    expect(ist).toEqual(soll);
    for (const k of Object.keys(ist)) expect(JSON.stringify(ist[k])).toBe(JSON.stringify(soll[k]));
  });

  for (const r7 of [false, true]) {
    const karte = { [KEY]: "an", ...(r7 ? { [R7]: "an" } : {}) };

    it(`② AN (R7 ${r7 ? "an" : "aus"}) : aucun projet mesuré → « nicht gemessen », jamais 0`, async () => {
      const b = befund(await lade(karte), "keinGemessen");
      for (const z of b.zahlen.slice(0, 2)) {
        expect(z.n).toBe("–");
        expect(z.text).toMatch(/nicht gemessen/);
        expect(z.text).toMatch(/Prognose für 2 Projekte fehlt/);
      }
      expect(b.zahlen[0].text).toMatch(/^Hülle reicht nicht/);
      expect(b.zahlen[1].text).toMatch(/^Nachtrag vorbereiten/);
      expect(b.zahlen.some((z) => z.n === 0)).toBe(false);
    });

    it(`② AN (R7 ${r7 ? "an" : "aus"}) : partiel → « X von N gemessen », le nombre ne compte que les mesurés`, async () => {
      const b = befund(await lade(karte), "teil");
      expect(b.zahlen[0]).toEqual({ n: 0, text: "Hülle reicht nicht · 1 von 3 gemessen", ton: "ok" });
      expect(b.zahlen[1]).toEqual({ n: 0, text: "Nachtrag vorbereiten · 1 von 3 gemessen", ton: "ok" });
    });

    it(`② AN (R7 ${r7 ? "an" : "aus"}) : tout mesuré → le vrai nombre, égal aux lignes de la liste`, async () => {
      const b = befund(await lade(karte), "alle");
      expect(b.zahlen[0]).toEqual({ n: 1, text: "Hülle reicht nicht · 2 von 2 gemessen", ton: "orange" });
      expect(b.zahlen[1]).toEqual({ n: 1, text: "Nachtrag vorbereiten · 2 von 2 gemessen", ton: "orange" });
      expect(b.zeilen.filter((z) => /LV-Hülle|Prognose/.test(z.grund)).length).toBe(b.zahlen[0].n);
      expect(b.zeilen.filter((z) => /Nachtrag jetzt vorbereiten/.test(z.grund)).length).toBe(b.zahlen[1].n);
    });

    it(`② AN (R7 ${r7 ? "an" : "aus"}) : panneau calme — la base est dite, sans « bleiben in ihrer LV-Hülle »`, async () => {
      const Z = await lade(karte);
      expect(befund(Z, "ruhigLeer").ruhigText).toBe("Keine geplante Funktion außerhalb des LV — LV-Hülle bis zum Ende: nicht gemessen (kein Projekt mit LV-Soll)");
      expect(befund(Z, "ruhigOhne").ruhigText).toBe("Keine geplante Funktion außerhalb des LV — LV-Hülle bis zum Ende: nicht gemessen (Prognose für 1 Projekt fehlt)");
    });

    it(`③ AN (R7 ${r7 ? "an" : "aus"}) : la tuile « Funktion außerhalb LV » = la liste, et dit ses Schichten`, async () => {
      for (const welt of ["keinGemessen", "teil"]) {
        const b = befund(await lade(karte), welt);
        const liste = b.zeilen.filter((z) => z.klein === "geplant");
        const schichten = liste.reduce((s, z) => s + Number(/\((\d+) Schicht/.exec(z.grund)[1]), 0);
        expect(b.zahlen[2].n).toBe(liste.length);
        expect(b.zahlen[2].n).toBe(3);
        expect(b.zahlen[2].text).toBe(`Funktionen außerhalb LV (je Projekt) · ${schichten} Schichten geplant`);
        expect(schichten).toBe(4);
        expect(b.titel).toBe("3 geplante Funktionen stehen nicht im LV");
      }
    });
  }
});
