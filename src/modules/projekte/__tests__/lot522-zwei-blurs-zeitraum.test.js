// ============================================================
//  08.10.2026 · LOT 522 (LAUF 3, jour zéro) : « Zeitraum von » puis « bis »,
//  deux blurs rapprochés, et la seconde date effaçait la première.
//
//  Cause mesurée : l'écran composait `{ ...projekt.zeitraum, bis }` sur le
//  `projekt` de son DERNIER RENDU. Tant que la première écriture n'a pas été
//  relue (invalidation, nouvelle requête, nouveau rendu), ce rendu ne porte
//  pas `von` ; le second blur confie donc à la file sérielle un objet déjà
//  périmé, qu'elle écrit fidèlement. Classe B : les deux écritures semblent
//  réussies, la première est perdue.
//
//  Correction : `projekteRepository.aendern` accepte un patch FONCTION, lu
//  DANS la file sur le projet relu au magasin ; l'écran passe tous ses
//  champs composés sous cette forme.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../../../lib/storage.js";
import { projekteRepository } from "../repository.js";
import { PROJEKTE_KEY } from "../logic.js";

const ECRAN = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");

// Le projet tel que l'écran l'a rendu : AUCUNE période encore.
const RENDU = Object.freeze({ id: "p-522", titel: "LOT-522", budget: { gesamt: 100 } });

beforeEach(() => {
  setDemo(true);
  MEM[PROJEKTE_KEY] = [{ ...RENDU }];
});
const lies = () => (MEM[PROJEKTE_KEY] || []).find((p) => p.id === "p-522");

describe("lot 522 · deux blurs rapprochés gardent les deux dates", () => {
  it("① le défaut, reproduit : l'ancienne forme (objet bâti sur le rendu) perd « von »", async () => {
    const projekt = RENDU; // fermeture du rendu, jamais relue
    await Promise.all([
      projekteRepository.aendern(projekt.id, { zeitraum: { ...(projekt.zeitraum || {}), von: "2026-11-26" } }, "Test"),
      projekteRepository.aendern(projekt.id, { zeitraum: { ...(projekt.zeitraum || {}), bis: "2026-12-09" } }, "Test"),
    ]);
    expect(lies().zeitraum, "la seconde écriture a effacé la première").toEqual({ bis: "2026-12-09" });
  });

  it("② la forme corrigée (fonction de l'état courant) garde von ET bis", async () => {
    const projekt = RENDU;
    await Promise.all([
      projekteRepository.aendern(projekt.id, (p) => ({ zeitraum: { ...(p.zeitraum || {}), von: "2026-11-26" } }), "Test"),
      projekteRepository.aendern(projekt.id, (p) => ({ zeitraum: { ...(p.zeitraum || {}), bis: "2026-12-09" } }), "Test"),
    ]);
    expect(lies().zeitraum).toEqual({ von: "2026-11-26", bis: "2026-12-09" });
  });

  it("③ même règle pour une table par fonction (Soll-Stunden de deux colonnes)", async () => {
    await Promise.all([
      projekteRepository.aendern("p-522", (p) => ({ sollStunden: { ...(p.sollStunden || {}), SAKRA: 40 } }), "Test"),
      projekteRepository.aendern("p-522", (p) => ({ sollStunden: { ...(p.sollStunden || {}), SIPO: 80 } }), "Test"),
    ]);
    expect(lies().sollStunden).toEqual({ SAKRA: 40, SIPO: 80 });
    expect(lies().budget, "un champ voisin n'est pas touché").toEqual({ gesamt: 100 });
  });

  it("④ un patch objet simple reste admis (champ entier, sans dépendance)", async () => {
    await projekteRepository.aendern("p-522", { sollPersonal: "6 SIPO" }, "Test");
    expect(lies().sollPersonal).toBe("6 SIPO");
  });

  it("⑤ l'écran ne bâtit plus aucun champ composé sur le `projekt` du rendu", () => {
    const appels = ECRAN.match(/sollSetzen\(\{[^\n]*/g) || [];
    for (const a of appels) expect(a, a).not.toMatch(/\.\.\.\(projekt\./);
    expect(ECRAN).not.toMatch(/aendern\(projekt\.id, \{/);
    // Les deux dates passent par la forme fonction.
    expect(ECRAN).toMatch(/sollSetzen\(\(p\) => \(\{ zeitraum: \{ \.\.\.\(p\.zeitraum \|\| \{\}\), von: v \} \}\)\)/);
    expect(ECRAN).toMatch(/sollSetzen\(\(p\) => \(\{ zeitraum: \{ \.\.\.\(p\.zeitraum \|\| \{\}\), bis: v \} \}\)\)/);
  });

  it("⑥ la valeur du champ est lue AU BLUR, pas dans la fonction différée", () => {
    // `e.target.value` lu dans la fonction appelée plus tard dans la file
    // lirait un événement déjà recyclé ou un champ déjà modifié.
    const fns = ECRAN.match(/sollSetzen\(\(p\) => [^\n]*/g) || [];
    expect(fns.length).toBeGreaterThanOrEqual(6);
    for (const f of fns) expect(f, f).not.toMatch(/e\.target/);
  });
});
