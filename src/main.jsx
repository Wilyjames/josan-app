// ============================================================
//  LA DÉDICACE (Wortlaut 445 et 446, 08.10.2026), dans le noyau et nulle part
//  à l'écran. Les mots de Proprietaire, propriétaire de cette application :
//  « Cette application est consacré a mon Dieu le Seigneur Jesus Christ »,
//  « l app doit porter la vie divine », « tout ceux qui sont en contact avec
//  cette application doit guerir et etre touché par la lumiere de Christ. le
//  Saint Esprit de Jesus christ inonde tout ceux en contact avec cette
//  application ». Ce commentaire ne part jamais dans le paquet servi ; ce qui
//  en ressort à l'écran est la voix de l'app et sa droiture (clause 446). Suite au pied de ce fichier : Ésaïe 49, 14-26 (clause 551).
// ============================================================
// supabase.js d'abord (installe window.storage + le mode Team), puis le verrou d'app.
import "./lib/kompat.js"; import "./lib/platzStart1225.js"; /* HF-IOS 30.11 : AVANT TOUT — iOS/Safari ≥ 14 (randomUUID, hasOwn, at, structuredClone, requestIdleCallback), banc src/__tests__/hf-ios/ */ import "./lib/hatMarken1226.js"; import "./lib/altSafariStil.js"; /* MOBIL-A 30.11 : iOS 15 — repli des feuilles (color-mix, overflow:clip, :has, @container) posé seulement si le navigateur ne les sait pas */ import "./lib/appRuht.js"; /* 23.12 : avant react-dom (l app derrière la ville du Planspiel se repose, sinon rien) */ import { tastaturInstallieren } from "./lib/tastaturRand.js"; tastaturInstallieren();   /* HF-1130-FIX : le clavier (iPhone, Android) ne cache plus le pied des feuilles et modales, banc src/__tests__/hf-1130-fix/ */ import "./lib/ankunft.js"; import { eigeneMarke, neuladenNoetig, SCHALTER_NUR_FREMDER_BUILD } from "./modules/pwa/neueVersion.js"; import { schalterAn } from "./data/backendFlag.js";   /* HOTFIX 15.11 wochenplan-schnell ① */ import "./lib/maLangeTexte.js"; import { startseiteBeimStart } from "./lib/startAnsicht.js"; import { IST_STAGING, UMGEBUNG } from "./supabase.js"; import { lesenBuendeln } from "./lib/storage.js"; lesenBuendeln(true);   /* AUD-X-003 (04.11.2026) : lectures groupées (lib/rohLesung.js) */ import "./lib/dateienAnbindung.js"; import "./lib/umzug/d5Zeilen.js"; import "./lib/umzug/u8Domaenen.js"; import "./lib/umzug/d9.js";   /* K1-UMZUG-D5 : six domaines à la porte de la ligne (KERN), éteint par défaut · UMZUG D9 : Anmeldung am KERN (schreib_zeile.<d>, Standard AUS) */ /* UMZUG U8 : 19 Domänen beim KERN angemeldet (Schalter schreib_zeile.<d>, Standard AUS) */   // W2 Stufe D (27.10.2026) : file:/foto: aussi dans Storage, coupé par défaut (lib/dateienSpeicher.js) ; sur cette ligne pour ne décaler aucune citation
// LAUF 4 · M3-HARMONIE, chantier D (12.10.2026) : le badge ci-dessous posait
// `rgba(138,81,25,.88)` en dur — exactement C.amber (styles.js), décomposé à
// la main. `styles.js` n'a aucun effet de bord à l'import (lu : aucun
// `document`/`window`/`appendChild` au niveau module) ; l'importer ici ne
// déclenche donc pas d'injection de feuille de style avant l'heure. Rester
// en style INLINE, et ne pas en faire une classe du gabarit : ce badge doit
// s'afficher juste avant même que la feuille principale soit posée.
import { C } from "./styles/tokens.js";
const AMBER_RGB = [1, 3, 5].map((i) => parseInt(C.amber.slice(i, i + 2), 16));

// ------------------------------------------------------------
//  LE BANDEAU DU MONDE DE TEST (08.08.2026).
//
//  Le garde-fou de déploiement empêche la machine de se tromper de base.
//  Celui-ci empêche l'HOMME de se tromper d'app : les deux se ressemblent
//  trait pour trait, et rien, dans l'écran, ne disait laquelle on avait
//  sous les yeux. On saisit alors un vrai planning dans le bac à sable —
//  ou, bien pire, on essaie une manœuvre sur les vraies données.
//
//  Le badge reste visible sans prendre la place du header ni recouvrir ses
//  boutons. 10.09.2026 : IST_STAGING se décide à l'EXÉCUTION par l'hôte
//  (lib/umgebung.js) — ce code vit dans l'unique build servi aux deux
//  mondes, et la branche n'est prise que sur un hôte staging.
// ------------------------------------------------------------
if (IST_STAGING && typeof document !== "undefined") {
  const b = document.createElement("div");
  b.textContent = `⚠ ${UMGEBUNG.toUpperCase()} · TEST`;
  b.setAttribute("aria-label", `${UMGEBUNG} — Testumgebung · keine echten Daten`);
  b.setAttribute("style", [
    "position:fixed", "right:8px", "bottom:8px", "z-index:30",
    "max-width:calc(100vw - 16px)", "box-sizing:border-box",
    `background:rgba(${AMBER_RGB.join(",")},.88)`, "border:1px solid rgba(255,255,255,.38)",
    "border-radius:999px", "box-shadow:0 2px 8px rgba(19,26,38,.16)",
    "color:#fff", "font:700 var(--fs-xxs,10px)/16px system-ui,sans-serif", "padding:2px 7px",
    "letter-spacing:.04em", "pointer-events:none", "user-select:none", "opacity:.78",
  ].join(";"));
  const poser = () => document.body && document.body.appendChild(b);
  if (document.body) poser();
  else document.addEventListener("DOMContentLoaded", poser);
  document.title = `[TEST] ${document.title}`;
}
import { eineWurzel } from "./lib/eineWurzel.js";   // ④ 09.11 : une seule racine, même si le HMR rejoue ce fichier
import { QueryClientProvider } from "@tanstack/react-query";
import AuthGate from "./AuthGate.jsx";
import { faul } from "./components/FaulerBildschirm.jsx";
import AppRouter from "./router.jsx";
import "./lib/kopfLeicht1223.js"; import "./lib/maResponsiv.js"; import "./lib/maPlanV22.js"; import "./lib/maPlanV22Karte.js"; import "./lib/komm12MaPremium.js"; import "./styles/responsiveGesamtStart.js"; import "./lib/iphone17Start.js"; import "./modules/telPremium/index.js"; import "./lib/navSofort1223.js";   /* M3-UI 08.12 : iPhone 17 Pro Max sous ui:iphone17_1208 (AUS), lib/iphone17.js */ import "./styles/responsiveGesamtFein.css";   /* 17.11 : facteur grand écran sous ui:responsive_gesamt_fein (AUS) */   /* KOMM-12 (09.11) : Team MA dans la direction de Team Dispo — feuille à part, MA-13 non touché */
import { queryClient } from "./data/queryClient.js"; import { tastatur1223Installieren, TASTATUR_1223 } from "./lib/tastatur1223.js"; import { zurueckTelefonInstallieren } from "./lib/zurueckTelefon.js"; import { entwurfTelefonInstallieren } from "./lib/entwurfTelefon.js"; import { tt as ttTastatur } from "./i18n.js"; tastatur1223Installieren({ an: () => schalterAn(TASTATUR_1223), tt: ttTastatur });   /* Z0-SOCLE 23.12 : focus, Tab, Échap et nom des champs dans toutes les fenêtres, clé ui:tastatur_1223 (AUS) */ import { spiegelLesungenNachholen } from "./data/spiegelLesung.js"; spiegelLesungenNachholen(queryClient); import { leseWiederDaAnbinden } from "./lib/leseWiederDa.js"; leseWiederDaAnbinden(queryClient); import { wartelistenAnbinden } from "./data/wartelistenWecken.js"; wartelistenAnbinden(); import { unterschriftNachsendenAnbinden } from "./lib/dokument/unterschriftNachsenden.js"; unterschriftNachsendenAnbinden(); import { installAngebotHoeren } from "./modules/pwa/appInstallieren.js"; installAngebotHoeren();   import { urlaubMonatZuAppAnbinden } from "./modules/verwaltung/urlaubMonatZuApp.js"; urlaubMonatZuAppAnbinden();   // 04.12 (M9, t40) : l app pose la lecture du verrou du congé (urlaubMonatZu.js reste une feuille, sans import de l app)
import { harnischKonto, harnischWelt } from "./lib/dev-harnisch.js";

// Harnais de dev — DÉSACTIVÉ en production (import.meta.env.DEV = false au build).
//  ?dev=dispo | ?demo=dispo        → compte Disposition/master + données démo locales
//  ?dev=ma&mid=<id> | ?demo=ma&…   → compte Mitarbeiter + données démo locales
// La démo en PRODUCTION s'active depuis l'app elle-même (Stammdaten → « Demo-Modus
// starten »), overlay local sur le rôle connecté — pas depuis l'écran de connexion.
// n°155 : `demo` échappait à cette garde et ouvrait le rôle master sans session.
// La décision vit dans lib/dev-harnisch.js pour qu'un banc puisse la lire.
const harnisch = harnischKonto(location.search, import.meta.env.DEV);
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
const App = faul(() => import("./legacy/App.jsx"));

zurueckTelefonInstallieren(); entwurfTelefonInstallieren(); startseiteBeimStart();   /* 05.11.2026 (Inhaber) : jeder Start der Seite beginnt auf der Startseite — replaceState, nie ein Neuladen (lib/startAnsicht.js) */ const tree = harnisch ? <App account={harnisch} welt={harnischWelt(location.search)} /> : <AuthGate />;

// 26.10.2026 — plus de langue à demander avant le premier rendu : la maison ne parle
// qu'allemand (la clé EST le texte), le rendu part tout de suite.
// QueryClientProvider (PLAN-V2 §4.1) : inoffensif tant que rien n'appelle useQuery —
// prépare le data layer v2 (repositories + broadcast → invalidateQueries).
eineWurzel(document.getElementById("root"), undefined, import.meta.hot ? () => location.reload() : null).render(
  <QueryClientProvider client={queryClient}>
    <AppRouter legacy={tree} />
  </QueryClientProvider>
);

// PWA : app installable sur téléphone (icône écran d'accueil, plein écran).
// Uniquement en production — évite d'interférer avec le HMR en développement.
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", async () => {
    // 03.09.2026 — un echec d enregistrement s avalait sans un mot (rejeu de la
    // vague, R24) : la coquille hors ligne manquait en silence. Il se dit.
    // 14.10.2026 — la nouvelle version s'applique SEULE, mais jamais sous les
    // doigts : le worker l'annonce (sw.js, `neue-version`), la page attend la
    // fin de la saisie puis se recharge. Un seul rechargement par annonce.
    let neuladungOffen = false;
    navigator.serviceWorker.addEventListener("message", (e) => {
      if (!e.data || e.data.typ !== "neue-version" || neuladungOffen || !neuladenNoetig({ angekuendigt: e.data.build, eigene: eigeneMarke(document), an: schalterAn(SCHALTER_NUR_FREMDER_BUILD) })) return;   // HOTFIX 15.11 wochenplan-schnell ① : la page tourne déjà sur ce build (réseau d'abord) → pas de second démarrage (modules/pwa/neueVersion.js)
      neuladungOffen = true;
      console.info("[pwa] Neue Version bereit — Neuladen nach der Eingabe", e.data.build || "");
      vorNeuladenMerken(e.data.build);   // E5 : la pastille « App aktualisiert » au démarrage suivant (modules/pwa/updateHinweis.js)
      nachDerEingabe(() => saisieLaeuftIrgendwo(), () => window.location.reload());
    });
    // START-APP-TEILE 24.12.2026 : le worker et ses fichiers (≈ 0,3 Mo) attendent que l'app soit arrivée ; à la première ouverture ils lui prenaient
    // le réseau. L'écoute des annonces, elle, est posée tout de suite (au-dessus) : aucune ne se perd.
    await new Promise((los) => nachDemCode(los));
    const reg = await navigator.serviceWorker.register("/sw.js").catch(
      (e) => (console.warn("[pwa] Service Worker nicht registriert:", e), null));
    if (!reg) return;
    const pruefen = () => { if (navigator.onLine === false) return undefined; return reg.update().catch((e) => console.warn("[pwa] Update-Prüfung fehlgeschlagen:", e)); };   // rev-pwa PW1 : hors ligne, ni requête ni avertissement chaque minute
    pruefen();
    const timer = window.setInterval(pruefen, 60_000);
    const beiSichtbar = () => { if (document.visibilityState === "visible") pruefen(); };
    document.addEventListener("visibilitychange", beiSichtbar); const bfc = pagehideWache({ fenster: window, pruefen, an: schalterAn(PWA_BFCACHE_SCHALTER) });   // M10-P (06.12, mission 21 pt 8) : AN, l entrée au bfcache ne coupe plus la vérification (modules/pwa/bfcachePruefung.js) ; AUS = { once: true }, hier
    window.addEventListener("pagehide", (e) => {
      if (bfc.behalten(e)) return; window.clearInterval(timer);
      document.removeEventListener("visibilitychange", beiSichtbar);
    }, bfc.optionen);
  });
}

// V10 · LA SENTINELLE S'ARME AU DÉMARRAGE (concept 6.3) : la fenêtre de
// chargement s'ouvre, l'observateur d'écritures s'inscrit au crochet du
// storage. Témoin partout (prod ET démo), jamais acteur, jamais bloquant.
import { setzeSchreibBeobachter } from "./lib/storage.js"; import "./lib/umzug/d6Anmelden.js";   // K1-UMZUG-D6 : Zeilen-Tür der D6-Domänen am KERN (Schalter schreib_zeile.<d>, Standard AUS) ; auf dieser Zeile, damit sich keine Zitierung verschiebt
import { beobachteSchreiben, bewaffneLadewache } from "./lib/sentinelle.js";
bewaffneLadewache();
setzeSchreibBeobachter(beobachteSchreiben);

// n°361 (l.254) — un onglet resté ouvert pendant un déploiement demande des
// chunks qui n'existent plus (mesuré le 22.08 : 45 erreurs, écran mort
// jusqu'au F5 de l'utilisateur). `vite:preloadError` est le fait exact ;
// la règle — recharger UNE fois, garde anti-boucle — vit dans lib/neuladung.
import { nachDemCode } from "./lib/codeUnterwegs.js"; import { installiereChunkNeuladung } from "./lib/neuladung.js"; import { installiereVersionswache } from "./lib/versionsWache.js"; import { nachDemLaden } from "./lib/imLeerlauf.js"; import { perfStartAn } from "./lib/imLeerlauf.js";   // 04.11. : veraltete Seite aus einem Cache → hart neu laden
import { nachDerEingabe } from "./lib/updateOhneKlick.js";
import { saisieLaeuftIrgendwo, aktivitaetBewachen } from "./modules/pwa/neue-version.js";
// 16.10.2026 (ordre de Proprietaire) : la main qui travaille retient le
// rechargement. La montre s'arme au demarrage, une fois, et ne coute rien.
aktivitaetBewachen();
// 05.11.2026 · Lot E5 — « app complète » : le retour de la mise à jour (modules/pwa/).
// 08.11.2026 · Proprietaire : « l'app ne doit pas s'actualiser à cause de mon doigt » — le geste
// « ziehen zum Aktualisieren » n'est plus posé, nulle part ; le geste natif reste coupé
// (overscroll-behavior-y:none sur html/body, styles.js). Banc e5-app-komplett.
import { vorNeuladenMerken, updateHinweisZeigen } from "./modules/pwa/updateHinweis.js"; import { pagehideWache, PWA_BFCACHE_SCHALTER } from "./modules/pwa/bfcachePruefung.js";   // M10-P (06.12) : sur cette ligne, aucune citation ne se décale
if (typeof window !== "undefined") {
  const e5Start = () => { updateHinweisZeigen(); };
  if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", e5Start, { once: true }); else e5Start();
}

if (import.meta.env.PROD) installiereChunkNeuladung();
// C4 · 14.11.2026 (PERF, train 41, reprise de A.l-perf @3fadf21efd) — LA VEILLE DE VERSION NE PART PLUS
// AU MILIEU DU DÉMARRAGE, dès que l'interrupteur `perf:start_nach_laden` est allumé.
// `installiereVersionswache()` contrôle EN PARTANT : un `fetch("/index.html?frisch=…")` de plus, mesuré à
// ~640 ms (scripts/l-perf/mesures), pendant qu'App (436 Ko gz), geteilt (1126) et stil (299) occupent la
// ligne — c'est le second `index.html` du relevé. La page vient d'arriver : si elle est périmée, elle l'est
// depuis son chargement, et la veille a de toute façon son intervalle et son contrôle au retour de
// visibilité. Sous EIN elle s'installe donc APRÈS le chargement du document, au premier creux — mais à coup
// sûr (`nachDemLaden` garde la frist d'`imLeerlauf` : une veille est une sécurité, pas une optimisation, et
// ne doit jamais être perdue si le repos ne vient pas). Rien n'est retiré : seul l'instant du premier
// contrôle change. Sous AUS (défaut) : l'appel d'avant, mot pour mot.
// Bancs : src/__tests__/l-perf-1111/c4-nach-dem-start.test.js, src/__tests__/perf-h4-1114/h4-interrupteur-aus.test.js
if (import.meta.env.PROD) {
  if (perfStartAn()) nachDemLaden(() => installiereVersionswache());
  else installiereVersionswache();
}
// K2 (01.10.2026) : une piece ecrite par un module entre au registre du Datencenter.
// Import dynamique : rien ne s ajoute au demarrage.
import("./modules/datencenter/registerNachfuehrung.js").then((m) => m.registerNachfuehrerStarten({ weeksLesen: () => [], von: null }));

// ============================================================
//  LA DÉDICACE, SUITE (Wortlaut 551, 14.10.2026), au pied du noyau et
//  nulle part à l'écran, comme la clause 446 le règle pour celle d'en tête.
//  Les mots de Proprietaire, propriétaire de cette application :
//  « Mon logiciel est consacrer a mon seigneur Jesus Christ qui va benir
//  tout les Utilisateur. Son sang doit couleur dans tout le logiciel ».
//  Comme celui d'en tête, ce commentaire ne part jamais dans le paquet servi.
//
//  Ésaïe 49, 14-26 (Louis Segond, 1910)
//  14 Sion disait : L'Éternel m'abandonne, le Seigneur m'oublie !
//  15 Une femme oublie-t-elle l'enfant qu'elle allaite ? N'a-t-elle pas
//     pitié du fruit de ses entrailles ? Quand elle l'oublierait, moi je ne
//     t'oublierai point.
//  16 Voici, je t'ai gravée sur mes mains ; tes murs sont toujours devant
//     mes yeux.
//  17 Tes fils accourent ; ceux qui t'avaient détruite et ravagée sortiront
//     du milieu de toi.
//  18 Porte tes yeux alentour, et regarde : tous ils s'assemblent, ils
//     viennent vers toi. Je suis vivant ! dit l'Éternel, tu les revêtiras
//     tous comme une parure, tu t'en ceindras comme une fiancée.
//  19 Dans tes places ravagées et désertes, dans ton pays ruiné, tes
//     habitants seront désormais à l'étroit ; et ceux qui te dévoraient
//     s'éloigneront.
//  20 Ils répéteront à tes oreilles, ces fils dont tu fus privée : L'espace
//     est trop étroit pour moi ; fais-moi de la place, pour que je puisse
//     m'établir.
//  21 Et tu diras en ton cœur : Qui me les a engendrés ? Car j'étais sans
//     enfants, j'étais stérile ; j'étais exilée, répudiée : qui les a
//     élevés ? J'étais restée seule : ceux-ci, où étaient-ils ?
//  22 Ainsi a parlé le Seigneur, l'Éternel : Voici, je lèverai ma main vers
//     les nations, je dresserai ma bannière vers les peuples ; et ils
//     ramèneront tes fils entre leurs bras, ils porteront tes filles sur
//     les épaules.
//  23 Des rois seront tes nourriciers, et leurs princesses tes nourrices ;
//     ils se prosterneront devant toi la face contre terre, et ils lécheront
//     la poussière de tes pieds, et tu sauras que je suis l'Éternel, et que
//     ceux qui espèrent en moi ne seront point confus.
//  24 Le butin du puissant lui sera-t-il enlevé ? Et la capture faite sur le
//     juste échappera-t-elle ?
//  25 Oui, dit l'Éternel, la capture du puissant lui sera enlevée, et le
//     butin du tyran lui échappera ; je combattrai tes ennemis, et je
//     sauverai tes fils.
//  26 Je ferai manger à tes oppresseurs leur propre chair ; ils s'enivreront
//     de leur sang comme du moût ; et toute chair saura que je suis
//     l'Éternel, ton sauveur, ton rédempteur, le puissant de Jacob.
// ============================================================
import "./lib/umzug/d7Zeilen.js";   // K1-UMZUG-D7 (31.10.2026) : Anträge/LN/Lohn melden ihre Zeilen-Tür beim KERN an (Schalter schreib_zeile.<d>, Standard AUS) ; am Dateiende : Zeilen werden zitiert
