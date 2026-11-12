// ============================================================
//  PROUVER À L'ÉCRAN QUE LA PORTE D'UN P5 OUVRE VRAIMENT (porte 3).
//
//  L'ouverture vient maintenant du registre que l'app tient elle-même
//  (src/diagnose/schirme-nach-abbildung.json, via p5-ouverture.mjs) : la vue
//  hôte, les ancres de la porte, le chemin en clair, et — ce qui change tout
//  pour la preuve — LES ANCRES DU PANNEAU LUI-MÊME (`anker` du registre).
//
//  LE CRITÈRE DE PREUVE, et pourquoi celui-là. Mes deux premiers critères ont
//  menti. « Le DOM a grandi » : deux ancres différentes de la coque donnaient
//  le même delta, je mesurais la même chose deux fois. « Une ancre contenant un
//  mot de l'id apparaît » : un mot ne désigne personne, et `telefon-hochformat-
//  474` n'a aucune ancre qui porte son nom alors que c'est un vrai écran — ses
//  ancres s'appellent `dispo.*`. Le critère qui tient est NOMMÉ par le registre :
//  une des ancres PROPRES du panneau apparaît, et elle n'était pas là avant.
//
//  UNE PORTE EST UNE CHAÎNE, pas un clic. Le registre donne plusieurs ancres
//  par porte (`df-volet`, `df-volet-board`, `df-volet-zeit`) : ce sont les pas
//  successifs. On les joue dans l'ordre, chacun s'il est là, et on regarde à la
//  fin. Un P5 à plusieurs portes essaie la deuxième si la première échoue.
//
//  LA CAUSE D'UN ÉCHEC SE DISTINGUE. Un volet qui ne s'ouvre pas parce que la
//  semaine est VIDE n'est pas un volet cassé : le relevé dit combien de lignes
//  l'hôte a rendues, et un hôte vide est nommé comme tel. (Relevé de M7 :
//  `plan:index: []` dans le monde du 26.11 — aucune semaine. Si c'est encore
//  vrai, les panneaux du Wochenplan ne peuvent pas être rendus, et c'est la
//  cause, pas l'ancre.)
//
//  LECTURE SEULE : la garde abandonne toute écriture vers la base. Un clic peut
//  malgré tout agir dans la page, donc on revient à l'hôte après chaque essai.
//
//   node scripts/v10/lauf4/harmonie/p5-verifier-ouverture.mjs \
//        --base http://lauf4.staging.localhost:4609 --profil einsatzleiter \
//        [--tag 2026-11-26] [--uhr 2026-11-26] [--seulement id1,id2] [--ecrire]
//        [--navigateur <chemin>] [--etats <dossier>] [--reference <arbre>]
//        [--attendu-entree index-XXXX.js] [--serveur "<comment lance>"]
//
//  HORS DE CE POSTE, trois choses ne se devinent pas et le refus les nomme :
//    --navigateur   le canal « chrome » cherche le Chrome du POSTE ; dans un
//                   conteneur il n'y est pas. On essaie, dans l'ordre :
//                   --navigateur, puis le canal, puis le Chromium GROUPE de
//                   Playwright — et JAMAIS un telechargement.
//    --etats        le dossier des `storageState`, LOCAL a la machine qui
//                   mesure. Ils portent des jetons d'authentification et ne
//                   voyagent pas : sans eux, le refus nomme la route du mode
//                   harnais au lieu de jeter.
//    --reference    l'arbre auquel comparer les litteraux. Pas de defaut :
//                   « git worktree add <dossier> 4fb68befc » en materialise un
//                   depuis l'histoire du depot, sans qu'on en prete aucun.
// ============================================================
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
// Le JOUR vient d une seule implementation : .slice(0,10) sur toISOString()
// normalise au jour UTC et non au jour VECU — faux a 0 h et 1 h locales.
import { horodatage } from "./paquet-servi.mjs";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const E = pathToFileURL(join(W, "scripts/v10/lauf4/ecran")).href;
const seite = await import(E + "/seite.mjs");
const { uhrQuelle, versatzFuer } = await import(E + "/uhr.mjs");

const arg = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
const BASE = arg("--base", "http://lauf4.staging.localhost:4609");
const PROFIL = arg("--profil", "einsatzleiter");
const TAG = arg("--tag", "2026-11-26");
// LA SEMAINE ET L'HEURE SONT DEUX CHOSES. La porte 3 demande si l'ancre ouvre
// le panneau, pas si la campagne est au bon jour : pour qu'un volet du
// Wochenplan ait quelque chose à ouvrir, il faut une semaine QUI PORTE des
// chantiers, et le monde du 26.11 n'en a aucune (plan:index vide, relevé M7 ;
// KW42, le 12.10, en porte). On va donc chercher la semaine là où elle est, et
// l'heure reste réglable à part pour que rien ne soit confondu.
const UHR = arg("--uhr", TAG);
const SEULEMENT = (arg("--seulement", "") || "").split(",").filter(Boolean);
// Comment le serveur a été lancé : la note DOIT le porter. Jamais
// `preview_start` par NOM, qui lit le launch.json du checkout principal.
const SERVEUR = arg("--serveur", "kopie.mjs servieren sur la copie figee du J0 (lauf4-dist-B5qs7fIN), empreintes relues avant de servir ; aucun preview_start, aucun Vite");
const QUAND_MEME = arg("--quand-meme", null);
// L ENTREE ATTENDUE prouve l IDENTITE du paquet servi, la ou les marqueurs ne
// disent que la lignee : deux branches nees du meme socle portent les memes
// litteraux. Une fenetre qui sert son PROPRE build frais la nomme (le nom du
// morceau d entree porte l empreinte de son contenu) et le serveur ne peut plus
// lui glisser un autre paquet.
const ATTENDU_ENTREE = arg("--attendu-entree", null);
const MALGRE_LE_MONTAGE = arg("--malgre-le-montage", null);
// L'ARBRE DE RÉFÉRENCE N'A PAS DE DÉFAUT RAISONNABLE HORS DE CE POSTE.
//
// Mon défaut était `C:/Users/wilfr/josan-app`, le checkout principal de le propriétaire.
// Ailleurs, la garde répondait « l'arbre de référence n'a pas de src/ », et une
// fenêtre pouvait croire que son SOL était mauvais alors que c'était l'option
// qui l'était. Un refus doit nommer sa VRAIE cause. Donc : pas de défaut muet,
// et le refus dit où trouver un arbre de référence sans qu'on lui en prête un.
const REFERENCE = arg("--reference", null);
// LA TROUVAILLE DE LA FENÊTRE DES LECTURES, à garder : une fenêtre cloud n'a pas
// besoin qu'on lui PRÊTE un arbre, l'histoire du dépôt en contient un. Elle a
// matérialisé `4fb68befc` — le checkout principal du piège lui-même — par
// `git worktree add`, et il porte 9 littéraux `josan:` contre 14 à la tête, donc
// cinq marqueurs discriminants. C'est le bon arbre : c'est celui dont on veut
// prouver qu'on ne le mesure PAS.
const COMMENT_AVOIR_UNE_REFERENCE = "git worktree add <dossier> 4fb68befc — l histoire du depot contient l arbre du piege, et c est le bon : c est celui dont on veut prouver qu on ne le mesure pas. Aucun pret d arbre n est necessaire.";
const NAVIGATEUR = arg("--navigateur", null);
const ECRIRE = process.argv.includes("--ecrire");
const FICHIER = join(W, "docs/AUTOPILOT/VT2609/LAUF-4/P5-A-OUVRIR.json");
const ETATS = arg("--etats", "C:/Users/wilfr/JosanV10/lauf4-state");
/**
 * L'ÉTAT DE SESSION SE NOMME DE DEUX FAÇONS, et les écrans [mitarbeiter] en
 * dépendent. Les quinze rôles du bureau sont `p-rolle-<x>.json`, les quinze
 * salariés de la campagne `p-vt2609-m01.json` … `m15`. Trois P5 —
 * `ln-unterwegs`, `ma-dokument`, `ma-abweichung` — vivent dans le portail du
 * Mitarbeiter et ne se prouvent JAMAIS sous un rôle du bureau : leur hôte
 * n'est pas au menu de la coque. Une VRAIE session de salarié vaut mieux que le
 * commutateur `?dev=ma&mid=<id>` : le portail est alors celui d'un salarié qui
 * existe, avec ses données, et non une vue forcée.
 *
 * MAIS CES ÉTATS NE VOYAGENT PAS, et c'est une limite, pas un oubli. Un
 * `storageState` porte des JETONS D'AUTHENTIFICATION : ce sont les identifiants
 * de le propriétaire, pas une ressource de test. Une fenêtre à qui on en prêterait un
 * agirait sous son identité, sur une base réelle, hors de sa propre
 * autorisation. Le dossier du cloud a refusé qu'on lui en prête, et ce refus
 * était juste. Ce script NE PRÉVOIT DONC AUCUN TRANSPORT d'état : `--etats`
 * nomme un dossier LOCAL à la machine qui mesure, et rien d'autre.
 *
 * Quand il n'y en a pas, le refus est EXPLICITE et nomme la route de
 * remplacement, au lieu de jeter une trace de pile : le mode harnais
 * (`?dev=dispo` puis la tuile du profil pour les deux profils de bureau,
 * `?dev=ma&mid=<id>` pour le salarié). L'écart entre les deux routes doit être
 * PESÉ et ÉCRIT — une vraie session et un commutateur ne montrent pas la même
 * chose — et c'est une décision de la coordination, pas une pièce qu'on comble
 * avec un secret qui voyage.
 */
const etatDatei = (p) => {
  if (!existsSync(ETATS)) {
    return { fehlt: `le dossier d etats « ${ETATS} » n existe pas sur cette machine. CE N EST PAS un defaut de ton sol : les etats de session sont LOCAUX et ne voyagent pas (ils portent des jetons d authentification). Route de remplacement, a peser et a ecrire : le mode harnais — ?dev=dispo puis la tuile du profil pour un profil de bureau, ?dev=ma&mid=<id> pour un salarie. Ou passe --etats <dossier> si tu en as un ici.` };
  }
  for (const c of [`p-rolle-${p}.json`, `${p}.json`, p]) {
    const f = join(ETATS, c);
    if (existsSync(f)) return { datei: f };
  }
  return { fehlt: `aucun etat de session pour « ${p} » dans ${ETATS} : ni p-rolle-${p}.json ni ${p}.json. Les quinze roles du bureau sont p-rolle-<role>.json, les quinze salaries p-vt2609-m01 … m15.` };
};
// Les trois P5 de la coque portent sicht « * » : ils sont sur CHAQUE écran, donc
// n'importe quel hôte fait l'affaire. On en nomme un, et on le dit.
const HOTE_POUR_ETOILE = "plan";
const ROUTE = arg("--route", "etat");
const MID = arg("--mid", null);

// ============================================================
//  LA ROUTE DU HARNAIS, implémentée et non plus seulement nommée.
//
//  Mon refus nommait le harnais sans le faire, et c'est sa propre phrase qui
//  renvoyait une fenêtre vers un autre instrument. Il est fait ici.
//
//  CE QUE LE HARNAIS EST, lu chez son producteur (`src/lib/dev-harnisch.js`,
//  `harnischKonto`) et non supposé :
//    · `?dev=dispo` fabrique un compte SANS session, `drole: "master"` et
//      `droles: HARNISCH_PROFILE` (le Master puis `DROLE_ORDER`). Depuis la
//      clause 301, le compte PORTE les quinze, donc une tuile choisie TIENT —
//      avant, quatorze portes sur quinze rebondissaient sur Administrator, et
//      une passe aurait mesuré le menu du Master en croyant mesurer un autre.
//    · `?dev=ma&mid=<id>` fabrique un compte Mitarbeiter.
//    · `if (!istEntwicklung) return null` : LE HARNAIS N'EXISTE QU'EN
//      DÉVELOPPEMENT. Sur la copie figée du J0 — un build de production — il
//      n'y a AUCUNE porte, et c'est voulu : le défaut n°155 était justement
//      « un paramètre d'URL accorde un rôle », mesuré en production le 15.08.
//      Les deux routes ne sont donc PAS interchangeables : états sur la copie
//      figée, harnais sur un Vite de développement.
//
//  ET CE QU'IL CHANGE, qui doit voyager avec chaque ligne : le compte porte
//  `__devDemo: true`, donc l'app passe en MODE DÉMO, et ses données viennent de
//  `demoData.js` — « rien n'est lu/écrit vers Supabase » (App.jsx:1087). Une
//  mesure au harnais ne mesure donc PAS le même monde. Pour la porte 3, qui
//  demande si une ancre ouvre un panneau, la structure est la même et la mesure
//  vaut ; mais tout ce qui dépend des DONNÉES est jugé contre la démo, et une
//  mesure faite dans la démo peut inventer un défaut. C'est pour cela que
//  chaque ligne porte sa route.
//
//  AUCUN JETON, AUCUN ÉTAT TRANSPORTÉ : le harnais n'en demande aucun, et
//  `--etats` reste un dossier LOCAL à la machine qui mesure.
// ============================================================
const { DROLE_LABEL } = await import(pathToFileURL(join(W, "src/lib/roles.js")).href);

/** L'arrivée par le harnais, avec le profil CHOISI et vérifié. */
async function ankommenParHarnais(page, profil) {
  if (profil === "ma" || /^p-vt2609/.test(profil) || MID) {
    const mid = MID || "";
    if (!mid) return { ok: false, grund: "la route du harnais pour un salarie demande --mid <id> : ?dev=ma&mid= sans id fabrique un compte sans fiche, et l app sort sur « Kein Mitarbeiter-Datensatz »" };
    const r = await seite.ankommen(page, BASE, `/?dev=ma&mid=${encodeURIComponent(mid)}`, { timeoutMs: 90000 });
    return r.ok ? { ok: true, route: `harnais ?dev=ma&mid=${mid} (mode demo : donnees de demoData.js, pas du staging)` } : r;
  }
  // Un profil de bureau : on arrive sur le choix, puis on NOMME la tuile.
  const libelle = DROLE_LABEL[profil];
  if (!libelle) return { ok: false, grund: `« ${profil} » n est pas un profil de la maison (DROLE_LABEL ne le connait pas)` };
  await page.goto(`${BASE.replace(/\/+$/, "")}/?dev=dispo`, { waitUntil: "domcontentloaded", timeout: 90000 });
  const tuiles = page.locator("button.pw-tile");
  await tuiles.first().waitFor({ timeout: 30000 }).catch(() => {});
  const n = await tuiles.count().catch(() => 0);
  if (!n) return { ok: false, grund: "« Profil wählen » ne s est pas pose sous ?dev=dispo : soit le serveur n est pas un Vite de DEVELOPPEMENT (le harnais n existe qu en dev), soit l app a change de porte" };
  // La tuile se vise par son LIBELLÉ, lu chez son producteur (roles.js) et non
  // recopié ici : une seconde liste divergerait au quinzième profil.
  const tuile = page.locator("button.pw-tile", { hasText: libelle }).first();
  if (!(await tuile.count().catch(() => 0))) return { ok: false, grund: `aucune tuile « ${libelle} » parmi les ${n} offertes` };
  await tuile.click({ timeout: 10000 }).catch(() => {});
  const pose = await seite.ankommen(page, BASE, "/", { timeoutMs: 60000 });
  if (!pose.ok) return pose;
  // ON VÉRIFIE QUE LE PROFIL A TENU. La clause 301 raconte exactement ce qui
  // arrive sinon : la tuile cliquée, et l app reste sur Administrator.
  const vu = await page.evaluate(() => {
    const e = document.querySelector("[data-drole]") || document.querySelector("[data-profil]");
    return e ? (e.getAttribute("data-drole") || e.getAttribute("data-profil")) : null;
  }).catch(() => null);
  return { ok: true, route: `harnais ?dev=dispo + tuile « ${libelle} »${vu ? ` (profil vu a l ecran : ${vu})` : " (l ecran n expose pas son profil : la tenue du profil n est pas verifiee ici, elle se lit au menu)"} (mode demo : donnees de demoData.js, pas du staging)` };
}

const d = JSON.parse(readFileSync(FICHIER, "utf8"));
let aVerifier = (d.schirme || []).filter((s) => s.ouverture && s.ouverture.hote);
if (SEULEMENT.length) aVerifier = aVerifier.filter((s) => SEULEMENT.includes(s.id));
console.log(`### PROUVER L OUVERTURE · ${aVerifier.length} P5 · profil ${PROFIL} · semaine du ${TAG} · horloge au ${UHR} · ${BASE}\n`);

// ------------------------------------------------------------
//  AVANT TOUTE MESURE : DATER LE PAQUET QUE CE SERVEUR SERT.
//
//  Le vérificateur d'avant-fonte classe NON VÉRIFIABLE toute preuve dont la
//  note ne porte pas comment le serveur a été lancé ET le marqueur relevé
//  AVANT la mesure, avec son compte. Ce n'est pas une formalité : le piège du
//  13.10 a servi l'app de l'arbre principal (4fb68befc, 2 082 commits de
//  retard) à une fenêtre qui croyait mesurer la sienne. Une mesure sur un
//  paquet non daté ne prouve rien, donc on refuse de la faire.
//
//  `--serveur` dit comment le serveur a été lancé, et la note le porte. Aucun
//  `preview_start` par NOM : il lit le launch.json du checkout principal.
// ------------------------------------------------------------
const { datierLeServi } = await import("./paquet-servi.mjs");
const paquet = await datierLeServi(BASE, { reference: REFERENCE, attenduEntree: ATTENDU_ENTREE });
console.log(`-- le paquet servi, relevé AVANT de mesurer --`);
if (paquet.grund) { console.error("  ✗ " + paquet.grund); process.exit(1); }
console.log(`   entree ${paquet.entree} · ${paquet.fichiers.length} fichiers lus, ${Math.round(paquet.octets / 1024)} Ko`);
console.log(`   marqueurs vus ${paquet.vus.length}/${paquet.marqueurs.length}${paquet.vus.length ? " : " + paquet.vus.join(", ") : ""}`);
console.log(`   ${paquet.verdict}`);
console.log(`   serveur : ${SERVEUR}\n`);
if (!paquet.ok && !QUAND_MEME) {
  console.error("REFUS : le paquet servi ne porte aucun marqueur de cet arbre. Une preuve faite ici serait classee NON VERIFIABLE.");
  console.error("Lance le serveur sur TON arbre (kopie.mjs servieren --kopie <copie figee>, ou Vite par URL dans ton arbre — jamais preview_start par NOM),");
  console.error("ou passe --quand-meme \"<motif>\" si tu mesures sciemment un autre paquet, et le motif voyagera avec la preuve.");
  process.exit(1);
}

/** Les ancres propres du panneau presentes dans la page, en un aller-retour. */
const siennes = (page, liste) => page.evaluate((l) => {
  const toutes = new Set([...document.querySelectorAll("[data-anker]")].map((e) => e.getAttribute("data-anker")));
  return l.filter((a) => toutes.has(a));
}, liste);

/**
 * LES NOMS QUI DISENT UN ACTE. Une porte s'ouvre, elle n'exécute pas. Un nom de
 * cette famille est refusé au clic, et le refus porte son motif.
 */
const EXECUTION = /(^|[.\-])(ja|nein|ausfuehren|senden|speichern|anlegen|loeschen|bestaetigen|abrechnen|melden|freigeben|buchen|absenden|starten|uebertragen|zuordnen|erfassen|abschliessen)($|[.\-])/i;

/**
 * UN VOILE MODAL MANGE LES CLICS. `.modal-bg` couvre la page et intercepte
 * tout : le menu devient inatteignable tant qu'il est ouvert. Une ancre lue
 * « absente » sous un voile n'est pas absente, elle est couverte — et c'est ce
 * qui a tué la première passe de la fenêtre des lectures.
 */
const voileOuvert = (page) => page.evaluate(() => {
  const v = [...document.querySelectorAll(".modal-bg, .phc-voile")].filter((e) => e.getClientRects().length > 0);
  if (!v.length) return { ouvert: false, quoi: null };
  const e = v[0];
  return { ouvert: true, quoi: `${e.className || e.tagName} · ${v.length} voile(s)`, aUnX: !!e.querySelector(".m-x") || !!document.querySelector(".modal .m-x") };
});

/**
 * Le refermer par SON « × » — `setAnsicht(null)` côté app, un pur fermer qui
 * n'écrit rien (DatencenterView.jsx:740) — et jamais en cliquant le fond : sur
 * certains modals le fond ferme, sur d'autres il ne fait rien, et un geste qui
 * marche parfois n'est pas un geste. Échap en second recours, et on VÉRIFIE
 * que le voile est parti au lieu de le supposer.
 */
const fermerLeVoile = async (page) => {
  let v = await voileOuvert(page);
  if (!v.ouvert) return { ferme: true, comment: "aucun voile" };
  const x = page.locator(".modal .m-x, .modal-bg .m-x").first();
  if (await x.count().catch(() => 0)) {
    await x.click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(700);
    v = await voileOuvert(page);
    if (!v.ouvert) return { ferme: true, comment: "par son « × » (un pur fermer, il n ecrit rien)" };
  }
  await page.keyboard.press("Escape").catch(() => {});
  await page.waitForTimeout(700);
  v = await voileOuvert(page);
  if (!v.ouvert) return { ferme: true, comment: "par Echap" };
  // ON NE LE REFERME PAS DE FORCE, ET CE N'EST PAS GRAVE.
  //
  // SIX voiles n'ont NI croix NI Échap — recensés mécaniquement sur les 2 160
  // ancres du dépôt, tous dans la coquille et au même code à la virgule :
  // `plan.import-vorschau`, `plan.schicht-detail`, `kette.fenster`,
  // `wochenplan.soll-bogen`, `wochenplan.schichten-bogen`,
  // `wochenplan.duplizieren-bogen`. Pour eux l'ancre à CONSTATER et la poignée
  // de SORTIE seraient le MÊME élément, donc le clic sur le fond refermerait ce
  // qu'on vient de constater. Un « × » qu'on n'a pas ne se remplace pas par un
  // fond qu'on s'est interdit.
  //
  // Et il n'y a rien à forcer : on quitte l'écran par `seite.navigieren`, qui
  // appelle le `go` de l'app DANS la page (`page.evaluate`, seite.mjs:646) et
  // non par un clic. Un voile n'intercepte que les CLICS : il ne peut pas
  // empêcher ce départ. Le voile est donc relevé, nommé, et laissé tel quel.
  return { ferme: false, laisse_tel_quel: true, comment: `voile LAISSE OUVERT a dessein (${v.quoi}) : ni croix « × » ni Echap, et son fond serait l ancre meme qu on vient de constater. On quitte par l adresse (le go de l app, pas un clic), qu un voile n intercepte pas.` };
};

/**
 * LES ÉCRANS QUI ÉCRIVENT SANS AUCUN CLIC. Une garde par liste de verbes ne les
 * rattrape pas : il n'y a pas de bouton du tout, l'écriture part d'un
 * `useEffect` au montage. Relevé de la fenêtre de la porte 3 :
 * `KontrolleVorbereiten` appelle `Promise.resolve(onVorbereiten({…}, {…,
 * nachfuehrung: true}))` au montage. La seule garde qui tienne est
 * `vorbereitung.refus` : ouvrir la Kontrolle SANS jour visé rend le refus
 * `kein_tag` et l'effet sort.
 *
 * Tant que cette condition de sûreté n'a pas été PROUVÉE à l'écran, le
 * vérificateur s'abstient et le DIT. Une abstention mesurée vaut mieux qu'une
 * écriture faite en voulant « juste regarder ».
 */
const ECRIT_AU_MONTAGE = {
  "kontrolle-vorbereiten": {
    preuve: "KontrolleVorbereiten : un useEffect appelle onVorbereiten(...) au montage, sans clic",
    surete: "ouvrir la Kontrolle SANS jour vise (vorbereitung.refus = kein_tag, l effet sort). Donc JAMAIS depuis une Schicht, qui passe un tag, sur une AKTE portant deja un Kontrollbogen.",
    etat: "condition de surete NON encore prouvee a l ecran",
  },
};

/** De quoi dire si l hote a rendu quelque chose, ou s il est vide. */
const etatDeLHote = (page) => page.evaluate(() => ({
  elements: document.querySelectorAll("*").length,
  ancres: document.querySelectorAll("[data-anker]").length,
  chemin: location.pathname,
  // Un ecran qui dit « Wird geladen » n est pas un sol vide : on le nomme.
  wirdGeladen: /wird geladen/i.test(document.body.innerText.slice(0, 4000)),
  lignesDuPlan: document.querySelectorAll('[data-anker^="wochenplan."]').length,
  texte: document.body.innerText.replace(/\s+/g, " ").trim().length,
}));

let nav = null;
const compte = {};
try {
  // LE NAVIGATEUR N'EST PAS CELUI DE CETTE MACHINE PARTOUT.
  //
  // `channel: "chrome"` cherche le Chrome du poste (/opt/google/chrome/chrome
  // dans un conteneur) et la passe mourait là : « Chromium distribution
  // 'chrome' is not found ». Trois voies, dans cet ordre, et la voie prise se
  // DIT — un lancement silencieux laisserait croire qu'on a mesuré avec le
  // navigateur qu'on croyait.
  //
  // ET SURTOUT : ON NE TELECHARGE RIEN. Un navigateur telecharge au vol n'est
  // ni celui du poste ni celui du conteneur, et personne ne saurait lequel a
  // mesure. Le Chromium groupe de Playwright (/opt/pw-browsers/chromium dans le
  // cloud) est celui qui est deja la : c'est le repli, pas un pis-aller.
  const voies = [
    NAVIGATEUR ? { quoi: `executablePath ${NAVIGATEUR} (--navigateur)`, opts: { executablePath: NAVIGATEUR, headless: true } } : null,
    { quoi: "channel chrome (le Chrome du poste)", opts: { channel: "chrome", headless: true } },
    { quoi: "le Chromium GROUPE de Playwright (aucun telechargement)", opts: { headless: true } },
  ].filter(Boolean);
  let prise = null, refus = [];
  for (const v of voies) {
    try { nav = await chromium.launch(v.opts); prise = v.quoi; break; }
    catch (e) { refus.push(`${v.quoi} : ${String(e.message).split("\n")[0]}`); }
  }
  if (!nav) throw new Error("aucun navigateur ne se lance :\n  " + refus.join("\n  ") + "\n  (passe --navigateur <chemin> ; on ne telecharge rien)");
  console.log(`-- navigateur : ${prise}${refus.length ? ` (apres ${refus.length} refus : ${refus.join(" | ")})` : ""} --`);
  // LA ROUTE DECIDE SI UN ETAT EST NECESSAIRE. Le harnais n en demande aucun :
  // c est tout l interet, et c est pourquoi il n y a aucun jeton a transporter.
  let etat = { datei: undefined };
  if (ROUTE !== "harnais") {
    etat = etatDatei(PROFIL);
    if (etat.fehlt) throw new Error("REFUS, et la cause est nommee : " + etat.fehlt + "\n  (ou passe --route harnais, qui ne demande AUCUN etat : ?dev=dispo + la tuile du profil, ?dev=ma&mid=<id> pour un salarie — en Vite de DEVELOPPEMENT seulement, et en mode demo)");
  }
  const ctx = await nav.newContext({ ...(etat.datei ? { storageState: etat.datei } : {}), viewport: { width: 1600, height: 1000 }, locale: "de-DE" });
  // JAMAIS page.clock : il fausse Date pour supabase-js aussi, et la session
  // part en boucle de rafraichissement (vecu le 10.09).
  await ctx.addInitScript(uhrQuelle(versatzFuer(UHR + "T05:40")));
  await ctx.addInitScript(seite.TOAST_QUELLE);
  // LA DENSITÉ DU WOCHENPLAN EST UN RÉGLAGE PAR APPAREIL, donc une mesure qui
  // ne la pose pas dépend de ce qu'un navigateur traîne.
  //
  // Mesuré chez son lecteur : elle est lue à UN SEUL endroit
  // (`App.jsx:6454`, depuis `josan:wochenplan:dichte`) et ne décide QUE d'une
  // classe sur l'enveloppe (`:6694`, `wm wm-dichte-<v>`). Aucun rendu
  // conditionnel n'en dépend : ce qu'elle cache, elle le cache en CSS
  // (`styles.js:14905`, `display:none` sur `.wm-crew`, `.wm-mat`,
  // `.wm-luecken>span`). Le DOM garde donc ses ancres à toute densité — une
  // ancre ne peut pas DISPARAÎTRE à cause d'elle.
  //
  // MAIS CE QUI EST CACHÉ NE SE CLIQUE PAS : `display:none` laisse l'ancre au
  // compte et la retire au clic. On pose donc la densité la plus riche, pour
  // qu'un échec de clic ne puisse jamais venir d'un réglage d'appareil. Et
  // c'est une écriture dans le NAVIGATEUR, pas dans la base.
  await ctx.addInitScript(([c, v]) => {
    try { globalThis.localStorage.setItem(c, v); } catch (e) { /* stockage refusé : la densité reste celle du navigateur */ }
  }, ["josan:wochenplan:dichte", "detail"]);
  await ctx.route("**/*", async (route) => {
    const r = route.request();
    const sans = r.url().replace(/\?.*/, "");
    if (r.method() === "GET" || r.method() === "HEAD" || !/supabase\.co/.test(r.url())) return route.continue();
    // Les lectures de PostgREST passent en POST : on NOMME les lectures
    // permises, on ne trie pas par methode.
    if (/\/auth\/v1\/|\/rpc\/[a-z_]*lesen$/.test(sans)) return route.continue();
    return route.abort("blockedbyclient");
  });
  const page = await ctx.newPage();
  const pose = ROUTE === "harnais"
    ? await ankommenParHarnais(page, PROFIL)
    : await seite.ankommen(page, BASE, "/", { timeoutMs: 90000 });
  if (!pose.ok) throw new Error("la maison ne se pose pas : " + pose.grund);
  // LA ROUTE VOYAGE AVEC CHAQUE LIGNE, et non seulement avec les six du
  // portail : ce n est pas une vue forcee contre un vrai portail, c est un
  // MONDE contre un autre — le harnais passe l app en mode demo, et ses donnees
  // viennent de demoData.js. Une ligne dont on ignore la route ne se juge pas.
  const ROUTE_DITE = ROUTE === "harnais"
    ? pose.route
    : `etat de session local (${etat.datei}), donnees du monde servi par ${BASE}`;
  console.log(`-- route de mesure : ${ROUTE_DITE} --\n`);

  for (const s of aVerifier) {
    // UNE PORTE QUI NE SE MECANISE PAS ne se joue pas : celle d assistent-befehl
    // est une PHRASE posee dans la conversation, pas une ancre. Un echec sur
    // assistent.faden accuserait le conteneur, qui n y est pour rien.
    const nonMecanisable = s.ouverture.porte_non_mecanisable;
    if (nonMecanisable) {
      s.ouverture.mesuree_a_l_ecran = Boolean(nonMecanisable.deja_prouve);
      s.ouverture.cause_si_echec = nonMecanisable.deja_prouve ? null : "ABSTENTION : " + nonMecanisable.quoi;
      compte[nonMecanisable.deja_prouve ? "porte_non_mecanisable_deja_prouvee" : "abstention_porte_non_mecanisable"] = (compte[nonMecanisable.deja_prouve ? "porte_non_mecanisable_deja_prouvee" : "abstention_porte_non_mecanisable"] || 0) + 1;
      console.log("  ⊘ " + s.id.padEnd(28) + "porte NON MECANISABLE (" + String(nonMecanisable.quoi).slice(0, 52) + "…)"
        + (nonMecanisable.deja_prouve ? " — mais DEJA PROUVEE ailleurs, rien a rejouer" : ""));
      continue;
    }
    // Un ecran qui ecrit AU MONTAGE ne s ouvre pas « pour voir ».
    const montage = ECRIT_AU_MONTAGE[s.id];
    if (montage && !MALGRE_LE_MONTAGE) {
      s.ouverture.mesuree_a_l_ecran = false;
      s.ouverture.cause_si_echec = `ABSTENTION : cet ecran ECRIT AU MONTAGE, sans aucun clic (${montage.preuve}). Condition de surete : ${montage.surete} — ${montage.etat}. Le vérificateur ne l ouvre pas tant qu elle n est pas prouvee ; passe --malgre-le-montage "<motif>" pour le faire sciemment, et le motif voyagera avec la preuve.`;
      s.ouverture.ecrit_au_montage = montage;
      compte.abstention_ecriture_au_montage = (compte.abstention_ecriture_au_montage || 0) + 1;
      console.log(`  ⊘ ${s.id.padEnd(28)} ABSTENTION : ecrit au montage, sans clic — condition de surete non prouvee`);
      continue;
    }
    const essais = s.ouverture.portes && s.ouverture.portes.length
      ? s.ouverture.portes
      : [{ sicht: s.ouverture.hote, anker: s.ouverture.anker_alle || [s.ouverture.anker], weg: s.ouverture.chemin }];
    const propres = (s.ouverture.ancres_du_panneau || []).filter(Boolean);
    let gagne = null;
    const journal = [];

    for (const [i, porte] of essais.entries()) {
      const hote = porte.sicht === "*" ? HOTE_POUR_ETOILE : porte.sicht;
      let adr;
      try { adr = seite.schirmAdresse(hote, TAG); } catch (e) { journal.push({ porte: i + 1, hote, echec: "hote illisible : " + e.message }); continue; }
      if (!(await page.evaluate(seite.menueHatInDerSeite, adr.view || hote))) {
        journal.push({ porte: i + 1, hote, echec: `l hote n est pas au menu de ${PROFIL}` });
        continue;
      }
      // AVANT D'ARRIVER : refermer ce qu'un essai précédent a pu laisser
      // ouvert. Un voile survit à une tentative de navigation — il intercepte
      // jusqu'au clic du menu — et le relevé « avant » se ferait alors sous
      // lui, donc faux dès la première mesure.
      const voileAvant = await fermerLeVoile(page);
      await seite.navigieren(page, adr.pfad).catch(() => {});
      await page.waitForTimeout(2200);
      await page.evaluate(() => { for (const x of document.querySelectorAll("details:not([open])")) x.open = true; });
      const voileALArrivee = await voileOuvert(page);
      const avant = await etatDeLHote(page);
      const avantSiennes = propres.length ? await siennes(page, propres) : [];

      // FORME 3 — OUVERTE À L'ARRIVÉE. Le panneau est monté sans condition : ses
      // ancres sont là AVANT tout pas. Ma version précédente appelait cela « rendu
      // d'office, pas ouvert » et le comptait en échec ; c'était une faute de
      // lecture. Un panneau déjà là EST ouvert, et il n'y a pas de geste à jouer.
      // On ne clique donc pas : un clic pourrait le refermer ou nous emmener
      // ailleurs, et détruirait la preuve qu'on vient d'obtenir.
      if (avantSiennes.length) {
        journal.push({
          porte: i + 1, hote, chemin: porte.weg || null, pas: [],
          hote_rendu: { elements: avant.elements, ancres: avant.ancres, texte: avant.texte, lignes_du_plan: avant.lignesDuPlan, wird_geladen: avant.wirdGeladen },
          ancres_propres_avant: avantSiennes, ancres_propres_apres: avantSiennes, nouvelles: [],
          critere: "ses ancres propres sont la A L ARRIVEE, avant tout pas",
          forme: "OUVERTE_A_L_ARRIVEE",
          verdict: `OUVERT a l arrivee : ${avantSiennes.join(", ")} present(s) des l arrivee sur « ${hote} », aucun pas a jouer`,
        });
        gagne = i + 1;
        break;
      }

      // LA CHAÎNE : les ancres de la porte, dans l ordre, chacune si elle est la.
      const pas = [];
      for (const a of porte.anker || []) {
        // UN BOUTON D'EXÉCUTION N'EST PAS UNE PORTE. Le cliquer écrirait dans
        // le monde, et la preuve deviendrait un ACTE. Relevé de la fenêtre des
        // lectures : sur `assistent.befehl` l'ordre sort COMPLET, donc
        // `assistent.befehl.ja` est né et ACTIF, à portée de clic. Aucune de
        // mes 52 ancres de porte ne porte un tel nom aujourd'hui — la garde
        // existe pour que cela reste vrai demain, et parce qu'un garde doit
        // être écrit comme s'il était le processus.
        if (EXECUTION.test(a)) {
          pas.push({ anker: a, fait: false, pourquoi: "REFUS : ce nom est celui d un bouton d EXECUTION, pas d une porte. Le cliquer ecrirait dans le monde." });
          continue;
        }
        const voile = await voileOuvert(page);
        const loc = page.locator(seite.ankerSelektor(a));
        const n = await loc.count().catch(() => 0);
        if (!n) {
          // TROIS ÉTATS QU'IL NE FAUT PAS MÉLANGER, et je m'étais trompé sur le
          // premier. `count()` compte la PRÉSENCE DANS LE DOM, pas la
          // visibilité : un voile ne peut donc JAMAIS faire lire « absente »
          // une ancre présente — il n'intercepte que les CLICS. Mon message
          // précédent le laissait croire, et c'était faux.
          //   ABSENTE_DU_DOM   hors du DOM alors que la source la veut : defaut
          //   COUVERTE         dans le DOM, clics interceptes par un voile
          //   PAS_ENCORE_NEE   condition de montage non remplie — et ce n est
          //                    PAS un defaut : c est la moitie utile de la
          //                    preuve, puisqu elle montre que l ancre nait du
          //                    geste au lieu de dormir dans la page.
          pas.push({ anker: a, fait: false, etat: "ABSENTE_DU_DOM", pourquoi: "absente DU DOM sur cet hote. Un voile n y est pour rien : le compte porte sur la presence dans le DOM, pas sur la visibilite. Soit la source ne la monte pas ici, soit sa condition de montage n est pas remplie — « pas encore nee » n est pas un defaut." });
          continue;
        }
        // CE QU'EST L'ANCRE DÉCIDE S'ON LA CLIQUE. `plan.import-vorschau` est
        // porté par le `div.modal-bg` lui-même (App.jsx:3185), et son onClick
        // FERME quand on touche le fond : cliquer là refermerait le panneau
        // qu'on veut ouvrir. Une ancre qui n'est pas un contrôle est le
        // panneau, pas le geste — sa seule présence vaut constat.
        // LA BALISE NE SUFFIT PAS À RECONNAÎTRE UN GESTE.
        //
        // « Ni bouton, ni lien, ni champ, donc constat » est un bon PREMIER
        // TRI — il attrape les six ancres-panneaux, qui sont des `div` sans
        // curseur. Mais trouvé en jouant, et non en lisant : la case du raster
        // est `div.wm-card[data-anker="wochenplan.karte"]`, un `div` AVEC un
        // curseur pointeur et un gestionnaire, et c'est ELLE qui ouvre le
        // détail du Kasten. La refuser au clic fermait CINQ écrans pour rien.
        //
        // LE TEST QUI DÉCIDE est donc le GESTIONNAIRE ou le CURSEUR. React 18
        // ne pose pas `onclick` sur le nœud — il délègue — mais il y laisse ses
        // props sous une clef `__reactProps$…` : c'est là qu'un `onClick` se
        // lit. La balise reste relevée, pour dire ce qu'on a vu.
        const quoi = await loc.first().evaluate((e) => {
          const st = getComputedStyle(e);
          const propsKey = Object.keys(e).find((k) => k.startsWith("__reactProps$"));
          const props = propsKey ? e[propsKey] : null;
          const gestionnaire = !!(props && (props.onClick || props.onMouseDown || props.onKeyDown)) || typeof e.onclick === "function";
          const curseur = st.cursor;
          const balise = e.tagName.toLowerCase();
          const parBalise = !!e.closest("button,a,[role=button],summary,input,select,label") || ["button", "a", "summary", "input", "select"].includes(balise);
          return {
            balise, role: e.getAttribute("role") || null, classes: e.className || "",
            curseur, gestionnaire, tabindex: e.getAttribute("tabindex"),
            par_balise: parBalise,
            // La décision : un gestionnaire, un curseur de pointeur, ou une
            // balise de contrôle. Les trois valent, et on dit laquelle a parlé.
            controle: gestionnaire || curseur === "pointer" || parBalise,
            pourquoi_controle: gestionnaire ? "un gestionnaire React (onClick/onMouseDown/onKeyDown)" : curseur === "pointer" ? "le curseur est « pointer »" : parBalise ? "sa balise est un controle" : "ni gestionnaire, ni curseur de pointeur, ni balise de controle",
            voile: /\bmodal-bg\b/.test(e.className || ""),
          };
        }).catch(() => null);
        // UNE ANCRE DE PORTE EST SOUVENT UN CONTENEUR, et le geste est un de ses
        // ENFANTS : `assistent.reiter` est un `nav` dont les enfants sont
        // `assistent.reiter-heute`, `-auftraege`, `-gespraech`. On descend donc,
        // en préférant l'enfant dont le nom PROLONGE celui du conteneur — c'est
        // ce lien de nom qui dit qu'il appartient à cette porte, et pas un
        // voisin. On ne descend que si le conteneur n'est pas lui-même un
        // geste, et jamais dans un voile (son fond refermerait).
        if (quoi && !quoi.controle && !quoi.voile) {
          const enfants = await loc.first().evaluate((e, pref) => {
            const out = [];
            for (const x of e.querySelectorAll("[data-anker]")) {
              const nom = x.getAttribute("data-anker") || "";
              if (!nom.startsWith(pref) || nom === pref) continue;
              const st = getComputedStyle(x);
              const pk = Object.keys(x).find((k) => k.startsWith("__reactProps$"));
              const pr = pk ? x[pk] : null;
              out.push({ anker: nom, geste: !!(pr && pr.onClick) || st.cursor === "pointer" || ["button", "a", "summary"].includes(x.tagName.toLowerCase()) });
            }
            return out;
          }, a).catch(() => []);
          const premier = enfants.find((x) => x.geste);
          if (premier) {
            const sous = page.locator(seite.ankerSelektor(premier.anker)).first();
            const ok2 = await sous.click({ timeout: 4000 }).then(() => true).catch(() => false);
            await page.waitForTimeout(1200);
            pas.push({ anker: a, descendu_vers: premier.anker, fait: ok2, quoi,
              enfants_qui_prolongent: enfants.map((x) => x.anker),
              pourquoi: ok2
                ? `l ancre de porte est un CONTENEUR (${quoi.pourquoi_controle}) : on a descendu vers « ${premier.anker} », son enfant dont le nom la prolonge et qui porte un geste`
                : `conteneur, descendu vers « ${premier.anker} », mais le clic n a pas pris` });
            continue;
          }
          if (enfants.length) pas.push({ anker: a, fait: false, quoi, enfants_qui_prolongent: enfants.map((x) => x.anker), pourquoi: `l ancre de porte est un CONTENEUR et ${enfants.length} enfant(s) prolongent son nom, mais AUCUN ne porte de geste : la chaine du registre omet peut-etre son PREALABLE, un geste qui n a pas d ancre (la famille des cases exige d ouvrir une case, et ce geste ne porte aucun data-anker)` });
        }
        if (quoi && !quoi.controle) {
          pas.push({ anker: a, fait: false, quoi, pourquoi: quoi.voile
            ? `NON CLIQUEE a dessein : l ancre est portee par le FOND du modal (.modal-bg), dont le onClick FERME le panneau quand on touche le fond. Sa presence dit que le panneau est la ; la cliquer le refermerait.`
            : `NON CLIQUEE a dessein : <${quoi.balise}> n a ${quoi.pourquoi_controle}. C est le panneau, pas le geste — sa presence vaut constat.` });
          continue;
        }
        const ok = await loc.first().click({ timeout: 4000 }).then(() => true).catch(() => false);
        await page.waitForTimeout(1200);
        const voileApres = ok ? { ouvert: false } : await voileOuvert(page);
        // C'EST ICI QUE LE VOILE COMPTE, et nulle part ailleurs : il bloque le
        // CLIC. La première passe de la fenêtre des lectures est morte sur un
        // clic bloqué, pas sur un compte nul.
        pas.push({ anker: a, fait: ok, quoi, etat: ok ? "CLIQUEE" : voileApres.ouvert ? "COUVERTE" : "PRESENTE_CLIC_SANS_EFFET",
          pourquoi: ok ? "cliquee"
            : voileApres.ouvert ? `COUVERTE : elle est bien dans le DOM, mais un voile modal est ouvert (${voileApres.quoi}) et il intercepte les clics. La cause est le voile, pas l ancre.`
            : "presente dans le DOM, mais le clic n a pas pris (ni voile ouvert : autre cause)" });
      }
      // Le dernier pas REELLEMENT joue : c est lui que la regle juge.
      const joues = pas.filter((x) => x.fait);
      const dernierClique = joues.length ? (joues[joues.length - 1].descendu_vers || joues[joues.length - 1].anker) : null;
      const apres = await etatDeLHote(page);
      const apresSiennes = propres.length ? await siennes(page, propres) : [];
      const nouvelles = apresSiennes.filter((a) => !avantSiennes.includes(a));
      const aNavigue = apres.chemin !== avant.chemin;
      // Faute d ancres propres au registre, le critere faiblit et on le dit.
      const aGrandi = apres.ancres > avant.ancres + 1 || apres.elements > avant.elements + 3;
      const aLui = propres.length ? nouvelles.length > 0 : aGrandi;

      // FORME 2 — LA FORME COMPTE LE GESTE, JAMAIS SON EFFET.
      //
      // Décision de la coordination, et le cas qui l'a révélée est le mien :
      // j'avais corrigé `datencenter-fiche` en « un PAS, non une navigation »,
      // l'instrument de l'autre fenêtre l'avait classé OUVERT_PAR_NAVIGATION,
      // et les DEUX lectures étaient vraies — le geste est un clic, et l'adresse
      // change. Ce n'était l'erreur de personne : c'était une RÈGLE MANQUANTE.
      //
      // La règle : le geste est reproductible, l'adresse en découle. Donc un
      // clic qui change l'adresse est OUVERT_PAR_LE_PAS, avec `adresse_changee`
      // porté sur la ligne ; et OUVERT_PAR_NAVIGATION est RÉSERVÉ aux portes
      // dont le GESTE EST un acte de navigation — entrée de menu, onglet,
      // adresse tapée. Deux instruments honnêtes ne doivent plus rendre deux
      // formes pour une même observation.
      //
      // « Le geste est un acte de navigation » se MESURE sur l'élément, pas sur
      // son nom : une entrée de menu porte `data-view` ou vit dans la coque de
      // navigation, un onglet porte `role="tab"`, un lien porte `href`.
      const acteDeNavigation = dernierClique ? await page.evaluate((a) => {
        const e = document.querySelector(`[data-anker="${a.replace(/"/g, '\\"')}"]`);
        if (!e) return { oui: false, pourquoi: "l element n est plus la pour etre juge" };
        if (e.hasAttribute("data-view") || e.closest("[data-view]")) return { oui: true, pourquoi: "c est une entree de menu (data-view)" };
        if (e.getAttribute("role") === "tab" || e.closest("[role=tab]")) return { oui: true, pourquoi: "c est un onglet (role=tab)" };
        if (e.closest("nav.side-nav")) return { oui: true, pourquoi: "il vit dans la coque de navigation (nav.side-nav)" };
        const a2 = e.closest("a[href]");
        if (a2 && !/^#?$/.test(a2.getAttribute("href") || "")) return { oui: true, pourquoi: "c est un lien (a[href])" };
        return { oui: false, pourquoi: "ni entree de menu, ni onglet, ni lien : c est un geste ordinaire" };
      }, dernierClique).catch(() => ({ oui: false, pourquoi: "non mesurable" })) : { oui: false, pourquoi: "aucun pas n a ete joue" };
      // ET L'ARRIVÉE SUR L'HÔTE N'EST PAS LE GESTE JUGÉ. Les 42 lignes arrivent
      // par adresse : compter cette arrivée comme « le geste » ferait de toute
      // ligne une navigation et tuerait la distinction. Quand ses ancres sont
      // là sans qu'aucun pas n'ait pris, la forme est OUVERTE_A_L_ARRIVEE —
      // c'est ce que dit le protocole : panneau monté sans condition.
      const forme = aLui
        ? (!dernierClique ? "OUVERTE_A_L_ARRIVEE" : acteDeNavigation.oui ? "OUVERT_PAR_NAVIGATION" : "OUVERT_PAR_LE_PAS")
        : aNavigue ? "A_NAVIGUE_SANS_LUI" : "RIEN";
      const ouvert = aLui;

      journal.push({
        porte: i + 1, hote, chemin: porte.weg || null, pas,
        hote_rendu: { elements: avant.elements, ancres: avant.ancres, texte: avant.texte, lignes_du_plan: avant.lignesDuPlan, wird_geladen: avant.wirdGeladen },
        ancres_propres_avant: avantSiennes, ancres_propres_apres: apresSiennes, nouvelles,
        // Les ancres propres ABSENTES avant le geste sont « PAS ENCORE NEES »,
        // et c est l etat ATTENDU : c est justement leur naissance au geste qui
        // prouve l ouverture. Une absence attendue n est pas un defaut.
        pas_encore_nees: propres.filter((a) => !avantSiennes.includes(a)),
        adresse: aNavigue ? `${avant.chemin} → ${apres.chemin}` : avant.chemin,
        adresse_changee: aNavigue,
        geste_juge: dernierClique,
        acte_de_navigation: acteDeNavigation,
        voile: { avant_d_arriver: voileAvant, a_l_arrivee: voileALArrivee.ouvert ? voileALArrivee.quoi : null },
        critere: propres.length ? "une ancre PROPRE du panneau (nommee par le registre) apparait" : "AUCUNE ancre propre au registre : critere faible, le DOM grandit",
        forme,
        verdict: forme === "OUVERT_PAR_NAVIGATION" ? `OUVERT par NAVIGATION : le GESTE lui-meme est un acte de navigation (${acteDeNavigation.pourquoi})${aNavigue ? `, ${avant.chemin} → ${apres.chemin}` : ""}, et l arrivee porte ${nouvelles.join(", ")}`
          : forme === "OUVERT_PAR_LE_PAS" ? `OUVERT par le pas : ${nouvelles.join(", ") || "le DOM a grandi"}${aNavigue ? ` — et l adresse a change (${avant.chemin} → ${apres.chemin}), ce qui est un EFFET du geste et non sa nature (${acteDeNavigation.pourquoi})` : ""}`
          : forme === "A_NAVIGUE_SANS_LUI" ? `a NAVIGUE (${avant.chemin} → ${apres.chemin}) mais l arrivee ne porte AUCUNE de ses ancres : ce n est pas lui`
          : "rien de lui n est apparu",
      });
      if (ouvert) { gagne = i + 1; break; }
    }

    const dernier = journal[journal.length - 1] || {};
    s.ouverture.mesuree_a_l_ecran = gagne != null;
    s.ouverture.porte_qui_ouvre = gagne;
    s.ouverture.preuve = journal;
    // La cause d un echec, nommee et non devinee.
    s.ouverture.cause_si_echec = gagne != null ? null
      : journal.every((j) => j.echec) ? journal[0].echec
      : (dernier.hote_rendu && dernier.hote_rendu.lignes_du_plan === 0 && /plan/.test(String(dernier.hote))) ? "l hote « plan » n a rendu AUCUNE ligne de Wochenplan : la semaine est vide, donc le volet n a rien a ouvrir. La cause est le monde, pas l ancre (releve M7 : plan:index vide dans le monde du 26.11)."
      : (dernier.hote_rendu && dernier.hote_rendu.wird_geladen) ? "l hote disait encore « Wird geladen » : ce n est pas un sol vide, c est un sol pas encore pose"
      : dernier.verdict || "inconnu";
    // LA FORME DE L OUVERTURE EST UN RESULTAT, pas un detail : trois formes
    // valent preuve (le pas qui deplie, la navigation vers une vue qui porte
    // l ancre, le panneau monte a l arrivee), et le bilan les compte a part
    // pour qu on sache de quoi les 42 sont faits.
    s.ouverture.forme = gagne != null ? dernier.forme : null;
    s.ouverture.route_de_mesure = ROUTE_DITE;
    const cle = gagne != null ? dernier.forme : journal.every((j) => j.echec) ? "hote_inaccessible" : (dernier.forme || "pas_ouvert");
    compte[cle] = (compte[cle] || 0) + 1;
    console.log(`  ${gagne != null ? "✔" : "✗"} ${s.id.padEnd(28)} ${gagne != null ? String(dernier.forme).padEnd(22) + " porte " + gagne + " : " + (dernier.nouvelles.length ? dernier.nouvelles : dernier.ancres_propres_avant).join(", ") : String(s.ouverture.cause_si_echec).slice(0, 84)}`);

    // On referme AVANT de repartir : une navigation ne traverse pas un voile.
    s.ouverture.voile_a_la_sortie = await fermerLeVoile(page);
    await seite.navigieren(page, "/").catch(() => {});
    await page.waitForTimeout(800);
  }
} finally {
  if (nav) await nav.close();
  console.log("\nBILAN : " + JSON.stringify(compte));
  const mes = (d.schirme || []).filter((s) => s.ouverture && s.ouverture.mesuree_a_l_ecran).length;
  // LA PREUVE PORTE SA PROVENANCE, sinon elle est NON VERIFIABLE : comment le
  // serveur a ete lance, et le marqueur releve AVANT la mesure avec son compte.
  d.porte_3 = {
    ...(d.porte_3 || {}), mesurees_a_l_ecran: mes, verifie_le: horodatage().releve_le, verifie_sur: BASE,
    profil_du_verificateur: PROFIL, semaine_du_verificateur: TAG, horloge_du_verificateur: UHR,
    route_de_mesure: ROUTE_DITE, route: ROUTE,
    paquet_servi: paquet ? {
      serveur_lance_comment: SERVEUR,
      entree: paquet.entree, entree_servie: paquet.entree_servie, entree_attendue: ATTENDU_ENTREE,
      identite: paquet.identite, identite_ok: paquet.identite_ok,
      arbre_de_reference: paquet.reference,
      marqueurs_releves_avant_la_mesure: { vus: paquet.vus, sur: paquet.marqueurs.length, manquants: paquet.manquants, utilisables: paquet.marqueurs_utilisables },
      fichiers_lus: paquet.fichiers.length, octets_lus: paquet.octets,
      verdict: paquet.verdict, releve_le: paquet.releve_le,
      mesure_quand_meme: QUAND_MEME || null,
    } : null,
  };
  if (ECRIRE) { writeFileSync(FICHIER, JSON.stringify(d, null, 1) + "\n", "utf8"); console.log("P5-A-OUVRIR.json reecrit · ouvertures PROUVEES : " + mes); }
}
