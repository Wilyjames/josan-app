// ------------------------------------------------------------
//  RETEST P2 (26.08) · DÉFAUT n°342 — UN CANAL REFUSÉ RESSEMBLE À UN CANAL VIVANT.
//
//  MESURÉ EN PRODUCTION le 26.08 sur `index-DzHlXjZb.js`, profil
//  « 👑 Administrator », DEUX ONGLETS, par différentiel réversible de bord
//  client (une perturbation à la fois, restaurée dans le même tick) :
//
//    ÉTAT A — canal vivant. L'onglet écrivain passe la langue de → fr.
//      `postgres_changes` sur `app:ui` arrive à +8 966 ms du repère ;
//      l'écran de l'onglet lecteur suit à +9 239 ms : **273 ms de bout en bout**.
//
//    PERTURBATION 1 — le socket est coupé (`close(3001)`).
//      Phoenix rouvre tout seul **1 173 ms** plus tard, rejoint, et
//      « Subscribed to PostgreSQL » revient. Rien de perdu, rien à dire.
//
//    PERTURBATION 2 — le jeton porté par le `phx_join` est rendu invalide
//      (le cas « session morte » que la file nommait). Le serveur répond
//      `phx_reply {"status":"error"}` — TROIS FOIS, à +12,4 s, +32,6 s,
//      +46,6 s, la relance de Phoenix étant refusée à chaque tour. Pendant
//      ce temps :
//        · `socket.readyState` = 1 — le socket est OUVERT ;
//        · les `heartbeat` reçoivent « ok » ;
//        · `browser_console_messages` (warning ET error) : **0 message** ;
//        · l'écran : cockpit complet, intact, muet.
//      L'onglet écrivain repasse fr → de : le lecteur suit quand même, à
//      **+7 672 ms** — le filet des 15 s de `App.jsx` l.703 a fait le travail.
//
//    RESTAURATION — le jeton redevient valide, RIEN d'autre n'est touché :
//      le canal se rejoint seul **8,9 s** plus tard.
//
//  CE QUE LA MESURE ÉTABLIT, ET CE QU'ELLE REFUSE D'AFFIRMER. Deux
//  navigateurs ne cessent PAS de se synchroniser : ils tombent de 0,3 s à
//  15 s, et se rétablissent seuls. AUCUN euro, AUCUNE heure, AUCUN statut
//  n'est perdu — les invariants MONEY / TIME / MATERIAL / IDENTITY / STATUS
//  ne sont pas touchés. Le défaut n'est donc PAS « les données ne passent
//  plus ». Il est exactement celui-ci : **rien, nulle part, ne permet de
//  distinguer un canal vivant d'un canal refusé.** Le socket ouvert dit oui,
//  les heartbeats disent oui, l'écran dit oui — et le seul fait qui dit non
//  est le statut que `supabase-js` tend en paramètre de `.subscribe()`, que
//  les TROIS abonnements de l'application appelaient sans le prendre :
//  `supabase.js` l.196, `data/broadcast.js` l.46, `data/realtimeTabellen.js`
//  l.41. FAMILLE (ii), une valeur que personne ne lit — la même que le
//  n°339, sur le troisième chemin de données.
//
//  CE QUE CE MODULE N'INVENTE PAS. Il ne met RIEN à l'écran de qui que ce
//  soit. Un bandeau « hors ligne », une pastille, un message : ce serait une
//  règle d'affaires, et les règles d'affaires appartiennent à Proprietaire. Le
//  filet des 15 s n'est pas touché non plus, ni le débounce de 180 ms, ni la
//  relance de Phoenix. Ce module fait UNE chose : il LIT le statut et le
//  rend lisible — à la console pour le diagnostic, dans un registre pour les
//  bancs. Rien de plus.
//
//  Le vocabulaire n'est pas inventé non plus : `SUBSCRIBED`, `CHANNEL_ERROR`,
//  `TIMED_OUT`, `CLOSED` sont ceux de la bibliothèque. Aucun seuil, aucun
//  délai, aucune moyenne : on ne fabrique pas de règle en chemin.
//
//  La règle vit ici SANS AUCUN IMPORT, comme `sitzung-tot.js` et
//  `profil-laden.js` : une règle qu'un test ne peut pas lire sans monter un
//  client Supabase et un DOM est une règle que personne ne relit.
// ------------------------------------------------------------

/** Les quatre mots que `supabase-js` (v2) passe au rappel de `.subscribe()`.
 *  On ne les traduit pas et on n'en ajoute pas : ce sont des faits, pas des
 *  messages. Tout autre mot est traité comme inconnu, jamais comme normal. */
const REFUS = ["CHANNEL_ERROR", "TIMED_OUT"];
const VIVANT = "SUBSCRIBED";
const ZU = "CLOSED";

// Un registre par nom de canal. Il ne sert à RIEN d'autre qu'à être lu :
// par la console au moment du fait, par un banc après coup, par une sonde de
// campagne qui veut savoir si le troisième chemin de données est vivant.
const zustand = new Map();

// 03.09.2026, agents — CE QUI A DEJA ETE DIT DE CE TROU-CI. « Dit une fois »
// se jugeait sur le STATUT : or un cycle de reconnexion Phoenix ALTERNE
// (CHANNEL_ERROR → CLOSED → CHANNEL_ERROR → …), donc le statut change a chaque
// tour et la console reparlait a chaque tour — mesure : trois tours, six
// lignes, exactement le bruit que la regle l.116-121 disait eviter. On retient
// donc le FAIT dit (« abgewiesen », « geschlossen », « unbekannt:… »), pas le
// statut : chaque fait se dit UNE fois par trou, et le retour (`SUBSCRIBED`)
// rouvre le carnet. Le registre, lui, continue de tout compter.
const gesagt = new Map();
const fakt = (name, was) => {
  let s = gesagt.get(name);
  if (!s) { s = new Set(); gesagt.set(name, s); }
  if (s.has(was)) return false;
  s.add(was);
  return true;
};

/** L'état connu d'un canal, ou de tous si `name` est omis. Sans effet de bord.
 *  Forme : { status, seit, wiederholungen, grund, jemalsVerbunden }. */
export function kanalZustand(name) {
  if (name === undefined) {
    const alles = {};
    for (const [k, v] of zustand) alles[k] = { ...v };
    return alles;
  }
  const v = zustand.get(name);
  return v ? { ...v } : null;
}

/** L'application ferme ce canal ELLE-MÊME (démontage React, changement de
 *  topic, `removeChannel`). Le `CLOSED` qui suit est donc attendu et ne doit
 *  rien dire : sans ce drapeau, chaque désabonnement légitime écrirait une
 *  alerte, et la console deviendrait le bruit qui cache le vrai défaut. */
export function kanalAbsichtlichSchliessen(name) {
  const v = zustand.get(name);
  if (v) v.absichtlich = true; else zustand.set(name, { status: null, seit: null, wiederholungen: 0, grund: null, jemalsVerbunden: false, absichtlich: true });
  gesagt.delete(name); // n°52 (l-revue-b) : fermer finit l'épisode, le carnet rouvre — note en fin de fichier
}

/** Remise à zéro — pour les bancs et la sortie d'usine, jamais pour l'app. */
const verbundenHorcher = new Set();   // 23.12 · Z5 (startLesen1223.js) : prévenus quand un canal se branche ; sans abonné, rien ne change
export function aufKanalVerbunden(fn) { verbundenHorcher.add(fn); return () => verbundenHorcher.delete(fn); }
export function kanalRegisterLeeren() { zustand.clear(); gesagt.clear(); }

/** Le rapporteur par défaut : la console, et rien d'autre.
 *  `fehler` va bien à `console.error` — c'est le canal de preuve que la
 *  campagne interroge (`browser_console_messages` niveau error). Un canal
 *  refusé qui n'y apparaît pas est un canal que personne ne verra jamais. */
function konsolenMelder(stufe, text, detail) {
  try {
    const zeile = `[realtime] ${text}`;
    if (stufe === "fehler") console.error(zeile, detail || "");
    else if (stufe === "warnung") console.warn(zeile, detail || "");
    else console.log(zeile, detail || "");
  } catch { /* pas de console : le registre reste, c'est l'essentiel */ }
}

/**
 * Rend le rappel à passer à `.subscribe()`. Le rappel LIT le statut, le
 * classe, l'inscrit au registre et le dit une fois.
 *
 * DIT UNE FOIS, PAS À CHAQUE RELANCE. Mesuré : Phoenix rejoue le `phx_join`
 * toutes les dix à vingt secondes, indéfiniment, et le serveur le refuse
 * autant de fois. Une ligne par tour noierait la console — le même défaut que
 * les 232 déconnexions du n°339, dans l'autre sens. Le registre compte les
 * répétitions (`wiederholungen`) pour qui veut les lire ; la console, elle, ne
 * dit chaque FAIT qu'une fois par trou.
 *
 * 03.09.2026, agents — la phrase disait « la console ne reparle que lorsque le
 * statut CHANGE », et un cycle de reconnexion change de statut à chaque tour :
 * trois tours mesurés, six lignes. Ce n'est donc plus le statut qui décide de
 * parler, c'est le fait (`gesagt`, plus haut) ; le retour rouvre le carnet.
 *
 * @param name   le topic, tel que l'application le nomme
 * @param melder rapporteur (stufe, text, detail) — injectable pour les bancs
 */
export function kanalStatusLeser(name, melder) {
  const sagen = typeof melder === "function" ? melder : konsolenMelder;
  return function kanalStatus(status, fehler) {
    const st = String(status || "UNBEKANNT");
    const vorher = zustand.get(name) || { status: null, seit: null, wiederholungen: 0, grund: null, jemalsVerbunden: false, absichtlich: false };
    const grund = fehler ? String((fehler && fehler.message) || fehler) : null;

    // Même statut qu'avant : on compte, on ne reparle pas.
    if (vorher.status === st) {
      vorher.wiederholungen += 1;
      if (grund) vorher.grund = grund;
      zustand.set(name, vorher);
      return vorher;
    }

    const neu = {
      status: st,
      seit: new Date().toISOString(),
      wiederholungen: 0,
      grund,
      jemalsVerbunden: vorher.jemalsVerbunden || st === VIVANT,
      // 03.09.2026, agents — LE DEMONTAGE N'EXCUSE QUE LE `CLOSED` QUI SUIT.
      // Le drapeau se reportait sur n'importe quel statut : un demontage React
      // suivi d'un REFUS laissait le drapeau arme, et la fermeture d'apres —
      // que personne n'avait demandee — passait muette. Ce qu'on a demande,
      // c'est une fermeture ; tout autre fait annule l'attente.
      absichtlich: vorher.absichtlich && st === ZU,
    };
    zustand.set(name, neu);

    if (st === VIVANT) {
      for (const fn of verbundenHorcher) { try { fn(name); } catch { /* un abonné n'interrompt jamais le canal */ } }
      // Un premier abonnement n'est pas un événement : il n'est arrivé rien.
      // Un RETOUR après un refus en est un — c'est la fin d'un trou, et le
      // trou, lui, a été dit.
      if (vorher.status && vorher.status !== VIVANT) sagen("info", `${name} : wieder verbunden`, null);
      gesagt.delete(name);        // le trou est refermé : le carnet rouvre
      return neu;
    }

    if (REFUS.includes(st)) {
      if (fakt(name, "abgewiesen"))
        sagen("fehler", `${name} : Kanal abgewiesen (${st}) — Echtzeit tot, Daten laufen nur noch über das 15-s-Netz`, grund);
      return neu;
    }

    if (st === ZU) {
      // Fermeture demandée par l'application : attendue, donc muette.
      if (neu.absichtlich) { neu.absichtlich = false; return neu; }
      if (fakt(name, "geschlossen"))
        sagen("warnung", `${name} : Kanal geschlossen — Wiederverbindung läuft`, grund);
      return neu;
    }

    if (fakt(name, "unbekannt:" + st))
      sagen("warnung", `${name} : unbekannter Kanalstatus (${st})`, grund);
    return neu;
  };
}

// kanalAbsichtlichSchliessen — note du n°52 (l-revue-b, repliée en fin de fichier, règle de forme s-lib37) :
// ----------------------------------------------------------
//  l-revue-b (11.11.2026) · n°52 — LE CARNET RESTAIT FERMÉ POUR LE CANAL
//  D'APRÈS, ET C'ÉTAIT LE DÉFAUT n°342 QUI REVENAIT PAR LA PORTE DE CÔTÉ.
//
//  `gesagt` ne se rouvrait qu'au RETOUR (`SUBSCRIBED`). Or les trois
//  chemins temps réel de la maison ferment eux-mêmes leur canal et se
//  rabonnent SOUS LE MÊME NOM — `app_state_rt` (supabase.js l.531/538), le
//  topic d'une table (broadcast.js l.50/74), `PRAESENZ_KANAL`
//  (dispoteam/hooks.js l.102/121) : un démontage React, un changement de
//  topic, et c'est le même nom qui revient. Un canal refusé AVANT la
//  fermeture laissait donc « abgewiesen » au carnet, et le refus du canal
//  SUIVANT — un autre canal, un autre abonnement, un autre trou — ne
//  disait plus rien. La console, qui est le seul endroit où un canal refusé
//  se voit (`browser_console_messages`, niveau error, et l'en-tête de ce
//  fichier : « un canal refusé qui n'y apparaît pas est un canal que
//  personne ne verra jamais »), restait muette.
//
//  Fermer, c'est finir l'épisode : le carnet rouvre. Ça ne rend PAS la
//  boucle bavarde — rien n'appelle cette fonction pendant qu'un canal
//  refusé se relance (Phoenix rejoue toutes les 10 à 20 s, sans nous). Ce
//  qui parlerait à chaque tour, ce serait une boucle montage/démontage —
//  et celle-là, une ligne par montage, on veut la voir.
//
//  Le REGISTRE n'est pas touché : il continue de tout compter, et
//  `jemalsVerbunden` garde sa mémoire. Seul le carnet des faits DITS
//  rouvre.
// ----------------------------------------------------------
