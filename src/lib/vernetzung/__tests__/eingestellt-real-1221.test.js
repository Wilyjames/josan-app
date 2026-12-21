// C2-PS-EING paquet 2 (21.12.2026) — clé planspiel:eingestellt_real_1221 : niveau standard 4 de l'exécution réelle.
// Aucune base : carte des clés posée en mémoire. DONNÉES INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { AUSFUEHRER_SCHALTER, REAL_STANDARD_SCHALTER, REAL_STANDARD_STUFE, vernetzungQuellen } from "../leser.js";
import { automatikStufe, wirkungSchalter, _bancLaufLeeren } from "../lauf.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";

const ABLAUF = "D4.datencenter.registerNachfuehrung";
const AN = { [VERNETZUNG_SCHALTER]: "an", [AUSFUEHRER_SCHALTER]: "an", [wirkungSchalter("verw")]: "an" };
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => { karte({}); schalterLeserSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); _bancLaufLeeren(); });

describe("paquet 2 · lib/vernetzung", () => {
  it("clé AUS : vernetzungQuellen sans standard ; automatikStufe Standard → null (comme avant)", () => {
    karte(AN);
    expect(vernetzungQuellen()).not.toHaveProperty("standard");
    expect(automatikStufe({ ablauf: ABLAUF })).toBeNull();
  });
  it("clé AN : standard 4 ; un Ablauf jamais réglé agit au niveau 4", () => {
    karte({ ...AN, [REAL_STANDARD_SCHALTER]: "an" });
    expect(REAL_STANDARD_STUFE).toBe(4);
    expect(vernetzungQuellen().standard).toBe(4);
    expect(automatikStufe({ ablauf: ABLAUF })).toBe(4);
  });
  it("clé AN, niveau réglé : le réglage (Manuell) l'emporte", () => {
    karte({ ...AN, [REAL_STANDARD_SCHALTER]: "an" });
    autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:verw_1214"].includes(k)); autopilotStufenSetzen({ verw: 3 });
    expect(automatikStufe({ ablauf: ABLAUF })).toBe(3);
  });
  it("clé AN mais domaine AUS : rien ne part", () => {
    karte({ [REAL_STANDARD_SCHALTER]: "an" });
    expect(automatikStufe({ ablauf: ABLAUF })).toBeNull();
  });
});
