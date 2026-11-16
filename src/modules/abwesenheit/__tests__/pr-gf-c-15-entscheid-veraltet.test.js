// PR-gf-c-15 (profil gf-c, axe collisions) — repris de m2/p-gf-c-1111 @f2f5c6c87f sans « .rouge » par M1.c-zeit : `erwartet` (1er argument) = `vorher` de P025-F7
//  PR-gf-c-15 (M2.p-gf-c, 11.11.2026, passage 2) — ROUGE VOULU.
//  Abwesenheiten (Urlaub / Krank), deux décideurs sur la même demande.
//  A accorde le congé (jours décomptés, le Mitarbeiter reçoit ✅). B, dont la
//  liste est périmée (la demande y est encore « eingereicht »), clique
//  « → ablehnen » : la porte relit bien la demande fraîche (« genehmigt »), mais
//  ne sait pas sur QUEL état B a décidé — elle écrit « abgelehnt » par-dessus
//  « genehmigt », rend `ok:true`, et rien ne dit à B qu'il vient de renverser une
//  décision. Le Verlauf de l'écran note « vorher : eingereicht » (l'avant du rendu).
//
//  Cause : src/modules/abwesenheit/repository.js:161-185 (`entscheiden` : aucun état
//  attendu) ; src/legacy/App.jsx:13448 (l'appel ne passe pas `a.status`, et journalise
//  `vorher:a.status` du rendu).
//  À verdir : `entscheiden({ …, erwartet })` — si `erwartet` est donné et que
//  `a.status !== erwartet`, rendre `{ ok:false, veraltet:true, antrag:a }` sans écrire ;
//  App.jsx:13448 passe `erwartet: a.status`, dit « Inzwischen von … entschieden » et recharge ;
//  le Verlauf prend `tor.antrag.status`. Le chemin voulu pour reprendre un accord
//  (« → stornieren » avec motif, depuis un écran à jour) ne change pas.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../repository.js";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });
const schreibe = async (l) => { await sSet(ABWESENHEIT_KEY, l); return true; };

describe("PR-gf-c-15 · décider sur un écran périmé ne renverse pas une décision en silence", () => {
  it("A accorde ; B (qui voyait « eingereicht ») refuse : la porte le signale et n'écrit pas", async () => {
    await sSet(ABWESENHEIT_KEY, [{ id: "ab-gfc15", typ: "urlaub", maId: "ma-gfc15", name: "P-GFC15 ERFUNDEN",
      von: "2026-12-01", bis: "2026-12-03", status: "eingereicht", ts: "2026-11-01T08:00:00.000Z" }]);
    const r1 = await abwesenheitTor.entscheiden({ id: "ab-gfc15", status: "genehmigt", schreibe });
    expect(r1.ok, "témoin : l'accord de A est écrit").toBe(true);
    const r2 = await abwesenheitTor.entscheiden({ id: "ab-gfc15", status: "abgelehnt", grund: "zu viele weg (erfunden)", erwartet: "eingereicht", schreibe });
    const nach = (await sGet(ABWESENHEIT_KEY, [])).find((x) => x.id === "ab-gfc15");
    expect({ ok: r2.ok, veraltet: !!r2.veraltet, status: nach.status }).toEqual({ ok: false, veraltet: true, status: "genehmigt" });
  });
});
