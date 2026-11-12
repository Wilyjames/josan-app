// P010-3 (chemin hérité, App.jsx) — Profil › Telefon : « abc » effaçait le numéro avec « aktualisiert ✓ »
// (normTel("abc") = "" était pris pour « vider »). Attendu : une saisie non vide qui ne donne pas
// 6 à 15 chiffres est refusée avec un avertissement, rien n'est écrit ; vider reste possible.
import { describe, it, expect } from "vitest";
import { zeile, klammerAb, jsxAusfuehren } from "./_app.js";
import { normTel, formatTel } from "../../lib/format.js";

const z = zeile('rueckmeldung(updMe({tel:v}),"app:stammdaten")');
async function blur(eingabe, tel = "491701234567") {
  const toasts = []; const geschrieben = [];
  const fn = await jsxAusfuehren(klammerAb(z, z.indexOf("onBlur={") + "onBlur=".length).slice(1, -1), { nurLesen: false, normTel, formatTel, clean: (s) => String(s || "").trim(), me: { tel },
    tt: (x) => x, toast: (t, a) => { toasts.push([t, a]); }, WARTET_TEXT: "w", updMe: (p) => { geschrieben.push(p); return p; }, rueckmeldung: async () => ({ ok: true }) });
  await fn({ target: { value: eingabe } });
  await new Promise((r) => setTimeout(r, 0));
  return { toasts, geschrieben };
}
describe("LOT C · P010-3 — un téléphone illisible n'efface plus le numéro", () => {
  it("« abc », un emoji, 3 chiffres, 200 chiffres : refus dit, rien n'est écrit", async () => {
    for (const e of ["abc", "😀😀", "123", "1".repeat(200)]) {
      const r = await blur(e);
      expect(r.geschrieben, e.slice(0, 10)).toEqual([]);
      expect(r.toasts).toEqual([["Telefonnummer ungültig — bitte nur Ziffern, z. B. 0171 1234567", "warn"]]);
    }
  });
  it("un vrai numéro s'enregistre ; vider volontairement reste possible ; inchangé = rien", async () => {
    expect((await blur("0171 7654321")).geschrieben).toEqual([{ tel: normTel("0171 7654321") }]);
    expect((await blur("")).geschrieben).toEqual([{ tel: "" }]);
    expect((await blur("   ")).geschrieben).toEqual([{ tel: "" }]);
    expect((await blur("+49 170 1234567")).geschrieben).toEqual([]);
  });
});
