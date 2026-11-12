// ============================================================
//  BLOC BE · mitarbeiter · lot 5 — 5 fonction(s) du document.
//
//  Chaque cle de GESTE est une ANCRE du document d Abbildung. La fonction
//  joue cette fonction-la a l ecran, RELIT ce qu elle vient de poser, et
//  rend { statut, lu, grund } : PASS seulement quand l ecran redit le fait,
//  FAIL quand il le contredit, BLOCKED quand l ecran n offre pas le geste.
//
//   S21  mitarbeiter-connexion  Connexion & langue — écran de départ
//   S22  mitarbeiter-erstlogin  FirstLogin — premier démarrage (assistant de bienvenue)
//   S22  mitarbeiter-sans-fiche  Compte sans fiche — « Kein Mitarbeiter-Datensatz »
//   S22  mitarbeiter-hors-ligne  Hors ligne — la file d'attente qui ne perd rien
//   S22  mitarbeiter-neue-version  Neue Version : la mise à jour sans geste (service worker)
//        (fiche reecrite le 24.09.2026 : le bandeau est retire depuis le 06.09)
// ============================================================
//
//  CE LOT EST CELUI DES CINQ ÉCRANS DE SEUIL : la porte d'entrée, le premier
//  démarrage, le compte sans dossier, la coupure réseau, la mise à jour. Aucun
//  d'eux n'est un bouton de métier ; quatre d'entre eux ne s'ouvrent que
//  lorsque le monde est dans un état particulier, et c'est ce qui décide du
//  verdict de chacun.
//
//  TROIS RÈGLES QUE CE LOT S'EST DONNÉES, ET LEUR RAISON.
//
//  ① AUCUNE RECETTE NE FERME LA SESSION. Le formulaire de connexion n'est
//     visible que sans session ; y arriver depuis ce lauf voudrait dire
//     cliquer « Abmelden » sous le profil Chrome de la campagne. Or aucune
//     recette ne tape jamais un mot de passe (REZEPTE §1.3 et §4.3) : la
//     session ne se rouvrirait pas, et le profil du joueur serait mort pour
//     tout le reste de la campagne. La porte d'entrée se lit donc dans un
//     CONTEXTE DE NAVIGATEUR NEUF (`createBrowserContext`, exactement ce que
//     le lanceur donne aux sondes « oeffentlich » — grep schirm.mjs :
//     `probe.braucht === "oeffentlich" ? await navigateur.createBrowserContext()`) : sans
//     cookie ni localStorage, AuthGate y rend son écran de départ, et la
//     session du profil n'est pas touchée. Le contexte est refermé ensuite.
//
//  ② LA COUPURE RÉSEAU NE SE FAIT PAS EN VRAI, ET ON LE DIT. `page.setOffline
//     Mode(true)` produirait une volée d'erreurs de console (ERR_INTERNET_
//     DISCONNECTED, refus du canal temps réel, échecs de lecture) ; le cadre
//     du lauf BE ne déclare aucune de ces lignes (`konsoleErwartet` vit dans
//     la recette assemblée, écrite par be-montieren.mjs, qu'un lot ne modifie
//     pas), et schirm.mjs rougit alors la sonde ENTIÈRE pour « N erreur(s)
//     console qu'aucune declaration n'attendait » — un rouge de cadre qui
//     masque les vrais. On émet donc dans la page l'ÉVÉNEMENT que la coupure
//     émet (`window.dispatchEvent(new Event("offline"))`), qui est le seul
//     déclencheur que le composant écoute (grep OfflineLeiste.jsx :
//     `window.addEventListener("offline", ab)`), et
//     `lu` porte noir sur blanc que le débranchement n'était pas réel et ce
//     qui n'a donc PAS été prouvé.
//
//  ③ TROIS DE CES CINQ ÉCRANS N'EXISTENT QUE SI LE MONDE LES APPELLE. Chaque
//     geste essaie d'abord de les jouer pour de bon (si l'assistant de
//     bienvenue est monté, il le remplit ; si l'écran « Kein Mitarbeiter-
//     Datensatz » est là, il le relit), et ne rend BLOCKED qu'après avoir
//     REGARDÉ, avec le motif exact et ce qu'il faudrait pour le fabriquer.
//
//  ④ 17.09.2026 — UN BLOCKED NOMME SA PORTE, SON PROFIL ET SON FICHIER. Le
//     second tour a rendu trois BLOCKED justes au fond et inutilisables au
//     pupitre : ils envoyaient lire la mauvaise ligne, et ils finissaient par
//     « jouable au pupitre » sans dire QUEL geste, sous QUEL profil. Un motif
//     qui envoie lire le mauvais fichier coûte une heure et ne prouve rien
//     (mémoire : « un verdict ne parle pas au nom de l'app »). Les trois
//     motifs disent désormais la CHAÎNE COMPLÈTE quand elle existe, et
//     pourquoi ce lot-ci ne peut pas la jouer.
//
//  ⑤ 17.09.2026, SECONDE PASSE — UN MOTIF SE GREPPE, IL NE SE NUMÉROTE PAS.
//     La passe ④ avait guéri le fond et gardé la maladie : elle remplaçait de
//     vieux numéros de ligne d'App.jsx par des numéros FRAIS. Or une autre
//     fenêtre réécrit src/legacy/App.jsx d'heure en heure ; la contre-lecture
//     l'a mesuré au chronomètre, la garde de l'assistant a glissé de six
//     lignes ENTRE DEUX LECTURES du même relecteur (13794 → 13800), et
//     `function FirstLogin` autant (15296 → 15302). Un `grund` part dans un
//     fichier de preuve relu des heures ou des jours plus tard : un numéro y
//     est faux avant d'être lu. Deux citations, elles, étaient fausses DÈS
//     L'ÉCRITURE, sur des fichiers qui n'ont pas bougé depuis le 06.09
//     (public/sw.js, src/lib/dev-harnisch.js) — décalées d'une à trois lignes
//     par simple recopie.
//
//     RÈGLE DE CE LOT, DÉSORMAIS : aucun `grund` ni aucun commentaire ne porte
//     de numéro de ligne. On cite une ANCRE que l'on retrouve par grep — un
//     nom de fonction (`inviteMA`, `maStartZiel`, `applyDemoRole`), un texte de
//     garde (`me&&!me.setupOk&&!nurLesen`, `if (!istEntwicklung) return null`),
//     un attribut de la maison (`t="DEMO-MODUS"`, `className="demo-exit"`) ou
//     un appel (`self.skipWaiting()`, `e.data === "build?"`). Une ancre survit
//     au déplacement ; un numéro, non. Mémoire : « couverture par ancre, pas
//     par mot ».
//
//     Ce que la recherche des chaînes a établi, une fois pour toutes :
//      · l'assistant de bienvenue A une chaîne entièrement jouable à l'écran,
//        et elle appartient au profil MASTER (ou chefin) : le mode démo de
//        l'app, qui coupe le magasin du vrai monde. Elle est détaillée sous
//        « mitarbeiter-erstlogin » ;
//      · l'écran « Kein Mitarbeiter-Datensatz » n'a AUCUNE chaîne : aucun
//        geste d'écran de toute l'application ne fabrique un compte de rôle
//        mitarbeiter sans fiche. Détail sous « mitarbeiter-sans-fiche » ;
//      · le bandeau de mise à jour n'existe plus par DÉCISION ; ce qui l'a
//        remplacé, lui, se mesure — et se juge.
//
//  ⑥ 23.09.2026, DERNIÈRE MANCHE — AUCUN VERT NE SURVIT À SA REMISE EN ÉTAT.
//     Trois PASS de ce lot étaient rendus sans jamais consulter ce que la
//     recette avait dû défaire : le contexte de navigateur fabriqué pour lire
//     la porte d'entrée (fermé sous deux `catch` muets), le retour du réseau
//     après la fausse coupure (l'événement « online » émis dans un `finally`
//     muet, et le drapeau `weg` calculé puis jamais opposé au verdict), et
//     l'assistant de bienvenue, qui ÉCRIT `setupOk:true` sur une fiche.
//     Désormais, dans ce fichier :
//      · tout PASS est gardé par le SUCCÈS RELU de sa remise en état, et son
//        échec rend FAIL en nommant l'objet resté en travers et le geste qui
//        le répare au pupitre ;
//      · tout geste qui écrirait sur le monde VT2609 CONSTATE d'abord sa porte
//        de retour à l'écran, avant de toucher quoi que ce soit — faute de
//        quoi il ne pose rien et rend BLOCKED en nommant la précondition ;
//      · aucun verdict ne se décide sur un mot allemand : « Kein Mitarbeiter-
//        Datensatz » passe par `tt()` et vit en cinq autres langues dans
//        src/i18n.auto.js, ce qui rendait un vrai défaut invisible pour cinq
//        joueurs sur six.
//
//  Aucun libellé traduit ne sert de preuve du côté Mitarbeiter : les quinze
//  hommes du monde portent chacun sa langue (datensatz.json : de, tr, fr, en,
//  ro, pl). On ne lit que des classes de la maison (`.jg-lang`, `.off-leiste`,
//  `.fl-card`, `nav.tabbar`) et des positions fixes.
// ============================================================
import { warten, schreibungenAbwarten, maName } from "../_vt2609-kampagne.mjs";
import { sessionMitarbeiter } from "../_vt2609-antraege-gemeinsam.mjs";
import { naviZu } from "../_a9-navi.mjs";
import { nachDemNeuladen } from "../_vt2609-gemeinsam.mjs";
// 24.09.2026 — la sequence finale : la garde d hote et le fichier d etat de
// la sequence vivent chez le master, une seule fois (be/_master-gemeinsam.mjs).
import { stagingWache, standLesen, standSchreiben, standSchritt } from "./_master-gemeinsam.mjs";
import { waehlen, lireWahl, wahlOptionenLesen } from "../_hauswahl.mjs";

// 09.10.2026, audit lot 1 : le selecteur de langue de la porte d entree est
// une JosanWahl (`<JosanWahl className="jg-lang">`, AuthGate.jsx l.892)
// depuis la clause 459 ; `select.jg-lang` n existe plus et la porte passait
// pour injoignable. Ses options ecrivent le NOM de la langue, jamais son
// code : la table `LANGS` (src/i18n.js l.10) les relie, copiee ici.
const LANGS_TOR = [["de", "Deutsch"], ["fr", "Français"], ["en", "English"], ["tr", "Türkçe"], ["pl", "Polski"], ["ro", "Română"]];
const sprachCode = (name) => { const z = LANGS_TOR.find(([, l]) => l === String(name || "").replace(/\s+/g, " ").trim()); return z ? z[0] : null; };

const msg = (e) => String((e && e.message) || e).slice(0, 200);

// ============================================================
//  24.09.2026 — LA SEQUENCE FINALE (ordre de le propriétaire : « fais tout pour
//  avoir 100 % » ; l ordre du 13.09 est leve pour la sequence photo A,
//  gestes irreversibles, restauration de A, staging seulement).
//
//  DEUX ANCRES DE CE LOT NE SE JOUENT QUE LA : mitarbeiter-sans-fiche et
//  mitarbeiter-erstlogin. Le master retire PAR L ECRAN la fiche du joueur
//  nomme (be/master-3.mjs, ancre master-mitarbeiter-crud armee par
//  JOSAN_BE_SCHLUSS_FICHE_LOESCHEN=1), le joueur
//  lit son impasse, le master lui rend une fiche NEUVE pour le meme compte
//  (la meme ancre sous JOSAN_V10_SCHLUSSSEQUENZ=spielen, sans `setupOk`), le
//  joueur joue l assistant de
//  bienvenue et prouve qu il ne revient pas au rechargement ; la restauration
//  de la photo A rend ensuite la fiche d origine.
//
//  DEUX TEMPS, COMME LA VERWALTUNG (be/_verwaltung-gemeinsam.mjs, ③) :
//  `spielen` joue et RELIT pendant la fenetre, et rend BLOCKED en le disant ;
//  `nachlesen`, apres la restauration inscrite au fichier d etat, relit que
//  le compte a retrouve sa fiche, et rend alors PASS. Un PASS depend de la
//  relecture de son retrait (regle ⑥ de l en-tete).
//
//  LA BRANCHE N ARME QUE SI LES DEUX CONDITIONS TIENNENT : la phase posee
//  par le conducteur (JOSAN_V10_SCHLUSSSEQUENZ) ET un lauf joue sous le
//  joueur que la sequence nomme (JOSAN_BE_SCHLUSS_SPIELER, lu contre le
//  dossier de profil Chrome que schirm.mjs a recu par --profil). Hors de la,
//  les deux ancres rendent leur BLOCKED d avant, mot pour mot.
// ============================================================
const SCHLUSS_PHASE = (() => {
  const v = String(process.env.JOSAN_V10_SCHLUSSSEQUENZ || "").trim().toLowerCase();
  return ["spielen", "nachlesen"].includes(v) ? v : null;
})();
const SCHLUSS_SPIELER = String(process.env.JOSAN_BE_SCHLUSS_SPIELER || "").trim().toLowerCase();

/** Le joueur de CE lauf : le dossier de profil que le lanceur a ouvert
 *  (`--profil …\profil-vt2609-m14`). La recette vit dans son processus. */
function spielerDiesesLaufs() {
  const i = process.argv.indexOf("--profil");
  const p = i > 0 ? String(process.argv[i + 1] || "").replace(/[\\/]+$/, "") : "";
  const m = /profil-vt2609-(m\d{2})$/i.exec(p);
  return m ? m[1].toLowerCase() : null;
}

/** 01.10.2026 (clause 310) : le dossier de profil de CE lauf, tel quel
 *  (`m01`…`m15`, `master`, `chefin`…), ou null. */
export function profilDiesesLaufs(argv = process.argv) {
  const i = argv.indexOf("--profil");
  const p = i > 0 ? String(argv[i + 1] || "").replace(/[\\/]+$/, "") : "";
  const m = /profil-vt2609-([a-z0-9]+)$/i.exec(p);
  return m ? m[1].toLowerCase() : null;
}

/** null hors sequence ; sinon { phase, aktiv, ich, grund }. */
function schlussLage() {
  if (!SCHLUSS_PHASE) return null;
  const ich = spielerDiesesLaufs();
  if (!SCHLUSS_SPIELER || ich !== SCHLUSS_SPIELER) {
    return { phase: SCHLUSS_PHASE, aktiv: false, ich,
      grund: `JOSAN_V10_SCHLUSSSEQUENZ=${SCHLUSS_PHASE} est posee, mais ce lauf joue sous « ${ich || "un profil qui n est pas un joueur de la campagne"} » `
        + `et la sequence nomme « ${SCHLUSS_SPIELER || "personne"} » (JOSAN_BE_SCHLUSS_SPIELER) : rien n a ete touche` };
  }
  return { phase: SCHLUSS_PHASE, aktiv: true, ich };
}

/** L heure de la restauration de A inscrite APRES `iso` (par master-2,
 *  `standSchritt({ anker: "master-backup-restaurer" })`, ou par be-schluss.mjs,
 *  `schluss.restauriert_am`), ou null. */
function restauriertNach(stand, iso) {
  const l = (Array.isArray(stand && stand.schritte) ? stand.schritte : [])
    .filter((s) => s && s.anker === "master-backup-restaurer" && String(s.am || "") > String(iso || ""))
    .map((s) => String(s.am));
  const s = stand && stand.schluss;
  if (s && s.restauriert === true && String(s.restauriert_am || "") > String(iso || "")) l.push(String(s.restauriert_am));
  return l.length ? l.sort()[l.length - 1] : null;
}

/** L empreinte de la photo A de CETTE sequence (be-schluss.mjs l inscrit sous
 *  `schluss.photo_sha` ; a defaut, celle du fichier d etat). Un carnet qui en
 *  porte une autre vient d une sequence d avant : il ne prouve rien ici. */
const sequenzSha = (stand) => String((stand && stand.schluss && stand.schluss.photo_sha) || (stand && stand.sha256) || "");

/** L'onglet Profil du tabbar du Mitarbeiter, par son ANCRE (App.jsx
 *  l.17086-17091 : `data-anker="ma-tab-<id>"` — Heute, Plan, Stunden, Chat,
 *  Material, Anträge, Profil : sept tuiles, et AUCUNE n'ouvre les Stammdaten
 *  ni le mode démo). 01.10.2026 (clause 310) : la « position fixe » 5 ouvrait
 *  les Anträge depuis que « Heute » est entré en tête le 30.09. Le rang ne
 *  reste qu'en repli pour un paquet sans ancre. */
const MA_TAB_PROFIL = { id: "profil", idx: 6 };

/** LES SIX LANGUES DU BANDEAU DE MISE À JOUR.
 *
 *  Recopiées de src/i18n.auto.js, la source de `tt()`. Ce sont les trois
 *  phrases que le bandeau retiré le 06.09.2026 pouvait rendre, dans les six
 *  langues que portent les quinze hommes du monde (datensatz.json : de, tr,
 *  fr, en, ro, pl). Chercher l'allemand seul reviendrait à voir un bandeau
 *  revenu chez un joueur allemand et à être aveugle pour les cinq autres — un
 *  faux vert par omission. Le banc du dépôt, lui, a le droit d'être allemand :
 *  il lit la SOURCE, où le texte n'est pas encore passé par `tt()`.
 *  Grep pour les retrouver : `"Jetzt aktualisieren":` dans src/i18n.auto.js. */
const ANGEBOT_SAETZE = [
  "Jetzt aktualisieren", "Mettre à jour maintenant", "Update now",
  "Şimdi güncelle", "Zaktualizuj teraz", "Actualizează acum",
  "Neue Version verfügbar", "Nouvelle version disponible", "New version available",
  "Yeni sürüm mevcut", "Dostępna nowa wersja", "Versiune nouă disponibilă",
  "Neue Version übernehmen?", "Adopter la nouvelle version ?", "Apply the new version?",
  "Yeni sürüme geçilsin mi?", "Przyjąć nową wersję?", "Preiei noua versiune?",
];

/** L'ÉCRAN DU MORCEAU PÉRIMÉ — CE QUI N'EST PAS UN BANDEAU.
 *
 *  FaulerBildschirm rend « Neue Version verfügbar — dieser Bereich … » quand
 *  un morceau de l'app ne se charge plus : il ne PROPOSE pas une mise à jour,
 *  il CONSTATE un chargement impossible, et son seul bouton dit « Neu laden ».
 *  Sa phrase commence exactement comme celle du bandeau retiré : tout texte qui
 *  la contient est écarté AVANT la comparaison, sinon la recette annoncerait
 *  une contradiction écran/dépôt qui n'existe pas. Six langues, mêmes raisons.
 *  Grep : `"Neue Version verfügbar — dieser Bereich` dans src/i18n.auto.js. */
const FAULER_SAETZE = [
  "Neue Version verfügbar — dieser Bereich muss neu geladen werden.",
  "Nouvelle version disponible — cette section doit être rechargée.",
  "New version available — this section must be reloaded.",
  "Yeni sürüm mevcut — bu bölüm yeniden yüklenmelidir.",
  "Dostępna nowa wersja — ta sekcja musi zostać ponownie załadowana.",
  "Versiune nouă disponibilă — această secțiune trebuie reîncărcată.",
];

/** LES SIX LANGUES DE L'IMPASSE « Kein Mitarbeiter-Datensatz ».
 *
 *  23.09.2026 — la contre-lecture a trouvé ici la faute que l'en-tête de ce lot
 *  interdit pourtant en toutes lettres : la reconnaissance de cet écran tenait
 *  sur `txt.includes("Kein Mitarbeiter-Datensatz")`, de l'ALLEMAND SEUL. Or ce
 *  titre passe par `tt()` (grep src/legacy/App.jsx : `tt("Kein Mitarbeiter-
 *  Datensatz")`) et il est bel et bien traduit (grep src/i18n.auto.js :
 *  `"Kein Mitarbeiter-Datensatz":` — cinq entrées, une par langue). Pour cinq
 *  des six langues des joueurs, le drapeau était donc TOUJOURS faux, et le vrai
 *  défaut que cette fonction cherche (« l'impasse porte plus d'un bouton »)
 *  sortait en BLOCKED « écran non identifié » au lieu du FAIL qu'il mérite.
 *  Recopié de src/i18n.auto.js, l'allemand en tête. */
const KEINE_AKTE_SAETZE = [
  ["de", "Kein Mitarbeiter-Datensatz"],
  ["fr", "Aucune fiche collaborateur"],
  ["en", "No employee record"],
  ["tr", "Çalışan kaydı yok"],
  ["pl", "Brak rekordu pracownika"],
  ["ro", "Nicio fișă de angajat"],
];

/** La session Mitarbeiter, avec une seconde chance : « Execution context was
 *  destroyed » pendant que l'app se recharge ne doit pas coûter un verdict. */
async function ecranMa(page, o) {
  let s = { ok: false, grund: "" };
  for (let essai = 0; essai < 2 && !s.ok; essai++) {
    try { s = await sessionMitarbeiter(page, o); }
    catch (e) { s = { ok: false, grund: `ouverture impossible : ${msg(e)}` }; await warten(2500); }
  }
  return s;
}

/** Ce que la coquille rend : le tabbar du Mitarbeiter, sa barre latérale (qui
 *  ne doit PAS exister ici), un éventuel formulaire de connexion. */
const hausLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const tabs = [...document.querySelectorAll("nav.tabbar button")];
  return {
    tabbar: tabs.length,
    aktiv: tabs.findIndex((b) => b.classList.contains("on")),
    tabTexte: tabs.map((b) => n(b.innerText)),
    seitenleiste: !!document.querySelector(".side-nav"),
    passwortfeld: !!document.querySelector("input[type=password]"),
    kopfzeile: !!document.querySelector("header.mahead"),
    maName: n((document.querySelector(".ma-name") || {}).innerText || ""),
    profilwahl: !!document.querySelector(".side-wechsel"),
    text: n((document.body || {}).innerText || "").slice(0, 200),
  };
});

// ============================================================
//  01.10.2026 (clause 310, PLAN-42 fiche 3) : mitarbeiter-erstlogin SOUS
//  MASTER, PAR LE MODE DEMO LOCAL (rejeu UMSPIELER de be-lauf.mjs).
//
//  LA CHAINE, telle que le motif de l ancre la decrit depuis le 17.09 et que
//  la fiche 3 de PLAN-42 la demande : Stammdaten › section « 🎭 DEMO-MODUS »
//  (rendue sous isAdmin) › « Demo-Modus starten » et sa question
//  (App.jsx, `const setDemoMode=` : sessionStorage « josan_demo », PROPRE A
//  L ONGLET, puis rechargement) › barre de demo › DemoRolePicker › « 🆕
//  Neuer Mitarbeiter (Einrichtung) » (`const applyDemoRole=`, branche
//  `if(v==="new")` : `setupOk:false` sur le PREMIER Mitarbeiter des donnees de
//  demonstration, ecran « ma ») › l assistant, ses deux etapes, « Los
//  geht's! » › sortie par le « ✕ » de la barre (`className="demo-exit"`),
//  RELUE. Ce n est pas la demo GLOBALE (`app:demoglobal`), qu on ne touche pas.
//
//  CE QUE CETTE PREUVE VAUT, ET CE QU ELLE NE VAUT PAS. Elle joue l ecran de
//  la fonction de bout en bout : la garde `me&&!me.setupOk&&!nurLesen` qui
//  ouvre l assistant, ses deux etapes, le `patch` de `function FirstLogin` qui
//  pose `setupOk:true`, et l assistant qui ne revient pas. « Ne revient pas »
//  se prouve ici SANS rechargement (en demo, la session du nouveau
//  Mitarbeiter vit en memoire et un rechargement la perd) : on quitte la vue
//  du Mitarbeiter pour un role Dispo, puis on y revient par son nom ; l app
//  remonte, relit `me` dans le magasin, et l assistant ne doit pas se rouvrir.
//  Ce qu elle ne prouve PAS : l arrivee de `setupOk` au SERVEUR. En demo,
//  l ecriture s arrete a la memoire (src/lib/storage.js, `export function
//  setDemo(v)` et `if(DEMO){meldeSchreiben(key);return;}`) ; c est la meme
//  porte `setStammdaten` que toute ecriture des Stammdaten, prouvee ailleurs.
//  La variante de fenetre (fiche neuve de m14, be-schluss) reste en place pour
//  la preuve au serveur.
//
//  LA SORTIE EST UNE CONDITION DU VERDICT : apres le « ✕ », la barre de demo
//  doit avoir disparu, `josan_demo` ne doit plus etre en session, et la table
//  des Mitarbeiter doit redire une fiche de la campagne (le monde reel, pas
//  les donnees de demonstration). Sans cela, pas de PASS.
// ============================================================
const demoLage = (page) => page.evaluate(() => {
  const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
  let flag = null;
  try { flag = sessionStorage.getItem("josan_demo"); } catch { flag = "illisible"; }
  const ex = document.querySelector(".demo-bar button.demo-exit");
  return { leiste: !!document.querySelector(".demo-bar"), ausgang: !!(ex && !ex.disabled), josan_demo: flag,
    assistent: !!document.querySelector(".fl-card"), maName: n((document.querySelector(".ma-name") || {}).innerText),
    tabbar: document.querySelectorAll("nav.tabbar button").length, seitenleiste: !!document.querySelector(".side-nav") };
}).catch(() => null);

/** La section « 🎭 DEMO-MODUS » des Stammdaten et ce qu elle offre. */
const demoSektion = (page) => page.evaluate(() => {
  const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎭");
  if (!sec) return { da: false };
  const b = sec.querySelector(".rowbtns button");
  return { da: true, knopf: b ? { text: n(b.innerText), klassen: String(b.className || ""), aus: !!b.disabled } : null };
}).catch(() => ({ da: false }));

/** Les noms de la table des Mitarbeiter des Stammdaten (`tr[data-ma]`). */
const stammNamen = (page) => page.evaluate(() =>
  [...document.querySelectorAll("table.tbl.stamm-mitarbeiter tbody tr[data-ma]")].map((tr) => String(tr.getAttribute("data-ma") || "").replace(/\s+/g, " ").trim())
).catch(() => []);

/** Un clic qui RECHARGE la page : l attente de navigation part AVANT le clic,
 *  puis on attend que la session soit debout (nachDemNeuladen). */
async function klickMitNeuladen(page, o, klick) {
  const nav = page.waitForNavigation({ waitUntil: "domcontentloaded", timeout: 90000 }).catch(() => null);
  const ok = await klick().catch(() => false);
  if (!ok) return { ok: false, grund: "le clic n a pas pu etre pose" };
  await nav;
  const debout = await nachDemNeuladen(page, o);
  return debout.ok ? { ok: true } : { ok: false, grund: debout.grund, blockiert: !!debout.blockiert };
}

/** Ouvre le DemoRolePicker et clique l entree dont le test rend vrai. */
async function demoRolleWaehlen(page, art, name = null) {
  const auf = await page.evaluate(() => {
    const b = document.querySelector(".demo-bar .drp-btn");
    if (!b) return false;
    if (!document.querySelector(".demo-bar .drp-panel")) b.click();
    return true;
  }).catch(() => false);
  if (!auf) return { ok: false, grund: "la barre de demo ne porte pas le selecteur de role (.drp-btn)" };
  const panel = await warteAufWahl(page, ".demo-bar .drp-panel", { sekunden: 10 });
  if (!panel.ok) return { ok: false, grund: "le selecteur de role ne s ouvre pas (.drp-panel)" };
  return page.evaluate(({ art, name }) => {
    const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
    const items = [...document.querySelectorAll(".demo-bar .drp-panel .drp-item")];
    const it = art === "neu" ? items.find((x) => n((x.querySelector(".drp-ic") || {}).textContent) === "🆕")
      : art === "master" ? items[0]
        : items.find((x) => !!n(name) && n(x.textContent).endsWith(n(name)));
    if (!it) return { ok: false, grund: `aucune entree « ${art === "neu" ? "🆕" : art === "master" ? "premiere entree Disposition" : name} » dans le selecteur (${items.length} entrees)` };
    it.scrollIntoView({ block: "center", behavior: "instant" });
    it.click();
    return { ok: true, text: n(it.textContent).slice(0, 80) };
  }, { art, name }).catch((e) => ({ ok: false, grund: msg(e) }));
}

async function erstloginDemo(page, o) {
  const lu = { weg: "mode demo local sous master (UMSPIELER)", schritte: [] };
  const schritt = (was, x) => lu.schritte.push({ was, ...(x || {}) });
  // ① L ETAT DE DEPART : pas deja en demo, la section 🎭 offerte.
  const start = await demoLage(page);
  lu.start = start;
  if (start && start.leiste) {
    return { statut: "BLOCKED", lu, grund: "la page est DEJA en mode demo a l arrivee (barre de demo visible) : un lauf precedent n en est pas sorti. Rien n est joue ; sortir par le « ✕ » de la barre puis rejouer" };
  }
  const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten", { vue: "stamm" });
  if (!nav.ok) return { statut: "BLOCKED", lu, grund: `Stammdaten hors d atteinte sous ce compte : ${nav.grund}` };
  const tab = await warteAufWahl(page, "table.tbl.stamm-mitarbeiter", { sekunden: 40 });
  const sek = await demoSektion(page);
  lu.sektion = sek;
  if (!tab.ok || !sek.da || !sek.knopf) {
    return { statut: "BLOCKED", lu, grund: "la section « 🎭 DEMO-MODUS » des Stammdaten n est pas rendue (elle ne l est que sous isAdmin, App.jsx `Sec n=\"🎭\" t=\"DEMO-MODUS\"`) : ce compte n est pas le master attendu" };
  }
  const weltVorher = await stammNamen(page);
  const kampagne = maName("m01");
  lu.welt_vorher = { zeilen: weltVorher.length, kampagne_m01: weltVorher.includes(kampagne) };
  if (!lu.welt_vorher.kampagne_m01) {
    return { statut: "BLOCKED", lu, grund: `la table des Mitarbeiter ne porte pas la fiche de campagne « ${kampagne} » avant le geste : le temoin du monde reel manque, la sortie ne pourrait pas etre relue` };
  }
  // ② « Demo-Modus starten » et sa question ; la page se recharge.
  const geklickt = await page.evaluate(() => {
    const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎭");
    const b = sec && sec.querySelector(".rowbtns button.btn-ghost");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }).catch(() => false);
  if (!geklickt) return { statut: "BLOCKED", lu, grund: "le bouton « Demo-Modus starten » (section 🎭, .btn-ghost) n est pas cliquable" };
  const frage = await warteAufWahl(page, ".frage-box .m-actions button.btn-prim", { sekunden: 15 });
  if (!frage.ok) return { statut: "FAIL", lu, grund: "« Demo-Modus starten » n ouvre aucune question (App.jsx : frage « Demo-Modus starten? ») en 15 s" };
  const an = await klickMitNeuladen(page, o, () => page.evaluate(() => {
    const k = document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!k || k.disabled) return false;
    k.click(); return true;
  }));
  if (!an.ok) return { statut: "BLOCKED", lu, grund: `apres « Starten », la page ne remonte pas : ${an.grund}` };
  const leiste = await warteAufWahl(page, ".demo-bar button.demo-exit", { sekunden: 60 });
  const imDemo = await demoLage(page);
  schritt("demo gestartet", { leiste: leiste.ok, josan_demo: imDemo && imDemo.josan_demo, wartete_s: leiste.sekunden });
  if (!leiste.ok || !imDemo || imDemo.josan_demo !== "1") {
    return { statut: "FAIL", lu, grund: `apres « Demo-Modus starten » et le rechargement, la barre de demo ou son « ✕ » ne se rend pas en 60 s (sessionStorage josan_demo : « ${imDemo && imDemo.josan_demo} »)` };
  }
  // A PARTIR D ICI, TOUTE SORTIE PASSE PAR LE « ✕ » : `raus` le joue et le relit.
  const raus = async () => {
    const r = await klickMitNeuladen(page, o, () => page.evaluate(() => {
      const b = document.querySelector(".demo-bar button.demo-exit");
      if (!b || b.disabled) return false;
      b.click(); return true;
    }));
    const lage = await demoLage(page);
    let welt = [];
    if (r.ok) {
      const n2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten", { vue: "stamm" });
      if (n2.ok) { await warteAufWahl(page, "table.tbl.stamm-mitarbeiter tbody tr[data-ma]", { sekunden: 40 }); welt = await stammNamen(page); }
    }
    const ok = !!(r.ok && lage && !lage.leiste && lage.josan_demo === null && welt.includes(kampagne));
    return { ok, klick: r, lage, welt: { zeilen: welt.length, kampagne_m01: welt.includes(kampagne) } };
  };
  const mitAusgang = async (statut, grund) => {
    const a = await raus();
    lu.ausgang = a;
    if (!a.ok) {
      return { statut: statut === "PASS" ? "FAIL" : statut, lu,
        grund: `${grund ? `${grund} — ET ` : ""}la sortie du mode demo n est pas relue (barre : ${a.lage && a.lage.leiste}, josan_demo : « ${a.lage && a.lage.josan_demo} », fiche de campagne relue : ${a.welt.kampagne_m01}${a.klick.ok ? "" : `, ${a.klick.grund}`}) : AU PUPITRE, cliquer le « ✕ » de la barre de demo sur ce profil (master)` };
    }
    return { statut, lu, grund };
  };
  // ③ « 🆕 Neuer Mitarbeiter (Einrichtung) » : l assistant doit s ouvrir.
  const neu = await demoRolleWaehlen(page, "neu");
  schritt("rolle neu", neu);
  if (!neu.ok) return mitAusgang("BLOCKED", `le DemoRolePicker n offre pas « Neuer Mitarbeiter (Einrichtung) » : ${neu.grund}`);
  const kam = await warteAufWahl(page, ".fl-card", { sekunden: 30 });
  const box = async () => page.evaluate(() => {
    const card = document.querySelector(".fl-card");
    if (!card) return { da: false };
    const dots = [...card.querySelectorAll(".fl-dot")];
    return { da: true, schritt: dots.findIndex((d) => d.classList.contains("on")), punkte: dots.length };
  }).catch(() => ({ da: false }));
  const cta = () => page.evaluate(() => {
    const b = document.querySelector(".fl-card .fl-nav .fl-cta");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }).catch(() => false);
  const b0 = await box();
  const maVorne = await demoLage(page);
  lu.assistent = { ...b0, wartete_s: kam.sekunden, ma: maVorne && maVorne.maName };
  if (!b0.da) return mitAusgang("FAIL", `« Neuer Mitarbeiter (Einrichtung) » a ete choisi et l assistant de bienvenue ne s ouvre pas en ${kam.sekunden} s (App.jsx : \`me&&!me.setupOk&&!nurLesen\`, applyDemoRole branche « new »)`);
  if (b0.schritt !== 0) return mitAusgang("FAIL", `l assistant s ouvre sur l etape ${b0.schritt}, pas sur la premiere`);
  // ④ les deux etapes : la preuve du pas est la pastille qui avance.
  const p1 = await cta();
  const b1w = await page.waitForFunction(() => { const d = [...document.querySelectorAll(".fl-card .fl-dot")]; return d.length && d.findIndex((x) => x.classList.contains("on")) === 1; }, { timeout: 15000 }).then(() => true).catch(() => false);
  lu.schritt2 = { geklickt: p1, erreicht: b1w };
  if (!p1 || !b1w) return mitAusgang("FAIL", "« Weiter » ne mene pas l assistant a sa seconde etape (pastille de progression) en 15 s");
  const p2 = await cta();
  const zu = await warteAufWahl(page, ".fl-card", { da: false, sekunden: 20 });
  lu.los = { geklickt: p2, box_zu: zu.ok, wartete_s: zu.sekunden };
  if (!p2 || !zu.ok) return mitAusgang("FAIL", "« Los geht's! » ne referme pas l assistant en 20 s");
  const maName0 = (await demoLage(page) || {}).maName || (maVorne && maVorne.maName) || "";
  // ⑤ « NE REVIENT PAS » : on quitte la vue du Mitarbeiter, puis on y revient
  //    par son nom ; l app remonte et relit `me` dans le magasin de la demo.
  const weg = await demoRolleWaehlen(page, "master");
  await warteAufWahl(page, "nav.tabbar", { da: false, sekunden: 20 });
  const zurueck = maName0 ? await demoRolleWaehlen(page, "ma", maName0) : { ok: false, grund: "le nom du Mitarbeiter de demonstration ne se lit pas (.ma-name)" };
  const tb = zurueck.ok ? await warteAufWahl(page, "nav.tabbar", { sekunden: 30 }) : { ok: false, sekunden: 0 };
  const wieder = tb.ok ? await warteAufWahl(page, ".fl-card", { sekunden: 8 }) : { ok: false, sekunden: 0 };
  lu.wiederkehr = { weg, zurueck, tabbar: tb.ok, assistent_wieder: wieder.ok, beobachtet_s: wieder.sekunden, ma: maName0 };
  if (!weg.ok || !zurueck.ok || !tb.ok) {
    return mitAusgang("BLOCKED", `l assistant a ete joue et s est referme, mais le retour sur le Mitarbeiter de demonstration n a pas abouti (${weg.ok ? "" : weg.grund}${zurueck.ok ? "" : ` ${zurueck.grund}`}${tb.ok ? "" : " ; tabbar absent"}) : « ne revient pas » n est pas mesure`);
  }
  if (wieder.ok) return mitAusgang("FAIL", "l assistant se rouvre quand on revient sur le Mitarbeiter : `setupOk` n a pas ete pose par « Los geht's! »");
  // ⑥ LA SORTIE, CONDITION DU VERT.
  return mitAusgang("PASS", null);
}

/** Attend qu'un sélecteur soit là (ou parti), sans jamais accuser l'app d'un
 *  rendu qui n'avait pas fini. Rend le temps réellement attendu. */
async function warteAufWahl(page, sel, { da = true, sekunden = 15, pas = 400 } = {}) {
  const t0 = Date.now();
  for (;;) {
    let ist = null;
    try { ist = await page.evaluate((s) => !!document.querySelector(s), sel); }
    catch { ist = null; }
    if (ist !== null && !!ist === !!da) return { ok: true, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > sekunden * 1000) return { ok: false, sekunden: Math.round((Date.now() - t0) / 100) / 10 };
    await warten(pas);
  }
}

/** CE QUE L'ÉCRAN DU JOUEUR DIT DE SON PROPRE PREMIER DÉMARRAGE.
 *
 *  L'onglet Profil porte exactement les champs que l'assistant de bienvenue
 *  remplit : la langue, l'anniversaire, le contact d'urgence (grep App.jsx :
 *  `tt("Notfallkontakt — Name")` ; l'assistant les écrit dans le `patch` de
 *  `function FirstLogin`, avec `setupOk:true`). On ne lit AUCUN libellé — les
 *  quinze hommes du monde portent chacun sa langue — on compte les champs et
 *  ceux qui portent une valeur.
 *
 *  Ce relevé n'est JAMAIS un verdict, et il ne peut faire virer aucun rouge au
 *  vert : il sert à dire d'où vient le `setupOk` qui ferme l'assistant. Des
 *  champs pleins disent « l'assistant est passé ici » ; des champs vides sous
 *  un `setupOk` posé disent « le drapeau vient du semis (grep saat.js :
 *  l'unique `setupOk: true`), pas d'un premier démarrage joué » — deux faits
 *  utiles au pupitre, aucun des deux n'accuse l'application.
 *
 *  CE RELEVÉ POSE UN CLIC, ET ON LE DIT (contre-lecture du 17.09). Il ouvre un
 *  onglet, ce qui est une NAVIGATION dans une branche qui conclura BLOCKED.
 *  Deux raisons de le garder et une précaution :
 *   · l'onglet Profil du Mitarbeiter ne fait que LIRE (ses panneaux montent sur
 *     des `useQuery`), aucun octet du monde de la campagne n'est touché ;
 *   · chaque geste de ce lauf rouvre la maison de lui-même (`sessionMitarbeiter`
 *     commence par un `page.goto(o.base)`), l'onglet ne fuit donc pas sur le
 *     geste suivant ;
 *   · par précaution quand même, on REVIENT sur la première tuile après la
 *     lecture, pour rendre l'écran tel qu'on l'a trouvé, et `lu` porte le
 *     fait qu'un clic a été posé. */
async function profilFelder(page) {
  try {
    const ok = await page.evaluate(({ id, idx }) => {
      const b = document.querySelector(`nav.tabbar button[data-anker="ma-tab-${id}"]`)
        || document.querySelectorAll("nav.tabbar button")[idx];
      if (!b) return false;
      // behavior:"instant" — la feuille de styles pose `html{scroll-behavior:smooth}`
      // (grep src/styles.js) : elle ANIME le défilement, et une mesure prise
      // juste après serait celle d'avant le mouvement.
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    }, MA_TAB_PROFIL);
    if (!ok) return { onglet_geoeffnet: false, geklickt: false, grund: "aucune tuile « ma-tab-profil » dans le tabbar" };
    // Le FAIT, pas une durée : l'onglet Profil porte `on` (20 s au plus).
    let profilAn = false;
    for (let i = 0; i < 50 && !profilAn; i++) {
      profilAn = await page.evaluate(({ id, idx }) => {
        const b = document.querySelector(`nav.tabbar button[data-anker="ma-tab-${id}"]`)
          || document.querySelectorAll("nav.tabbar button")[idx];
        return !!(b && b.classList.contains("on"));
      }, MA_TAB_PROFIL).catch(() => false);
      if (!profilAn) await warten(400);
    }
    if (!profilAn) return { onglet_geoeffnet: false, geklickt: true, grund: "l onglet « ma-tab-profil » a ete clique mais ne porte pas « on » apres 20 s" };
    await warten(600);
    const felder = await page.evaluate(() => {
      const f = [...document.querySelectorAll(".macontent input")]
        .filter((i) => !["checkbox", "radio", "file", "hidden", "password", "submit", "button"].includes(i.type));
      return {
        onglet_geoeffnet: true,
        geklickt: "onglet Profil ouvert par un clic (lecture seule), puis retour sur la première tuile",
        felder: f.length,
        gefuellt: f.filter((i) => String(i.value || "").trim()).length,
        assistent_offen: !!document.querySelector(".fl-card"),
      };
    });
    // L'écran est rendu tel qu'on l'a trouvé. Un échec ici n'est pas un verdict
    // — le geste suivant rouvre la maison par son propre `page.goto` — mais il
    // se DIT : un relevé qui se tait sur sa propre remise en état est justement
    // la faute que ce lot a corrigée partout ailleurs le 23.09.
    try {
      // La première tuile est l'onglet d'ARRIVÉE (« Heute » depuis le 30.09,
      // `useState("heute")`) : c'est l'écran tel qu'on l'a trouvé.
      await page.evaluate(() => {
        const b = document.querySelectorAll("nav.tabbar button")[0];
        if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
      });
      felder.zurueck_auf_plan = true;
    } catch (e) { felder.zurueck_auf_plan = false; felder.zurueck_fehler = msg(e); }
    return felder;
  } catch (e) { return { fehler: msg(e) }; }
}

// ============================================================
//  24.09.2026 — LES SECONDS TEMPS DE LA SEQUENCE FINALE.
//  Apres la restauration de A (inscrite au fichier d etat par
//  master-backup-restaurer, ou par be-schluss.mjs) et la relecture du master
//  (master-mitarbeiter-crud sous JOSAN_V10_SCHLUSSSEQUENZ=nachlesen : la fiche
//  d origine est revenue, sa
//  signature est la meme), le joueur RELIT son propre ecran : son compte
//  retrouve sa fiche (le tabbar, pas l impasse), et l assistant de bienvenue
//  ne s ouvre pas (la fiche d origine porte son `setupOk`). Le PASS tombe
//  ici, sur la relecture du retrait, avec le carnet du premier temps.
// ============================================================
function zweiterZeitTor(stand, schluss, notiz, notizAm) {
  if (!notiz || notiz.spieler !== schluss.ich || notiz.photo_sha !== sequenzSha(stand)) {
    return { ok: false, grund: `SEQUENCE FINALE, SECOND TEMPS : le premier temps n est pas inscrit au fichier d etat pour ${schluss.ich} dans CETTE sequence (photo A) : il n y a rien a relire` };
  }
  const wann = restauriertNach(stand, notizAm);
  if (!wann) {
    return { ok: false, grund: "SEQUENCE FINALE, SECOND TEMPS : aucune restauration de la photo A (master-backup-restaurer) n est inscrite APRES le premier temps : relire maintenant ne prouverait pas le retour" };
  }
  const f = stand.schluss_ma_fiche || null;
  if (!f || f.spieler !== schluss.ich || f.photo_sha !== sequenzSha(stand) || f.phase !== "nachgelesen") {
    return { ok: false, grund: `SEQUENCE FINALE, SECOND TEMPS : la relecture du master (be/master-3.mjs, master-mitarbeiter-crud sous JOSAN_V10_SCHLUSSSEQUENZ=nachlesen) n a pas encore dit la fiche d origine revenue (phase lue : « ${(f && f.phase) || "aucune"} ») : elle passe avant` };
  }
  return { ok: true, wann };
}

async function sansFicheNachlesen(page, o, schluss) {
  const stand = standLesen() || {};
  const notiz = stand.schluss_ma_sans_fiche || null;
  const lu = { schluss: { phase: "nachlesen", spieler: schluss.ich }, fenster: notiz };
  const tor = zweiterZeitTor(stand, schluss, notiz, notiz && notiz.gelesen_am);
  if (!tor.ok) return { statut: "BLOCKED", lu, grund: tor.grund };
  const s = await ecranMa(page, o);
  const wache = stagingWache(page);
  if (!wache.ok) return { statut: "BLOCKED", lu, grund: wache.grund };
  lu.nachher = { restauriert_am: tor.wann, haus: await hausLesen(page).catch(() => null) };
  if (!s.ok) {
    return { statut: "FAIL", lu,
      grund: `SEQUENCE FINALE : apres la restauration de A et la fiche d origine relue par le master, le compte de ${schluss.ich} ne rend pas son app du Mitarbeiter : ${s.grund}` };
  }
  standSchreiben({ schluss_ma_sans_fiche: { ...notiz, nachgelesen_am: new Date().toISOString() } });
  standSchritt({ anker: "mitarbeiter-sans-fiche", phase: "nachlesen", spieler: schluss.ich });
  return { statut: "PASS", lu };
}

async function erstloginNachlesen(page, o, schluss) {
  const stand = standLesen() || {};
  const notiz = stand.schluss_ma_erstlogin || null;
  const lu = { schluss: { phase: "nachlesen", spieler: schluss.ich }, fenster: notiz };
  const tor = zweiterZeitTor(stand, schluss, notiz, notiz && notiz.gespielt_am);
  if (!tor.ok) return { statut: "BLOCKED", lu, grund: tor.grund };
  const s = await ecranMa(page, o);
  const wache = stagingWache(page);
  if (!wache.ok) return { statut: "BLOCKED", lu, grund: wache.grund };
  if (!s.ok) {
    return { statut: "FAIL", lu, grund: `SEQUENCE FINALE : apres la restauration de A, le compte de ${schluss.ich} ne rend pas son app du Mitarbeiter : ${s.grund}` };
  }
  const kam = await warteAufWahl(page, ".fl-card", { sekunden: 8 });
  lu.nachher = { restauriert_am: tor.wann, assistent: kam.ok, beobachtet_s: kam.sekunden, haus: await hausLesen(page).catch(() => null) };
  if (kam.ok) {
    return { statut: "FAIL", lu,
      grund: "SEQUENCE FINALE : apres la restauration de A, l assistant de bienvenue s ouvre sur ce compte. Le master a relu la fiche d origine revenue (meme signature) : "
        + "c est donc que la fiche d origine n avait pas `setupOk` dans la photo A, ou que l ecran lit une autre fiche que les Stammdaten" };
  }
  standSchreiben({ schluss_ma_erstlogin: { ...notiz, nachgelesen_am: new Date().toISOString() } });
  standSchritt({ anker: "mitarbeiter-erstlogin", phase: "nachlesen", spieler: schluss.ich });
  return { statut: "PASS", lu };
}

export const GESTE = {
  // ============================================================
  //  S21 · mitarbeiter-connexion — « Connexion & langue, écran de départ ».
  //
  //  LA FICHE NOMME DEUX MOITIÉS, ET ON LES JOUE TOUTES LES DEUX.
  //   · la PORTE : le sélecteur de six langues (grep AuthGate.jsx :
  //     `<select className="jg-lang"`), les deux
  //     onglets cosmétiques Mitarbeiter/Disposition, le couple e-mail + mot de
  //     passe, le bouton d'envoi, et la mention légale atteignable AVANT toute
  //     connexion. Elle se lit dans un contexte de navigateur neuf (règle ①
  //     de l'en-tête) et le GESTE qu'on y pose est celui qui ne demande aucun
  //     secret : on change la langue, et on relit que l'écran a changé.
  //   · le ROUTAGE : « pour un Mitarbeiter, l'app route directement vers MA(),
  //     aucun choix de menu » et « ouvre directement sur l'onglet Plan ». Il
  //     se relit sous la session vivante du joueur : tabbar monté, premier
  //     onglet actif, AUCUNE barre latérale, aucun formulaire.
  //
  //  CE QUI N'EST PAS JOUÉ, ET NE PEUT PAS L'ÊTRE : la frappe du mot de passe
  //  et l'appel `supabase.auth`. C'est un interdit du contrat, pas une
  //  faiblesse de la recette (REZEPTE §1.3) — la session vivante du profil en
  //  est la preuve indirecte, et `lu` le dit.
  // ============================================================
  "mitarbeiter-connexion": async (page, o) => {
    const lu = { anmeldung_ohne_passwort: "aucune recette ne tape de mot de passe (REZEPTE §1.3) : la session vivante du profil Chrome du joueur tient lieu de connexion réussie" };

    // ---------- A. la porte d'entrée, dans un contexte neuf ----------
    const navigateur = typeof page.browser === "function" ? page.browser() : null;
    if (!navigateur || typeof navigateur.createBrowserContext !== "function") {
      lu.tor = { erreichbar: false, grund: "le navigateur de ce lauf n'offre pas createBrowserContext" };
    } else {
      let ctx = null, p = null;
      try {
        ctx = await navigateur.createBrowserContext();
        p = await ctx.newPage();
        p.setDefaultNavigationTimeout(90000);
        await p.setViewport({ width: 1280, height: 900 });
        await p.goto(o.base, { waitUntil: "networkidle2" });
        const attente = await warteAufWahl(p, ".jg-lang .jw-knopf", { sekunden: 30 });
        // Les noms des langues se lisent UNE fois, par la feuille ouverte puis
        // refermee ; la langue posee se relit sur le bouton.
        const optLang = attente.ok ? await wahlOptionenLesen(p, ".jg-lang") : { ok: false, optionen: null };
        const sprachNamen = optLang.ok ? (optLang.optionen || []).map((x) => x.text) : [];
        const lire = async () => ({ ...(await p.evaluate(() => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const form = document.querySelector("form.jg-in3") || document.querySelector("form");
          const envoi = form ? form.querySelector("button[type=submit]") : null;
          return {
            reiter: [...document.querySelectorAll(".jg-tabs .jg-tab")].map((b) => n(b.innerText)),
            email: !!document.querySelector("input[type=email]"),
            passwort: !!document.querySelector("input[type=password]"),
            senden: n((envoi || {}).innerText || ""),
            titel: n((document.querySelector("h1") || {}).innerText || ""),
            begruessung: n((document.querySelector(".jg-in2") || {}).innerText || ""),
            recht: [...document.querySelectorAll("a.jg-recht")].map((a) => a.getAttribute("href")),
          };
        })),
        sprachen: sprachNamen.map(sprachCode).filter(Boolean),
        sprachNamen,
        sprache: await lireWahl(p, ".jg-lang").then((w) => (w.ok ? sprachCode(w.text) : null)) });
        const avant = attente.ok ? await lire() : { sprachen: [], reiter: [], email: false, passwort: false };
        lu.tor = { erreichbar: !!attente.ok, wartete_s: attente.sekunden, ...avant };

        // LE GESTE : choisir une autre langue. C'est le seul acte de cet écran
        // qui ne demande aucun secret, et la fiche le nomme en premier.
        if (attente.ok && avant.sprachen.length) {
          const ziel = ["fr", "en", "tr", "pl", "ro", "de"].find((k) => k !== avant.sprache && avant.sprachen.includes(k));
          const zielName = ziel ? (LANGS_TOR.find(([k]) => k === ziel) || [])[1] : null;
          const pose = zielName ? (await waehlen(p, o, ".jg-lang", zielName, { genau: true, marke: "jg-lang" })).ok : false;
          // On mesure l'EFFET : la valeur relue dans le sélecteur, et le texte
          // d'accueil qui change de langue. Le tableau des traductions arrive
          // APRÈS le premier rendu (AuthGate.jsx charge le dictionnaire i18n à
          // la demande) : on lui laisse le temps, et son absence se mesure au
          // lieu de faire un rouge.
          let nach = avant, gewirkt = false;
          const fin = Date.now() + 12000;
          while (pose && Date.now() < fin) {
            await warten(600);
            nach = await lire();
            gewirkt = nach.begruessung !== avant.begruessung;
            if (nach.sprache === ziel && gewirkt) break;
          }
          lu.sprachwechsel = { von: avant.sprache, nach_gewollt: ziel, gesetzt: !!pose,
            gelesen: nach.sprache, begruessung_vorher: avant.begruessung,
            begruessung_nachher: nach.begruessung, uebersetzung_da: gewirkt };
        }
      } catch (e) {
        lu.tor = { erreichbar: false, grund: msg(e) };
      } finally {
        // 23.09.2026 — LA REMISE EN ÉTAT SE RELIT, ELLE NE S'ESPÈRE PAS. Ce
        // geste FABRIQUE un contexte de navigateur ; c'est la seule chose que
        // cette fonction pose hors d'elle-même, et c'est donc la seule qu'elle
        // doive défaire. Les deux fermetures partaient dans des `catch` muets :
        // leur échec ne se voyait NULLE PART et le PASS tombait quand même.
        // Une fenêtre Chrome de plus qui reste ouverte pendant tout le balayage
        // n'est pas un détail sur cette machine : la famine de mémoire rougit
        // des lots entiers qui n'ont rien fait (mémoire : « les agents de fond
        // mangent la RAM », et le pool Chrome est plafonné à 8).
        const aufraeumen = { seite_zu: null, kontext_zu: null, fehler: [] };
        try { if (p) await p.close(); aufraeumen.seite_zu = true; }
        catch (e) { aufraeumen.seite_zu = false; aufraeumen.fehler.push(`page : ${msg(e)}`); }
        try { if (ctx) await ctx.close(); aufraeumen.kontext_zu = true; }
        catch (e) { aufraeumen.kontext_zu = false; aufraeumen.fehler.push(`contexte : ${msg(e)}`); }
        // ET ON RELIT L'EFFET, pas le geste : le contexte a-t-il vraiment
        // quitté le navigateur ? (`browserContexts()` est la liste vivante du
        // navigateur ; une fermeture qui n'a pas pris s'y voit encore.)
        try {
          aufraeumen.kontext_noch_da = typeof navigateur.browserContexts === "function"
            ? navigateur.browserContexts().includes(ctx) : null;
        } catch (e) { aufraeumen.kontext_noch_da = null; aufraeumen.fehler.push(`relecture : ${msg(e)}`); }
        lu.aufraeumen = aufraeumen;
      }
    }

    // ---------- B. le routage sous la session vivante ----------
    const s = await ecranMa(page, o);
    if (!s.ok) return { statut: "BLOCKED", lu, grund: `la session du joueur ne rend pas l'app du Mitarbeiter : ${s.grund}` };
    lu.routage = await hausLesen(page);

    const tor = lu.tor || {};
    if (!tor.erreichbar) {
      return { statut: "BLOCKED", lu,
        grund: "l'écran de départ n'a pas pu être atteint sans fermer la session — "
          + "une recette ne tape jamais de mot de passe (REZEPTE §1.3), donc « Abmelden » tuerait le profil Chrome du joueur pour tout le reste de la campagne ; "
          + `le contexte de navigateur isolé n'a rien rendu : ${tor.grund || "aucun .jg-lang .jw-knopf en 30 s"}` };
    }
    if (tor.sprachen.length !== 6) {
      return { statut: "FAIL", lu, grund: `la fiche annonce six langues au sélecteur de la porte d'entrée, l'écran en rend ${tor.sprachen.length} (${tor.sprachen.join(", ")})` };
    }
    if (!tor.email || !tor.passwort || !tor.senden) {
      return { statut: "FAIL", lu, grund: `l'écran de départ ne porte pas le couple e-mail + mot de passe avec son bouton d'envoi (email:${tor.email}, passwort:${tor.passwort}, bouton:« ${tor.senden} »)` };
    }
    const sw = lu.sprachwechsel || {};
    if (!sw.gesetzt || sw.gelesen !== sw.nach_gewollt) {
      return { statut: "FAIL", lu, grund: `le sélecteur de langue n'a pas gardé le choix : posé « ${sw.nach_gewollt} », relu « ${sw.gelesen} »` };
    }
    const r = lu.routage;
    if (r.passwortfeld) return { statut: "FAIL", lu, grund: "la session vivante rend malgré tout un formulaire de connexion" };
    if (r.tabbar < 5) return { statut: "FAIL", lu, grund: `l'app du Mitarbeiter ne monte pas son tabbar (${r.tabbar} bouton(s) lus)` };
    if (r.seitenleiste) return { statut: "FAIL", lu, grund: "la fiche dit « aucun choix de menu » pour un Mitarbeiter, et l'écran rend une barre latérale (.side-nav)" };
    if (r.aktiv !== 0) return { statut: "FAIL", lu, grund: `la fiche dit « ouvre directement sur l'onglet Plan » ; l'onglet actif au chargement est le n°${r.aktiv} (« ${r.tabTexte[r.aktiv] || "?"} »)` };

    // RÈGLE ⑥ — LE VERT DÉPEND DE LA REMISE EN ÉTAT. Tout ce qui précède est
    // mesuré vert ; il reste à répondre de ce que cette fonction a fabriqué.
    const auf = lu.aufraeumen || {};
    if (auf.kontext_zu === false || auf.kontext_noch_da === true) {
      return { statut: "FAIL", lu,
        grund: "la porte d'entrée, le choix de langue et le routage direct sur l'onglet Plan sont tous mesurés justes, MAIS le contexte de navigateur isolé "
          + `que ce geste a fabriqué pour lire l'écran de départ ne s'est pas refermé (${(auf.fehler || []).join(" ; ") || "il figure encore dans browserContexts()"}). `
          + "Une fenêtre Chrome sans session reste donc ouverte sur le profil de ce lauf pour tout le reste du balayage, et la mémoire de cette machine est déjà "
          + "le premier pourvoyeur de faux rouges (pool Chrome plafonné à 8). Rien du monde VT2609 n'est touché : ce contexte n'a ni cookie ni localStorage. "
          + "AU PUPITRE : repérer la fenêtre/l'onglet Chrome qui montre `select.jg-lang` (écran de départ, ni tabbar ni barre latérale) sur le profil de ce lauf et la fermer ; "
          + "si elle ne répond plus, tuer le processus chrome.exe de ce profil, puis rejouer cette fonction" };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S22 · mitarbeiter-erstlogin — l'assistant de bienvenue.
  //
  //  IL NE S'OUVRE QUE POUR UNE FICHE NEUVE. La garde se grep telle quelle
  //  dans App.jsx : `me&&!me.setupOk&&!nurLesen`. Le composant, lui, se grep
  //  par `function FirstLogin` ; son bouton final appelle le `patch` déclaré
  //  juste dessous (`const patch=(extra)=>`), qui repose `setupOk:true` avec
  //  les champs. Le semis de la campagne pose déjà `setupOk: true` sur chacun
  //  des quinze Mitarbeiter (grep src/modules/einsatzsteuerung/saat.js :
  //  l'unique occurrence de `setupOk: true`) : une fiche du monde VT2609 ne
  //  rouvre jamais cet assistant.
  //
  //  ON REGARDE, ET ON ATTEND, AVANT DE CONCLURE. La boîte n'est pas un
  //  morceau à la demande — elle est rendue au même endroit que la coquille du
  //  Mitarbeiter, à côté du `<nav className="tabbar">` et non par-dessus lui —
  //  mais `me` ne se résout qu'une fois les Stammdaten posées. On lui laisse
  //  donc huit secondes, et le temps réellement attendu part dans `lu`. Si la
  //  boîte est là, on la joue entièrement : étape 1 (langue + anniversaire),
  //  étape 2 (contact d'urgence), « Los geht's! », puis rechargement — « ne
  //  réapparaît jamais une fois setupOk:true » n'est prouvé que par ce
  //  rechargement-là.
  //
  //  ON NE TOUCHE PAS AUX VALEURS DÉJÀ POSÉES : les champs de l'assistant
  //  arrivent pré-remplis avec la fiche (dans `FirstLogin`, chaque `useState`
  //  part de `me.sprache`, `me.notfallName`, `me.notfallTel`, `me.geburtstag`) ;
  //  les laisser tels quels fait écrire à `patch()` exactement ce que la fiche
  //  portait déjà, plus `setupOk`. Aucune donnée du monde n'est inventée par la
  //  recette, et l'oracle de la campagne ne bouge pas.
  //
  //  ------------------------------------------------------------------
  //  LA CHAÎNE QUI OUVRE CET ASSISTANT EXISTE, ET ELLE EST AU MASTER.
  //  17.09.2026 — cherchée porte par porte, elle se joue entièrement à
  //  l'écran, sans toucher un octet du monde de la campagne :
  //
  //    master (ou chefin) → Stammdaten → la section que l'on grep par
  //    `t="DEMO-MODUS"` (rendue sous `isAdmin`) → le bouton
  //    `tt("Demo-Modus starten")` et sa question → `setDemoMode(true)` (grep
  //    `const setDemoMode=`) → la barre de démo → le sélecteur → l'entrée
  //    `tt("Neuer Mitarbeiter (Einrichtung)")` du DemoRolePicker →
  //    `applyDemoRole("new")` (grep `const applyDemoRole=`, branche
  //    `if(v==="new")`) pose `setupOk:false` sur le PREMIER Mitarbeiter des
  //    données de démonstration et bascule sur l'écran « ma » : l'assistant
  //    s'ouvre.
  //
  //  POURQUOI CELA NE CASSE RIEN (règle F). Le mode démo coupe le magasin du
  //  vrai monde AVANT toute écriture : grep src/lib/storage.js
  //  `export function setDemo(v)` — il vide ce que la démo a écrit à chaque
  //  bascule, puis la lecture sort de la mémoire (grep `if(DEMO)return
  //  withFallback(MEM[key],fb)`) et l'écriture ne part jamais au serveur (grep
  //  `if(DEMO){meldeSchreiben(key);return;}`, posé AVANT le `istTeamModus()`
  //  qui appellerait `window.storage.set`). Le `setupOk:false` est posé sur les
  //  données de démonstration (grep
  //  src/lib/demoData.js : les fiches `dorian-hellmann`, `timon-neuber` …),
  //  jamais sur une fiche de la campagne. Et LA PORTE DE RETOUR EXISTE, elle
  //  est visible et active dans le même écran : le « ✕ » de la barre de démo,
  //  que l'on grep par `className="demo-exit"`.
  //
  //  POURQUOI CE LOT-CI NE PEUT PAS LA JOUER. Le tabbar du Mitarbeiter n'a que
  //  six tuiles (`<nav className="tabbar">`) et aucune n'ouvre les Stammdaten ;
  //  la section démo est rendue sous `isAdmin`. Ce lot reste donc BLOCKED, et
  //  le motif rend la chaîne au pupitre pour qu'un lot master-* ou gf-* la
  //  porte.
  //
  //  L'IMPASSE À NE PAS REPRENDRE, ÉCRITE ICI POUR QUE PERSONNE N'Y RETOURNE :
  //  le harnais de recette `?dev=ma` / `?demo=ma` est MORT sur le staging, qui
  //  est un build de production. Grep src/lib/dev-harnisch.js :
  //  `export function harnischKonto`, dont la toute première ligne est
  //  `if (!istEntwicklung) return null;` — et `istEntwicklung` vaut
  //  `import.meta.env.DEV`. Ce n'est une semence ni pour l'assistant de
  //  bienvenue, ni pour l'écran sans fiche.
  //
  //  L'AUTRE CHAÎNE, celle du monde réel, s'arrête sur l'interdit du contrat :
  //  une fiche neuve des Stammdaten naît SANS `setupOk` (grep App.jsx
  //  `const neuerMitarbeiterMitSpur=` : l'objet posé n'a que id, name, start,
  //  tel, email) et « einladen » lui attache un compte (grep `const inviteMA=`)
  //  — mais il faudrait ensuite SE CONNECTER sous ce compte, et aucune recette
  //  ne tape jamais de mot de passe (REZEPTE §1.3).
  // ============================================================
  "mitarbeiter-erstlogin": async (page, o) => {
    // ---- 24.09.2026 : LA SEQUENCE FINALE (voir l en-tete, « DEUX TEMPS »). ----
    const schluss = schlussLage();
    if (schluss && !schluss.aktiv) return { statut: "BLOCKED", lu: { schluss }, grund: schluss.grund };
    if (schluss && schluss.phase === "nachlesen") return erstloginNachlesen(page, o, schluss);
    let armiert = null;   // la fiche NEUVE posee par le master dans cette sequence
    if (schluss && schluss.phase === "spielen") {
      const stand = standLesen() || {};
      const f = stand.schluss_ma_fiche || null;
      if (!f || f.spieler !== schluss.ich || f.photo_sha !== sequenzSha(stand) || f.phase !== "neu") {
        return { statut: "BLOCKED", lu: { schluss, fiche: f ? { spieler: f.spieler, phase: f.phase } : null },
          grund: `SEQUENCE FINALE : la fiche neuve de ${schluss.ich} (be/master-3.mjs, master-mitarbeiter-crud sous JOSAN_V10_SCHLUSSSEQUENZ=spielen) n est pas inscrite au fichier d etat `
            + `(phase lue : « ${(f && f.phase) || "aucune"} ») : l assistant ne se joue pas sur la fiche du monde, rien n a ete touche` };
      }
      const note = stand.schluss_ma_erstlogin || null;
      if (note && note.spieler === schluss.ich && note.photo_sha === f.photo_sha && note.fiche_neu_am === f.neu_am) {
        return { statut: "BLOCKED", lu: { schluss, fenster: note },
          grund: "SEQUENCE FINALE, PREMIER TEMPS DEJA JOUE ET RELU sur cette fiche neuve (fichier d etat) : le verdict attend le second temps, JOSAN_V10_SCHLUSSSEQUENZ=nachlesen apres la restauration de A" };
      }
      armiert = f;
    }
    // 01.10.2026 (clause 310, PLAN-42 fiche 3) : sous master, le mode demo local.
    if (!armiert && profilDiesesLaufs() === "master") return erstloginDemo(page, o);
    const s = await ecranMa(page, o);
    const lu = {};
    if (armiert) {
      const wache = stagingWache(page);
      if (!wache.ok) return { statut: "BLOCKED", lu, grund: wache.grund };
      lu.schluss = { phase: "spielen", spieler: schluss.ich, fiche_neu_am: armiert.neu_am };
    }
    if (!s.ok) {
      // 17.09.2026 — LA RAISON DE CETTE BRANCHE A ÉTÉ CORRIGÉE. On croyait que
      // l'assistant cachait le tabbar ; il ne le cache pas : il est rendu à
      // CÔTÉ de lui, dans la même coquille (grep App.jsx : `className="maapp"`,
      // puis `<nav className="tabbar">`, puis la garde `me&&!me.setupOk&&!nurLesen`
      // — trois voisins, pas un empilement). Une session qui ne se pose pas
      // n'est donc jamais un assistant ouvert — mais on regarde quand même
      // l'écran avant de rendre le motif de session, pour ne pas taire une
      // boîte visible.
      lu.session = s.grund;
    }
    const lire = () => page.evaluate(() => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const card = document.querySelector(".fl-card");
      if (!card) return { da: false, modale: document.querySelectorAll(".modal-bg").length };
      const dots = [...card.querySelectorAll(".fl-dot")];
      return {
        da: true,
        schritt: dots.findIndex((d) => d.classList.contains("on")),
        punkte: dots.length,
        sprachknoepfe: card.querySelectorAll(".fl-lang").length,
        felder: card.querySelectorAll("input").length,
        cta: n((card.querySelector(".fl-nav .fl-cta") || {}).innerText || ""),
        spaeter: n((card.querySelector(".fl-skip") || {}).innerText || ""),
        text: n(card.innerText).slice(0, 300),
      };
    });
    const klickCta = () => page.evaluate(() => {
      const b = document.querySelector(".fl-card .fl-nav .fl-cta");
      if (!b || b.disabled) return false;
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return true;
    });

    // On ATTEND la boîte avant de dire qu'elle n'est pas là (règle ④) : `me` se
    // résout une fois les Stammdaten posées, et un instantané pris à la
    // seconde du tabbar mesurerait l'écran d'avant.
    const kam = await warteAufWahl(page, ".fl-card", { sekunden: armiert ? 30 : 8 });
    const avant = await lire();
    lu.assistent = { ...avant, wartete_s: kam.sekunden };
    if (!avant.da && armiert) {
      // SEQUENCE FINALE : la fiche est NEUVE (pas de `setupOk`, grep App.jsx
      // `const neuerMitarbeiterMitSpur=`) et le compte la retrouve (le master
      // l a relue dans la colonne « Konto »). La garde `me&&!me.setupOk&&!nurLesen`
      // DOIT donc ouvrir l assistant : son absence contredit la fiche.
      if (!s.ok) return { statut: "BLOCKED", lu, grund: `SEQUENCE FINALE : l app du Mitarbeiter ne monte pas sous ${schluss.ich} : ${s.grund}` };
      lu.haus = await hausLesen(page);
      return { statut: "FAIL", lu,
        grund: `SEQUENCE FINALE : la fiche NEUVE de ${schluss.ich} (sans setupOk, posee et relue par le master) est ouverte par son compte, `
          + `et l assistant de bienvenue ne se monte pas en ${kam.sekunden} s (grep src/legacy/App.jsx : \`me&&!me.setupOk&&!nurLesen\`) : l ecran contredit la fiche « Fiche neuve, jamais parametree »` };
    }
    if (!avant.da) {
      if (!s.ok) return { statut: "BLOCKED", lu, grund: `ni assistant de bienvenue ni app du Mitarbeiter à l'écran : ${s.grund}` };
      lu.haus = await hausLesen(page);
      // D'OÙ VIENT LE `setupOk` QUI FERME LA BOÎTE : on le demande à l'écran du
      // joueur lui-même, au lieu de l'affirmer depuis le semis (voir profilFelder).
      lu.profil_des_spielers = await profilFelder(page);
      const pf = lu.profil_des_spielers || {};
      const gefuellt = pf.onglet_geoeffnet ? `${pf.gefuellt}/${pf.felder} champ(s) porté(s) par l'onglet Profil` : "onglet Profil non lu";
      return { statut: "BLOCKED", lu,
        grund: `l'assistant de bienvenue n'est pas monté, et l'écran a été regardé ${kam.sekunden} s : il ne s'ouvre que pour une fiche dont \`setupOk\` est ABSENT `
          + "(grep src/legacy/App.jsx : `me&&!me.setupOk&&!nurLesen`), le semis de la campagne le pose à true sur les quinze fiches "
          + `(grep src/modules/einsatzsteuerung/saat.js : l'unique \`setupOk: true\`), et l'assistant le repose lui-même en partant (grep App.jsx : \`function FirstLogin\`, son \`const patch=(extra)=>\`) — ${gefuellt}. `
          + "AUCUNE porte de l'écran du Mitarbeiter ne remet setupOk à zéro : ses six tuiles (grep App.jsx : `<nav className=\"tabbar\">`) n'ouvrent ni les Stammdaten ni le mode démo. "
          + "LA CHAÎNE EXISTE ET ELLE APPARTIENT AU PROFIL MASTER (ou chefin), entièrement jouable à l'écran et sans toucher le monde : "
          + "Stammdaten → la section `t=\"DEMO-MODUS\"` (rendue sous isAdmin) → le bouton `tt(\"Demo-Modus starten\")` et sa question → `const setDemoMode=` → "
          + "barre de démo → sélecteur → l'entrée `tt(\"Neuer Mitarbeiter (Einrichtung)\")` du DemoRolePicker → `const applyDemoRole=`, branche `if(v===\"new\")`, qui pose setupOk:false "
          + "sur le premier Mitarbeiter des DONNÉES DE DÉMONSTRATION (grep src/lib/demoData.js) et ouvre l'assistant. Le mode démo coupe le magasin du vrai monde "
          + "(grep src/lib/storage.js : `export function setDemo(v)`, `if(DEMO)return withFallback(MEM[key],fb)` pour la lecture, `if(DEMO){meldeSchreiben(key);return;}` pour l'écriture qui ne part pas) "
          + "et la porte de retour est visible et active dans le même écran (le « ✕ » de la barre, grep App.jsx : `className=\"demo-exit\"`). "
          + "L'autre chaîne, celle du monde réel (fiche neuve sans setupOk, grep `const neuerMitarbeiterMitSpur=`, puis « einladen », grep `const inviteMA=`), "
          + "finit par une CONNEXION : une recette ne tape jamais de mot de passe (REZEPTE §1.3). Ce lot reste donc BLOCKED, la chaîne est à porter par un lot master-* ou gf-*. "
          + "AUCUN NUMÉRO DE LIGNE dans ce motif : une autre fenêtre réécrit App.jsx d'heure en heure, et un numéro écrit ici serait faux avant d'être lu." };
    }

    // ========== LA PORTE DE RETOUR SE CONSTATE AVANT LE GESTE (23.09.2026) ==========
    // CE GESTE ÉCRIT. « Los geht's! » appelle le `patch` de `function FirstLogin`,
    // qui repose la fiche avec `setupOk:true`. Sur une fiche du MONDE de la
    // campagne, cette écriture est SANS RETOUR : aucune porte de l'application ne
    // remet `setupOk` à false sur une fiche réelle — la seule qui existe est
    // `const applyDemoRole=`, branche `if(v==="new")`, et elle ne travaille que
    // sur les DONNÉES DE DÉMONSTRATION (grep src/lib/demoData.js). Jouer
    // l'assistant sur la fiche d'un homme de la campagne fermerait donc son
    // premier démarrage pour toujours, et l'oracle porterait des valeurs que
    // personne n'a saisies. Le lot écrivait pourtant ces deux clics sans rien
    // demander : il « regardait si la boîte est là », et s'y jetait.
    //
    // LA PORTE DE RETOUR, QUAND ELLE EXISTE, EST VISIBLE ET ACTIVE : le « ✕ » de
    // la barre de démo (grep App.jsx : `className="demo-exit"`), rendu sous
    // `demoOn`, qui est exactement ce qui coupe le magasin du vrai monde (grep
    // App.jsx : `setDemo(demoOn||!!(account&&account.__devDemo))` ; grep
    // src/lib/storage.js : `if(DEMO){meldeSchreiben(key);return;}`, posé AVANT
    // le `istTeamModus()` qui appellerait `window.storage.set` — l'écriture ne
    // part jamais au serveur). On la MESURE par la maison, sans un mot traduit,
    // avant de toucher au premier bouton.
    // Une sonde tombée ne vaut pas une porte constatée : si la mesure jette, on
    // ne pose RIEN (le doute reste BLOCKED, jamais un clic).
    //
    // 24.09.2026 — DANS LA SEQUENCE FINALE, LA PORTE DE RETOUR EST LA PHOTO A.
    // La fiche est la fiche NEUVE posee par le master pour cette sequence
    // (fichier d etat, phase « neu »), sur le staging, sous une photo A qui
    // couvrait la destruction (be/master-3.mjs l a verifiee avant de poser) :
    // `setupOk:true` s y ecrit pour de vrai, et la restauration de A rend la
    // fiche d origine. Le second temps (`nachlesen`) le relit.
    if (armiert) {
      lu.rueckweg = { schluss: "photo A de la sequence finale (restauration par master-backup-restaurer, relue au second temps)",
        fiche: "fiche NEUVE de la sequence (be/master-3.mjs, master-mitarbeiter-crud sous JOSAN_V10_SCHLUSSSEQUENZ=spielen)", ausgang_aktiv: true };
    } else {
      try {
        lu.rueckweg = await page.evaluate(() => {
          const b = document.querySelector("button.demo-exit");
          return {
            demo_leiste: !!document.querySelector(".demo-bar"),
            ausgang_knopf: !!b,
            ausgang_aktiv: !!(b && !b.disabled),
          };
        });
      } catch (e) {
        lu.rueckweg = { fehler: msg(e), ausgang_aktiv: false };
      }
    }
    if (!lu.rueckweg.ausgang_aktiv) {
      return { statut: "BLOCKED", lu,
        grund: "l'assistant de bienvenue EST monté à l'écran, et il n'a PAS été joué : rien n'a été touché. "
          + "Son dernier bouton écrit `setupOk:true` sur la fiche (grep src/legacy/App.jsx : `function FirstLogin`, son `const patch=(extra)=>`), "
          + "et AUCUNE porte de l'application ne remet ce drapeau à false sur une fiche du monde — la seule qui existe est `const applyDemoRole=`, branche `if(v===\"new\")`, "
          + "et elle ne touche que les données de démonstration (grep src/lib/demoData.js). Sur une fiche de la campagne VT2609, le premier démarrage serait donc fermé pour toujours. "
          + `La porte de retour n'a pas été constatée ici : le « ✕ » de la barre de démo (grep App.jsx : \`className="demo-exit"\`) ${lu.rueckweg.fehler ? "n'a pas pu être mesuré (" + lu.rueckweg.fehler + ")" : `est absent (barre de démo: ${lu.rueckweg.demo_leiste}, bouton: ${lu.rueckweg.ausgang_knopf})`}. `
          + "PRÉCONDITION POUR JOUER CETTE FONCTION : l'écran doit être en MODE DÉMO, où le magasin du vrai monde est coupé et où le ✕ est visible et actif — "
          + "master (ou chefin) → Stammdaten → section `t=\"DEMO-MODUS\"` (rendue sous isAdmin) → `tt(\"Demo-Modus starten\")` et sa question → `const setDemoMode=` → "
          + "barre de démo → sélecteur → `tt(\"Neuer Mitarbeiter (Einrichtung)\")` du DemoRolePicker → `const applyDemoRole=`, branche `if(v===\"new\")`. "
          + "À porter par un lot master-* ou gf-*, jamais depuis le tabbar du Mitarbeiter, qui n'ouvre ni les Stammdaten ni le mode démo" };
    }

    // ÉTAPE 1 → ÉTAPE 2 : la preuve du pas est la pastille de progression qui
    // se déplace, jamais le clic (le bouton, lui, ne dit rien).
    const pas1 = await klickCta();
    await warten(900);
    const milieu = await lire();
    lu.nach_schritt1 = milieu;
    if (!pas1 || !milieu.da || milieu.schritt !== 1) {
      return { statut: "FAIL", lu, grund: `le pas « Weiter » de l'assistant n'a pas mené à l'étape 2 (cliqué: ${pas1}, étape relue: ${milieu.da ? milieu.schritt : "boîte fermée"})` };
    }

    // « Los geht's! » : patch({… , setupOk:true}) puis la boîte se retire.
    const pas2 = await klickCta();
    await warten(1500);
    const zu = await warteAufWahl(page, ".fl-card", { da: false, sekunden: 20 });
    lu.nach_los = { geklickt: pas2, box_zu: zu.ok, wartete_s: zu.sekunden };
    if (!pas2 || !zu.ok) {
      const rest = await lire();
      return { statut: "FAIL", lu: { ...lu, rest }, grund: "« Los geht's! » n'a pas refermé l'assistant : la boîte est toujours à l'écran après 20 s" };
    }

    // LE FAIT SE PROUVE APRÈS RECHARGEMENT : « ne réapparaît jamais une fois
    // setupOk:true ». On attend d'abord que la page ait fini d'écrire.
    // 240 s, ET SON `.ok` EST LU (23.09.2026). Sous le balayage une écriture met
    // une à trois minutes à rendre la main : un cap à 60 s rendait
    // `{ ok:false, inFlight:n }` et la recette rechargeait PAR-DESSUS l'écriture
    // en vol, puis accusait l'app d'avoir perdu `setupOk` — une perte que la
    // recette aurait causée elle-même. On ne recharge pas sur une écriture qui
    // n'a pas fini : on rend BLOCKED et on dit ce qui reste en l'air.
    lu.schreibungen = await schreibungenAbwarten(page, 240);
    if (!lu.schreibungen.ok) {
      return { statut: "BLOCKED", lu,
        grund: `« Los geht's! » a refermé l'assistant, mais la page a encore ${lu.schreibungen.inFlight} écriture(s) en vol après 240 s (\`window.__josanInFlight\`) : `
          + "la preuve de la fiche demande un RECHARGEMENT, et recharger ici couperait l'écriture pour ensuite reprocher à l'application de ne pas avoir gardé `setupOk`. "
          + "Rien n'a été rechargé, la page garde sa file. AU PUPITRE : laisser cet écran tranquille jusqu'à ce que la file se vide (le bandeau `.off-leiste` dit ce qui attend), puis rejouer la fonction" };
    }
    const s2 = await ecranMa(page, o);
    // L assistant n est pas un morceau a la demande, mais `me` ne se resout
    // qu une fois les Stammdaten posees : on lui laisse huit secondes pour
    // REVENIR, sinon « il ne revient pas » serait lu trop tot.
    const zurueckgekehrt = s2.ok ? await warteAufWahl(page, ".fl-card", { sekunden: 8 }) : { ok: false, sekunden: 0 };
    const nach = await lire();
    lu.nach_neuladen = { session: s2.ok, assistent: nach.da, beobachtet_s: zurueckgekehrt.sekunden };
    if (!s2.ok && armiert) {
      return { statut: "BLOCKED", lu,
        grund: `SEQUENCE FINALE : l assistant a ete joue et s est referme, mais le rechargement ne remonte pas l app du Mitarbeiter sous ${schluss.ich} (${s2.grund}) : « ne revient pas au rechargement » n est pas mesure` };
    }
    if (!s2.ok) {
      // PAS UN ROUGE DE L'APPLICATION. On n'arrive ici qu'en mode démo (la porte
      // de retour a été constatée plus haut), et la session du « nouveau
      // Mitarbeiter » y vit dans l'état React : `const applyDemoRole=`, branche
      // `if(v==="new")`, pose `setSession({role:"ma",…})` — un rechargement la
      // perd et l'app revient à l'écran de celui qui a ouvert la démo. Le
      // critère « ne réapparaît jamais une fois setupOk:true » n'est alors pas
      // mesurable, et un verdict qui accuserait l'app enverrait le pupitre lire
      // le mauvais fichier.
      return { statut: "BLOCKED", lu,
        grund: "l'assistant a été joué jusqu'au bout et s'est refermé à l'écran, mais le RECHARGEMENT qui devait prouver « ne réapparaît jamais » ne remonte pas l'app du Mitarbeiter : "
          + `${s2.grund}. En mode démo — le seul où cette fonction a le droit de se jouer, faute de porte de retour ailleurs — la session du nouveau Mitarbeiter ne survit pas au rechargement `
          + "(grep src/legacy/App.jsx : `const applyDemoRole=`, branche `if(v===\"new\")`, qui pose `setSession({role:\"ma\",…})` en mémoire), et le magasin de démo non plus "
          + "(grep src/lib/storage.js : `export function setDemo(v)` vide ce que la démo a écrit). Rien du monde VT2609 n'est en cause et rien n'y a été écrit. "
          + "Le fait « la boîte ne revient pas » reste à prouver hors démo, donc sur une fiche réelle sans `setupOk` — ce qu'aucune porte d'écran ne sait fabriquer" };
    }
    if (nach.da) return { statut: "FAIL", lu, grund: "l'assistant se rouvre après rechargement : `setupOk` n'a pas été écrit par « Los geht's! »" };
    lu.haus = await hausLesen(page);

    // SEQUENCE FINALE, PREMIER TEMPS : le fait est pose et RELU apres
    // rechargement. Le carnet va au fichier d etat de la sequence (aucune
    // donnee personnelle : le code du joueur, des horodatages, des booleens),
    // et le verdict attend la relecture d apres la restauration.
    if (armiert) {
      const jetzt = new Date().toISOString();
      standSchreiben({ schluss_ma_erstlogin: { photo_sha: armiert.photo_sha, spieler: schluss.ich, fiche_neu_am: armiert.neu_am, gespielt_am: jetzt,
        schritt2_erreicht: true, box_zu_nach_s: lu.nach_los.wartete_s, kein_assistent_nach_f5: true, tabbar: lu.haus.tabbar } });
      standSchritt({ anker: "mitarbeiter-erstlogin", phase: "spielen", spieler: schluss.ich });
      return { statut: "BLOCKED", lu,
        grund: "SEQUENCE FINALE, PREMIER TEMPS JOUE ET RELU : l assistant de bienvenue s est ouvert sur la fiche NEUVE, ses deux etapes et « Los geht's! » ont ete posees, "
          + "et il NE REVIENT PAS apres rechargement. Le verdict attend le second temps (JOSAN_V10_SCHLUSSSEQUENZ=nachlesen, apres la restauration de A) : "
          + "un PASS depend de la relecture de son retrait" };
    }

    // DERNIÈRE QUESTION AVANT LE VERT, ET C'EST CELLE DE L'ÉCRITURE : ce geste
    // n'avait le droit de s'écrire QUE dans le magasin de démo, et le seul
    // témoin que ce magasin était bien en place est la barre de démo elle-même.
    // Si elle a disparu entre le clic et le rechargement, la coupure du vrai
    // monde (`if(DEMO){meldeSchreiben(key);return;}`) n'est plus démontrée pour
    // l'écriture qui vient d'avoir lieu : on ne rend pas vert un geste dont on
    // ne sait plus où il a écrit.
    try {
      lu.rueckweg_nachher = await page.evaluate(() => ({
        demo_leiste: !!document.querySelector(".demo-bar"),
        ausgang_knopf: !!document.querySelector("button.demo-exit"),
      }));
    } catch (e) { lu.rueckweg_nachher = { fehler: msg(e), demo_leiste: false }; }
    if (!lu.rueckweg_nachher.demo_leiste) {
      return { statut: "BLOCKED", lu,
        grund: "l'assistant a été joué et ne revient pas après rechargement, mais la barre de démo n'est PLUS à l'écran (grep src/legacy/App.jsx : `className=\"demo-exit\"`) alors qu'elle y était avant le geste : "
          + "le mode démo est ce qui coupait le magasin du vrai monde (grep src/lib/storage.js : `if(DEMO){meldeSchreiben(key);return;}`), et sans lui on ne peut plus démontrer que le `setupOk:true` "
          + "de « Los geht's! » est resté en mémoire au lieu de partir au serveur. On ne rend pas vert un geste dont on ne sait plus où il a écrit. "
          + "AU PUPITRE, À VÉRIFIER AVANT DE REJOUER : la fiche du Mitarbeiter affiché à l'écran (Stammdaten → sa fiche) doit avoir gardé ses valeurs d'origine ; "
          + "si elle porte des champs qu'aucun homme n'a saisis, c'est cette recette qui les a posés" };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S22 · mitarbeiter-sans-fiche — « Kein Mitarbeiter-Datensatz ».
  //
  //  C'EST UN ÉTAT TERMINAL, PAS UN DROIT : un compte `profiles.role =
  //  "mitarbeiter"` dont NI l'id NI l'e-mail ne retrouvent une fiche Stammdaten
  //  (grep src/lib/profil-laden.js : `export function maStartZiel`, qui finit
  //  sur `return { ziel: "keine_akte", name: null }` ; côté App.jsx, grep
  //  `const maOhneAkte=` pour le calcul et `tt("Kein Mitarbeiter-Datensatz")`
  //  pour l'écran). L'écran nomme le fait, montre l'adresse du compte, et
  //  n'offre qu'une porte : « Abmelden ».
  //
  //  ON NE CLIQUE JAMAIS CETTE PORTE. Elle est la seule de l'écran, et elle
  //  ferme la session du profil Chrome de la campagne, qu'aucune recette ne
  //  peut rouvrir (REZEPTE §1.3). L'impasse se PROUVE en comptant ce que
  //  l'écran offre, pas en le franchissant.
  //
  //  ------------------------------------------------------------------
  //  17.09.2026 — CET ÉCRAN N'A AUCUNE CHAÎNE, ET C'EST UN FAIT VÉRIFIÉ, pas
  //  une fatigue. Cherché porte par porte dans toute l'application :
  //   · la SEULE porte qui crée un compte de rôle « mitarbeiter » est
  //     « einladen » des Stammdaten (grep App.jsx : `const inviteMA=`), et son
  //     appel `callAdmin({action:"invite",…})` attache TOUJOURS
  //     `mitarbeiter_id:m.id` d'une fiche existante : elle ne peut pas produire
  //     l'orphelin que la fiche décrit ;
  //   · l'obtenir demanderait de SUPPRIMER la fiche d'un compte déjà invité —
  //     c'est-à-dire casser le monde de la campagne sur un objet qui n'est pas
  //     à nous, ce que la règle F interdit sans discussion ;
  //   · et l'écran ne se rend QUE tant qu'aucune session n'est posée : la garde
  //     se grep par `const maOhneAkte=!!account&&!session`, et une fois le
  //     routage fait (grep `maStartZiel({role:account.role`, dans l'effet qui
  //     pose la session), aucune navigation n'y ramène. Il n'y a donc même pas
  //     de chemin de lecture.
  //  Aucun autre lot du balayage ne le sème non plus. Reste l'écriture directe
  //  au pupitre, hors de portée d'une recette.
  // ============================================================
  "mitarbeiter-sans-fiche": async (page, o) => {
    // ---- 24.09.2026 : LA SEQUENCE FINALE (voir l en-tete, « DEUX TEMPS »). ----
    // L orphelin que la fiche decrit existe pendant la fenetre : le master a
    // retire PAR L ECRAN la fiche de ce joueur (be/master-3.mjs, ancre
    // master-mitarbeiter-crud armee par JOSAN_BE_SCHLUSS_FICHE_LOESCHEN=1,
    // relu absent apres rechargement), son
    // compte Supabase reste, et `maStartZiel` ne retrouve plus rien.
    const schluss = schlussLage();
    if (schluss && !schluss.aktiv) return { statut: "BLOCKED", lu: { schluss }, grund: schluss.grund };
    if (schluss && schluss.phase === "nachlesen") return sansFicheNachlesen(page, o, schluss);
    let armiert = null;
    if (schluss && schluss.phase === "spielen") {
      const stand = standLesen() || {};
      const f = stand.schluss_ma_fiche || null;
      if (!f || f.spieler !== schluss.ich || f.photo_sha !== sequenzSha(stand) || f.phase !== "geloescht") {
        return { statut: "BLOCKED", lu: { schluss, fiche: f ? { spieler: f.spieler, phase: f.phase } : null },
          grund: `SEQUENCE FINALE : le retrait de la fiche de ${schluss.ich} (be/master-3.mjs, master-mitarbeiter-crud armee par JOSAN_BE_SCHLUSS_FICHE_LOESCHEN=1) n est pas inscrit au fichier d etat `
            + `(phase lue : « ${(f && f.phase) || "aucune"} ») : l impasse ne serait pas celle de cette sequence, rien n a ete touche` };
      }
      armiert = f;
    }
    const lu = {};
    try { await page.goto(o.base, { waitUntil: "networkidle2" }); }
    catch (e) { return { statut: "BLOCKED", lu, grund: `la maison ne s'ouvre pas : ${msg(e)}` }; }
    if (armiert) {
      const wache = stagingWache(page);
      if (!wache.ok) return { statut: "BLOCKED", lu, grund: wache.grund };
      lu.schluss = { phase: "spielen", spieler: schluss.ich, geloescht_am: armiert.geloescht_am };
    }

    const lire = () => page.evaluate((SAETZE) => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const txt = n((document.body || {}).innerText || "");
      // Même normalisation que le geste de la mise à jour : NFD, marques
      // retirées, casse abaissée, ponctuation réduite — une pastille en
      // CAPITALES par le CSS et les diacritiques des six langues (ş, ă, ż) ne
      // doivent pas décider d'un verdict.
      const norm = (x) => String(x || "").normalize("NFD")
        .replace(/[̀-ͯ]/g, "").toLowerCase()
        .replace(/[^a-z0-9]+/g, " ").trim();
      const txtN = norm(txt);
      const treffer = SAETZE.find(([, s]) => { const k = norm(s); return k && txtN.includes(k); });
      // PREUVE DE MAISON, en plus des six langues : l'écran de l'impasse est un
      // titre, une phrase, l'adresse du compte dans un `.hint`, et UN bouton
      // `.linkbtn` (grep src/legacy/App.jsx : `if(maOhneAkte)`). Le `.hint` qui
      // porte une adresse est le morceau qu'aucune autre coquille ne rend au
      // milieu d'un écran sans tabbar ni barre latérale.
      const hint = [...document.querySelectorAll(".hint")].map((h) => n(h.innerText));
      return {
        tabbar: document.querySelectorAll("nav.tabbar button").length,
        seitenleiste: !!document.querySelector(".side-nav"),
        passwortfeld: !!document.querySelector("input[type=password]"),
        linkknoepfe: [...document.querySelectorAll("button.linkbtn")].map((b) => n(b.innerText)),
        knoepfe: document.querySelectorAll("button").length,
        email: (txt.match(/[\w.+-]+@[\w-]+\.[\w.-]+/) || [null])[0],
        hint_adresse: hint.some((h) => /[\w.+-]+@[\w-]+\.[\w.-]+/.test(h)),
        wortlaut_sprache: treffer ? treffer[0] : null,
        text: txt.slice(0, 260),
      };
    }, KEINE_AKTE_SAETZE);

    // L'écran de l'impasse n'a ni tabbar ni barre latérale ; « Profil wird
    // geladen … » non plus, on lui laisse donc le temps de se décider.
    let etat = await lire();
    const fin = Date.now() + 30000;
    while (Date.now() < fin && !etat.tabbar && !etat.linkknoepfe.length && !etat.passwortfeld) {
      await warten(800);
      etat = await lire();
    }
    lu.ecran = etat;

    // L'impasse est là : on la relit en entier, sans y toucher.
    //
    // 23.09.2026 — CE QUI SÉPARE UN VRAI DÉFAUT D'UN ÉCRAN MAL NOMMÉ NE PEUT
    // PAS ÊTRE UN MOT ALLEMAND. Le premier jet exigeait `txt.includes("Kein
    // Mitarbeiter-Datensatz")` pour s'autoriser le FAIL « l'impasse porte plus
    // d'un bouton » ; ce titre passe par `tt()` et vit en cinq autres langues
    // (grep src/i18n.auto.js : `"Kein Mitarbeiter-Datensatz":`), donc chez
    // cinq joueurs sur six le vrai défaut sortait en BLOCKED. L'écran se
    // reconnaît désormais par SES SIX TRADUCTIONS ou par SA MAISON : un seul
    // `button.linkbtn` et un `.hint` qui porte l'adresse du compte, au milieu
    // d'un écran sans tabbar, sans barre latérale et sans mot de passe (grep
    // src/legacy/App.jsx : `if(maOhneAkte)`).
    const impasse = !etat.tabbar && !etat.seitenleiste && !etat.passwortfeld
      && etat.linkknoepfe.length >= 1 && !!etat.email;
    const erkannt = !!etat.wortlaut_sprache || (etat.linkknoepfe.length === 1 && etat.hint_adresse);
    // ET LE VERT EXIGE LA MÊME RECONNAISSANCE QUE LE ROUGE. Le premier jet ne
    // demandait à nommer l'écran que pour accuser ; un écran non nommé pouvait
    // donc repartir en PASS. Les deux verdicts passent maintenant par la même
    // porte : on ne dit ni « juste » ni « faux » d'un écran qu'on n'a pas su
    // reconnaître.
    if (impasse && !erkannt) {
      return { statut: "BLOCKED", lu,
        grund: `écran non identifié : ni tabbar ni formulaire, ${etat.knoepfe} bouton(s) et une adresse de compte, mais ni la phrase de l'impasse dans l'une des six langues des joueurs `
          + "ni sa maison (un seul `button.linkbtn` + un `.hint` portant l'adresse) — on n'accuse pas l'application sur un écran qu'on n'a pas su nommer ; "
          + `lu : « ${etat.text.slice(0, 120)} »` };
    }
    if (impasse) {
      lu.gelesen = {
        erkannt_durch: etat.wortlaut_sprache
          ? `la phrase de l'impasse, en « ${etat.wortlaut_sprache} »`
          : "la maison (un seul button.linkbtn + un .hint portant l'adresse du compte)",
        konto: etat.email,
        einzige_tuer: etat.linkknoepfe[0],
        andere_knoepfe: etat.knoepfe - 1,
        nicht_geklickt: "« Abmelden » n'est jamais cliqué : il fermerait la session du profil Chrome de la campagne, qu'aucune recette ne peut rouvrir (REZEPTE §1.3)",
      };
      if (etat.knoepfe > 1) {
        return { statut: "FAIL", lu, grund: `la fiche dit « aucun autre écran n'est accessible depuis là », et l'impasse porte ${etat.knoepfe} boutons au lieu d'un seul` };
      }
      if (armiert) {
        // PREMIER TEMPS : l impasse est relue en entier, sans toucher « Abmelden ».
        // Le carnet ne garde ni l adresse ni le nom : le code du joueur, l heure,
        // la maniere dont l ecran a ete reconnu, le compte des boutons.
        standSchreiben({ schluss_ma_sans_fiche: { photo_sha: armiert.photo_sha, spieler: schluss.ich, gelesen_am: new Date().toISOString(),
          erkannt_durch: etat.wortlaut_sprache ? `phrase (${etat.wortlaut_sprache})` : "maison", knoepfe: etat.knoepfe,
          adresse_im_hint: !!etat.hint_adresse, geloescht_am: armiert.geloescht_am } });
        standSchritt({ anker: "mitarbeiter-sans-fiche", phase: "spielen", spieler: schluss.ich });
        return { statut: "BLOCKED", lu,
          grund: "SEQUENCE FINALE, PREMIER TEMPS JOUE ET RELU : la fiche du joueur retiree par l ecran du master, son compte ouvre l impasse « Kein Mitarbeiter-Datensatz » "
            + `(reconnue par ${lu.gelesen.erkannt_durch}), avec l adresse du compte et UN seul bouton, jamais clique. `
            + "Le verdict attend le second temps (JOSAN_V10_SCHLUSSSEQUENZ=nachlesen, apres la restauration de A) : un PASS depend de la relecture de son retrait" };
      }
      return { statut: "PASS", lu };
    }

    if (armiert && etat.tabbar >= 5) {
      return { statut: "FAIL", lu,
        grund: `SEQUENCE FINALE : la fiche de ${schluss.ich} a ete retiree par l ecran du master et relue ABSENTE apres rechargement (fichier d etat), `
          + `et son compte rend pourtant le tabbar du Mitarbeiter (${etat.tabbar} tuiles) au lieu de l impasse : \`maStartZiel\` (src/lib/profil-laden.js) retrouve une fiche que les Stammdaten ne portent plus` };
    }
    if (etat.tabbar >= 5) {
      return { statut: "BLOCKED", lu,
        grund: `le compte du joueur EST relié à une fiche Stammdaten : l'app rend son tabbar de Mitarbeiter (${etat.tabbar} tuiles), jamais l'écran « Kein Mitarbeiter-Datensatz ». `
          + "Cet écran demande un compte `profiles.role = \"mitarbeiter\"` dont NI `mitarbeiter_id` NI l'e-mail ne retrouvent une fiche "
          + "(grep src/lib/profil-laden.js : `export function maStartZiel`, sortie `return { ziel: \"keine_akte\", name: null }` ; côté App.jsx, `const maOhneAkte=` le calcule et `tt(\"Kein Mitarbeiter-Datensatz\")` le rend), "
          + "et il ne se rend QUE tant qu'aucune session n'est posée (`const maOhneAkte=!!account&&!session`) : une fois le routage fait, aucune navigation n'y ramène. "
          + "CETTE PRÉCONDITION N'A AUCUNE CHAÎNE D'ÉCRAN, vérifié porte par porte : la seule porte de toute l'app qui crée un compte de rôle mitarbeiter est "
          + "« einladen » des Stammdaten (grep App.jsx : `const inviteMA=`, sous isAdmin), et son `callAdmin({action:\"invite\",…})` attache TOUJOURS `mitarbeiter_id:m.id` d'une fiche existante ; "
          + "produire l'orphelin exigerait de SUPPRIMER ensuite la fiche d'un compte invité, c'est-à-dire casser le monde de la campagne sur un objet qui n'est pas à nous (règle F). "
          + "Aucun autre lot du balayage ne le sème. Reste l'écriture directe au pupitre (une ligne `profiles` de rôle mitarbeiter, `mitarbeiter_id` orphelin), hors de portée d'une recette. "
          + "AUCUN NUMÉRO DE LIGNE dans ce motif : App.jsx est réécrit d'heure en heure par une autre fenêtre, les ancres ci-dessus se greppent." };
    }
    return { statut: "BLOCKED", lu,
      grund: `ni tabbar, ni impasse, ni formulaire : l'écran lu est « ${etat.text.slice(0, 120)} » — la coquille n'a pas fini de se décider en 30 s` };
  },

  // ============================================================
  //  S22 · mitarbeiter-hors-ligne — le bandeau de la file d'attente.
  //
  //  CE QUE LA FICHE PROMET, ET CE QUI SE PROUVE ICI.
  //   · « invisible tant que rien n'est en attente » : en ligne, file vide, le
  //     composant rend `null` (grep OfflineLeiste.jsx :
  //     `if (online && !offen && !fremd.length) return null;`). Relu : aucun
  //     `.off-leiste` dans la page.
  //   · hors ligne, l'écran le DIT, et dit aussi que la lecture est du
  //     déjà-chargé (`.off-alt`, « Du siehst zuletzt geladene Daten. »).
  //   · au retour du réseau, le bandeau se retire de lui-même.
  //
  //  UNE PORTE AVANT TOUTES LES AUTRES, ET ELLE MANQUAIT (17.09, seconde
  //  passe). Le composant sort par `if (modus() !== "team") return null;`
  //  AVANT même de regarder `online` : en mode local ou en mode démo, aucun
  //  bandeau ne monte, hors ligne ou pas, et ce n'est pas un défaut. Or le
  //  verdict rouge « la fenêtre a dit offline et rien n'est apparu » ne
  //  regardait que `online`. `modus()` se mesure depuis la page sans lire une
  //  seule traduction : `istTeamModus()` est exactement `!!window.storage`
  //  (grep src/lib/storage.js : `export const istTeamModus=`). On le relève, et
  //  hors mode équipe le geste rend BLOCKED en NOMMANT cette porte, jamais un
  //  rouge au nom d'OfflineLeiste.
  //
  //  LA COUPURE EST ÉMISE, PAS SUBIE — voir la règle ② de l'en-tête. Le
  //  composant n'écoute QUE les événements `offline`/`online` de la fenêtre
  //  (grep `window.addEventListener("offline", ab)`) : on les émet, et `lu`
  //  porte que le débranchement n'était pas réel.
  //  CE QUI N'EST DONC PAS PROUVÉ ICI, et qui est écrit dans `lu` :
  //  le garage d'une écriture (`ausstandMerken`), son rejeu automatique au
  //  retour (`ausstandSenden`, 10 s), le refus définitif qui attend un OK
  //  (401/403), et la file garée au nom d'un autre compte (S86). Les trois
  //  demandent une vraie coupure et un vrai refus du serveur : le pupitre les
  //  joue à la main, ou dans un lauf qui déclare ses erreurs de console.
  //
  //  DEUX CAS QUE LA MESURE NE CONFOND PLUS AVEC UN VERDICT.
  //   · LE BANDEAU ÉTAIT DÉJÀ LÀ AVANT LE GESTE. Une écriture garée par une
  //     recette précédente du même lauf, ou la file d'un autre compte du même
  //     appareil, le monte sans qu'on ait rien demandé. Cela retire UN critère,
  //     celui de la disparition au retour du réseau — pas le verdict. On exige
  //     toujours qu'il soit là APRÈS l'événement, et qu'il porte `.off-alt`,
  //     rendu sous le seul `!online` (grep OfflineLeiste.jsx :
  //     `{!online && <span className="off-alt">`) : c'est ce qui sépare
  //     l'avant de l'après même sur une barre déjà montée.
  //   · LA SONDE EST TOMBÉE. Si l'émission de l'événement ou la relecture jette
  //     (contexte détruit, page gelée, protocolTimeout), la fenêtre n'a jamais
  //     dit « offline » : le verdict est BLOCKED avec l'erreur, jamais un rouge
  //     au nom d'OfflineLeiste.
  // ============================================================
  "mitarbeiter-hors-ligne": async (page, o) => {
    const s = await ecranMa(page, o);
    if (!s.ok) return { statut: "BLOCKED", lu: null, grund: `l'app du Mitarbeiter ne s'ouvre pas : ${s.grund}` };
    const lu = { echte_trennung: false,
      wie: "événement « offline » de la fenêtre émis dans la page — le seul déclencheur du composant (grep OfflineLeiste.jsx : `window.addEventListener(\"offline\", ab)`). "
        + "Un vrai page.setOfflineMode remplirait la console d'erreurs réseau qu'aucune déclaration du lauf BE n'attend, et rougirait la sonde entière "
        + "(grep schirm.mjs : `erreur(s) console qu'aucune declaration n'attendait`)." };

    const bandeau = () => page.evaluate(() => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      // PREUVE DE MAISON, AUCUN LIBELLÉ : `istTeamModus()` de storage.js est
      // exactement `!!window.storage`, et `modus()` en découle. Le composant
      // sort sur `if (modus() !== "team") return null;` AVANT de regarder
      // `online` : sans ce relevé, un mode local rendrait un rouge imaginaire.
      const teammodus = typeof window.storage !== "undefined" && !!window.storage;
      const l = document.querySelector(".off-leiste");
      if (!l) return { da: false, teammodus };
      const t = n(l.innerText);
      return {
        da: true,
        teammodus,
        text: t.slice(0, 260),
        punkt: !!l.querySelector(".off-punkt"),
        zuletzt_geladen: !!l.querySelector(".off-alt"),
        wartend: !!l.querySelector(".off-wartend"),
        fremd: l.querySelectorAll(".off-fremd").length,
        knopf: !!l.querySelector("button.off-btn"),
        zahlen: (t.match(/\d+/g) || []).map(Number),
      };
    });

    lu.vorher = await bandeau();
    lu.vorher_online = await page.evaluate(() => navigator.onLine !== false);

    const emettre = (art) => page.evaluate((a) => {
      window.dispatchEvent(new Event(a));
      return true;
    }, art);

    let aus = { da: false };
    let zurueckGesendet = null;
    try {
      await emettre("offline");
      const da = await warteAufWahl(page, ".off-leiste", { sekunden: 12 });
      aus = await bandeau();
      lu.offline = { ...aus, wartete_s: da.sekunden };
    } catch (e) {
      lu.offline = { fehler: msg(e) };
    } finally {
      // Le retour du réseau se dit toujours, même si la lecture a échoué : la
      // page ne reste jamais persuadée d'être dans un tunnel. 23.09.2026 — et
      // son SUCCÈS SE GARDE : ce `catch` était muet, l'échec du retour ne se
      // voyait donc nulle part, et le PASS tombait quand même.
      try { await emettre("online"); zurueckGesendet = true; }
      catch (e) { zurueckGesendet = false; lu.rueckkehr_fehler = msg(e); }
    }

    const weg = await warteAufWahl(page, ".off-leiste", { da: false, sekunden: 20 });
    // LE TÉMOIN QUI DIT « CETTE PAGE SE CROIT ENCORE DANS UN TUNNEL » : `.off-alt`
    // n'est rendu que sous le seul `!online` (grep src/components/OfflineLeiste.jsx :
    // `{!online && <span className="off-alt">`). Il vaut MÊME quand le bandeau
    // reste monté pour une file non vide, où la disparition du bandeau ne prouve
    // rien : c'est le seul morceau de l'écran qui sépare l'avant de l'après.
    const alt = await warteAufWahl(page, ".off-leiste .off-alt", { da: false, sekunden: 20 });
    lu.online_wieder = { ereignis_gesendet: zurueckGesendet, bandeau_weg: weg.ok, wartete_s: weg.sekunden,
      zuletzt_geladen_weg: alt.ok, wartete_alt_s: alt.sekunden };
    if (!weg.ok) lu.online_wieder.bleibt = await bandeau();

    lu.nicht_geprueft = [
      "le garage d'une écriture hors ligne (storage.js ausstandMerken) et son rejeu automatique au retour (ausstandSenden, 10 s)",
      "le refus DÉFINITIF (401/403) qui attend un OK explicite au bandeau (ausstandBestaetigen)",
      "la file garée au nom d'un AUTRE compte sur le même appareil (S86, .off-fremd)",
      "le refus franc d'un fichier binaire hors ligne (n°416)",
    ];

    // La sonde avant l'application : si l'événement n'a pas pu être émis, ou si
    // la relecture est tombée (contexte détruit par un rechargement, page gelée,
    // protocolTimeout), la fenêtre n'a JAMAIS dit « offline ». Accuser
    // OfflineLeiste de n'avoir pas monté son bandeau enverrait le pupitre lire
    // le mauvais fichier. Ce test passe avant TOUS les verdicts tirés de `aus`,
    // y compris ceux de la branche « bandeau déjà monté ».
    if (lu.offline && lu.offline.fehler) {
      return { statut: "BLOCKED", lu, grund: `le geste hors ligne n'a pas pu être joué — l'événement « offline » ou sa relecture a échoué, la fenêtre n'a donc jamais changé d'état et rien de l'application n'est en cause : ${lu.offline.fehler}` };
    }

    // LA PORTE D'AVANT TOUTES LES AUTRES, ajoutée le 17.09 (seconde passe).
    // OfflineLeiste sort sur `if (modus() !== "team") return null;` AVANT de
    // regarder `online` : hors mode équipe, l'absence de bandeau est la
    // première ligne de son rendu, pas un défaut. Sans ce garde-fou, une page
    // en mode local ou en mode démo aurait donné un rouge imaginaire au nom
    // d'OfflineLeiste — exactement le genre de verdict qui envoie le pupitre
    // lire le mauvais fichier. Mesuré par `!!window.storage`, aucun libellé.
    if (aus.teammodus === false && !aus.da && !lu.vorher.da) {
      return { statut: "BLOCKED", lu,
        grund: "la page n'est pas en mode équipe (`window.storage` absent, donc `istTeamModus()` faux et `modus()` vaut « lokal ») : "
          + "OfflineLeiste sort sur `if (modus() !== \"team\") return null;` AVANT de regarder l'état du réseau, "
          + "son bandeau ne peut donc pas monter, hors ligne ou non, et rien de l'application n'est en cause. "
          + "Le geste demande une page servie en mode équipe (session du joueur posée, pont de magasin installé)." };
    }

    // ========== LA REMISE EN ÉTAT, AVANT TOUT VERDICT VERT (23.09.2026) ==========
    // Ce geste a mis la page dans l'état « hors ligne ». Le retour du réseau
    // était bien émis, mais dans un `finally` au `catch` muet, et le résultat de
    // l'attente (`weg`) n'était JAMAIS opposé au verdict dans la branche du
    // bandeau déjà monté : le PASS y tombait sans que le retour ait été constaté
    // une seule fois. Or une page restée persuadée d'être dans un tunnel
    // empoisonne tous les gestes suivants du même lauf.
    if (zurueckGesendet === false || !alt.ok) {
      return { statut: "FAIL", lu,
        grund: "le geste a fait dire « offline » à la fenêtre et la page N'EN EST PAS REVENUE : "
          + `événement « online » ré-émis : ${zurueckGesendet === false ? "NON (" + (lu.rueckkehr_fehler || "échec") + ")" : "oui"}, `
          + `et le témoin de lecture différée \`.off-alt\` est toujours à l'écran après ${alt.sekunden} s (grep src/components/OfflineLeiste.jsx : \`{!online && <span className="off-alt">\`, rendu sous le seul \`!online\`). `
          + "L'écran de ce joueur croit donc encore être hors ligne pour la suite du lauf, et ses prochaines saisies partiront à la file au lieu du serveur. "
          + "AU PUPITRE : recharger l'onglet de ce joueur (F5 sur l'app) — le débranchement n'était PAS réel (voir `lu.echte_trennung` : seul l'événement a été émis, `navigator.onLine` n'a jamais été touché), "
          + "donc un simple rechargement remet l'écran en ligne et vide le bandeau. Aucune donnée du monde VT2609 n'est en cause" };
    }

    if (lu.vorher.da) {
      // Le bandeau était déjà là AVANT le geste : quelque chose attendait dans
      // la file de ce compte (ou celle d'un autre compte du même appareil).
      // SEUL le critère de DISPARITION tombe — le bandeau a une autre raison
      // d'être là que la coupure, et son maintien au retour du réseau ne prouve
      // rien. Les deux autres restent entiers : il doit toujours être là après
      // l'événement, et il doit porter `.off-alt`, qui n'est rendu que sous
      // `!online` (grep `{!online && <span className="off-alt">`) et distingue
      // donc bien l'avant de l'après même quand la barre était déjà montée.
      lu.bemerkung = "le bandeau était déjà monté avant le geste (la file portait quelque chose) : "
        + "sa disparition au retour du réseau n'est pas un critère ici ; sa présence après l'événement "
        + "et la phrase de lecture .off-alt, elles, ont été mesurées — et le RETOUR de la page en ligne "
        + "a été constaté avant ce verdict par la disparition de `.off-alt`, qui ne dépend pas de la file";
      if (!aus.da) {
        return { statut: "FAIL", lu, grund: "le bandeau de la file était monté AVANT le geste et a disparu quand la fenêtre a dit « offline » : hors ligne, la seule sortie qui reste à OfflineLeiste lui est fermée (grep `if (online && !offen && !fremd.length) return null;` — elle exige `online`)" };
      }
      if (!aus.zuletzt_geladen) {
        return { statut: "FAIL", lu, grund: "le bandeau n'a pas pris la phrase du S85 (« Du siehst zuletzt geladene Daten. », classe .off-alt) quand la fenêtre a dit « offline » : l'écran promet l'écriture et se tait sur la lecture" };
      }
      return { statut: "PASS", lu };
    }
    if (!aus.da) {
      return { statut: "FAIL", lu, grund: "la fenêtre a dit « offline », la page EST en mode équipe (`window.storage` présent) et le bandeau de la file n'est pas apparu en 12 s : "
        + "les deux seules sorties d'OfflineLeiste sont franchies (grep `if (modus() !== \"team\") return null;` puis `if (online && !offen && !fremd.length) return null;`, qui exige `online`), il doit donc se montrer même sans rien en attente" };
    }
    if (!aus.zuletzt_geladen) {
      return { statut: "FAIL", lu, grund: "le bandeau hors ligne ne porte pas la phrase du S85 (« Du siehst zuletzt geladene Daten. », classe .off-alt) : l'écran promet l'écriture et se tait sur la lecture" };
    }
    if (!weg.ok && !(lu.online_wieder.bleibt && lu.online_wieder.bleibt.zahlen.length)) {
      return { statut: "FAIL", lu, grund: "le réseau est revenu et le bandeau reste, sans annoncer la moindre écriture en attente" };
    }
    return { statut: "PASS", lu };
  },

  // ============================================================
  //  S22 · mitarbeiter-neue-version — le bandeau de mise à jour.
  //
  //  CE BANDEAU N'EXISTE PLUS, ET CE N'EST PAS UNE PANNE. Le document
  //  d'Abbildung date du 05.09.2026 ; le 06.09, sur deux mots de le propriétaire
  //  (« l'application doit pouvoir s'actualiser sans demander l'avis d'un
  //  utilisateur »), le composant NeueVersionBanner a été retiré — le dossier
  //  src/modules/pwa/components/ ne le porte plus — et la nouvelle version se
  //  prend toute seule : `self.skipWaiting()` sans condition dans
  //  l'installation (grep public/sw.js : `self.addEventListener("install"`,
  //  puis `await self.skipWaiting();`), puis `await self.clients.claim();` et,
  //  si c'est bien une MISE À JOUR et non une première installation,
  //  `client.navigate(client.url)` sur chaque fenêtre ouverte. En face, grep
  //  src/main.jsx : `navigator.serviceWorker.register("/sw.js")`,
  //  `setInterval(pruefen, 60_000)` et `visibilitychange` — au chargement,
  //  toutes les 60 s et à chaque retour au premier plan. Un banc du dépôt
  //  exige que le fichier du bandeau reste ABSENT (grep
  //  src/__tests__/vt10f/g8/vt10f-client-update-und-kein-jetzt-senden.test.js :
  //  `NeueVersionBanner.jsx"))).toBe(false)`).
  //
  //  LE GESTE DE LA FICHE EST DONC INJOUABLE — il n'y a pas de bandeau à
  //  cliquer — et le verdict par défaut est BLOCKED. MAIS LE MOTIF NE SE PAIE
  //  PAS D'UNE AFFIRMATION : 17.09.2026, ce qui a pris la place du bandeau se
  //  MESURE, et deux de ces mesures peuvent rougir pour de vrai.
  //   · UN OUVRIER « waiting » QUI RESTE. Depuis le 06.09, aucun service
  //     worker ne doit séjourner en attente : `skipWaiting()` est appelé sans
  //     condition (grep sw.js : `await self.skipWaiting();`). S'il en reste un,
  //     la nouvelle version est là, personne ne la prend, et plus AUCUN écran
  //     ne propose de la prendre — c'est exactement la promesse de la fiche
  //     (« la page recharge une fois le Service Worker réellement en place »)
  //     rompue. On le mesure DEUX fois à six secondes d'écart, parce qu'un
  //     instant d'attente entre `install` et `activate` n'est pas un défaut :
  //     seul un séjour l'est.
  //   · AUCUNE REGISTRATION. Même règle, et elle manquait (17.09, seconde
  //     passe) : ce chemin rougissait sur un INSTANTANÉ UNIQUE alors que
  //     main.jsx enregistre /sw.js DANS `window.addEventListener("load", …)`.
  //     Une lecture prise pendant cette fenêtre-là rend `registriert:false` et
  //     accuse l'application d'un défaut qui n'existe pas. Il a désormais sa
  //     SECONDE MESURE, exactement comme l'ouvrier en attente : asymétrie
  //     corrigée, un seul rouge possible, celui du séjour.
  //   · UN BANDEAU QUI REVIENDRAIT. Non pas un MOT dans la page — « Update »
  //     vit dans dix phrases qui ne proposent rien — mais un BOUTON qui offre
  //     la mise à jour. S'il en reparaissait un, l'écran et le dépôt se
  //     contrediraient (le banc ci-dessus), et c'est un rouge, pas un silence.
  //  On relève aussi, pour le pupitre, le BUILD que sert le worker actif (grep
  //  sw.js : `if (e.data === "build?" && e.source)`) : mémoire « un correctif
  //  non déployé n'existe pas ».
  //
  //  ------------------------------------------------------------------
  //  LE BANDEAU SE CHERCHE EN SIX LANGUES, PAS EN ALLEMAND (17.09, seconde
  //  passe). La détection du premier jet était `/jetzt aktualisieren|neue
  //  version verf/i` : de l'ALLEMAND SEUL, contre quinze hommes qui portent
  //  chacun sa langue (datensatz.json : de, tr, fr, en, ro, pl). Un bandeau
  //  revenu aurait été vu chez un joueur allemand et INVISIBLE chez les cinq
  //  autres — un faux vert par omission, et le contraire de la règle que ce
  //  lot se donne dans son propre en-tête. Le banc du dépôt, lui, a le droit
  //  d'être allemand : il lit la SOURCE, où le texte n'est pas encore passé par
  //  `tt()`. L'écran, non.
  //  La liste `ANGEBOT` ci-dessous porte donc les SIX traductions de chacune
  //  des trois phrases que le bandeau retiré pouvait rendre — « Jetzt
  //  aktualisieren », « Neue Version verfügbar », « Neue Version übernehmen? »
  //  — recopiées de src/i18n.auto.js, la source de `tt()`.
  //
  //  ET IL NE CONFOND PLUS LE BANDEAU AVEC L'ÉCRAN DU MORCEAU PÉRIMÉ. Le
  //  premier jet cherchait le fragment « neue version verf », qui est AUSSI le
  //  début de la phrase de FaulerBildschirm (« Neue Version verfügbar — dieser
  //  Bereich muss neu geladen werden. »). Cela ne tenait que par accident de
  //  balisage : cette phrase vit dans un `<div>` et le seul bouton de la carte
  //  dit « Neu laden ». Le jour où elle deviendrait cliquable, la recette
  //  annoncerait une contradiction écran/dépôt qui n'existe pas. La liste
  //  `FAULER_SATZ` porte donc les six traductions de CETTE phrase-là, et tout
  //  texte qui la contient est écarté AVANT la comparaison : le morceau périmé
  //  ne propose pas une mise à jour, il constate un chargement impossible.
  //
  //  CE QUI N'EST PAS UN BANDEAU DE VERSION : le registre des saisies en cours
  //  (src/modules/pwa/neue-version.js) survit, lu par FaulerBildschirm.jsx et
  //  lib/neuladung.js pour le repli des morceaux périmés (grep
  //  `neue-version.js` dans src/ : trois importateurs vivants).
  //
  //  CE QUI RESTE INJOUABLE ET LE RESTERA : provoquer une vraie mise à jour
  //  demanderait de déployer pendant le balayage, et provoquer l'écran du
  //  morceau périmé demanderait de faire échouer un chargement — une volée
  //  d'erreurs de console qu'aucune déclaration du lauf BE n'attend, donc un
  //  rouge de cadre qui masquerait les vrais (même raison que la règle ② de
  //  l'en-tête).
  // ============================================================
  "mitarbeiter-neue-version": async (page, o) => {
    const s = await ecranMa(page, o);
    const lu = { session: s.ok ? "app du Mitarbeiter montée" : s.grund };

    /** Un relevé de l'écran ET du service worker. Le worker se demande à la
     *  page, jamais au dépôt : c'est l'ouvrier RÉELLEMENT en place sur ce
     *  navigateur qui décide du verdict, pas ce que dit le code source. */
    const aufnahme = () => page.evaluate(async (ANGEBOT, FAULER) => {
      const n = (x) => String(x || "").replace(/\s+/g, " ").trim();
      const txt = n((document.body || {}).innerText || "");
      // COMPARER SANS LA CASSE, SANS LES ACCENTS, SANS LA PONCTUATION. Trois
      // pièges connus d'un coup : une pastille mise en CAPITALES par le CSS
      // (innerText rend le texte RENDU), les diacritiques des six langues
      // (ş, ü, ą, ă, è), et le tiret cadratin ou le point d'interrogation
      // qu'une traduction déplace. NFD d'abord, on retire les marques, puis on
      // abaisse la casse : c'est l'ordre qui survit au « İ » turc majuscule.
      const norm = (x) => String(x || "").normalize("NFD")
        .replace(/[̀-ͯ]/g, "").toLowerCase()
        .replace(/[^a-z0-9]+/g, " ").trim();
      const angebotN = ANGEBOT.map(norm).filter(Boolean);
      const faulerN = FAULER.map(norm).filter(Boolean);
      const txtN = norm(txt);
      // UN BANDEAU, ÇA SE CLIQUE. On ne cherche donc pas des MOTS dans la page
      // (« Update » vit dans des phrases qui ne proposent rien) mais des
      // BOUTONS qui offrent la mise à jour — la seule forme que le geste de la
      // fiche pourrait prendre — et on les cherche en SIX LANGUES, parce que
      // les quinze hommes du monde n'en parlent pas une seule.
      const knopfTexte = [...document.querySelectorAll("button, a[role=button], [role=button]")]
        .map((b) => n(b.innerText)).filter(Boolean);
      const angebot = knopfTexte.filter((t) => {
        const k = norm(t);
        // L'écran du morceau périmé porte la MÊME ouverture de phrase et ne
        // propose rien : il est écarté AVANT la comparaison, jamais après.
        if (faulerN.some((f) => k.includes(f))) return false;
        return angebotN.some((a) => k.includes(a));
      });
      // PREUVE DE MAISON, en plus des six langues : un bouton posé dans un
      // nœud dont la classe parle de version ou de mise à jour. Relevé pour le
      // pupitre, JAMAIS verdictif — une classe peut porter ce mot sans rien
      // proposer, et un rouge ne se tire pas d'une ressemblance de nom.
      const hausknoepfe = [...document.querySelectorAll(
        "[class*='version'] button, [class*='update'] button, [class*='neueversion'] button")]
        .map((b) => n(b.innerText)).filter(Boolean);
      // LA TRACE, QUE LE PREMIER JET AVAIT PERDUE. Le relevé vise mieux, mais
      // il enregistrait moins : si le bandeau revient un jour sous une autre
      // forme, le journal doit garder QUELS mots vivaient dans la page.
      const bandwoerter = [...ANGEBOT, "Neu laden", "Update"]
        .filter((w) => { const k = norm(w); return k && txtN.includes(k); });
      // L'écran du morceau périmé dit lui aussi « Neue Version … », et ce n'est
      // PAS le bandeau de la fiche. Il se relève à part, en six langues comme
      // le reste, pour ne jamais être compté comme une surprise.
      const fauler = faulerN.some((f) => txtN.includes(f));
      let sw = null;
      try {
        if (navigator.serviceWorker) {
          const reg = await navigator.serviceWorker.getRegistration();
          sw = {
            kontrolliert: !!navigator.serviceWorker.controller,
            registriert: !!reg,
            aktiv: !!(reg && reg.active),
            wartend: !!(reg && reg.waiting),
            installiert: !!(reg && reg.installing),
          };
          // Quel BUILD sert l'ouvrier en place (grep public/sw.js :
          // `if (e.data === "build?" && e.source)`). Trois secondes au plus :
          // une absence de réponse n'est pas un verdict.
          if (navigator.serviceWorker.controller) {
            // 23.09.2026 — L'ÉCOUTEUR SE RETIRE DANS LES DEUX SORTIES. Le
            // `Promise.race` d'avant n'enlevait `h` que si la réponse arrivait :
            // sur le délai de trois secondes, l'écouteur restait dans la page,
            // et ce relevé se prend DEUX fois (seconde mesure du worker). Deux
            // écouteurs abandonnés ne faussent aucun verdict, mais on ne laisse
            // pas derrière soi ce qu'on a posé.
            sw.build = await new Promise((res) => {
              let fertig = false;
              const schluss = (v) => {
                if (fertig) return;
                fertig = true;
                clearTimeout(uhr);
                navigator.serviceWorker.removeEventListener("message", h);
                res(v);
              };
              const h = (e) => { if (e.data && e.data.sw) schluss(e.data); };
              const uhr = setTimeout(() => schluss(null), 3000);
              navigator.serviceWorker.addEventListener("message", h);
              navigator.serviceWorker.controller.postMessage("build?");
            });
          }
        } else sw = { vorhanden: false };
      } catch (e) { sw = { fehler: String((e && e.message) || e).slice(0, 120) }; }
      return {
        angebotsknoepfe: angebot,
        hausknoepfe,
        bandwoerter,
        fauler_bildschirm: fauler,
        versionsknoten: document.querySelectorAll("[class*='version'], [class*='update'], [class*='neueversion']").length,
        serviceworker: sw,
        hakenImFenster: ["__josanNeueVersion", "__josanUpdate"].filter((k) => k in window),
      };
    }, ANGEBOT_SAETZE, FAULER_SAETZE);

    let etat = null;
    try { etat = await aufnahme(); } catch (e) { etat = { fehler: msg(e) }; }
    lu.gelesen = etat;

    // LA SONDE AVANT L'APPLICATION : un relevé tombé (contexte détruit, page
    // gelée, protocolTimeout) n'a rien mesuré du tout. On ne conclut pas au nom
    // d'un écran qu'on n'a pas su lire.
    if (!etat || etat.fehler) {
      return { statut: "BLOCKED", lu, grund: `l'écran et le service worker n'ont pas pu être relus — rien de l'application n'est en cause : ${(etat && etat.fehler) || "relevé vide"}` };
    }

    // ① UN BANDEAU QUI REVIENT est un fait, pas un silence : l'écran et le banc
    //    du dépôt se contrediraient, et le pupitre doit trancher.
    if (etat.angebotsknoepfe && etat.angebotsknoepfe.length) {
      return { statut: "FAIL", lu,
        grund: `un bouton proposant la mise à jour est de retour à l'écran (« ${etat.angebotsknoepfe.join(" | ")} ») alors que la décision du 06.09.2026 l'a retiré `
          + "et qu'un banc du dépôt exige son absence (grep src/__tests__/vt10f/g8/vt10f-client-update-und-kein-jetzt-senden.test.js : `NeueVersionBanner.jsx\"))).toBe(false)`) : "
          + "l'écran et le dépôt se contredisent. Le texte a été comparé dans les SIX langues des joueurs, sans casse ni accents, et l'écran du morceau périmé en a été écarté d'abord" };
    }

    // ② LE PORTEUR DE LA PROMESSE N'EST-IL SEULEMENT PAS LÀ ? Cette question
    //    passe avant toutes les autres : sans `navigator.serviceWorker`, il n'y
    //    a rien à mesurer, et rien de l'application n'est en cause.
    const sw1 = etat.serviceworker || {};
    if (sw1.vorhanden === false) {
      return { statut: "BLOCKED", lu,
        grund: "ce navigateur n'expose pas `navigator.serviceWorker` (contexte non sécurisé ou service workers désactivés dans le profil Chrome de la campagne) : "
          + "ni le bandeau de la fiche ni son remplaçant ne peuvent être mesurés ici, et rien de l'application n'est en cause" };
    }

    // ②bis UNE SONDE TOMBÉE N'EST PAS UN DÉFAUT — et celle-ci tombait en rouge.
    //      Le relevé du worker a son propre try/catch, qui rend `{ fehler }`
    //      (ancre : `sw = { fehler: String((e && e.message) || e).slice(0, 120) }`).
    //      Ce champ n'était distingué NULLE PART dans les verdicts : `registriert`
    //      y est `undefined`, donc faux, la seconde mesure rendait le même
    //      `{ fehler }`, et la fonction concluait « aucun service worker n'est
    //      enregistré sur cette page, à SIX SECONDES D'INTERVALLE » — une
    //      accusation portée alors que RIEN n'avait été mesuré. Le champ était
    //      pourtant connu du fichier, qui l'écarte plus bas (`swEnd`), mais pas
    //      du verdict. Il passe désormais avant les deux FAIL.
    if (sw1.fehler) {
      return { statut: "BLOCKED", lu,
        grund: `le relevé du service worker a jeté dans la page (« ${sw1.fehler} ») : ni son enregistrement ni un éventuel ouvrier en attente n'ont été mesurés, `
          + "et un relevé qu'on n'a pas su prendre ne condamne personne. Rien de l'application n'est en cause, et rien n'a été touché" };
    }

    // ③ DEUX MESURES, POUR LES DEUX CHEMINS, ET POUR LA MÊME RAISON.
    //
    //    L'ouvrier « waiting » l'avait déjà : un instant d'attente entre
    //    `install` et `activate` n'est pas un défaut, seul le SÉJOUR l'est.
    //    L'absence de registration ne l'avait pas, et c'était une asymétrie
    //    coupable (relevée à la contre-lecture du 17.09) : main.jsx enregistre
    //    /sw.js DANS `window.addEventListener("load", …)`, donc une lecture
    //    prise pendant cette fenêtre-là rend `registriert:false` et accuse
    //    l'application d'un défaut qui n'existe pas. Les deux chemins ont
    //    désormais la même seconde mesure, six secondes plus tard.
    //
    //    Et si la SECONDE mesure tombe, on ne tranche pas : un relevé qu'on n'a
    //    pas su prendre ne condamne personne (BLOCKED, jamais FAIL).
    let sw2 = null;
    if (sw1.wartend || !sw1.registriert) {
      await warten(6000);
      let deux = null;
      try { deux = await aufnahme(); } catch (e) { deux = { fehler: msg(e) }; }
      lu.zweite_messung = deux;
      if (!deux || deux.fehler) {
        return { statut: "BLOCKED", lu,
          grund: `la seconde mesure du service worker n'a pas pu être prise (${(deux && deux.fehler) || "relevé vide"}) : le premier relevé disait `
            + `« en attente: ${!!sw1.wartend}, enregistré: ${!!sw1.registriert} », et aucun des deux ne se juge sur un instantané unique — `
            + "main.jsx enregistre /sw.js dans `window.addEventListener(\"load\", …)`, une lecture prise pendant cette fenêtre-là ne prouve rien" };
      }
      sw2 = deux.serviceworker || {};
      // Même règle pour la seconde : le relevé de l'écran peut réussir pendant
      // que celui du worker jette (`sw = { fehler: … }` dans son propre catch).
      if (sw2.fehler) {
        return { statut: "BLOCKED", lu,
          grund: `la seconde lecture du service worker a jeté dans la page (« ${sw2.fehler} ») ; le premier relevé disait `
            + `« en attente: ${!!sw1.wartend}, enregistré: ${!!sw1.registriert} », et aucun des deux ne se juge sur un instantané unique — `
            + "main.jsx enregistre /sw.js dans `window.addEventListener(\"load\", …)`, une lecture prise pendant cette fenêtre-là ne prouve rien. Rien de l'application n'est en cause" };
      }
    }

    if (sw1.wartend && sw2 && sw2.wartend) {
      return { statut: "FAIL", lu,
        grund: "un service worker reste en attente (`waiting`) six secondes après un premier relevé, et AUCUN écran ne propose de le prendre : "
          + "depuis la décision du 06.09.2026, `self.skipWaiting()` est appelé sans condition à l'installation (grep public/sw.js : `await self.skipWaiting();`) "
          + "et la fenêtre est renavigée à l'activation (grep `client.navigate(client.url)`) ; "
          + "la nouvelle version est donc là, personne ne la prend, et la promesse de la fiche (« la page recharge une fois le Service Worker réellement en place ») est rompue" };
    }
    if (!sw1.registriert && sw2 && !sw2.registriert) {
      return { statut: "FAIL", lu,
        grund: "aucun service worker n'est enregistré sur cette page, à SIX SECONDES D'INTERVALLE : depuis le 06.09.2026 c'est LUI qui porte toute la mise à jour à la place du bandeau retiré "
          + "(grep src/main.jsx : `navigator.serviceWorker.register(\"/sw.js\")` sous `import.meta.env.PROD`, puis `setInterval(pruefen, 60_000)` et `visibilitychange` — "
          + "au chargement, toutes les 60 s et au retour au premier plan) ; sans lui, la nouvelle version n'est ni proposée ni prise. "
          + "Les deux mesures écartent la fenêtre d'enregistrement elle-même, qui vit dans `window.addEventListener(\"load\", …)`" };
    }
    // La seconde mesure a lavé le premier relevé : le fait mesuré est celui de
    // la seconde, et le journal garde les deux.
    if (sw2 && sw2.registriert) lu.zweite_messung_hat_geklaert = true;

    // ④ 24.09.2026 — LA FICHE DECRIT DESORMAIS LE COMPORTEMENT REEL, ET CETTE
    //    BRANCHE LE PROUVE. La fiche du document a ete reecrite (docs/AUTOPILOT/
    //    V10/ABBILDUNG-JOSAN-COCKPIT-2026-09-05.html, ancre mitarbeiter-neue-version :
    //    « la mise à jour sans geste ») : plus de bandeau, le service worker prend
    //    la version servie de lui-meme. Ce qui se MESURE ici, a l ecran de ce
    //    navigateur, et qui fait le PASS :
    //     (a) le service worker actif CONTROLE la page ;
    //     (b) aucun ouvrier n attend (`waiting`), deux mesures au besoin (③) ;
    //     (c) TROIS empreintes egales : le build que la page EXECUTE (son
    //         `script[src*="/assets/index-"]`), le build que le worker actif
    //         annonce (`postMessage("build?")`, grep public/sw.js, etampe par
    //         scripts/sw-version.mjs) et le build que le staging SERT a cet
    //         instant (`fetch("/index.html", { cache: "no-store" })`) ;
    //     (d) une verification de mise a jour DEMANDEE (`reg.update()`, le geste
    //         meme de src/main.jsx) ne fait naitre, six secondes plus tard, ni
    //         ouvrier en attente ni bouton qui propose la mise a jour.
    //    Quand (c) diverge (un deploiement vient d avoir lieu), on n accuse pas :
    //    on ATTEND, 240 s au plus et sans un clic, que la page converge d elle-
    //    meme — c est la mise a jour silencieuse, observee en vrai. Si la page
    //    et son worker sont d accord entre eux et que seul le bord du staging
    //    dit autre chose apres 240 s, on ne tranche pas (BLOCKED) : un cache du
    //    bord et un deploiement a moitie servi rendent la meme lecture
    //    (be-treiben.mjs, `gedientesBuild`, l a mesure le 17.09).
    const swEnd = (sw2 && !sw2.fehler) ? sw2 : sw1;
    const buildsLesen = () => page.evaluate(async () => {
      const hash = (t) => ((/\/assets\/index-([A-Za-z0-9_-]+)\.js/.exec(String(t || "")) || [])[1] || null);
      const seite = [...document.querySelectorAll("script[src]")].map((x) => hash(x.getAttribute("src"))).find(Boolean) || null;
      let gedient = null;
      try { const r = await fetch("/index.html", { cache: "no-store" }); gedient = r.ok ? hash(await r.text()) : null; } catch { gedient = null; }
      const out = { seite, gedient, sw: null, kontrolliert: false, aktiv: false, wartend: false };
      try {
        const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
        out.kontrolliert = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
        out.aktiv = !!(reg && reg.active);
        out.wartend = !!(reg && reg.waiting);
        if (out.kontrolliert) {
          out.sw = await new Promise((res) => {
            let fertig = false;
            const schluss = (v) => { if (fertig) return; fertig = true; clearTimeout(uhr); navigator.serviceWorker.removeEventListener("message", h); res(v); };
            const h = (e) => { if (e.data && e.data.sw) schluss(String(e.data.sw)); };
            const uhr = setTimeout(() => schluss(null), 3000);
            navigator.serviceWorker.addEventListener("message", h);
            navigator.serviceWorker.controller.postMessage("build?");
          });
        }
      } catch (e) { out.fehler = String((e && e.message) || e).slice(0, 120); }
      return out;
    });
    const updateAnstossen = () => page.evaluate(async () => {
      try {
        const reg = navigator.serviceWorker ? await navigator.serviceWorker.getRegistration() : null;
        if (!reg) return { ok: false, grund: "aucune registration" };
        await reg.update();
        return { ok: true };
      } catch (e) { return { ok: false, grund: String((e && e.message) || e).slice(0, 120) }; }
    });
    const einig = (b) => !!(b && !b.fehler && b.seite && b.sw && b.seite === b.sw && b.kontrolliert && !b.wartend);
    const gedientEinig = (b) => einig(b) && b.gedient === b.seite;

    const beobachtet = [];
    const t0 = Date.now();
    let b = null, angestossen = null, gewartet = false;
    for (;;) {
      try { b = await buildsLesen(); } catch (e) { b = { fehler: msg(e) }; }   // la page peut naviguer d elle-meme
      beobachtet.push({ s: Math.round((Date.now() - t0) / 1000), seite: b && b.seite, sw: b && b.sw, gedient: b && b.gedient,
        kontrolliert: !!(b && b.kontrolliert), wartend: !!(b && b.wartend), fehler: b && b.fehler });
      if (gedientEinig(b)) break;
      if (Date.now() - t0 > 240000) break;
      gewartet = true;
      // La page tourne sur autre chose que ce qui est servi : on fait ce que
      // main.jsx fait toutes les 60 s, une fois, puis on laisse faire.
      if (!angestossen) { try { angestossen = await updateAnstossen(); } catch (e) { angestossen = { ok: false, grund: msg(e) }; } }
      await warten(5000);
    }
    lu.versionen = { erste: beobachtet[0], letzte: beobachtet[beobachtet.length - 1], messungen: beobachtet.length,
      beobachtet: beobachtet.slice(-6), sekunden: Math.round((Date.now() - t0) / 1000) };
    if (!gedientEinig(b)) {
      if (einig(b)) {
        return { statut: "BLOCKED", lu,
          grund: `la page et son service worker tournent sur le MEME build (${b.seite}), actif, sans ouvrier en attente, sans bandeau ; mais le staging sert « ${b.gedient || "illisible"} » `
            + `apres ${lu.versionen.sekunden} s d attente sans geste. Un cache du bord et un deploiement a moitie servi rendent la meme lecture : on ne tranche pas` };
      }
      return { statut: "FAIL", lu,
        grund: `la version servie n est pas prise sans geste en ${lu.versionen.sekunden} s : page « ${b && b.seite} », worker actif « ${b && b.sw} », `
          + `servi « ${b && b.gedient} », controle: ${!!(b && b.kontrolliert)}, en attente: ${!!(b && b.wartend)}${b && b.fehler ? `, releve: ${b.fehler}` : ""}. `
          + "La fiche promet l inverse (grep public/sw.js : `await self.skipWaiting();`, `await self.clients.claim();`, `client.navigate(client.url)` ; grep src/main.jsx : `setInterval(pruefen, 60_000)`)" };
    }

    // (d) UNE VERIFICATION DEMANDEE NE FAIT NAITRE NI ATTENTE NI BANDEAU.
    const anstoss = await updateAnstossen().catch((e) => ({ ok: false, grund: msg(e) }));
    await warten(6000);
    let danach = null, bild = null;
    try { danach = await buildsLesen(); } catch (e) { danach = { fehler: msg(e) }; }
    try { bild = await aufnahme(); } catch (e) { bild = { fehler: msg(e) }; }
    lu.nach_update = { anstoss, builds: danach, angebotsknoepfe: bild && bild.angebotsknoepfe, fauler_bildschirm: bild && bild.fauler_bildschirm };
    if (bild && bild.angebotsknoepfe && bild.angebotsknoepfe.length) {
      return { statut: "FAIL", lu,
        grund: `apres une verification de mise a jour demandee (reg.update()), un bouton propose la mise a jour (« ${bild.angebotsknoepfe.join(" | ")} ») : la fiche dit « sans geste », et le banc du depot exige l absence du bandeau` };
    }
    if (!danach || danach.fehler || danach.wartend || !danach.kontrolliert) {
      return { statut: "FAIL", lu,
        grund: `six secondes apres reg.update(), l etat du service worker n est plus celui d une mise a jour prise sans geste (controle: ${!!(danach && danach.kontrolliert)}, en attente: ${!!(danach && danach.wartend)}${danach && danach.fehler ? `, releve: ${danach.fehler}` : ""})` };
    }
    lu.bewiesen = {
      build: b.seite,
      seite_gleich_worker_gleich_gedient: true,
      worker: { aktiv: !!b.aktiv, kontrolliert: true, wartend: false, cache: swEnd.build && swEnd.build.cache },
      stille_aktualisierung_beobachtet: gewartet
        ? `la page tournait sur « ${beobachtet[0].seite} » et le staging servait « ${beobachtet[0].gedient} » : elle a converge d elle-meme en ${lu.versionen.sekunden} s, sans un clic`
        : "rien a mettre a jour pendant la mesure : la page executait deja le build servi",
      bandeau: "aucun bouton de mise a jour, dans les six langues des joueurs, avant comme apres reg.update()",
    };
    return { statut: "PASS", lu };
  },
};
