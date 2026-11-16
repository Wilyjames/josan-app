// ============================================================
//  BUGS-947 / L12 · S165-3 (HIGH), avec S165-2 et S165-5 — « LE MOIS
//  D'AVANT PARAISSAIT TROP BAS, ET L'ECART ANNONCAIT UN SAUT ».
//
//  Dans `MonatTab`, le mois AFFICHE passe par `berechneLohnMonat(… ,
//  kategorienJeMa)` : c'est cette carte qui porte les absences PAYEES
//  (Urlaub, Krank, Schulung, ferie chome) et donc `katBetrag`, qui entre
//  dans le Brutto. `vormonatBrutto` et `vormonate`, eux, appelaient la MEME
//  fonction SANS cette carte : le mois precedent revenait sans un euro
//  d'absence payee. Un mois ou quelqu'un a pris ses conges paraissait donc
//  trop bas, et l'ecart affiche au Prufassistent — la seule colonne qui
//  pretend dire ce qui a ete verse — annoncait un saut qui n'existait pas.
//
//  Deux voisins du meme bloc entrent ici, parce que la reparation est la
//  meme ligne de code :
//   · S165-2 — `vormonat` valait `monate[mi-1]`, « la case precedente de la
//     barre ». `monate` ne liste que les mois PORTANT des donnees : des
//     qu'un mois est vide au milieu de la serie, la comparaison sautait
//     deux ou trois mois en arriere.
//   · S165-5 — meme chose pour la memoire du Prufassistent (`mi-1`, `mi-2`).
//
//  CE QUE CE BANC TIENT : ① le mecanisme, sur le moteur PUR — sans la carte
//  des categories, le brut d'un mois d'absences payees tombe a zero ;
//  ② le decalage de mois, sur la fonction PURE `vorMonat` ; ③ ce que
//  l'ecran PASSE vraiment a ses trois appels, lu dans la source privee de
//  ses commentaires (un banc de forme ne doit jamais etre vert grace a une
//  phrase de commentaire).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { berechneLohnMonat, normLohnKonfig } from "../../../modules/lohn/logic.js";
import { vorMonat } from "../../../modules/lohn/components/LohnBereich.jsx";

const ohneKommentar = (s) => s
  .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, "")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^[ \t]*\/\/.*$/gm, "");
const LOHN = ohneKommentar(readFileSync(
  new URL("../../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8"));

// Anna est en Vollzeit a 12,50 €/h et a pose 16 h d'Urlaub en aout. Aucun
// Einsatz ce mois-la : l'argent du mois EST celui des absences payees.
const sd = {
  mitarbeiter: [{ id: "m1", name: "Anna Mueller", vertrag: "vollzeit" }],
  loehne: { m1: { std: 12.5 } }, zuschlaege: null, feiertage: [],
};
const kats = [
  { datum: "2026-08-10", kuerzel: "Urlaub", stunden: 8 },
  { datum: "2026-08-11", kuerzel: "Urlaub", stunden: 8 },
];
const karte = new Map([["anna mueller", kats]]);
const rechne = (kategorienJeMa) => berechneLohnMonat({
  einsaetze: [], sd, konfig: normLohnKonfig({}), ist: {}, monat: "2026-08",
  statusMap: {}, kategorienJeMa, befund: null });

describe("S165-3 · ① le mecanisme : sans la carte des categories, le mois est muet", () => {
  it("avec la carte, les 16 h d'Urlaub valent 200,00 € de brut", () => {
    const r = rechne(karte);
    expect(r.summe.katStunden).toBe(16);
    expect(r.summe.katBetrag).toBe(200);
    expect(r.summe.brutto).toBe(200);
  });

  it("sans la carte — exactement l'appel d'avant pour le mois precedent — le brut est ZERO", () => {
    const r = rechne(null);
    expect(r.summe.brutto, "c'est le chiffre faux et plausible que l'ecart comparait").toBe(0);
    expect(r.rows).toEqual([]);
  });
});

describe("S165-2 · ② le mois d'avant est celui du CALENDRIER", () => {
  it("le mois precedent se decale d'un cran, sans trou", () => {
    expect(vorMonat("2026-08")).toBe("2026-07");
    expect(vorMonat("2026-10")).toBe("2026-09");
  });
  it("…et la frontiere d'annee se franchit", () => {
    expect(vorMonat("2026-01")).toBe("2025-12");
  });
  it("une cle illisible ne fabrique aucun mois", () => {
    expect(vorMonat("")).toBeNull();
    expect(vorMonat(null)).toBeNull();
    expect(vorMonat("2026-8")).toBeNull();
  });
});

describe("S165-3/2/5 · ③ ce que l'ecran passe vraiment a ses trois appels", () => {
  it("le mois courant garde sa carte", () => {
    expect(LOHN).toContain("const kategorienJeMa = useMemo(() => kategorienJeMaFuer(mk)");
  });
  it("le brut du mois PRECEDENT recoit la carte de SON mois", () => {
    expect(LOHN).toContain("kategorienJeMa: kategorienJeMaFuer(vormonat)");
  });
  it("la memoire du Prufassistent aussi, mois par mois", () => {
    expect(LOHN).toContain("kategorienJeMa: kategorienJeMaFuer(m)");
  });
  it("plus un seul appel a berechneLohnMonat sans carte dans cet ecran", () => {
    // 04.11.2026 · AUD-D16-G5-012 : le mois affiché passe par `lohnMonatArgumente`
    // (lohn/lohnMonatQuelle.js), qui reçoit `kategorienJeMaFuer` et le rend en
    // `kategorienJeMa` — compté avec les deux autres appels.
    const appels = LOHN.split("berechneLohnMonat({").length - 1 + LOHN.split("berechneLohnMonat(lohnMonatArgumente({").length - 1;
    const mitKarte = LOHN.split("kategorienJeMa").length - 1;
    expect(appels, "trois : le mois, le mois d'avant, la memoire").toBe(3);
    expect(mitKarte >= appels, "chaque appel nomme la carte").toBe(true);
  });
  it("ni `vormonat` ni `vormonate` ne lisent plus la case voisine de la barre", () => {
    expect(LOHN.includes("mi > 0 ? monate[mi - 1] : null"),
      "la barre n'est pas un calendrier : elle saute les mois vides").toBe(false);
    expect(LOHN.includes("[mi - 1, mi - 2]")).toBe(false);
    expect(LOHN).toContain("const vormonat = useMemo(() => {");
    expect(LOHN).toContain("const eins = vorMonat(mk);");
  });
});
