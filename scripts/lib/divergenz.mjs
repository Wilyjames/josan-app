// ============================================================
//  LES DEUX MONDES NE DOIVENT PLUS DIVERGER — 24.09.2026.
//
//  CE QUI EST ARRIVÉ. Depuis le 10.09 un SEUL build sert les deux mondes : le
//  même `dist` part vers josan-app et vers josan-app-staging, et l'application
//  choisit sa base au nom d'hôte. Deux commandes vivent donc côte à côte,
//  `npm run deploy` qui ne publie QUE la production, et `npm run deploy:beide`
//  qui publie les deux. Le 24.09 quelqu'un a pris la courte : à 14 h 12 la
//  production servait index-B1m_uECL.js pendant que le staging restait sur
//  index-CHFQuPkj.js, un paquet de plusieurs heures plus ancien. Ordre de
//  le propriétaire, le même jour : « ca ne doit plus diverger ».
//
//  POURQUOI CELA COMPTE. Un staging en retard ne ment pas seulement sur
//  lui-même : il ment sur toutes les preuves qu'on y prend. Une porte mesurée
//  verte là-bas ne dit rien de ce que reçoit l'utilisateur, et une campagne
//  entière peut se jouer contre un code que plus personne ne sert.
//
//  CE QUE CE MODULE DÉCIDE, ET SUR QUOI. Il ne juge pas une INTENTION — un
//  drapeau qu'un script se passerait à lui-même se recopie sans réfléchir. Il
//  juge un FAIT : le paquet que le staging porte, ou la preuve que ce même
//  build vient d'y partir. Deux chemins seulement mènent à « oui », et une
//  seule sortie de secours, qui exige un motif écrit.
//
//  LE TÉMOIN, ET POURQUOI IL EXISTE. Le bord de Cloudflare met plusieurs
//  minutes à converger : juste après une publication légitime du staging, une
//  lecture en direct montre encore l'ANCIEN paquet. Sans témoin local, la
//  porte refuserait précisément la bascule correcte. Le témoin est donc écrit
//  par la porte staging APRÈS que wrangler a rendu la main sans erreur, jamais
//  avant : un wrangler qui tombe ne doit pas laisser derrière lui une preuve
//  qui ment.
//
//  LES TROIS LECTURES. Une lecture unique du bord ne prouve rien : deux nœuds
//  peuvent servir deux versions à quelques secondes d'écart. On exige donc
//  trois lectures espacées et CONCORDANTES avant de croire ce que le staging
//  sert, exactement comme pour nos vérifications de bascule.
// ============================================================

/** Un témoin plus vieux que cela ne prouve plus rien : entre-temps, quelqu'un
 *  a pu publier autre chose sur le staging. Trente minutes couvrent largement
 *  une chaîne `deploy:beide`, bord compris.
 *
 *  L'EXCEPTION À CONNAÎTRE, parce qu'elle surprendra quelqu'un un jour : un
 *  porteur qui publie le staging, joue ENSUITE une suite complète, puis
 *  publie la production, dépassera ces trente minutes. La porte refusera, et
 *  elle aura raison, car plus rien ne prouve ce que le staging porte encore.
 *  Deux issues alors : republier le staging, ou écrire un motif. Ce n'est pas
 *  un défaut de la porte, c'est l'ordre des gestes qu'il faut changer — la
 *  suite se joue AVANT la première publication, pas entre les deux. */
export const ZEUGE_FRIST_MS = 30 * 60 * 1000;

/** Combien de lectures concordantes du staging valent une preuve. */
export const LESUNGEN_NOETIG = 3;

/**
 * Décide si l'on peut publier en PRODUCTION sans laisser le staging derrière.
 *
 * @param {object} e
 * @param {string} e.paket            le `index-<hash>.js` du dist qu'on s'apprête à publier
 * @param {{paket?:string, zeit?:number, commit?:string}|null} e.zeuge  témoin local, ou null
 * @param {number} e.jetzt            l'heure courante, en millisecondes
 * @param {string[]} e.stagingLesungen lectures successives du staging (peut être vide)
 * @param {string} [e.motiv]          la sortie de secours, si elle est invoquée
 * @returns {{ok:boolean, weg:"zeuge"|"staging"|"motiv"|null, grund:string, stagingPaket:string|null}}
 */
export function entscheide({ paket, zeuge, jetzt, stagingLesungen, motiv }) {
  const gefragt = String(paket || "").trim();
  const grundMotiv = String(motiv || "").trim();

  // On établit d'abord les FAITS, même quand un motif est invoqué : le journal
  // doit dire contre quoi le motif a été écrit, sinon il ne raconte rien.
  const lesungen = (Array.isArray(stagingLesungen) ? stagingLesungen : [])
    .map((l) => String(l || "").trim()).filter(Boolean);
  const einig = lesungen.length >= LESUNGEN_NOETIG
    && lesungen.every((l) => l === lesungen[0]);
  const stagingPaket = einig ? lesungen[0] : null;

  const zeit = zeuge && Number(zeuge.zeit);
  const alter = Number.isFinite(zeit) ? jetzt - zeit : NaN;
  const zeugeFrisch = !!zeuge
    && String(zeuge.paket || "") === gefragt
    && Number.isFinite(alter) && alter >= 0 && alter <= ZEUGE_FRIST_MS;

  const antwort = (ok, weg, grund) => ({ ok, weg, grund, stagingPaket });

  if (!gefragt)
    return antwort(false, null,
      "Impossible de lire le paquet du dist/ : sans savoir ce qu'on publie, on ne peut rien prouver.");

  if (zeugeFrisch)
    return antwort(true, "zeuge",
      `Le staging a reçu ce même build il y a ${Math.round(alter / 1000)} s (témoin local, ${gefragt}).`);

  if (stagingPaket && stagingPaket === gefragt)
    return antwort(true, "staging",
      `Le staging sert déjà ${gefragt} — ${lesungen.length} lectures concordantes.`);

  // À partir d'ici la publication laisserait les deux mondes différents. On
  // nomme précisément ce qui manque : le message doit suffire à agir.
  const lage = stagingPaket
    ? `le staging sert ${stagingPaket}, la production recevrait ${gefragt}`
    : lesungen.length === 0
      ? "le staging est injoignable, et aucun témoin frais ne prouve qu'il a reçu ce build"
      : `les ${lesungen.length} lectures du staging ne concordent pas (${[...new Set(lesungen)].join(", ")}) : le bord n'a pas fini de converger`;

  const zeugeWort = !zeuge ? "aucun témoin local"
    : String(zeuge.paket || "") !== gefragt
      ? `le témoin local nomme un AUTRE paquet (${zeuge.paket || "?"})`
      : !Number.isFinite(alter) ? "le témoin local n'a pas d'heure lisible"
        : alter < 0 ? "le témoin local est daté dans le futur"
          : `le témoin local a ${Math.round(alter / 60000)} min, la limite est ${ZEUGE_FRIST_MS / 60000}`;

  if (grundMotiv)
    return antwort(true, "motiv",
      `PRODUCTION SEULE, assumée : ${lage} ; ${zeugeWort}. Motif écrit : « ${grundMotiv} »`);

  return antwort(false, null, `${lage} ; ${zeugeWort}.`);
}
