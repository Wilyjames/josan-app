// Groupe 3 · 6 (navigation H3 / revue H2) — Startadressen : le toast vert annonçait le nombre de champs
// SAISIS, pas le nombre de lignes écrites (un salarié archivé entre-temps : 3 saisies, 2 écrites, « 3 »).
import { describe, it, expect } from "vitest";
import { block, ausfuehren } from "./_app.js";
import { startadressenMutation, startadressenAnzahl } from "../../modules/schale/startadressen.js";

// bd391de374 (app:fix_tranche3_1208) : la ligne finit désormais par le toast « Monat gesperrt » sous ft3() — ft3 injecté AUS (la base).
const code = block("onSpeichern={async(maWerte,bauWerte)=>{", 'toast(`${bi.length-biOffen.length} ${tt("Baustellen-Adressen nicht gespeichert — Monat gesperrt")}`,"warn");}}');
const koerper = code.slice(code.indexOf("onSpeichern={") + "onSpeichern={".length, code.lastIndexOf("}}") + 1);

async function speichern(maWerte, frisch) {
  const toasts = [];
  const fn = ausfuehren(`return (${koerper});`, { startadressenAnzahl, startadressenMutation, tt: (x) => x, toast: (t, a) => toasts.push([t, a]),
    mutiereStammdaten: async (mutation) => mutation(frisch), schreibFehlerText: (e) => String(e), clean: (s) => String(s || "").trim(),
    ft3: () => false, week: { blocks: [] }, tagGeplant: () => false, tagGesperrt: () => false, mut: () => {}, setAdrOffen: () => {} });
  await fn(maWerte, {});
  return toasts;
}
const sd = (ids) => ({ mitarbeiter: ids.map((id) => ({ id, name: "Testperson " + id, start: "" })) });
const DREI = { m1: "Bankweg 1, 76131 Karlsruhe", m2: "Bankweg 2, 76131 Karlsruhe", m3: "Bankweg 3, 76131 Karlsruhe" };

describe("LOT C · groupe 3 n°6 — « n Startadressen » compte ce qui est écrit", () => {
  it("3 saisies, les 3 personnes existent → « 3 Startadressen »", async () => {
    expect(await speichern(DREI, sd(["m1", "m2", "m3"]))).toEqual([["3 Startadressen", "ok"]]);
  });
  it("3 saisies, une personne archivée entre-temps → « 2 Startadressen »", async () => {
    expect(await speichern(DREI, sd(["m1", "m2"]))).toEqual([["2 Startadressen", "ok"]]);
  });
  it("aucune des personnes n'existe plus → un message rouge, pas un vert « 3 »", async () => {
    const t = await speichern(DREI, sd([]));
    expect(t).toHaveLength(1);
    expect(t[0][1]).toBe("err");
  });
});
