// ============================================================
//  M1.allumage (13.11.2026, ordre M4 …qnjw) — BANC DE RENDU de app_state.ma_schreiben_nur_regel = "ein" (migration 432530).
//  Sous EIN, une session MA n'écrit plus que les clés qui ont une Schreibregel (aujourd'hui trg_15 refuse déjà les autres).
//  Jugé ici : les 6 onglets du MA à 390 px (heute, plan, antr, tank, profil, chat) s'ouvrent, propres, et AUCUN appel REST
//  (lecture ou écriture) n'échoue sous EIN s'il passait sous AUS ; 0 sortie. DONNÉES INVENTÉES. Lanceur-piège.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { laufen, finde, gemeinsam, schluessel } from "./rendu-serveur-hilfe.js";

let aus, ein;
beforeAll(() => { ({ aus, ein } = laufen("maregel")); }, 3600000);
const TABS = ["heute", "plan", "antr", "tank", "profil", "chat"];

describe("ma_schreiben_nur_regel : le monde porte la clé seule", () => {
  it("EIN : ein ; AUS : absente", () => schluessel(aus, ein, "app_state.ma_schreiben_nur_regel", "ein"));
});

describe("ma_schreiben_nur_regel : MA à 390 px, rien de neuf sous EIN", () => {
  for (const t of TABS) it(`maregel-${t} : ouvert, propre, 0 appel REST en erreur neuf, 0 sortie`, () => { gemeinsam(aus, ein, "maregel-" + t); });
  it("relevé (non jugé) : écritures du MA vers app_state, par onglet, AUS et EIN", () => {
    const zaehle = (r) => Object.fromEntries(TABS.map((t) => [t, (finde(r, "maregel-" + t).rest || []).filter((x) => x.m !== "GET" && /app_state/.test(x.pfad)).map((x) => x.m + " " + x.status)]));
    console.log("MAREGEL-SCHREIBEN", JSON.stringify({ aus: zaehle(aus), ein: zaehle(ein) }));
    expect(TABS.every((t) => Array.isArray(finde(ein, "maregel-" + t).rest))).toBe(true);
  });
});
