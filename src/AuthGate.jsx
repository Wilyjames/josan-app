// Écran d'accueil premium (verrou d'app). Demande UNE fois email + mot de passe par appareil.
// Fond : superbe dégradé animé navy/or (aucune vidéo, aucun poids).
import ZugVideo from "./components/ZugVideo.jsx"; import { unterwegs } from "./lib/codeUnterwegs.js";
import { useState, useEffect, useRef } from "react";
import { supabase, sitzungOertlichSchliessen } from "./supabase.js";
import { faul } from "./components/FaulerBildschirm.jsx"; import StartBild from "./components/StartBild.jsx";
import LinienLogo from "./components/LinienLogo.jsx";   // 06.11 design (maquettes validées par Proprietaire) : le logo au trait or, SVG en ligne — plus le PNG doré haché, aucune requête
// S85 — le bandeau « Kein Netz » de la COQUILLE (avant que `App` existe).
import NetzBand from "./components/NetzBand.jsx"; import { ANMELDUNG_TEXT, wartetVorAnmeldung } from "./lib/wartetHier1224.js";
import { tt } from "./i18n.js"; import { cacheIdentitaet } from "./data/queryClient.js"; import { sitzungsLeser, sitzungWartefrist } from "./lib/sitzung-erstlesung.js";   // 26.10.2026 W2 A04 — le cache suit l'identité

// ============================================================
//  16.10.2026 · URGENCE (Proprietaire) — LE LIEN D'INVITATION CONNECTE, ET L'ECRAN
//  DU MOT DE PASSE NE VENAIT QUE PARFOIS. Le hash « type=invite » etait lu au
//  MONTAGE de React, pendant que la librairie d'auth le consomme et l'efface :
//  selon qui gagnait la course, la personne entrait dans l'app SANS poser de
//  mot de passe — et au prochain login, « E-Mail und Passwort falsch », car il
//  n'existe pas. On lit donc le hash AU CHARGEMENT DU MODULE, avant toute
//  course, et on s'en souvient pour la session entiere de cette page.
// ============================================================
const ANKUNFT_MIT_EINLADUNG = typeof window !== "undefined"
  && ((window.location.hash || "").includes("type=invite")
    || (window.location.hash || "").includes("type=recovery")
    || !!ankunftGemerkt().art);   // 04.11.2026 : retenue par lib/ankunft.js avant que l'auth n'efface le hash
// n°57 — la règle « échec ≠ absence de rôle » vit dans son module, sans import,
// pour qu'un test la lise sans monter Supabase ni un DOM.
// S57 (05.09.2026) — les deux règles du démarrage hors ligne vivent au même
// endroit que leurs sœurs, pour la même raison : un test doit les lire sans DOM.
import { profilLadeErgebnis, authAnzeige, zustandBeiNeuerSitzung, abmeldungAnzeige,
  merkbaresProfil, gemerktesProfil, profilWartefrist, profilNotausgang, kontoAusProfil,
  weltGueltig, weltZugang, sitzungsWelt, merkbareWelt, gemerkteWelt } from "./lib/profil-laden.js";
import { istSitzungTot, sitzungTotMelden } from "./lib/sitzung-tot.js"; import LadeWache from "./components/LadeWache.jsx"; import { ladeGrund, ladeWacheText, profilWacheAusgang } from "./lib/ladeWache.js";   // K4-MA-SPINNER (Hotfix 15) : kein Spinner ohne Ende
import { PROFIL_OFFLINE_KEY, ANMELDE_WELT_KEY } from "./lib/geraete-schluessel.js";
// L6 · 01.10.2026 — module léger, sans portes ni PDF : la déconnexion efface la
// Mappe du jour gardée pour unterwegs.
import { ankunftGemerkt, ankunftVergessen, ankunftTokenHash } from "./lib/ankunft.js"; import { startseiteBeiAnmeldung, startseiteBeiAbmeldung } from "./lib/startAnsicht.js"; import { useStartWiederholt } from "./components/useStartWiederholt.js"; import { useStartWache } from "./components/StartWache.jsx"; import { START_WACHE_TEXT } from "./lib/startWache.js"; import { mappeVerwerfen } from "./lib/unterwegs-mappe.js"; import { spiegelVergessen, kontoWerteVergessen } from "./lib/storage.js"; import { schalterAn, karteNachholen } from "./data/backendFlag.js"; /*C11-START*/ export const SPIEGEL_KONTO_SCHALTER = "lesen:spiegel_konto_marke"; export const SPIEGEL_KONTO_KEY = "spiegel-konto"; export function spiegelKontoPruefen(uid, { speicher = typeof localStorage === "undefined" ? null : localStorage, vergessen = () => { spiegelVergessen(); kontoWerteVergessen(); kopfBasisVergessen(); }, an = null } = {}) { try { if (!uid || !speicher || !(an === null ? schalterAn(SPIEGEL_KONTO_SCHALTER) : an)) return false; const vorher = speicher.getItem(SPIEGEL_KONTO_KEY); if (vorher === uid) return false; if (vorher) vergessen(); speicher.setItem(SPIEGEL_KONTO_KEY, uid); return !!vorher; } catch { return false; } } /*C11-ENDE*/ /* eslint-disable-line react-refresh/only-export-components -- les helpers restent ici, bancs lisant la source */   // SIM5 X14 — l'oubli du miroir appartient à son écrivain ; sur une seule ligne car AuthGate.jsx est cité par numéro de ligne (LAUF 4, l.909)
// BUGS-947 · L16 X9 — les deux clefs du monde d'exercice, LUES de leur
// module et jamais recopiees : un nom en dur divergerait au premier
// renommage, et la demonstration survivrait de nouveau en silence.
import { DEMO_KEY, AUFTRAG_KEY } from "./lib/tutorial/welt.js";
// 03.09.2026, R23 — la regle des motifs de refus a quitte ce composant pour
// `lib/sessionMeldungen.js` : elle etait injouable ici (aucun DOM montable).
import { anmeldeFehlerText } from "./lib/sessionMeldungen.js"; import { neuesPasswortFehlerText, neuesPasswortPruefen } from "./modules/rechte/neuesPasswort.js";   // M1.ba-08 11.11 : Audit K4 31 #6/#14
import { zuruecksetzenFehlerText, ZURUECKSETZEN_ANGEFORDERT } from "./modules/rechte/zuruecksetzen.js";   // M1.ba-08 11.11 : « Passwort vergessen? »
// 14.10.2026 — LA MÉMOIRE DES REFUS DE DROIT SUIT LE COMPTE (voir plus bas,
// « L'APPAREIL PARTAGÉ »). Module sans aucun import, comme ses sœurs : cet
// écran l'emporte pour rien au démarrage.
import { kontoMelden } from "./lib/recht-gedaechtnis.js"; import { anzeigeBeiKontowechsel } from "./lib/ui-schrift.js";
// S70 (05.09.2026) — la regle du veilleur de la PORTE D ENTREE vit dans son
// module, sans import, pour la meme raison que ses soeurs : un banc doit la
// lire sans DOM, sans React et sans Supabase.
import { anmeldeWartefrist, anmeldeStilleAusgang, anmeldeStilleFehler } from "./lib/anmelde-stille.js";
import { imLeerlauf } from "./lib/imLeerlauf.js";
import { abmeldeGrundNehmen, abmeldeGrundSetzen } from "./lib/abmeldeGrund.js"; import { sitzungStartTor } from "./lib/sitzungStartTor.js"; import { kopfBasisVergessen } from "./lib/dokument/kopfBasisGeraet.js"; import { alleEntwuerfeLoeschen } from "./modules/tagesbericht/entwurfAblage.js";   /* Tagesbericht A10 (TB.2 N2, A4) : les brouillons locaux du Tagesbericht partent au seul départ VOULU (signOut, clic sur Abmelden) ; une session expirée (SIGNED_OUT subi, 401) les garde */
import { maStartVorladen } from "./lib/maStartVorladen.js"; import { maStartCodeVorladen as maStartCodeVorladenBeimToken } from "./lib/maStartVorladen.js"; import { letzteRolleLesen } from "./lib/letzteRolle.js"; import { rechteWecken } from "./lib/rechteSpeicher.js";
import { geraetHaeltText } from "./lib/geraetHaelt1223.js"; import { oeffnungVorab } from "./lib/oeffnungVorab.js"; import { MA_SCHLANK_AN, maSchlankFuer, vorladenZiel, weltGewaehlt, letzteRolleMerken, schaleNehmen } from "./lib/maSchlank.js"; const faulVorladen = () => { import("./lib/faulVorladen.js").then((m) => m.faulVorladen(), () => {}); };   // LENTEUR B-1 : chargé à la demande — un import statique ferait entrer les 14 écrans dans l'enveloppe du démarrage (chunk-plan HÜLLE → geteilt)

/** 24.09.2026 (chaine push) : le push n est en jeu que dans un build qui porte
 *  une cle VAPID, dans un navigateur qui a un service worker. */
const pushImSpiel = () => typeof navigator !== "undefined" && !!navigator.serviceWorker
  && !!(import.meta.env && import.meta.env.VITE_VAPID_PUBLIC_KEY);

// ============================================================
//  14.09.2026 — LA PAGE DE CONNEXION CHARGEAIT TOUTE L'ENTREPRISE.
//
//  MESURE AU NAVIGATEUR, production, build D7oI3j0T : la page declare
//  QUATRE-VINGT-QUATORZE balises `<link rel="modulepreload">` et le navigateur
//  reclame 95 morceaux de JavaScript AVANT le premier ecran, soit 5 405 ko a
//  analyser. Pour afficher un champ de mot de passe, il chargeait la
//  facturation, la gestion, les rapports, une vingtaine de magasins de modules
//  que personne n'avait ouverts.
//
//  POURQUOI LE CHARGEMENT PARESSEUX NE SUFFISAIT PAS. App.jsx charge deja ses
//  ECRANS a la demande (React.lazy, App.jsx l.271) — mais il importe
//  STATIQUEMENT 56 fichiers de modules : les `repository.js`, `logic.js` et
//  `hooks.js` d'une vingtaine de metiers. Ces imports-la entrent dans le graphe
//  de demarrage, et Vite emet un `modulepreload` pour chacun. La paresse des
//  ecrans etait mise en echec par la gourmandise des couches de donnees.
//
//  CE QU'ON CHANGE, ET RIEN DE PLUS : `App` n'est plus importe statiquement, il
//  se charge A LA DEMANDE. Personne n'en a besoin avant d'etre connecte —
//  AuthGate ne le rend qu'a la l.687, une fois le profil obtenu. La page de
//  connexion n'emporte donc plus que ce dont elle se sert.
//
//  ON PASSE PAR `faul()` ET NON PAR `React.lazy` NU : l'aide de la maison pose
//  deja la barriere d'erreur et le repli. Sans barriere, un morceau perime
//  (build remplace pendant qu'un onglet dort) fait remonter l'echec jusqu'a la
//  racine et l'ecran devient blanc, sans un mot.
// ============================================================
const warte = () => <LadeWache><StartBild /></LadeWache>; const App = faul(() => import("./legacy/App.jsx"), { warte });   // 24.12 : l'écran de démarrage reste jusqu'à l'app ; le gabarit de faul() passait sans style, sur fond blanc
// R3.4 · 28.10.2026 (perf boot) — LE MORCEAU `App` PART DÈS QU'UNE SESSION EST
// CONNUE, en même temps que la lecture du profil. Avant : seulement quand le
// profil était là (boot-bank RTT 250 : ~200 ms de plus avant le menu, réseau
// muet pendant le téléchargement). Même module, même import : `faul()` le
// retrouve chargé. Un échec ici se tait — le rendu le refera, sous sa barrière.
let appVorgeladen = false;
// R3.5.5 · EXT-27 — Schalter `ma_schlank` (lib/maSchlank.js) : bei AN entscheidet der Merker der letzten Rolle, was
// vor dem Profil vorlädt (App, der MA-Einstieg, ohne Merker nichts). Schalter AUS : genau wie bisher.
const appVorladen = () => { if (appVorgeladen) return; appVorgeladen = true; if (MA_SCHLANK_AN && vorladenZiel() !== "app") { appVorgeladen = false; if (vorladenZiel() === "ma") maVorladen(); return; } unterwegs(import("./legacy/App.jsx").catch(() => {})); };
const MaSchlank = faul(() => import("./ma/MaSchlank.jsx"), { warte });
let maVorgeladen = false;
// K3-BOOT 29.10. (Befund Staging #35 6485009356 : warm AN langsamer als AUS) : bei AN startete die volle App erst,
// wenn die Schale gemountet war (MaSchlank.jsx → ladeApp), und löste sie dann über einen zweiten Suspense ab —
// seriell hinter Profil und Schale. Jetzt lädt sie mit der Schale (`App.vorladen()`, ohne Suspense) ; ist sie
// beim Profil schon da (warm : HTTP-Cache), nimmt die Weiche gleich App. Kalt bleibt es bei der Schale.
let appBereit = false;
const maVorladen = () => { if (maVorgeladen) return; maVorgeladen = true; import("./ma/MaSchlank.jsx").catch(() => {}); unterwegs(App.vorladen().then(() => { appBereit = true; }, () => {})); };
/** Nach dem Profil : die Rolle merken ; bei AN den richtigen Einstieg vorladen. */
const maSchlankNachProfil = (role) => { letzteRolleMerken(role); weltGewaehlt(null); if (MA_SCHLANK_AN) (maSchlankFuer(role) ? maVorladen : appVorladen)(); };

// 26.10.2026 — la maison ne parle plus qu'allemand : plus de choix de langue ici
// (ni `langueInitiale`, ni sélecteur). La clé d'appareil `LOGIN_SPRACHE_KEY` reste
// déclarée (filet du vidage de cache), mais plus rien ne la lit ni ne l'écrit.

// ============================================================
//  05.09.2026 · S57 — LA MÉMOIRE DE L'APPAREIL, POUR LE TUNNEL.
//
//  Le rangement seul vit ici, à côté de la langue et pour la même raison :
//  c'est de la plomberie de navigateur. LES RÈGLES, elles, sont dans
//  `lib/profil-laden.js` — un test les lit sans localStorage ni DOM.
//  Ce qui est gardé : un rôle DÉJÀ lu, et le `user.id` qui l'a lu. Rien
//  d'autre — aucun jeton n'a jamais transité par ici.
// ============================================================
const CLE_PROFIL = PROFIL_OFFLINE_KEY;
function profilMerken(benutzerId, profil) {
  try {
    const w = merkbaresProfil(benutzerId, profil);
    if (w) localStorage.setItem(CLE_PROFIL, JSON.stringify(w));
  } catch { /* stockage refusé : on démarrera en ligne, comme avant */ }
}
function profilErinnert(benutzerId) {
  try { return gemerktesProfil(JSON.parse(localStorage.getItem(CLE_PROFIL) || "null"), benutzerId); }
  catch { return null; }
}
function profilVergessen() {
  try { localStorage.removeItem(CLE_PROFIL); } catch { /* rien à oublier */ }
}
// 14.10.2026 · URGENCE — LE MONDE CHOISI À LA PORTE (Mitarbeiter / Disposition).
// Même plomberie que le profil ci-dessus ; la règle est dans lib/profil-laden.js
// (`merkbareWelt`, `gemerkteWelt`). Un verrou, effacé à chaque départ.
const CLE_WELT = ANMELDE_WELT_KEY;
function weltMerken(email, welt) {
  try {
    const w = merkbareWelt(email, welt);
    if (w) localStorage.setItem(CLE_WELT, JSON.stringify(w)); else localStorage.removeItem(CLE_WELT);
  } catch { /* stockage refusé : la page garde le choix en mémoire (weltRef) */ }
}
function weltErinnert(email) {
  try { return gemerkteWelt(JSON.parse(localStorage.getItem(CLE_WELT) || "null"), email); }
  catch { return null; }
}
function weltVergessen() {
  try { localStorage.removeItem(CLE_WELT); } catch { /* rien à oublier */ }
}
function netzDa() {
  try { return navigator.onLine; } catch { return undefined; }
}

// ============================================================
//  14.10.2026 — L'APPAREIL PARTAGÉ : DEUX COMPTES, UN SEUL ONGLET.
//
//  Le client RETIENT les refus de droit du serveur (« Keine Berechtigung »,
//  42501) pour ne pas les redemander à chaque geste : c'est la règle posée en
//  urgence le 13.10, après huit refus en quelques minutes sur le compte d'un
//  salarié. Ce souvenir vivait dans le module de la paie — donc aussi
//  longtemps que la PAGE, et non aussi longtemps que la session.
//
//  CE QUE ÇA COÛTAIT. Un salarié se déconnecte, une Verwaltung se connecte
//  dans le même onglet, sans rechargement : le drapeau du premier était
//  encore levé, et la Verwaltung — qui a pourtant `mitarbeiter.write` — ne
//  mettait plus à jour une seule ligne `mitarbeiter`. Rien n'était perdu (le
//  bloc `app:stammdaten` part toujours, et c'est lui que les écrans lisent),
//  mais les lignes vieillissaient en silence jusqu'au prochain rechargement.
//
//  LE COMPTE EST ANNONCÉ LÀ OÙ LA SESSION ARRIVE, et nulle part ailleurs : au
//  premier `getSession()` et à chaque événement de la bibliothèque, dans le
//  MÊME tour synchrone — donc toujours avant que `App` soit monté et qu'une
//  première lecture des Stammdaten parte. La porte (`lib/recht-gedaechtnis.js`)
//  ne vide la mémoire que sur une identité DIFFÉRENTE : le rafraîchissement du
//  jeton, toutes les heures pour le même homme, ne lui fait rien, et un départ
//  (compte nul) non plus.
// ============================================================
const kontoVonSitzung = (s) => (s && s.user && s.user.id) || null;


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
/* 13.09.2026 — LE REMBOURRAGE S AJOUTAIT A LA HAUTEUR AU LIEU D Y TENIR.
   "min-height:100svh" sans "box-sizing:border-box" : la hauteur minimale vaut
   100svh POUR LE CONTENU, et le rembourrage vertical s ajoute par-dessus. La
   page debordait donc TOUJOURS d exactement ce rembourrage — et augmenter la
   marge du bas pour degager la mention legale aggravait le debordement au lieu
   de le reduire (mesure : 72 px a 800 px de fenetre). La regle mobile portait
   deja le remede, plus bas ; la regle de base l ignorait. */
.jg-wrap{box-sizing:border-box;min-height:100vh;min-height:100svh}
/* Vidéo de fond : couvre tout l'écran (desktop + mobile), sans son, en boucle. */
.jg-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:0}
/* Onglets Disposition / Mitarbeiter (choix cosmetique — les droits viennent du compte) */
.jg-tabs{display:flex;gap:6px;margin-bottom:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:4px}
.jg-tab{flex:1;min-height:44px;padding:10px 8px;border:none;border-radius:9px;background:transparent;color:#B9C4D2;font-weight:800;font-size:var(--fs-md);cursor:pointer;font-family:inherit;transition:all .15s}
.jg-tab.on{background:linear-gradient(135deg,#D4BC85,#B99A56);color:#12253D;box-shadow:0 6px 16px rgba(185,154,86,.3)}
.jg-link{display:block;width:100%;min-height:44px;padding:8px 0;background:none;border:none;color:#AEB9C6;font-size:var(--fs-sm);font-weight:700;text-decoration:underline;cursor:pointer;font-family:inherit;margin-top:4px}
.jg-link:hover{color:#fff}
/* 12.09.2026 — mention legale obligatoire (par. 5 DDG). Le lien doit rester
   atteignable AVANT toute connexion : c est une page statique servie par
   Cloudflare (public/impressum.html), donc une vraie navigation, pas une
   route React. Cible tapable 44 px comme tout ce qui se touche ici. */
.jg-recht{display:inline-block;min-height:44px;line-height:44px;padding:0 10px;color:rgba(255,255,255,.62);font-size:max(12px,var(--fs-xs));font-weight:700;text-decoration:underline;text-underline-offset:3px}
/* 13.09.2026 — 44 px est une cible TACTILE, pas une hauteur de ligne.
   Sur un ecran a souris, ces deux liens coutaient 44 px de hauteur pour rien,
   et poussaient la mention legale sous le bord de la fenetre (mesure : bas de
   ligne a -9 px sur une fenetre de 800 px). Le doigt garde ses 44 px ; la
   souris, qui vise au pixel, n'en a pas besoin. */
@media (pointer:fine){.jg-recht{min-height:30px;line-height:30px}}
.jg-recht:hover{color:#fff}
/* 24.09.2026 — la page d installation (public/download/index.html) : un lien de
   plus au pied, comme les deux pages legales. Il reste visible AUSSI dans l app
   deja installee (Proprietaire, 24.09 : « sur la version mobile je ne vois pas App
   installieren ») : on y partage le lien et le QR code, on y prend le programme
   pour le PC. La page reconnait l app installee et le dit. Sur un telephone,
   la mention et les liens vivent SOUS la carte comme sur un ecran d ordinateur
   (voir le bloc 560 px) ; le double du pied de carte est parti le 24.09. */
/* 05.09.2026, coquille premium — LES SIX ETATS SUR LA PORTE D'ENTREE (langue §7).
   L'anneau de focus manquait sur TOUT cet ecran — onglets, champs, bouton
   d'envoi, lien, langue, oeil du mot de passe : on y tabulait a l'aveugle, et
   c'est le premier ecran de l'app. 2 px, offset 2 px, dore de la maison.
   L'ecrasement et l'etat eteint suivent : opacite, jamais pointer-events nu. */
.jg-tab:focus-visible,.jg-btn:focus-visible,.jg-link:focus-visible,
.jg-inp:focus-visible,.jg-eye:focus-visible{outline:2px solid #D4BC85;outline-offset:2px}
.jg-btn{transition:filter .17s cubic-bezier(.2,.7,.3,1),transform .17s cubic-bezier(.2,.7,.3,1)}
.jg-btn:active:not(:disabled){transform:scale(.98)}
.jg-btn:disabled{cursor:not-allowed}
.jg-link:disabled{opacity:.45;cursor:not-allowed}
.jg-tab:active{transform:scale(.98)}
.jg-eye{border-radius:10px;transition:opacity .17s cubic-bezier(.2,.7,.3,1)}
.jg-eye:hover{opacity:1}
@media(max-width:560px){
  .jg-root{overflow-x:hidden!important;overflow-y:auto!important}
  /* 24.09.2026 — Proprietaire : « le cadre du panel login est surdimensionne en
     version mobile ». Une seule echelle sur un telephone : marges de 20 px,
     carte de 340 px au plus et 16 px de rembourrage, logo et titre mesures,
     et la mention avec ses trois liens SOUS la carte, petits, comme sur un
     ecran d ordinateur (la carte les portait, d ou sa hauteur). La ligne
     d explication sous le bouton (jg-hinweis) se tait ici : les deux champs se
     nomment deja. Ne pas citer son texte dans ce commentaire : le banc K-1828
     cherche sa PREMIERE occurrence dans le fichier pour lire sa couleur. Le
     selecteur de langue prend la forme de pastille de la page /download. */
  .jg-wrap{box-sizing:border-box;width:100%;min-height:100svh!important;padding:max(20px,env(safe-area-inset-top)) 20px max(16px,env(safe-area-inset-bottom))!important}
  .jg-wrap>img{width:min(150px,40vw)!important;margin-bottom:10px!important}
  .jg-wrap>h1{max-width:100%;font-size:clamp(34px,9.6vw,42px)!important;line-height:.98!important;letter-spacing:-1.2px!important}
  .jg-wrap>p:first-of-type{margin:10px 0 2px!important;font-size:var(--fs-lg)!important}
  .jg-wrap>p:nth-of-type(2){margin:0 0 18px!important;font-size:var(--fs-sm)!important}
  .jg-wrap>form{box-sizing:border-box;width:100%!important;max-width:340px!important;padding:16px!important;border-radius:22px!important;box-shadow:0 24px 60px -24px rgba(0,0,0,.7)!important}
  .jg-tabs{margin-bottom:12px}
  .jg-inp{box-sizing:border-box;width:100%}
  .jg-hinweis{display:none}
  .jg-desktop-credit{margin-top:14px!important}
  /* 04.09.2026 · ronde RESPONSIVE (coquille) — loi du pouce L2 : sur un
     telephone, TOUT ce qu on touche sur cet ecran fait au moins 44 px.
     Les onglets, le lien « Passwort vergessen » et le selecteur de langue
     l avaient deja ; le champ et le bouton d envoi, non. */
  .jg-inp,.jg-btn{min-height:44px}
}
/* HOTFIX-ECRANS-MA 11.11 : sous 16 px, Safari (iPhone, iPad) zoome la page quand le doigt touche le champ (banc : HOTFIX-ECRANS-MA/outils/ecrans-ma.mjs, 15 px mesurés) ; au doigt sous 1024 px, 16 px. */
@media (pointer:coarse) and (max-width:1023.98px){.jg-inp{font-size:max(16px,1rem)!important}}
@media(max-width:350px){
  .jg-wrap{padding-left:9px!important;padding-right:9px!important}
  .jg-wrap>form{padding:15px!important;border-radius:16px!important}
  .jg-tab{padding-left:5px;padding-right:5px;font-size:var(--fs-sm)}
}
`;

export default function AuthGate() {
  const [session, setSession] = useState(undefined); const [sitzungStill, setSitzungStill] = useState(false); const sitzungNeu = useRef(null);   // W2 O02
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
  const [zustand, setZustand] = useState("laedt"); const [ladeGrundS, setLadeGrundS] = useState(null);   // K4-MA-SPINNER : der GRUND eines Lade-/Anmeldefehlers (lib/ladeWache.js#ladeGrund), sichtbar im Fehlerschirm
  const [versuch, setVersuch] = useState(0); useEffect(() => { if (versuch) karteNachholen(); }, [versuch]);   // « Erneut versuchen » relance l'effet ; 23.12 (C4-ABNAHME-3) : geklickt oder von K11 wiederholt, fragt es auch app_config sofort noch einmal
  // 14.10.2026 · URGENCE (Proprietaire, Wortlaut 550) — l'onglet n'est plus cosmétique :
  // celui qui est allumé, laissé ou choisi, LIE la session à son monde
  // (lib/profil-laden.js, « DEUX PORTES, DEUX MONDES »). La bannière jaune
  // (l'onglet en or) SUIT le choix : « Mitarbeiter » allumé d'avance — « n'enlève
  // pas ma bannière jaune » —, « Disposition » allumé dès qu'on le choisit
  // (« quand on choisit Dispo on doit aussi voir que le choix est sur
  // Disposition », Proprietaire, le même jour).
  const [mode, setMode] = useState("mitarbeiter");       // "mitarbeiter" | "disposition"
  const weltRef = useRef(null);                          // le choix de CETTE page, si le stockage le refuse
  const [welt, setWelt] = useState(null);                // le monde de la session en cours, posé AVEC le profil
  const [recovery, setRecovery] = useState(() => {
    const hash = window.location.hash || "";
    return ANKUNFT_MIT_EINLADUNG
      || hash.includes("type=invite") || hash.includes("type=recovery");
  });                                                     // arrivé via un lien « mot de passe oublié »
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [np, setNp] = useState(""); const [np2, setNp2] = useState("");   // nouveau mot de passe (mode recovery) ; M1.ba-08 (31 #14) : la répétition (ligne neutre : fichier compté par lignes)
  const [showPw, setShowPw] = useState(false);           // afficher / masquer le mot de passe
  const [err, setErr] = useState("");
  // 04.11.2026 : un lien d'e-mail déjà consommé (scanner de messagerie, second clic) arrive
  // avec `otp_expired` : l'écran le DIT au lieu d'afficher la connexion sans un mot.
  const [info, setInfo] = useState(() => { const a = ankunftGemerkt(); if (a.fehler && !a.art) ankunftVergessen(); return a.fehler && !a.art ? tt("Dieser Link ist abgelaufen oder wurde schon benutzt (manche E-Mail-Programme öffnen Links vorab). Gib unten deine E-Mail ein und tippe auf „Passwort vergessen?“ — du bekommst einen neuen Link.") : ""; });
  const [busy, setBusy] = useState(false);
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
  const abmeldungGewollt = useRef(false); const notausgangRef = useRef(false); useStartWiederholt({ session, sitzungStill, zustand, grund: ladeGrundS, profil: () => setVersuch((n) => n + 1), sitzung: () => { if (sitzungNeu.current) sitzungNeu.current(true); } }); useStartWache({ session, aktiv: !!(session && profile && zustand === "ok"), notausgang: notausgangRef, onAbmelden: () => signOut(), onZurAnmeldung: () => { notausgangRef.current = false; sitzungOertlichSchliessen(); profilVergessen(); weltVergessen(); weltRef.current = null; setWelt(null); startseiteBeiAbmeldung(); setInfo(tt(START_WACHE_TEXT)); setProfile(null); setZustand("laedt"); setSession(null); } });   // 05.11 URGENT (lib/startWache.js) : « wird geladen » sans fin sur une session INCERTAINE (entrée par la mémoire de l'appareil, jeton échu) → la porte, la session locale effacée ; session confirmée → « Abmelden » offert
  const sitzungWarDa = useRef(false); const startTor = useRef(null); const startSchluss = useRef(null);   // 15.11 : lib/sitzungStartTor.js
  // BUGS-947 · L16 #37 — POUR QUI LE PROFIL EN PLACE A-T-IL ETE LU.
  // Le `user.id` de la derniere session pour laquelle l'effet de chargement
  // est parti. Il distingue les deux evenements qui arrivent par la MEME
  // porte : le renouvellement de jeton (meme personne, toutes les heures) et
  // le changement de compte (une autre personne).
  const profilFuer = useRef(null);
  // S70 — l echeance du veilleur de la porte d entree (voir `login`). Un
  // `ref` : elle traverse le rendu sans le declencher, et l ecran doit
  // pouvoir l eteindre depuis la meme passe synchrone que la reponse.
  const anmeldeUhr = useRef(null);
  useEffect(() => () => clearTimeout(anmeldeUhr.current), []);
  // R3.5.5 · EXT-27 · H2 — die Maske steht, niemand ist angemeldet : der App-Chunk
  // (390 KB gz) lädt im Leerlauf, statt erst mit dem Token (boot-zeit 390 : ≈ 0,7 s).
  // Dasselbe import() wie appVorladen beim Token ; ein Fehler schweigt, der Rendu holt nach.
  useEffect(() => { if (session !== null) return undefined; return imLeerlauf(appVorladen, 1500); }, [session]);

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
    if (!startTor.current) startTor.current = sitzungStartTor({ schliessen: async () => { abmeldeGrundSetzen("inaktiv"); try { await startSchluss.current(); } finally { setInfo(tt("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.")); } } }); const leser = sitzungsLeser({ still: setSitzungStill, frist: () => sitzungWartefrist({ online: netzDa() }), lesen: () => supabase.auth.getSession().then(startTor.current.durch).then(({ data }) => {
      setZustand(zustandBeiNeuerSitzung); setSession(data.session);
      kontoMelden(kontoVonSitzung(data.session));
      if (data.session) sitzungWarDa.current = true; cacheIdentitaet(data.session && data.session.user && data.session.user.id); spiegelKontoPruefen(data.session && data.session.user && data.session.user.id);     // n°338 · W2 A04 · 14.10 — l'appareil partagé (kontoMelden, ligne au-dessus) ; C11 : la marque du miroir (lesen:spiegel_konto_marke, AUS)
    }) }); sitzungNeu.current = leser.lauf; leser.lauf();   // W2 O02 — échéance + « Erneut versuchen »
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      setZustand(zustandBeiNeuerSitzung); s = startTor.current.pruefen(s);   // 15.11 : tampon d'inactivité échu → la porte, sans démarrer l'app (lib/sitzungStartTor.js)
      setSession(s); setLadeGrundS(null);
      // 14.10 — l'appareil partagé. Dans le MÊME tour synchrone que
      // l'événement : les deux lignes au-dessus ne font que programmer un
      // rendu (React 18 diffère), donc rien n'a encore pu lire la mémoire des
      // refus quand on l'ajuste ici. Et la règle de transition garde sa place
      // de première instruction, que le banc n°165 ⑫ exige voisine de l'appel.
      kontoMelden(kontoVonSitzung(s)); cacheIdentitaet(s && s.user && s.user.id); anzeigeBeiKontowechsel(kontoVonSitzung(s));   // 05.11 PERF S2 (c) : un AUTRE compte arrive → son affichage, sans attendre le réseau (lib/ui-schrift.js) · W2 A04 — autre compte/départ : cache vidé ; jeton renouvelé : rien
      if (s) sitzungWarDa.current = true; spiegelKontoPruefen(s && s.user && s.user.id);                // n°338
      if (event === "PASSWORD_RECOVERY") setRecovery(true);
      // n°338 — le seul endroit où l'on sait DIRE pourquoi le formulaire
      // est revenu. On consomme les deux drapeaux (une expiration ne se
      // raconte qu'une fois) avant de décider de parler.
      if (event === "SIGNED_OUT") {
        // S57 — la mémoire hors ligne appartient à la SESSION qui l'a écrite.
        // Un départ, voulu ou subi, l'emporte : l'appareil suivant repart nu.
        profilVergessen(); startseiteBeiAbmeldung();   // 05.11 (Inhaber) : nach der Abmeldung immer erst die Startseite (lib/startAnsicht.js)
        weltVergessen(); weltRef.current = null; setWelt(null); spiegelVergessen(); kontoWerteVergessen(); kopfBasisVergessen();   // 14.10 — le monde part avec la session · 09.11 Audit K4 G32 (31 #3) : le miroir aussi, départ voulu OU subi (après un rechargement, werteKontoAngleichen ne voit plus l'ancien compte)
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
      profilVergessen(); startseiteBeiAbmeldung();   // 05.11 : Startseite (lib/startAnsicht.js) · S57 — même règle qu'au `SIGNED_OUT` : la session part, la mémoire aussi
      weltVergessen(); weltRef.current = null; setWelt(null); spiegelVergessen(); kontoWerteVergessen(); kopfBasisVergessen();   // 14.10 — et le monde choisi à la porte · 09.11 G32 : le miroir part avec la session morte (401)
      setSession(null); setProfile(null); setZustand("laedt"); cacheIdentitaet(null);   // W2 A04
      if (sagen === "abgelaufen") setInfo(tt("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an."));
    };
    window.addEventListener("josan:sitzung-tot", beiSitzungTot);
    return () => {
      sub.subscription.unsubscribe(); leser.ende();
      window.removeEventListener("josan:sitzung-tot", beiSitzungTot);
    };
  }, []);

  // ============================================================
  //  14.10.2026 · URGENCE (Proprietaire) — ② LA PORTE TIENT SON ONGLET.
  //
  //  Le rôle du compte ne se lit qu'APRÈS l'Anmeldung : on ne peut pas
  //  refuser avant. On refuse donc au premier instant où l'on sait — le
  //  profil lu (ou repris de l'appareil, S57) —, AVANT de le poser : le
  //  profil d'un compte refusé n'atteint jamais l'état, et `App` ne se
  //  monte pas (la branche de rendu redemande `weltZugang` par sûreté). Le refus est
  //  un départ VOULU, et il passe par la SEULE porte de départ du bouton
  //  « Abmelden » (`signOut`, n°338 : pas de troisième sortie dans cet
  //  écran) : la session tombe sur CET appareil seulement, le formulaire
  //  revient avec le motif, l'onglet refusé encore allumé (on passe à
  //  l'autre de la main), l'adresse et le mot de passe saisis. Une seule différence avec le bouton : pas de
  //  `pushAbmelden` — refuser un onglet ne désabonne pas le téléphone de
  //  son propriétaire.
  //  L'application appelle la même porte (`onWeltVerweigert`) quand un compte
  //  Disposition entré par « Mitarbeiter » n'a pas de fiche — elle seule
  //  connaît les fiches.
  // ============================================================
  const weltVerweigertText = (grund) => (grund === "keine_akte"
    ? tt("Dieses Konto ist mit keiner Mitarbeiter-Akte verknüpft. Bitte „Disposition“ wählen und erneut anmelden.")
    : tt("Dieses Konto hat keinen Zugang zur Disposition. Bitte „Mitarbeiter“ wählen und erneut anmelden."));
  const weltGrundRef = useRef(null);   // le motif d'un refus EN COURS — lu par `signOut`
  const weltVerweigern = async (grund) => {
    if (weltGrundRef.current) return;  // un refus est déjà en route : un seul départ
    weltGrundRef.current = grund || "kein_dispo";
    try { await signOut(); } finally { weltGrundRef.current = null; }
  };
  // Le monde de CETTE session, lu dans les gestes et les réponses — jamais au
  // rendu (le rendu lit l'état `welt`, posé avec le profil).
  const weltDerSitzung = (s, role) => {
    const em = s && s.user && s.user.email;
    return sitzungsWelt({ welt: gemerkteWelt(weltRef.current, em) || weltErinnert(em), role });
  };
  // Charge le profil (rôle) du compte connecté — SEULE source de vérité des droits
  useEffect(() => {
    if (!session) return;
    // ============================================================
    //  BUGS-947 · L16 #37 — L'APP TOURNAIT UN INSTANT AVEC LE PROFIL DE
    //  L'HOMME D'AVANT.
    //
    //  Cet effet commence par `if (!session) return;` et ne posait AUCUN
    //  `setProfile(undefined)` avant la lecture (il n'y en avait que sur les
    //  chemins d'erreur). `zustandBeiNeuerSitzung` conserve `ok` a dessein.
    //  Entre deux sessions — un autre compte se connecte dans le meme onglet,
    //  un appareil partage change de main — l'app tournait donc avec le role,
    //  les droits et le monde du PRECEDENT le temps d'un aller-retour serveur.
    //  Sur une application qui porte des salaires, c'est une fuite de droits.
    //
    //  ET POURQUOI ON NE REMET PAS SIMPLEMENT `undefined`. Le renouvellement
    //  de jeton passe par le MEME evenement, toutes les heures, en pleine
    //  session. Remettre `undefined` a chaque fois demonterait l'app sous les
    //  doigts de quelqu'un qui saisit — c'est le choix documente plus haut
    //  (« Un profil DEJA lu, lui, reste : on ne demonte pas l'app toutes les
    //  heures »), et il reste juste. On distingue donc les deux cas par le
    //  `user.id` : la MEME personne garde son profil, une AUTRE ne le voit
    //  jamais.
    // ============================================================
    //  ET ON NE TOUCHE PAS AU MONDE ICI — relecture de ma propre correction.
    //  Un premier jet ajoutait `setWelt(null); weltRef.current = null;`, par
    //  symetrie apparente avec les trois autres endroits qui oublient le
    //  monde. C'etait faux deux fois.
    //
    //  ① C'etait inutile : `gemerkteWelt(roh, email)` (lib/profil-laden.js)
    //     REFUSE deja un choix range sous un autre courriel. Le monde du
    //     compte precedent ne pouvait donc pas atteindre le suivant.
    //  ② Et c'etait NUISIBLE. Sur le chemin ordinaire d'un appareil partage —
    //     A se deconnecte, B se connecte — `profilFuer.current` porte encore
    //     l'identifiant de A, donc ce bloc part pour la session de B. Or la
    //     porte vient d'y ranger le choix d'onglet de B (`weltRef.current =
    //     merkbareWelt(email, mode)`, plus bas, AVANT l'appel d'auth). Le
    //     mettre a `null` detruisait ce choix-la. Quand le stockage est
    //     refuse — le cas meme pour lequel `weltRef` existe, c'est ecrit
    //     l.124 — `weltErinnert` ne peut pas le rattraper : `sitzungsWelt`
    //     retombait sur le monde du ROLE, et un compte qui avait choisi
    //     « Disposition » sans en avoir le droit passait de REFUSE
    //     (`kein_dispo`, decision du 14.10) a admis en « Mitarbeiter ».
    //     Mesure a l'appui dans le banc : une digue qui tombe.
    //
    //  Le profil et l'etat suffisent : c'est eux, et eux seuls, que l'app lit
    //  pour decider des droits.
    appVorladen(); if (letzteRolleLesen() === "mitarbeiter") maStartCodeVorladenBeimToken(); if (letzteRolleLesen() === "mitarbeiter") import("./ma/startKarte1225.js").then((m) => m.startKarteZeigen({ konto: session.user.id, profil: profilErinnert(session.user.id) })).catch(() => {});   // r3638 TEMPO Folge 3) : der Code der MA-Startansicht schon beim Token (nur Chunks, keine Daten)
    const werJetzt = (session.user && session.user.id) || null;
    if (profilFuer.current && werJetzt && profilFuer.current !== werJetzt) {
      setProfile(undefined); setZustand("laedt");
    }
    //  ET ON NE RETIENT QU'UNE IDENTITE CONNUE — la forme que le lot L08
    //  a fait circuler : « une garde de changement d'identite dont la
    //  valeur VIDE du discriminant passe pour une nouvelle identite ».
    //  Ici c'est l'autre bout du meme piege. `werJetzt` vaut `null` des que
    //  `session.user.id` manque — ce code s'en defend deja, donc il tient le
    //  cas pour possible. L'ecriture etait INCONDITIONNELLE : elle effacait
    //  alors le souvenir de A, et la personne suivante (B) n'obtenait plus
    //  son `setProfile(undefined)`, puisque la garde exige un `current`
    //  connu. Le trou est LATENT, pas vivant : `if (!session) return;` passe
    //  avant, donc une deconnexion ordinaire ne vient jamais ici. Mais la
    //  regle est posee dans CET ecran pour ne pas dependre de ce que ses
    //  appelants garantissent, et une session sans `user` la traversait.
    //  Ce qui est mesure plus haut ne bouge pas d'un caractere : la remise a
    //  `undefined` reste reservee a un AUTRE `user.id`.
    if (werJetzt) profilFuer.current = werJetzt;
    let cancel = false;
    let erledigt = false;            // un fait est tombé — le veilleur peut dormir
    let durchDenNotausgang = false; let sitzungTotGesehen = false;  // on est entré par la mémoire de l'appareil · K4-MA-SPINNER : 401/JWT gesehen, Ende der Sitzung noch nicht eingetreten
    // ============================================================
    //  05.09.2026 · S57 — LE VEILLEUR.
    //
    //  MESURÉ (S57, réseau coupé puis rechargement) : la lecture ci-dessous ne
    //  rend NI réponse NI rejet. Le `.catch` du n°339 attend un rejet qui ne
    //  vient pas ; l'écran tenait « Profil wird geladen … » sans fin. Un
    //  silence n'est pas un fait, mais un silence QUI DURE en est un — et
    //  c'est le seul que cette porte ne savait pas lire.
    //
    //  L'échéance ne ment sur rien : elle ne dit pas que le serveur a répondu,
    //  elle constate qu'il n'a rien dit. Alors, ou bien l'appareil se souvient
    //  du rôle de CE compte et on entre avec lui (le tunnel de Yılmaz), ou
    //  bien l'écran réseau — qui a un bouton et une porte de sortie.
    // ============================================================
    // PR-off-l-03 (11.11.2026, M2.p-off-l) : l'entrée par la mémoire de l'appareil, partagée par le veilleur
    // ET par l'échec de RÉSEAU de la lecture (plus bas). Rend le `ausgang` ; "offline_weiter" = traité ici.
    const ausDemGedaechtnis = () => {
      const gemerkt = profilErinnert(session.user.id); const ausgang = profilWacheAusgang({ sitzungTot: sitzungTotGesehen, gemerkt: profilNotausgang({ gemerkt }) === "offline_weiter" ? gemerkt : null });
      if (ausgang === "offline_weiter") {
        // 14.10 — le monde choisi à la porte vaut aussi dans le tunnel.
        const w = weltDerSitzung(session, gemerkt.role);
        const zugang = weltZugang({ welt: w, role: gemerkt.role });
        if (!zugang.ok) { weltVerweigern(zugang.grund); return ausgang; }
        durchDenNotausgang = true; notausgangRef.current = true;
        setWelt(w); setProfile(gemerkt); setZustand("ok");
      }
      return ausgang;
    };
    const uhr = setTimeout(() => {
      if (cancel || erledigt) return;
      erledigt = true;
      const ausgang = ausDemGedaechtnis();
      if (ausgang !== "offline_weiter") { setLadeGrundS(ausgang === "sitzung" ? "sitzung" : "server"); setProfile(null); setZustand("fehler"); }
    }, profilWartefrist({ online: netzDa() }));
    const fertig = () => { erledigt = true; clearTimeout(uhr); };
    // R3.3 perf P1 (27.10.2026) : la lecture des multi-profils part AVEC celle
    // du profil (avant : après elle, un aller-retour de plus avant le menu, banc
    // scripts/r33/boot-bank). Même requête, même usage : best-effort, attendue
    // plus bas à sa place d'avant ; un rejet n'est jamais orphelin.
    const breit = (async () => { if (!supabase.auth || typeof supabase.auth.getSession !== "function") return true; try { const r = await supabase.auth.getSession(); return !!(r && r.data && r.data.session); } catch { return false; } })().then((da) => (da ? supabase.from("profiles").select("role,drole,mitarbeiter_id,email,aktiv,droles").eq("id", session.user.id).maybeSingle().then((r) => r) : { data: null, error: { code: "PGRST301", message: "keine Sitzung im Client" }, status: 401 })); const altBasis = (r) => !!(r && r.error && (/^(42703|PGRST204)$/.test(String(r.error.code || "")) || /droles/.test(String(r.error.message || "")))); const drolesLesung = breit.then((r) => (altBasis(r) ? supabase.from("profiles").select("droles").eq("id", session.user.id).maybeSingle().then((x) => x, () => null) : r), () => null);   // K4-WELLE 30.10 (Audit 34 Nr. 6) : EINE Lesung (`.then((r) => r)` : le builder postgrest relance la requête à CHAQUE then — une promesse, une requête) für Profil UND droles (vorher zwei in derselben Welle) ; Basis ohne Spalte → die zwei Lesungen von vorher   · L-REFUS-2 (11.11, M2.zero-authgate) : le client a perdu la session (refresh refusé) alors que l'état la tient encore → AUCUNE lecture anon (42501 en prod) ; le refus local suit la voie du 401 (sitzungTotMelden : un refresh, sinon départ propre)
    breit.then((r) => (altBasis(r) ? supabase.from("profiles").select("role,drole,mitarbeiter_id,email,aktiv").eq("id", session.user.id).maybeSingle() : (r && r.data && typeof r.data === "object" ? { ...r, data: Object.fromEntries(Object.entries(r.data).filter(([k]) => k !== "droles")) } : r)))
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
        if (istSitzungTot(error, status)) { sitzungTotGesehen = true; sitzungTotMelden(); return; }   // K4-MA-SPINNER : KEIN fertig() — endet die Sitzung nicht (schon gemeldet, Refresh « gelungen » und wieder 401, Refresh hängt), spricht der Veilleur
        const erg = profilLadeErgebnis({ error, data });
        if (erg.zustand === "ok") maStartVorladen(data && data.role); if (erg.zustand === "ok") rechteWecken();   // r3638 TEMPO Folge 3) : die schlafende MA-Rechte-Lesung (20-M7) startet mit den Daten, nicht nach ihnen   // R3.5.5 EXT-27 H6 : les écrans « Heute » du MA partent avec le profil (lib/maStartVorladen.js)
        if (erg.zustand === "ok") maSchlankNachProfil(data && data.role); if (erg.zustand === "ok") faulVorladen(); if (erg.zustand === "ok") oeffnungVorab(data);   // LENTEUR B-1 : les 14 écrans faul au repos (hors ligne)   // R3.5.5 EXT-27 : Schalter ma_schlank   // R3.5.5 EXT-27 H6 : les écrans « Heute » du MA partent avec le profil (lib/maStartVorladen.js)
        if (erg.zustand !== "ok") {
          fertig();
          // S57 — SIX HEURES SOUS TERRE NE DOIVENT PAS TE METTRE DEHORS. Si
          // l'on est déjà entré par la mémoire de l'appareil, un échec de
          // lecture qui arrive en retard ne démonte pas l'app : il ne dit
          // rien du compte (n°57), et l'homme est au milieu d'une saisie.
          // Un « kein_profil », lui, est une RÉPONSE du serveur : elle passe.
          if (erg.zustand === "fehler" && durchDenNotausgang) return;
          // PR-off-l-03 : réseau mort mais `navigator.onLine` vrai (Wi-Fi sans Internet) — la lecture tombe SANS
          // statut HTTP (postgrest : status 0) avant l'échéance du veilleur : la mémoire de l'appareil est essayée
          // ici, comme en mode avion. Une RÉPONSE du serveur (statut ≥ 1, « kein_profil ») passe telle quelle.
          if (erg.zustand === "fehler" && !(Number(status) > 0) && ausDemGedaechtnis() === "offline_weiter") { notausgangRef.netzTot = true; return; }
          setLadeGrundS(erg.zustand === "fehler" ? ladeGrund(error, status) : null);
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
          const r = await drolesLesung;
          if (r && !r.error && r.data && Array.isArray(r.data.droles) && r.data.droles.length) droles = r.data.droles;
        } catch { /* colonne absente : profil mono-rôle */ }
        fertig();
        if (!cancel) {
          const voll = kontoAusProfil(session.user.id, droles ? { ...data, droles } : data); // n°487 — le compte porte son id ; le pourquoi est chez `kontoAusProfil`
          // 14.10.2026 · URGENCE — ② l'onglet choisi à la porte est tenu ICI,
          // avant que le profil n'entre dans l'état : un compte refusé dans ce
          // monde ne voit jamais l'application.
          const w = weltDerSitzung(session, voll.role);
          const zugang = weltZugang({ welt: w, role: voll.role });
          if (!zugang.ok) { weltVerweigern(zugang.grund); return; }
          // S57 : c'est ICI, et seulement ici, que l'appareil apprend le rôle —
          // sur une lecture RÉUSSIE, sous le `user.id` qui l'a obtenue.
          profilMerken(session.user.id, voll);
          setWelt(w); setProfile(voll); setZustand("ok"); notausgangRef.current = false;
        }
      })
      // Un rejet (fetch coupé) ne renvoie PAS `{error}` : il jette. Sans ce
      // catch l'écran restait bloqué sur « Profil wird geladen … » pour toujours.
      // S57 : et quand il ne jette NI ne répond, c'est le veilleur ci-dessus.
      .catch(() => {
        fertig();
        if (cancel || durchDenNotausgang) return;
        if (ausDemGedaechtnis() === "offline_weiter") { notausgangRef.netzTot = true; return; }   // PR-off-l-03 : un rejet (fetch coupé) est un échec de réseau
        setLadeGrundS("server"); setZustand("fehler");
        setProfile(null);
      });
    return () => { cancel = true; clearTimeout(uhr); };
  }, [session, versuch]); // eslint-disable-line react-hooks/exhaustive-deps -- 14.10 : `weltVerweigern` n'écrit que des setters et des refs ; le rejouer sur son identité relirait le profil à chaque rendu

  // ============================================================
  //  24.09.2026 — L APPAREIL DEJA ABONNE SE FAIT RECONNAITRE (chaine push,
  //  decision de Proprietaire). Un appareil abonne pendant la periode « kv »
  //  n etait inscrit nulle part, et rien ne le rappelait : seul un clic sur
  //  la carte du profil l aurait fait, et la carte, disant deja « aktiv »,
  //  n offrait plus ce clic. Trois secondes apres l entree (pour ne rien
  //  disputer au demarrage), le navigateur qui porte DEJA un abonnement le
  //  presente a la porte serveur ; rien n est demande a la personne. Le
  //  service worker previent aussi quand le service push a change l adresse
  //  (« push-abo-erneuert ») : la nouvelle est presentee aussitot.
  // ============================================================
  const pushAbgeglichen = useRef(null);
  useEffect(() => {
    const uid = session && session.user && session.user.id;
    if (zustand !== "ok" || !profile || !uid || !pushImSpiel()) return undefined;
    const abgleichen = () => import("./modules/notifications/push.js")
      .then((m) => m.pushAbgleich({ profilId: uid }), () => null);
    const uhr = pushAbgeglichen.current === uid ? null
      : setTimeout(() => { pushAbgeglichen.current = uid; abgleichen(); }, 3000);
    const hoere = (e) => { if (e && e.data && e.data.typ === "push-abo-erneuert") abgleichen(); };
    navigator.serviceWorker.addEventListener("message", hoere);
    return () => { if (uhr) clearTimeout(uhr); navigator.serviceWorker.removeEventListener("message", hoere); };
  }, [session, profile, zustand]);

  // ============================================================
  //  05.09.2026 · S70 — LA PORTE D ENTREE N AVAIT PAS DE FILET.
  //
  //  MESURE a l ecran (S70, voie 4) : temoin saisi, formulaire soumis et
  //  confirme, et l ecran RESTE sur le formulaire cinquante secondes — sans
  //  session ET SANS UNE PHRASE. Les trois hommes du recit ne sont jamais
  //  entres. Deux sorties de `signInWithPassword()` que ce `await` ne
  //  savait pas franchir (banc `agenten-szenario-s70-anmeldung-ohne-
  //  antwort`, client auth-js reel) :
  //    · elle REJETTE (magasin refuse pendant `_saveSession`, verrou d un
  //      autre onglet) — `setBusy(false)` n est jamais atteint : bouton
  //      « … » desactive, et `if (busy) return` interdit le second essai ;
  //    · elle NE REND JAMAIS RIEN (tunnel ouvert mais muet) — la
  //      bibliotheque n arme aucune echeance sur son `fetch`.
  //  Meme famille que les n°57, n°165, n°339 et S57, meme remede que le
  //  veilleur du S57 : on ne coupe rien (une connexion lente de chantier a
  //  le droit d aboutir — si la session arrive plus tard, l ecran change
  //  quand meme), on rend le formulaire et on nomme le silence. Aucun mot
  //  neuf : la phrase est celle que la maison dit deja dans les six langues
  //  pour « le serveur n a rien dit », et elle n accuse pas le mot de passe.
  // ============================================================
  const login = async (e) => {
    e.preventDefault();
    if (busy) return;   // no-reentry : un geste qui vole ne repart pas
    // 14.10.2026 · URGENCE — ① pas d'Anmeldung sans un onglet valable (garde : il
    // y en a toujours un d'allumé). Le choix est rangé AVANT la porte : la
    // session qui naît le trouve déjà.
    if (!weltGueltig(mode)) { setInfo(""); setErr(tt("Bitte zuerst „Mitarbeiter“ oder „Disposition“ wählen.")); return; }
    weltRef.current = merkbareWelt(email, mode); weltMerken(email, mode); if (startTor.current) startTor.current.anmeldung();   // 15.11 : une connexion fraîche efface le tampon d'inactivité (lib/sitzungStartTor.js)
    setErr(""); setInfo(""); setBusy(true);
    let antwortDa = false;
    clearTimeout(anmeldeUhr.current);
    anmeldeUhr.current = setTimeout(() => {
      if (anmeldeStilleAusgang({ antwortDa }) !== "freigeben") return;
      setBusy(false);
      setErr(anmeldeFehlerText(anmeldeStilleFehler()));
    }, anmeldeWartefrist({ online: netzDa() }));
    let anmeldeFehler;
    try { const r = await supabase.auth.signInWithPassword({ email: email.trim(), password: pw }); anmeldeFehler = (r && r.error) || null; }
    catch (ex) { anmeldeFehler = ex || new Error("Anmeldung fehlgeschlagen"); }
    antwortDa = true;
    clearTimeout(anmeldeUhr.current); anmeldeUhr.current = null;
    setBusy(false);
    if (anmeldeFehler) setErr(anmeldeFehlerText({ status: anmeldeFehler.status, name: anmeldeFehler.name, code: anmeldeFehler.code, message: anmeldeFehler.message })); else setPw("");   // Z5 23.12 : le mot de passe ne reste pas derrière la porte — après 25 min sans geste (ou « Abmelden »), un seul appui rouvrait la session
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
  // ============================================================
  //  24.09.2026, DÉCISION DE PROPRIETAIRE : « Abmelden » FERME L'APPAREIL
  //  COURANT, PAS LE COMPTE.
  //
  //  L'appel partait sans argument. `@supabase/auth-js` 2.110.2 prend alors
  //  la portée `global` (GoTrueClient `signOut(options = { scope: 'global' })`,
  //  sa propre documentation le signale en avertissement) : le serveur
  //  révoque TOUTES les sessions du compte, sur tous les appareils. Un clic
  //  sur un téléphone de chantier mettait dehors le même compte au bureau ;
  //  c'est ce qui a fait tomber la session master de la campagne du bloc BE
  //  en plein tour.
  //
  //  `{ scope: "local" }` ne change rien d'autre, lu dans `_signOut` : la
  //  requête part toujours (`POST /logout?scope=local`, le serveur révoque
  //  CETTE session), puis `_removeSession()` retire les mêmes clés
  //  (`sb-…-auth-token`, `-code-verifier`, `-user`) et émet le même
  //  `SIGNED_OUT`, que le gestionnaire du n°338 consomme comme avant. Seule
  //  la portée `others` saute ce retrait ; elle n'est employée nulle part.
  //  Les échecs (401, 403 et 404 ignorés, rejet, `{ error }` rendu) suivent
  //  le même chemin qu'en global : les filets ci-dessous restent justes.
  //
  //  Ce que « appareil courant » veut dire au juste : la SESSION de ce
  //  navigateur (le `session_id` de son jeton). Deux onglets du même
  //  navigateur la partagent et partent ensemble ; selon le système, l'app
  //  installée et le navigateur d'un même téléphone la partagent ou en
  //  tiennent deux. Et une session révoquée ne se voit pas tout de suite
  //  dans la base : son jeton d'accès y reste accepté jusqu'à son échéance
  //  (docstring de `signOut` dans auth-js ; une heure avec le réglage par
  //  défaut du projet). Seul `GET /auth/v1/user` le dit sur-le-champ : 200
  //  si la session vit, 403 `session_not_found` si elle a été révoquée.
  //
  //  Toutes les portes qui appellent cette fonction sont des départs de la
  //  personne elle-même : « Abmelden » dans l'app (et `onHome` des écrans
  //  sans retour), l'écran réseau, l'écran « Konto noch nicht
  //  freigeschaltet » (compte sans rôle ou désactivé) et « Abbrechen » du
  //  formulaire de mot de passe. La seule sortie globale de cet écran est
  //  celle du nouveau mot de passe (`setNewPassword`), voulue telle. Aucune
  //  « Auf allen Geräten abmelden » n'existe dans l'app.
  //  Preuve : src/__tests__/abmelden-nur-dieses-geraet.test.js.
  // ============================================================
  // 03.09.2026 — la valeur initiale n'est jamais lue (les deux branches
  // assignent) : on la déclare sans elle (no-useless-assignment).
  const signOut = async () => {
    // 14.10.2026 · URGENCE — un refus d'onglet (`weltVerweigern`) passe par ici : il dit son motif.
    const weltGrund = weltGrundRef.current;
    if (weltGrund) { setInfo(""); setErr(weltVerweigertText(weltGrund)); }   // l'onglet refusé reste allumé : on passe à l'autre de la main
    // ----------------------------------------------------------
    //  24.09.2026 — LE PUSH PART AVEC LA PERSONNE (chaine push, decision
    //  de Proprietaire). Rien ne liberait l appareil au depart : les avis du
    //  compte d avant, sa paie comprise, continuaient d arriver sur le
    //  telephone que le suivant tenait en main. La ligne serveur part PENDANT
    //  que la session vit encore (donc AVANT tout le reste), puis
    //  l abonnement du navigateur. Borne a 2,5 s : un depart ne s attarde
    //  jamais sur le push. Sans cle VAPID dans le build ni service worker,
    //  rien n est tente, et rien n attend.
    // ----------------------------------------------------------
    //  05.11.2026 · E5 (AUD G30) : une fermeture pour INACTIVITÉ n'est pas un
    //  départ de la personne — son téléphone reste abonné (lib/abmeldeGrund.js).
    const inaktiv = abmeldeGrundNehmen() === "inaktiv";
    if (pushImSpiel() && !weltGrund && !inaktiv) {
      await Promise.race([
        import("./modules/notifications/push.js").then((m) => m.pushAbmelden(), () => null),
        new Promise((fertig) => setTimeout(fertig, 2500)),
      ]);
    }
    profilVergessen();                 // S57 — un départ voulu efface aussi la mémoire hors ligne
    weltVergessen(); weltRef.current = null; setWelt(null);   // 14.10 — et le monde choisi à la porte
    // L6 · 01.10.2026 (concept LN digital §8) — la Mappe du jour gardée pour
    // unterwegs part avec la personne. La FILE des gestes, elle, reste : une
    // signature que le serveur n'a pas vue ne se jette pas à la déconnexion
    // (doctrine B) ; elle porte son compte et ne repart que sous lui.
    mappeVerwerfen();
    // ----------------------------------------------------------
    //  BUGS-947 · L16 X9 — LA DEMONSTRATION SURVIVAIT A LA DECONNEXION.
    //  Ce depart nettoyait la memoire hors ligne, le monde, la Mappe et tous
    //  les `josan_drole*` — mais jamais `josan_demo`, que seul `setDemoMode`
    //  (legacy/App.jsx) ecrit et efface. Le Mitarbeiter suivant, dans le MEME
    //  onglet, arrivait donc en mode demonstration : il voyait des donnees
    //  d'exercice en croyant voir les siennes, et ses gestes ne partaient
    //  nulle part. Sur un appareil de chantier qui passe de main en main,
    //  c'est la journee de quelqu'un qui disparait.
    //
    //  L'ORDRE DE MISSION PART AVEC ELLE. `auftragSetzen` ecrit les DEUX
    //  clefs ensemble ; n'en effacer qu'une laisserait un ordre orphelin, relu
    //  au prochain demarrage dans le vrai monde. `ANGEBOTEN_KEY`, lui, reste :
    //  « le Tutorial a deja ete propose » est une memoire de l'APPAREIL, pas
    //  de la session.
    //
    //  ET POURQUOI CES DEUX LIGNES SONT *ICI*, AVANT L'ARMEMENT DU DRAPEAU,
    //  et non dans le `try` des `josan_drole*` plus bas — mesure du 16.10 :
    //  le cas ⑧ de `n338-die-abgelaufene-sitzung-schwieg.test.js` (lot L01)
    //  exige que l'armement du drapeau (la ligne qui le met a vrai — non
    //  recopiee ici : les bancs R23 COMPTENT ce litteral dans le fichier,
    //  et une explication qui le recopie devient un troisieme depart) tombe dans les **700
    //  caracteres** qui precedent chaque sortie d'authentification. Sur la base
    //  cet ecart valait **683** — 17 caracteres de marge. Mon premier jet
    //  posait ces deux lignes et leur explication APRES l'armement : l'ecart
    //  montait a 1865 et le banc d'un autre lot rougissait, alors que la
    //  propriete qu'il garde — « tout depart voulu arme le drapeau » — etait
    //  intacte. Les deux lignes sont donc passees AVANT l'armement : rien ne
    //  change a l'execution (tout est synchrone, aucun `await` entre les
    //  deux), et la fenetre du banc reste celle de la base.
    //  LE BANC EST FRAGILE PAR SA FORME, et c'est route a son proprietaire :
    //  une fenetre en CARACTERES casse au prochain commentaire ajoute la, par
    //  n'importe quel lot. Ce qu'il veut dire est un ORDRE, pas une distance.
    //  ET IL BALAIE LE TEXTE BRUT, commentaires compris : ce bloc-ci, en
    //  citant d'abord l'appel mot pour mot, a fabrique un TROISIEME site
    //  d'appel imaginaire et fait tomber son compte (« il doit y en avoir
    //  deux »). D'ou la periphrase ci-dessus. Le garde `b3-qualis`, lui,
    //  blanchit les commentaires avant de compter — c'est la bonne facon.
    // ----------------------------------------------------------
    try {
      sessionStorage.removeItem(DEMO_KEY);
      sessionStorage.removeItem(AUFTRAG_KEY); ankunftVergessen(); startseiteBeiAbmeldung();   // 04.11 : Abmelden oublie aussi l'arrivée par lien · 05.11 (Inhaber) : la reconnexion commence à l'accueil (lib/startAnsicht.js)
    } catch { /* sessionStorage indisponible : rien à nettoyer */ }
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
    try { const r = await supabase.auth.signOut({ scope: "local" }); abmeldeFehler = (r && r.error) || null; }
    catch (e) { abmeldeFehler = e || new Error("Abmelden fehlgeschlagen"); }
    if (abmeldeFehler) absichtFallenLassen(abmeldungGewollt); spiegelVergessen(); kontoWerteVergessen(); kopfBasisVergessen(); alleEntwuerfeLoeschen();   // SIM5 X14 — le miroir du serveur part avec son lecteur, APRÈS la sortie d'authentification : la fenêtre du n°338 (683/700) ne bouge pas
    // ----------------------------------------------------------
    //  05.09.2026 · S70 — ET LE DÉPART A VRAIMENT LIEU.
    //
    //  Rabaisser le drapeau (ligne ci-dessus) rendait la parole à la
    //  PROCHAINE expiration ; ça ne faisait pas sortir celui qui vient de
    //  cliquer. Quand `signOut()` échoue, il laisse la session EN MAGASIN
    //  (deux formes mesurées au banc `agenten-nachspiel-abmeldung-die-
    //  nicht-stattfand`) : aucun `SIGNED_OUT` n'arrive, `session` reste
    //  telle quelle — et comme les lignes du haut ont déjà posé
    //  `profile = undefined` / `zustand = "laedt"`, `authAnzeige` rend
    //  « laedt » : « Profil wird geladen … » POUR TOUJOURS, sans veilleur
    //  (celui du S57 vit dans l'effet `[session, versuch]`, qui n'a pas
    //  bougé). Pire : la session de l'homme d'AVANT est toujours sur
    //  l'appareil, et un rechargement le ramène.
    //  On fait donc ce que la porte a refusé de faire — retirer la session
    //  du magasin — puis on pose la session à terre nous-mêmes : l'écran
    //  de connexion revient, muet, comme il sied à un départ voulu.
    // ----------------------------------------------------------
    if (abmeldeFehler) { sitzungOertlichSchliessen(); setSession(null); } if (inaktiv) setInfo(tt("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an."));   // Z5 23.12 : 25 min sans geste — la porte dit pourquoi, app restée ouverte ou rechargée
  }; useEffect(() => { startSchluss.current = signOut; });   // 15.11 : la sortie, lue par lib/sitzungStartTor.js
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
    // BUGS-947 · S007-1 — LA PHRASE DE SUCCES SURVIVAIT A L ECHEC SUIVANT.
    // `setErr("")` nettoyait l erreur, jamais `info`. Apres un premier envoi
    // reussi (`setInfo(...)` plus bas), un second clic tombe sur le
    // rate-limit d auth : l ecran montrait alors les DEUX phrases cote a cote
    // — « une E-Mail a ete envoyee » et « trop de tentatives ». La personne
    // qui attend son lien lit la premiere et ne sait plus laquelle est vraie.
    // Les deux lignes se vident donc ENSEMBLE, avant la requete.
    setErr(""); setInfo(""); setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin });
    setBusy(false);
    if (error) setErr(zuruecksetzenFehlerText(error));   // M1.ba-08 11.11 : aucun mot de passe saisi — jamais « E-Mail oder Passwort falsch »
    else setInfo(tt(ZURUECKSETZEN_ANGEFORDERT));
  };
  const setNewPassword = async (e) => {
    e.preventDefault();
    // 12.09.2026, audit de securite — le plancher etait a 6 caracteres, sur une
    // application qui porte des salaires, des titres de sejour et des arrets
    // maladie, et qui n a pas de second facteur. Six caracteres se cassent hors
    // ligne en quelques minutes. Dix est le plancher retenu.
    // ATTENTION : ce controle est celui de l ECRAN. Le vrai plancher est celui
    // du serveur (Supabase, Auth > Password minimum length). Tant qu il reste a
    // 6, un client forge contourne cette ligne. Les deux doivent bouger.
    if (np.length < 10) { setErr(tt("Passwort: mindestens 10 Zeichen.")); return; } const pruef = neuesPasswortPruefen(np, np2); if (pruef) { setErr(pruef); return; }   // M1.ba-08 (31 #14) : puis deux saisies identiques
    setErr(""); setBusy(true);
    const { data: neu, error } = await (async () => { const th = !session && ankunftTokenHash(); if (th) { const v = await supabase.auth.verifyOtp({ token_hash: th, type: ankunftGemerkt().art === "recovery" ? "recovery" : "invite" }); if (v.error) return v; } return supabase.auth.updateUser({ password: np }); })();   // HOTFIX 18.12 : le jeton du lien n'est échangé qu'ici, au clic (lib/ankunft.js)
    if (error) { setBusy(false); setErr(neuesPasswortFehlerText(error)); return; }   // M1.ba-08 (31 #6) : jamais « E-Mail oder Passwort falsch » sur un écran sans E-Mail
    // Sortie propre de la session "recovery" : on nettoie l'URL, on déconnecte,
    // puis l'utilisateur se reconnecte normalement avec son nouveau mot de passe.
    setRecovery(false); if (neu && neu.user && neu.user.email) setEmail(neu.user.email); setNp(""); setNp2(""); ankunftVergessen();   // Z5 23.12 : son adresse attend déjà à la porte · 04.11 : l'onglet oublie l'arrivée
    try { window.history.replaceState(null, "", "/");   /* 05.11 : nach dem neuen Passwort die Startseite */ } catch {}
    // 24.09.2026, DÉCISION DE PROPRIETAIRE (« Abmelden » : appareil courant) : CETTE
    // SORTIE-CI RESTE GLOBALE, ET LE DIT. Ce n'est pas le bouton « Abmelden »,
    // c'est la fin d'un changement de mot de passe (lien d'invitation ou de
    // réinitialisation). Qui réinitialise son mot de passe l'a perdu, ou craint
    // qu'un autre le connaisse : toute session ouverte avec l'ANCIEN mot de
    // passe, sur n'importe quel appareil, doit tomber avec lui. La portée était
    // déjà `global` (défaut de la bibliothèque) : rien ne change à l'effet, le
    // choix est seulement écrit ici au lieu d'être hérité d'un défaut. Le
    // rendre local serait une décision de droit, donc celle de Proprietaire.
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
    try { const r = await supabase.auth.signOut({ scope: "global" }); sortFehler = (r && r.error) || null; }
    catch (e) { sortFehler = e || new Error("Abmelden fehlgeschlagen"); }
    if (sortFehler) absichtFallenLassen(abmeldungGewollt);
    // S70 — BALAYAGE DE FAMILLE, suite : ce départ-ci non plus n'a pas lieu
    // quand la porte échoue. Sans ceci, la phrase « connecte-toi maintenant »
    // s'affiche par-dessus une session TOUJOURS ouverte, et l'écran repart
    // dans l'application au lieu du formulaire.
    if (sortFehler) { sitzungOertlichSchliessen(); setSession(null); }
    setBusy(false);
    // BUGS-947 · S007-2 — LA PHRASE DE SUCCES MENTAIT QUAND LA PORTE GLOBALE
    // AVAIT ECHOUE. La sortie est GLOBALE a dessein (decision de Proprietaire du
    // 24.09, ecrite plus haut) : qui reinitialise son mot de passe l a perdu,
    // ou craint qu un autre le connaisse, donc TOUTE session ouverte avec
    // l ancien mot de passe doit tomber avec lui. Quand `signOut({ scope:
    // "global" })` est rejete — verrou de navigateur tenu par un autre
    // onglet, reseau coupe, serveur muet — seules les lignes ci-dessus
    // tombent, et elles ne ferment QUE CET APPAREIL. Les sessions des autres
    // appareils restent ouvertes avec l ancien mot de passe, et l ecran
    // disait quand meme « Passwort gesetzt » tout court : la personne repart
    // en croyant avoir referme toutes les portes. Elle est desormais
    // prevenue, et ce qui lui reste a faire est nomme.
    setInfo(sortFehler
      ? tt("Passwort gesetzt. Die Abmeldung auf anderen Geräten ließ sich nicht bestätigen: dort kann noch eine Sitzung mit dem alten Passwort offen sein.")
      : tt("Passwort gesetzt. Bitte melde dich jetzt mit deinem neuen Passwort an."));
  };

  // ============================================================
  //  05.09.2026 · S85 — LA COQUILLE SE TAISAIT SUR LE RÉSEAU.
  //
  //  MESURÉ à l'écran (S85, `page.setOfflineMode(true)` puis rechargement,
  //  session locale valide) : ni formulaire de connexion ni écran blanc — la
  //  promesse du S57 tient — mais le corps de la page ne dit QUE « Profil
  //  wird geladen … ». `OfflineLeiste` dit bien la coupure, seulement elle
  //  vit DANS `App`, qui n'est pas encore monté à cet instant : entre le
  //  démarrage et le profil, la coquille est seule, et elle était muette.
  //  Le bandeau et sa règle vivent dans `components/NetzBand.jsx`, montable
  //  et donc mesurable sans Supabase ni `App`.
  // ============================================================
  //  05.09.2026, coquille premium — LA MEME ATTENTE QUE DANS L'APP. Cet ecran
  //  est le tout premier que voit un homme qui rouvre l'app le matin, et c'etait
  //  un mot gris sur un aplat. Il prend le CIEL de l'ecran de demarrage (.boot,
  //  styles.js) : la coquille se reconnait d'un ecran a l'autre. Le mot ne
  //  change pas, la hauteur passe a 100svh (barre d'URL affichee : 100vh deborde
  //  sur un telephone), et le bandeau « Kein Netz » garde sa place au-dessus.
  const loadingScreen = (txt) => (<LadeWache key={txt} grund={ladeGrundS} onAbmelden={session ? signOut : null}>
    <StartBild text={txt}>
      <NetzBand />
    </StartBild>
    </LadeWache>
  );
  const sitzungStilleScreen = () => (<div style={{ minHeight: "100svh", background: "#0A1523", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, textAlign: "center", color: "#D8DFE9", fontFamily: "var(--jf)" }}><NetzBand schonGesagt /><div style={{ fontSize: 44 }}>📡</div><div style={{ fontWeight: 700, fontSize: "var(--fs-2xl)" }}>{tt("Keine Verbindung zum Server")}</div><div style={{ color: "#8A97A6", maxWidth: 360, fontSize: "var(--fs-lg)", lineHeight: 1.55 }}>{tt("Die Sitzung ließ sich noch nicht laden. Bitte Internet prüfen und erneut versuchen.")}</div><button onClick={() => { if (sitzungNeu.current) sitzungNeu.current(); }} style={{ marginTop: 8, padding: "11px 22px", minHeight: 44, border: "1px solid rgba(212,188,133,.5)", borderRadius: 12, background: "linear-gradient(135deg,#D4BC85,#B99A56)", color: "#12253D", fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }}>{tt("Erneut versuchen")}</button></div>);   // W2 O02 — la première lecture de session a dit son silence
  // 1) Session en cours de chargement
  if (session === undefined && sitzungStill) return sitzungStilleScreen(); if (session === undefined) return loadingScreen(tt("Lädt …"));   // W2 O02

  // 2) Retour d'un lien « mot de passe oublié » → définir un nouveau mot de passe
  if (recovery && (session || ankunftTokenHash())) return (
    <div className="jg-root" style={{ position: "relative", overflowX: "hidden", overflowY: "auto", background: "#0A1523", fontFamily: "var(--jf)" }}>
      <style>{CSS}</style>
      <ZugVideo aus={busy} className="jg-video" />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,16,28,.8) 0%, rgba(8,16,28,.72) 50%, rgba(8,16,28,.9) 100%)" }} />
      <div className="jg-wrap" style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "clamp(16px,3vh,32px) 20px clamp(32px,6vh,56px)", textAlign: "center" }}>
        <form onSubmit={setNewPassword} className="jg-in3" style={formStyle}>
          <div style={{ color: "#fff", fontWeight: 900, fontSize: "var(--fs-2xl)", marginBottom: 10 }}>{tt(ankunftGemerkt().art === "invite" ? "Willkommen bei Josan" : "Neues Passwort")}<div data-anker="passwort.regel" style={{ fontWeight: 400, fontSize: "var(--fs-md)", marginTop: 6 }}>{tt(ankunftGemerkt().art === "invite" ? "Wähle dein Passwort: mindestens 10 Zeichen." : "Mindestens 10 Zeichen.")}</div></div>
          <div style={{ position: "relative" }}>
            {/* 04.09.2026, règle (3) : accessibilité seule — le champ est déjà à la
                bonne mesure, mais son placeholder disparaît dès la première touche. */}
            <input className="jg-inp" aria-label={tt("Neues Passwort")} type={showPw ? "text" : "password"} placeholder={tt("Neues Passwort")} value={np} onChange={(e) => setNp(e.target.value)} required autoComplete="new-password" style={{ ...inp, paddingRight: 46 }} />
            <button type="button" className="jg-eye" onClick={() => setShowPw((s) => !s)} title={showPw ? tt("Passwort verbergen") : tt("Passwort anzeigen")} style={eyeBtn}>{showPw ? "🙈" : "👁"}</button>
          </div><input className="jg-inp" aria-label={tt("Passwort wiederholen")} type={showPw ? "text" : "password"} placeholder={tt("Passwort wiederholen")} value={np2} onChange={(e) => setNp2(e.target.value)} required autoComplete="new-password" style={inp} />{/* M1.ba-08 (31 #14) */}
          {err && <div style={errStyle}>{err}</div>}
          <button className="jg-btn" type="submit" disabled={busy} style={btnStyle(busy)}>{busy ? "…" : tt("Speichern")}</button>
          <button type="button" className="jg-link" onClick={signOut} title={tt("Ohne neues Passwort abmelden — einen neuen Link gibt es über „Passwort vergessen?“.")}>{tt("Abbrechen")}</button>
        </form>
      </div>
    </div>
  );

  // 3) Connecté → router selon le RÔLE DU COMPTE (profiles), DANS le monde choisi à la porte (14.10)
  if (session) {
    // n°165 : la règle d'affichage vit dans son module, lisible par un test
    // sans DOM ni Supabase. Elle n'accuse que sur un fait ÉTABLI.
    const zeigen = authAnzeige({ session, zustand, profil: profile });
    if (zeigen === "laedt") return loadingScreen(tt("Profil wird geladen …"));
    // La LECTURE a échoué : on ne sait rien du compte. Ne jamais accuser le
    // compte ni envoyer la personne appeler la Disposition pour rien.
    // 05.09.2026 (verificateur) — 100svh sur les deux ecrans-portes ci-dessous,
    // comme les deux ecrans d'attente voisins (l.569 et legacy/App.jsx l.1450) :
    // avec la barre d'URL deployee, 100vh depasse l'ecran visible et fait
    // defiler un ecran-porte qui tient pourtant en entier.
    if (zeigen === "netz") return (
      <div style={{ minHeight: "100svh", background: "#0A1523", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, textAlign: "center", color: "#D8DFE9", fontFamily: "var(--jf)" }}>
        <div style={{ fontSize: 44 }}>📡</div>
        <div style={{ fontWeight: 700, fontSize: "var(--fs-2xl)" }}>{ladeGrundS && ladeGrundS !== "server" ? tt(ladeWacheText(ladeGrundS)) : tt("Keine Verbindung zum Server")}</div>
        <div style={{ color: "#8A97A6", maxWidth: 360, fontSize: "var(--fs-lg)", lineHeight: 1.55 }}>{ladeGrundS && ladeGrundS !== "server" ? tt("Bitte erneut versuchen. Hilft das nicht: abmelden und neu anmelden.") : tt("Dein Konto ist in Ordnung — nur die Verbindung fehlt. Bitte Internet prüfen und erneut versuchen.")}</div>{geraetHaeltText() && <div role="status" data-testid="geraet-haelt" style={{ color: "#8A97A6", maxWidth: 360, fontSize: "var(--fs-lg)", lineHeight: 1.55 }}>{geraetHaeltText()}</div>}
        <div style={{ display: "flex", gap: 10, marginTop: 8, flexWrap: "wrap", justifyContent: "center" }}>
          <button onClick={() => { setProfile(undefined); setLadeGrundS(null); setZustand("laedt"); setVersuch((n) => n + 1); }} style={{ padding: "11px 22px", minHeight: 44, border: "1px solid rgba(212,188,133,.5)", borderRadius: 12, background: "linear-gradient(135deg,#D4BC85,#B99A56)", color: "#12253D", fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }}>{tt("Erneut versuchen")}</button>
          <button onClick={signOut} style={{ padding: "11px 22px", minHeight: 44, border: "1px solid rgba(255,255,255,.2)", borderRadius: 12, background: "rgba(255,255,255,.08)", color: "#fff", fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }}>{tt("Abmelden")}</button>
        </div>
      </div>
    );
    // n°165 : l'ACCUSATION exige un fait ÉTABLI — le serveur a répondu, et il
    // n'a pas de rôle pour ce compte (ou il le dit inactif). Elle n'est plus
    // jamais la branche par défaut : un profil absent SANS réponse du serveur
    // repasse par « laedt », jamais par « adresse-toi à la Disposition ».
    if (zeigen === "kein_zugang") return (
      <div style={{ minHeight: "100svh", background: "#0A1523", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16, padding: 24, textAlign: "center", color: "#D8DFE9", fontFamily: "var(--jf)" }}>
        <div style={{ fontSize: 44 }}>🔒</div>
        <div style={{ fontWeight: 700, fontSize: "var(--fs-2xl)" }} data-testid="kein-zugang-titel">{profile && profile.aktiv === false ? tt("Dieses Konto wurde deaktiviert") : tt("Konto noch nicht freigeschaltet")}</div>{/* M1.ba-08 11.11 (Audit K4 31 #10, geste « désactiver un compte ») : un compte DÉSACTIVÉ lisait « noch keiner Rolle zugeordnet … an die Disposition » — faux, et absurde pour une Disposition désactivée */}
        <div style={{ color: "#8A97A6", maxWidth: 340, fontSize: "var(--fs-lg)", lineHeight: 1.55 }}>{profile && profile.aktiv === false ? tt("Die Anmeldung ist für dieses Konto gesperrt. Ist das ein Irrtum, wende dich an den Administrator oder die Geschäftsführung.") : tt("Dieses Konto ist noch keiner Rolle zugeordnet. Bitte wende dich an die Disposition.")}</div>
        {/* 05.09.2026 (verificateur) — loi du pouce : ce bouton etait le seul
            des trois ecrans-portes a n'avoir pas recu son plancher de 44 px. */}
        <button onClick={signOut} style={{ marginTop: 8, padding: "11px 22px", minHeight: 44, border: "1px solid rgba(255,255,255,.2)", borderRadius: 12, background: "rgba(255,255,255,.08)", color: "#fff", fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }}>{tt("Abmelden")}</button>
      </div>
    );
    // Les DROITS viennent UNIQUEMENT du compte (profiles.role). 14.10.2026 ·
    // URGENCE : l'onglet choisi à la porte n'en donne aucun, il RESTREINT —
    // un compte refusé dans ce monde ne voit jamais l'application (l'effet
    // `weltZugang` ci-dessus le renvoie au formulaire).
    const sitzungWelt = sitzungsWelt({ welt, role: profile.role });
    if (!weltZugang({ welt: sitzungWelt, role: profile.role }).ok) return loadingScreen(tt("Lädt …"));
    startseiteBeiAnmeldung(profile.id);   /* 05.11 (Inhaber) : erste Ansicht nach jeder Anmeldung = Startseite, einmal je Anmeldung, vor dem Montieren (lib/startAnsicht.js) */ const Einstieg = schaleNehmen({ role: profile.role, konto: profile.id, appBereit }) ? MaSchlank : App;   // K4 29.10. : einmal Schale, bleibt Schale (kein Remount, lib/maSchlank.js)   // K3-BOOT 29.10. : App schon geladen (warm) → keine Schale   // R3.5.5 : Schalter ma_schlank (AUS : App, wie bisher)
    return <Einstieg account={profile} onSignOut={signOut} welt={sitzungWelt} onWeltVerweigert={weltVerweigern} />;
  }

  return (
    <div className="jg-root" style={{ position: "relative", overflowX: "hidden", overflowY: "auto", background: "#0A1523", fontFamily: "var(--jf)" }}>
      <style>{CSS}</style>
      {/* S85 — la porte aussi : sans réseau, aucun mot de passe ne passera.
          Le dire évite trois essais et l'accusation d'un compte innocent. */}
      <NetzBand />

      {/* Vidéo de fond (train sur voie ferrée) — muette, en boucle, autoplay ; poster affiché le temps du chargement */}
      <ZugVideo aus={busy} className="jg-video" />   {/* R3.5 : affiche d'abord, vidéo après 1,5 s, retirée dès la connexion (components/ZugVideo.jsx) */}

      {/* Fond animé navy/or (par-dessus la vidéo) */}
      <div className="jg-glow-rahmen" aria-hidden="true" style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}><div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 30% 30%, rgba(185,154,86,.20), transparent 45%), radial-gradient(circle at 75% 70%, rgba(49,89,138,.28), transparent 50%)", animation: "josanGlow 16s ease-in-out infinite" }} /></div>{/* 13.11 hotfix : la lueur bouge de ±8 % et grossit de 15 % ; hors de ce cadre elle débordait de .jg-root (24 px à 360, mesuré), débordement caché mais défilable au focus */}
      <div style={{ position: "absolute", inset: 0, background: "repeating-linear-gradient(100deg, rgba(185,154,86,.06) 0 2px, transparent 2px 46px)", animation: "josanRails 9s linear infinite", opacity: .7 }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(8,16,28,.68) 0%, rgba(8,16,28,.5) 42%, rgba(8,16,28,.86) 100%)" }} /><style>{CSS_DESIGN}</style><div className="jg-voile-links" aria-hidden="true" /><div className="jg-rahmen" aria-hidden="true" />   {/* 06.11 design : ≥1024 px, voile gauche (n’éclaircit jamais) ; liseré or sur tous les écrans */}

      {/* Contenu */}
      <div className="jg-wrap" style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "clamp(16px,3vh,32px) 20px clamp(32px,6vh,56px)", textAlign: "center" }}>
        <div className="jg-held"><LinienLogo farbe="gold" breite={260} animiert className="jg-in jg-marke" style={{ margin: "0 0 14px", filter: "drop-shadow(0 14px 24px rgba(0,0,0,.62)) drop-shadow(0 3px 6px rgba(0,0,0,.5))" }} />
        <h1 className="jg-in" style={{ margin: 0, lineHeight: .92, fontWeight: 900, letterSpacing: -2, color: "#fff", fontSize: "clamp(40px, 10.5vw, 84px)" }}>
          <span className="jg-gold" style={{ color: "#B99A56" }}>Josan</span> Cockpit
        </h1>
        <p className="jg-in2" style={{ color: "#C7D0DB", fontSize: "clamp(15px, 3.5vw, 19px)", fontWeight: 500, margin: "14px 0 3px", maxWidth: 480 }}>
          {tt("Willkommen zurück.")}
        </p>
        {/* 03.09.2026 — K-1828 : cette ligne etait #8A97A6. Mesuree au pixel sur ce qui
            est VRAIMENT peint (video + trois voiles semi-transparents, fond compose
            rgb(43,48,51)), elle rendait 4.49 pour un seuil de 4.5 a 12,5 px : sous le
            seuil, d'un cheveu, sur les trois largeurs. Le 5.30/6.17 qu'annoncait l'Œil
            etait calcule contre rgb(10,21,35), un fond jamais peint sous ce texte
            (defaut d'instrument K-1827). #AEBAC8 rend 6.77 contre le fond compose. */}
        <p className="jg-in2" style={{ color: "#AEBAC8", fontSize: "clamp(12.5px, 3vw, 14.5px)", fontWeight: 600, letterSpacing: .3, margin: "0 0 20px" }}>
          {tt("Planung · Sicherheit · Team — alles im Blick.")}
        </p><div className="jg-kopf"><span className="jg-kopf-datum">{(()=>{const d=new Date();const u=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const w=u.getUTCDay()||7;u.setUTCDate(u.getUTCDate()+4-w);const kw=Math.ceil(((u-Date.UTC(u.getUTCFullYear(),0,1))/864e5+1)/7);return d.toLocaleDateString("de-DE",{weekday:"long",day:"numeric",month:"long",year:"numeric"})+" · KW "+kw;})()}</span><span className="jg-kopf-pille"><i />{tt("Sichere Verbindung")}</span></div></div>

        <form data-anker="mitarbeiter-connexion" onSubmit={login} className="jg-in3" style={formStyle}>
          <div className="jg-tabs">
            <button type="button" className={"jg-tab" + (mode === "mitarbeiter" ? " on" : "")} data-welt="mitarbeiter" aria-pressed={mode === "mitarbeiter"} onClick={() => { setMode("mitarbeiter"); setErr(""); weltGewaehlt("mitarbeiter"); appVorladen(); }}>{tt("Mitarbeiter")}</button>
            <button type="button" className={"jg-tab" + (mode === "disposition" ? " on" : "")} data-welt="disposition" aria-pressed={mode === "disposition"} onClick={() => { setMode("disposition"); setErr(""); weltGewaehlt("disposition"); appVorladen(); }}>{tt("Disposition")}</button>
          </div>
          {/* 04.09.2026, règle (3) : les deux champs de l'écran d'accueil n'avaient
              QUE leur placeholder pour se nommer. Aucune reprise visuelle. */}
          <input className="jg-inp" aria-label={tt("E-Mail")} type="email" placeholder={tt("E-Mail")} value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="username" aria-invalid={err ? true : undefined} style={err ? { ...inp, ...nochmalRand } : inp} />
          <div style={{ position: "relative" }}>
            <input className="jg-inp" aria-label={tt("Passwort")} type={showPw ? "text" : "password"} placeholder={tt("Passwort")} value={pw} onChange={(e) => setPw(e.target.value)} required autoComplete="current-password" aria-invalid={err ? true : undefined} style={{ ...inp, ...(err ? nochmalRand : null), paddingRight: 46 }} />
            <button type="button" className="jg-eye" onClick={() => setShowPw((s) => !s)} title={showPw ? tt("Passwort verbergen") : tt("Passwort anzeigen")} style={eyeBtn}>{showPw ? "🙈" : "👁"}</button>
          </div>
          {err && <div role="status" style={nurVorlesen} data-anker="anmeldung.nochmal">{err}</div>}{/* 25.12.2026 (Chef) : kein Fehlertext bei der Anmeldung ; die Felder leuchten, der Knopf sagt « Erneut anmelden » */}
          {info && <div style={info === tt("Deine Sitzung ist abgelaufen. Bitte melde dich erneut an.") || info === tt(START_WACHE_TEXT) ? nurVorlesen : infoStyle} role="status">{info}</div>}{wartetVorAnmeldung() && <div style={{ ...infoStyle, color: "#F0DFB8", background: "rgba(185,154,86,.20)" }} data-anker="anmeldung-wartet">{tt(ANMELDUNG_TEXT)}</div>}{/* MA-3 24.12 (F2) */}
          <button className="jg-btn" type="submit" disabled={busy} style={btnStyle(busy)}>
            {busy ? "…" : err ? tt("Erneut anmelden") : tt("Anmelden")}
          </button>
          <button type="button" className="jg-link" disabled={busy} onClick={forgot}>{tt("Passwort vergessen?")}</button>
          {/* 03.09.2026 — K-1828 : cette ligne etait #7E8B9C, soit 3.27 contre le fond
              REELLEMENT compose sous elle (rgb(51,59,70)) pour un seuil de 4.5 a 12 px —
              il manquait 1.23. #C7D0DB rend 7.26 contre ce meme fond. */}
          <div style={{ color: "#C7D0DB", fontSize: "var(--fs-sm)", marginTop: 12, lineHeight: 1.5 }} className="jg-hinweis">
            {tt("Anmeldung mit E-Mail und Passwort.")}
          </div>
        </form>
        <div className="jg-desktop-credit" style={{ color: "rgba(255,255,255,.82)", fontSize: "var(--fs-sm)", marginTop: 6, textAlign: "center", letterSpacing: ".02em", textShadow: "0 1px 8px rgba(0,0,0,.6)" }}>
          © {new Date().getFullYear()} · Entwickelt von <span style={{ color: "#E8BE5C", fontWeight: 800, fontSize: "var(--fs-md)" }}>Romuald Wilfrid Nya</span>
          <div><a className="jg-recht" href="/impressum">{tt("Impressum")}</a><a className="jg-recht" href="/datenschutz">{tt("Datenschutz")}</a><a className="jg-recht jg-app" href="/download/">{tt("App installieren")}</a></div>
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
const nurVorlesen = { position: "absolute", width: 1, height: 1, margin: -1, padding: 0, border: 0, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" }, nochmalRand = { border: "1.5px solid #E8BE5C", boxShadow: "0 0 0 3px rgba(232,190,92,.22)" }; const infoStyle = { color: "#B9E6C8", background: "rgba(30,110,60,.30)", fontSize: "var(--fs-sm)", fontWeight: 600, padding: "9px 12px", borderRadius: 10, margin: "4px 0 10px" };
const btnStyle = (busy) => ({ width: "100%", padding: 14, marginTop: 8, border: "none", borderRadius: 12, background: "linear-gradient(135deg,#D4BC85,#B99A56)", color: "#12253D", fontSize: "var(--fs-lg)", fontWeight: 900, cursor: "pointer", opacity: busy ? .6 : 1, boxShadow: "0 8px 24px rgba(185,154,86,.35)" });

// 06.11.2026 · design : en fin de fichier pour ne décaler aucune ligne des registres (liens.mjs)
const CSS_DESIGN = `
/* 06.11.2026 · design (maquettes validées par Proprietaire, docs/DESIGN/logo-accueil/) —
   le trait or, « Josan » qui luit, le liseré or ; à partir de 1024 px, deux colonnes
   (marque à gauche, carte + crédit + liens juste dessous à droite). En dessous :
   une colonne centrée, comme avant. Rien n'est retiré, rien n'est éclairci. */
.jg-held{display:flex;flex-direction:column;align-items:center;width:100%}
.jg-marke svg{width:min(260px,62vw);height:auto}
.jg-gold{background:linear-gradient(100deg,#C29A4B 0%,#F3E3B8 35%,#D9B36A 55%,#A9823D 100%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:jgGlanz 7s ease-in-out infinite}
@keyframes jgGlanz{0%,100%{background-position:0% 0}50%{background-position:100% 0}}
.jg-rahmen{position:absolute;inset:10px;border:1px solid rgba(217,179,106,.24);border-radius:24px;pointer-events:none;z-index:1}
.jg-voile-links{display:none}
.jg-kopf{display:none}
@media(min-width:640px){.jg-rahmen{inset:18px;border-radius:28px}}
@media(min-width:1024px){
  .jg-voile-links{display:block;position:absolute;inset:0;pointer-events:none;background:linear-gradient(90deg,rgba(7,14,23,.72) 0%,rgba(7,14,23,.5) 38%,rgba(7,14,23,0) 64%)}
  .jg-wrap{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(360px,420px);grid-template-rows:auto auto;align-content:center;column-gap:clamp(40px,6vw,104px);max-width:1440px;margin:0 auto;padding:clamp(40px,7vh,88px) clamp(56px,6vw,104px)!important;text-align:left!important}
  .jg-held{grid-column:1;grid-row:1/3;align-self:center;align-items:flex-start}
  .jg-held .jg-marke{margin-left:-10px!important}
  .jg-held h1{font-size:clamp(64px,6.4vw,104px)!important}
  .jg-wrap>form{grid-column:2;grid-row:1;align-self:end;max-width:none!important}
  .jg-wrap{min-height:100svh;box-sizing:border-box}.jg-kopf{display:flex!important;position:absolute;top:clamp(34px,5vh,56px);left:clamp(56px,6vw,104px);right:clamp(56px,6vw,104px);justify-content:flex-start;gap:22px;align-items:center;font-size:var(--fs-sm);letter-spacing:.04em;color:rgba(255,255,255,.86);text-shadow:0 1px 3px rgba(0,0,0,.9)}.jg-kopf-pille{margin-left:auto;display:inline-flex;align-items:center;gap:8px;padding:7px 14px;border-radius:999px;background:rgba(10,20,32,.5);border:1px solid rgba(217,179,106,.35);font-weight:600;font-size:var(--fs-sm);letter-spacing:.04em;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}.jg-kopf-pille i{width:8px;height:8px;border-radius:50%;background:#5BD08A;box-shadow:0 0 8px #5BD08A}.jg-kopf-datum{padding-left:12px;border-left:2px solid rgba(217,179,106,.8);font-weight:600;letter-spacing:.03em;color:rgba(255,255,255,.86)}.jg-wrap>.jg-desktop-credit{position:absolute;left:0;right:0;bottom:clamp(30px,4.5vh,48px);margin:0!important;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;column-gap:0;white-space:pre-wrap;font-size:var(--fs-md)!important;color:rgba(255,255,255,.9)!important;text-shadow:0 1px 3px rgba(0,0,0,.9),0 0 16px rgba(0,0,0,.7)!important}.jg-wrap>.jg-desktop-credit>div{display:inline-flex;gap:4px;margin-left:18px;padding-left:18px;border-left:1px solid rgba(217,179,106,.45)}.jg-wrap>.jg-desktop-credit .jg-recht{color:rgba(255,255,255,.85);font-size:var(--fs-sm)}
}
@media(min-width:1440px){.jg-wrap{grid-template-columns:minmax(0,1fr) 460px!important;max-width:1520px!important}.jg-wrap>form{padding:30px!important}.jg-held .jg-marke svg{width:310px!important}.jg-held h1{font-size:94px!important}}
@media(min-width:1440px) and (min-height:1050px),(min-width:1860px) and (min-height:760px){.jg-wrap{zoom:1.12;min-height:calc(100svh / 1.12)!important}}@media(min-width:1440px) and (min-height:1200px),(min-width:2060px) and (min-height:850px){.jg-wrap{zoom:1.25;min-height:calc(100svh / 1.25)!important}}@media(min-width:1440px) and (min-height:1380px),(min-width:2290px) and (min-height:950px){.jg-wrap{zoom:1.4;min-height:calc(100svh / 1.4)!important}}@media(min-width:1440px) and (min-height:1650px),(min-width:2590px) and (min-height:1090px){.jg-wrap{zoom:1.6;min-height:calc(100svh / 1.6)!important}}@media(min-width:1440px) and (min-height:1950px),(min-width:2970px) and (min-height:1260px){.jg-wrap{zoom:1.85;min-height:calc(100svh / 1.85)!important}}
@media(min-width:1024px){.jg-kopf{position:fixed!important;top:38px!important;left:46px!important;right:46px!important;font-size:var(--fs-lg)!important}.jg-kopf-pille{font-size:var(--fs-lg)!important;padding:8px 16px!important}.jg-wrap>.jg-desktop-credit{position:fixed!important;font-size:var(--fs-lg)!important}.jg-wrap>.jg-desktop-credit span{font-size:var(--fs-lg)!important}.jg-wrap>form .jg-btn{font-size:var(--fs-xl)!important}.jg-wrap>.jg-desktop-credit .jg-recht{font-size:var(--fs-lg)!important}.jg-held p:first-of-type{font-size:var(--fs-2xl)!important}.jg-held p:nth-of-type(2){font-size:var(--fs-lg)!important}.jg-wrap>form .jg-link{font-size:var(--fs-lg)!important}.jg-wrap>form>.jg-hinweis{font-size:var(--fs-lg)!important;text-align:center;margin:6px 0 0!important;color:#D5DCE4!important}.jg-wrap>form .jg-inp{font-size:var(--fs-xl)!important}.jg-tabs button{font-size:var(--fs-lg)!important}}
@media(prefers-reduced-motion:reduce){.jg-gold{animation:none}}
@media(max-width:1023px){.jg-held p{text-shadow:0 1px 3px rgba(0,0,0,.9),0 0 14px rgba(0,0,0,.75)}.jg-voile-links{display:block;position:absolute;inset:0;pointer-events:none;background:linear-gradient(180deg,rgba(7,14,23,.42) 0%,rgba(7,14,23,.42) 48%,rgba(7,14,23,0) 72%)}}   /* tagline lisible sur la vidéo claire (≤1023 px) */
`;
