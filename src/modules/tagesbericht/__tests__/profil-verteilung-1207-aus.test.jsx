// ============================================================
//  M3-P3 (07.12) — « PROFIL-VERTEILUNG (v2) » : AUS À L'OCTET (clé netz:profil_verteilung_1207). VRAI React, rendu serveur.
//   ① les empreintes md5 prises sur la base prod 4de960805e (fixtures/profil-verteilung-1207-aus.json, même helper
//      _verteilung-aus-faelle.js, UTC = Europe/Berlin) : Leitung (onglet Abläufe ; Cockpit ; Cockpit plein) et Büro, avec et
//      sans la Verteilung T16 allumée (elle l'est en prod) — sous clé absente, « aus », « AN », « true », « » ; « an » avec
//      tagesbericht:netz éteint : le rendu sans la clé ;
//   ② sous « an » : l'onglet sans Cockpit et le Büro ne changent pas ; la Leitung (Cockpit + Steuerung) voit la carte repliée
//      en plus, et rien d'autre (aucune lecture, aucune liste, aucun bouton d'écriture avant « Vorschlag lesen »).
//  23.12.2026 : empreintes du Cockpit reprises, une date dit maintenant son année (« seit 30.11.2026 »), rien d’autre.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { FAELLE, md5 } from "./_verteilung-aus-faelle.js";
import { PROFIL_VERTEILUNG_SCHALTER as K } from "../profilVerteilung.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/profil-verteilung-1207-aus.json"), "utf8"));
const T16 = { ohne_t16: {}, mit_t16: { "zwilling:verteilung_1204": "an" } };
const KARTE_RE = /<div style="[^"]*" data-cockpit="profil-verteilung">.*?Vorschlag lesen<\/button><\/div>/;
// R214 (13.12.2026, clé zwilling:alt_rueckbau_1213) : la carte T16 « Verteilung übernehmen » est retirée du code ; avec la clé
// T16 allumée, le Cockpit rend donc à l'octet la base SANS T16 (même md5, même longueur) et ne porte aucune carte T16.
const REF = (n, t) => `${n}:ohne_t16`;

describe("Profil-Verteilung (v2) — AUS", () => {
  it("① AUS : les 8 rendus de la base 4de960805e à l'octet, sous toutes les formes d'AUS", () => {
    expect(K).toBe("netz:profil_verteilung_1207");
    expect(BASIS.basis).toBe("4de960805e");
    expect(Object.keys(BASIS.md5)).toHaveLength(8);
    for (const aus of [{}, { [K]: "aus" }, { [K]: "AN" }, { [K]: "true" }, { [K]: "" }]) {
      for (const [t, tk] of Object.entries(T16)) {
        for (const [n, f] of Object.entries(FAELLE)) {
          const h = f({ ...tk, ...aus });
          expect(md5(h), `${n}:${t} ${JSON.stringify(aus)}`).toBe(BASIS.md5[REF(n, t)]);
          expect(h.length).toBe(BASIS.laenge[REF(n, t)]);
          expect(h, `${n}:${t}`).not.toContain('data-cockpit="verteilung"');
        }
      }
    }
    for (const [n, f] of Object.entries(FAELLE)) expect(f({ [K]: "an", "tagesbericht:netz": "aus" }), n).toBe(f({ "tagesbericht:netz": "aus" }));
  });

  it("② AN : onglet sans Cockpit et Büro inchangés ; Leitung + Cockpit : la carte repliée en plus, seule différence", () => {
    for (const [t, tk] of Object.entries(T16)) {
      const an = { ...tk, [K]: "an" };
      for (const n of ["leitung_tab", "buero_cockpit_voll"]) expect(md5(FAELLE[n](an)), n).toBe(BASIS.md5[REF(n, t)]);
      for (const n of ["leitung_cockpit", "leitung_cockpit_voll"]) {
        const h = FAELLE[n](an);
        expect(h.match(/data-cockpit="profil-verteilung"/g), `${n}:${t}`).toHaveLength(1);
        expect(h).toContain("Profil-Verteilung (v3)");   // M3-V3 (08.12) : la carte porte la proposition v3 (hier : « (v2) ») — même assertion, nouveau titre
        expect(h).toContain('data-profil-verteilung-geste="lesen"');
        expect(h).not.toContain('data-profil-verteilung="liste"');
        expect(h).not.toContain('data-profil-verteilung-geste="uebernehmen"');
        const ohne = h.replace(KARTE_RE, "");
        expect(ohne.length, `${n}:${t}`).toBe(BASIS.laenge[REF(n, t)]);
        expect(md5(ohne), `${n}:${t}`).toBe(BASIS.md5[REF(n, t)]);
        expect(h, `${n}:${t}`).not.toContain('data-cockpit="verteilung"');   // R214 : plus de carte T16 devant elle
      }
    }
    console.log(`[P3] md5 client AUS (base 4de960805e) ${JSON.stringify(BASIS.md5)}`);
  });
});
