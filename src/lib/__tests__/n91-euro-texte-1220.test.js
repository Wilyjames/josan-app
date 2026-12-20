// ============================================================
//  fix:n91_euro_texte_1220 (AUS) — n°91, 20.12.2026. Fiche : docs/schalter/fix-n91-euro-texte-1220.md.
//  Les phrases du moteur v2 qui collaient un montant à « € » passent par euroSatz() (lib/format.js).
//  ① AUS : euroSatz(betrag, alt) rend `${alt} €`, à l'octet, quelle que soit la valeur.
//  ② AN : un nombre fini passe par euro() ; l'illisible garde son texte d'hier (jamais un montant inventé).
//  ③ carte illisible : AUS.
//  ④ euro1219.euroText, désormais posé sur euro(), rend les mêmes octets que son ancienne fabrique (balayage).
//  ⑤ un site pur (ziel/kosten.euroText, via ziel/geldText.js) : les octets d'hier, AUS comme AN.
//  Aucune paie ici : montants fictifs, aucun nom.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { euro, euroSatz, N91_TEXTE_SCHALTER } from "../format.js";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { euroText as euroText1219 } from "../../modules/v2/ansicht/euro1219.js";
import { euroText as zielEuroText } from "../../modules/v2/ziel/kosten.js";

const an = () => schalterLeserSetzen(() => ({ [N91_TEXTE_SCHALTER]: "an" }));
const aus = () => schalterLeserSetzen(null);
afterEach(aus);

const WERTE = [0, 1, -1, 0.5, 12.345, 1234.5, -987.65, 1e6, 3348.27, NaN, Infinity, null, undefined, "21,50", "", true, {}, [1, 2]];

/** L'ancienne fabrique de euro1219.euroText (7eadf2f34a), recopiée telle quelle pour la comparaison. */
function alt1219(n) {
  const x = n == null || n === "" || typeof n === "boolean" ? NaN : Number(n);
  if (!Number.isFinite(x)) return null;
  const c = Math.round(Math.abs(x) * 100);
  const ganz = String(Math.floor(c / 100)).replace(/\B(?=(\d{3})+$)/g, ".");
  const rest = String(c % 100).padStart(2, "0");
  return (x < 0 && c > 0 ? "−" : "") + ganz + "," + rest + "\u00a0" + "€";
}

describe("fix:n91_euro_texte_1220", () => {
  it("① AUS : à l'octet comme le gabarit d'hier", () => {
    aus();
    for (const w of WERTE) {
      expect(euroSatz(w)).toBe(`${w} €`);
      expect(euroSatz(w, "x" + String(w))).toBe(`x${w} €`);
    }
  });

  it("② AN : le format commun pour un nombre fini, le texte d'hier sinon", () => {
    an();
    for (const w of WERTE) {
      const erwartet = typeof w === "number" && Number.isFinite(w) ? euro(w) : `${w} €`;
      expect(euroSatz(w, w)).toBe(erwartet);
    }
    expect(euroSatz(1234.5, "1234,5")).toBe(euro(1234.5));
  });

  it("③ une carte qui lève reste AUS", () => {
    schalterLeserSetzen(() => { throw new Error("illisible"); });
    expect(euroSatz(5, "5")).toBe("5 €");
  });

  it("④ euro1219.euroText : mêmes octets que l'ancienne fabrique", () => {
    let n = 0;
    for (let c = -250000; c <= 250000; c += 7) { expect(euroText1219(c / 100)).toBe(alt1219(c / 100)); n++; }
    let s = 12345;
    for (let i = 0; i < 20000; i++) {
      s = (s * 1103515245 + 12345) % 2147483648;
      const x = ((s / 2147483648) - 0.5) * 2e7 / (1 + (i % 5) * 37);
      expect(euroText1219(x)).toBe(alt1219(x)); n++;
    }
    for (const w of [0.005, 0.015, 1.005, 2.675, -0.004, -0.005, 0.0049, 999999.995, "12.5", null, "", true, NaN, 1e12 + 0.01]) {
      expect(euroText1219(w)).toBe(alt1219(w)); n++;
    }
    expect(n).toBeGreaterThan(90000);
  });

  it("⑤ ziel/kosten.euroText : les octets d'hier, AUS comme AN (ziel/geldText.js, option A)", () => {
    aus();
    expect(zielEuroText(12)).toBe("12 €");
    expect(zielEuroText(12.5)).toBe("12,50 €");
    expect(zielEuroText(null)).toBe("nicht gemessen");
    an();   // option A : ziel ne lit aucune clé (sa pureté) ; ziel/geldText.js garde les octets d'hier, AN comme AUS
    expect(zielEuroText(12.5)).toBe("12,50 €");
    expect(zielEuroText(null)).toBe("nicht gemessen");
  });
});
