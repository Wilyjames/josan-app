// ------------------------------------------------------------
//  Test final 11.08 · DÉFAUT n°57 — LE RÉSEAU NE DOIT PAS SE FAIRE PASSER
//  POUR UN COMPTE.
//
//  `if (error || !data) setProfile(null)` confondait DEUX faits opposés :
//    · la requête a RÉUSSI et ne renvoie aucune ligne → le compte n'a
//      effectivement pas de rôle. « Adresse-toi à la Disposition » est juste ;
//    · la requête a ÉCHOUÉ (réseau coupé, base injoignable, délai dépassé) →
//      on ne sait RIEN du compte. Le rôle est peut-être parfaitement en place.
//
//  Mesuré en production le 11.08 : réseau coupé, l'app affirmait
//  « Konto noch nicht freigeschaltet — wende dich an die Disposition ». Le
//  Mitarbeiter appelle la Disposition, qui ne trouve rien : il n'y a rien à
//  trouver. Même famille que le n°55 — le message est affirmatif, et il est faux.
//
//  La règle vit ICI, sans aucun import : un test doit pouvoir la lire sans
//  monter le client Supabase ni un DOM. Une règle qu'un test ne peut pas lire
//  est une règle que personne ne relit.
// ------------------------------------------------------------

// ------------------------------------------------------------
//  14.10.2026 · n°487 — LE COMPTE REMIS À L'APP NE PORTAIT PAS SON PROPRE
//  IDENTIFIANT.
//
//  MESURÉ. `AuthGate` lit le profil par
//  `.select("role,drole,mitarbeiter_id,email,aktiv").eq("id", session.user.id)` :
//  `id` n'est PAS demandé. L'objet rendu partait tel quel dans
//  `<App account={profile}>`, donc `account.id` valait `undefined` partout —
//  et `App.jsx` l.4474 en tire `kontoId:(props.account&&props.account.id)||null`,
//  donc `null`, TOUJOURS. Or `passtZuWho` exige l'inverse pour la cinquième
//  forme (Q21, 03.09) : `if (istKontoZiel(n.an)) return !!who.kontoId && …`.
//  Les avis `konto:<uuid>` — « Dein Recht wurde geändert », « Dein Zugang
//  wurde deaktiviert/gelöscht » — n'atteignaient personne. C'est le défaut
//  que le Wortlaut 477 (08.10) annonce avoir fermé : il avait câblé le NOM.
//
//  L'AUTORITÉ EST LA SESSION, PAS LA LIGNE. On ne demande pas une colonne de
//  plus : `profiles.id` est déclaré `references auth.users (id)`
//  (APPLY-ALL-v2.sql §4) et la ligne a été CHOISIE par
//  `.eq("id", session.user.id)` — les deux sont le même uuid par
//  construction. Prendre celui de la session ne dépend d'aucun droit de
//  lecture de colonne, et vaut AUSSI pour les deux autres portes du compte,
//  qui ne passent par aucun select : l'appareil qui se souvient (S57) et le
//  harnais de développement.
//
//  UNE SEULE PORTE POUR CETTE VALEUR. Tout ce qui devient un `account` passe
//  par `kontoAusProfil` — sinon la quatrième porte qu'on ouvrira demain
//  repartira sans identifiant, et la cloche se taira de nouveau sans un mot.
//
//  ⚠ DEUX `kontoId` DANS L'APP, DEUX IDENTITÉS, UN SEUL NOM — et aucune des
//  deux ne remplace l'autre :
//   · LA CLOCHE (`App.jsx#glockeWer` → `passtZuWho`) : `profiles.id`, l'uuid
//     du compte. C'est lui que vise `konto:<id>` (Q21) et lui seul ; le
//     routage serveur le confirme — `glocke_empfaenger` fait
//     `p.id::text = substr(p_an, 7)` (migration w532_glocke_tabellen).
//     C'est CETTE identité que `kontoAusProfil` pose.
//   · LES ÉCRANS TODO (`<AufgabeSchirm>`, `<TodoEcke>`) : le COURRIEL en
//     minuscules (`emLow(account.email)`). Il fait foi LÀ-BAS, parce que
//     c'est la valeur déjà écrite dans `todo.besitzerId` (`aufgabe.js#
//     aufgabenFiltern`) et dans l'`akteur` de chaque Bericht. Lui substituer
//     l'uuid orphelinerait toutes les tâches et tous les rapports signés.
//  Le nom commun est la faute ; la renommer touche AufgabeSchirm,
//  AufgabePanel, TodoEcke, BerichtBox et leurs bancs — c'est un lot à soi.
//  Elle est écrite ici, chez l'autorité de l'identité de compte, et NON dans
//  `App.jsx` : y ajouter des lignes décale ~2 000 ancres `datei:zeile` du
//  registre LAUF-4, et une marque ne doit pas coûter plus que ce qu'elle dit.
// ------------------------------------------------------------

/** Le profil lu, devenu le COMPTE que l'app reçoit : il porte son identifiant.
 *  Sans compte connu on n'estampille rien — jamais un « à peu près » : une
 *  adresse inventée vaudrait pire qu'une adresse absente.
 *  @returns {object|null} le profil tel quel s'il n'y a rien à poser */
export function kontoAusProfil(benutzerId, profil) {
  const uid = String(benutzerId == null ? "" : benutzerId).trim();
  if (!profil || typeof profil !== "object" || !uid) return profil;
  return { ...profil, id: uid };
}

/** Trois faits, trois issues — ÉCHEC n'est jamais ABSENCE.
 *  @returns {{zustand:"fehler"|"kein_profil"|"ok", profil:object|null}} */
export function profilLadeErgebnis({ error = null, data = null } = {}) {
  if (error) return { zustand: "fehler", profil: null };
  if (!data) return { zustand: "kein_profil", profil: null };
  return { zustand: "ok", profil: data };
}

// ------------------------------------------------------------
//  TEST 8 · DÉFAUT n°165 — L'ACCUSATION ÉTAIT LA BRANCHE PAR DÉFAUT.
//
//  Le n°57 avait créé les trois faits ci-dessus. L'écran n'en gardait que le
//  profil : « fehler » et « kein_profil » y arrivaient tous les deux sous la
//  forme d'un profil nul, et l'écran redevinait lequel des deux à partir d'un
//  second état — l'erreur de lecture — tenu à part. Deux états à garder
//  d'accord, c'est un état de trop.
//
//  Mesuré en production le 15.08, réseau coupé, session master valide :
//  le jeton se rafraîchit, l'événement d'authentification oublie l'erreur de
//  lecture, et pendant que la nouvelle requête part, l'écran tombe sur sa
//  DERNIÈRE branche — « Konto noch nicht freigeschaltet. Bitte wende dich an
//  die Disposition. » Le compte était intact ; c'est le câble qui manquait.
//
//  La règle : accuser exige un fait ÉTABLI. « Je ne sais pas encore » et
//  « je n'ai pas pu demander » ne sont pas « tu n'as pas le droit ».
// ------------------------------------------------------------

/** Ce que devient l'état quand une session ARRIVE — connexion, mais AUSSI
 *  rafraîchissement automatique du jeton, toutes les heures, en pleine
 *  session. Deux exigences opposées, et les deux comptent :
 *    · on ne traverse JAMAIS un tel événement en gardant un fait négatif
 *      (« pas de rôle », « pas de réseau ») : il date d'avant, on redemande ;
 *    · on ne démonte PAS l'application pour un profil déjà établi — sinon
 *      l'écran clignote et la saisie en cours part avec lui.
 *  @returns {"laedt"|"ok"} */
export function zustandBeiNeuerSitzung(zustand) {
  return zustand === "ok" ? "ok" : "laedt";
}

// ------------------------------------------------------------
//  TEST/RETEST P0 · DÉFAUT n°338 — LE DÉPART SUBI SE TAISAIT.
//
//  Le jeton d'accès vit UNE HEURE (mesuré en production le 22.08 :
//  iat → exp = 3600 s). Quand son renouvellement échoue, la session
//  tombe TOUTE SEULE, sans le moindre geste. L'écran repassait alors
//  par son accueil — « Willkommen zurück. » — mot pour mot celui d'une
//  première visite : la personne, en pleine saisie, se retrouvait devant
//  un formulaire de connexion et devait deviner pourquoi.
//
//  L'événement portait le fait (`SIGNED_OUT`) et personne ne le lisait :
//  famille (ii). Mais l'annonce ne peut pas être inconditionnelle, et
//  c'est TOUT le contenu de cette règle :
//    · un départ VOULU (bouton « Abmelden », sortie du mode recovery) se
//      passe d'explication — la personne vient de le demander ;
//    · un visiteur qui arrive pour la PREMIÈRE fois ne s'est jamais
//      connecté : lui annoncer une session expirée serait un mensonge,
//      et le symétrique exact du défaut qu'on répare.
//
//  Elle vit ici, sans import, pour la même raison que ses deux voisines :
//  une règle qu'un test ne peut pas lire est une règle que personne ne
//  relit.
// ------------------------------------------------------------

/** Ce que l'écran DIT quand une session se termine.
 *  @returns {"nichts"|"abgelaufen"} */
export function abmeldungAnzeige({ gewollt = false, sitzungWarDa = false, anderswoGewollt = false } = {}) {
  if (!sitzungWarDa) return "nichts";   // jamais connecté ici : rien à raconter
  if (gewollt) return "nichts";         // départ demandé : la personne le sait déjà
  if (anderswoGewollt) return "nichts"; // l-revue-c 11.11 (P100-08) : « Abmelden » dans un AUTRE onglet — départ voulu, pas une expiration
  return "abgelaufen";
}

/** P100-08 · le départ voulu d'un autre onglet : `wert` = l'horodatage partagé que l'onglet qui a cliqué
 *  « Abmelden » a posé (ms ou ISO ; la clé et l'écriture sont l'affaire d'AuthGate). Récent (< `fenster` ms,
 *  et pas dans le futur au-delà d'une seconde) → `true`. Illisible ou absent → `false` (la règle n°338 tient). */
export function abmeldungAnderswoGewollt(wert, jetzt = Date.now(), fenster = 10000) {
  if (wert == null || wert === "") return false;
  const t = /^\d+$/.test(String(wert)) ? Number(wert) : Date.parse(String(wert));
  if (!Number.isFinite(t)) return false;
  const alter = jetzt - t;
  return alter >= -1000 && alter < fenster;
}

// ------------------------------------------------------------
//  04.09.2026 · S26 — LA PORTE S'OUVRE, L'APPARTEMENT EST VIDE.
//
//  Mesuré à l'écran (scénario S26, compte `p-rolle-mitarbeiter`, témoin
//  `w3a8s42`) : Supabase accepte le mot de passe, `profiles` rend bien
//  `role:"mitarbeiter"`, l'application démarre — et reste sur « Lädt … »
//  POUR TOUJOURS. Deux couloirs de profil, 60 s d'attente chacun, jamais
//  un onglet de travail.
//
//  La cause n'est ni le réseau ni le droit : c'est un `mitarbeiter_id`
//  ORPHELIN. Le reset du 04.09 au soir a emporté le témoin que ce compte
//  désignait ; aucune fiche ne lui répond plus. Le routage de `App.jsx`
//  cherchait la fiche, ne la trouvait pas, et NE FAISAIT RIEN — pas de
//  session, pas d'écran, pas un mot. Le silence prenait la forme du
//  chargement, c'est-à-dire d'un mensonge : rien ne chargeait.
//
//  Même famille que les n°57 et n°165, un étage plus bas. Eux ont appris
//  à la porte à ne pas confondre « je ne sais pas » et « tu n'as pas le
//  droit ». Celui-ci lui apprend à ne pas confondre « j'attends les
//  données » et « les données sont là, et ta fiche n'y est pas ».
//
//  La règle vit ici, sans import, pour la raison de ses voisines : un
//  test doit pouvoir la lire sans DOM ni Supabase.
// ------------------------------------------------------------

const kleinTrim = (x) => String(x == null ? "" : x).trim().toLowerCase();

/** Où part un compte qui n'est PAS la Disposition, une fois la porte passée.
 *  Quatre issues nommées — jamais un cinquième silence.
 *    · "warten"          : les données ne sont pas encore là (seul cas où
 *                          « Lädt … » dit la vérité) ;
 *    · "ma"              : la fiche existe, on ouvre sa vue sous `name` ;
 *    · "keine_akte"      : les données SONT là et aucune fiche ne répond à
 *                          ce compte (id orphelin, e-mail inconnu) ;
 *    · "rolle_unbekannt" : `profiles.role` ne nomme aucun métier connu.
 *  @returns {{ziel:"warten"|"ma"|"keine_akte"|"rolle_unbekannt", name:string|null}} */
export function maStartZiel({ role = "", mitarbeiterId = null, email = "", mitarbeiter = null } = {}) {
  if (kleinTrim(role) !== "mitarbeiter") return { ziel: "rolle_unbekannt", name: null };
  // `null` = pas encore chargé. Une liste VIDE, elle, est une réponse.
  if (!Array.isArray(mitarbeiter)) return { ziel: "warten", name: null };
  const akte = eigeneAkte({ mitarbeiterId, email, mitarbeiter });
  if (akte) return { ziel: "ma", name: akte.name };
  return { ziel: "keine_akte", name: null };
}

// ------------------------------------------------------------
//  13.10.2026 · LA DOUBLE CASQUETTE — UN COMPTE DISPOSITION QUI EST AUSSI UN
//  SALARIÉ.
//
//  LE FAIT, rapporté par le propriétaire le 13.10 (Dimitri, Nya, Arthur) : une personne
//  qui travaille à la Disposition ET sur les chantiers n'a qu'UN compte (Auth
//  refuse deux comptes sur un même e-mail, admin-accounts l.287), et ce compte
//  n'avait qu'UN monde. `role=disposition` : la coquille dispo, où sa propre
//  fiche ne se regarde qu'en vue EMPRUNTÉE (`viewAs`, lecture seule — « n'écrit
//  rien ») : ni Schicht à confirmer, ni premier login, ni Verfügbarkeit.
//  `role=mitarbeiter` : sa vue salarié, et son profil dispo ignoré. Aucun des
//  deux ne se corrigeait sans un second compte que le serveur refuse.
//
//  LA RÈGLE, lisible sans DOM : un compte Disposition RELIÉ à une fiche —
//  par `mitarbeiter_id`, sinon par e-mail, la correspondance de `maStartZiel`
//  et de l'écran Konten (`accOf`), UNE copie (`eigeneAkte`) — reçoit une
//  entrée de plus sur l'écran « Profil wählen » et sous « Profil wechseln » :
//  SA vue salarié, en écriture, comme s'il s'était connecté en Mitarbeiter.
//  Rien ne change côté serveur : les droits restent ceux du compte, et ceux
//  d'un profil Disposition couvrent ce que la vue salarié écrit (le refus
//  `mitarbeiter.write` du chemin des fiches est absorbé depuis le 13.10,
//  lohnsaetze.js `fichenZuerst`).
//
//  CE QUI N'EST PAS OUVERT : le compte `mitarbeiter` qui porterait des
//  `droles`. Ses droits serveur (RLS) sont ceux d'un salarié ; une coquille
//  dispo dont chaque écriture serait refusée serait un mensonge de plus.
//
//  ET UN REPLI DE MOINS : un compte Disposition sans profil reconnu
//  (`[KEIN_PROFIL]`, 0 vue) mais relié à une fiche n'atterrit plus dans la
//  coquille vide — il entre dans sa vue salarié. Il y a au moins un monde
//  qui est le sien.
// ------------------------------------------------------------
/** La clé de l'entrée « ma vue salarié » sur l'écran de choix et dans le
 *  choix mémorisé de l'onglet. PAS un profil de la matrice (`istProfil`
 *  reste faux, `ansichtenVon` rend []) : un monde, pas un métier. */
export const EIGENE_AKTE = "eigene_akte";

/** La fiche rattachée à un compte — par `mitarbeiter_id`, sinon par e-mail
 *  (casse et espaces indifférentes). `null` tant que les fiches ne sont pas
 *  chargées, ou qu'aucune ne répond. Aucune identité n'est inventée : une
 *  fiche sans nom n'est pas une fiche.
 *  @returns {{id:string, name:string}|null} */
export function eigeneAkte({ mitarbeiterId = null, email = "", mitarbeiter = null } = {}) {
  if (!Array.isArray(mitarbeiter)) return null;
  const id = String(mitarbeiterId == null ? "" : mitarbeiterId).trim();
  const em = kleinTrim(email);
  const treffer =
    (id && mitarbeiter.find((x) => x && String(x.id == null ? "" : x.id).trim() === id)) ||
    (em && mitarbeiter.find((x) => x && kleinTrim(x.email) === em)) ||
    null;
  const name = treffer && String(treffer.name || "").trim();
  return name ? { id: String(treffer.id), name } : null;
}

/** Où ENTRE un compte Disposition, à partir des seuls faits établis.
 *  `droleList` = `droleListe(account)` (jamais vide : `[keinProfil]` sans
 *  profil connu) ; `akte` = `eigeneAkte(...)` ; `gemerkt` = le choix mémorisé
 *  de l'onglet ; `kontoDrole` = `account.drole`.
 *
 *  Pour un compte SANS fiche, c'est mot pour mot l'ancienne règle du routeur
 *  (03.09.2026, « les deux replis master s'en vont ») :
 *    · choix mémorisé valable → ce profil ;
 *    · plusieurs profils → l'écran de choix ;
 *    · sinon `account.drole` s'il est dans la liste, sinon le premier, sinon
 *      `keinProfil` (0 vue).
 *  Avec une fiche, elle compte comme un monde de plus.
 *  @returns {{ziel:"wahl"}|{ziel:"dispo",drole:string}|{ziel:"ma",name:string}} */
export function profilEinstieg({ droleList = [], akte = null, gemerkt = null, kontoDrole = null, keinProfil = "kein_profil" } = {}) {
  const liste = (Array.isArray(droleList) ? droleList : []).filter((d) => d && d !== keinProfil);
  if (gemerkt === EIGENE_AKTE && akte) return { ziel: "ma", name: akte.name };
  if (gemerkt && liste.includes(gemerkt)) return { ziel: "dispo", drole: gemerkt };
  if (liste.length + (akte ? 1 : 0) > 1) return { ziel: "wahl" };
  if (akte && !liste.length) return { ziel: "ma", name: akte.name };
  const start = liste.includes(kontoDrole) ? kontoDrole : (liste[0] || keinProfil);
  return { ziel: "dispo", drole: start };
}

// ------------------------------------------------------------
//  14.10.2026 · URGENCE (le propriétaire, Wortlaut 550) — DEUX PORTES, DEUX MONDES.
//
//  « les comptes Mitarbeiter doivent être bien séparés des comptes
//  Disposition, même à l'Anmeldung… il faut choisir obligatoirement
//  Mitarbeiter pour se connecter au compte Mitarbeiter, il faut choisir
//  Disposition pour se connecter sur le compte Disposition. Now tout est
//  mélangé et ça peut créer des conflits. »
//
//  LE FAIT. L'onglet Mitarbeiter / Disposition de la porte était cosmétique
//  (AuthGate : « aucun blocage selon l'onglet choisi ») : on entrait dans le
//  monde du COMPTE, quel que fût l'onglet. Et depuis le 13.10 (la double
//  casquette, plus haut), un compte Disposition relié à une fiche voyait ses
//  DEUX mondes sur un même écran de choix, avec « Profil wechseln » de l'un
//  à l'autre au milieu d'une session.
//
//  LA RÈGLE, et rien de plus :
//   ① l'onglet ALLUMÉ est le choix, et l'or le montre : « Mitarbeiter »
//      d'avance (« n'enlève pas ma bannière jaune »), « Disposition » dès
//      qu'on le choisit. Un compte Disposition choisit donc « Disposition »
//      de la main ;
//   ② l'onglet LIE la session à un monde. « Disposition » n'ouvre que la
//      coquille dispo : un compte qui n'est pas Disposition y est refusé.
//      « Mitarbeiter » n'ouvre que la vue salarié : celle du compte
//      Mitarbeiter, ou, pour un compte Disposition, SA fiche (la double
//      casquette) — refusé s'il n'en a pas ;
//   ③ aucun passage d'un monde à l'autre dans une session : la fiche n'est
//      plus une tuile de « Profil wählen », et « Profil wechseln » ne change
//      plus que de profil Disposition. Changer de monde, c'est « Abmelden »
//      puis l'autre onglet.
//  L'onglet ne donne AUCUN droit : les droits restent ceux du compte (RLS).
//  Il restreint. La vue EMPRUNTÉE de l'Administrator (`viewAsMa`) ne change
//  pas : elle n'écrit rien et reste dans la Disposition.
// ------------------------------------------------------------
export const WELT_MA = "mitarbeiter";
export const WELT_DISPO = "disposition";

/** Le choix d'onglet, s'il en est un valable — sinon `null`. */
export function weltGueltig(w) {
  return w === WELT_MA || w === WELT_DISPO ? w : null;
}

/** Le monde d'une session. Une session ouverte AVANT cette règle n'a pas de
 *  choix rangé : elle reçoit le monde de son rôle, jamais l'autre.
 *  @returns {"mitarbeiter"|"disposition"} */
export function sitzungsWelt({ welt = null, role = "" } = {}) {
  return weltGueltig(welt) || (kleinTrim(role) === "disposition" ? WELT_DISPO : WELT_MA);
}

/** ② au niveau du COMPTE — tranché par la porte dès que le profil est lu,
 *  AVANT que l'application ne soit montée.
 *  @returns {{ok:true}|{ok:false, grund:"kein_dispo"}} */
export function weltZugang({ welt = null, role = "" } = {}) {
  const w = sitzungsWelt({ welt, role });
  if (w === WELT_DISPO && kleinTrim(role) !== "disposition") return { ok: false, grund: "kein_dispo" };
  return { ok: true };
}

/** ② au niveau de la FICHE — un compte Disposition entré par « Mitarbeiter ».
 *  Même correspondance que partout (`eigeneAkte`). `warten` tant que les
 *  fiches ne sont pas là : sans elles, on ne sait pas.
 *  @returns {{ziel:"warten"}|{ziel:"ma",name:string}|{ziel:"verweigert",grund:"keine_akte"}} */
export function maWeltEinstieg({ mitarbeiterId = null, email = "", mitarbeiter = null } = {}) {
  if (!Array.isArray(mitarbeiter)) return { ziel: "warten" };
  const akte = eigeneAkte({ mitarbeiterId, email, mitarbeiter });
  return akte ? { ziel: "ma", name: akte.name } : { ziel: "verweigert", grund: "keine_akte" };
}

/** Le choix d'onglet à ranger dans l'appareil, lié à l'adresse saisie.
 *  @returns {{email:string, welt:string}|null} */
export function merkbareWelt(email, welt) {
  const em = kleinTrim(email);
  const w = weltGueltig(welt);
  return em && w ? { email: em, welt: w } : null;
}

/** Le choix rangé, RELU pour la session de CE compte — et d'aucun autre.
 *  @returns {"mitarbeiter"|"disposition"|null} */
export function gemerkteWelt(roh, email) {
  const em = kleinTrim(email);
  if (!em || !roh || typeof roh !== "object") return null;
  if (kleinTrim(roh.email) !== em) return null;
  return weltGueltig(roh.welt);
}

/** Ce que l'écran doit montrer, à partir du SEUL fait établi.
 *  @returns {"login"|"laedt"|"netz"|"kein_zugang"|"app"} */
export function authAnzeige({ session = null, zustand = "laedt", profil = null } = {}) {
  if (!session) return "login";
  if (zustand === "fehler") return "netz";
  if (zustand === "kein_profil") return "kein_zugang";
  // Le serveur a répondu ET dit ce compte inactif : c'est un fait, lui aussi.
  if (zustand === "ok" && profil && profil.aktiv === false) return "kein_zugang";
  if (zustand === "ok" && profil) return "app";
  // Tout le reste — « laedt », un état inconnu, un profil manquant sans
  // réponse du serveur — se dit « je demande », jamais « tu n'as pas le droit ».
  return "laedt";
}

// ------------------------------------------------------------
//  05.09.2026 · S57 — LE TUNNEL QUI N'AVAIT PAS DE SORTIE.
//
//  Mesuré à l'écran (scénario S57, `page.setOfflineMode(true)` puis rechargement,
//  session locale valide) : aucun formulaire de connexion — jusque-là la promesse
//  tient — mais l'écran reste sur « Profil wird geladen … » POUR TOUJOURS. Rien
//  ne charge : la lecture de `profiles` ne rend NI réponse NI rejet quand le
//  câble est coupé (le client attend le renouvellement du jeton, qui attend le
//  réseau, qui n'existe plus). Ni `.then` ni `.catch` ne sont appelés : les
//  n°57/165/339 ont appris à cet écran à dire la vérité sur CE QU'IL A REÇU, et
//  ici il ne reçoit rien. Un silence sans fin est le seul état qu'aucune de ces
//  règles ne couvrait.
//
//  Le scénario, lui, exige l'inverse : « l'app démarre hors ligne, avec la
//  session locale — pas d'écran de login, pas d'écran blanc ». Sous terre, à
//  05:40, l'homme n'a ni réseau ni Disposition à appeler.
//
//  DEUX RÈGLES, ET RIEN DE PLUS :
//   ① un DÉLAI au bout duquel le silence cesse d'être « j'attends » — court
//      quand l'appareil se sait hors ligne, long sinon (un serveur lent en
//      ligne mérite qu'on patiente) ;
//   ② ce qu'on fait à l'échéance : si l'APPAREIL se souvient du profil de CE
//      compte, on entre avec lui ; sinon l'écran réseau, qui a un bouton et
//      une porte de sortie. Jamais le sablier.
//
//  CE QUE LA MÉMOIRE NE FAIT PAS. Elle n'ouvre aucune session : le jeton reste
//  celui de Supabase, et chaque lecture comme chaque écriture repasse par la
//  base et son RLS. Elle ne retient qu'un rôle DÉJÀ lu pour CE `user.id`, et
//  seulement lui — le `uid` est vérifié à la relecture, pour qu'un téléphone
//  prêté n'ouvre jamais l'app d'un autre (le bord ② de S57). Elle s'efface à
//  chaque départ, voulu ou subi.
// ------------------------------------------------------------

/** Ce qu'un appareil a le droit de garder pour un démarrage hors ligne.
 *  Jamais un jeton, jamais un mot de passe : les seules colonnes de `profiles`
 *  que l'écran lit déjà. */
const MERK_FELDER = ["role", "drole", "mitarbeiter_id", "email", "aktiv", "droles"];

/** Le paquet à ranger dans l'appareil, ou `null` s'il n'y a rien à retenir.
 *  @returns {{uid:string, profil:object}|null} */
export function merkbaresProfil(benutzerId, profil) {
  const uid = String(benutzerId == null ? "" : benutzerId).trim();
  if (!uid || !profil || typeof profil !== "object") return null;
  if (!kleinTrim(profil.role)) return null;   // sans rôle, il n'y a rien à retenir
  const p = {};
  for (const f of MERK_FELDER) if (profil[f] !== undefined) p[f] = profil[f];
  return { uid, profil: p };
}

/** Le profil rangé, RELU pour ce compte-ci — et pour aucun autre.
 *  @returns {object|null} */
export function gemerktesProfil(roh, benutzerId) {
  const uid = String(benutzerId == null ? "" : benutzerId).trim();
  if (!uid || !roh || typeof roh !== "object") return null;
  // Le bord ② de S57 : le téléphone du collègue porte un AUTRE compte. Ce qui
  // dort dans cet appareil ne s'ouvre que sous le `user.id` qui l'a écrit.
  if (String(roh.uid == null ? "" : roh.uid).trim() !== uid) return null;
  const p = roh.profil;
  if (!p || typeof p !== "object" || !kleinTrim(p.role)) return null;
  //  n°487 — l'identifiant du compte EST déjà dans l'appareil (`roh.uid`, posé
  //  par `merkbaresProfil`) ; il n'était simplement jamais rendu au profil.
  //  On le repose À LA RELECTURE, et non au rangement : les appareils qui ont
  //  mémorisé leur profil AVANT ce correctif repartent réparés, sans migration.
  return kontoAusProfil(uid, p);
}

/** ① Combien de temps « j'attends » reste vrai.
 *  @returns {number} millisecondes */
export function profilWartefrist({ online = true, langMs = 8000, kurzMs = 1500 } = {}) {
  // `online === false` est le SEUL fait : `undefined` (navigateur sans
  // l'information) patiente comme en ligne, jamais l'inverse.
  return online === false ? kurzMs : langMs;
}

/** ② Ce que l'écran fait quand le délai est passé sans une seule réponse.
 *  @returns {"offline_weiter"|"netz"} */
export function profilNotausgang({ gemerkt = null } = {}) {
  return gemerkt && kleinTrim(gemerkt.role) ? "offline_weiter" : "netz";
}
