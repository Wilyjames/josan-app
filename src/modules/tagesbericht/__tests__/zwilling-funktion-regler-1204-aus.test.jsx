// ============================================================
//  ZWILLING · « Funktion einstellen » (lot T7, M10-A8 04.12) — AUS À L'OCTET (rendu serveur, calculs purs d'hier).
//  Les empreintes md5 ont été prises sur la base 0f97a0f99a (prod ecb654f141 + lot T9 @88189d7445), AVANT tout changement du lot,
//  avec le MÊME fichier _funktion-regler-aus.js (fixtures/zwilling-funktion-regler-1204-aus.json ; FUNKTION_REGLER_FIXTURE_SCHREIBEN=1
//  la réécrit — sur la base seulement) :
//   · l'onglet Abläufe de la Leitung : Cockpit seul, + Steuerung (carte « Was wäre » montée), + T9, + toutes les clés du jumeau ; sans Cockpit ;
//   · « rein » : tout ce que rendent les calculs d'hier (wasWaere.js, simuliereSignal) sur les 48 Abläufe de la prod.
//  Sous la clé zwilling:funktion_regler_1204 absente, « aus », « AN », « true », « » ; « an » sans tagesbericht:netz ; « an » sans
//  le droit de la Steuerung. AN : le seul ajout est la carte du lot, FERMÉE (rien n'est lu ni calculé). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { FAELLE, md5, REGLER_SCHLUESSEL } from "./_funktion-regler-aus.js";

const DATEI = path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-funktion-regler-1204-aus.json");
const NAMEN = ["cockpit", "cockpit_steuerung", "cockpit_t9", "cockpit_alles", "tab", "rein"];
if (process.env.FUNKTION_REGLER_FIXTURE_SCHREIBEN === "1") {
  const m = {}; const l = {};
  for (const n of NAMEN) { const t = FAELLE[n]({}); m[n] = md5(t); l[n] = t.length; }
  fs.writeFileSync(DATEI, JSON.stringify({ basis: "0f97a0f99a", schluessel: REGLER_SCHLUESSEL, md5: m, laenge: l }, null, 1) + "\n");
}
const BASIS = JSON.parse(fs.readFileSync(DATEI, "utf8"));
// Décision M10 65 (porte visuelle 5, M10-V5) : sous la clé AN de T9, la carte « Was wäre » fermée est rendue premium ; sa nouvelle
// empreinte AN explicite est celle du banc de T9 (zwilling-was-waere-komplett-1204-aus : md5 4f102d6c…, 26224 octets). La forme
// cockpit_t9 (T9 AN, T7 AUS) la reprend à l'octet. Même principe pour cockpit_alles (toutes les clés AN du jumeau sauf T7) : rendu premium
// des portes visuelles 5 et 6 (T9, T10, G1-bis …) ; vérifié contre la base : même texte (hors glyphes remplacés par des icônes) et
// mêmes boutons/champs avec les mêmes attributs data-/aria-/disabled/title. Les formes sans clé AN restent la base à l'octet (fixture inchangée).
const ERWARTET = { ...BASIS.md5, cockpit_t9: "2c7e3400eca0eaa2fdcf4cb50b7e7154", cockpit_alles: "ac2ef9efa94c946f6952ffc3bcd1315f" };
const AUS = [undefined, "aus", "AN", "true", ""];
const mit = (w) => (w === undefined ? {} : { [REGLER_SCHLUESSEL]: w });
const SSR = NAMEN.filter((n) => n !== "rein");

describe("lot T7 — AUS à l'octet (rendu serveur, calculs purs)", () => {   // FUSION (15.12, ordre DOK) : horloge FIGÉE au 04.12.2026 12:00Z (base 0f97a0f99a où les empreintes ont été prises) — « tab » changeait après minuit à Berlin ; assertions inchangées
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-04T12:00:00Z")); });
  afterAll(() => { vi.useRealTimers(); });
  it("la base et les cas", () => {
    expect(BASIS.basis).toBe("0f97a0f99a");
    expect(BASIS.schluessel).toBe(REGLER_SCHLUESSEL);
    expect(Object.keys(BASIS.md5)).toEqual(NAMEN);
  });
  it("onglet Leitung (5 formes du Cockpit) : les md5 de la base sous toutes les formes d'AUS", () => {
    for (const w of AUS) for (const n of SSR) expect(md5(FAELLE[n](mit(w))), `${n} ${w}`).toBe(ERWARTET[n]);
  });
  it("« an » sans tagesbericht:netz, sans le droit de la Steuerung, sans « Was wäre » : rien ne change", () => {
    for (const n of SSR) expect(FAELLE[n]({ [REGLER_SCHLUESSEL]: "an", "tagesbericht:netz": "aus" }), n).toBe(FAELLE[n]({ "tagesbericht:netz": "aus" }));
    const ohneSteuerung = { "zwilling:steuerung_1201": "aus" };
    for (const n of ["cockpit", "cockpit_t9", "cockpit_alles"]) expect(FAELLE[n]({ ...ohneSteuerung, [REGLER_SCHLUESSEL]: "an" }), `${n} sans Steuerung`).toBe(FAELLE[n](ohneSteuerung));
    const ohneWasWaere = { "zwilling:was_waere_1203": "aus" };
    for (const n of ["cockpit", "cockpit_t9", "cockpit_alles"]) expect(FAELLE[n]({ ...ohneWasWaere, [REGLER_SCHLUESSEL]: "an" }), `${n} sans Was wäre`).toBe(FAELLE[n](ohneWasWaere));
    expect(md5(FAELLE.tab({ [REGLER_SCHLUESSEL]: "an" })), "sans Cockpit").toBe(BASIS.md5.tab);
  });
  it("les calculs d'hier (wasWaere.js, simuliereSignal) : le md5 de la base", () => {
    const t = FAELLE.rein();
    expect(t.length).toBe(BASIS.laenge.rein);
    expect(md5(t)).toBe(BASIS.md5.rein);
  });
  it("AN (avec la Steuerung) : le seul ajout est la carte du lot, fermée — rien n'est lu ni calculé", () => {
    for (const n of ["cockpit_steuerung", "cockpit_t9", "cockpit_alles"]) {
      const h = FAELLE[n]({ [REGLER_SCHLUESSEL]: "an" });
      expect(md5(h), n).not.toBe(ERWARTET[n]);
      expect(h).toContain('data-cockpit="funktion-regler"');
      expect(h).not.toMatch(/data-fregler-ergebnis|data-fregler-form|data-fregler-liest/);
      const a = h.lastIndexOf("<div", h.indexOf('data-cockpit="funktion-regler"'));
      // la fin de la carte : le </div> qui referme son <div> racine (compte des <div … > et </div>, aucune marque dans le produit)
      let tiefe = 0; let ende = -1;
      const marke = /<div\b|<\/div>/g; marke.lastIndex = a;
      for (let m = marke.exec(h); m; m = marke.exec(h)) {
        tiefe += m[0] === "</div>" ? -1 : 1;
        if (tiefe === 0) { ende = m.index + m[0].length; break; }
      }
      expect(ende, `${n} : la carte se referme`).toBeGreaterThan(a);
      expect(md5(h.slice(0, a) + h.slice(ende)), `${n} sans la carte`).toBe(ERWARTET[n]);
    }
  });
});
