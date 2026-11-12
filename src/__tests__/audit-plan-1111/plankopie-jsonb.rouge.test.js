// AUDIT PLAN 11.11 — F-PLAN-09 (rouge sur la prod 32i @c15b37dde7).
// planKopie.js:51 — `inhaltGleich` compare deux JSON.stringify : l'ordre des
// clés compte. La copie envoyée (index 17 du jour emballé) vit dans
// `schichten.roh` (jsonb) ; Postgres relit les clés de l'objet triées (longueur
// puis octets) : {a,r,t,z,rn} au lieu de {z,t,a,rn,r} (personInhalt). Après une
// relecture du serveur, chaque case envoyée et INCHANGÉE se lit « kopie »
// (veraltet) : planSenden.js:190/367 (zuSenden faux → renvoi), bestaetigung/
// logic.js:297. Prouvé avec un vrai jsonb (PGlite local). Cas inventé.
import { describe, it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { emptyBlock, packWeek, unpackWeek } from "../../lib/woche.js";
import { kopieStempeln, kopieVon, inhaltGleich, personInhalt } from "../../lib/planKopie.js";
import { namensSchluessel } from "../../lib/format.js";

describe("F-PLAN-09 la copie envoyée relue du jsonb ne se reconnaît plus", () => {
  it("case inchangée après aller-retour jsonb → toujours « gleich »", async () => {
    const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
    const b = emptyBlock(); b.titles[2] = "BAU Fiktiv"; b.days[2].uhrzeit = "07:00-15:00";
    const pd = Array(7).fill(0).map(() => ({ ...leer })); pd[2] = { funktion: "150 SA", gemeldet: "Max Fiktiv", abgerechnet: "", auto: "" };
    b.pers = [{ perDay: pd }];
    const w = kopieStempeln({ tag: "KW49", monday: new Date(2026, 10, 30).toISOString(), blocks: [b] }, ["Max Fiktiv"], "2026-11-11T10:00:00Z");
    const k = namensSchluessel("Max Fiktiv");
    const db = new PGlite();
    const { rows } = await db.query("select $1::jsonb as w", [JSON.stringify(packWeek(w))]);
    await db.close();
    const zurueck = unpackWeek(typeof rows[0].w === "string" ? JSON.parse(rows[0].w) : rows[0].w);
    const D = zurueck.blocks[0].days[2];
    const kp = kopieVon(D, k);
    expect(kp).toBeTruthy();
    expect(inhaltGleich(kp.i, personInhalt(zurueck.blocks[0], 2, k))).toBe(true);   // prod : false
  });
});
