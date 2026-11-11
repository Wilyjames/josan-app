// AUDIT-1111 Lohn · L06 (MINEURE) — src/modules/lohn/components/BueroKalender.jsx:133 n'envoie pas sd à
// kalenderVorschlag (bueroKalender.js:185 sd = null) : avec sd.lnAbgleichAb réglé, le Kalender montre un
// Feiertag que la paie ne connaît pas. ATTENDU : sd transmis (même lecture des deux côtés).
import { describe, it, expect } from "vitest";
import process from "node:process";
import { readFileSync } from "node:fs";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
describe.skipIf(!AN)("L06 .rouge · Kalender reçoit sd", () => {
  it("BueroKalender.jsx passe sd à kalenderVorschlag", () => {
    const src = readFileSync(new URL("../../components/BueroKalender.jsx", import.meta.url), "utf8");
    expect(/kalenderVorschlag\(\{[^}]*\bsd\b/.test(src)).toBe(true);   // prod : false
  });
});
