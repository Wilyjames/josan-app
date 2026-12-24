// ============================================================
//  ZWILLING · « VERTEILUNG ÜBERNEHMEN » — AUS À L'OCTET (M10-A4, 04.12, lot T16 ; clé client zwilling:verteilung_1204).
//  VRAI React, rendu serveur.
//   ① les empreintes md5 prises sur la base ecb654f141 (fixtures/zwilling-verteilung-1204-aus.json, AVANT la ligne de montage
//      dans NetzCockpit) : Leitung (onglet Abläufe ; Cockpit AN ; Cockpit AN avec R, L, QV-2 allumés) et Büro (Cockpit plein) —
//      sous clé absente, « aus », « AN », « true » (seul « an » allume) ; sous « an » avec tagesbericht:netz éteint : le rendu
//      sans la clé, à l'octet ;
//   ② sous « an » (R214, 13.12.2026, clé zwilling:alt_rueckbau_1213 : la carte est retirée, le catalogue du Regler distribue) :
//      les 4 rendus restent ceux d'hier, à l'octet — aucune carte, nulle part.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { FAELLE, md5 } from "./_verteilung-aus-faelle.js";
import { VERTEILUNG_SCHALTER } from "../zwillingVerteilung.js";
import { ohneErstenFall } from "./_erster-fall-1224.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-verteilung-1204-aus.json"), "utf8"));
const KARTE_RE = /<div style="[^"]*" data-cockpit="verteilung">.*?Vorschlag lesen<\/button><\/div>/;

describe("ZWILLING · Verteilung übernehmen — AUS", () => {   // FUSION (15.12, ordre DOK) : horloge FIGÉE au 04.12.2026 12:00Z — la liste du Motor se trie par âge relatif à « maintenant » ; depuis le 15.12 l'ordre change (rouge sans changement de corps) ; assertions inchangées
  beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-04T12:00:00Z")); });
  afterAll(() => { vi.useRealTimers(); });
  it("① AUS : les 4 rendus d'hier à l'octet (md5 de la base ecb654f141), sous toutes les formes d'AUS", () => {
    expect(VERTEILUNG_SCHALTER).toBe("zwilling:verteilung_1204");
    expect(BASIS.basis).toBe("ecb654f141");
    expect(Object.keys(BASIS.md5)).toHaveLength(4);
    for (const aus of [{}, { [VERTEILUNG_SCHALTER]: "aus" }, { [VERTEILUNG_SCHALTER]: "AN" }, { [VERTEILUNG_SCHALTER]: "true" }, { [VERTEILUNG_SCHALTER]: "" }]) {
      for (const [n, f] of Object.entries(FAELLE)) {
        const h = ohneErstenFall(f(aus));
        expect(md5(h), `${n} ${JSON.stringify(aus)}`).toBe(BASIS.md5[n]);
        expect(h.length, n).toBe(BASIS.laenge[n]);
      }
    }
    for (const [n, f] of Object.entries(FAELLE)) expect(f({ [VERTEILUNG_SCHALTER]: "an", "tagesbericht:netz": "aus" }), n).toBe(f({ "tagesbericht:netz": "aus" }));
  });

  it("② AN (R214, 13.12.2026 : la carte est retirée, clé zwilling:alt_rueckbau_1213) : les 4 rendus d'hier à l'octet, aucune carte", () => {
    const an = { [VERTEILUNG_SCHALTER]: "an" };
    for (const n of Object.keys(FAELLE)) {
      const h = ohneErstenFall(FAELLE[n](an));
      expect(md5(h), n).toBe(BASIS.md5[n]);
      expect(h.length, n).toBe(BASIS.laenge[n]);
      expect(h, n).not.toContain('data-cockpit="verteilung"');
      expect(h, n).not.toContain("Verteilung übernehmen");
      expect(KARTE_RE.test(h), n).toBe(false);
    }
  });
});
