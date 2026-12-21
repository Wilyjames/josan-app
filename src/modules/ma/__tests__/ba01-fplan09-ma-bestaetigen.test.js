// ============================================================
//  11.11.2026 · M1.ba-01 — geste terrain « CONFIRMER SON PLANNING » après « Plan senden » et RELECTURE DU SERVEUR
//  (le plan revient de schichten.roh, jsonb : Postgres réordonne les clés d'objet). F-PLAN-09 (M2.audit-plan,
//  planKopie.js:51, corrigé par A.chef-lib sur a/f-plan-09-1111) vu DU CÔTÉ DU MITARBEITER, sur la vraie chaîne :
//  kopieStempeln (Plan senden) → packWeek → jsonb (PGlite) → unpackWeek → weltFuerMa (ce que l'app lui montre) →
//  zellUrteil / zelleBestaetigbar (le juge) → planSendenLage (ce que la Dispo voit ensuite). Cas inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { emptyBlock, packWeek, unpackWeek } from "../../../lib/woche.js";
import { kopieStempeln } from "../../../lib/planKopie.js";
import { zellUrteil, zelleBestaetigbar, weltFuerMa } from "../../einsatzsteuerung/planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";

const NAME = "Max Fiktiv";
const HEUTE = "2026-11-25";
async function gesendetUndRelesen() {
  const leer = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
  const b = emptyBlock(); b.titles[2] = "BAU Fiktiv"; b.days[2].uhrzeit = "07:00-15:00";
  const pd = Array(7).fill(0).map(() => ({ ...leer })); pd[2] = { funktion: "150 SA", gemeldet: NAME, abgerechnet: "", auto: "" };
  b.pers = [{ perDay: pd }];
  const w = kopieStempeln({ tag: "30.11-06.12.26", monday: new Date(2026, 10, 30).toISOString(), blocks: [b] }, [NAME], "2026-11-24T10:00:00Z");
  const db = new PGlite();
  const { rows } = await db.query("select $1::jsonb as w", [JSON.stringify(packWeek(w))]);
  await db.close();
  return unpackWeek(typeof rows[0].w === "string" ? JSON.parse(rows[0].w) : rows[0].w);
}

describe("ba-01 · F-PLAN-09 côté Mitarbeiter : après Plan senden et relecture du serveur, sa Schicht inchangée", () => {
  const setup = async () => { const w = await gesendetUndRelesen(); const waState = { [wKey(w.tag, NAME)]: "2026-11-24T10:00:00Z" };
    return { w, waState, arg: { week: w, block: w.blocks[0], d: 2, zellName: NAME, waState, heute: HEUTE, bi: 0, pi: 0 } }; };
  it("le juge dit « aktuell » (sur 32j : « kopie » — l'homme paraît « veraltet » à la Dispo, qui lui renvoie)", async () => {
    const { arg } = await setup(); expect(zellUrteil(arg)).toBe("aktuell");
  });
  it("la case reste confirmable", async () => {
    const { arg } = await setup(); expect(zelleBestaetigbar(arg)).toBe(true);
  });
  it("quoi qu'il en soit, ce qu'il confirme a le même contenu que la case du plan (sa confirmation tient)", async () => {
    const { w, waState } = await setup(); const welt = weltFuerMa({ weeks: [w] }, NAME, waState, HEUTE);
    const z = welt.weeks[0].blocks[0].pers[0].perDay[2], echt = w.blocks[0].pers[0].perDay[2];
    for (const f of ["funktion", "gemeldet", "abgerechnet", "auto"]) expect(z[f] || "").toBe(echt[f] || "");
  });
  it("l'app lui montre la vraie case (pas une reconstitution depuis la copie)", async () => {
    const { w, waState } = await setup(); expect(weltFuerMa({ weeks: [w] }, NAME, waState, HEUTE).weeks[0]).toBe(w);
  });
});
