// ============================================================
//  M3-RV (06.12) — Mission 20 : la forme « » (texte vide) de la clé netz:stufe3_vorschlag_1204, que vérifiait
//  netz-paie-schritt-1204-aus.test.jsx (ancien conteneur : AUS = [absente, « aus », « AN », « true », « »]) et qu'aucun banc
//  de la prod (c37f7715ca) ne vérifie : netz-stufe3-vorschlag-1204{,-aus}.test.jsx s'arrêtent à absente / « aus » / « AN » / « true ».
//  Vrai React, rendu serveur (les empreintes de fixtures/netz-stufe3-vorschlag-1204-aus.json, prises sur la base 08c33c7417).
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, afterEach } from "vitest";
import { FAELLE, md5 } from "./_qv2-aus-faelle.js";
import { STUFE3_VORSCHLAG_SCHALTER, stufe3VorschlagAn } from "../stufe3Vorschlag.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { KARTE_NETZ } from "./_netz-cockpit-daten.js";

afterEach(() => { schalterLeserSetzen(null); });

describe("la forme « » de la clé = AUS", () => {
  it("la garde est fausse ; les 8 rendus = la base à l'octet (md5)", () => {
    schalterLeserSetzen(() => ({ ...KARTE_NETZ, [STUFE3_VORSCHLAG_SCHALTER]: "" }));
    expect(stufe3VorschlagAn()).toBe(false);
    schalterLeserSetzen(null);
    const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/netz-stufe3-vorschlag-1204-aus.json"), "utf8"));
    expect(Object.keys(BASIS.md5)).toHaveLength(8);
    expect(Object.keys(FAELLE).sort()).toEqual(Object.keys(BASIS.md5).sort());
    for (const [n, f] of Object.entries(FAELLE)) expect(md5(f({ [STUFE3_VORSCHLAG_SCHALTER]: "" })), n).toBe(BASIS.md5[n]);
  });
});
