// ============================================================
//  ZWILLING · « VERTEILUNG ÜBERNEHMEN » — AUS À L'OCTET (M10-A4, 04.12, lot T16 ; clé client zwilling:verteilung_1204).
//  VRAI React, rendu serveur.
//   ① les empreintes md5 prises sur la base ecb654f141 (fixtures/zwilling-verteilung-1204-aus.json, AVANT la ligne de montage
//      dans NetzCockpit) : Leitung (onglet Abläufe ; Cockpit AN ; Cockpit AN avec R, L, QV-2 allumés) et Büro (Cockpit plein) —
//      sous clé absente, « aus », « AN », « true » (seul « an » allume) ; sous « an » avec tagesbericht:netz éteint : le rendu
//      sans la clé, à l'octet ;
//   ② sous « an » : l'onglet sans Cockpit et le Büro ne changent pas ; la Leitung (Cockpit + Steuerung) voit la carte repliée
//      en plus, et rien d'autre (aucune lecture, aucune liste, aucun bouton d'écriture avant « Vorschlag lesen »).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { FAELLE, md5 } from "./_verteilung-aus-faelle.js";
import { VERTEILUNG_SCHALTER } from "../zwillingVerteilung.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-verteilung-1204-aus.json"), "utf8"));
const KARTE_RE = /<div style="[^"]*" data-cockpit="verteilung">.*?Vorschlag lesen<\/button><\/div>/;

describe("ZWILLING · Verteilung übernehmen — AUS", () => {
  it("① AUS : les 4 rendus d'hier à l'octet (md5 de la base ecb654f141), sous toutes les formes d'AUS", () => {
    expect(VERTEILUNG_SCHALTER).toBe("zwilling:verteilung_1204");
    expect(BASIS.basis).toBe("ecb654f141");
    expect(Object.keys(BASIS.md5)).toHaveLength(4);
    for (const aus of [{}, { [VERTEILUNG_SCHALTER]: "aus" }, { [VERTEILUNG_SCHALTER]: "AN" }, { [VERTEILUNG_SCHALTER]: "true" }, { [VERTEILUNG_SCHALTER]: "" }]) {
      for (const [n, f] of Object.entries(FAELLE)) {
        const h = f(aus);
        expect(md5(h), `${n} ${JSON.stringify(aus)}`).toBe(BASIS.md5[n]);
        expect(h.length, n).toBe(BASIS.laenge[n]);
      }
    }
    for (const [n, f] of Object.entries(FAELLE)) expect(f({ [VERTEILUNG_SCHALTER]: "an", "tagesbericht:netz": "aus" }), n).toBe(f({ "tagesbericht:netz": "aus" }));
  });

  it("② AN : onglet sans Cockpit et Büro inchangés ; Leitung + Cockpit : la carte repliée en plus, seule différence", () => {
    const an = { [VERTEILUNG_SCHALTER]: "an" };
    for (const n of ["leitung_tab", "buero_cockpit_voll"]) expect(md5(FAELLE[n](an)), n).toBe(BASIS.md5[n]);
    for (const n of ["leitung_cockpit", "leitung_cockpit_voll"]) {
      const h = FAELLE[n](an);
      if (!h.includes('data-cockpit="verteilung"')) { expect(md5(h), n).toBe(BASIS.md5[n]); continue; }   // sans le droit de la Steuerung : rien
      expect(md5(h), n).not.toBe(BASIS.md5[n]);
      expect(h.match(/data-cockpit="verteilung"/g), n).toHaveLength(1);
      expect(h).toContain("Verteilung übernehmen");
      expect(h).toContain('data-verteilung-geste="lesen"');
      expect(h).not.toContain('data-verteilung="liste"');
      expect(h).not.toContain('data-verteilung-geste="uebernehmen"');
      expect(h.replace(KARTE_RE, ""), n).toHaveLength(BASIS.laenge[n]);
      expect(md5(h.replace(KARTE_RE, "")), n).toBe(BASIS.md5[n]);
    }
    expect(FAELLE.leitung_cockpit_voll(an)).toContain('data-cockpit="verteilung"');   // le Cockpit plein a la Steuerung : la carte y est
  });
});
