// ============================================================
//  ST-14 (proposition g4a, 14.11.2026) — UNE SEULE RÈGLE POUR LA MAISON VIDE.
//  Aujourd'hui elles sont DEUX : l'Übersicht chiffre la maison sans occupant
//  100 % Leerstand, la Statistik pose le loyer entier sur le chantier de
//  rattachement (Wortlaut 45). `leerstandStatistikAbweichung` ne fait que NOMMER
//  l'écart — un pansement.
//  La règle unique vit dans `statistik/sammler.js` (couloir C2a, pas le mien).
//  CETTE MOITIÉ-CI : sous leerstand:eine_regel = "an", il n'y a plus d'écart à
//  nommer et l'alerte s'en va. ÉTEINT : l'alerte reste, au mot près.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

let SCHALTER = {};
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));
// reprise 19.11 : en prod, unterkunft/logic.js lit la clé par lib/schalterKarte.js — on la sert aussi par là
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => SCHALTER[k] === "an" }));

import fs from "node:fs";
import { leerstandStatistikAbweichung, leerstandEineRegelAn,
  LEERSTAND_EINE_REGEL_SCHALTER } from "../logic.js";

const MONAT = "2026-12";
// une maison LOUÉE que personne n'occupe : aucune Zuordnung, aucune Belegung
const LEER = { id: "u-leer", name: "Haus Leer", plaetze: 4, baustelle: "Baustelle Nord", belegungen: [] };
const VERTRAG = { id: "v-leer", unterkunftId: "u-leer", von: "2026-01-01", bis: "2027-12-31",
  betrag: 900, nebenkosten: 100, zyklus: "monatlich", status: "Aktiv" };

const ecart = () => leerstandStatistikAbweichung([LEER], [], [VERTRAG], MONAT);

beforeEach(() => { SCHALTER = {}; });

describe("ST-14 · la maison vide, une seule règle", () => {
  it("ÉTEINT — l'écart est nommé, comme aujourd'hui : la maison, son mois, son montant", () => {
    expect(leerstandEineRegelAn()).toBe(false);
    expect(ecart()).toEqual([{ unterkunftId: "u-leer", name: "Haus Leer", monat: MONAT,
      betrag: 1000, statistikBaustelle: "Baustelle Nord" }]);
  });

  it("ALLUMÉ — plus d'écart à nommer : l'alerte disparaît de l'écran", () => {
    SCHALTER = { [LEERSTAND_EINE_REGEL_SCHALTER]: "an" };
    expect(leerstandEineRegelAn()).toBe(true);
    expect(ecart()).toEqual([]);
  });

  it("la clé est la MÊME des deux côtés — la Statistik et l'écran s'allument ensemble", () => {
    expect(LEERSTAND_EINE_REGEL_SCHALTER).toBe("leerstand:eine_regel");
  });

  it("une maison OCCUPÉE n'a jamais été un écart, allumé ou éteint", () => {
    const zuordnung = [{ id: "z1", unterkunftId: "u-leer", baustelle: "Baustelle Nord",
      von: "2026-12-01", bis: "2026-12-31", beendet: false }];
    expect(leerstandStatistikAbweichung([LEER], zuordnung, [VERTRAG], MONAT)).toEqual([]);
    SCHALTER = { [LEERSTAND_EINE_REGEL_SCHALTER]: "an" };
    expect(leerstandStatistikAbweichung([LEER], zuordnung, [VERTRAG], MONAT)).toEqual([]);
  });

  it("la moitié de la Statistik n'est PAS dans ce couloir : sammler.js n'est pas touché", () => {
    const src = fs.readFileSync(new URL("../logic.js", import.meta.url), "utf8");
    expect(src).toMatch(/sammler\.kostenAusUnterkunft.*couloir C2a/s);
    // l'alerte n'est pas supprimée, seulement rendue muette : le retour est immédiat
    expect(src).toMatch(/if \(leerstandEineRegelAn\(\)\) return out;/);
  });
});
