// ============================================================
//  ZWILLING · AUTO-RES (Z1, 14.12.2026) — « PSA unter Mindestbestand » PORTÉ PAR LE NETZ (une seule main, concept §7).
//
//  LE FAIT (serveur, migration 20261214170100, groupe D2 « psa ») : public.tagesbericht_netz_ereignisse_psa() rend
//  `psa:unter_mindest`, objet = id de l'article PSA, pour chaque article sous son Mindestbestand sans commande ouverte —
//  seulement si le domaine « res » peut agir (public.autopilot_darf('res', 1) : lecteur unique d'AUTO).
//
//  LE LIEN (PROPOSITION, comme tout drahtVorschlaege.js : « offen » tant que la Leitung n'a pas dit « Ja ») :
//   · S112 startet materialbestellung — même Ablauf que S84 (règle du navigateur) et S102 (Mindestbestand du Lager
//     Material, serveur) ; marque `schutz: geld` comme S102 (une commande coûte). Le niveau d'exécution est celui du Netz
//     (réglage « Selbstständigkeit », AUTO) ; jamais la paie.
//
//  LES CLÉS (edge : la carte read_from ; app : un lecteur) : zwilling:autopilot_1214 ET autopilot:res_1214, seul « an »
//  allume. Le niveau du domaine est jugé au serveur (le groupe rend [] en dessous). Tout AUS : les accroches rendent LE MÊME
//  OBJET qu'hier (aucune copie, mêmes appels, même ordre).
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge, aucun import. Aucun nom de personne. Aucune donnée de paie.
// ============================================================

/** Les deux clés (clé maîtresse d'AUTO, clé du domaine « res »). */
export const RES_PSA_SCHALTER = Object.freeze(["zwilling:autopilot_1214", "autopilot:res_1214"]);
/** Le groupe D2 (public.tagesbericht_netz_ereignisse_psa, 20261214170100) et son fait. */
export const NETZ_EREIGNIS_GRUPPE_RES_PSA = "psa";
export const RES_PSA_FAKT = "psa:unter_mindest";

/** Le lien proposé. */
export const DRAHT_RES_PSA_1214 = Object.freeze([
  Object.freeze({ id: "S112", von: `ereignis:${RES_PSA_FAKT}`, nach: "materialbestellung", wirkung: "startet", schutz: Object.freeze(["geld"]),
    wenn: "PSA-Artikel unter dem Mindestbestand, ohne offene Bestellung (AUTO-RES 14.12 ; Schalter autopilot:res_1214)" }),
]);

/** true | false. `lesen` : la carte read_from (un objet : seul "an" allume) OU un lecteur ((k) => schalterAn(k) === true).
 *  Absent, illisible, toute erreur : AUS. */
export function resPsaSchalter(lesen) {
  try {
    if (typeof lesen === "function") return RES_PSA_SCHALTER.every((k) => lesen(k) === true);
    return !!lesen && typeof lesen === "object" && !Array.isArray(lesen) && RES_PSA_SCHALTER.every((k) => lesen[k] === "an");
  } catch { return false; }
}

/** Le catalogue `basis` plus, À LA FIN, le lien S112 quand la clé est AN. AUS : `basis`, le même objet. Un id déjà présent
 *  n'est jamais ajouté une seconde fois. */
export function drahtKatalogResPsa(basis, an = false) {
  if (an !== true || !Array.isArray(basis)) return basis;
  const da = new Set(basis.map((d) => d && d.id));
  const dazu = DRAHT_RES_PSA_1214.filter((d) => !da.has(d.id));
  return dazu.length ? Object.freeze([...basis, ...dazu]) : basis;
}

/** Les groupes D2 à appeler : `gruppen` plus « psa » APRÈS ceux d'hier quand la clé est AN. AUS : `gruppen`, le même objet. */
export function resPsaGruppen(gruppen, an = false) {
  if (an !== true || !Array.isArray(gruppen) || gruppen.includes(NETZ_EREIGNIS_GRUPPE_RES_PSA)) return gruppen;
  return Object.freeze([...gruppen, NETZ_EREIGNIS_GRUPPE_RES_PSA]);
}

/** Le lien d'id `id` si la clé est AN, sinon undefined (pour les textes de l'écran des propositions). */
export function resPsaDraht(id, an = false) {
  return an === true ? DRAHT_RES_PSA_1214.find((d) => d.id === id) : undefined;
}
