// ============================================================
//  ST-12 (train 41, C2b) · DÉFAUT RÉEL (M4 …5qnv, par M5 …k0eb) — la clé de l'interrupteur, client contre serveur.
//  La fonction serveur 20261113433299 (lohnkosten_je_baustelle) lit read_from["statistik:lohnkosten_server"]
//  (DEUX-POINTS). Le client (lohnkosten.js, LOHNKOSTEN_SERVER_SCHALTER) lisait "statistik.lohnkosten_server"
//  (POINT) : allumer la clé du serveur laissait le client en AUS, et l'inverse faisait refuser le serveur
//  (« clé absente »). Une seule clé, celle du serveur.
//  ROUGE tant que la ligne de lohnkosten.js (écrite par M1.a3-sql) porte le point ; VERT avec les deux-points.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const { readdirSync, readFileSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { LOHNKOSTEN_SERVER_SCHALTER } from "../../modules/statistik/lohnkosten.js";

const SERVER_KEY = "statistik:lohnkosten_server";
const MIG_DIR = new URL("../../../supabase/migrations/", import.meta.url);
const MIG = readdirSync(MIG_DIR).find((n) => /_t41_st12_lohnkosten_je_baustelle\.sql$/.test(n)) || null;

afterEach(() => { _readFromFuerBank(null); });

describe("ST-12 · la clé de l'interrupteur est celle du serveur", () => {
  it("le client lit la clé à DEUX-POINTS, celle que lit la fonction serveur", () => {
    expect(LOHNKOSTEN_SERVER_SCHALTER).toBe(SERVER_KEY);
  });

  it("la migration serveur (si elle est au dépôt) lit EXACTEMENT la clé du client, et aucune autre", () => {
    if (!MIG) return;   // la migration arrive avec le train (433299) ; sur une branche sans elle, la première clause suffit
    const sql = readFileSync(new URL(MIG, MIG_DIR), "utf8").replace(/--[^\n]*/g, "");
    const lues = [...new Set([...sql.matchAll(/'(statistik[.:][a-z_]+)'/g)].map((m) => m[1]))];
    expect(lues).toEqual([LOHNKOSTEN_SERVER_SCHALTER]);
  });

  it("allumer LA clé du serveur allume aussi le client (la clé à point n'allume rien)", () => {
    // le banc tourne hors mode équipe : on juge la carte, pas lohnkostenServerAn (qui exige aussi le mode équipe)
    _readFromFuerBank({ [SERVER_KEY]: "an" });
    expect({ [SERVER_KEY]: "an" }[LOHNKOSTEN_SERVER_SCHALTER]).toBe("an");
    expect({ "statistik.lohnkosten_server": "an" }[LOHNKOSTEN_SERVER_SCHALTER]).toBeUndefined();
  });
});
