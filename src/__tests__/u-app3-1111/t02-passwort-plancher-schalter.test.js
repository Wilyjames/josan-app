// u-app3 · audit M2.audit-transverse T-02 (T-02-passwort-plancher-dix-partout.rouge.test.js, m2/audit-transverse-1111), part App.jsx :
// les deux chemins d'App.jsx qui changent le mot de passe (PasswortModal ≈ l.3602, Profil ≈ l.21651) acceptaient 6 caractères.
// Plancher 10 derrière read_from["auth:passwort_zehn"] (AUS par défaut = 6 comme avant ; fiche docs/schalter/auth-passwort-zehn.md).
// AuthGate.jsx et ProfilMaquette.jsx sont à leurs porteurs (même banc M2).
// Rouge sur la prod ba579f7185, vert sur a/u-app3-d-1111.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");

function planchers(src) {   // la règle du banc M2, mot pour mot
  const out = [];
  const re = /auth\.updateUser\(\s*\{\s*password\s*:/g;
  let m;
  while ((m = re.exec(src))) {
    const avant = src.slice(Math.max(0, m.index - 600), m.index);
    const n = [...avant.matchAll(/\.length\s*<\s*(\d+)/g)].map((x) => Number(x[1]));
    out.push(n.length ? n[n.length - 1] : null);
  }
  return out;
}
const MIN = APP.match(/const PASSWORT_MIN=(\(\)=>\(authSchalterAn\("auth:passwort_zehn"\)\?10:6\));/);
const garde = (zeile) => {
  const z = APP.split("\n").find((l) => l.startsWith(zeile));
  return z.slice(z.indexOf("if(") + 3, z.indexOf(")", z.indexOf("p1.length<10")) + 1);
};

describe("T-02 · App.jsx : le plancher de mot de passe", () => {
  it("chaque chemin d'App.jsx qui change le mot de passe porte le plancher 10 (règle M2)", () => {
    const p = planchers(APP);
    expect(p.length).toBeGreaterThan(0);
    for (const n of p) expect(n).toBeGreaterThanOrEqual(10);
  });
  it("le plancher suit l'interrupteur auth:passwort_zehn", () => { expect(MIN).toBeTruthy(); });
  for (const kopf of ["  const save=async()=>{", "  const savePassword=async()=>{"]) {
    it(`${kopf.trim()} : AUS → 7 caractères passent (comme avant) ; EIN → refusés ; 10 passent toujours`, () => {
      const g = garde(kopf);
      for (const [an, wort, refus] of [[false, "abcdefg", false], [true, "abcdefg", true], [true, "abcdefghij", false], [false, "abcde", true]]) {
        const PASSWORT_MIN = new Function("authSchalterAn", `return ${MIN[1]};`)(() => an);
        expect(new Function("p1", "PASSWORT_MIN", `return (${g});`)(wort, PASSWORT_MIN), `${an ? "EIN" : "AUS"} « ${wort} »`).toBe(refus);
      }
    });
  }
});
