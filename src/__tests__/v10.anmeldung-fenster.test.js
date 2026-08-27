// ============================================================
//  V10 · n°364 — LA FENÊTRE DU GESTE UNIQUE NE VÉRIFIAIT PAS SON
//  PROPRE RÉSULTAT.
//
//  `fenetre-anmeldung.mjs` ouvre la fenêtre, attend qu'elle se ferme et
//  sort 0 — que Wilfrid se soit connecté ou non. Le tick du 27.08 a
//  mesuré le prix : un profil PRÉSENT mais SANS session fait rougir à
//  faux toutes les sondes « sitzung », et un profil absent bloque la
//  campagne entière sans que personne sache si le geste a été fait.
//
//  La règle vit desormais dans `gemeinsam.mjs`, pure et mesurable, et
//  DEUX portes la lisent : la fenêtre (a-t-elle produit une session ?) et
//  le SCHIRM (ce profil porte-t-il vraiment une session ?). Une session
//  vit dans le
//  stockage local sous une clé `sb-<ref>-auth-token` qui porte un
//  `access_token` non vide. Tout le reste est une absence de session.
// ============================================================
import { describe, it, expect } from "vitest";
import { sitzungImSpeicher } from "../../scripts/v10/gemeinsam.mjs";

const jeton = (t) => JSON.stringify({ access_token: t, token_type: "bearer" });

describe("n°364 · la fenêtre sait dire si une session est née", () => {
  it("aucune clé du tout : pas de session", () => {
    expect(sitzungImSpeicher([])).toBe(false);
  });

  it("des clés, mais aucune d'authentification : pas de session", () => {
    expect(sitzungImSpeicher([
      { cle: "josan_lang", wert: "fr" },
      { cle: "sb-uvtruhrykxkvjutbzkup-other", wert: "x" },
    ])).toBe(false);
  });

  it("la clé d'authentification avec un jeton : session", () => {
    expect(sitzungImSpeicher([
      { cle: "sb-uvtruhrykxkvjutbzkup-auth-token", wert: jeton("ey.vrai.jeton") },
    ])).toBe(true);
  });

  it("la clé est là mais le jeton est vide : PAS de session", () => {
    expect(sitzungImSpeicher([
      { cle: "sb-uvtruhrykxkvjutbzkup-auth-token", wert: jeton("") },
    ])).toBe(false);
  });

  it("la clé est là mais son contenu n'est pas lisible : PAS de session", () => {
    expect(sitzungImSpeicher([
      { cle: "sb-uvtruhrykxkvjutbzkup-auth-token", wert: "{cassé" },
    ])).toBe(false);
  });

  it("n'importe quel projet : la clé se reconnaît à sa forme, pas à son nom", () => {
    expect(sitzungImSpeicher([
      { cle: "sb-einanderesprojekt-auth-token", wert: jeton("ey.autre") },
    ])).toBe(true);
  });

  it("une valeur nulle ne fait pas tomber la lecture", () => {
    expect(sitzungImSpeicher([{ cle: "sb-x-auth-token", wert: null }])).toBe(false);
  });
});
