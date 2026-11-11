// ------------------------------------------------------------
//  S32 (100 scenarios terrain, 04.09.2026) — QUAND LA PORTE DES COMPTES
//  REFUSE, L ECRAN AFFIRMAIT « il n y a aucun acces ».
//
//  LE FAIT, MESURE A L ECRAN. Sondes SCHIRM du lot S31–S35, profil
//  « Administrator », vraie fenetre Chrome, base d exploitation : a chaque
//  ouverture de « Mein Konto » et de « Stammdaten », l appel de fond vers
//  l Edge Function `admin-accounts` revient
//      401 — Failed to load resource … /functions/v1/admin-accounts
//  pendant que la MEME session lit et ecrit `app_state` sans une faute.
//  La session est donc VIVANTE : c est cette porte-la, et elle seule, qui
//  n accepte pas le jeton.
//
//  CE QUE L APP EN FAISAIT (App.jsx, `callAdmin` + `loadKonten`, deux
//  exemplaires jumeaux). Elle lisait le CORPS de la reponse et jetait le
//  STATUT (`error.context.status`) ; l attrapeur posait `setKonten([])` et
//  rendait la main. Le tableau des acces affichait alors sa ligne vide de
//  maison, mot pour mot :
//      « Noch keine Rollen-Zugänge. »
//  L ecran AFFIRMAIT qu il n existe aucun acces Disposition — a la seconde
//  ou il venait d echouer a les lire. Et dans les Stammdaten, la meme liste
//  vide rendait un bouton « Einladen » sur CHAQUE ligne : l ecran invitait
//  a reinviter des gens qui ont deja un compte.
//
//  C est le scenario S32 exactement a l envers. S32 demande que l ecran ou
//  la Verwaltung INSCRIT un acces inconnu dise la verite sur les acces ;
//  il jurait qu il n y en avait aucun.
//
//  MEME FAMILLE QUE LE n°339 ET LE n°57/n°165 — « le statut HTTP est le
//  fait, et il etait jete », « echec ≠ absence » :
//      401 = « je ne sais pas qui tu es »        → on n a RIEN lu
//      403 = « je sais qui tu es, et non »       → on n a RIEN lu non plus
//      200 avec zero ligne = « il n y en a pas » → LA, la liste est vide.
//  Trois faits, un seul affichage : c est deux faits qui disparaissent.
//
//  CE QUE CE MODULE N INVENTE PAS. Il ne DECONNECTE personne. La mesure du
//  04.09 montre une session vivante refusee par cette seule porte, et
//  `sitzung-tot.js` a deja paye le defaut symetrique en toutes lettres :
//  « deconnecter quelqu un pour un refus de droits fabriquerait le defaut
//  inverse ». Il rend le statut, il nomme la cause, il empeche l ecran de
//  mentir. Rien de plus.
//
//  IL N INVENTE PAS NON PLUS DE PHRASE. Toutes celles qu il rend existent
//  deja au catalogue des six langues (i18n.auto.js) : une phrase neuve
//  serait une dette muette en fr/en/tr/pl/ro, et le garde
//  `i18n.coverage.test.js` la compterait — a juste titre.
//
//  La regle vit ici SANS AUCUN IMPORT hors du traducteur, comme ses
//  voisines `profil-laden.js`, `sitzung-tot.js` et `sessionMeldungen.js` :
//  « une regle qu un banc ne peut pas lire sans monter Supabase et un DOM
//  est une regle que personne ne relit. »
// ------------------------------------------------------------
import { tt } from "../i18n.js";

/** Le statut HTTP d une reponse d Edge Function.
 *
 *  `supabase.functions.invoke` rend `FunctionsHttpError` avec la Response
 *  entiere sous `context` — le statut y est, et personne ne le lisait.
 *  Un `FunctionsFetchError` (cable coupe) n a AUCUNE reponse : on rend 0,
 *  qui n est pas un statut mais l absence de statut, et ce n est pas la
 *  meme chose qu un refus.
 *  @returns {number} 200, 400, 401, 403 … ou 0 quand le serveur n a pas parle. */
export function kontenStatus(error) {
  if (!error || typeof error !== "object") return 0;
  const direkt = Number(error.status);
  if (Number.isFinite(direkt) && direkt > 0) return direkt;
  const ctx = error.context;
  const st = ctx && typeof ctx === "object" ? Number(ctx.status) : NaN;
  return Number.isFinite(st) && st > 0 ? st : 0;
}

/** La liste des acces a-t-elle ete LUE ?
 *
 *  `false` = l ecran ne sait rien, et n a donc pas le droit de dire
 *  « Noch keine Rollen-Zugänge. » ni de proposer d inviter qui que ce soit. */
export function kontenGelesen(status) { return Number(status) === 200; }

/** Ce que l ecran doit DIRE, selon le statut — et jamais selon la seule
 *  phrase du serveur, qui sort en anglais, parfois avec un identifiant
 *  interne (`uid=…`) dedans.
 *
 *  Les statuts que le serveur EXPLIQUE lui-meme (400 : « Unbekannte Rolle »,
 *  « email und role erforderlich ») gardent sa phrase : elle est actionnable,
 *  et la remplacer par une generalite ferait perdre le seul renseignement
 *  utile. Les autres recoivent la phrase de la maison. */
export function kontenFehlerText(status, serverWortlaut, grund = "") {
  const st = Number(status) || 0;
  const wortlaut = String(serverWortlaut || "").trim();
  // ------------------------------------------------------------
  //  07.10.2026 — QUAND LE SERVEUR A NOMME SA CAUSE, IL A DEJA PARLE.
  //
  //  La doctrine du module est ecrite trois lignes plus haut : « les statuts
  //  que le serveur EXPLIQUE lui-meme gardent sa phrase ». Elle ne valait
  //  que pour le 400, parce qu il n y avait aucun moyen de savoir si une
  //  phrase etait ECRITE POUR L ECRAN ou si c etait le mot brut d Auth.
  //  `grund` est ce moyen : la porte ne le pose que sur les refus dont elle
  //  a redige la phrase elle-meme (`versand_limit`, `konto_besteht`,
  //  `schon_aktiv`, `kein_konto`). Sans lui, rien ne change.
  //
  //  Ce qui se perdait, mesure sur l invitation groupee : un 429 devenait
  //  « Zu viele Versuche — bitte einen Moment warten », qui invite a
  //  RECOMMENCER tout de suite. Or la limite d envoi d Auth se compte en
  //  heures, les invitations deja remises SONT parties, et il ne faut
  //  reprendre que les autres. Trois renseignements, et pas un ne tenait.
  // ------------------------------------------------------------
  if (grund && grund !== "unbekannt" && wortlaut) return wortlaut;
  const nichtGeladen = tt("Dieser Bereich konnte nicht geladen werden.");
  if (st === 0)
    return tt("Dein Konto ist in Ordnung — nur die Verbindung fehlt. Bitte Internet prüfen und erneut versuchen.");
  if (st === 401) return `${nichtGeladen} (HTTP 401)`;
  if (st === 403) return tt("Keine Berechtigung");
  if (st === 402 || /restricted|quota|exceed_egress|spend cap/i.test(wortlaut))
    return tt("Der Dienst ist vorübergehend gesperrt — das liegt NICHT an deinem Passwort. Erneutes Eingeben hilft nicht; bitte den Betreiber informieren.");
  if (st === 429 || /rate limit|too many/i.test(wortlaut))
    return tt("Zu viele Versuche — bitte einen Moment warten und erneut versuchen.");
  // P070-04 : sans corps `error`, le « wortlaut » est la phrase anglaise de supabase-js, pas le serveur.
  return (wortlaut && !/non-2xx status code|Failed to send a request to the Edge Function/i.test(wortlaut)) ? wortlaut : `${nichtGeladen} (HTTP ${st})`;
}

/** L erreur que `callAdmin` doit lever : la phrase de la maison, ET le fait
 *  qui la porte (`status`), ET ce que le serveur a dit mot pour mot
 *  (`serverWortlaut`, pour le diagnostic — jamais jete comme avant).
 *
 *  Asynchrone parce que le corps de la reponse se lit une fois, sur place. */
export async function adminAntwortFehler(error) {
  const status = kontenStatus(error);
  let serverWortlaut = "";
  let grund = "";
  try {
    const ctx = error && error.context;
    const body = ctx && typeof ctx.json === "function" ? await ctx.json() : null;
    if (body && body.error) serverWortlaut = String(body.error);
    // 07.10.2026 — la CAUSE que la porte a nommee. Elle sert a l ecran pour
    // DECIDER (arreter une serie d envois, proposer un renvoi), pas seulement
    // a afficher : une phrase ne se teste pas, un mot si.
    if (body && body.grund) grund = String(body.grund);
  } catch { /* corps illisible : le statut reste le fait, il suffit */ }
  if (!serverWortlaut && error && error.message) serverWortlaut = String(error.message);
  const fehler = new Error(kontenFehlerText(status, serverWortlaut, grund));
  fehler.status = status;
  fehler.serverWortlaut = serverWortlaut;
  fehler.grund = grund;
  return fehler;
}

// ============================================================
//  l-revue-b (11.11.2026) · P100-11 — « Passwort ändern » : LE REFUS DU SERVEUR
//  AUTH SE DIT EN ALLEMAND. L'écran montrait `error.message` tel quel (« New
//  password should be different from the old password. »). Règle pure, par
//  `error.code` (puis, sans code, par le message connu) ; jamais le mot brut du
//  serveur. Appelant : src/legacy/App.jsx (PasswordModal).
// ============================================================
const PASSWORT_FEHLER = {
  same_password: "Das neue Passwort muss sich vom alten unterscheiden.",
  weak_password: "Das Passwort ist zu schwach.",
  session_not_found: "Sitzung abgelaufen — bitte neu anmelden.",
  session_expired: "Sitzung abgelaufen — bitte neu anmelden.",
  refresh_token_not_found: "Sitzung abgelaufen — bitte neu anmelden.",
};
const PASSWORT_FEHLER_SONST = "Das Passwort konnte nicht geändert werden — bitte erneut versuchen.";
const PASSWORT_OHNE_NETZ = "Keine Verbindung — bitte später erneut versuchen.";
export function passwortFehlerText(error) {
  const e = error && typeof error === "object" ? error : {};
  const code = String(e.code || "");
  if (Object.hasOwn(PASSWORT_FEHLER, code)) return tt(PASSWORT_FEHLER[code]);
  const roh = String(e.message || "");
  if (e.status === 0 || e.name === "AuthRetryableFetchError" || /failed to fetch|networkerror|load failed/i.test(roh)) return tt(PASSWORT_OHNE_NETZ);
  if (/different from the old password/i.test(roh)) return tt(PASSWORT_FEHLER.same_password);
  if (e.name === "AuthWeakPasswordError" || /password should (contain|be at least)/i.test(roh)) return tt(PASSWORT_FEHLER.weak_password);
  if (e.name === "AuthSessionMissingError" || /session missing|jwt expired/i.test(roh)) return tt(PASSWORT_FEHLER.session_not_found);
  return tt(PASSWORT_FEHLER_SONST);
}
