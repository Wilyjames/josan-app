// ============================================================
//  AUDIT FONCTIONS 09.11 ② (B, demande de A ak5u, « corrige tous les rouges ») —
//  Dispo Verwaltung / GF, vue antr : « Genehmigen » ou « Bestätigen » sur un Antrag
//  absent de l'état frais ne faisait RIEN, sans un mot (App.jsx : `if(!ok||…)return;`).
//  ① la porte rend `fehlt` ET la phrase à dire, sans rien écrire ;
//  ② l'écran la dit (toast « err ») au lieu de sortir en silence.
//  Mutant : remettre `if(!ok||tor.unveraendert)return;` → ② ROUGE.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY, ANTRAG_FEHLT_MELDUNG } from "../repository.js";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(ABWESENHEIT_KEY, [{ id: "a-da", typ: "urlaub", name: "AUDIT Muster", von: "2026-12-01", bis: "2026-12-02", status: "offen" }]);
});

describe("audit 09.11 ② · un Antrag disparu : le refus se dit", () => {
  it("① la porte rend fehlt et la phrase, sans rien écrire", async () => {
    let geschrieben = 0;
    const r = await abwesenheitTor.entscheiden({ id: "a-weg", status: "genehmigt", schreibe: () => { geschrieben += 1; } });
    expect(r).toMatchObject({ ok: false, fehlt: true, meldung: ANTRAG_FEHLT_MELDUNG });
    expect(ANTRAG_FEHLT_MELDUNG).toMatch(/nicht mehr vorhanden/);
    expect(geschrieben).toBe(0);
    expect((await sGet(ABWESENHEIT_KEY, [])).map((a) => a.status)).toEqual(["offen"]);
  });
  it("② l'écran Dispo dit le refus (toast err), il ne sort plus en silence", () => {
    const app = readFileSync(join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
    const z = app.split("\n").find((l) => l.includes("const tor=await abwesenheitTor.entscheiden(")) ? app : "";
    expect(z).toMatch(/if\(!ok\|\|tor\.unveraendert\)\{if\(tor\.fehlt\)toast\(tt\(tor\.meldung\|\|"[^"]+"\),"err"\);return;\}/);
    expect(app).not.toMatch(/if\(!ok\|\|tor\.unveraendert\)return;/);
  });
});
