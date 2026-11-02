// ============================================================
//  « APP-CACHE LEEREN » EFFACE DES COPIES, PAS DES DÉCISIONS.
//
//  CE QUI A ÉTÉ VU, 13.09.2026, en relisant le bouton de la Speicher-Übersicht
//  (App.jsx, `clearCache`) : son motif `/^(app:|state:|plan:|file:|josan)/i`
//  attrapait `josan:anzeige`. Cette clé est née le 12.09 et porte le thème, la
//  taille, la police et la LANGUE choisis sur ce poste. Rien d'autre ne les
//  garde — le serveur n'en sait rien depuis le 12.09. Vider le cache les
//  remettait donc au standard de la maison : celui qui lit en polonais se
//  retrouvait en allemand, après une boîte qui ne promettait QUE de vider un
//  cache et jurait que les données de la base restaient.
//
//  Le motif n'était pas faux quand il a été écrit : à l'époque, les seules
//  clés « josan… » étaient la langue de l'écran de connexion et le profil
//  hors ligne. Une règle écrite en motif de texte vieillit mal — elle attrape
//  ce qui n'existait pas encore le jour où on l'a écrite.
//
//  Ce banc fige la ligne de partage : une COPIE part, une DÉCISION reste.
// ============================================================
import { describe, it, expect } from "vitest";
import { wirdVomCacheGeleert, EINSTELLUNGEN_DES_GERAETS, UI_LOKAL_KEY, LOGIN_SPRACHE_KEY, PROFIL_OFFLINE_KEY }
  from "../geraete-schluessel.js";

describe("Vider le cache : ce qui part et ce qui reste", () => {
  it("les magasins recopiés du serveur partent", () => {
    for (const k of ["app:ui", "app:stammdaten", "state:fuhrpark", "plan:index",
      "plan:week:KW33", "file:f1", PROFIL_OFFLINE_KEY]) {
      expect(wirdVomCacheGeleert(k), `${k} est une copie : elle doit partir`).toBe(true);
    }
  });

  it("les réglages de l'appareil restent — ils n'existent nulle part ailleurs", () => {
    expect(wirdVomCacheGeleert(UI_LOKAL_KEY),
      "thème, taille, police et LANGUE de cette personne").toBe(false);
    expect(wirdVomCacheGeleert(LOGIN_SPRACHE_KEY),
      "la langue de l'écran de connexion").toBe(false);
    expect(EINSTELLUNGEN_DES_GERAETS).toEqual([UI_LOKAL_KEY, LOGIN_SPRACHE_KEY]);
  });

  it("la file hors ligne et le miroir ne sont pas du cache non plus", () => {
    // `ausstand:*` porte des écritures qui n'ont PAS encore atteint le serveur
    // (doctrine B) : les balayer perdrait du travail saisi. Le miroir, lui, se
    // reconstruit seul — le balayer ne rendrait service à personne.
    for (const k of ["ausstand:schreiben", "ausstand:fremd", "ausstand:papierkorb",
      "spiegel:app:ui", "spiegelstand:state:fuhrpark", "diag:errors"]) {
      expect(wirdVomCacheGeleert(k), `${k} ne doit pas partir avec le cache`).toBe(false);
    }
  });

  it("le jeton de session survit — sinon vider le cache déconnecterait", () => {
    expect(wirdVomCacheGeleert("sb-uvtruhrykxkvjutbzkup-auth-token")).toBe(false);
  });

  it("une clé vide ou absurde ne fait rien exploser", () => {
    for (const k of ["", null, undefined, 0]) expect(wirdVomCacheGeleert(k)).toBe(false);
  });
});
