// ============================================================
//  NETZ · « Alles auf Stufe 3 außer Lohn und Geld » — AUS À L'OCTET (M10-A3, 04.12, lot T14 ; clé client netz:stufe3_vorschlag_1204).
//  Vrai React, rendu serveur. Les empreintes md5 des 8 rendus de _qv2-aus-faelle.js (Leitung onglet et Cockpit, EL, Abteilung,
//  Büro) prises sur la base 08c33c7417 AVANT le montage de la carte (fixtures/netz-stufe3-vorschlag-1204-aus.json).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { FAELLE, md5 } from "./_qv2-aus-faelle.js";
import { STUFE3_VORSCHLAG_SCHALTER } from "../stufe3Vorschlag.js";

describe("④ AUS à l'octet", () => {
  const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/netz-stufe3-vorschlag-1204-aus.json"), "utf8"));
  it("les 8 rendus de la base (md5), clé absente / « aus » / « AN » / « true » ; « an » sans tagesbericht:netz = sans la clé ; « an » : la carte repliée seule en plus", () => {
    expect(Object.keys(BASIS.md5)).toHaveLength(8);
    for (const aus of [{}, { [STUFE3_VORSCHLAG_SCHALTER]: "aus" }, { [STUFE3_VORSCHLAG_SCHALTER]: "AN" }, { [STUFE3_VORSCHLAG_SCHALTER]: "true" }]) {
      for (const [n, f] of Object.entries(FAELLE)) expect(md5(f(aus)), `${n} ${JSON.stringify(aus)}`).toBe(BASIS.md5[n]);
    }
    for (const [n, f] of Object.entries(FAELLE)) expect(f({ [STUFE3_VORSCHLAG_SCHALTER]: "an", "tagesbericht:netz": "aus" }), n).toBe(f({ "tagesbericht:netz": "aus" }));
    const an = { [STUFE3_VORSCHLAG_SCHALTER]: "an" };
    for (const n of ["leitung_tab", "el_schritte", "el_leer", "abteilung_schritte", "abteilung_leer", "buero_schritte", "buero_leer"]) expect(md5(FAELLE[n](an)), n).toBe(BASIS.md5[n]);
    const h = FAELLE.leitung_cockpit(an);
    expect(h).toContain('data-cockpit="stufe3-vorschlag"');
    expect(h).toContain('data-stufe3-geste="laden"');
    expect(h).not.toContain('data-stufe3="vorschlag"');
    expect(h.replace(/<div class="pa2" style="[^"]*" data-cockpit="stufe3-vorschlag">.*?Vorschlag laden<\/button><\/div><\/div>/, "")).toHaveLength(BASIS.laenge.leitung_cockpit);
    // M40-T14F (fusion, relecture-2 §14) : durci — la carte retirée, le reste du Cockpit = la base à l'OCTET (md5), pas seulement en longueur
    expect(h.match(/data-cockpit="stufe3-vorschlag"/g)).toHaveLength(1);
    expect(md5(h.replace(/<div class="pa2" style="[^"]*" data-cockpit="stufe3-vorschlag">.*?Vorschlag laden<\/button><\/div><\/div>/, ""))).toBe(BASIS.md5.leitung_cockpit);
  });
});
