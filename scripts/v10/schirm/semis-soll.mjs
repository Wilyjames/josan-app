// ============================================================================
//  LE SOL CANONIQUE DES COMPTES DE SEMIS P-* — source unique (n°431, K-0475).
// ============================================================================
//  POURQUOI CE FICHIER EXISTE. Les comptes P-R01-* sont posés UNE FOIS pour la
//  campagne et RESTENT (Wortlaut 174+175). Plusieurs sondes écrivent-puis-
//  restaurent le MÊME champ Grundlohn des MÊMES comptes, et cinq Reviere
//  tournent en parallèle contre la même production (lohn-transversal-
//  konkurrenz.schirm.mjs:137). Tant que chaque sonde restaurait vers SA PROPRE
//  LECTURE LOCALE DE DÉPART (« avant »), rien ne protégeait ce « avant » contre
//  l'écriture d'une AUTRE sonde survenue entre le moment où elle lit et le
//  moment où elle restaure : la valeur d'une sonde concurrente était prise pour
//  la vérité et re-posée comme telle. Le glissement se propageait d'un cran à
//  chaque tour — un CLIQUET, jamais une corruption aléatoire.
//
//  MESURÉ, PAS SUPPOSÉ. K-0475 a lu le mécanisme au code ; K-0498 l'a confirmé
//  À L'ÉCRAN : P-R01-TZ80-OHNE-Z portait 18 (SOLL 17) et P-R01-GERING36 portait
//  19 (SOLL 18) — chacun exactement la valeur canonique du compte SUIVANT dans
//  la table. Les deux champs reposés, lohn-vertragsart-steuerklasse est passée
//  de 27/29 à 29/29. Puis, PENDANT le même tick, le glissement s'est reproduit
//  en direct sous charge concurrente réelle. Le geste d'écran ne suffit donc
//  pas : il rend le sol, il n'empêche pas le cliquet de repartir.
//
//  LE REMÈDE, ET SA RAISON. Une sonde ne part plus de ce qu'elle LIT, elle part
//  de ce qui est ÉCRIT ICI, et elle rend le sol ICI. Le cliquet ne peut alors
//  plus tourner : une restauration vers une constante est IDEMPOTENTE, donc
//  deux sondes concurrentes qui restaurent toutes deux vers la même constante
//  convergent, quel que soit leur entrelacement. Le résidu d'une voisine n'est
//  plus silencieusement adopté : il est RÉPARÉ, et la réparation est MESURÉE.
// ============================================================================

//  Le Grundlohn canonique de chaque compte de semis. Reprise telle quelle de la
//  table SOLL de lohn-vertragsart-steuerklasse.schirm.mjs:37-43, qui était
//  jusqu'ici le seul endroit du dépôt à la porter — c'est précisément parce
//  qu'elle n'était QUE là que les autres sondes ne pouvaient pas s'y référer.
export const GRUNDLOHN_SOLL = {
  "P-R01-VOLLZEIT":    "15",
  "P-R01-TEILZEIT80":  "16",
  "P-R01-TZ80-OHNE-Z": "17",
  "P-R01-GERING36":    "18",
  "P-R01-WERKSTUDENT": "19",
};

//  JAMAIS DE DÉFAUT SILENCIEUX (leçon « le garde-fou qui cache le manque ») :
//  un compte absent de la table est une erreur d'instrument qui doit BRUIRE,
//  pas un `|| avant` qui ferait retomber la sonde dans le cliquet sans le dire.
export function sollGrundlohn(ma) {
  const soll = GRUNDLOHN_SOLL[ma];
  if (soll == null) {
    throw new Error(
      `semis-soll : aucun Grundlohn canonique connu pour « ${ma} ». ` +
      `Ajoute-le à GRUNDLOHN_SOLL (et au semis qui pose le compte) avant de t'appuyer dessus.`);
  }
  return soll;
}

//  ÉTABLIR LA BASE, AVANT de jouer quoi que ce soit. Lit le champ, et s'il ne
//  porte pas sa valeur canonique, la repose et RE-LIT pour vérifier.
//
//  Un écart TROUVÉ n'est pas un défaut de l'application : c'est le résidu d'une
//  sonde voisine, et le rendre rouge ferait porter à cette sonde-ci la faute
//  d'une autre. Il est donc MESURÉ (visible au rapport), jamais asserté. En
//  revanche un écart qui RÉSISTE à la repose est un vrai fait : la base n'a pas
//  pu être établie, et tout ce qui suivrait serait mesuré sur du sable — d'où
//  le `o.ok` final, et le `basis: null` qui dit à la sonde de ne pas jouer.
export async function grundlohnBasisHerstellen({ ma, lire, ecrire, attendre, o, praefix }) {
  const soll = sollGrundlohn(ma);
  const trouve = await lire(ma);
  o.mesure(`${praefix}_grundlohn_gefunden`, { ma, trouve, soll, glissement: trouve !== soll });

  if (trouve == null || trouve === "") {
    o.ok(false, `${ma} porte un Grundlohn lisible dans STUNDENLÖHNE (lu: ${JSON.stringify(trouve)})`);
    return { trouve, basis: null, repariert: false };
  }
  if (trouve === soll) return { trouve, basis: soll, repariert: false };

  //  Le cliquet de n°431 a tourné depuis le dernier passage : on le remet à
  //  zéro au lieu d'adopter le résidu comme point de départ.
  await ecrire(ma, soll);
  await attendre(2000);
  const apres = await lire(ma);
  o.mesure(`${praefix}_grundlohn_basis_repariert`, { ma, trouve, repose: soll, relu: apres });
  o.ok(apres === soll,
    `n°431 — la base canonique de ${ma} est ÉTABLIE avant la mesure (trouvé: ${trouve}, reposé: ${soll}, relu: ${apres})`);
  return { trouve, basis: apres === soll ? soll : null, repariert: true };
}

//  RENDRE LE SOL, à la fin. Repose la constante SANS CONDITION (idempotent :
//  reposer une valeur déjà bonne ne coûte rien et couvre le cas où une voisine
//  a écrit entre-temps), puis vérifie contre la CONSTANTE, jamais contre une
//  lecture de départ qui pouvait déjà être polluée.
export async function grundlohnSolZurueckgeben({ ma, lire, ecrire, attendre, o, praefix }) {
  const soll = sollGrundlohn(ma);
  await ecrire(ma, soll);
  await attendre(2000);
  const rendu = await lire(ma);
  o.mesure(`${praefix}_grundlohn_sol_rendu`, { ma, soll, rendu });
  o.ok(rendu === soll,
    `sol rendu : ${ma} reprend son Grundlohn CANONIQUE ${soll}, pas une lecture de départ (lu: ${rendu})`);
  return rendu;
}
