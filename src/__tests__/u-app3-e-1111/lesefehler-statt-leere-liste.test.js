// Wagon e · point 1 (MAJEURE, transverse.md C2) — le motif « || {} » / « || [] » change une lecture en échec en
// liste vide : l'écran se tait. Attendu : l'échec se DIT. Le gros Warnung n°110 (MaGrosseWarnung) ne disparaît
// plus quand state:fuelreq tombe ; PlanEdit et KraftstoffFuelView nomment les lectures tombées dans un bandeau.
// Rien n'est retiré : un bandeau s'ajoute, l'affichage des données lues ne change pas.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");
const teil = (kopf, n = 60000) => { const i = APP.indexOf(kopf); expect(i, kopf).toBeGreaterThan(0); return APP.slice(i, i + n); };
const PLAN = teil("function PlanEdit({", APP.length).split("\nfunction Bilanz(")[0];
const KRAFT = teil("function KraftstoffFuelView(props){", 20000);
const WARN = teil("function MaGrosseWarnung({", 4000);

function liste(src, name) {
  // 10.12 : la liste de PlanEdit finit désormais par `...(auditFix1208An()?[[…]]:[])]` (fb5a30d51f, AUDIT PLANUNG 08.12) — la fin est `]].filter` (avant) OU `:[])].filter`.
  const m = src.match(new RegExp(`const ${name}=(\\[\\[.*?(?:\\]\\]|:\\[\\]\\)\\])\\.filter\\(.*?\\)\\.map\\(.*?\\));`));
  expect(m, name).toBeTruthy();
  return m[1];
}

describe("une lecture en échec se dit (pas de liste vide muette)", () => {
  const PLAN_Q = ["ukQ", "ukVertragQ", "distQ", "baremQ", "faedenQ", "ukZuordQ", "fgQ", "fgVorQ", "fuelreqQ", "tbZuordnungQ"];
  it("PlanEdit relève chaque lecture de 7244-7277 et 7502-7530", () => {
    const l = liste(PLAN, "planLeseFehler");
    for (const q of PLAN_Q) expect(l, q).toMatch(new RegExp(`,${q}\\]`));
  });
  it("PlanEdit : seule la lecture tombée est nommée", () => {
    const l = liste(PLAN, "planLeseFehler");
    const ok = { isError: false }; const env = Object.fromEntries(PLAN_Q.map((q) => [q, ok]));
    env.fgQ = { isError: true };
    // 10.12 : AUDIT PLANUNG 08.12 ajoute six lectures derrière planung:audit_fix_1208 — injectées saines ; la clé ÉTEINTE puis ALLUMÉE.
    const NEU_Q = ["ukRegelnQ", "ukTankQ", "ukEntRegelnQ", "ukElMarkenQ", "ukElDossierQ", "kettenOffenQ"];
    for (const an of [false, true]) {
      const r = new Function(...PLAN_Q, ...NEU_Q, "auditFix1208An", "tt", `return ${l};`)(...PLAN_Q.map((q) => env[q]), ...NEU_Q.map(() => ok), () => an, (s) => s);
      expect(r, `audit_fix_1208 ${an ? "an" : "aus"}`).toEqual(["Fahrgemeinschaften"]);
    }
  });
  it("PlanEdit montre le bandeau", () => {
    expect(PLAN).toMatch(/return\(<div className="dispo-plan" data-anker="plan">\{planLeseFehler\.length>0&&<div [^>]*role="alert"[^>]*data-anker="plan\.lesefehler"/);
  });
  it("Kraftstoff : Fahrgemeinschaften et Tankbeleg-Zuordnung", () => {
    const l = liste(KRAFT, "kfLeseFehler");
    expect(l).toMatch(/,fgKfQ\]/); expect(l).toMatch(/,tbZuordnungQ\]/);
    expect(KRAFT).toMatch(/\{kfLeseFehler\.length>0&&<div [^>]*role="alert"[^>]*data-anker="fuel\.lesefehler"/);
  });
  it("MaGrosseWarnung (n°110) : la lecture tombée garde le Warnung allumé et le dit", () => {
    expect(WARN).toMatch(/const fqFehler=!!fq\.isError;/);
    expect(WARN).toMatch(/if\(!lnFehlt\.length&&!belege\.length&&!fqFehler\)return null;/);
    expect(WARN).toContain('{fqFehler&&<div data-anker="ma-warnung.lesefehler">');
    expect(WARN).toContain("Tankbelege konnten nicht gelesen werden");
  });
});
