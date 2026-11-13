// 13.11.2026 · B5 — sous AUS de lohn:urlaub_kuerzung_entscheidung, l'encart B5 est celui de la base
// (a/train38-1113 @4d2b6100ca), AU CARACTÈRE PRÈS : 4 profils × 3 mois × 2 comptes, sha256 du HTML.
// Témoin : sous AN, l'empreinte change. Données inventées.
import { describe, it, expect, afterEach } from "vitest";
import { b5AusHtml } from "./_b5-aus-html.js";
import { urlaubKuerzungEntscheidungSetzen } from "../../urlaubKuerzung.js";

const BASE = "64745636c4f7634c580866b0b76e434c60e2287530c668e452f22cdb08efa25c";
afterEach(() => urlaubKuerzungEntscheidungSetzen(null));
describe("B5 · AUS = la base", () => {
  it("AUS (carte vide) : même HTML que la base", async () => { expect(await b5AusHtml()).toBe(BASE); });
  it("AUS forcé : même HTML que la base", async () => { urlaubKuerzungEntscheidungSetzen(false); expect(await b5AusHtml()).toBe(BASE); });
  it("témoin AN : l'empreinte change", async () => { urlaubKuerzungEntscheidungSetzen(true); expect(await b5AusHtml()).not.toBe(BASE); });
});
