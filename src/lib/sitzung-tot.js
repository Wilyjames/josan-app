// ------------------------------------------------------------
//  RETEST P0 (22.08) · DÉFAUT n°339 — UN 401 N'EST PAS UNE PANNE DE RÉSEAU.
//
//  MESURÉ EN PRODUCTION le 22.08 sur `index-adsIxyjg.js`, profil
//  « 👑 Administrator », par une perturbation réversible de bord client
//  (jeton de renouvellement rendu invalide, un seul levier) :
//
//    +9,4 s   `POST /auth/v1/token` → 400. Le serveur a DIT que la session
//             ne se renouvellerait plus. Personne ne l'écoute.
//    +25,2 s  premier 401 sur `/rest/v1/app_state`.
//    +70,5 s  la bibliothèque retire enfin la session (0,3 s après un
//             SECOND 400) et l'écran de connexion apparaît.
//
//  Entre les deux : 232 × 401 en 46 secondes, le cockpit complet toujours
//  affiché, et le bandeau qui AFFIRME « De nouveau en ligne · 1 Le
//  changement attend — rien n'est perdu, ils sont envoyés automatiquement ».
//  Soixante et une secondes pendant lesquelles l'application ment à voix
//  haute à quelqu'un qui travaille.
//
//  FAMILLE (ii), UNE VALEUR QUE PERSONNE NE LIT. `window.storage.get` JETTE
//  bien l'erreur (`supabase.js` l.79), et les trois seuls attrapeurs de
//  l'application la jetaient à la poubelle : `sGet` l.85 (`catch{}`, sans
//  même recevoir l'objet), `sSet` l.175 (reçu, mais interrogé sur la SEULE
//  collision), `ausstandSenden` l.250 (`catch{}`, qui réessaie sans fin).
//  Un balayage de `401|Unauthorized|PGRST301|jwt expired` sur tout `src/`
//  ne rendait AUCUN lecteur.
//
//  CE QUE CE MODULE N'INVENTE PAS. Il ne décide pas ce qu'une session morte
//  doit produire à l'écran : l'application l'a déjà tranché au n°338 —
//  `SIGNED_OUT` → écran de connexion portant « Deine Sitzung ist abgelaufen ».
//  Cette règle existait, elle était juste, et rien ne l'appelait quand le
//  fait arrivait. On lui rend son déclencheur, pas une règle de plus.
//
//  La règle vit ici SANS AUCUN IMPORT, comme ses voisines de
//  `profil-laden.js` : une règle qu'un test ne peut pas lire sans monter un
//  client Supabase et un DOM est une règle que personne ne relit.
// ------------------------------------------------------------

import { lesungGefallenMerken } from "./lesungGefallen.js";   // LENTEUR T2 (M-1bis)
/** La forme exacte rendue par le serveur, relevée le 22.08 sur la vraie
 *  production (`GET /rest/v1/app_state` avec un jeton refusé) :
 *      { code: "PGRST301", details: null, hint: null,
 *        message: "Expected 3 parts in JWT; got 1" }
 *  `postgrest-js` fait `error = JSON.parse(body)` (PostgrestBuilder.ts l.542)
 *  et `supabase.js` ne jette QUE cet objet : le statut HTTP n'y est pas.
 *  C'est donc le code, et non le 401, qui porte le fait jusqu'ici. */
const CODE_JWT = "PGRST301";

// ------------------------------------------------------------
//  ⚠ ET LE PIÈGE QUE CE MODULE A PAYÉ, LE MÊME JOUR.
//
//  Le relevé ci-dessus a été pris avec un jeton VOLONTAIREMENT malformé.
//  J'en ai DÉDUIT la règle au lieu de mesurer le cas réel — et le premier
//  correctif est parti en production INERTE : 128 × 401 de plus, écran
//  toujours menteur, `PGRST301` jamais rendu.
//
//  Ce que la VRAIE session morte renvoie (corps lu sur la réponse, 22.08) :
//      401 { code: "42501",
//            message: "permission denied for table app_state",
//            hint: "GRANT SELECT ON public.app_state TO anon;" }
//  Quand le jeton meurt, `supabase-js` ne l'envoie plus DU TOUT : il
//  retombe sur le rôle `anon`, qui n'a aucun droit sur `app_state`. Le
//  serveur ne parle donc jamais de JWT — il parle de permissions.
//
//  Or `42501` sur un compte VIVANT (une vraie règle RLS qui refuse) arrive
//  en 403, et déconnecter quelqu'un pour cela fabriquerait le défaut
//  symétrique. Le seul discriminant honnête est le STATUT :
//    401 = « je ne sais pas qui tu es »  → la session est morte ;
//    403 = « je sais qui tu es, et non » → le compte vit, on ne touche à rien.
//  D'où le statut rapatrié dans `supabase.js`, qui le jetait : sans lui, ce
//  module ne peut pas trancher, quoi qu'on écrive ici.
// ------------------------------------------------------------

/** Cette erreur dit-elle « ta session ne vaut plus rien » ?
 *  @param e       l'objet jeté par `window.storage` (corps PostgREST + statut)
 *  @param status  le statut HTTP, quand l'appelant l'a encore sous la main
 *                 (`{ data, error, status }`) et que l'erreur ne le porte pas.
 *
 *  Ce qu'elle REFUSE compte autant que ce qu'elle reconnaît : une collision
 *  de version, une absence de ligne, le refus de droits d'un compte vivant
 *  (403) et une vraie coupure réseau (`TypeError: Failed to fetch`, sans
 *  code ni statut) ne sont PAS des sessions mortes. */
export function istSitzungTot(e, status) {
  if (!e || typeof e !== "object") return false;
  if (e.kollision) return false;              // quelqu'un a écrit avant nous, rien de plus
  const st = Number(e.status != null ? e.status : status);
  if (st === 403) return false;               // ses droits, pas sa session
  if (st === 401) return true;                // le fait — celui que la mesure a fini par donner
  if (String(e.code || "") === CODE_JWT) return true;
  const m = String(e.message || "");
  return /\bJWT\b/i.test(m) || /invalid authentication credentials/i.test(m);
}

// ------------------------------------------------------------
//  DIRE LA SESSION MORTE — UNE FOIS, PAS DEUX CENT TRENTE-DEUX.
//
//  Le défaut se mesure en 232 lectures cassées : sans garde, ce sont 232
//  déconnexions. Une commande d'affaires rejouée doit produire le MÊME
//  unique effet (no-reentry). Le drapeau se relève tout seul dès qu'une
//  lecture ou une écriture repasse : la session est alors vivante, et la
//  prochaine mort devra pouvoir se dire à son tour.
//
//  On ne touche pas `supabase.auth` d'ici, et c'est délibéré : `storage.js`
//  a payé le défaut n°98 pour avoir dépendu de l'ordre de chargement des
//  chunks. On demande donc au magasin installé sur `window`, à l'instant de
//  l'appel — jamais à une constante capturée.
// ------------------------------------------------------------
let gemeldet = false;
// ------------------------------------------------------------
//  K4-MA-SPINNER · NOTFALL-HOTFIX Nr. 15 (30.10.2026) — DER RIEGEL AUF LEBENSZEIT.
//  Prod-Gateway (#43 6522743158) : ab 12:15Z 2168 von 3986 Anfragen 401, ein Gerät,
//  ~75/min, ohne Ende. `gemeldet` fiel nur bei einer GELUNGENEN Lesung zurück.
//  `sitzungBeenden()` erneuert aber zuerst (refreshSession) und beendet NICHT, wenn
//  das « gelingt » oder vorübergehend scheitert (5xx, Netz, Lock, hängt) — dann blieb
//  der Riegel für immer zu : kein zweiter Versuch, keine Abmeldung, die App hämmerte
//  mit dem toten Token weiter, und AuthGate drehte « Profil wird geladen … ».
//  Jetzt : ein 401 → GENAU EIN Refresh (der Riegel dedupliziert, solange er läuft).
//  Sagt die Porte ausdrücklich `false` (nicht beendet), öffnet der Riegel nach einer
//  Schonfrist (Anfragen, die noch mit dem alten Jeton unterwegs waren) ; kommt DANACH
//  wieder ein 401, endet die Sitzung OHNE neuen Refresh (`sitzungErzwungen`) : Login-
//  Schirm mit deutschem Text, die Warteschlange bleibt (signOut lokal, n°404).
// ------------------------------------------------------------
export const SITZUNG_SCHONFRIST_MS = 5000;
let erneuertOhneWirkung = 0; let sperreBis = 0; let erzwingen = false; let meldungen = 0;   // D5 (39, ma-erreichbarkeit tour 7 m2) : COMPTEUR de signalements, grâce comprise — ne change rien à la fonction ; dit à un lecteur qu'un 401 est passé PENDANT sa lecture (verwaltung/urlaubFreigabenLesen.js)

let nurAusfall = false;   // 23.12 K11
export function sitzungTotMeldungen() { return meldungen; }   /** Rendu (sitzungTotMelden) : `true` si c'est CE signalement qui a mis fin à la session. */
export function sitzungTotMelden(jetzt = Date.now()) { meldungen += 1;
  if (gemeldet || jetzt < sperreBis) return false;
  gemeldet = true;
  lesungGefallenMerken();   // LENTEUR T2 (M-1bis) : collant. Ici et pas plus haut : le premier 401 depuis le chargement passe toujours (gemeldet/sperreBis à zéro) — et la 1re ligne de la fonction est celle de ma-erreichbarkeit
  try {
    const s = typeof window !== "undefined" && window.storage;
    if (s && typeof s.sitzungBeenden === "function") {
      erzwingen = erneuertOhneWirkung > 0; nurAusfall = false;
      const r = s.sitzungBeenden();
      if (r && typeof r.then === "function") r.then((beendet) => {
        erzwingen = false;
        if (beendet === false) { if (!nurAusfall) erneuertOhneWirkung += 1; nurAusfall = false; sperreBis = Date.now() + SITZUNG_SCHONFRIST_MS; gemeldet = false; }
        else if (beendet === true) erneuertOhneWirkung = 0;   // abgemeldet : der Riegel bleibt zu bis zur nächsten gelungenen Lesung (wie bisher)
      }, () => { erzwingen = false; erneuertOhneWirkung += 1; sperreBis = Date.now() + SITZUNG_SCHONFRIST_MS; gemeldet = false; });
    }
  } catch { /* un signalement ne doit jamais casser la lecture qui l'a levé */ }
  return true;
}

/** 23.12.2026 · K11 (`fix:sitzung_haengt_1223`) — le renouvellement n'a même pas REÇU de réponse (réseau coupé, 5xx, délai) : ce n'est pas un
 *  « Refresh ohne Wirkung ». Compté comme tel, le 401 suivant fermait la session d'une personne dont le réseau venait de revenir. Le verrou
 *  s'ouvre après la même Schonfrist, et le 401 suivant redemande UN renouvellement. Un refus du serveur, ou un renouvellement réussi sans effet, ferme comme avant. */
export function sitzungNurAusfall() { nurAusfall = true; }

/** Für `supabase.js#sitzungBeenden` : nach einem Refresh ohne Wirkung KEIN zweiter Refresh. */
export function sitzungErzwungen() { return erzwingen; }

/** Une lecture ou une écriture vient de passer : la session est vivante. */
export function sitzungWiederDa() { gemeldet = false; erneuertOhneWirkung = 0; sperreBis = 0; }

/** Pour les bancs et le diagnostic — l'état du garde, sans effet de bord. */
export function sitzungTotSchonGemeldet() { return gemeldet; }
