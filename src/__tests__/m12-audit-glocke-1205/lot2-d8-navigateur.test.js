// ============================================================
//  M12 · audit Glocke (05.12), lot 2 — D8 au NAVIGATEUR : FuhrparkWaechter nomme le véhicule par tuevBezeichnung
//  (fuhrpark/glockeLot2.js). Clé fuhrpark:glocke_lot2_1205 AUS : `${f.kennzeichen}` d'hier (« undefined », « null »,
//  « ») ; AN : « Fahrzeug » pour une Kennzeichen absente ou vide, comme le serveur (20261205100910). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { tuevBezeichnung, GLOCKE_LOT2_SCHALTER } from "../../modules/fuhrpark/glockeLot2.js";

afterEach(() => schalterLeserSetzen(null));
const FAELLE = [{}, { kennzeichen: null }, { kennzeichen: "" }, { kennzeichen: "XX-1" }, { kennzeichen: 12 }, { kennzeichen: "  " }];

describe("D8 · navigateur", () => {
  it("clé AUS : le gabarit d'hier, valeur par valeur", () => {
    for (const f of FAELLE) expect(tuevBezeichnung(f)).toBe(`${f.kennzeichen}`);
  });
  it("clé AN : « Fahrzeug » si absente, null ou vide ; sinon la valeur (règle du serveur)", () => {
    schalterLeserSetzen(() => ({ [GLOCKE_LOT2_SCHALTER]: "an" }));
    expect(FAELLE.map(tuevBezeichnung)).toEqual(["Fahrzeug", "Fahrzeug", "Fahrzeug", "XX-1", "12", "  "]);
  });
  it("FuhrparkWaechter passe par tuevBezeichnung pour les deux textes, et garde son nombre de lignes", () => {
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/fuhrpark/components/FuhrparkWaechter.jsx"), "utf8");
    expect(src.match(/\$\{tuevBezeichnung\(f\)\}\$\{f\.name \? " · " \+ f\.name : ""\} — TÜV/g)).toHaveLength(2);
    expect(src).not.toMatch(/\$\{f\.kennzeichen\}\$\{f\.name/);
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
