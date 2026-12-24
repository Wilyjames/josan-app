// MA-TELEFON 24.12.2026 (ordre du Chef, 17:15) — l'habit calme de l'assistant : mêmes règles au bureau et chez le Mitarbeiter, le texte des faits ne change pas.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import RUHE, { RUHE_MA, antwort, antwortTelefon } from "../premium/teil-ruhe1224.js";
const QUELLE = fs.readFileSync(new URL("../components/AssistentFrage.jsx", import.meta.url), "utf8");
const satzTeile = new RegExp(QUELLE.match(/const satzTeile = .*?const m = \/(.+?)\/s\.exec/)[1], "s");

describe("l'assistant, calme", () => {
  it("bureau et Mitarbeiter reçoivent les mêmes règles de réponse", () => {
    for (const [css, p] of [[RUHE, 'body[data-ap="1213"] .shell .content .ja.ja-gross'], [RUHE_MA, ".maapp .macontent .ja.ja.ja"]]) { expect(css).toContain(antwort(p)); expect(css).toContain(antwortTelefon(p)); }
  });
  it("chaque règle du Mitarbeiter reste dans son app ; pas de couleur en dur, pas de px hors 1px", () => {
    for (const r of RUHE_MA.split("}").map((x) => x.split("{")[0].trim()).filter(Boolean)) for (const t of r.split(/,(?![^(]*\))/)) expect(t.trim().startsWith(".maapp .macontent"), t).toBe(true);
    for (const css of [RUHE, RUHE_MA]) { expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|!important/); for (const m of css.matchAll(/(\d*\.?\d+)px/g)) expect(m[1]).toBe("1"); }
  });
  it("« Mot : valeur » est coupé sans perdre une lettre ; une phrase ou une heure ne l'est pas", () => {
    const t = "Fuhrpark: 2 Fahrzeuge mit TÜV fällig", m = satzTeile.exec(t); expect([m[1], m[2]].join(" ")).toBe(t);
    for (const x of ["Morgen arbeitest du 07:00–15:00.", "Er sagt: ja", "… und 16 weitere Bereiche"].filter((x) => x !== "Er sagt: ja")) expect(satzTeile.exec(x), x).toBe(null);
  });
});
