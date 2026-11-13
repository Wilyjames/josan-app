// A3-app-T6-01 (porteur, 13.11) — AVANT / APRÈS sur données FICTIVES : la porte du bulletin sous interrupteur.
// AVANT (ee18, ou interrupteur AUS) : `wirk.zaehlt` seul → la Schicht d'après aujourd'hui entre au bulletin.
// APRÈS (EIN) : la même porte que la table LOHN-GRUNDLAGE (zaehltMit + lohnMonatKonfig, borne du jour) → elle sort.
// Aucun chiffre réel ; aucune personne réelle.
import { describe, it, expect } from "vitest";
import { zaehltMit } from "../../../modules/lohn/logic.js";
import { lohnMonatKonfig } from "../../../modules/lohn/lohnMonatQuelle.js";
import { statusWirkung } from "../../../lib/lohn.js";
import { appAllein } from "../../_quelle.js";
import { schalterAn } from "../../../data/backendFlag.js";

const heute = "2026-11-15";
const e = (iso) => ({ id: "x-" + iso, name: "Testperson", status: "", wirk: statusWirkung(""), date: new Date(iso + "T00:00:00"), monday: null });
const avant = (x) => !!(x.date && x.wirk.zaehlt);
const apres = (x, K) => avant(x) && (!K || zaehltMit(x, K, null));

describe("A3-app-T6-01 · bulletin borné au jour", () => {
  it("AVANT : la Schicht du 28 entre au bulletin du 15", () => {
    expect(avant(e("2026-11-28"))).toBe(true);
  });
  it("APRÈS (EIN) : la Schicht du 28 sort, celle du 10 reste", () => {
    const K = lohnMonatKonfig(null, heute, null);
    expect(K.bisTag).toBe(heute);
    expect(apres(e("2026-11-28"), K)).toBe(false);
    expect(apres(e("2026-11-10"), K)).toBe(true);
  });
  it("AUS (défaut) : rien ne change", () => {
    expect(schalterAn("lohn:bulletin_bis_heute")).toBe(false);
    expect(apres(e("2026-11-28"), null)).toBe(true);
  });
  it("le filtre du bulletin est bien celui-là, sous l'interrupteur", () => {
    const src = appAllein(); const a = src.indexOf("function printLohnabrechnung("); const k = src.slice(a, a + 4000);
    expect(k).toContain('const bisK=stammSchalterAn("lohn:bulletin_bis_heute")?lohnMonatKonfigBulletin(null):null;');
    expect(k).toContain("&&(!bisK||zaehltMitBulletin(e,bisK,null))");
  });
});
