// ============================================================
//  BUGS-947 · L01 · S015-3 — retirer un LN effacait tout et ne laissait aucune trace
//
//  La branche `!st` supprimait l'entree de `lnState` — y compris le motif
//  d'un refus, son compteur, ou un fichier deja telecharge —, vidait le
//  champ du plan et n'ecrivait RIEN au journal. `nurLesenStop` ne juge que
//  le droit d'ecriture, jamais la serrure du mois.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S015-3 · retirer un LN effacait tout et ne laissait aucune trace", () => {
  it("la porte du jour est demandee, et le retrait entre au journal", () => {
    expect(APP).not.toContain("    if(!st){const n={...lnState};delete n[lnKey(week.tag,r.bi,r.d)];setLnState(n);");
    expect(APP).toContain("    if(!st){if(nurLesenStop({bi:r.bi,d:r.d}))return;lnLog(r,\"ln_entfernt\");setLnState(p=>{const n={...(p||{})};delete n[lnKey(week.tag,r.bi,r.d)];return n;});");
  });

  it("la porte sort AVANT toute ecriture", () => {
    const i=APP.indexOf('if(!st){if(nurLesenStop({bi:r.bi,d:r.d}))return;');
    expect(i).toBeGreaterThan(-1);
    const l=APP.slice(i,APP.indexOf("\n",i));
    expect(l.indexOf("return;")).toBeLessThan(l.indexOf("setLnState"));
  });

  it("l ecriture part de la valeur FRAICHE", () => {
    const i=APP.indexOf('if(!st){if(nurLesenStop(');
    expect(APP.slice(i,APP.indexOf("\n",i))).toContain("setLnState(p=>{const n={...(p||{})}");
  });

  it("lnLog et nurLesenStop existent bien, avec cette signature", () => {
    expect(APP).toContain("  const lnLog=(r,aktion,grund)=>{");
    expect(APP).toContain("nurLesenStop({bi:");
  });

  it("le code de journal est deja employe par la maison", () => {
    expect(APP).toContain('lnLog(r,"ln_akzeptiert")');
    expect(APP).toContain('lnLog(r,"ln_erhalten")');
  });
});
