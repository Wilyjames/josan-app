// Écran d'accueil premium (verrou d'app). Demande UNE fois email + mot de passe par appareil.
// Fond : superbe dégradé animé navy/or (aucune vidéo, aucun poids).
import { useState, useEffect, useRef } from "react";
import { supabase } from "./supabase.js";
import App from "./legacy/App.jsx";
import { LOGO_GOLD } from "./lib/logo.js";
import { tt, LANGS, setActiveLang } from "./i18n.js";
// n°57 — la règle « échec ≠ absence de rôle » vit dans son module, sans import,
// pour qu'un test la lise sans monter Supabase ni un DOM.
import { profilLadeErgebnis, authAnzeige, zustandBeiNeuerSitzung, abmeldungAnzeige } from "./lib/profil-laden.js";
import { istSitzungTot, sitzungTotMelden } from "./lib/sitzung-tot.js";

// La langue de l'application est rangée dans l'état applicatif, qui n'existe
// pas encore avant la connexion : cet écran garde donc la sienne à part.
// Ordre : ce que la personne a choisi ici, sinon la langue du navigateur,
// sinon l'allemand. Le choix survit à la fermeture de l'onglet.
const LANGUES = LANGS.map(([k]) => k);
const CLE_LANGUE = "josan_login_lang";
function langueInitiale() {
  try {
    const gardee = localStorage.getItem(CLE_LANGUE);
    if (gardee && LANGUES.includes(gardee)) return gardee;
    const nav = (navigator.language || "de").slice(0, 2).toLowerCase();
    if (LANGUES.includes(nav)) return nav;
  } catch { /* stockage indisponible : on retombe sur l'allemand */ }
  return "de";
}


const CSS = `
@keyframes josanGlow { 0%{transform:translate(-8%,-6%) scale(1)} 50%{transform:translate(8%,6%) scale(1.15)} 100%{transform:translate(-8%,-6%) scale(1)} }
@keyframes josanRails { 0%{background-position:0 0} 100%{background-position:-1400px 0} }
@keyframes josanUp { from{opacity:0;transform:translateY(14px)} to{opacity:1;transform:translateY(0)} }
.jg-in{animation:josanUp .7s cubic-bezier(.2,.7,.2,1) both}
.jg-in2{animation:josanUp .7s .12s cubic-bezier(.2,.7,.2,1) both}
.jg-in3{animation:josanUp .7s .24s cubic-bezier(.2,.7,.2,1) both}
.jg-inp::placeholder{color:rgba(255,255,255,.5)}
.jg-inp:focus{outline:none;border-color:#B99A56;background:rgba(255,255,255,.14)}
.jg-btn:hover{filter:brightness(1.06)}
/* 100svh = plus petite hauteur visible (barre d'URL affichée) : plein écran mobile
   SANS débordement/scroll. 100vh en repli pour les vieux navigateurs. */
.jg-root{min-height:100vh;min-height:100svh}
.jg-wrap{min-height:100vh;min-height:100svh}
/* Vidéo de fond : couvre tout l'écran (desktop + mobile), sans son, en boucle. */
.jg-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
/* Onglets Disposition / Mitarbeiter (choix cosmetique — les droits viennent du compte) */
.jg-tabs{display:flex;gap:6px;margin-bottom:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:4px}
.jg-tab{flex:1;min-height:44px;padding:10px 8px;border:none;border-radius:9px;background:transparent;color:#B9C4D2;font-weight:800;font-size:var(--fs-md);cursor:pointer;font-family:inherit;transition:all .15s}
.jg-tab.on{background:linear-gradient(135deg,#D4BC85,#B99A56);color:#12253D;box-shadow:0 6px 16px rgba(185,154,86,.3)}
.jg-link{display:block;width:100%;min-height:44px;padding:8px 0;background:none;border:none;color:#AEB9C6;font-size:var(--fs-sm);font-weight:700;text-decoration:underline;cursor:pointer;font-family:inherit;margin-top:4px}
.jg-link:hover{color:#fff}
.jg-mobile-credit{display:none}
.jg-lang{position:absolute;top:14px;right:14px;z-index:3;min-height:44px;padding:6px 10px;border-radius:10px;
  border:1px solid rgba(255,255,255,.18);background:rgba(10,21,35,.55);color:#D9E1EA;
  font-family:inherit;font-size:var(--fs-sm);font-weight:700;cursor:pointer;backdrop-filter:blur(6px)}
.jg-lang:focus{outline:none;border-color:#B99A56}
.jg-lang option{background:#0A1523;color:#D9E1EA}
@media(max-width:560px){
  .jg-root{overflow-x:hidden!important;overflow-y:auto!important}
  .jg-wrap{box-sizing:border-box;width:100%;min-height:100svh!important;padding:max(14px,env(safe-area-inset-top)) 12px max(18px,env(safe-area-inset-bottom))!important}
  .jg-wrap>img{max-width:62vw;margin-bottom:8px!important}
  .jg-wrap>h1{max-width:100%;line-height:.98!important}
  .jg-wrap>p:first-of-type{margin-top:9px!important}
  .jg-wrap>p:nth-of-type(2){margin-bottom:12px!important}
  .jg-wrap>form{box-sizing:border-box;width:100%!important;max-width:380px!important;padding:18px!important}
  .jg-tabs{margin-bottom:10px}
  .jg-inp{box-sizing:border-box;width:100%}
  .jg-mobile-credit{display:block;margin-top:2px;padding:0;color:rgba(255,255,255,.55);font-size:var(--fs-xs);line-height:1.5;text-align:center}
  .jg-mobile-credit b{color:#D4BC85;font-weight:800}
  .jg-desktop-credit{display:none}
}
@media(max-width:350px){
  .jg-wrap{padding-left:9px!important;padding-right:9px!important}
  .jg-wrap>form{padding:15px!important;border-radius:16px!important}
  .jg-tab{padding-left:5px;padding-right:5px;font-size:var(--fs-sm)}
}
`;

export default function AuthGate() {
  const [session, setSession] = useState(undefined);
  const [profile, setProfile] = useState(undefined);   // le profil LU, quand il y en a un
  // ============================================================
  //  n°165 — TROIS FAITS, TROIS ÉTATS. Le module du n°57 les distingue déjà
  //  (« fehler » ≠ « kein_profil ») ; cet écran n'en gardait que le profil et
  //  redevinait le reste à partir de deux valeurs nulles. Deux états à tenir
  //  d'accord, c'est un état de trop : on ne garde QUE le fait établi.
  //    "laedt"       on ne sait pas encore — on demande
  //    "fehler"      la lecture a échoué — on ne sait RIEN du compte
  //    "kein_profil" le serveur a répondu : ce compte n'a pas de rôle
  //    "ok"          profil lu
  // ============================================================
  const [zustand, setZustand] = useState("laedt");
  const [versuch, setVersuch] = useState(0);           // « Erneut versuchen » relance l'effet
  const [mode, setMode] = useState("mitarbeiter");       // onglet choisi Disposition / Mitarbeiter (purement cosmétique — les droits viennent du COMPTE)
  const [recovery, setRecovery] = useState(() => {
    const hash = window.location.hash || "";
    return hash.includes("type=invite") || hash.includes("type=recovery");
  });                                                     // arrivé via un lien « mot de passe oublié »
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [np, setNp] = useState("");                      // nouveau mot de passe (mode recovery)
  const [showPw, setShowPw] = useState(false);           // afficher / masquer le mot de passe
  const [err, setErr] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [langue, setLangue] = useState(langueInitiale);
  setActiveLang(langue);                                 // avant le rendu, comme dans App

  // ============================================================
  //  n°338 — LE DÉPART VOULU ET LE DÉPART SUBI NE SE RESSEMBLENT PAS.
  //
  //  Le jeton d'accès vit UNE HEURE (mesuré en production : iat → exp
  //  = 3600 s). Quand son renouvellement ne passe pas, la bibliothèque
  //  émet `SIGNED_OUT` toute seule : la session tombe SANS QUE PERSONNE
  //  N'AIT RIEN CLIQUÉ. L'écran repassait alors par sa branche d'accueil,
  //  « Willkommen zurück. », rigoureusement identique à une première
  //  visite — donc la personne, en plein travail, se retrouvait devant un
  //  formulaire de connexion sans un mot d'explication.
  //
  //  L'événement portait pourtant le fait : `event` arrivait dans cette
  //  fonction et n'était lu que pour `PASSWORD_RECOVERY`. Famille (ii),
  //  une valeur que personne ne lit.
  //
  //  Deux drapeaux suffisent, et ils sont des `ref` : ils traversent le
  //  rendu sans le déclencher, et surtout ils sont lus dans le même tour
  //  synchrone que l'événement — un état React arriverait trop tard.
  //    · `abmeldungGewollt` : quelqu'un a cliqué « Abmelden ». On se tait.
  //    · `sitzungWarDa`     : une session a vraiment vécu dans cette page.
  //                           Sans lui, un visiteur qui arrive pour la
  //                           PREMIÈRE fois s'entendrait dire que sa
  //                           session a expiré — l'inverse du service rendu.
  // ============================================================
  const abmeldungGewollt = useRef(false);
  const sitzungWarDa = useRef(false);

  // 03.09.2026, agents (rejeu « nicht-app-lib ») — CES DEUX BLOCS SE LISAIENT
  // À L INTÉRIEUR de `signOut`. Ils en sont sortis : le banc n°338 ⑧
  // (src/lib/__tests__/n338-die-abgelaufene-sitzung-schwieg.test.js l.89) exige
  // que l armement du drapeau et l appel de la porte restent VOISINS (700
  // caractères) — une explication longue posée entre les deux éloignait
  // justement ce que ce banc surveille. Le code, lui, n a pas bougé.
  // ============================================================
  //  03.09.2026 — R23 REJOUÉ PAR LA PORTE : LÂCHER UNE INTENTION N'EST PAS
  //  LA CONSOMMER. Les deux consommateurs du drapeau (la sortie annoncée par
  //  la bibliothèque, et la mort de session du balayage de famille) le LISENT
  //  puis le désarment sur place : c'est la consommation, et le banc voisin
  //  `agenten-r23-sitzung-passwort-und-profil.test.js` (①/①bis) exige qu'elle
  //  garde exactement un texte par consommateur — « pas un catch de plus dans
  //  chaque appelant, ce serait une deuxième règle ».
  //  Ce qui manquait est un geste AUTRE, et il n'a qu'un seul lieu : quand la
  //  porte de déconnexion n'a PAS honoré l'intention (elle rejette, ou elle
  //  rend une erreur sans annoncer la sortie), l'intention tombe d'elle-même.
  //  Sans cela le drapeau restait levé pour la vie de la page, et l'expiration
  //  subie d'une heure plus tard revenait au formulaire sans un mot.
  //  Preuve : src/__tests__/agenten-widerlegt-r23-anmeldung.test.js ②.
  // ============================================================
  const absichtFallenLassen = (fahne) => { if (fahne.current) fahne.current = false; };

  useEffect(() => {
    // Lien d'invitation ou de réinitialisation → écran "définir mon mot de passe"
    // 11.08 — l'oubli de l'erreur de LECTURE a MIGRÉ ici, depuis le corps de
    // l'effet de chargement (où il posait un state de façon synchrone). Une
    // session nouvelle oublie l'erreur de l'ancienne, sinon l'écran
    // « Verbindung fehlt » survivrait à une reconnexion réussie.
    //
    // n°165 — et aucun fait NÉGATIF ne traverse l'événement : le jeton se
    // rafraîchit tout seul, donc ceci arrive AUSSI en pleine session. Oublier
    // l'erreur sans redire « je ne sais pas encore » faisait tomber l'écran
    // sur sa dernière branche — l'accusation. Un profil DÉJÀ lu, lui, reste :
    // on ne démonte pas l'app toutes les heures.
    supabase.auth.getSession().then(({ data }) => {
      setZustand(zustandBeiNeuerSitzung); setSession(data.session);
      if (data.session) sitzungWarDa.current = true;     // n°338
    });
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setZustand(zustandBeiNeuerSitzung);
      setSession(s);
      if (s) sitzungWarDa.current = true;                // n°338
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      // n°338 — le seul endroit où l'on sait DIRE pourquoi le formulaire
      // est revenu. On consomme les deux drapeaux (une expiration ne se
      // raconte qu'une fois) avant de décider de parler.
      if (event === "SIGNED_OUT") {
        const sagen = abmeldungAnzeige({ gewollt: abmeldungGewollt.current, sitzungWarDa: sitzungWarDa.current });
        abmeldungGewollt.current = false;
        sitzungWarDa.current = false;
        if (sagen === "abgelaufen") setInfo(tt("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an."));
      }
    });
    // ============================================================
    //  n°339 — LE MÊME DÉPART SUBI, QUAND LA BIBLIOTHÈQUE NE LE DIT PAS.
    //
    //  `SIGNED_OUT` ci-dessus est le canal NORMAL. Mesuré le 22.08 : il
    //  arrive 70,5 s après que la session est devenue inutilisable, et
    //  pendant ces 70 s l'application reste affichée en refusant chaque
    //  lecture (232 × 401). C'est le premier lecteur du 401 — `storage.js`
    //  — qui déclenche ceci, dès le PREMIER refus.
    //
    //  La RÈGLE ne change pas d'un mot : c'est la même du n°338, consultée
    //  au même endroit, avec les mêmes deux drapeaux. Seul le déclencheur
    //  est neuf. On ne la factorise pas avec la branche `SIGNED_OUT` : sa
    //  garde compte les appels, et la contourner coûterait plus cher que
    //  de l'appeler deux fois.
    // ============================================================
    const beiSitzungTot = () => {
      const sagen = abmeldungAnzeige({ gewollt: abmeldungGewollt.current, sitzungWarDa: sitzungWarDa.current });
      abmeldungGewollt.current = false;
      sitzungWarDa.current = false;
      setSession(null); setProfile(null); setZustand("laedt");
      if (sagen === "abgelaufen") setInfo(tt("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an."));
    };
    window.addEventListener("josan:sitzung-tot", beiSitzungTot);
    return () => {
      sub.subscription.unsubscribe();
      window.removeEventListener("josan:sitzung-tot", beiSitzungTot);
    };
  }, []);

  // Charge le profil (rôle) du compte connecté — SEULE source de vérité des droits
  useEffect(() => {
    if (!session) return;
    let cancel = false;
    supabase.from("profiles").select("role,drole,mitarbeiter_id,email,aktiv").eq("id", session.user.id).maybeSingle()
      .then(async ({ data, error, status }) => {
        if (cancel) return;
        // n°339 — BALAYAGE DE FAMILLE, mesuré à l'écran le 22.08 : un 401 sur
        // `profiles` arrivait ici en simple « error » et l'écran affirmait
        // « Keine Verbindung zum Server — Dein Konto ist in Ordnung, nur die
        // Verbindung fehlt », alors que la connexion était intacte et que
        // c'est la SESSION qui était morte. Même faute que les n°57 et n°165 :
        // un message affirmatif et faux. Eux ont appris à ne plus accuser le
        // compte ; personne ne lui avait appris à ne plus accuser le câble.
        // On ne pose aucun état : `SIGNED_OUT` va suivre et l'écran de
        // connexion dira l'expiration, comme au n°338.
        if (istSitzungTot(error, status)) { sitzungTotMelden(); return; }
        const erg = profilLadeErgebnis({ error, data });
        if (erg.zustand !== "ok") {
          // n°165 : le fait établi est REPORTÉ tel quel — jamais réduit à un
          // profil nul, dont l'écran ne peut plus dire s'il vient d'un refus
          // du serveur ou d'un câble arraché.
          setZustand(erg.zustand);
          setProfile(null);
          return;
        }
        // Multi-profils (18.07) : la colonne `droles` peut ne pas exister sur une
        // base plus ancienne → lecture SÉPARÉE best-effort, ignorée en cas d'erreur.
        let droles = null;
        try {
          const r = await supabase.from("profiles").select("droles").eq("id", session.user.id).maybeSingle();
          if (!r.error && r.data && Array.isArray(r.data.droles) && r.data.droles.length) droles = r.data.droles;
        } catch { /* colonne absente : profil mono-rôle */ }
        if (!cancel) { setProfile(droles ? { ...data, droles } : data); setZustand("ok"); }
      })
      // Un rejet (fetch coupé) ne renvoie PAS `{error}` : il jette. Sans ce
      // catch l'écran restait bloqué sur « Profil wird geladen … » pour toujours.
      .catch(() => {
        if (cancel) return;
        setZustand("fehler");
        setProfile(null);
      });
    return () => { cancel = true; };
  }, [session, versuch]);

  // ============================================================
  //  02.09.2026, agents — « La connexion accuse la personne dès qu'elle
  //  échoue, quelle qu'en soit la cause », et « le message du serveur sort
  //  BRUT, en anglais, sur un écran à six langues ».
  //  L'objet `error` n'était jamais interrogé — ni status, ni name, ni code :
  //  un câble tombé, un compte invité jamais activé et le rate-limit d'auth
  //  disaient tous « E-Mail oder Passwort falsch. » Le Teamleiter retapait,
  //  se croyait fautif, appelait la Disposition qui ne trouvait rien. Même
  //  famille que les n°57 et n°165, qui ont appris cela à cet écran APRÈS la
  //  connexion — ici c'est AVANT.
  //  La phrase du câble est celle que i18n.js porte déjà dans les six langues
  //  (n°165) ; les deux autres étaient en allemand SANS tt(), faute de clef
  //  existante — le banc interdisait d'en créer une, la demande partait au
  //  module i18n.
  //
  //  03.09.2026 — WILFRID TRANCHE (Q24) : « le plafond de dette compte ce qui
  //  est DÛ ». Une phrase que l'écran affiche en allemand à un Polonais est une
  //  dette ; la cacher hors de tt() pour garder le banc vert, c'est une dette
  //  que le plafond ne compte pas — donc une dette invisible. Les TROIS phrases
  //  d'erreur encore en dur (429, compte non activé, service coupé) entrent
  //  dans tt() ici et maintenant. Fait mesuré : trois clefs de plus dans
  //  l'écran, muettes en fr/en/tr/pl/ro tant que la session n'a pas posé leurs
  //  traductions dans i18n.auto.js — c'est pourquoi le plafond nommé des deux
  //  bancs (GATE_SCHULD_KEYS et DETTE_PLAFOND) monte de 0 à 3, les trois clefs
  //  y étant NOMMÉES. Il retombera à zéro le jour où les traductions seront
  //  posées : ⑤bis rougit tant qu'une clef payée reste inscrite à la dette.
  //
  //  Lecture prudente d'un choix secondaire non tranché : on n'invente aucune
  //  clef courte ni aucun regroupement des trois messages en un seul — chaque
  //  cause garde sa phrase, car les trois conduites à tenir diffèrent (attendre,
  //  ouvrir le lien d'invitation, prévenir l'exploitant).
  // ============================================================
  const anmeldeFehlerText = (error) => {
    const st = Number(error && error.status) || 0;
    const wortlaut = `${(error && error.name) || ""} ${(error && error.code) || ""} ${(error && error.message) || ""}`;
    if (st === 0 || /Retryable|Failed to fetch|NetworkError|fetch/i.test(wortlaut))
      return tt("Dein Konto ist in Ordnung — nur die Verbindung fehlt. Bitte Internet prüfen und erneut versuchen.");
    if (st === 429 || /rate limit|too many|security purposes/i.test(wortlaut))
      // 03.09.2026 — WILFRID TRANCHE (Q24) : la phrase entre dans tt(), la dette devient comptable.
      return tt("Zu viele Versuche — bitte einen Moment warten und erneut versuchen.");
    if (/not confirmed|nicht bestätigt/i.test(wortlaut))
      // 03.09.2026 — WILFRID TRANCHE (Q24) : idem — un compte non activé se dit dans la langue du lecteur.
      return tt("Dieses Konto ist noch nicht aktiviert — bitte den Einladungslink öffnen.");
    //  03.09.2026, tick R12/A1 — mesuré à l'écran en production : le service
    //  était coupé (402, « Service for this project is restricted …
    //  exceed_egress_quota ») et l'écran répondait « E-Mail oder Passwort
    //  falsch. » à TOUT LE MONDE en même temps. Une panne de service n'est pas
    //  un mot de passe faux : elle frappe les 69 d'un coup, et l'accusation
    //  envoie chacun retaper ce qui n'a jamais été faux — pendant que la vraie
    //  panne n'est signalée par personne. Même famille que les n°57 et n°165.
    if (st === 402 || /restricted|quota|exceed_egress|spend cap/i.test(wortlaut))
      // 03.09.2026 — WILFRID TRANCHE (Q24) : la phrase qui frappe les 69 d'un coup
      // est celle qu'il faut le moins laisser en allemand — elle entre dans tt().
      return tt("Der Dienst ist vorübergehend gesperrt — das liegt NICHT an deinem Passwort. Erneutes Eingeben hilft nicht; bitte den Betreiber informieren.");
    return tt("E-Mail oder Passwort falsch.");
  };
  const login = async (e) => {
    e.preventDefault();
    if (busy) return;   // no-reentry : un geste qui vole ne repart pas
    setErr(""); setInfo(""); setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw });
    setBusy(false);
    if (error) setErr(anmeldeFehlerText({ status: error.status, name: error.name, code: error.code, message: error.message }));
  };
  // ============================================================
  //  03.09.2026 — R23 REJOUÉ PAR LA PORTE : « un "Abmelden" qui échoue
  //  désarme le n°338 pour le reste de la journée ».
  //
  //  Le 02.09 avait réfuté ce défaut à la LECTURE de la bibliothèque :
  //  quand la requête HTTP de déconnexion échoue, @supabase/auth-js retire
  //  quand même la session locale et émet `SIGNED_OUT` (GoTrueClient
  //  `_signOut` → `removeCurrentSession` → `_removeSession`, qui AWAIT
  //  `_notifyAllSubscribers('SIGNED_OUT')` avant de rendre son `{ error }`).
  //  C'est vrai — et ce n'est pas le cas dangereux.
  //
  //  Le cas dangereux est celui où `signOut()` REJETTE : verrou de
  //  navigateur non obtenu (`NavigatorLockAcquireTimeoutError` — un autre
  //  onglet le tient), `initializePromise` rejetée, stockage refusé. Le
  //  `await` jetait alors ici : la fonction s'arrêtait, AUCUN `SIGNED_OUT`
  //  n'était émis, et `abmeldungGewollt` restait armé POUR LA VIE DE LA
  //  PAGE. Cinquante minutes plus tard, le jeton d'une heure ne se
  //  renouvelait pas, `SIGNED_OUT` arrivait pour de bon, et
  //  `abmeldungAnzeige({ gewollt: true })` répondait « nichts » : le
  //  formulaire revenait sans un mot — le n°338, mot pour mot, ressuscité
  //  par un drapeau qu'un échec avait laissé levé.
  //
  //  Le drapeau dit une INTENTION, pas un fait : si la porte n'a pas
  //  répondu, l'intention ne survit pas au geste. On le rabaisse — et
  //  seulement s'il est encore levé, car un `SIGNED_OUT` déjà passé l'a
  //  consommé lui-même (voir le gestionnaire du n°338) et sa consommation
  //  fait foi.
  //  Preuve : src/__tests__/agenten-widerlegt-r23-anmeldung.test.js ②.
  // ============================================================
  //  03.09.2026, agents (rejeu « nicht-app-lib ») — LE RESTE DU MÊME TROU :
  //  `signOut()` NE JETTE PAS TOUJOURS QUAND IL ÉCHOUE.
  //
  //  Mesuré sur le VRAI client `@supabase/auth-js` de ce dépôt, `fetch`
  //  coupé (banc `src/lib/__tests__/agenten-nachspiel-abmeldung-die-nicht-
  //  stattfand.test.js`) :
  //    · session VIVANTE + tunnel coupé → `{ error: AuthRetryableFetch }`,
  //      MAIS `removeCurrentSession()` passe et `SIGNED_OUT` part : le
  //      drapeau est consommé par son gestionnaire. Rien à faire.
  //    · jeton PÉRIMÉ + tunnel coupé (le cas du matin, jeton d'une heure) →
  //      `__loadSession` échoue au renouvellement, `_signOut` rend
  //      `{ error }` SANS retirer la session et SANS émettre `SIGNED_OUT`.
  //      Aucune exception : le `catch` de la fonction ne voit rien, et le
  //      drapeau reste armé — le n°338 redevient muet, exactement comme
  //      pour le rejet. Mesure : 25,3 s de reprises, session GARDÉE,
  //      événements émis : aucun.
  //  Même règle donc, pour le même fait dit d'une autre manière : une
  //  intention que la porte n'a pas honorée ne survit pas au geste.
  // 03.09.2026 — la valeur initiale n'est jamais lue (les deux branches
  // assignent) : on la déclare sans elle (no-useless-assignment).
  const signOut = async () => {
    abmeldungGewollt.current = true;   // n°338 — départ VOULU : l'écran n'annonce rien
    setProfile(undefined); setZustand("laedt"); setRecovery(false);
    // Multi-profils : oublier le profil choisi pour que la PAGE DE CHOIX
    // réapparaisse à la prochaine connexion (même onglet). Sans ça, sessionStorage
    // conserverait le rôle (josan_drole:<email>) et sauterait le sélecteur au re-login.
    try {
      for (let i = sessionStorage.length - 1; i >= 0; i--) {
        const k = sessionStorage.key(i);
        if (k && k.indexOf("josan_drole") === 0) sessionStorage.removeItem(k);
      }
    } catch { /* sessionStorage indisponible : rien à nettoyer */ }
    let abmeldeFehler;
    try { const r = await supabase.auth.signOut(); abmeldeFehler = (r && r.error) || null; }
    catch (e) { abmeldeFehler = e || new Error("Abmelden fehlgeschlagen"); }
    if (abmeldeFehler) absichtFallenLassen(abmeldungGewollt);
  };
  const forgot = async () => {
    // 02.09.2026, agents — « "Passwort vergessen?" n'est gardé par rien, et
    // son échec parle anglais ». Le lien n'avait ni garde ni spinner : deux
    // clics = deux `resetPasswordForEmail`, le second tombant sur le
    // rate-limit d'auth, dont le message BRUT (« For security purposes, you
    // can only request this after 51 seconds. ») s'affichait en anglais sur
    // un écran doté d'un sélecteur de six langues. Rejeu non idempotent (A6)
    // + message non traduit (A8). La garde vit ici ET sur le bouton : la
    // fonction ne peut pas repartir, et le doigt ne peut pas la rappeler.
    if (busy) return;
    if (!email.trim()) { setErr(tt("Bitte zuerst deine E-Mail eingeben.")); return; }
    setErr(""); setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
    setBusy(false);
    if (error) setErr(anmeldeFehlerText(error));
    else setInfo(tt("Falls ein Konto existiert, wurde eine E-Mail zum Zurücksetzen gesendet."));
  };
  const setNewPassword = async (e) => {
    e.preventDefault();
    if (np.length < 6) { setErr(tt("Passwort: mindestens 6 Zeichen.")); return; }
    setErr(""); setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: np });
    if (error) { setBusy(false); setErr(anmeldeFehlerText(error)); return; }
    // Sortie propre de la session "recovery" : on nettoie l'URL, on déconnecte,
    // puis l'utilisateur se reconnecte normalement avec son nouveau mot de passe.
    setRecovery(false); setNp("");
    try { window.history.replaceState(null, "", window.location.pathname); } catch {}
    // n°338 — BALAYAGE DE FAMILLE : ce second départ est voulu lui aussi.
    // Sans ce drapeau, la personne qui vient de choisir son mot de passe
    // s'entendrait dire que sa session a expiré — alors qu'elle vient de
    // réussir quelque chose.
    abmeldungGewollt.current = true;
    // 03.09.2026 — R23 REJOUÉ : MÊME TROU QUE LE BOUTON « ABMELDEN ». Ce
    // départ voulu-ci arme le même drapeau et appelait la porte SANS filet :
    // un rejet (verrou de navigateur tenu par un autre onglet) sortait de la
    // fonction — `busy` restait vrai, la phrase de succès ne s'affichait
    // jamais, et le drapeau restait levé pour la vie de la page. Même règle,
    // même lieu unique : une intention que la porte n'a pas honorée tombe.
    let sortFehler;
    try { const r = await supabase.auth.signOut(); sortFehler = (r && r.error) || null; }
    catch (e) { sortFehler = e || new Error("Abmelden fehlgeschlagen"); }
    if (sortFehler) absichtFallenLassen(abmeldungGewollt);
    setBusy(false);
    setInfo(tt("Passwort gesetzt. Bitte melde dich jetzt mit deinem neuen Passwort an."));
  };

  const loadingScreen = (txt) => (
    <div style={{ minHeight: "100vh", background: "#0C1826", display: "flex", alignItems: "center", justifyContent: "center", color: "#8894A2", fontFamily: "var(--jf)" }}>{txt}</div>
  );

  // 1) Session en cours de chargement
  if (session === undefined) return loadingScreen(tt("Lädt …"));

  // 2) Retour d'un lien « mot de passe oublié » → définir un nouveau mot de passe
  if (recovery && session) return (
    <div className="jg-root" style={{ position: "relative", overflow: "hidden", background: "#0A1523", fontFamily: "var(--jf)" }}>
      <style>{CSS}</style>
      <video className="jg-video" autoPlay muted loop playsInline preload="metadata" poster="/rail-bg.jpg" aria-hidden="true"><source src="/rail-bg.mp4" type="video/mp4" /></video>
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,16,28,.8) 0%, rgba(8,16,28,.72) 50%, rgba(8,16,28,.9) 100%)" }} />
      <div className="jg-wrap" style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "clamp(20px,4vh,40px) 20px", textAlign: "center" }}>
        <form onSubmit={setNewPassword} className="jg-in3" style={formStyle}>
          <div style={{ color: "#fff", fontWeight: 900, fontSize: "var(--fs-2xl)", marginBottom: 10 }}>{tt("Neues Passwort")}</div>
          <div style={{ position: "relative" }}>
            <input className="jg-inp" type={showPw ? "text" : "password"} placeholder={tt("Neues Passwort")} value={np} onChange={(e) => setNp(e.target.value)} required autoComplete="new-password" style={{ ...inp, paddingRight: 46 }} />
            <button type="button" onClick={() => setShowPw((s) => !s)} title={showPw ? tt("Passwort verbergen") : tt("Passwort anzeigen")} style={eyeBtn}>{showPw ? "🙈" : "👁"}</button>
          </div>
          {err && <div style={errStyle}>{err}</div>}
          <button className="jg-btn" type="submit" disabled={busy} style={btnStyle(busy)}>{busy ? "…" : tt("Speichern")}</button>
          <button type="button" className="jg-link" onClick={signOut}>{tt("Abbrechen")}</button>
        </form>
      </div>
    </div>
  );

  // 3) Connecté → router selon le RÔLE DU COMPTE (profiles), jamais selon le bouton choisi
  if (session) {
    // n°165 : la règle d'affichage vit dans son module, lisible par un test
    // sans DOM ni Supabase. Elle n'accuse que sur un fait ÉTABLI.
    const zeigen = authAnzeige({ session, zustand, profil: profile });
    if (zeigen === "laedt") return loadingScreen(tt("Profil wird geladen …"));
    // La LECTURE a échoué : on ne sait rien du compte. Ne jamais accuser le
    // compte ni envoyer la personne appeler la Disposition pour rien.
    if (zeigen === "netz") return (
      <div style={{ minHeight: "100vh", background: "#0A1523", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, textAlign: "center", color: "#D8DFE9", fontFamily: "var(--jf)" }}>
        <div style={{ fontSize: 44 }}>📡</div>
        <div style={{ fontWeight: 800, fontSize: "var(--fs-2xl)" }}>{tt("Keine Verbindung zum Server")}</div>
        <div style={{ color: "#8A97A6", maxWidth: 360, fontSize: "var(--fs-lg)", lineHeight: 1.5 }}>{tt("Dein Konto ist in Ordnung — nur die Verbindung fehlt. Bitte Internet prüfen und erneut versuchen.")}</div>
        <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap", justifyContent: "center" }}>
          <button onClick={() => { setProfile(undefined); setZustand("laedt"); setVersuch((n) => n + 1); }} style={{ padding: "11px 22px", border: "1px solid rgba(212,188,133,.5)", borderRadius: 12, background: "linear-gradient(135deg,#D4BC85,#B99A56)", color: "#12253D", fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }}>{tt("Erneut versuchen")}</button>
          <button onClick={signOut} style={{ padding: "11px 22px", border: "1px solid rgba(255,255,255,.2)", borderRadius: 12, background: "rgba(255,255,255,.08)", color: "#fff", fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }}>{tt("Abmelden")}</button>
        </div>
      </div>
    );
    // n°165 : l'ACCUSATION exige un fait ÉTABLI — le serveur a répondu, et il
    // n'a pas de rôle pour ce compte (ou il le dit inactif). Elle n'est plus
    // jamais la branche par défaut : un profil absent SANS réponse du serveur
    // repasse par « laedt », jamais par « adresse-toi à la Disposition ».
    if (zeigen === "kein_zugang") return (
      <div style={{ minHeight: "100vh", background: "#0A1523", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, textAlign: "center", color: "#D8DFE9", fontFamily: "var(--jf)" }}>
        <div style={{ fontSize: 44 }}>🔒</div>
        <div style={{ fontWeight: 800, fontSize: "var(--fs-2xl)" }}>{tt("Konto noch nicht freigeschaltet")}</div>
        <div style={{ color: "#8A97A6", maxWidth: 340, fontSize: "var(--fs-lg)", lineHeight: 1.5 }}>{tt("Dieses Konto ist noch keiner Rolle zugeordnet. Bitte wende dich an die Disposition.")}</div>
        <button onClick={signOut} style={{ marginTop: 8, padding: "11px 22px", border: "1px solid rgba(255,255,255,.2)", borderRadius: 12, background: "rgba(255,255,255,.08)", color: "#fff", fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }}>{tt("Abmelden")}</button>
      </div>
    );
    // Le rôle vient UNIQUEMENT du compte (profiles.role). L'onglet Disposition/Mitarbeiter
    // est purement cosmétique : aucun blocage selon l'onglet choisi à la connexion.
    return <App account={profile} onSignOut={signOut} />;
  }

  return (
    <div className="jg-root" style={{ position: "relative", overflow: "hidden", background: "#0A1523", fontFamily: "var(--jf)" }}>
      <style>{CSS}</style>

      {/* Vidéo de fond (train sur voie ferrée) — muette, en boucle, autoplay ; poster affiché le temps du chargement */}
      <video className="jg-video" autoPlay muted loop playsInline preload="metadata" poster="/rail-bg.jpg" aria-hidden="true">
        <source src="/rail-bg.mp4" type="video/mp4" />
      </video>

      {/* Fond animé navy/or (par-dessus la vidéo) */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 30% 30%, rgba(185,154,86,.20), transparent 45%), radial-gradient(circle at 75% 70%, rgba(49,89,138,.28), transparent 50%)", animation: "josanGlow 16s ease-in-out infinite" }} />
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(100deg, rgba(185,154,86,.06) 0 2px, transparent 2px 46px)", animation: "josanRails 9s linear infinite", opacity: .7 }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,16,28,.68) 0%, rgba(8,16,28,.5) 42%, rgba(8,16,28,.86) 100%)" }} />

      {/* Langue — avant la connexion, l'état applicatif n'existe pas encore :
          ce sélecteur est le seul moyen de choisir, et le choix est conservé. */}
      <select className="jg-lang" value={langue} aria-label="Sprache / Language"
        onChange={(e) => { setLangue(e.target.value); setActiveLang(e.target.value);
          try { localStorage.setItem(CLE_LANGUE, e.target.value); } catch { /* stockage indisponible */ } }}>
        {LANGS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
      </select>

      {/* Contenu */}
      <div className="jg-wrap" style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "clamp(20px, 4vh, 40px) 20px", textAlign: "center" }}>
        <img className="jg-in" src={LOGO_GOLD} alt="Josan-Bahnbetrieb" style={{ width: "min(250px, 62vw)", height: "auto", display: "block", margin: "0 auto 14px", filter: "drop-shadow(0 14px 24px rgba(0,0,0,.62)) drop-shadow(0 3px 6px rgba(0,0,0,.5))" }} />
        <h1 className="jg-in" style={{ margin: 0, lineHeight: .92, fontWeight: 900, letterSpacing: -2, color: "#fff", fontSize: "clamp(40px, 10.5vw, 84px)" }}>
          <span style={{ color: "#B99A56" }}>Josan</span> Cockpit
        </h1>
        <p className="jg-in2" style={{ color: "#C7D0DB", fontSize: "clamp(15px, 3.5vw, 19px)", fontWeight: 500, margin: "14px 0 3px", maxWidth: 480 }}>
          {tt("Willkommen zurück.")}
        </p>
        <p className="jg-in2" style={{ color: "#8A97A6", fontSize: "clamp(12.5px, 3vw, 14.5px)", fontWeight: 600, letterSpacing: .3, margin: "0 0 20px" }}>
          {tt("Planung · Sicherheit · Team — alles im Blick.")}
        </p>

        <form onSubmit={login} className="jg-in3" style={formStyle}>
          <div className="jg-tabs">
            <button type="button" className={"jg-tab" + (mode === "mitarbeiter" ? " on" : "")} onClick={() => { setMode("mitarbeiter"); setErr(""); }}>{tt("Mitarbeiter")}</button>
            <button type="button" className={"jg-tab" + (mode === "disposition" ? " on" : "")} onClick={() => { setMode("disposition"); setErr(""); }}>{tt("Disposition")}</button>
          </div>
          <input className="jg-inp" type="email" placeholder={tt("E-Mail")} value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" style={inp} />
          <div style={{ position: "relative" }}>
            <input className="jg-inp" type={showPw ? "text" : "password"} placeholder={tt("Passwort")} value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="current-password" style={{ ...inp, paddingRight: 46 }} />
            <button type="button" onClick={() => setShowPw((s) => !s)} title={showPw ? tt("Passwort verbergen") : tt("Passwort anzeigen")} style={eyeBtn}>{showPw ? "🙈" : "👁"}</button>
          </div>
          {err && <div style={errStyle}>{err}</div>}
          {info && <div style={infoStyle}>{info}</div>}
          <button className="jg-btn" type="submit" disabled={busy} style={btnStyle(busy)}>
            {busy ? "…" : tt("Anmelden")}
          </button>
          <button type="button" className="jg-link" disabled={busy} onClick={forgot}>{tt("Passwort vergessen?")}</button>
          <div style={{ color: "#7E8B9C", fontSize: "var(--fs-sm)", marginTop: 12, lineHeight: 1.5 }}>
            {tt("Anmeldung mit E-Mail und Passwort.")}
          </div>
          <div className="jg-mobile-credit">© 2026 · Entwickelt von <b>Romuald Wilfrid Nya</b></div>
        </form>
        <div className="jg-desktop-credit" style={{ color: "rgba(255,255,255,.55)", fontSize: "var(--fs-xs)", marginTop: 18, textAlign: "center", letterSpacing: ".02em", textShadow: "0 1px 8px rgba(0,0,0,.6)" }}>
          © {new Date().getFullYear()} · Entwickelt von <span style={{ color: "#D4BC85", fontWeight: 700 }}>Romuald Wilfrid Nya</span>
        </div>
      </div>
    </div>
  );
}

const inp = {
  width: "100%", boxSizing: "border-box", padding: "13px 15px", margin: "6px 0",
  border: "1.5px solid rgba(255,255,255,.18)", borderRadius: 12, fontSize: "var(--fs-lg)",
  fontFamily: "inherit", background: "rgba(255,255,255,.09)", color: "#fff",
};

// n°362 (file v6 l.8 ①, loi du pouce) — l'œil du mot de passe mesurait 25 px :
// injouable avec des gants de chantier, sur le PREMIER écran que voient les 69.
// La cible passe à 44×44 (le glyphe ne grossit pas, la surface tape-able si).
const eyeBtn = { position: "absolute", right: 2, top: "50%", transform: "translateY(-50%)",
  background: "none", border: "none", cursor: "pointer", fontSize: "var(--fs-xl)", opacity: .75,
  minWidth: 44, minHeight: 44, padding: 0, lineHeight: 1,
  display: "flex", alignItems: "center", justifyContent: "center" };
const formStyle = {
  width: "100%", maxWidth: 380, boxSizing: "border-box", background: "rgba(255,255,255,.07)",
  backdropFilter: "blur(16px)", WebkitBackdropFilter: "blur(16px)",
  border: "1px solid rgba(255,255,255,.16)", borderRadius: 20, padding: 24,
  boxShadow: "0 30px 80px rgba(0,0,0,.5)",
};
const errStyle = { color: "#F1B0AB", background: "rgba(139,30,30,.35)", fontSize: "var(--fs-sm)", fontWeight: 600, padding: "9px 12px", borderRadius: 10, margin: "4px 0 10px" };
const infoStyle = { color: "#B9E6C8", background: "rgba(30,110,60,.30)", fontSize: "var(--fs-sm)", fontWeight: 600, padding: "9px 12px", borderRadius: 10, margin: "4px 0 10px" };
const btnStyle = (busy) => ({ width: "100%", padding: 14, marginTop: 8, border: "none", borderRadius: 12, background: "linear-gradient(135deg,#D4BC85,#B99A56)", color: "#12253D", fontSize: "var(--fs-lg)", fontWeight: 900, cursor: "pointer", opacity: busy ? .6 : 1, boxShadow: "0 8px 24px rgba(185,154,86,.35)" });
