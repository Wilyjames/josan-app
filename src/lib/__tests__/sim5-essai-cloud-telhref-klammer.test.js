// ============================================================
//  SIM5 · ESSAI CLOUD (22.10.2026) — LE « + » ENTRE PARENTHESES SE PERDAIT
//  ENCORE, PAR LA MEME CAUSE QUE S068-4/S068-5.
//
//  CE QUE LE FICHIER PROMET DEJA, EN TOUTES LETTRES (src/lib/kontakt.js) :
//  « Lien tel: normalise (garde le + international, retire les separateurs) »,
//  et la note S068 dit pourquoi cela compte : sans l'indicatif, « le lien
//  devenait alors tel:49171123 — un numero que le telephone compose comme un
//  numero LOCAL, sans un mot ».
//
//  CE QUI RESTAIT. S068-4/S068-5 ont coupe les BLANCS avant de juger la place
//  du « + » (`.trim()`), ce qui ferme le cas du blanc de tete. Mais la garde
//  `/(?!^)\+/g` juge toujours cette place dans la chaine BRUTE : des qu'un
//  signe quelconque precede le plus — une parenthese ouvrante, un « Tel. »,
//  un tiret cadratin — le plus n'est plus au premier caractere, il est donc
//  retire, et l'indicatif pays tombe EXACTEMENT comme dans S068-4.
//
//  « (+49) 171 … » n'est pas un cas de laboratoire : c'est l'ecriture
//  courante d'un numero sur une carte de visite et dans une signature de
//  courriel, et la maison ecrit les telephones dans des champs LIBRES
//  (Wortlaut 45). Le defaut est silencieux : aucun message, un lien qui
//  compose un autre numero.
//
//  La regle que ce banc tient : le « + » se juge parmi les signes GARDES
//  (chiffres et plus), pas a sa place dans le texte d'origine.
// ============================================================
import { describe, it, expect } from "vitest";
import { telHref, waHref, mailHref } from "../kontakt.js";

// Le MEME numero, ecrit comme un humain l'ecrit dans un champ libre.
const ECRITURES = [
  "+49 171 1234567",
  "(+49) 171 1234567",
  "(+49)171 1234567",
  "Tel. +49 171 1234567",
  " +49 171 1234567 ",
];

describe("SIM5 essai cloud · un signe devant le « + » ne mange plus l'indicatif", () => {
  it("① les cinq ecritures du MEME numero donnent le MEME lien tel:", () => {
    const liens = new Set(ECRITURES.map(telHref));
    expect([...liens]).toEqual(["tel:+491711234567"]);
  });

  it("② aucune ne tombe sur le numero LOCAL que la note S068 interdit", () => {
    for (const e of ECRITURES) {
      expect(telHref(e), JSON.stringify(e)).toContain("+49");
      expect(telHref(e), JSON.stringify(e)).not.toBe("tel:491711234567");
    }
  });

  it("③ et rien d'autre ne bouge : un plus en MILIEU de numero reste retire", () => {
    // Deux indicatifs colles sont une saisie fausse, pas un numero : la
    // maison n'en garde qu'un seul, le premier. Cette regle ne change pas.
    expect(telHref("+49+30 1234")).toBe("tel:+49301234");
    expect(telHref("0171 1234567")).toBe("tel:01711234567");
    expect(telHref("")).toBe("");
    expect(telHref(null)).toBe("");
    expect(telHref("   ")).toBe("");
    // Les deux portes voisines du fichier restent intactes.
    expect(waHref(" +49 171 1234567")).toBe(waHref("+49 171 1234567"));
    expect(mailHref("  anna@josan.de ")).toBe("mailto:anna@josan.de");
  });
});
