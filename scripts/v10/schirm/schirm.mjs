// ============================================================
//  V10 · SCHIRM — le troisième étage du banc (KONZEPT-V10.md, ch. 4.1) :
//  les preuves d'écran REJOUABLES. Là où UNIT prouve la fonction et
//  KETTE la chaîne, SCHIRM rejoue le geste à l'écran et relit les
//  chiffres — en minutes, en local, à zéro token.
//
//  LE CONTRAT D'UNE SONDE (fichier scripts/v10/schirm/proben/*.schirm.mjs) :
//    export const probe = {
//      nom: "anmeldung-sprachen",         // court, unique, kebab
//      braucht: "oeffentlich",            // ou "sitzung" (écran authentifié)
//      origine: "n<NNN> | TEST <n> | loi", // d'où vient le SOLL
//      joue: async (page, o) => { ... }   // le geste et les lectures
//    };
//  Les outils `o` : o.ok(condition, "phrase du verdict") consigne une
//  assertion ; o.mesure("nom", valeur) consigne un fait chiffré ;
//  o.base est l'URL servie. Une sonde ne SÈME rien et ne détruit rien :
//  les sondes qui exigent un semis appartiennent à la campagne, pas au
//  cadre (le sol rendu reste une affaire de worker, pas de script muet).
//
//  DOCTRINE DU VERDICT : un lauf sur le build local (--serveur) est un
//  TICKET ; seul un lauf --produktion, lu sur josan-cockpit.de, vaut
//  preuve de production — et il est en LECTURE : les sondes publiques
//  n'écrivent rien, les sondes "sitzung" ne tournent qu'avec --profil
//  (le profil propre de la V10, jamais celui de la campagne).
//
//  Usage :
//    node scripts/v10/schirm/schirm.mjs --serveur              (build local)
//    node scripts/v10/schirm/schirm.mjs --produktion           (lecture prod)
//    node scripts/v10/schirm/schirm.mjs --serveur --filtre anmeldung
//  Sortie : docs/AUTOPILOT/V10/<rapport> + code de sortie. Le NOM du
//  rapport appartient a l'APPELANT (JOSAN_V10_SCHIRM_RAPPORT), jamais a
//  SCHIRM : voir la garde plus bas (K-0087).
//
//  ETAT AU 03.09.2026, MATIN (l'en-tete se met a jour, il ne s'efface pas) :
//    · 34 sondes vivent dans proben/ ; le compte du 29.08 (« 35 ») reste
//      ecrit plus bas parce qu'il DATE une mesure, pas parce qu'il vaut
//      encore.
//    · LE COULOIR A NE LANCE PLUS SCHIRM TOUTES LES DIX MINUTES. Supabase
//      a coupe le projet a 402 (exceed_egress_quota) parce que la ronde
//      rejouait ces 34 sondes tous les quarts d'heure ou presque : ~4 900
//      chargements de l'app, ~7 Go PAR JOUR. Depuis le 03.09,
//      RONDE_A_TAKT_MIN vaut 180 (logik.mjs) — huit tours par jour, plus
//      UN par build neuf, la seule urgence qui existe (entre deux
//      deploiements la production ne change pas, la remesurer ne prouve
//      rien). SCHIRM NE PORTE AUCUNE CADENCE A LUI : il ne dort pas, il
//      ne boucle pas, il est LANCE. Il LIT celle du couloir pour la rendre
//      au rapport, jamais pour la decider — un chiffre recopie ici serait
//      une seconde cadence, donc un second defaut, exactement comme un
//      second mois (ci-dessous).
//    · CE QU'UN TOUR COUTE SE COMPTE ET SE DIT. Le rapport porte
//      `ladungen` : les chargements de l'app (requetes de DOCUMENT vers
//      `base`), par sonde et au total, avec la projection a la cadence du
//      couloir. Un quota qu'on ne mesure pas se depasse une seconde fois,
//      et c'est SCHIRM — pas le couloir — qui ouvre les pages.
//    · LA CAMPAGNE DES AGENTS EST FINIE : 245 defauts mesures le 02.09,
//      194 puis 146 preuves reparees, 37 puis 39 devenues SAINES, 31
//      regles tranchees par le propriétaire (docs/AUTOPILOT/V10/
//      ENTSCHEIDUNGEN-31-2026-09-03.md, AGENTEN-V10-NACHT-2026-09-03.md).
//      Base a 57 migrations, garde VERTE. Suite : 790 fichiers, ~10 990
//      verts et 7 « expected fail » QUI NE SONT PAS DES ROUGES (un defaut
//      se prouve par `it.fails` et se retourne en `it()` a la reparation).
//      Porte VERTE et deployee a 09h28 (8d0b9aa3). SCHIRM n'appelle aucun
//      modele et n'en nomme aucun : il mesure a l'ecran, a zero token.
//    · LE MOIS NE SE DEVINE PAS. La barre des mois ne porte que les mois
//      qui comptent une Schicht, et le mois COURANT y entre toujours
//      (K-1417) : une sonde du Lohn CHOISIT son mois avant de lire, par
//      l'outil partage scripts/v10/schirm/lohn-monat-suchen.mjs
//      (monatMitZeileSuchen / monatSuchenNachLabel). Le cadre ne refait
//      pas ce geste a leur place et n'en garde AUCUNE copie : un helper
//      duplique ici serait un second mois, donc un second defaut.
//    · AUCUNE DATE EN DUR, NULLE PART. L'heure du lauf se lit a
//      l'horloge (`new Date()` ci-dessous) ; le banc
//      v10.keine-sonde-friert-ein-datum-ein garde les sondes.
//    · UN PROFIL SE DONNE EN CHEMIN ABSOLU (K-0997, garde plus bas).
//    · UN LAUF QUI MEURT ECRIT QUAND MEME SON RAPPORT (03.09, garde
//      `abbruch` plus bas) : sans elle, l'appelant relisait le rapport
//      de son lauf PRECEDENT et le prenait pour celui du jour — c'est
//      la mecanique meme de K-0087, sous un autre nom de fichier.
// ============================================================
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, copyFileSync } from "node:fs";
import { join, dirname, isAbsolute } from "node:path";
import { homedir } from "node:os";
import { fileURLToPath, pathToFileURL } from "node:url";
import puppeteer from "puppeteer-core";
import { nimmWennFrei, gib } from "../moteur/schleuse.mjs";
// 03.09.2026 — LA CADENCE SE LIT, ELLE NE SE RECOPIE PAS. Le rapport dit a
// quel battement le couloir A rejoue ces sondes ; ce chiffre a UN proprietaire
// (logik.mjs, RONDE_A_TAKT_MIN) et le jour ou il bougera, il bougera ici aussi.
// Un « 180 » ecrit en dur ici serait une seconde cadence, donc un second defaut.
// 03.09.2026 — ET L'ATTENTE DE L'ECLUSE AVEC ELLE. Meme lecon, meme
// proprietaire : le chiffre que SCHIRM attend et le plafond que la ronde lui
// donne sont le MEME fait vu de deux cotes ; ils se disent une fois, dans
// logik.mjs, et la ronde derive le sien du nombre de sondes de proben/.
import { RONDE_A_TAKT_MIN, SCHIRM_ECLUSE_WARTEN_MIN } from "../moteur/logik.mjs";
import { kampagneKarteLesen, kampagneCoffreVorhanden, kampagneAnmeldungErlaubt, anmeldenVt2609ImFenster } from "../oeil/vt2609-anmeldung.mjs";
import { chromePfad, chromeSandkastenArgs, ZAEHLER_QUELLE, serveurLocal, sitzungAmSchirm, sitzungBefund, speicherSchluessel, konsoleSortieren, RAHMEN_KONSOLE_ERWARTET, couloirKarteLesen, anmeldungImFensterErlaubt, klickText, SITZUNG_SCHIRM_SEKUNDEN } from "../gemeinsam.mjs";
// K-1715 §2 : le geste de connexion et la question « le coffre est-il
// pose ? » vivent dans le module du coffre, jamais ici (le secret ne
// traverse aucun autre fichier — n°379, Wortlaut 181).
import { anmeldenImFenster, coffreVorhanden } from "../oeil/anmeldung-im-fenster.mjs";
// K-1761 §3 : le verdict d'un lauf qui n'a pas tout mesure — fonction pure,
// donc JOUABLE par un banc (schirm.mjs, lui, ouvre Chrome a l'import).
import { laufVerdikt, messungVerdikt, daumenVerdikt } from "./verdikt.mjs";
import { kontextUeberleben } from "./kontext-ueberleben.mjs";
import { spracheFestlegen } from "./sprache-festlegen.mjs";
import { ladewacheSchliessen } from "./ladewache.mjs";
// K-1948 (04.09.2026) — une SECONDE ligne, deliberement : la ligne
// ci-dessus est relue mot pour mot par le banc de K-1928
// (agenten-fix-instrument-k1928-daumen-ohne-ziel.test.js, ⑦ « la loi est
// importee de verdikt.mjs, jamais reecrite ici »). On n'affaiblit pas une
// preuve verte pour se faire de la place : on ajoute a cote.
import { daumenAnspruch } from "./verdikt.mjs";
// K-1883 : la resolution des captures est CELLE du pilote, jamais une
// copie — voir le bloc « K-1883 » dans la boucle des sondes.
import { bildPfad } from "../fahrer.mjs";

// K-0395 : 90 s — au-dessus des 46-50 s mesures sous charge, et tres en dessous
// du plafond que l'appelant nous donne (schirmPlafondMin, logik.mjs : il compte
// une minute par sonde, dont ces 90 s de chargement au pire).
export const NAVIGATION_PLAFOND_MS = 90000;

// Le nom qui tient l'ecluse du navigateur, unique par processus : deux SCHIRM
// du meme nom se rendraient le verrou l'un de l'autre (le vol deja paye par
// la Porte, ou la sortie du second liberait la fenetre du premier).
const MOI_SCHIRM = `schirm-${process.pid}`;
// Le jeton rendu meme quand le lauf meurt mal : un SCHIRM tue au timeout ne
// confisque pas le navigateur des mesureurs pendant les 25 min du plafond.
//
// 03.09 — DEUX DEFAUTS DE CETTE BOUCLE, mesures en la relisant :
//  (a) POSER UN ECOUTEUR SUR SIGINT/SIGTERM DESARME LA MORT. Node remplace
//      le comportement par defaut des qu'un ecouteur existe : un SCHIRM
//      recevant Ctrl+C ou le SIGTERM du couloir rendait son jeton... puis
//      CONTINUAIT de tourner, navigateur ouvert, jusqu'au kill dur. Le
//      signal se conclut donc explicitement (128 + n, la convention du
//      shell), apres avoir rendu le jeton.
//  (b) UN CATCH MUET EST UN FAIT PERDU. Si l'ecluse ne se laisse pas
//      rendre, le mesureur suivant attendra 25 min sans jamais savoir
//      pourquoi : le motif part sur stderr, la ou un handler de sortie
//      peut encore ecrire.
const jetonZurueck = (ev) => {
  try { gib(SCHLEUSE_ART, MOI_SCHIRM); } catch (e) {
    process.stderr.write(`SCHIRM: jeton CHROME NON rendu a la sortie (${ev}) — ${String(e).slice(0, 160)}\n`);
  }
};
process.on("exit", () => jetonZurueck("exit"));
for (const [ev, code] of [["SIGINT", 130], ["SIGTERM", 143]]) {
  process.on(ev, () => { jetonZurueck(ev); process.exit(code); });
}

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const args = process.argv.slice(2);
const drapeau = (n) => args.includes(n);
const lireArg = (n, d) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };

const PROD = drapeau("--produktion");
const BASE = PROD ? "https://josan-cockpit.de" : lireArg("--url", "http://localhost:4173");
const FILTRE = lireArg("--filtre", "");
const PROFIL = lireArg("--profil", null);

// ============================================================
//  03.09.2026 (soir) — K-1761 §1 · LA PORTE DU PROFIL NE SE TRAVERSAIT
//  JAMAIS, ET C'EST CE QUI SAUTAIT 30 SONDES SUR 35.
//
//  MESURE (SCHIRM-COULOIR-A-LOKAL3.json) : « etat unentschieden apres
//  150.8 s », 30 sondes sautees, exit 2 — sur un ECRAN PARFAITEMENT
//  LISIBLE. Le meme profil, le meme build, le meme Chrome (headless
//  "new", memes args) sondes a la main rendaient `profilwahl` des la 3e
//  seconde, STABLE a 3/8/15/30 s, titre « Profil wählen », zero erreur
//  console ; et un simple clic sur le libelle « 👑 Administrator » (le
//  libelle QUI ACTIVE — Q22) rendait `angemeldet` des la 3e seconde,
//  barre laterale complete.
//
//  L'ecran n'etait donc pas indecis : il ATTENDAIT UN CLIC QUE SCHIRM
//  NE DONNAIT JAMAIS. `sitzungAmSchirm` et `anmeldenImFenster` acceptent
//  tous deux `opts.aufProfilwahl` depuis le 03.09 (gemeinsam.mjs:427-460)
//  — schirm.mjs ne le passait NULLE PART (zero occurrence dans ce
//  fichier ; les quatre du depot vivaient toutes chez le fournisseur).
//  Un rappel offert que personne ne branche est un rappel qui n'existe
//  pas : la porte se traverse ici, avec le meme geste que `menueBefund`
//  (klickText sur le profil), et le profil choisi est NOMME au rapport.
// ============================================================
const PROFIL_NAME = lireArg("--profilname", "Administrator");
//  11.09.2026 — L'ÉCLUSE PAR PROFIL (campagne VT2609). La ressource
//  physiquement exclusive est le DOSSIER de profil Chrome, pas Chrome :
//  cinq voies de campagne, cinq profils, cinq navigateurs en même temps.
//  JOSAN_V10_KAMPAGNE=1 clé l'écluse sur le nom du profil et retire les deux
//  arguments de cache (--disk-cache-size=1 laissait un compte de rôle sur
//  « WIRD GELADEN » sans fin, mesuré le 10.09 au soir) ;
//  sans lui, l'écluse reste « CHROME » pour tous (les couloirs d'avant).
const KAMPAGNE = process.env.JOSAN_V10_KAMPAGNE === "1";
const SCHLEUSE_ART = (KAMPAGNE && lireArg("--profil", null))
  ? `CHROME-${String(lireArg("--profil", "")).replace(/[^A-Za-z0-9_-]+/g, "_").slice(-60)}`
  : "CHROME";
//  11.09.2026 — L'HORLOGE DE TEST (VT2609). `--uhr <ISO>` ou JOSAN_V10_UHR
//  décale l'horloge de la PAGE (Date.now, new Date()) au jour et à l'heure
//  du geste ; le serveur, lui, reste au temps réel. La bibliothèque
//  d'authentification (chunk assets/supabase-*.js) lit l'heure RÉELLE :
//  avec l'heure feinte elle croyait le jeton périmé, le rafraîchissait en
//  boucle (33 fois en 8 s), recevait un 429 et fermait la session (preuve
//  du 10.09 au soir). La page expose window.__josanUhr.setzen(iso) pour
//  qu'une sonde avance l'heure en cours de geste (la Durchführung se
//  constate à l'heure de fin, jamais avant).
const UHR = (process.env.JOSAN_V10_UHR || lireArg("--uhr", "") || "").trim();
if (UHR && Number.isNaN(new Date(UHR).getTime())) {
  console.error(`SCHIRM: --uhr REFUSE (« ${UHR} ») — une date ISO est attendue, par exemple 2026-09-24T06:00:00+02:00.`);
  process.exit(2);
}
const uhrQuelle = (offsetMs) => `(() => {
  const RealDate = Date; let offset = ${Math.round(offsetMs)};
  try { const z = sessionStorage.getItem("__josanUhrZiel"); if (z) offset = new RealDate(z).getTime() - RealDate.now(); } catch (e) {}
  const NL = String.fromCharCode(10);
  // 17.09.2026 — LE GARDE CHERCHAIT UN MORCEAU QUI N EXISTE PLUS.
  // Il rendait l heure reelle quand l appel venait de « /assets/supabase-* ».
  // Le decoupage du 13.09 a fondu la bibliotheque d authentification DANS LE
  // MORCEAU D ENTREE : plus aucun fichier ne porte ce nom, le garde ne s est
  // plus declenche une seule fois, et toute session ouverte sous l horloge de
  // test est morte en boucle de rafraichissement (429 dans la console, comme
  // le 10.09 au soir). Un garde qui vise un NOM DE FICHIER meurt au prochain
  // decoupage, sans un mot. On demande donc son nom A LA PAGE : le premier
  // script de type module est le morceau d entree, quel que soit son hachage.
  let __josanEintritt = null;
  const __josanEintrittUrl = () => {
    if (__josanEintritt) return __josanEintritt;
    try {
      const b = document.querySelector('script[type="module"][src]');
      const u = b && b.src ? String(b.src) : "";
      const i = u.indexOf("/assets/");
      if (i >= 0) __josanEintritt = u.slice(i);
    } catch (e) { /* la page n a pas encore de tete */ }
    return __josanEintritt;
  };
  const __josanUhrFremd = () => {
    const lim = Error.stackTraceLimit; Error.stackTraceLimit = 8;
    const s = String(new Error().stack || ""); Error.stackTraceLimit = lim;
    const lignes = s.split(NL).slice(1).filter((l) => l.indexOf("__josanUhr") < 0);
    if (!lignes.length) return false;
    const premiere = lignes[0];
    if (premiere.indexOf("/assets/supabase-") >= 0) return true;
    if (premiere.indexOf("/assets/vendor-start-") >= 0) return true;
    const e = __josanEintrittUrl();
    return !!e && premiere.indexOf(e) >= 0;
  };
  const __josanUhrNow = () => RealDate.now() + (__josanUhrFremd() ? 0 : offset);
  function __josanUhrDate(...a) {
    if (!new.target) return new RealDate(__josanUhrNow()).toString();
    return a.length === 0 ? new RealDate(__josanUhrNow()) : new RealDate(...a);
  }
  __josanUhrDate.prototype = RealDate.prototype;
  __josanUhrDate.now = __josanUhrNow;
  __josanUhrDate.parse = RealDate.parse; __josanUhrDate.UTC = RealDate.UTC;
  Object.defineProperty(__josanUhrDate, "name", { value: "Date" });
  window.Date = __josanUhrDate;
  // 09.10.2026 (LAUF 3, jour 1) : UN SAUT D HORLOGE N EST PAS UNE INACTIVITE.
  // Le garde de session de l app (SitzungsWache, clause 395 : 25 min sans
  // geste, puis deconnexion) vit dans le morceau App-*.js, donc il lit l heure
  // FEINTE. rz-ma-schicht pose l heure de 06:00 a 13:00 sans aucun geste
  // entre les deux : au battement suivant (5 s), le garde voyait sept heures
  // d inactivite et deconnectait (signOut local) ; les lectures en vol
  // repartaient sans jeton et rendaient 401, puis l ecran de connexion.
  // Trois Mitarbeiter sur trois. Poser l heure, c est faire venir la personne
  // a cette heure-la : on le signale comme le ferait son doigt, par un
  // pointerdown sur window (le garde ecoute window). Un evenement emis sur
  // window ne descend pas au document : la Sentinelle (fenetre de chargement)
  // et la cloche, qui ecoutent le document, ne le voient pas. Un clic pose par le DOM
  // (.click()) n emet aucun pointerdown : sans cette ligne, aucun geste de
  // recette ne compte comme une presence.
  window.__josanUhr = {
    setzen: (iso) => { const ziel = new RealDate(iso).getTime(); let t = RealDate.now() + offset; while (ziel - t > 1200000) { t += 1200000; offset = t - RealDate.now(); try { window.dispatchEvent(new Event("pointerdown")); } catch (e) {} } offset = ziel - RealDate.now(); try { sessionStorage.setItem("__josanUhrZiel", iso); } catch (e) {} try { window.dispatchEvent(new Event("pointerdown")); } catch (e) {} return offset; },
    offset: () => offset, echt: () => RealDate.now(), ziel: () => new RealDate(RealDate.now() + offset).toISOString(),
  };
})();`;
// 11.09.2026 — LE COMPTEUR D'ÉCRITURES EN VOL. Chaque acte de l'app réécrit tout le
// journal (250 Ko) et son archive : une écriture dure plusieurs secondes, et un
// rechargement de page pendant ce temps la COUPE (treize constats du dimanche perdus,
// LAUF 2). La page tient donc le compte de ses `window.storage.set` en cours
// (`window.__josanInFlight`) ; les recettes l'attendent à zéro (`schreibungenAbwarten`,
// _vt2609-kampagne.mjs) avant tout rechargement. Mémoire de page seulement.
// (ZAEHLER_QUELLE vit dans ../gemeinsam.mjs depuis le 11.09 18 h : rz-direkt l'installe aussi.)
async function uhrInstallieren(page) {
  try { await page.evaluateOnNewDocument(ZAEHLER_QUELLE); } catch { /* la page dira */ }
  if (!UHR) return;
  await page.evaluateOnNewDocument(uhrQuelle(new Date(UHR).getTime() - Date.now()));
}
if (UHR) console.log(`  horloge : la page croira être le ${UHR} (le serveur reste au temps réel)`);

// ============================================================
//  11.09.2026 — LA CAMÉRA DE TEST (VT2609, mission « QR du Material »).
//  `JOSAN_V10_KAMERA=<fichier.y4m>` remplace la vraie caméra par un fichier
//  vidéo, par les trois drapeaux Chrome que Puppeteer pose au lancement
//  (--use-fake-device-for-media-stream, --use-fake-ui-for-media-stream,
//  --use-file-for-fake-video-capture) — cherchés plus bas, à côté de
//  `KAMPAGNE`. Un scan de QR exige aussi un DÉTECTEUR : Chrome sous Windows
//  n'a pas de BarcodeDetector natif (src/modules/material/components/
//  MaterialScan.jsx, `hatDetector` resterait faux et la caméra ne
//  s'offrirait même pas). `kameraInstallieren` pose donc un polyfill de
//  CETTE API standard — jsQR (déjà dans node_modules, déjà celle du banc
//  src/lib/__tests__/qr-lesbarkeit.test.js) fait le décodage réel, jamais
//  un texte reposé d'avance : la caméra factice montre un vrai QR, l'app
//  le lit avec son propre code, exactement comme sur un téléphone.
//
//  Absente, la variable ne change RIEN : ni les drapeaux Chrome (plus
//  bas), ni cette fonction (elle rend la main à la première ligne). C'est
//  ainsi que le scénario du cahier « caméra indisponible » se joue tel
//  quel — aucun repli n'est câblé ici pour ce cas, c'est l'ABSENCE de
//  branchement qui EST le scénario.
// ============================================================
const KAMERA = (process.env.JOSAN_V10_KAMERA || "").trim();
/** La langue dans laquelle les recettes lisent l'ecran. Allemand par defaut :
 *  c'est la langue des libelles qu'elles visent. `JOSAN_V10_SPRACHE=""` desarme. */
const SPRACHE = process.env.JOSAN_V10_SPRACHE === undefined ? "de" : process.env.JOSAN_V10_SPRACHE.trim();
if (KAMERA && !isAbsolute(KAMERA)) {
  console.error(`SCHIRM: JOSAN_V10_KAMERA REFUSE (« ${KAMERA} ») — un chemin ABSOLU est attendu (même exigence que --profil, K-0997) :`
    + " un chemin relatif ne rate pas forcément, mais il ne désigne pas le même fichier selon le cwd du lanceur.");
  process.exit(2);
}
if (KAMERA && !existsSync(KAMERA)) {
  console.error(`SCHIRM: JOSAN_V10_KAMERA REFUSE — le fichier « ${KAMERA} » n'existe pas. Il se fabrique AVANT ce lancement,`
    + " par scripts/v10/kampagne/qr-video.mjs (Chrome lit le fichier une seule fois, au démarrage : il ne peut pas naître après).");
  process.exit(2);
}
// ============================================================
//  11.09.2026 (apres-midi) — TROUVE PAR BISSECTION MANUELLE (hors de ce
//  fichier) : LE FICHIER SE LIT, MAIS PAS SES OCTETS.
//
//  Chrome ACCEPTE le fichier donne a --use-file-for-fake-video-capture (le
//  label du peripherique et la resolution negociee reprennent exactement
//  ce que porte SON en-tete .y4m — verifie en tracant a la main le
//  parseur de media/capture/video/file_video_capture_device.cc), mais le
//  FLUX LIVRE au <video> n'est PAS le contenu du fichier : c'est une video
//  de demonstration figee dans Chrome, la MEME quel que soit le fichier,
//  la meme resolution demandee ou non, en fenetre comme en headless.
//
//  Un fichier IDENTIQUE, copie DANS le dossier de profil (--user-data-dir),
//  se lit correctement (QR net, verifie a l'oeil et par jsQR). Le service
//  de capture video de Chrome tourne hors-processus, isole par un jeton
//  restreint sous Windows : il lit ce qui est SOUS le profil, jamais un
//  chemin quelconque du disque, et l'echec ne remonte NULLE PART (ni
//  refus de getUserMedia, ni erreur console) — la CHECK() du parseur ne
//  voit que l'en-tete, jamais ce silence-la.
//
//  La copie se fait donc ICI, une fois, avant le lancement : l'appelant
//  peut fabriquer son .y4m n'importe ou (scripts/v10/tmp/, un scratchpad),
//  jamais dans le dossier de profil lui-meme.
// ============================================================
let KAMERA_EFFECTIVE = KAMERA;
if (KAMERA && PROFIL) {
  try {
    mkdirSync(PROFIL, { recursive: true });
    KAMERA_EFFECTIVE = join(PROFIL, "josan-v10-kamera.y4m");
    copyFileSync(KAMERA, KAMERA_EFFECTIVE);
  } catch (e) {
    console.error(`SCHIRM: JOSAN_V10_KAMERA n'a pas pu etre copiee dans le profil (« ${PROFIL} ») — ${String(e).slice(0, 200)}`
      + " : sans cette copie, le service de capture video de Chrome ne lit fiablement AUCUN fichier hors du profil (mesure du 11.09).");
    process.exit(2);
  }
}
let jsQrQuelleCache = null;
function kameraQuelle() {
  // Lu au premier appel seulement, et seulement si KAMERA est posée : une
  // sonde SANS caméra ne touche jamais au disque pour ce fichier.
  if (jsQrQuelleCache == null) jsQrQuelleCache = readFileSync(join(repo, "node_modules", "jsqr", "dist", "jsQR.js"), "utf8");
  return `(() => {
  // jsQR est un bundle UMD : sans module/exports/define (le cas normal
  // d'une page de l'app, qui n'a aucun de ces globaux), il pose
  // self.jsQR = factory(). On l'isole quand même explicitement, pour ne
  // JAMAIS dépendre de ce que la page pourrait par ailleurs définir.
  const module = undefined, exports = undefined, define = undefined;
  ${jsQrQuelleCache}
  const jsQrFn = self.jsQR;
  let toile = null, plume = null;
  class BarcodeDetector {
    constructor(opts) { this.formats = (opts && opts.formats) || ["qr_code"]; }
    static async getSupportedFormats() { return ["qr_code"]; }
    async detect(source) {
      try {
        const l = source.videoWidth || source.naturalWidth || source.width || 0;
        const h = source.videoHeight || source.naturalHeight || source.height || 0;
        if (!l || !h || !jsQrFn) return [];
        if (!toile) { toile = document.createElement("canvas"); plume = toile.getContext("2d", { willReadFrequently: true }); }
        if (toile.width !== l) toile.width = l;
        if (toile.height !== h) toile.height = h;
        plume.drawImage(source, 0, 0, l, h);
        const image = plume.getImageData(0, 0, l, h);
        const res = jsQrFn(image.data, l, h);
        return (res && res.data) ? [{ rawValue: res.data, format: "qr_code" }] : [];
      } catch (e) { return []; }
    }
  }
  window.BarcodeDetector = BarcodeDetector;
})();`;
}
async function kameraInstallieren(page) {
  if (!KAMERA) return;
  await page.evaluateOnNewDocument(kameraQuelle());
}
if (KAMERA) console.log(`  caméra : factice depuis ${KAMERA}`
  + (KAMERA_EFFECTIVE !== KAMERA ? ` (copiée dans le profil : ${KAMERA_EFFECTIVE} — seul chemin que le service de capture lit fiablement)` : "")
  + ` (BarcodeDetector polyfillé par jsQR — décodage réel, aucun texte reposé d'avance)`);

let profilwahlGeklickt = null;   // null = jamais rencontree ; true/false = clic rendu
// 24.09.2026 — LA PAGE DE GARDE FAIT ECRIRE L APP. Le choix du profil
// ci-dessous est un ACTE de l instrument, par `element.click()` (`klickText`,
// gemeinsam.mjs) : il ne ferme pas la fenetre de chargement de la Sentinelle
// (src/lib/sentinelle.js l.91-92 n ecoute que pointerdown et keydown), et ce
// que la coquille ainsi montee ecrit dans la fenetre (les Waechter de la
// barre, legacy/App.jsx l.3296-3313, deposent leurs relances des le montage)
// etait inscrit « schreiben_beim_laden » comme si l app avait ecrit seule. Le
// geste neutre (./ladewache.mjs) ferme la fenetre juste avant le choix ; ce
// qu il a fait est porte au rapport (`profilwahl.ladewache`).
let gardeLadewache = null;
const durchDieProfilwahl = async (page) => {
  gardeLadewache = await ladewacheSchliessen(page, null, { wo: "page_de_garde" });
  if (!gardeLadewache.schon) {
    console.log(`  profil : fenetre de chargement de la Sentinelle ${gardeLadewache.geschlossen
      ? `fermee par un geste neutre (${gardeLadewache.x}/${gardeLadewache.y} sur ${gardeLadewache.ziel})`
      : `NON fermee : ${gardeLadewache.grund}`}`);
  }
  profilwahlGeklickt = await klickText(page, PROFIL_NAME);
  console.log(`  profil : porte « Profil wählen » rencontree — clic sur « ${PROFIL_NAME} » ${profilwahlGeklickt ? "RENDU" : "IMPOSSIBLE (aucune tuile ne porte ce nom)"}`);
  return profilwahlGeklickt;
};

// ============================================================
//  K-0997 (02.09) — UN PROFIL CHROME SE DONNE EN CHEMIN ABSOLU.
//  Un `--profil` relatif ne rate pas : Chrome le CREE, sous le cwd du
//  lanceur. C'est ainsi que la racine du depot a recu un dossier `R08/`
//  et un `UserswilfrJosanV10profil/` — un profil neuf, donc vide, donc
//  SANS session : toutes les sondes « sitzung » sautaient avec le motif
//  du n°364 (« le profil fourni ne porte AUCUNE session »), et le lauf
//  rendait un vert qui ne prouvait plus rien de la paie.
//  Le refus porte son motif, comme celui du nom de rapport : un profil
//  vit sous ~/JosanV10/couloirs, en absolu, et nulle part ailleurs.
// ============================================================
if (PROFIL && !isAbsolute(PROFIL)) {
  console.error(`SCHIRM: --profil REFUSE (« ${PROFIL} ») — un chemin ABSOLU est attendu (K-0997).`
    + " Un chemin relatif ne rate pas : Chrome fabrique un profil NEUF sous le cwd du lanceur"
    + " (R08/, UserswilfrJosanV10profil/ a la racine du depot), sans session, et les sondes"
    + " « sitzung » sautent toutes en rendant un vert qui ne prouve rien.");
  process.exit(2);
}

// ============================================================
//  K-0087 (29.08) — UN RAPPORT NOMME « LETZTER-LAUF » N'APPARTIENT A
//  PERSONNE. Trois appelants ecrivaient dans le MEME fichier : la ronde
//  (couloir A, production, toutes les 10 min A L'EPOQUE — c'est ce
//  battement-la qui a fait sauter le quota de sortie le 03.09 ; il vaut
//  180 min depuis, voir l'en-tete), la Porte en P5 (ticket
//  local) et la Porte en P7 (production). Le dernier ecrivain effacait
//  la preuve du precedent — et un verdict qu'on ne peut plus relire
//  n'est pas une preuve.
//
//  LE FAIT MESURE VA PLUS LOIN QUE L'EFFACEMENT. Le rapport de la Porte
//  du 29.08 07:09 attestait, pour SES DEUX marches, « mode PRODUKTION,
//  1 sonde jouee » — alors que P5 lance `--serveur` (donc LOKAL) et
//  qu'un lauf complet joue 35 sondes. Les deux lignes etaient la copie
//  d'un rapport ETRANGER, celui d'un tick de 02:05. La Porte ne perdait
//  pas seulement sa mesure : elle ATTESTAIT celle d'un autre sous son
//  propre nom, et aucun lecteur ne pouvait s'en apercevoir.
//
//  L'appelant nomme donc son fichier, comme l'Oeil le fait deja pour un
//  sol etranger (K-0086). Le nom est un nom de FICHIER, pas un chemin :
//  une variable d'environnement ne doit pas pouvoir faire ecrire SCHIRM
//  hors du dossier des rapports, et le refus porte son motif.
// ============================================================
const RAPPORT_DEMANDE = (process.env.JOSAN_V10_SCHIRM_RAPPORT || "").trim();
if (RAPPORT_DEMANDE && !/^[A-Za-z0-9][A-Za-z0-9._-]*[.]json$/.test(RAPPORT_DEMANDE)) {
  console.error(`SCHIRM: JOSAN_V10_SCHIRM_RAPPORT REFUSE (« ${RAPPORT_DEMANDE} ») — un nom de fichier .json simple est`
    + " attendu, jamais un chemin : le rapport s'ecrit dans docs/AUTOPILOT/V10/ et nulle part ailleurs.");
  process.exit(2);
}
const NOM_RAPPORT = RAPPORT_DEMANDE || "SCHIRM-LETZTER-LAUF.json";

const dossierProben = join(ici, "proben");
const fichiers = readdirSync(dossierProben).filter((f) => f.endsWith(".schirm.mjs")).sort();
// 05.09 — LES SONDES DES 100 SCENARIOS TERRAIN NE SONT PAS LE TICKET.
//  La nuit du 04→05.09 a pose 155 sondes `s<nn>-*.schirm.mjs` (une par
//  scenario joue, phase HORS V10) a cote des 62 sondes de la maison. La
//  Porte P5 les a toutes jouees et s'est fait couper a 3003 s (budget de
//  50 min) — un ticket qui ne rend plus rien. SANS `--filtre`, tout fichier
//  dont le nom commence par `s` + chiffre est ECARTE (P5 comme P7, sans
//  toucher a leur appel) ; `--mit-szenarien` les rejoue toutes ; un
//  `--filtre` explicite (le mesureur qui joue SA sonde) n'est jamais touche.
//  `--ohne-szenarien` reste accepte : il dit la meme chose que le defaut.
const MIT_SZENARIEN = drapeau("--mit-szenarien");
// `zz-voie<n>-*` : les sondes de nettoyage/restauration des memes voies (l'une
// d'elles, effacee par sa voie en plein lauf, a coupe le ticket a 61/63).
const istSzenario = (f) => /^(s\d|zz-voie)/.test(f);
// Le tri du filtre se fait ICI, avant d'ouvrir Chrome : un filtre qui ne
// vise rien doit se dire tout de suite, pas apres 20 min d'ecluse.
const choisis = FILTRE ? fichiers.filter((f) => f.includes(FILTRE))
  : fichiers.filter((f) => MIT_SZENARIEN || !istSzenario(f));

// ============================================================
//  03.09 — UN VERT SANS SONDE JOUEE N'EST PAS UN VERT. `--filtre lohn-a13`
//  (une sonde qui n'existe pas encore, un nom mal recopie) parcourait zero
//  fichier, ne poussait aucune ligne, et sortait « SCHIRM: VERT » avec le
//  code 0 : l'appelant lisait un rapport a `sondes: []` comme une preuve.
//  Un organe de mesure qui n'a rien mesure ne rend pas un verdict.
// ============================================================
if (!choisis.length) {
  console.error(`SCHIRM: AUCUNE SONDE A JOUER${FILTRE ? ` (--filtre « ${FILTRE} »)` : ""} —`
    + ` ${fichiers.length} sonde(s) dans proben/, aucune retenue. Un lauf sans mesure ne rend pas un vert.`);
  process.exit(2);
}

let serveur = null;
// Le rapport porte SON nom et l'appel qui l'a produit : celui qui le
// retrouve plus tard sait de qui il est, sans avoir a le deduire du
// fichier qui le contient (K-0087).
const rapport = { joue_le: new Date().toISOString(), rapport: NOM_RAPPORT, aufruf: args.join(" "), base: BASE, mode: PROD ? "PRODUKTION" : "LOKAL", geplant: choisis.length, sondes: [], verdict: "VERT",
  // 11.09.2026 — la caméra factice est un FAIT du lauf : le fichier demandé et
  // celui que Chrome lit réellement (la copie dans le profil, KAMERA_EFFECTIVE).
  // null = vraie caméra, le scénario « caméra indisponible » du cahier.
  kamera: KAMERA ? { datei: KAMERA, effektiv: KAMERA_EFFECTIVE } : null };

// ============================================================
//  03.09.2026 — CE QU'UN TOUR COUTE, EN CHARGEMENTS DE L'APP.
//  Supabase a coupe le projet a 402 (exceed_egress_quota) et personne ne
//  pouvait dire de combien : le couloir savait a quelle CADENCE il lancait
//  SCHIRM, jamais ce qu'UN lauf consommait. Or c'est ici, et nulle part
//  ailleurs, qu'on ouvre les pages — le compte se prend a la source.
//  On compte la requete de DOCUMENT, celle qui tire l'app entiere : ni les
//  images ni les appels de donnees, qui ne disent pas « un ecran de plus ».
//  Ce qui part vers une AUTRE origine se compte a part au lieu de se
//  fondre dans le total : un document etranger n'est pas un chargement de
//  l'app, et un total qui melange les deux ment dans les deux sens.
//  Le compte est RENDU, jamais decisif : SCHIRM mesure son cout, il ne
//  refuse pas de mesurer a cause de lui.
// ============================================================
let ladungenApp = 0;
let ladungenFremd = 0;
const gardeZaehler = { ladungen: 0 };
const ladungenZaehlen = (page, compte) => {
  page.on("request", (r) => {
    if (r.resourceType() !== "document") return;
    if (!String(r.url()).startsWith(BASE)) { ladungenFremd++; return; }
    ladungenApp++;
    if (compte) compte.ladungen = (compte.ladungen || 0) + 1;
  });
};

// Declare hors du try : la fermeture du navigateur et la reddition du jeton
// appartiennent au `finally`, sinon un lauf qui jette laisse un Chrome
// orphelin ET l'ecluse tenue jusqu'a la sortie du processus (03.09).
let navigateur = null;
// 11.09.2026 — LE POOL DE NAVIGATEURS (ordre de le propriétaire : « chaque fenêtre Chrome ne
// doit plus se fermer, toutes les mesures se passent directement sur la fenêtre »).
// Si `chrome-pool.mjs` est en vie (carte C:\Users\wilfr\JosanV10\chrome-pool.json),
// le lanceur se CONNECTE au Chrome déjà ouvert de ce profil au lieu d'en lancer un,
// et s'en déconnecte à la fin sans le fermer. Sinon, il lance comme avant.
let poolVerbindung = null;
async function poolVerbinden(profil, kamera) {
  if (!profil) return null;
  let karte = null;
  try {
    const p = join(homedir(), "JosanV10", "chrome-pool.json");
    if (!existsSync(p)) return null;
    karte = JSON.parse(readFileSync(p, "utf8"));
  } catch { return null; }
  try {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 90000);
    const u = `http://127.0.0.1:${karte.port}/ws?profil=${encodeURIComponent(profil)}${kamera ? "&kamera=" + encodeURIComponent(kamera) : ""}`;
    const r = await fetch(u, { signal: ac.signal }).then((x) => x.json()).finally(() => clearTimeout(t));
    return r && r.ws ? { ...r, port: karte.port, profil } : null;
  } catch (e) {
    console.log(`  pool : injoignable (${String((e && e.message) || e).slice(0, 80)}) — lancement classique`);
    return null;
  }
}

// ============================================================
//  03.09.2026 (soir) — CES TROIS-LA VIVAIENT DANS LE `try`, ET LE
//  VERDICT LES LISAIT DEHORS.
//  `let sitzungLebt / sprungGrund / ohneMessung` etaient declares au
//  corps du try (bloc), et relus a la fin du fichier, HORS du bloc :
//  `if (ohneMessung && rapport.verdict === "VERT")` levait donc une
//  ReferenceError apres le `finally` — le rapport n'etait plus ecrit, le
//  verdict SANS MESURE de K-1713 n'atteignait jamais le disque, et
//  l'appelant relisait le rapport du lauf PRECEDENT (K-0087, encore).
//  Une variable que deux etages lisent se declare a l'etage qui les
//  contient tous les deux.
// ============================================================
let sitzungLebt = false;
let sprungGrund = null;
let ohneMessung = false;

try {
  if (drapeau("--serveur") && !PROD) serveur = await serveurLocal(repo, BASE);

  // L'ECLUSE DU NAVIGATEUR (29.08, decision de le propriétaire) — LE SCHIRM AUSSI.
  // C'est le lanceur le plus appele de la maison (dix references : la Porte
  // en P7, la ronde, les laufs). Le cabler ailleurs et pas ici laisserait
  // l'ecluse percee par sa plus grande porte : six mesureurs se relaieraient
  // proprement pendant qu'un SCHIRM ouvrirait un onzieme Chrome par-dessus.
  // 03.09 — LE CHIFFRE DE L'ATTENTE N'EXISTE QU'UNE FOIS. Il vivait DEUX
  // fois : dans `maxWartenMs` et, ecrit a la main, dans la phrase du refus.
  // Deux chiffres qui disent la meme chose derivent — et c'est la PHRASE que
  // le couloir recopie dans son constat, donc c'est elle qui aurait menti.
  //
  // 03.09 (soir) — ET LA COLLISION DE TEMPS EST FERMEE. Elle etait decrite
  // ici sans pouvoir y etre reparee : la ronde lancait SCHIRM avec un timeout
  // de 20 min, exactement ce qu'on attend l'ecluse. Obtenir l'ecluse a la
  // 19e minute, c'etait etre tue par SIGTERM a la seconde ou la premiere sonde
  // commence — sans que la garde `abbruch` plus bas puisse ecrire le rapport
  // rouge qui NOMME l'ecluse, donc sans que le motif vrai atteigne le journal.
  // Le chiffre a maintenant UN proprietaire (logik.mjs) et l'appelant DERIVE
  // le sien du sien : attente + une minute par sonde + reserve.
  const jetonSchirm = await nimmWennFrei(SCHLEUSE_ART, MOI_SCHIRM, { pollMs: 10000, maxWartenMs: SCHIRM_ECLUSE_WARTEN_MIN * 60000 });
  if (!jetonSchirm.genommen) {
    throw new Error("PAS PU MESURER A L'ECRAN : l'ecluse du navigateur est tenue depuis "
      + `${jetonSchirm.alterMin ?? "?"} min par ${jetonSchirm.wer ?? "un autre mesureur"}, `
      + `et ${SCHIRM_ECLUSE_WARTEN_MIN} min d'attente n'ont pas suffi. Aucun verdict n'est rendu plutot qu'un verdict faux.`);
  }
  // ============================================================
  //  03.09.2026 (soir) — COULOIR A · UN COFFRE NE SE COLLE PAS DANS UNE
  //  FENETRE QUI N'EXISTE PAS.
  //
  //  K-1715 §2 fait naitre la session DANS la fenetre, en collant le
  //  coffre au CLAVIER (Ctrl+V) depuis le presse-papiers de WINDOWS.
  //  Chrome en `headless: "new"` ne lit PAS ce presse-papiers-la : le
  //  collage rend ZERO signe. Mesure du 03.09 au soir, sur le build
  //  local, deux fois de suite : `input[type=email].value.length = 0`,
  //  `input[type=password].value.length = 0`, `form.checkValidity() =
  //  false`. Le clic sur « Anmelden » ne declenchait donc que la
  //  validation native du navigateur — AUCUN `onSubmit`, AUCUNE requete
  //  `/auth/v1/token` (0 requete relevee), `busy` jamais leve. Et le
  //  lauf rendait « les identifiants ont ete colles et soumis, aucune
  //  session n'est nee » : deux affirmations fausses, puis 30 sondes
  //  sautees sur 35 — a chaque tour, en local comme en production.
  //
  //  Le mode de la fenetre suit donc le GESTE qu'on va lui demander :
  //  des qu'un couloir peut se connecter par le coffre, la fenetre est
  //  REELLE. Les laufs sans profil (ou sans coffre) restent headless.
  // ============================================================
  const coffreVorab = coffreVorhanden();
  const karteVorab = couloirKarteLesen(PROFIL);
  const brauchtFenster = !!(PROFIL && karteVorab.karte && !karteVorab.karte.sitzung_kopiert && coffreVorab.da);
  if (brauchtFenster) {
    console.log("  fenetre : REELLE (non headless) — le coffre colle au clavier depuis le presse-papiers de Windows,"
      + " que Chrome headless ne lit pas (collage mesure a 0 signe, 03.09)");
  }
  poolVerbindung = brauchtFenster ? null : await poolVerbinden(PROFIL, KAMERA ? KAMERA_EFFECTIVE : null);
  if (poolVerbindung) {
    navigateur = await puppeteer.connect({ browserWSEndpoint: poolVerbindung.ws,
      protocolTimeout: Math.max(420, SITZUNG_SCHIRM_SEKUNDEN.mitJeton) * 1000 });
    console.log(`  navigateur : PARTAGÉ par le pool (ouvert depuis ${poolVerbindung.seit}, ${poolVerbindung.benutzt}e usage) — aucun lancement`);
  } else navigateur = await puppeteer.launch({
    executablePath: chromePfad(), headless: brauchtFenster ? false : "new",
    userDataDir: PROFIL || undefined,
    // 11.09.2026 — UN APPEL CDP NE SURVIT PAS AU BUDGET. Puppeteer attend 180 s
    // par défaut avant de déclarer un appel perdu (protocolTimeout) : la page
    // de garde du lauf caméra est ainsi restée « unentschieden » 184 s sur les
    // 150 accordées (VT2609-RZ-mat-camera-check.json, lesefehler « Runtime.
    // callFunctionOn timed out »). Le plafond suit la plus longue patience de
    // la page de garde — un seul propriétaire, gemeinsam.mjs — soit 150 s.
    // La bissection du même jour (drapeaux Chrome seuls, polyfill jsQR seul,
    // les deux, sans caméra : VT2609-KAMERA-BISSEKT-*.json) n'a rien reproduit,
    // page de garde décidée en 2 à 6 s dans les quatre cas : accident isolé.
    // 11.09.2026, LAUF 2 — la page se fige parfois plus de 150 s (mémoire de la machine
    // à 0,5 Go, Defender sur le profil, horloge de test qui capture une pile à chaque
    // Date.now) puis repart : deux libérations Kraftstoff perdues sur « callFunctionOn
    // timed out » alors que la suivante passait. On laisse à un appel de page jusqu'à
    // sept minutes avant de le déclarer perdu ; un geste lent vaut mieux qu'un faux rouge.
    protocolTimeout: Math.max(420, SITZUNG_SCHIRM_SEKUNDEN.mitJeton) * 1000,
    // Un profil de mesure est JETABLE : il ne doit rien telecharger ni rien
    // garder (29.08 — 66 Mo de composants Chrome par couloir neuf).
    args: [...chromeSandkastenArgs(), "--no-first-run", "--disable-extensions", "--hide-scrollbars", "--disable-gpu",
      "--disable-component-update", ...(KAMPAGNE ? [] : ["--disk-cache-size=1", "--media-cache-size=1"]),
      // 11.09.2026 — LA CAMÉRA DE TEST (VT2609) : rien de tout cela n'existe
      // quand KAMERA est vide (voir sa garde plus haut, à côté de uhrInstallieren).
      ...(KAMERA ? ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream",
        // KAMERA_EFFECTIVE, jamais KAMERA : la copie dans le profil (plus haut)
        // est ce que le service de capture video peut reellement lire.
        `--use-file-for-fake-video-capture=${KAMERA_EFFECTIVE}`] : [])],
  });

  // ============================================================
  //  n°364 · UN PROFIL N'EST PAS UNE SESSION. La garde ci-dessous ne
  //  lisait que la PRÉSENCE de --profil : un dossier de profil créé puis
  //  jamais connecté laissait les sondes « sitzung » se jouer sans
  //  authentification, et rougir à faux devant l'écran d'accueil. On lit
  //  donc la session UNE fois, ici, et son absence devient un SAUT AVEC
  //  MOTIF — un refus exige son motif.
  //
  //  n°379 · ET ON LA LIT À L'ÉCRAN, PAS DANS LE STOCKAGE. Le 28.08, ce
  //  rapport portait « profil : session VIVANTE (jeton jusqu'au …) »
  //  pendant que le lauf rougissait sur « le rôle Administrator est
  //  actif » et « la section STUNDENLÖHNE JE MITARBEITER se rend » —
  //  deux assertions qui ne peuvent être vraies hors session. Le jeton
  //  du disque survit à la session ; seule l'app peut dire si elle
  //  travaille. La page de garde est ouverte DANS LE MÊME NAVIGATEUR
  //  que les sondes : ce qu'elle mesure est ce qu'elles rencontreront.
  //  Le constat du JETON reste au rapport — le n°368 exige un sujet et
  //  une date — mais il ne décide plus rien.
  // ============================================================
  // ============================================================
  //  03.09.2026 — K-1713 · CE QUE LA PAGE DE GARDE LAISSE AU LAUF.
  //  Le motif du saut vient desormais de la GARDE elle-meme
  //  (sitzungAmSchirm.sprungGrund) : il etait redige ici, en dur, et
  //  disait « le profil ne porte AUCUNE session » alors que la garde
  //  venait de lire un jeton VALIDE et un ecran encore indecis. Deux
  //  phrases pour un meme fait : c'est toujours la seconde qui ment.
  //  `ohneMessung` porte l'autre moitie : un lauf qui n'a PAS PU mesurer
  //  ne rend pas un vert, il rend SANS MESURE (exit 2).
  // ============================================================
  if (PROFIL) {
    let schirm = { lebt: false, zustand: "unlesbar", grund: "profil illisible (la page n'a pas repondu)", sekunden: 0 };
    let befund = { lebt: false, motif: "jeton non relu (la page n'a pas repondu)" };
    // K-1715 §2 : ce que ce profil EST (couloir ou maitre), et ce que
    // l'instrument s'est autorise a faire. Declares ici pour que le
    // rapport les porte meme quand la page de garde a jete.
    let karte = { karte: null, befund: "carte de couloir non lue (la page n'a pas repondu)" };
    let anmeldung = { ja: false, versucht: false, grund: "la page de garde n'a pas pu etre lue : rien n'a ete tente" };
    // La carte du compte de campagne et son coffre, lus plus bas. Declares ici
    // pour que le rapport les porte meme si la page de garde reste illisible.
    let kampagne = { karte: { karte: null, befund: "carte de campagne non lue" }, coffre: { da: false }, erlaubt: { ja: false, code: "nicht_gelesen", grund: "la page de garde n'a pas pu etre lue" } };
    const sonde = await navigateur.newPage();
    await uhrInstallieren(sonde);
    await kameraInstallieren(sonde);
    sonde.setDefaultNavigationTimeout(NAVIGATION_PLAFOND_MS);   // K-0395
    // 03.09 — LA PAGE DE GARDE CHARGE L'APP, ELLE AUSSI. L'oublier ferait
    // dire au rapport un chargement de moins que ce que le quota a paye.
    ladungenZaehlen(sonde, gardeZaehler);
    try {
      // ============================================================
      //  03.09.2026 (soir) — K-1761 §2 · UNE PAGE DE GARDE NE SE REND PAS
      //  SUR UN SEUL ESSAI. Un unique `goto` qui jette (ERR_ABORTED)
      //  figeait `schirm={zustand:"unlesbar"}`, le geste du coffre
      //  n'etait meme pas TENTE, et 29 sondes sautaient — sous un VERT
      //  (SCHIRM-COULOIR-A-LOKAL2.json). Le caractere TRANSITOIRE est
      //  mesure : le MEME goto, sur le MEME serveur et le MEME profil,
      //  rend 200 en 116 ms d'un tour a l'autre et jette en 40 ms au
      //  suivant. Trois essais, et l'echec final NOMME les trois.
      // ============================================================
      const versucheGoto = [];
      for (let essai = 1; essai <= 3; essai++) {
        try {
          await sonde.goto(BASE, { waitUntil: "domcontentloaded" });
          versucheGoto.push(`essai ${essai} : ouvert`);
          break;
        } catch (e) {
          versucheGoto.push(`essai ${essai} : ${String((e && e.message) || e).slice(0, 90)}`);
          if (essai === 3) throw new Error(`la page de garde n'a pas pu etre ouverte en 3 essais — ${versucheGoto.join(" | ")}`);
          await new Promise((r) => setTimeout(r, 1500));
        }
      }
      if (versucheGoto.length > 1) console.log(`  profil : page de garde ouverte au ${versucheGoto.length}e essai (${versucheGoto.join(" | ")})`);
      // Le JETON se lit d'abord, a la seconde ou l'ancien garde le lisait :
      // sinon l'app, qui jette la cle des que son relevement echoue, ferait
      // disparaitre du rapport la contradiction meme que le n°379 nomme.
      await new Promise((r) => setTimeout(r, 1200));
      // ============================================================
      //  11.09.2026, 19 h 15 — PREMIER PASSAGE D'UN PROFIL SUR UN BUILD NEUF. La page
      //  de garde est restée sur « JOSAN · COCKPIT · WIRD GELADEN » 313 s (kraftstoff,
      //  passe des rouges, juste après la publication de C8sNuizA) : l'index en cache
      //  demande des morceaux qui ne sont plus servis, et la lecture de session rendait
      //  « unentschieden » puis SANS MESURE. On compare le build servi au build de la
      //  page et on recharge (trois fois au plus) AVANT de lire la session.
      // ============================================================
      try {
        const hashVon = (h) => (String(h || "").match(/assets\/index-([A-Za-z0-9_-]+)\.js/) || [])[1] || null;
        const serviert = /^https?:/.test(BASE) ? await fetch(BASE, { signal: AbortSignal.timeout(15000) }).then((r) => r.text()).then(hashVon).catch(() => null) : null;
        let congedie = false;
        for (let i = 0; i < 4 && serviert; i++) {
          const seite = await sonde.evaluate(() => { const s = document.querySelector('script[src*="assets/index-"]'); return s ? s.getAttribute("src") : null; }).then(hashVon).catch(() => null);
          if (seite === serviert) { if (i) console.log(`  profil : page de garde rechargée ${i} fois${congedie ? " (Service Worker congédié)" : ""} pour le build ${serviert}`); break; }
          // ============================================================
          //  12.09.2026, 02 h 50 — LE SERVICE WORKER DU BUILD MORT. Un simple
          //  rechargement ne suffit pas : c'est l'ANCIEN Service Worker qui
          //  sert l'ancien `index.html` depuis son cache, et cet index demande
          //  des morceaux que le nouveau build ne sert plus. La page reste sur
          //  « JOSAN · COCKPIT · WIRD GELADEN » jusqu'à ce que le nouveau
          //  `sw.js` s'active et renavigue ses clients — bien après les 150 s
          //  de patience du lecteur d'écran, qui rendait « unentschieden »,
          //  puis SANS MESURE (mesure : DOK-LUECKE, deux tours perdus).
          //
          //  Au deuxième tour, on congédie donc le Service Worker et on vide
          //  le Cache Storage de CE profil de mesure, puis on recharge. Cela
          //  ne touche AUCUNE donnée de l'app (ni KV, ni base, ni session) :
          //  seulement l'étagère où le navigateur garde les fichiers du build.
          // ============================================================
          if (i >= 1 && !congedie) {
            congedie = true;
            await sonde.evaluate(async () => {
              if (navigator.serviceWorker) {
                const regs = await navigator.serviceWorker.getRegistrations().catch(() => []);
                await Promise.all(regs.map((r) => r.unregister().catch(() => null)));
              }
              if (window.caches) {
                const kl = await caches.keys().catch(() => []);
                await Promise.all(kl.map((k) => caches.delete(k).catch(() => null)));
              }
            }).catch(() => null);
          }
          await sonde.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 8000 }).catch(() => null);
          await sonde.reload({ waitUntil: "domcontentloaded" }).catch(() => null);
          await new Promise((r) => setTimeout(r, 1500));
        }
      } catch { /* la lecture de session dira */ }
      // ============================================================
      //  24.09.2026, 09 h 30 — LA PAGE DE GARDE RENAVIGUEE PENDANT QU ON LA
      //  LIT. Premier passage du profil master apres la bascule de 09:03
      //  (index-DhlQMt9P) : le nouveau Service Worker s active et renavigue
      //  ses clients AU MILIEU de la lecture ; puppeteer jette « Execution
      //  context was destroyed, most likely because of a navigation », le
      //  catch plus bas fige `unlesbar`, aucune connexion n est tentee, et
      //  les 29 ancres du profil sautent sous « le profil ne porte AUCUNE
      //  session (n°364) » — faux. Une navigation n est pas une reponse :
      //  on attend que la page se pose et on relit, trois fois au plus.
      // ============================================================
      const renavigiert = (e) => /Execution context was destroyed|most likely because of a navigation|Cannot find context with specified id|Target closed|detached Frame/i.test(String((e && e.message) || e));
      for (let lecture = 1; ; lecture++) {
        try {
          befund = sitzungBefund(await speicherSchluessel(sonde));
          // K-1713 : le jeton ne decide pas de la session (n°379) — il decide
          // de la PATIENCE (l'app met > 40 s a se poser en production, K-1714)
          // et du droit de conclure a une absence.
          schirm = await sitzungAmSchirm(sonde, { jetonLebt: !!befund.lebt, jetonMotif: befund.motif, aufProfilwahl: durchDieProfilwahl });
          if (lecture > 1) console.log(`  profil : page de garde relue apres ${lecture - 1} renavigation(s) du Service Worker`);
          break;
        } catch (e) {
          if (!renavigiert(e) || lecture >= 3) throw e;
          await sonde.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 20000 }).catch(() => null);
          await new Promise((r) => setTimeout(r, 2500));
        }
      }

      // ============================================================
      //  03.09.2026 (soir) — K-1715 §2 · UN COULOIR SE FAIT SA PROPRE
      //  SESSION, DANS LA FENETRE OU IL MESURE.
      //
      //  Depuis §1, la serie fabrique les couloirs du pool avec
      //  --ohne-sitzung : le maitre de le propriétaire n'est plus copie, donc
      //  plus jamais deconnecte par la rotation du refresh token. Le
      //  mesureur arrive alors DEVANT LE FORMULAIRE — un fait honnete,
      //  mais qui ferait sauter toutes les sondes « sitzung » et
      //  rendrait SANS MESURE a chaque tour.
      //
      //  Il se connecte donc lui-meme, ici, par le coffre DPAPI (n°379,
      //  Wortlaut 181 / Q19b) : dans CETTE fenetre, sur CE profil. La
      //  session qui nait ainsi a sa PROPRE famille de refresh token —
      //  elle ne fait tourner ni celle du maitre ni celle d'un autre
      //  mesureur.
      //
      //  QUI Y A DROIT est tranche par une fonction PURE et testee
      //  (gemeinsam.mjs, anmeldungImFensterErlaubt) : jamais le profil
      //  MAITRE (il ne porte pas de carte de couloir : sa connexion
      //  reste le geste de le propriétaire), jamais un couloir qui porte deja
      //  une copie de session, jamais sans coffre. Et un echec ne
      //  devient PAS un vert : il devient SANS MESURE, avec le motif que
      //  le geste a rendu.
      // ============================================================
      karte = couloirKarteLesen(PROFIL);
      const coffre = coffreVorhanden();
      // La carte de campagne se lit TOUJOURS : elle ne coute qu un fichier en
      // clair, et elle doit figurer au rapport meme quand elle ne sert pas.
      const kampagneKarte = kampagneKarteLesen(PROFIL);
      const kampagneCoffre = kampagneCoffreVorhanden();
      kampagne = { karte: kampagneKarte, coffre: kampagneCoffre,
        erlaubt: kampagneAnmeldungErlaubt({ profil: PROFIL, zustand: schirm.zustand, karte: kampagneKarte.karte, coffre: kampagneCoffre.da, coffrePfad: kampagneCoffre.datei }) };
      anmeldung = anmeldungImFensterErlaubt({
        profil: PROFIL, zustand: schirm.zustand, karte: karte.karte,
        coffre: coffre.da, coffrePfad: coffre.datei,
      });
      anmeldung.karte = karte.befund;
      if (anmeldung.ja) {
        console.log(`  profil : connexion DANS LA FENETRE (coffre) — ${anmeldung.grund}`);
        const geste = await anmeldenImFenster(sonde, { sekunden: 20, aufProfilwahl: durchDieProfilwahl });
        anmeldung.versucht = true;
        anmeldung.geste = geste.geste;
        anmeldung.ergebnis = { lebt: geste.lebt, zustand: geste.zustand, grund: geste.grund, sekunden: geste.sekunden };
        if (geste.lebt) {
          // On RELIT la page de garde : c'est l'ecran, jamais le retour du
          // geste, qui dit ce que les sondes vont rencontrer (n°379).
          schirm = await sitzungAmSchirm(sonde, {
            jetonLebt: true,
            jetonMotif: "session nee dans la fenetre par le coffre (K-1715 §2)",
            aufProfilwahl: durchDieProfilwahl,
          });
          console.log(`  profil : apres connexion, l'ecran dit « ${schirm.zustand} » — ${schirm.grund || ""}`);
        } else {
          schirm = {
            ...schirm, lebt: false, ohneMessung: true,
            sprungGrund: "SANS MESURE : le couloir part sans session (K-1715 §1) et la connexion dans la fenetre "
              + `par le coffre n'a PAS abouti — ${geste.grund}. Aucun vert ne se rend sur ce lauf.`,
          };
        }
      } else if (kampagne.erlaubt.ja) {
        // ============================================================
        //  14.09.2026 — LE COMPTE DE CAMPAGNE SE CONNECTE ICI AUSSI.
        //
        //  Les vingt-neuf profils de la campagne VT2609 ne sont ni le
        //  maitre ni des couloirs : ils ne portent pas de carte de
        //  couloir, donc `anmeldungImFensterErlaubt` les refuse avec
        //  « kein_couloir » — et jusqu ici le lauf s arretait la.
        //
        //  MESURE DU 14.09 : `vt2609-profile.mjs` ouvre le profil
        //  `unterkunft` et voit l application ; six secondes plus tard le
        //  lanceur ouvre le MEME dossier et voit le formulaire. Les deux
        //  disent vrai : le refresh token de Supabase TOURNE a chaque
        //  chargement, le premier navigateur le consomme, le second
        //  arrive avec un jeton depense. C est K-1715 §1 sous un autre
        //  jour, et la reparation est celle de K-1715 §2 : la session
        //  nait DANS la fenetre qui mesure, jamais dans une autre.
        //
        //  Le droit est tranche par une fonction pure
        //  (oeil/vt2609-anmeldung.mjs) : il faut une carte de campagne
        //  qui nomme le compte, le coffre des comptes sur ce poste, et
        //  un formulaire a l ecran. Un echec ne devient pas un vert : il
        //  devient SANS MESURE avec son motif.
        // ============================================================
        console.log(`  profil : connexion DANS LA FENETRE (campagne) — ${kampagne.erlaubt.grund}`);
        // ============================================================
        //  17.09.2026 — UNE SESSION NE PEUT PAS NAITRE SOUS UNE HORLOGE
        //  QUI MENT, ET C EST LA TROISIEME FOIS QUE CE PIEGE SE PAIE.
        //
        //  L horloge de test place la page au jour du geste, vingt jours
        //  dans le futur ; un garde rend l heure REELLE quand l appel vient
        //  du morceau `assets/supabase-*` (commentaire du 11.09, apres les
        //  33 rafraichissements en 8 s et le 429 du 10.09 au soir). Ce
        //  garde protege un jeton DEJA POSE. Il ne protege pas une session
        //  qui NAIT : le jeton est emis a l heure reelle et relu a l heure
        //  feinte, donc perime de vingt jours a la seconde ou il naquit.
        //  L ecran repart alors sur le formulaire, sans message d erreur.
        //
        //  MESURE : la meme soumission reussit en 6 a 8 s sans horloge
        //  (sonde posee sur chefin puis teamleiter le 14.09) et tient 72 s
        //  sans un mot avec l horloge. La campagne ne l a jamais rencontre
        //  parce que ses profils portaient toujours une session ouverte
        //  d avance ; le jour ou il a fallu en ouvrir une, deux fenetres
        //  ont perdu leur lauf dessus.
        //
        //  On remet donc l heure VRAIE le temps de la connexion, et on
        //  repose la cible aussitot apres. `setzen` ecrit sa cible dans le
        //  sessionStorage : elle survit aux rechargements qui suivent.
        // ============================================================
        const uhrZiel = UHR || null;
        if (uhrZiel) {
          const echt = await sonde.evaluate(() => (window.__josanUhr ? window.__josanUhr.echt() : Date.now()));
          await sonde.evaluate((iso) => window.__josanUhr && window.__josanUhr.setzen(iso), new Date(echt).toISOString());
          console.log("  horloge : remise a l'heure REELLE le temps de la connexion (une session ne nait pas sous une horloge qui ment)");
        }
        const geste = await anmeldenVt2609ImFenster(sonde, { karte: kampagne.karte.karte, sekunden: 20, aufProfilwahl: durchDieProfilwahl });
        if (uhrZiel) {
          await sonde.evaluate((iso) => window.__josanUhr && window.__josanUhr.setzen(iso), uhrZiel);
          const pose = await sonde.evaluate(() => (window.__josanUhr ? window.__josanUhr.ziel() : null));
          console.log(`  horloge : reposee au ${pose || uhrZiel}`);
        }
        anmeldung = { ...anmeldung, kampagne: true, versucht: true, geste: geste.geste, ergebnis: { lebt: geste.lebt, zustand: geste.zustand, grund: geste.grund, sekunden: geste.sekunden } };
        if (geste.lebt) {
          schirm = await sitzungAmSchirm(sonde, { jetonLebt: true, jetonMotif: "session nee dans la fenetre pour un compte de campagne (14.09)", aufProfilwahl: durchDieProfilwahl });
          console.log(`  profil : apres connexion, l'ecran dit « ${schirm.zustand} » — ${schirm.grund || ""}`);
        } else {
          schirm = { ...schirm, lebt: false, ohneMessung: true,
            sprungGrund: `SANS MESURE : le profil de campagne part sans session et la connexion dans la fenetre n'a PAS abouti — ${geste.grund}. Aucun vert ne se rend sur ce lauf.` };
        }
      } else if (anmeldung.code === "kein_coffre") {
        // 03.09 (soir) — K-1715 §2 · LE CAS QUE §1 VIENT DE CREER, ET QUI
        // AURAIT RENDU UN VERT SILENCIEUX. Depuis --ohne-sitzung, le
        // couloir du pool arrive VOLONTAIREMENT sans session. Si le coffre
        // n'est pas pose sur ce poste, personne ne peut la lui faire : les
        // sondes « sitzung » sauteront TOUTES, chaque tour, et l'ancien
        // chemin (formulaire tenu = absence MESUREE) aurait rendu VERT,
        // exit 0. Ce n'est pas une absence de session, c'est une absence
        // de MOYEN — donc SANS MESURE, avec le geste qui la repare.
        schirm = { ...schirm, ohneMessung: true, sprungGrund: `SANS MESURE : ${anmeldung.grund}` };
        console.log(`  profil : SANS MESURE — ${anmeldung.grund}`);
      } else if (!schirm.lebt && schirm.zustand === "anmeldeformular") {
        // Le formulaire tient et personne ne se connectera : le motif du
        // refus vaut mieux qu'un saut muet.
        console.log(`  profil : PAS de connexion automatique — ${anmeldung.grund}`);
      }
    } catch (e) {
      schirm = { lebt: false, zustand: "unlesbar", grund: `profil illisible : ${String(e).slice(0, 120)}`, sekunden: 0 };
    }
    await sonde.close();
    sitzungLebt = !!schirm.lebt;
    ohneMessung = !!schirm.ohneMessung;
    sprungGrund = schirm.sprungGrund || null;
    rapport.sitzung = sitzungLebt ? "VIVANTE" : (ohneMessung ? "UNBEKANNT" : "ABSENTE");
    rapport.profil = PROFIL;
    rapport.sitzung_schirm = schirm;
    rapport.sitzung_befund = befund;   // le JETON : nommé, jamais décisif (n°379)
    rapport.anmeldung_im_fenster = anmeldung;   // K-1715 §2 : ce qui a été permis, tenté, obtenu — et pourquoi
    // K-1761 §1 : la porte du profil est un FAIT du lauf — rencontree ou non,
    // traversee ou non. Sans lui, un « unentschieden » ne se relit pas.
    rapport.profilwahl = {
      name: PROFIL_NAME,
      angetroffen: profilwahlGeklickt !== null,
      durchschritten: profilwahlGeklickt === true,
      durch_die_garde: !!schirm.profilwahlDurchschritten,
      // 24.09.2026 — le geste neutre avant le choix du profil (null : la porte
      // n a pas ete rencontree, rien n a ete clique).
      ladewache: gardeLadewache,
    };
    console.log(`  profil : ${PROFIL}`);
    console.log(`  profil : session ${rapport.sitzung} a l'ECRAN`
      + ` (etat « ${schirm.zustand} » apres ${schirm.sekunden} s`
      + `${schirm.geplant_sekunden ? ` sur ${schirm.geplant_sekunden} s accordees` : ""}) — ${schirm.grund}`);
    console.log(`  profil : le jeton du disque dit « ${befund.lebt ? "vivant" : "absent"} »`
      + (befund.echeance ? ` (jusqu'au ${befund.echeance})` : "")
      + ` — ${befund.motif} [n°379 : il ne decide rien]`);
    if (ohneMessung) {
      console.log("  profil : SANS MESURE — l'ecran est reste INDECIS alors que le jeton VIT."
        + " Les sondes « sitzung » sont sautees, et ce lauf ne rendra PAS un vert (K-1713).");
    }
  }

  // ============================================================
  //  29.08 (en jugeant K-0087) — UN FICHIER DE `proben/` POUVAIT TUER
  //  SCHIRM, ET LE FAISAIT DEPUIS UNE JOURNEE.
  //
  //  `lohn-a1-schreibrecht-cloture-rollen.schirm.mjs` n'etait pas une
  //  sonde : c'etait un lauf autonome, sans `export const probe`, dont
  //  la derniere ligne appelait `process.exit(...)`. Comme il portait le
  //  suffixe des sondes, SCHIRM l'importait — et un `process.exit` au
  //  corps d'un module s'execute A L'IMPORT. Depuis le 28.08 14:50,
  //  chaque lauf non filtre mourait la, apres CINQ sondes sur
  //  trente-cinq, AVEC LE CODE 0 et SANS ECRIRE SON RAPPORT.
  //
  //  La Porte voyait donc « P5 vert », « P7 vert », et allait lire le
  //  rapport partage — celui d'un tiers, vieux de cinq heures. C'est
  //  ainsi que K-0087 a pu rester invisible : le fichier commun tenait
  //  toujours un substitut plausible sous la main. Deux defauts qui se
  //  cachaient l'un l'autre.
  //
  //  LE CADRE SE GARDE DONC LUI-MEME, ET IL LE FAIT AVANT D'IMPORTER :
  //  une fois le module charge, il est trop tard, on ne survit pas a un
  //  `process.exit` d'autrui. Un fichier refuse rend le lauf ROUGE : un
  //  organe de mesure qui n'a pas pu tout jouer ne rend pas un vert.
  // ============================================================
  for (const f of choisis) {
    const source = readFileSync(join(dossierProben, f), "utf8");
    // On lit le CODE, pas les commentaires : ce fichier-ci parle de
    // `process.exit` et d'`export const probe` dans sa propre garde, et
    // une sonde a le droit d'en parler aussi.
    const code = source.replace(/^[ \t]*[/][/].*$/gm, "");
    const tueur = /(^|[^/*A-Za-z0-9_.])process[.]exit[ \t]*[(]/m.test(code);
    if (tueur || !/export[ \t]+const[ \t]+probe[ \t]*=/.test(code)) {
      const motif = tueur
        ? "ce fichier appelle process.exit() au corps du module : l'importer TUERAIT SCHIRM en pleine course. Un lauf autonome vit dans schirm/laeufe/, pas dans schirm/proben/."
        : "ce fichier n'offre aucun `export const probe` : ce n'est pas une sonde. Un lauf autonome vit dans schirm/laeufe/.";
      console.log(`  ROUGE ${f}  REFUSE — ${motif}`);
      rapport.sondes.push({ nom: f, verdict: "ROUGE", refus_cadre: motif, assertions: [], mesures: {}, console_erreurs: [] });
      rapport.verdict = "ROUGE";
      continue;
    }
    // 03.09 — LA GARDE CI-DESSUS NE COUVRE QUE CE QU'ELLE SAIT LIRE. Elle
    // arrete le `process.exit` et l'absence d'`export const probe` ; elle ne
    // peut rien contre un module qui JETTE a l'import (une faute de syntaxe,
    // un `import` vers un outil renomme — lohn-monat-suchen.mjs vient d'etre
    // remanie, un chemin faux suffirait). Non rattrapee, cette exception
    // quittait la boucle, sautait les sondes restantes et n'ecrivait rien
    // d'elle : exactement le trou de K-0087, par une autre porte. Le fichier
    // fautif rougit sous son nom, et la volee continue.
    let probe;
    try {
      ({ probe } = await import(pathToFileURL(join(dossierProben, f)).href));
    } catch (e) {
      const motif = `ce fichier a JETE a l'import, avant la premiere assertion : ${String(e).slice(0, 300)}`;
      console.log(`  ROUGE ${f}  IMPORT IMPOSSIBLE — ${motif}`);
      rapport.sondes.push({ nom: f, verdict: "ROUGE", refus_cadre: motif, assertions: [{ ok: false, phrase: motif }], mesures: {}, console_erreurs: [] });
      rapport.verdict = "ROUGE";
      continue;
    }
    // Le nom de FICHIER supplee un `nom` oublie : une ligne de rapport sans
    // sujet ne se relit pas (n°368).
    const ligne = { nom: probe.nom || f, origine: probe.origine || "", verdict: "VERT", assertions: [], mesures: {}, console_erreurs: [] };

    if (probe.braucht === "sitzung" && (!PROFIL || !sitzungLebt)) {
      ligne.verdict = "UEBERSPRUNGEN";
      // 03.09 — K-1713 : LE MOTIF DU SAUT DIT LA VERITE, OU IL NE DIT RIEN.
      // Il affirmait « le profil ne porte AUCUNE session (n°364) » dans TOUS
      // les cas ou l'ecran n'avait pas conclu — y compris quand la garde
      // venait de lire un jeton valide et un ecran encore en chargement. Le
      // motif vient donc de la GARDE, qui seule a vu les deux faits ; la
      // phrase du n°364 ne survit que la ou elle est vraie (aucun profil).
      ligne.motif = PROFIL
        ? (sprungGrund || "sonde d'ecran authentifie, le profil fourni ne porte AUCUNE session (n°364) : le geste d'anmeldung reste a faire")
        : "sonde d'ecran authentifie, aucun --profil fourni (jamais celui de la campagne)";
      if (ohneMessung) ligne.ohne_messung = true;
      rapport.sondes.push(ligne);
      console.log(`  saut  ${ligne.nom}  (${ligne.motif})`);
      continue;
    }

    // n°376 (27.08 soir, Q20 branche b) : « oeffentlich » veut dire ce
    // qu'un VISITEUR ANONYME voit — jamais un onglet de plus dans le
    // navigateur du profil. Tant que --profil restait absent des courses
    // de production, les deux se confondaient (aucune session nulle
    // part). Le brancher pour P7 (n°180) a fait mentir lohn-ohne-sitzung
    // en direct : sa page HERITAIT la session du profil (meme navigateur,
    // memes cookies), et « sans session, le lien profond rend le
    // formulaire » devenait faux — mesure en production, PORTE ROUGE.
    // Chaque sonde « oeffentlich » recoit donc son propre contexte
    // isole, sans aucun cookie du profil, quelle que soit la sonde et
    // quel que soit --profil ; « sitzung » seule partage le navigateur
    // du profil, qui est tout son sens.
    const contexteIsole = probe.braucht === "oeffentlich" ? await navigateur.createBrowserContext() : null;
    const page = contexteIsole ? await contexteIsole.newPage() : await navigateur.newPage();
    await uhrInstallieren(page);
    await kameraInstallieren(page);
    // K-0395 (schirm|plafond-de-navigation) : le plafond Puppeteer par defaut
    // (30 s) est ATTEIGNABLE sous la charge reelle d'une campagne — mesure
    // 46-50 s sur domcontentloaded, 3 fois sur 3 — et franchi, la sonde meurt
    // sur sa premiere ligne sans jouer une assertion. 31 des 34 sondes s'en
    // remettaient au defaut. Le plafond se pose ICI, une fois, pour toutes ;
    // les attentes de chaque sonde restent les siennes (rendre une sonde
    // patiente peut la rendre aveugle : ce n'est pas le meme geste).
    page.setDefaultNavigationTimeout(NAVIGATION_PLAFOND_MS);
    // Une navigation ne tue plus la recette : deux reprises au plus, comptees
    // sur la ligne (`kontext_zerstoert`). Le pourquoi est dans le module.
    kontextUeberleben(page, ligne);
    // 03.09 — le cout de CETTE sonde, sur SA ligne : un tour cher se lit
    // alors par sonde, et non comme un total qu'on ne sait pas repartir.
    ladungenZaehlen(page, ligne);
    // n°384 : une ligne de console qui ne dit pas DE QUOI elle parle ne se
    // trie pas. « Failed to load resource: net::ERR_INTERNET_DISCONNECTED »
    // est le MÊME texte pour un morceau de l'app et pour un appel à la table
    // de l'argent — deux faits sans rapport. Chrome porte l'URL dans la
    // LOCALISATION du message, jamais dans son texte : on la recopie ici, une
    // fois pour toutes les sondes, et le tri (comme le rapport) peut enfin
    // nommer ce qui est tombé. Les `muster` déjà écrits ne sont pas ancrés en
    // fin de chaîne : ils continuent de viser ce qu'ils visaient.
    page.on("console", (m) => {
      if (m.type() !== "error") return;
      const ort = (m.location() || {}).url || "";
      ligne.console_erreurs.push(m.text().slice(0, 200) + (ort ? ` @ ${ort.slice(0, 200)}` : ""));
    });
    page.on("pageerror", (e) => ligne.console_erreurs.push(String(e).slice(0, 200)));
    await page.setViewport({ width: 1280, height: 900 });
    // ============================================================
    //  11.09.2026, 17 h 30 — LE PREMIER PASSAGE APRÈS UN DÉPLOIEMENT. Le profil
    //  garde l'index du build précédent ; ses anciens morceaux ne sont plus servis,
    //  `vite:preloadError` (main.jsx) recharge la page, et le premier evaluate de la
    //  recette meurt (« Execution context was destroyed » : rz-vw-pruefungsschein
    //  pass 1, rz-dok-material, sur cwRzQsHN). On charge donc la maison UNE fois ici,
    //  on compare le build que le serveur sert à celui que la page porte, et on
    //  recharge tant qu'ils diffèrent (trois fois au plus) ; le résultat est mesuré.
    // ============================================================
    if (/^https?:/.test(BASE)) {
      try {
        await page.goto(BASE, { waitUntil: "networkidle2" });
        const hashVon = (h) => (String(h || "").match(/assets\/index-([A-Za-z0-9_-]+)\.js/) || [])[1] || null;
        const serviert = await fetch(BASE, { signal: AbortSignal.timeout(15000) }).then((r) => r.text()).then(hashVon).catch(() => null);
        let seite = null, versuche = 0;
        for (; versuche < 3; versuche++) {
          seite = await page.evaluate(() => { const s = document.querySelector('script[src*="assets/index-"]'); return s ? s.getAttribute("src") : null; }).then(hashVon).catch(() => null);
          if (!serviert || seite === serviert) break;
          await page.waitForNavigation({ waitUntil: "networkidle2", timeout: 8000 }).catch(() => null);
          await page.reload({ waitUntil: "networkidle2" }).catch(() => null);
        }
        ligne.mesures.build_beim_start = { serviert, seite, nachgeladen: versuche };
      } catch (e) { ligne.mesures.build_beim_start = { fehler: String((e && e.message) || e).slice(0, 120) }; }
    }
    // La langue du poste se fixe UNE FOIS, ici, avant que la recette ne joue :
    // un profil Chrome laissé en français par une mesure d'hier rendait « 📷
    // Scannen » introuvable ce soir. Le pourquoi est dans le module.
    ligne.mesures.sprache = await spracheFestlegen(page, SPRACHE);
    // ============================================================
    //  04.09.2026 — K-1883 · LES CAPTURES DES SONDES NE TOMBENT PLUS A LA
    //  RACINE DU DEPOT, ET AUCUNE SONDE N'A ETE TOUCHEE POUR CELA.
    //
    //  Le konstat nommait `bild()` (fahrer.mjs) comme cause ; c'en etait
    //  UNE. L'autre est ici : vingt-quatre sondes SCHIRM appellent
    //  `page.screenshot({ path: "v10-r01-…jpeg" })` en DIRECT, avec un nom
    //  NU — qui se resout sur le repertoire courant, donc la racine.
    //  Mesure de ce matin : un lauf P5 complet (45 sondes) a REECRIT une
    //  trentaine de .jpeg a la racine.
    //
    //  On ne reecrit pas vingt-quatre sondes a 01 h — ce serait le
    //  changement en aveugle que la ronde 4 a paye trois fois. Le CADRE,
    //  qui fabrique la page, pose la resolution UNE fois, pour toutes :
    //  un `path` NU part sous docs/AUTOPILOT/V10/BILDER/<AAAA-MM-JJ>/, un
    //  `path` deja construit (absolu, ou portant un separateur) est rendu
    //  intact. La regle est CELLE DE `bildPfad` (scripts/v10/fahrer.mjs),
    //  importee et non recopiee : une regle ecrite deux fois finit par
    //  diverger, et c'est le meme fait pour les deux producteurs.
    // ============================================================
    const schuss = page.screenshot.bind(page);
    page.screenshot = (opts, ...rest) => (opts && typeof opts.path === "string" && opts.path)
      ? (() => {
        const ziel = bildPfad(opts.path);
        try { mkdirSync(dirname(ziel), { recursive: true }); } catch { /* deja la, ou le disque parlera */ }
        return schuss({ ...opts, path: ziel }, ...rest);
      })()
      : schuss(opts, ...rest);

    const o = {
      base: BASE,
      // 11.09.2026 — LE FICHIER QUE CHROME LIT VRAIMENT (mission caméra).
      // Chrome relit ce fichier DEPUIS LE DISQUE à chaque nouvel appel de
      // getUserMedia (mesuré : rouvrir la caméra reprend TOUJOURS à la
      // première frame, jamais où une ouverture précédente s'était
      // arrêtée). Une recette qui doit montrer des articles DIFFÉRENTS à
      // des gestes successifs peut donc réécrire ce même fichier entre
      // deux gestes (scripts/v10/kampagne/qr-video.mjs, schreibeY4M) : la
      // prochaine ouverture verra le nouveau contenu. null si KAMERA est
      // absente (aucun repli caché — le geste le constate lui-même).
      kameraChemin: KAMERA ? KAMERA_EFFECTIVE : null,
      ok: (cond, phrase) => { ligne.assertions.push({ ok: !!cond, phrase }); if (!cond) ligne.verdict = "ROUGE"; },
      mesure: (nom, valeur) => { ligne.mesures[nom] = valeur; },
      // ============================================================
      //  04.09.2026 · K-1928 — LE TROISIEME ETAT D'UNE ASSERTION.
      //  `ok` n'avait que deux issues : vrai (vert) ou faux (rouge). Une
      //  assertion qui n'a trouve AUCUN objet a mesurer n'est ni l'un ni
      //  l'autre : elle n'a rien vu. Rendue en `ok(true, ...)` elle
      //  fabrique un vert sur du vide — c'est exactement ce que le lauf
      //  de la ronde 8 a fait sur a9-r10 et a9-r19. Rendue en
      //  `ok(false, ...)` elle accuse l'app d'un defaut que personne n'a
      //  mesure — c'est le NON de K-1925 sur un seul chip porteur.
      //  Le troisieme etat ne rougit pas et ne verdit pas : il tire la
      //  sonde, puis le lauf, vers SANS MESURE (exit 2, K-1713).
      // ============================================================
      ohneMessung: (phrase) => {
        ligne.assertions.push({ ok: null, ohne_messung: true, phrase });
        if (ligne.verdict === "VERT") ligne.verdict = "OHNE MESSUNG";
      },
      /** L'ASSERTION QUI DIT D'ABORD COMBIEN D'OBJETS ELLE A EUS.
       *  `objekte` : ce que la mesure a lu ; `mindestens` : ce qu'il en
       *  faut pour conclure ; `erwartet` : ce que l'ecran en attendait
       *  (facultatif, mais la phrase dit son absence au lieu de la taire). */
      gemessen: ({ objekte = 0, mindestens = 1, urteil = true, phrase = "", was = "", erwartet = null } = {}) => {
        const u = messungVerdikt({ objekte, mindestens, urteil, was: was || phrase, erwartet });
        if (!u.gemessen) o.ohneMessung(`${phrase ? `${phrase} — ` : ""}${u.satz}`);
        else o.ok(u.verdict === "OUI", phrase);
        return u;
      },
      attendre: (ms) => new Promise((r) => setTimeout(r, ms)),
    };
    try {
      await probe.joue(page, o);
    } catch (e) {
      ligne.verdict = "ROUGE";
      ligne.assertions.push({ ok: false, phrase: `exception: ${String(e).slice(0, 200)}` });
    } finally {
      // ============================================================
      //  12.09.2026 — AUCUN GESTE NE SORT PLUS MUET.
      //
      //  MESURE : sur les 769 gestes de la campagne VT2609, quatre sont
      //  restes SANS VERDICT. Le joueur (kampagne/spielen.mjs) les inscrivait
      //  « OHNE — la recette n'a pas rendu de verdict », ce qui est vrai mais
      //  ne dit pas POURQUOI, donc ne se corrige pas. La cause etait toujours
      //  la meme : une recette qui sort tot (`if (!x.ok) return;`) sans passer
      //  par `gesteErgebnis`. Vingt-sept recettes de campagne portaient encore
      //  au moins une de ces sorties.
      //
      //  PLUTOT QUE DE REECRIRE VINGT-SEPT BRANCHES, le balayage se fait ici,
      //  une fois, pour toutes les recettes presentes et a venir : tout geste
      //  recu qui n'a pas son `geste:<id>` est inscrit BLOCKED, et son motif
      //  est la DERNIERE assertion rouge de la recette — c'est-a-dire ce que
      //  la recette a effectivement constate avant d'abandonner. Un trou
      //  silencieux devient un fait nomme, et un fait nomme se repare.
      //
      //  Le balayage ne peut pas casser une volee : il est enferme dans son
      //  propre try, et il n'ecrit jamais par-dessus un verdict existant.
      // ============================================================
      try {
        const brut = (process.env.JOSAN_V10_GESTEN || "").trim();
        const gestes = brut ? JSON.parse(brut) : [];
        if (Array.isArray(gestes) && gestes.length) {
          const derniereRouge = [...ligne.assertions].reverse().find((x) => x && x.ok === false);
          const motif = (derniereRouge && derniereRouge.phrase)
            ? `la recette s'est arretee avant de juger ce geste — dernier constat : ${String(derniereRouge.phrase).slice(0, 160)}`
            : "la recette s'est terminee sans juger ce geste, et sans constat rouge a citer";
          for (const g of gestes) {
            if (!g || !g.id) continue;
            const cle = `geste:${g.id}`;
            if (Object.prototype.hasOwnProperty.call(ligne.mesures, cle)) continue;
            ligne.mesures[cle] = { statut: "BLOCKED", lu: null, grund: motif };
            ligne.assertions.push({ ok: false, phrase: `${g.id} · ${String(g.text || "").slice(0, 70)} : BLOCKED — ${motif}` });
            ligne.verdict = "ROUGE";
          }
        }
      } catch { /* un balayage ne fait jamais tomber une volee */ }
      // 03.09 — LE SOL SE REND TOUJOURS. La fermeture vivait APRES le catch :
      // il suffisait qu'elle-meme jette (une page deja detachee, un contexte
      // ferme par l'app) pour que la boucle meure en emportant les sondes
      // suivantes, ET pour laisser un onglet ouvert par sonde jusqu'a la fin
      // du lauf. Un `finally` rend l'onglet quoi qu'il arrive, et l'echec de
      // la fermeture devient un fait nomme au lieu d'une volee perdue.
      // 11.09.2026 — LAUF 2, jours 5 et 7 : les constats de l'Einsatzleiter se relisaient
      // « ✓ DURCHGEFÜHRT » à l'écran (état local) mais leur écriture était encore EN VOL
      // (file de la maison, doctrine B) quand l'onglet se refermait ; elle ne partait
      // qu'au prochain chargement du même profil, un jour de campagne plus tard, ou
      // jamais. Avant de refermer, on attend que la page n'ait plus rien en vol
      // (window.__josanInFlight, posé par uhrInstallieren), 120 s au plus, et on le mesure.
      try {
        const t0 = Date.now(); let inFlight = 0; let releve = null;
        for (;;) {
          // Une page gelée par son écriture fait échouer le relevé : ce n'est pas un
          // zéro, on attend qu'elle réponde (jour 8 : quatorze constats perdus ainsi).
          try { inFlight = await page.evaluate(() => (typeof window.__josanInFlight === "number" ? window.__josanInFlight : 0)); releve = "ok"; } catch (e) { inFlight = -1; releve = String((e && e.message) || e).slice(0, 80); }
          if ((releve === "ok" && !inFlight) || Date.now() - t0 > 120000) break;
          await new Promise((r) => setTimeout(r, 500));
        }
        const s = Math.round((Date.now() - t0) / 100) / 10;
        if (s >= 1 || inFlight) ligne.mesures.schreibungen_vor_schliessen = { sekunden: s, noch_in_flug: inFlight };
      } catch { /* la page est déjà partie : rien à attendre */ }
      try { await page.close(); } catch (e) {
        ligne.verdict = "ROUGE";
        ligne.assertions.push({ ok: false, phrase: `l'onglet n'a pas pu etre referme : ${String(e).slice(0, 160)}` });
      }
      try {
        if (contexteIsole) await contexteIsole.close();
      } catch (e) {
        ligne.verdict = "ROUGE";
        ligne.assertions.push({ ok: false, phrase: `le contexte isole n'a pas pu etre referme : ${String(e).slice(0, 160)}` });
      }
    }
    // n°365 : une sonde qui PROUVE un refus provoque elle-meme des lignes
    // rouges (« 401 »). Elle peut les declarer — avec leur motif et leur
    // plafond — et elles restent alors AU RAPPORT, absorbees, jamais jetees.
    // Tout ce qui n'est pas declare rougit exactement comme avant.
    // n°395 : et ce qu'aucune sonde ne provoque parce que TOUTE l'app le
    // traverse (le refus du canal temps reel) se declare au CADRE, une
    // fois, au lieu d'attendre que chacune des 29 sondes authentifiees le
    // devine. La sienne PASSE EN PREMIER : une sonde garde son motif et
    // son plafond a elle, le cadre ne les recouvre pas.
    const tri = konsoleSortieren(ligne.console_erreurs, [probe.konsoleErwartet, ...RAHMEN_KONSOLE_ERWARTET]);
    ligne.console_erreurs = tri.erreurs;
    if (tri.absorbiert.length) ligne.console_absorbiert = tri.absorbiert;
    // n°380 : le DEPASSEMENT du plafond rougit — mais sous son propre nom,
    // et par une ASSERTION, jamais par une erreur console anonyme. Une
    // sonde rouge doit toujours pouvoir dire pourquoi : c'est l'assertion
    // que le couloir A recopiera dans son constat (K-0042, `fehl: []`).
    if (tri.ueberzaehlig && tri.ueberzaehlig.length) {
      ligne.console_ueberzaehlig = tri.ueberzaehlig;
      o.ok(false, `le plafond des refus declares est franchi : ${tri.absorbiert.length + tri.ueberzaehlig.length}`
        + ` lignes visees pour un hoechstens de ${tri.ueberzaehlig[0].plafond}`
        + ` — la sonde mesure PLUS de refus qu'elle n'en declare, releve son plafond (lu: ${tri.ueberzaehlig[0].zeile})`);
    }
    // Les lignes que PERSONNE n'a declarees restent ce qu'elles ont
    // toujours ete : un fait sur la production, et un rouge sec.
    // 03.09 — MAIS ELLES LE DISENT. Ce rouge-la se posait SANS assertion :
    // le couloir A recopie `fehl: []` (K-0042, les phrases des assertions
    // ratees) et rendait donc « ROUGE, aucun motif » — un constat qu'aucun
    // lecteur ne peut suivre. C'est la meme exigence que le n°380 pour le
    // depassement : une sonde rouge doit toujours pouvoir dire pourquoi.
    if (ligne.console_erreurs.length) {
      o.ok(false, `${ligne.console_erreurs.length} erreur(s) console qu'aucune declaration n'attendait`
        + ` — la premiere : ${String(ligne.console_erreurs[0]).slice(0, 200)}`);
    }
    // ============================================================
    //  04.09.2026 · K-1928 — LA GARDE DU CADRE SUR LA LOI DU POUCE.
    //  Le cadre ne refait pas la mesure des sondes : il relit ce qu'elles
    //  ont CONSIGNE (`o.mesure`) et refuse qu'un bloc L2 vert soit rendu
    //  sur zero cible. Deux cas, deux traitements, parce que ce ne sont
    //  pas les memes defauts :
    //   · `ziele_nb` present et NUL  -> l'assertion n'a rien vu : SANS
    //     MESURE, la sonde bascule, le lauf entier bascule (verdikt.mjs).
    //   · `ziele_nb` ABSENT          -> l'instrument n'a pas compte ses
    //     cibles. Le cadre ne peut pas trancher a sa place : il NOMME la
    //     sonde et la mesure au rapport (`daumen_ohne_zaehlung`) pour que
    //     le proprietaire de la sonde pose le compte, et il ne touche pas
    //     au verdict — accuser en masse serait la faute symetrique.
    // ============================================================
    for (const [nom, valeur] of Object.entries(ligne.mesures)) {
      const L2 = valeur && typeof valeur === "object" ? valeur.L2 : null;
      if (!L2 || typeof L2 !== "object") continue;
      if (!Number.isFinite(L2.ziele_nb)) {
        (ligne.daumen_ohne_zaehlung ||= []).push({
          mesure: nom,
          fautifs: Array.isArray(L2.fautifs) ? L2.fautifs.length : null,
          fautifs_roh_nb: L2.fautifs_roh_nb ?? null,
          warum: "le bloc L2 ne porte pas `ziele_nb` : le compte des cibles EXAMINEES n'existe pas,"
            + " donc « 0 fautif » ne distingue pas « toutes bonnes » de « aucune cible » (K-1928)",
        });
        continue;
      }
      if (L2.verdict !== true) continue;   // un NON mesure reste un NON
      // ============================================================
      //  04.09.2026 · K-1948 — LA GARDE NE JUGE QUE CE QUI EST PRETENDU.
      //  Le bloc L2 d'une largeur NON tactile (arbeitsplatz1280) n'est
      //  jamais rempli : MESURE_ECRAN n'entre dans la boucle du pouce que
      //  si `estMobile`, et les sondes ne jugent la loi du pouce qu'aux
      //  largeurs tactiles. Ce releve-la etait indiscernable, par sa seule
      //  forme, d'un vert rendu sur zero cible — et la garde l'accusait :
      //  neuf sondes A9, sept d'entre elles sans aucun autre defaut,
      //  basculaient le lauf entier en OHNE MESSUNG (exit 2) sur ce seul
      //  bloc. On demande donc au releve s'il porte une PRETENTION (un
      //  jugement consigne). Sans pretention, rien a demasquer : le bloc
      //  est NOMME au rapport et la garde passe son chemin. La protection
      //  de K-1928 est intacte — un bloc tactile porte TOUJOURS son
      //  `L2_urteil`, donc il est toujours juge.
      // ============================================================
      const anspruch = daumenAnspruch(nom, ligne.mesures, L2);
      if (!anspruch.anspruch) {
        (ligne.daumen_ohne_anspruch ||= []).push({ mesure: nom, zeuge: anspruch.zeuge, warum: anspruch.grund });
        continue;
      }
      const u = daumenVerdikt(L2, { ecran: ligne.nom, groesse: nom });
      if (!u.gemessen) o.ohneMessung(u.satz);
    }
    if (ligne.verdict === "ROUGE") rapport.verdict = "ROUGE";
    const ratees = ligne.assertions.filter((a) => a.ok === false).length;
    const blindes = ligne.assertions.filter((a) => a.ohne_messung).length;
    console.log(`  ${ligne.verdict === "ROUGE" ? "ROUGE" : (ligne.verdict === "OHNE MESSUNG" ? "S/MES" : "vert ")} ${ligne.nom}  ${ligne.assertions.length - ratees - blindes}/${ligne.assertions.length} assertions`
      + (blindes ? ` · ${blindes} SANS MESURE` : "")
      + (ligne.console_erreurs.length ? ` · ${ligne.console_erreurs.length} erreurs console` : "")
      + (tri.absorbiert.length ? ` · ${tri.absorbiert.length} refus attendus absorbes` : "")
      + (ligne.console_ueberzaehlig ? ` · ${ligne.console_ueberzaehlig.length} refus AU-DELA du plafond` : ""));
    for (const a of ligne.assertions) {
      if (a.ok === false) console.log(`        NON: ${a.phrase}`);
      else if (a.ohne_messung) console.log(`        SANS MESURE: ${a.phrase}`);
    }
    for (const d of (ligne.daumen_ohne_zaehlung || [])) {
      console.log(`        L2 SANS COMPTE DE CIBLES: ${d.mesure} — ${d.warum}`);
    }
    // K-1948 : ce que la garde a laisse passer se LIT. Un bloc ecarte en
    // silence redeviendrait, au tour suivant, une absence de mesure qu'on
    // ne saurait plus nommer — c'est exactement la faute que K-1928 a payee.
    for (const d of (ligne.daumen_ohne_anspruch || [])) {
      console.log(`        L2 RELEVE SANS JUGEMENT (non juge, non accuse): ${d.mesure} — ${d.warum}`);
    }
    rapport.sondes.push(ligne);
  }
} catch (e) {
  // ============================================================
  //  03.09 — UN LAUF QUI MEURT ECRIT QUAND MEME SON RAPPORT.
  //  Ce try n'avait AUCUN catch : l'ecluse refusee au bout de 20 min, un
  //  Chrome introuvable (chromePfad), un build local qui ne se leve pas —
  //  et l'exception traversait tout, sautait l'ecriture des dernieres
  //  lignes et laissait EN PLACE le rapport du lauf PRECEDENT, avec sa
  //  date et son verdict a lui. L'appelant (la Porte, la ronde) le
  //  relisait comme celui du jour : un vert vieux de plusieurs heures
  //  atteste sous le nom d'un lauf mort. C'est K-0087 mot pour mot, une
  //  fois le nom de fichier deja separe par appelant.
  //  Le rapport sort donc ROUGE, avec le motif, et les sondes deja jouees
  //  restent lisibles — ce qui a ete mesure avant la chute reste une
  //  mesure.
  // ============================================================
  rapport.verdict = "ROUGE";
  rapport.abbruch = String(e && e.stack ? e.stack : e).slice(0, 800);
  rapport.abgebrochen_nach = rapport.sondes.length;
  console.log(`\nSCHIRM: LAUF INTERROMPU apres ${rapport.sondes.length}/${rapport.geplant} sonde(s) — ${String(e).slice(0, 300)}`);
} finally {
  // Le navigateur et le jeton partent ENSEMBLE, et par le chemin qui passe
  // aussi quand le lauf tombe : un Chrome orphelin tient l'ecluse jusqu'a la
  // fin du processus et affame les cinq autres mesureurs.
  if (navigateur && poolVerbindung) {
    // Le Chrome du pool reste OUVERT : on referme seulement nos pages (une page
    // blanche neuve d'abord, pour que le navigateur ne se retrouve jamais sans
    // fenêtre) et on se déconnecte.
    try {
      const leer = await navigateur.newPage();
      leer.setDefaultNavigationTimeout(NAVIGATION_PLAFOND_MS);   // K-0395 : toute page née ici porte le plafond
      for (const p of await navigateur.pages()) if (p !== leer) { try { await p.close(); } catch { /* déjà fermée */ } }
    } catch (e) { console.error(`SCHIRM: pages du pool non refermées — ${String(e).slice(0, 160)}`); }
    try { navigateur.disconnect(); } catch { /* déjà déconnecté */ }
    // 11.09.2026, 15 h (« prends en compte la RAM ») : on rend le navigateur au pool,
    // qui peut alors le fermer si son plafond l'exige. Un rendu manqué se répare
    // seul côté pool après 15 min.
    try {
      const ac = new AbortController(); const t = setTimeout(() => ac.abort(), 5000);
      await fetch(`http://127.0.0.1:${poolVerbindung.port}/frei?profil=${encodeURIComponent(poolVerbindung.profil)}`, { signal: ac.signal }).finally(() => clearTimeout(t));
    } catch { /* le pool le libérera de lui-même */ }
  } else if (navigateur) {
    try { await navigateur.close(); } catch (e) {
      console.error(`SCHIRM: le navigateur n'a pas pu etre referme — ${String(e).slice(0, 200)}`);
    }
  }
  gib(SCHLEUSE_ART, MOI_SCHIRM);   // le jeton part AVEC le navigateur
  if (serveur) serveur.kill();
}

// ============================================================
//  03.09.2026 — LE QUOTA DE SORTIE, AU RAPPORT.
//  Le compte se pose ICI, hors du try comme du finally : un lauf
//  INTERROMPU a deja coute ce qu'il a coute, et son cout est meme le
//  chiffre le plus utile du jour ou le quota se referme. La projection
//  vaut pour un couloir A qui ne serait reveille par AUCUN build — c'est
//  un PLANCHER, et elle le dit, parce qu'un build neuf ajoute un tour.
//  `gemessen_ueber` nomme ce qui est compte : sans lui, un lecteur prend
//  ce chiffre pour des octets, et le quota se discute sur un malentendu.
// ============================================================
// ============================================================
//  03.09.2026 — K-1713 · UN LAUF QUI N'A PAS PU MESURER NE REND PAS UN
//  VERT. Le 03.09 a 12h15, SCHIRM --produktion --profil a saute 30 sondes
//  sur 34 (ecran indecis, jeton VALIDE), n'a joue que 4 sondes publiques,
//  et a rendu « VERT », exit 0 : la Porte (P5/P7) et la ronde du couloir A
//  ont lu ce vert comme une preuve de production. Un organe de mesure qui
//  n'a pas mesure DOIT le dire, et son code de sortie doit l'empecher
//  d'etre confondu avec un succes.
//
//  TROIS ETATS, TROIS CODES : VERT (0) ; ROUGE (1) — quelque chose a ete
//  mesure et c'etait faux ; SANS MESURE (2) — l'instrument n'a pas pu
//  regarder, et personne ne sait rien. Le ROUGE l'emporte : un fait mesure
//  et faux vaut plus qu'une absence de mesure, et il porte une reparation.
//  Le 2 est deja le code du refus de cadre (--profil relatif, aucune sonde
//  a jouer) : c'est le meme genre de fait, un instrument hors d'etat.
// ============================================================
// ============================================================
//  03.09.2026 (soir) — K-1761 §3 · LA GARDE ETAIT MORTE DANS LE MODE QUE
//  LA MAISON A ADOPTE LE MEME JOUR.
//
//  K-1713 n'armait `ohneMessung` que sur UNE premisse : « le JETON VIT
//  devant un ecran indecis ». Or depuis K-1715 §1 le couloir part
//  --ohne-sitzung : au premier tour le jeton est ABSENT PAR
//  CONSTRUCTION, la premisse est donc TOUJOURS fausse, et un lauf qui
//  n'avait joue que 5 sondes sur 34 rendait « SCHIRM: VERT », exit 0
//  (SCHIRM-COULOIR-A-LOKAL2.json : 29 lignes « saut … », 5 vertes, code
//  0). Le lauf voisin, jeton vivant, rendait SANS MESURE sur le MEME
//  nombre de sondes non jouees : c'etait la vivacite du jeton, et non
//  l'absence de mesure, qui decidait du verdict.
//
//  LA PREMISSE JUSTE EST LE FAIT LUI-MEME : des sondes qui devaient
//  etre mesurees ne l'ont PAS ETE. Peu importe pourquoi, peu importe le
//  jeton — un instrument qui n'a pas regarde ne rend pas un vert. Le
//  motif du jeton reste, quand il existe, parce qu'il repare.
// ============================================================
//  La decision vit dans `verdikt.mjs` — en fonction PURE, parce qu'un
//  lauf autonome ne s'importe pas et qu'une loi qu'aucun banc ne peut
//  JOUER n'est pas une loi.
const urteilDesLaufs = laufVerdikt({
  sondes: rapport.sondes, geplant: rapport.geplant, ohneMessung, sprungGrund, verdict: rapport.verdict,
});
ohneMessung = urteilDesLaufs.ohneMessung;
sprungGrund = urteilDesLaufs.sprungGrund;
if (ohneMessung) for (const s of rapport.sondes) if (s.verdict === "UEBERSPRUNGEN") s.ohne_messung = true;
if (ohneMessung && rapport.verdict === "VERT") rapport.verdict = "OHNE MESSUNG";
if (ohneMessung) {
  const sautes = rapport.sondes.filter((s) => s.verdict === "UEBERSPRUNGEN");
  rapport.ohne_messung = {
    warum: sprungGrund || "ecran indecis alors que le jeton du profil vit (K-1713)",
    uebersprungen: sautes.length,
    // K-1928 : les sondes qui ont JOUE mais n'ont trouve aucun objet a
    // mesurer, et les blocs L2 qui ne comptent pas leurs cibles.
    ohne_objekt: urteilDesLaufs.ohneObjekt,
    ohne_objekt_sondes: rapport.sondes.filter((s) => s.verdict === "OHNE MESSUNG").map((s) => s.nom),
    daumen_ohne_zaehlung: rapport.sondes
      .filter((s) => (s.daumen_ohne_zaehlung || []).length)
      .map((s) => ({ sonde: s.nom, mesures: s.daumen_ohne_zaehlung.map((d) => d.mesure) })),
    gespielt: rapport.sondes.length - sautes.length,
    geplant: rapport.geplant,
    fuer_den_leser: "SANS MESURE n'est ni un vert ni un rouge de l'app : c'est un ROUGE D'INSTRUMENT."
      + " La Porte (P5/P7) et la ronde du couloir A ne deploient rien sur ce lauf et ne concluent rien de la production.",
  };
}
// ============================================================
//  K-1948 — LES RELEVES L2 QUE LA GARDE A ECARTES, AU RAPPORT, TOUJOURS.
//  Pas seulement quand le lauf bascule : un lauf VERT doit lui aussi dire
//  ce qu'il n'a pas juge. C'est la difference entre « le pouce n'a pas de
//  loi a cette largeur » et « le pouce n'a rien mesure » — et c'est
//  precisement cette difference que la ronde 8 ne savait pas dire.
// ============================================================
const ohneAnspruch = rapport.sondes
  .filter((s) => (s.daumen_ohne_anspruch || []).length)
  .map((s) => ({ sonde: s.nom, mesures: s.daumen_ohne_anspruch.map((d) => d.mesure) }));
if (ohneAnspruch.length) {
  rapport.daumen_ohne_anspruch = {
    sondes: ohneAnspruch,
    fuer_den_leser: "ces blocs L2 ne portent AUCUN jugement consigne : la loi du pouce n'y a pas ete"
      + " appliquee (largeur non tactile, Q22). Ils ne sont ni verts ni SANS MESURE — ils ne sont pas"
      + " un verdict. La garde de K-1928 continue de juger tout bloc qui, lui, pretend quelque chose.",
  };
}
rapport.takt_couloir_a_min = RONDE_A_TAKT_MIN;
// Une sonde SAUTEE ou REFUSEE n'a rien charge : la compter au denominateur
// ferait baisser le cout moyen a mesure que le lauf mesure MOINS.
const zahlende = rapport.sondes.filter((s) => s.ladungen > 0).length;
rapport.ladungen = {
  app: ladungenApp,
  garde: gardeZaehler.ladungen,
  fremd: ladungenFremd,
  sondes_die_luden: zahlende,
  je_sonde: zahlende ? +((ladungenApp - gardeZaehler.ladungen) / zahlende).toFixed(2) : 0,
  hochrechnung_je_tag: Math.round(ladungenApp * (1440 / RONDE_A_TAKT_MIN)),
  hochrechnung_grund: `plancher : ${Math.round(1440 / RONDE_A_TAKT_MIN)} tours/jour au battement de ${RONDE_A_TAKT_MIN} min du couloir A,`
    + " plus un tour par build neuf (logik.mjs, RONDE_A_TAKT_MIN)",
  gemessen_ueber: "requetes de DOCUMENT vers `base` — ni les images, ni les appels de donnees",
};

const sortie = join(repo, "docs", "AUTOPILOT", "V10");
mkdirSync(sortie, { recursive: true });
writeFileSync(join(sortie, NOM_RAPPORT), JSON.stringify(rapport, null, 2));
console.log(`\nSCHIRM: ${rapport.verdict} (${rapport.mode}). Rapport: docs/AUTOPILOT/V10/${NOM_RAPPORT}`);
console.log(`SCHIRM: quota de sortie — ${ladungenApp} chargement(s) de l'app pour ce tour`
  + ` (${zahlende} sonde(s) ont charge, ${gardeZaehler.ladungen} pour la page de garde`
  + `${ladungenFremd ? `, ${ladungenFremd} document(s) d'une autre origine` : ""}) —`
  + ` soit ~${rapport.ladungen.hochrechnung_je_tag}/jour au battement de ${RONDE_A_TAKT_MIN} min du couloir A, plus un tour par build neuf.`);
if (rapport.verdict === "OHNE MESSUNG") {
  console.log(`SCHIRM: SANS MESURE — ${rapport.ohne_messung.uebersprungen} sonde(s) sautee(s) sur ${rapport.geplant},`
    + ` ${rapport.ohne_messung.gespielt} jouee(s). ${rapport.ohne_messung.warum}`);
  console.log("SCHIRM: ce lauf ne prouve RIEN de la production — ni en bien ni en mal (K-1713, exit 2).");
}
// K-1713 : trois etats, trois codes. VERT 0, ROUGE 1, SANS MESURE 2.
process.exitCode = rapport.verdict === "VERT" ? 0 : (rapport.verdict === "OHNE MESSUNG" ? 2 : 1);
