// ============================================================
//  V10 · n°364 — LA FENÊTRE DU GESTE UNIQUE NE VÉRIFIAIT PAS SON
//  PROPRE RÉSULTAT.
//
//  `fenetre-anmeldung.mjs` ouvre la fenêtre, attend qu'elle se ferme et
//  sort 0 — que le propriétaire se soit connecté ou non. Le tick du 27.08 a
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

// ============================================================
//  V10 · n°368 — « VIVANTE » ÉTAIT UN MOT SANS SUJET ET SANS DATE.
//
//  Le n°364 avait appris qu'un profil n'est pas une session. Le tick du
//  27.08 (clôture du n°367) a payé la marche suivante : à 13h27 le
//  SCHIRM a écrit « profil : session VIVANTE » sur le profil de la
//  campagne, et à 13h34 le MÊME instrument, sur le MÊME profil, écrivait
//  « ABSENTE » — le stockage local était vide sur le disque. Le worker
//  qui a lu le rapport en a conclu que la blocade Q19 était levée, et a
//  dépensé sa mesure pour rien.
//
//  Le rapport ne pouvait pas trancher, et c'est ÇA le défaut : il notait
//  l'état (« VIVANTE ») sans jamais noter DE QUOI il parlait — quel
//  profil il avait lu, ni jusqu'à QUAND ce jeton valait quelque chose.
//  Et la règle elle-même ne lisait que la PRÉSENCE d'un `access_token`
//  non vide : un jeton mort depuis trois jours, sans `refresh_token`
//  pour le relever, était compté comme une session vivante.
//
//  LA MARCHE : un jeton PÉRIMÉ et IRRÉCUPÉRABLE (aucun `refresh_token`)
//  n'est pas une session — il ne peut plus en redevenir une. Un jeton
//  périmé qui porte SON `refresh_token`, lui, en reste une : la
//  bibliothèque le relève toute seule au premier appel. La distinction
//  est le sujet du banc.
// ============================================================
const AUTREFOIS = Math.floor(Date.UTC(2020, 0, 1) / 1000);
const PLUS_TARD = Math.floor(Date.UTC(2999, 0, 1) / 1000);

const jetonDate = (expires_at, refresh_token) => JSON.stringify({
  access_token: "ey.un.jeton", token_type: "bearer", expires_at, refresh_token,
});

describe("n°368 · un jeton mort n'est pas une session", () => {
  it("jeton PÉRIMÉ et SANS refresh_token : PAS de session", () => {
    expect(sitzungImSpeicher([
      { cle: "sb-uvtruhrykxkvjutbzkup-auth-token", wert: jetonDate(AUTREFOIS, undefined) },
    ])).toBe(false);
  });

  it("jeton PÉRIMÉ mais AVEC son refresh_token : session (la bibliothèque le relève)", () => {
    expect(sitzungImSpeicher([
      { cle: "sb-uvtruhrykxkvjutbzkup-auth-token", wert: jetonDate(AUTREFOIS, "r.frais") },
    ])).toBe(true);
  });

  it("jeton encore valide : session, refresh_token ou pas", () => {
    expect(sitzungImSpeicher([
      { cle: "sb-uvtruhrykxkvjutbzkup-auth-token", wert: jetonDate(PLUS_TARD, undefined) },
    ])).toBe(true);
  });

  it("aucune date d'expiration : on ne condamne pas ce qu'on ne sait pas lire", () => {
    expect(sitzungImSpeicher([
      { cle: "sb-uvtruhrykxkvjutbzkup-auth-token", wert: jeton("ey.sans.date") },
    ])).toBe(true);
  });
});
