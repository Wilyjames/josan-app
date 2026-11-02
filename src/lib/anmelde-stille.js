// ============================================================
//  05.09.2026 · S70 — LA PORTE D'ENTRÉE QUI NE RÉPOND NI OUI NI NON.
//
//  MESURÉ à l'écran (S70, voie 4, `docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-05/70.json`) : après « Abmelden » du maître, le témoin
//  `p-rolle-mitarbeiter` est saisi, le formulaire est soumis — « soumission
//  déclenchée et confirmée » — et l'écran RESTE sur le formulaire pendant
//  cinquante secondes. Aucune session, et surtout AUCUNE PHRASE : ni refus,
//  ni panne, ni attente nommée. Les trois hommes du récit (Kadir `tr`,
//  Tomasz `pl`, Ionuț `ro`) ne sont jamais entrés, et le scénario entier
//  est tombé derrière cette porte muette.
//
//  Le mesureur avançait « un résidu du 403 sur le logout ». Cette cause-là
//  est réfutée (auth-js range 403 parmi les statuts qu'il ignore avant de
//  retirer la session — cf. `sitzungsmagazin.js`). Ce qui reste, et qui est
//  mesuré au banc `agenten-szenario-s70-anmeldung-ohne-antwort`, c'est que
//  `signInWithPassword()` a DEUX sorties que le `await` de l'écran ne
//  savait pas franchir :
//    · elle REJETTE (magasin de session refusé pendant `_saveSession`,
//      verrou de navigateur tenu par un autre onglet) — le `await` s'arrête
//      là, `setBusy(false)` n'est JAMAIS atteint : le bouton reste sur
//      « … », désactivé, et `if (busy) return` interdit tout second essai.
//      La personne est enfermée devant un formulaire vivant qui ne prend
//      plus rien.
//    · elle NE REND JAMAIS RIEN (tunnel ouvert mais muet, portail captif) —
//      la bibliothèque n'arme aucune échéance sur son `fetch` : le même
//      enfermement, sans même une exception à attraper.
//
//  Même famille que le n°57, le n°165, le n°339 et le S57 : un silence qui
//  prend la forme d'une attente, c'est-à-dire un mensonge. Et même remède
//  que le veilleur du S57 — un silence QUI DURE est un fait ; on ne coupe
//  rien (une connexion lente sur un chantier a le droit d'aboutir), on rend
//  seulement le formulaire à la personne et on nomme ce qui se passe.
//
//  Module-FEUILLE, sans aucun import : la règle doit se lire sans DOM, sans
//  React et sans Supabase — ce dépôt n'a ni jsdom ni testing-library, et
//  « une règle qu'un test ne peut pas lire est une règle que personne ne
//  relit ».
// ============================================================

/** ① Combien de temps « j'attends la porte » reste vrai.
 *
 *  Généreux À DESSEIN : la bibliothèque reprend elle-même son `fetch`
 *  pendant ~25 s avant de rendre son `AuthRetryableFetchError` (mesure du
 *  03.09 sur `signOut`, banc `agenten-nachspiel-abmeldung-die-nicht-
 *  stattfand`), et sa phrase à elle est meilleure que la nôtre. Le veilleur
 *  est le DERNIER recours, pas le premier : il passe après elle.
 *
 *  Hors ligne, rien de tout cela n'arrivera : on n'enferme personne 30 s
 *  devant une porte dont on sait déjà qu'elle ne s'ouvrira pas.
 *
 *  @param {{online?: boolean, langMs?: number, kurzMs?: number}} [o]
 *  @returns {number} millisecondes */
export function anmeldeWartefrist({ online = true, langMs = 30000, kurzMs = 5000 } = {}) {
  // `online === false` est le SEUL fait : `undefined` (navigateur sans
  // l'information) patiente comme en ligne, jamais l'inverse — même lecture
  // que `profilWartefrist`, et pour la même raison.
  return online === false ? kurzMs : langMs;
}

/** ② Ce que l'écran fait quand l'échéance tombe.
 *
 *  Une porte qui a répondu — d'un oui, d'un non, ou d'une exception — a été
 *  entendue : le veilleur se tait, sans quoi il écraserait la phrase vraie
 *  (« E-Mail oder Passwort falsch. ») par une phrase d'attente. Il n'y a
 *  qu'un seul cas où il parle, et c'est le silence.
 *
 *  @param {{antwortDa?: boolean}} [o]
 *  @returns {"freigeben"|"nichts"} `freigeben` : rendre le formulaire et
 *           dire que le serveur n'a rien dit ; `nichts` : la réponse fait foi. */
export function anmeldeStilleAusgang({ antwortDa = false } = {}) {
  return antwortDa ? "nichts" : "freigeben";
}

/** ③ L'objet d'erreur que le veilleur remet au traducteur de refus
 *  (`anmeldeFehlerText`). Aucun mot neuf n'entre dans l'écran : le fait —
 *  « le serveur n'a rien dit » — est exactement celui que la maison sait
 *  déjà dire dans les six langues, et il n'accuse ni le compte ni le mot de
 *  passe. `status: 0` est le fait, pas une convention : il n'y a EU aucune
 *  réponse HTTP.
 *  @returns {{status:number, name:string, code:string, message:string}} */
export function anmeldeStilleFehler() {
  return { status: 0, name: "AnmeldungOhneAntwort", code: "", message: "keine Antwort" };
}
