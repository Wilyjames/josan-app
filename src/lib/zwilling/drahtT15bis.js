// ============================================================
//  ZWILLING · M10 LOT T15-bis (04.12.2026, décision M10 59) — LES SIGNAUX DU PLAN LUS AU SERVEUR.
//
//  Le lot T15 a laissé au navigateur les liens dont la règle lit le plan ou le Stamm (T15_NICHT_PORTIERT de
//  drahtT15.js). La décision 59 demande une voie SERVEUR, sous UNE clé neuve AUS, au MÊME résultat que le navigateur.
//
//  CE QUE CE FICHIER LIVRE (fichier NEUF ; aucun fichier existant ne l'importe à la livraison) :
//   · UN lien neuf, S104, derrière la clé serveur `netz:signale_server_plan_1204` : la Schicht au statut « Problem »
//     de la semaine du jour (fait D2 `plan:schicht_problem`, objet = son sid ; migration 20261204202100, groupe
//     « plan » EXISTANT, déjà appelé par la fonction edge) démarre l'Ablauf « problem_baustelle ». C'est le JUMEAU
//     SERVEUR du lien S22 (comme S103 l'est de S54) ; son juge reproduit problemSchichten (lib/woche.js) À L'IDENTIQUE
//     (banc d'égalité serveur = navigateur, src/__tests__/m10-t15bis/). Clé AUS : le lien n'existe pas.
//   · M40-T15C (04.12) : S105, jumeau serveur de S57 (« Fahrzeug benötigt ») — fait `plan:fahrzeug_bedarf`, objet
//     `<maId>.<AAAAMMJJ du lundi>` (migration 20261204202110, même groupe « plan », même clé) → Ablauf « fahrzeug_nehmen ».
//   · M40-T15C (04.12) : S106, jumeau serveur de S90 (« Unterkunft fehlt »), sans le Stamm : le lit sur un AUTRE chantier
//     seulement — fait `plan:unterkunft_fehlt`, objet `<maId>.<AAAAMMJJ>` (20261204202120) → Ablauf « unterkunft ».
//   · M40-T15C (04.12) : S107, jumeau serveur de S70 (« Fahrt nach Planänderung ») — fait `plan:fahrt_nach_planaenderung`,
//     objet = l'id du covoiturage (20261204202130) → Ablauf « fahrgemeinschaft_ausfall ».
//   · M40-T15C (04.12) : S108, jumeau serveur de S80 (« Material nicht bereit »), part « nicht erhalten » seulement — fait
//     `plan:material_nicht_bereit`, objet = l'id du signalement SEUL, stable quel que soit l'état ; l'état est une donnée du
//     fait (`stand`) — 20261204202140, objet corrigé par 20261206100000 (M40-P8, réponse M10 Q3) → Ablauf « material_verlust ».
//   · les accroches PURES que l'appelant compose (edge : la carte read_from ; app : `schalterAn`) :
//     `t15bisSchalter`, `drahtKatalogT15bis`, `t15bisDraht`. Tout AUS : elles rendent LE MÊME OBJET qu'hier.
//     Aucun groupe à ajouter : le groupe « plan » est déjà appelé à chaque passage.
//
//  S104 NE PEUT SONNER QU'APRÈS : ① la migration 20261204202100 ; ② les accroches d'une ligne dans la fonction edge
//  netz-vorschlaege (catalogue) et dans les écrans « Verbindungen » / propositions (textes) — à poser avec la porte
//  visuelle de ces écrans ; ③ la clé AN ; ④ le « Ja » de la Leitung. Tant que ② manque, la clé RESTE AUS.
//
//  CE FICHIER EST PUR : ni React, ni I/O, ni horloge. Aucun nom de personne. Aucune donnée de paie.
// ============================================================

/** La clé serveur du lot (read_from). Seul « an » allume. */
export const T15BIS_SCHALTER = "netz:signale_server_plan_1204";
/** Les faits du plan que le serveur rend sous la clé (groupe « plan », 20261204202100). */
export const T15BIS_FAKTEN = Object.freeze({ S22: "plan:schicht_problem", S57: "plan:fahrzeug_bedarf", S90: "plan:unterkunft_fehlt",
  S70: "plan:fahrt_nach_planaenderung", S80: "plan:material_nicht_bereit" });   // S57, S90, S70, S80 : M40-T15C (20261204202110 … 202140)

/** Les liens neufs : le jumeau serveur de chaque règle portée. « offen » tant que la Leitung n'a pas dit « Ja ». */
export const DRAHT_T15BIS_1204 = Object.freeze([
  Object.freeze({ id: "S104", von: `ereignis:${T15BIS_FAKTEN.S22}`, nach: "problem_baustelle", wirkung: "startet", zwilling: "S22",
    wenn: "Schicht der laufenden Woche steht auf Problem-Status (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)" }),
  // M40-T15C (04.12) : jumeau serveur de S57 — le besoin de véhicule OUVERT d'un Mitarbeiter (semaine du jour ou suivante), objet
  //  `<maId>.<AAAAMMJJ du lundi>` (20261204202110 ; juge = fuhrpark/planBedarf.js#fahrzeugBedarf, banc t15bis-s57-pglite)
  Object.freeze({ id: "S105", von: `ereignis:${T15BIS_FAKTEN.S57}`, nach: "fahrzeug_nehmen", wirkung: "startet", zwilling: "S57",
    wenn: "Für einen Einsatz mit Auto im Plan ist kein passendes Fahrzeug zugeordnet (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)" }),
  // M40-T15C (04.12) : jumeau serveur de S90, EN REPLI SANS LE STAMM (D19) — seulement « Bett auf einer anderen Baustelle » ;
  //  « Kein Bett » mesure depuis l'adresse du domicile (Stamm) et reste au navigateur (20261204202120, banc t15bis-s90-pglite)
  Object.freeze({ id: "S106", von: `ereignis:${T15BIS_FAKTEN.S90}`, nach: "unterkunft", wirkung: "startet", zwilling: "S90",
    wenn: "Für die geplante Schicht ist das Bett auf einer anderen Baustelle (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)" }),
  // M40-T15C (04.12) : jumeau serveur de S70 — le covoiturage du jour devenu faux après un changement de plan, objet = l'id du
  //  covoiturage (20261204202130 ; juge = fahrgemeinschaft/menue.js#fahrtNachPlanaenderungListe, banc t15bis-s70-pglite).
  //  Comme S70, « wenn » est montré, pas jugé : chaque cas démarre l'Ablauf.
  Object.freeze({ id: "S107", von: `ereignis:${T15BIS_FAKTEN.S70}`, nach: "fahrgemeinschaft_ausfall", wirkung: "startet", zwilling: "S70",
    wenn: "Fahrer betroffen (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)" }),
  // M40-T15C (04.12) : jumeau serveur de S80, part « nicht erhalten » — le signalement encore ouvert, objet = son id seul
  //  (20261206100000, M40-P8 06.12 : stable quand l'état change, une seule proposition) ; l'état est dans le fait (`stand` :
  //  josan, fremd, unbekannt, eigentum_ungemessen) et porte les 3 textes de entscheidungen.js (textJeStand) ; la part « Engpass »
  //  (plan × stock) reste au navigateur (20261204202140 ; juge = material/nichterhalten.js#materialNichtErhaltenQuelle, banc t15bis-s80-pglite)
  Object.freeze({ id: "S108", von: `ereignis:${T15BIS_FAKTEN.S80}`, nach: "material_verlust", wirkung: "startet", zwilling: "S80",
    wenn: "Material als nicht erhalten gemeldet und noch nicht übergeben; der Stand (Fremdfirma, Eigentümer offen oder Eigentum nicht gelesen) steht im Fakt, nicht im Objekt (vom Server gelesen) (M10 T15-bis 04.12 ; Schalter netz:signale_server_plan_1204)" }),
]);

/** true | false. `lesen` : la carte read_from (edge : un objet, seul "an" allume) OU un lecteur (app :
 *  (k) => schalterAn(k) === true). Absent, illisible, toute erreur : AUS. */
export function t15bisSchalter(lesen) {
  try {
    if (typeof lesen === "function") return lesen(T15BIS_SCHALTER) === true;
    return !!lesen && typeof lesen === "object" && !Array.isArray(lesen) && lesen[T15BIS_SCHALTER] === "an";
  } catch { return false; }
}

/** Le catalogue `basis` plus, À LA FIN, les liens T15-bis quand la clé est AN. AUS : `basis`, le même objet. Un id
 *  déjà présent n'est jamais ajouté une seconde fois. */
export function drahtKatalogT15bis(basis, an = false) {
  if (an !== true || !Array.isArray(basis)) return basis;
  const da = new Set(basis.map((d) => d && d.id));
  const dazu = DRAHT_T15BIS_1204.filter((d) => !da.has(d.id));
  return dazu.length ? Object.freeze([...basis, ...dazu]) : basis;
}

/** Le lien T15-bis d'id `id` si la clé est AN, sinon undefined (pour les textes de l'écran des propositions). */
export function t15bisDraht(id, an = false) {
  return an === true ? DRAHT_T15BIS_1204.find((d) => d.id === id) : undefined;
}
