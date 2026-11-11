// AUDIT-1111 Lohn · L27 (MINEURE, porteur A.chef-uniques) — ANCIEN AUDIT BUGS-947 L01 « non fait » (routé par L16), ENCORE
// PRÉSENT : src/legacy/App.jsx:4333 « ROLE_TOPICS[drole] ? … : Object.keys(TOPICS) » — un profil inconnu reçoit les six
// sujets, dont le fil « lohn ». ATTENDU : repli restreint. Banc de texte.
import { describe, it, expect } from "vitest";
import process from "node:process";
const AN = process.env.LOHN_AUDIT_ROUGE === "1";   // ROUGE tant que la faute est ouverte : ne joue que sur demande (ne rougit pas un train)
import { readFileSync } from "node:fs";
import { ROLE_TOPICS, TOPICS } from "../../../../lib/roles.js";
const SRC = readFileSync(new URL("../../../../legacy/App.jsx", import.meta.url), "utf8");
describe.skipIf(!AN)(".rouge · audit-1111 · L01 NON FAIT (L16, App.jsx « ROLE_TOPICS[drole]||tous ») — un profil inconnu ne reçoit pas le fil « lohn »", () => {
  it("le sujet lohn existe et un profil inconnu n'a pas d'entrée", () => {
    expect(Object.keys(TOPICS)).toContain("lohn");
    expect(ROLE_TOPICS["profil-renomme"]).toBeUndefined();
  });
  it("le repli n'est plus « tous les sujets »", () => {
    expect(SRC).not.toMatch(/const topics=ROLE_TOPICS\[drole\]\?themenVon\(drole\):Object\.keys\(TOPICS\)/);
  });
});
