// ============================================================
//  06.09.2026 · S100 (KONF2) — LE REPERE DE LA CARTE DATENSICHERUNG.
//
//  POURQUOI CE FICHIER EXISTE. La confirmation KONF2 de S100 (voie4) est
//  revenue ROUGE sur `repariert[2]`, et le motif est un FAUX VERT
//  d'instrument : pour scoper le controle « aucune cle technique » a la
//  carte Datensicherung, la sonde de confirmation avait ecrit
//  `document.querySelector(".kf-item-z.dg-teil")`. Or `dg-teil` n'est PAS
//  une identite : c'est une MARGE (`styles.js:5293 .dg-teil{margin-top}`)
//  que DiagnoseView porte SIX fois. Deux elements exactement portent le
//  couple `kf-item-z dg-teil` :
//    - le resume du plan d'auto-reparation (section AUTOMATISCHE
//      PRUEFUNGEN, rendu HAUT dans la page) — « N technisch reparierbar,
//      M brauchen eine Entscheidung » (`src/lib/diagnose.js` reparaturPlan) ;
//    - la vraie carte Datensicherung, tout en bas — « Letztes Vollbackup
//      heruntergeladen: … ».
//  `querySelector` est un singulier : il rend TOUJOURS le premier du DOM,
//  donc le resume. Mesure du 06.09 : `carteTexte` valait litteralement
//  « 2 technisch reparierbar, 2 brauchen eine Entscheidung ». Le booleen
//  `carteCleTechnique` etait donc calcule sur un texte qui ne peut
//  STRUCTURELLEMENT jamais contenir de cle technique : toujours faux,
//  quoi que la vraie carte affiche un jour. Un controle qui ne peut pas
//  rougir n'est pas un controle.
//
//  CE QUE CE REPERE CHANGE. Une seule fonction, partagee par les deux
//  sondes de S100, avec TROIS proprietes :
//   ① IDENTITE D'ABORD — `[data-testid="dg-sicherung"]`, pose sur la carte
//      par la reparation de porte du 06.09 (DiagnoseView.jsx). Un nom, pas
//      une marge : il ne peut designer qu'un element.
//   ② ANCRE DE SECOURS — le build servi cette nuit (dist/ compile a 01:50
//      depuis d1e284dd) est ANTERIEUR a ce nom. Sur lui, on balaie TOUS
//      les `.kf-item-z.dg-teil` et on retient celui dont le texte porte
//      l'ancre de la carte. C'est un secours, pas la regle : il lit un
//      libelle traduit par `tt()`, donc lie a la langue de la session.
//   ③ AUCUN VERT MUET — si ni ① ni ② ne trouvent, on rend `trouve:false`
//      et `cleTechnique:null`. Le lecteur DOIT alors ecrire ROUGE
//      (« carte introuvable »). L'ancien code rendait `false` — « aucune
//      cle technique » — sans avoir rien regarde : c'est precisement le
//      defaut qu'on repare.
//
//  PORTEE DU CONTROLE — pourquoi la carte et non la page entiere. La
//  signature d'echec nommee par le terrain est « le toast qui nomme
//  backup:werksreset:latest ». Or System-Health porte AUSSI SystemLupe,
//  un inspecteur de stockage dont le METIER est de nommer des cles : un
//  regex sur `document.body` y trouve toujours une cle et crie au loup.
//  On lit donc la carte (et, separement, la page — en information, jamais
//  en verdict).
//
//  Fichier prefixe `_` : le cadre ne joue que `*.schirm.mjs`
//  (`schirm.mjs` : `readdirSync(...).filter(f => f.endsWith(".schirm.mjs"))`).
//  Ce n'est pas une sonde, c'est son repere.
// ============================================================

// La signature d'echec du terrain S100 : une cle de stockage montree a un
// humain a l'endroit ou il attend une DATE.
export const CLE_TECHNIQUE = /backup:werksreset:latest|backup:auto_reset|state:eventlog/;

// L'ancre de la carte : ses deux etats possibles (une photo existe / aucune).
export const SICHERUNG_ANKER = /Letztes Vollbackup heruntergeladen|Noch keines/i;

/**
 * Lit la carte Datensicherung de SYSTEM > System-Health.
 *
 * Passee telle quelle a `page.evaluate(LIRE_SICHERUNG)` : puppeteer
 * serialise la fonction, l'argument reste `undefined` et le `document` de
 * la page est pris. Le banc, lui, l'appelle avec un faux document —
 * `doc || document` court-circuite, `document` n'est jamais evalue sous
 * node. La fonction est donc CLOSE : aucune constante du module n'y est
 * citee (elles seraient perdues a la serialisation), les deux regex y sont
 * reecrites a l'identique. Le banc verifie qu'elles ne divergent pas.
 *
 * @returns {{trouve:boolean, via:string|null, texte:string|null,
 *            cleTechnique:boolean|null, ancre:boolean, kandidaten:number}}
 */
export const LIRE_SICHERUNG = (doc) => {
  const d = doc || document;
  const ANKER = /Letztes Vollbackup heruntergeladen|Noch keines/i;
  const CLE = /backup:werksreset:latest|backup:auto_reset|state:eventlog/;
  const txt = (e) => ((e && e.innerText) || "").replace(/\s+/g, " ").trim();

  const homonymes = [...d.querySelectorAll(".kf-item-z.dg-teil")];

  // ① le nom.
  let carte = d.querySelector('[data-testid="dg-sicherung"]');
  let via = carte ? "data-testid" : null;

  // ② l'ancre, pour les builds anterieurs au nom.
  if (!carte) {
    carte = homonymes.find((e) => ANKER.test(txt(e))) || null;
    via = carte ? "anker" : null;
  }

  // ③ rien : on le DIT, on ne rend pas un vert muet.
  if (!carte) {
    return { trouve: false, via: null, texte: null, cleTechnique: null, ancre: false, kandidaten: homonymes.length };
  }

  const texte = txt(carte);
  return { trouve: true, via, texte, cleTechnique: CLE.test(texte), ancre: ANKER.test(texte), kandidaten: homonymes.length };
};
