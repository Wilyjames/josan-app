// ============================================================
//  07.11.2026 · ORDRE DE PROPRIETAIRE (hotfix prod) — « je n'avais pas cliqué sur
//  Plan senden ; j'ai mis une Schicht, puis j'ai démarré le Zwilling, changé
//  la Schicht, Zwilling fertig : j'ai reçu une notification alors que je ne
//  pouvais pas voir le plan. »
//
//  « Zwilling fertig » écrivait directement (notificationsRepository.sende),
//  sans le juge de `melde` (schichtFreigegeben). Il ne doit écrire qu'à celui
//  à qui la semaine a été envoyée.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { schichtFreigegeben } from "../planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
const debut = APP.indexOf("const zwillingFertig=");
const corps = APP.slice(debut, APP.indexOf("toast(betroffen.size", debut));

describe("Zwilling fertig — pas de cloche pour un plan non envoyé", () => {
  it("le juge est posé AVANT l'inscription dans « betroffen »", () => {
    expect(debut).toBeGreaterThan(0);
    const juge = corps.indexOf("schichtFreigegeben(");
    const pose = corps.indexOf("betroffen.set(");
    expect(juge).toBeGreaterThan(0);
    expect(juge).toBeLessThan(pose);
    expect(corps).toMatch(/if\(!nm9\|\|\(!schichtFreigegeben\(\{tag:week\.tag,monday:week\.monday,name:nm9,maId:id,waState\}\)&&!wocheAnMaIdGesendet\(waState,week\.tag,id\)\)\)return;/);   // L1 (30.11, couche L1PLAN) : le même juge, nom OU maId de la case (constat M9 B6bis b)
  });
  it("le juge : semaine non envoyée → non ; envoyée → oui", () => {
    const tag = "2026-11-09";
    expect(schichtFreigegeben({ tag, name: "Max Muster", waState: {} })).toBe(false);
    expect(schichtFreigegeben({ tag, name: "Max Muster", waState: { [wKey(tag, "Max Muster")]: true } })).toBe(true);
  });
});
