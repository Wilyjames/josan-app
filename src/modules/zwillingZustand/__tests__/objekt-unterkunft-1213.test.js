// ============================================================
//  Z1-HF4 (13.12.2026) — audit A l. 189 : le journal relié à l'OBJET logement. Clé NEUVE zwilling:objekt_unterkunft_1213.
//  Monde INVENTÉ.
//   ① AUS : leerstandKonstate rend null, sinnAbgleichen n'envoie rien (même avec zustand + alle_sinne)
//   ② AN : une maison vide / sous-occupée → objekt_art « unterkunft », référence hachée (16 hex), catalogue 1e559adf53,
//      titulaires verwaltung + unterkunft ; ni montant, ni coût, ni euro ; « unnoetig » / « nutzlos » ne partent pas
//   ③ le Wächter l'appelle sur la ligne de leerstandGlocken, sans ligne ajoutée (zeilenneutral), et le serveur accepte la sorte
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";

const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, schalterAn: (k) => KARTE.an.has(k) };
});
import { ZUSTAND_SCHALTER } from "../zustand.js";
import { SINNE_SCHALTER, sinnAbgleichen, _bruckeZuruecksetzen, leerstandKonstate, OBJEKT_UNTERKUNFT_SCHALTER } from "../assistenten.js";
import { leerstandGlocken } from "../../unterkunft/glocken.js";

beforeEach(() => { KARTE.an.clear(); _bruckeZuruecksetzen(); });
const FUNDE = [
  { typ: "leer", unterkunftId: "uk-1", name: "Haus Erfunden 1", kostenMonat: 900, text: "Haus Erfunden 1: leer — 900,00 €/Monat für niemanden" },
  { typ: "unterbelegt", unterkunftId: "uk-2", name: "Haus Erfunden 2", belegt: 3, plaetze: 12, leerePlaetze: 9, leerKostenMonat: 2250, text: "x" },
  { typ: "unnoetig", unterkunftId: "uk-3", name: "Haus 3" },
];

describe("l. 189 · logement relié à son objet (zwilling:objekt_unterkunft_1213)", () => {
  it("① AUS : rien ne part", () => {
    KARTE.an.add(ZUSTAND_SCHALTER); KARTE.an.add(SINNE_SCHALTER);
    expect(leerstandKonstate(FUNDE, "2026-12-13")).toBeNull();
    expect(sinnAbgleichen("unterkunft_leerstand", (f) => leerstandKonstate(f, "2026-12-13"), FUNDE)).toBeNull();
  });
  it("② AN : objet unterkunft, hachage, sans montant", () => {
    KARTE.an.add(OBJEKT_UNTERKUNFT_SCHALTER);
    const k = leerstandKonstate(FUNDE, "2026-12-13");
    expect(k).toHaveLength(2);
    for (const x of k) {
      expect(x.objekt_art).toBe("unterkunft");
      expect(x.objekt_ref).toMatch(/^[0-9a-f]{16}$/);
      expect(x.id).toBe(`unterkunft:${x.objekt_ref}`);
      expect(x.katalog_id).toBe("1e559adf53");
      expect(x.inhaber).toEqual(["verwaltung", "unterkunft"]);
      expect(x.frist).toBe("2026-12-20");
      expect(JSON.stringify(x)).not.toMatch(/€|900|2250|kosten|euro/i);
    }
    expect(k[0].titel).toBe("Leerstand · Haus Erfunden 1 · ohne Belegung");
    expect(k[0].schwere).toBe("orange");
    expect(k[1].daten.anzahl).toBe(9);
    expect(k[0].objekt_ref).not.toBe(k[1].objekt_ref);
    expect(leerstandKonstate(FUNDE, "2026-12-13")).toEqual(k);   // déterministe
  });
  it("②bis : branché sur la vraie sortie de leerstandGlocken", () => {
    KARTE.an.add(OBJEKT_UNTERKUNFT_SCHALTER);
    const l = leerstandGlocken({ unterkuenfte: [], zuordnungen: [], vertraege: [], heute: "2026-12-13" });
    expect(Array.isArray(l.funde)).toBe(true);
    expect(leerstandKonstate(l.funde, "2026-12-13")).toEqual([]);
  });
  it("③ Wächter : une ligne inchangée en nombre ; le serveur connaît la sorte « unterkunft »", () => {
    const src = readFileSync("src/modules/unterkunft/components/UnterkunftWaechter.jsx", "utf8");
    const z = src.split("\n").find((l) => l.includes("warnAuslastung: regeln.warnAuslastung, tt });"));
    expect(z).toMatch(/sinnAbgleichen\("unterkunft_leerstand", \(f\) => leerstandKonstate\(f, heute\), l\.funde\)/);
    const mig = readFileSync("supabase/migrations/20261213050000_zwilling_ein_zustand.sql", "utf8");
    expect(mig).toMatch(/objekt_art in \('person', 'schicht', 'baustelle', 'lv_position', 'fahrzeug', 'unterkunft'/);
  });
});
