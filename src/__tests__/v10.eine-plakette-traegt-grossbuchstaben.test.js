// ============================================================
//  V10 · UNE PASTILLE EST EN CAPITALES, ET ON LA COMPARAIT EN MINUSCULES.
//
//  12.09.2026, ordre de Proprietaire : « repare deja toi meme ces erreur..rend les
//  vert ».
//
//  CE QUE LA MESURE A TROUVÉ. Le rejeu du 29.09 a rendu ce FAIL :
//
//     « après confirmation, aucune ligne M11 Sarah Collins à 35 € ne porte le
//       statut « Abgezogen » — lu [{"nom":"M11 Sarah Collins",
//       "betrag":"35,00 €","chip":"✓ ABGEZOGEN","aBoutonBestaetigen":false}] »
//
//  La recette accuse l'app de ne pas avoir posé le statut, et cite dans la même
//  phrase l'écran qui le porte. `.kf-chip` est mis en CAPITALES par CSS et
//  préfixé d'un « ✓ » ; la recette comparait avec `/Abgezogen/`, sans le
//  drapeau `i`. Elle avait donc attendu douze secondes, rechargé la page, relu
//  vingt fois, et conclu faux.
//
//  POURQUOI C'EST GRAVE. Le même fichier connaissait le piège vingt lignes plus
//  haut (`/abgezogen|abgerechnet/i`) : ce n'est pas l'ignorance qui coûte, c'est
//  la connaissance écrite à un seul endroit. Et un faux rouge coûte aussi cher
//  qu'un faux vert : celui-ci accusait l'app d'un défaut qu'elle n'a pas, et
//  aurait envoyé quelqu'un chercher pendant une heure dans le code de la paie.
//
//  CE QUE CE BANC TIENT. Aucune recette de campagne ne compare une pastille à
//  un mot sensible à la casse. Le détecteur porte son TÉMOIN POSITIF : il doit
//  attraper la ligne fautive d'origine, sinon il ne prouve rien.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readdirSync, readFileSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { fileURLToPath } from "node:url";

const PROBEN = fileURLToPath(new URL("../../scripts/v10/schirm/proben/", import.meta.url));

/** Une comparaison de pastille sensible à la casse : un littéral d'expression
 *  régulière commençant par une majuscule, SANS le drapeau `i`, éprouvé contre
 *  quelque chose qui se nomme chip / status / statut / badge / pastille. */
const PIEGE = /\/\^?[A-ZÄÖÜ][A-Za-zÄÖÜäöüß |·✓]{2,}\$?\/([a-z]*)\.test\(\s*([^)]*?(?:chip|status|statut|badge|pastille|zustand)[^)]*)\)/g;

/** Un garde ne lit pas la prose. Les commentaires PLEINE LIGNE sautent : ce
 *  banc-ci cite la ligne fautive d'origine dans son propre en-tête, et le
 *  fichier corrigé explique le piège en le montrant. Les commentaires de fin de
 *  ligne restent, eux, dans le texte : les retirer demanderait de distinguer
 *  « // » d'un littéral d'expression régulière, et ce tri-là se trompe. */
const NL = String.fromCharCode(10);
const sansProse = (s) => s.split(NL).filter((l) => !/^\s*(\/\/|\/?\*)/.test(l)).join(NL);

function pieges(source) {
  const out = [];
  for (const m of sansProse(source).matchAll(PIEGE)) if (!m[1].includes("i")) out.push(m[0].slice(0, 90));
  return out;
}

describe("le détecteur prouve d'abord qu'il détecte", () => {
  it("attrape la ligne exacte qui a produit le faux rouge du 29.09", () => {
    const fautif = "apres.find((z) => hatBetrag(z.betrag, betrag) && /Abgezogen/.test(z.chip)) || null;";
    expect(pieges(fautif)).toHaveLength(1);
  });
  it("attrape aussi ses cousines", () => {
    expect(pieges('if (/Bestätigt/.test(zeile.status)) return true;')).toHaveLength(1);
    expect(pieges('/Offen|Wartet/.test(z.chip)')).toHaveLength(1);
  });
  it("laisse tranquille la forme correcte, insensible à la casse", () => {
    expect(pieges('/abgezogen|abgerechnet/i.test(String(memeMontant.chip || ""))')).toHaveLength(0);
    expect(pieges('/Abgezogen/i.test(z.chip)')).toHaveLength(0);
  });
  it("ne se déclenche pas sur ce qui n'est pas une pastille", () => {
    expect(pieges('/Frankfurt/.test(zeile.baustelle)')).toHaveLength(0);
  });
});

describe("les recettes de la campagne", () => {
  it("ne comparent aucune pastille à un mot sensible à la casse", () => {
    const coupables = [];
    for (const f of readdirSync(PROBEN).filter((x) => x.endsWith(".mjs"))) {
      for (const p of pieges(readFileSync(PROBEN + f, "utf8"))) coupables.push(`${f} · ${p}`);
    }
    expect(coupables).toEqual([]);
  });
});
