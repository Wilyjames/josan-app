// ============================================================
//  TUTORIAL · L'INVENTAIRE DE L'EXISTANT, MESURÉ DANS LE CODE.
//  (LAUF 4, lot K16, phase 1 ; ordre de le propriétaire du 12.10.2026 : les pages
//  Tutorial de chaque profil seront remplacées par un tutoriel interactif
//  intégré à chaque écran. CE LOT NE SUPPRIME RIEN : il relève.)
//
//    node scripts/tutorial/inventar.mjs
//      → docs/AUTOPILOT/VT2609/LAUF-4/TUTORIAL-INVENTAR.json
//
//  TOUT EST RELU À CHAQUE COURSE, rien n'est recopié à la main :
//   · les 82 chapitres et LA vue de chacun viennent du registre
//     (src/lib/tutorial/kapitel/index.js ; règle de la maison : un chapitre
//     vit sur une seule vue, champ `sicht`) ;
//   · les vues autorisées viennent de la matrice (src/lib/roles.js,
//     `ansichtenVon`) et, pour le Mitarbeiter, de la barre de son app
//     (fonction MA d'App.jsx) ;
//   · les points de montage et les entrées de menu sont cherchés dans
//     src/legacy/App.jsx par leur ancre, avec leur numéro de ligne du jour ;
//   · les lecteurs et écrivains de chaque clé de stockage sont cherchés
//     dans src/ et scripts/ par le nom de la constante ET par la clé en
//     toutes lettres (changer une forme de stockage cherche tous ses
//     lecteurs) ;
//   · la promesse du mode Übung est EXTRAITE de la source, en toutes
//     lettres : c'est un invariant à conserver, il est cité, pas paraphrasé.
//
//  La liste des bancs gardiens est nommée ici avec ce que chacun garde ;
//  le script VÉRIFIE que chaque fichier nommé existe encore, pour que la
//  liste ne survive pas aux bancs qu'elle cite.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const laden = (rel) => import(pathToFileURL(path.join(WURZEL, rel)).href);
const lesen = (rel) => fs.readFileSync(path.join(WURZEL, rel), "utf8");

/** Le numéro de ligne de la première occurrence, ou null : l'inventaire dit
 *  où, et il le dit du jour de sa course. */
function zeileVon(quelle, muster) {
  const i = quelle.indexOf(muster);
  return i < 0 ? null : quelle.slice(0, i).split("\n").length;
}

/** Où se tient l'entrée « Tutorial » du menu du bureau, relu à chaque course :
 *  l'ordre du DOM (celui du clavier et des lecteurs d'écran) et l'ordre
 *  affiché, que la coque de la refonte change par `order`. Sans la règle
 *  d'ordre (la prod d'avant la refonte), la phrase redit « en tête du menu ». */
function tutorialImMenue(app) {
  const tut = app.lastIndexOf("<button", app.indexOf('data-anker="menue-tutorial"'));
  const nav = app.indexOf('<nav className="side-nav"');
  const suche = app.indexOf('data-anker="menue-suche"');
  const davor = nav < 0 || nav > tut ? null : app.slice(app.indexOf(">", nav) + 1, tut).replace(/\{\/\*[\s\S]*?\*\/\}/g, "").trim();
  const dom = (davor === "" ? "premier bouton du <nav class=\"side-nav\">" : "dans le <nav class=\"side-nav\">")
    + (suche >= 0 && nav >= 0 && suche < nav ? ", juste après le bouton de recherche (menue-suche, App.jsx:" + zeileVon(app, 'data-anker="menue-suche"') + ")" : "");
  const datei = "src/styles/refonte/side.js";
  const seite = fs.existsSync(path.join(WURZEL, datei)) ? lesen(datei) : "";
  const regel = seite.match(/\.side-nav>\.tut-tor\{order:(\d+)\}/);
  if (!regel) return "l'onglet « Tutorial » en tête du menu latéral de chaque profil du bureau : " + dom;
  const ordnung = seite.match(/\.side-nav>\.side-ordnung[^{]*\{order:(\d+)\}/);
  return "l'entrée « Tutorial » du menu latéral de chaque profil du bureau : dans le DOM et au clavier, " + dom
    + " ; à l'écran, au bas de la liste, sous les groupes"
    + (ordnung && Number(ordnung[1]) > Number(regel[1]) ? " et au-dessus de la surcharge locale (menue-ordnung)" : "")
    + ", par order:" + regel[1] + " (" + datei + ":" + zeileVon(seite, regel[0]) + ")";
}

/** Tous les fichiers de src/ et scripts/ qui portent un des motifs donnés. */
function lesern(muster) {
  const out = new Set();
  const gehe = (d) => {
    for (const e of fs.readdirSync(path.join(WURZEL, d), { withFileTypes: true })) {
      const rel = path.join(d, e.name);
      if (e.isDirectory()) { if (!/node_modules|\.git/.test(rel)) gehe(rel); continue; }
      if (!/\.(js|jsx|mjs|cjs)$/.test(e.name)) continue;
      const q = fs.readFileSync(path.join(WURZEL, rel), "utf8");
      if (muster.some((m) => q.includes(m))) out.add(rel);
    }
  };
  gehe("src"); gehe("scripts");
  return [...out].sort();
}

async function main() {
  const { alleKapitel, kapitelFuer, PROFILE, PROFIL_TEXT } = await laden("src/lib/tutorial/kapitel/index.js");
  const welt = await laden("src/lib/tutorial/welt.js");
  const { FORTSCHRITT_KEY, kapitelAnker } = await laden("src/lib/tutorial/lauf.js");
  const { ansichtenVon } = await laden("src/lib/roles.js");
  const { tutorialTexte } = await laden("scripts/tutorial/texte.mjs");

  const app = lesen("src/legacy/App.jsx");
  const start = lesen("src/modules/tutorial/TutorialStart.jsx");
  const host = lesen("src/modules/tutorial/TutorialHost.jsx");

  // La barre du Mitarbeiter, mesurée : les ids du tableau qui pose `ma-tab-`+id.
  const barIdx = app.indexOf('data-anker={"ma-tab-"+id}');
  if (barIdx < 0) throw new Error("la barre du Mitarbeiter n'est plus là où l'inventaire la lit");
  const barQuelle = app.slice(Math.max(0, barIdx - 600), barIdx);
  const maTabs = [...barQuelle.matchAll(/\["([a-z]+)",tt\(/g)].map((m) => m[1]);
  if (!maTabs.length) throw new Error("aucun onglet Mitarbeiter mesuré");

  // La promesse du mode Übung, en toutes lettres, extraite de la source.
  const versprechen = [];
  for (const [datei, quelle] of [["src/modules/tutorial/TutorialStart.jsx", start], ["src/modules/tutorial/TutorialHost.jsx", host]]) {
    for (const m of quelle.matchAll(/tt\("([^"]*(?:Übungsmodus|gespeichert)[^"]*)"\)/g)) {
      versprechen.push({ datei, zeile: zeileVon(quelle, m[0]), satz: m[1] });
    }
  }
  if (!versprechen.some((v) => v.satz.includes("niemand bekommt eine Meldung"))) {
    throw new Error("la promesse du mode Übung (« niemand bekommt eine Meldung ») n'a pas été retrouvée dans la source");
  }

  // Les 82 chapitres : id → vue → composant → clés.
  const kapitel = alleKapitel().map((k) => {
    const gemeinsam = k.id.endsWith("-kompass") || k.id.endsWith("-assistent");
    const datei = gemeinsam ? "src/lib/tutorial/kapitel/gemeinsam.js" : `src/lib/tutorial/kapitel/${k.profil}.js`;
    if (!gemeinsam && !lesen(datei).includes(`id: "${k.id}"`)) {
      throw new Error(`le chapitre ${k.id} n'est pas écrit dans ${datei}`);
    }
    const erlaubt = k.profil === welt.PROFIL_MITARBEITER ? maTabs.includes(k.sicht) : ansichtenVon(k.profil).includes(k.sicht);
    const schluessel = [k.titel, k.wozu, ...(k.modul ? [k.modul] : []),
      ...k.schritte.map((s) => s.satz), ...(k.merke || []), ...(k.fehler || [])];
    return {
      id: k.id, profil: k.profil, modul: k.modul || null, titel: k.titel, minuten: k.minuten,
      sicht: k.sicht, sichtErlaubt: erlaubt, tor: welt.sichtAnker(k.profil, k.sicht), datei,
      schritte: k.schritte.map((s) => ({ id: s.id, geste: s.geste || "lesen", anker: s.anker || null })),
      anker: kapitelAnker(k), schluessel,
    };
  });
  const ohneSicht = kapitel.filter((k) => !k.sichtErlaubt).map((k) => k.id);
  if (ohneSicht.length) throw new Error("chapitres dont la vue n'est pas dans la matrice : " + ohneSicht.join(", "));

  // Vue → chapitres : la carte que la phase 1 dérive (jamais une seconde liste écrite à la main).
  const sichten = {};
  for (const k of kapitel) {
    sichten[k.sicht] = sichten[k.sicht] || { kapitel: [], profile: [] };
    sichten[k.sicht].kapitel.push(k.id);
    if (!sichten[k.sicht].profile.includes(k.profil)) sichten[k.sicht].profile.push(k.profil);
  }

  // Module → chapitres (précision de le propriétaire du 12.10 : l'unité d'organisation).
  const module = {};
  for (const k of kapitel) {
    const m = k.modul || "(ohne Modul)";
    module[m] = module[m] || [];
    module[m].push(k.id);
  }

  const texte = await tutorialTexte();

  const bancs = [
    { datei: "src/lib/tutorial/__tests__/tutorial-moteur-monde-chapitres.test.js",
      garde: "le moteur pur, le progrès, l'ordre de mission ; les 82 chapitres bien formés, ids uniques, 1 à 3 minutes ; chaque ancre citée existe dans la source ; la porte de chaque vue (sichtAnker) existe ; les seize profils ; les six langues sans phrase manquante ; le monde de démonstration (anciens noms bannis, semaine ouverte)" },
    { datei: "src/lib/tutorial/__tests__/kapitel-chaque-phrase-affichee-a-ses-cinq-langues.test.js",
      garde: "tt() rend chaque phrase du Tutorial dans les cinq langues (fr, en, tr, pl, ro) ; la liste unique scripts/tutorial/texte.mjs reste branchée sur les champs que les écrans traduisent ; EXACTEMENT trois .jsx sous src/modules/tutorial (un quatrième écran y serait relevé par personne)" },
    { datei: "src/__tests__/n301-das-kreuz-lag-unter-der-kopfzeile.test.js",
      garde: "TutorialStart et TutorialSpieler se posent sur document.body (createPortal) : aucun ancêtre à transform ou backdrop-filter ne recadre leur position fixe" },
    { datei: "src/__tests__/v10.ladewache-echter-geste.test.js",
      garde: "TutorialSpieler est dans la liste fermée des fichiers autorisés à faire un .click() programmatique (il joue le geste comme une personne)" },
    { datei: "src/modules/diagnose/__tests__/praefixliste-faellt-nicht-hinter-dem-code-zurueck.test.js",
      garde: "le préfixe « josan:tutorial: » est béni au schéma des clés ; josan_demo et josan_tutorial sont de l'ancien format, suivis par le contrôle des migrations" },
    { datei: "src/modules/koordination/__tests__/n337-das-woerterbuch-nahm-den-woertern-ihre-zeichen.test.js",
      garde: "le dictionnaire ne prend pas leurs signes aux mots du Tutorial (GLEICHLAUT nommé mot par mot avec son motif)" },
    { datei: "src/__tests__/lauf4/woche3.test.js",
      garde: "« tutorial » est un module connu des gestes K7 du Drehbuch LAUF 4 (la troisième semaine le joue)" },
    { datei: "src/__tests__/p2.phasec-premium.test.js",
      garde: "la feuille du Tutorial est citée comme témoin du défaut n°301 (mention, la garde vit dans n301)" },
  ];
  for (const b of bancs) if (!fs.existsSync(path.join(WURZEL, b.datei))) throw new Error("banc nommé et disparu : " + b.datei);

  const basis = execSync("git rev-parse --short=9 HEAD", { cwd: WURZEL }).toString().trim();

  const inventar = {
    _: "LAUF 4 · lot K16, phase 1 : l'inventaire de l'existant du Tutorial, mesuré dans le code (ordre de le propriétaire du 12.10.2026 : suppression des pages Tutorial de chaque profil, remplacement par un tutoriel interactif intégré à chaque écran ; précision du même jour : organisé par MODULE, animé, avec emplacement vidéo). Règle de la maison : un chapitre vit sur UNE seule vue (champ sicht du registre). Ce fichier se régénère par « node scripts/tutorial/inventar.mjs » ; rien n'y est écrit à la main.",
    erzeugt: new Date().toISOString().slice(0, 10),
    basis: "origin/v2-socle " + basis,
    lot: "K16",
    signatur: { lot: "K16", branche: "lauf4-k16-tutorial", werkzeug: "scripts/tutorial/inventar.mjs", sitzung: "agent K16 (LAUF 4)" },
    summe: {
      kapitel: kapitel.length, profile: PROFILE.length, sichten: Object.keys(sichten).length,
      module: Object.keys(module).length, texte: texte.length, sprachen: ["de", "fr", "en", "tr", "pl", "ro"],
      bancs: bancs.length,
    },
    seiten: {
      _: "la page Tutorial d'aujourd'hui : une feuille posée sur le corps de la page (createPortal), AUCUNE route ni vue de la matrice ; elle s'ouvre par une entrée de menu (bureau) ou un bouton d'icône (Mitarbeiter)",
      komponenten: [
        { datei: "src/modules/tutorial/TutorialHost.jsx", rolle: "l'hôte : tient la page d'accueil, le monde d'exercice et le lecteur ; exporte TutorialLeiste (le bandeau permanent du mode Übung)" },
        { datei: "src/modules/tutorial/TutorialStart.jsx", rolle: "la page d'accueil « Dein Profil in fünf Minuten » : trois lignes du métier, cartes des chapitres, anneau de progression ; porte DÉJÀ la section « Diese Seite erklären » quand une vue lui est passée" },
        { datei: "src/modules/tutorial/TutorialSpieler.jsx", rolle: "le lecteur d'un chapitre : voile, halo sur l'élément (data-anker), carte de la phrase, modes « Zeig es mir » et « Ich probiere es »" },
        { datei: "src/modules/tutorial/sitzung.js", rolle: "les deux gestes qui touchent sessionStorage et location : lire l'ordre de mission, quitter" },
      ],
      montage: [
        { datei: "src/legacy/App.jsx", zeile: zeileVon(app, "<TutorialHost session="), was: "l'hôte, à la racine, pour les seize profils" },
        { datei: "src/legacy/App.jsx", zeile: zeileVon(app, "{tutAuftrag&&demoOn&&<TutorialLeiste"), was: "le bandeau du monde d'exercice, à la place de la barre de démonstration" },
        { datei: "src/legacy/App.jsx", zeile: zeileVon(app, "tutAuftrag&&demoOn&&!session?<TutorialLeiste"), was: "le même bandeau sur les écrans de repli sans session (Wortlaut 357 : chaque écran porte la sortie)" },
      ],
      eingaenge: [
        { datei: "src/legacy/App.jsx", zeile: zeileVon(app, 'data-anker="menue-tutorial"'), anker: "menue-tutorial", wo: tutorialImMenue(app) },
        { datei: "src/legacy/App.jsx", zeile: zeileVon(app, 'data-anker="ma-tutorial"'), anker: "ma-tutorial", wo: "le bouton d'icône 🎓 dans la tête de l'app Mitarbeiter" },
      ],
      oeffnungGeraete: "l'invitation de la première fois (TutorialHost, erstesMalHier) : une seule fois par appareil, seulement sur josan-cockpit.de ou ?tutorial=auto",
    },
    uebungsmodus: {
      _: "INVARIANT À CONSERVER : le Tutorial joue dans le mode de démonstration que l'app porte déjà (Beispieldaten, mémoire de l'appareil, aucune écriture vers le serveur). Les phrases ci-dessous sont extraites de la source en toutes lettres ; la nouvelle forme intégrée doit les tenir à l'identique.",
      versprechen,
      mechanik: "auftragSetzen pose josan_tutorial et lève josan_demo, l'hôte RECHARGE ; chaque chapitre part d'un monde neuf ; auftragBeenden rend « neu_laden » (venu du vrai monde) ou « bleiben » (venu d'une démonstration)",
      rollen: "demoRolle : un profil de bureau garde le sien (d:<profil>), un Mitarbeiter joue le Mitarbeiter d'exemple (m:<name>), jamais son propre nom",
    },
    speicher: [
      { schluessel: welt.AUFTRAG_KEY, ablage: "sessionStorage", was: "l'ordre de mission (profil, chapitre, d'où l'on venait), lu après le rechargement",
        leserUndSchreiber: lesern([welt.AUFTRAG_KEY, "AUFTRAG_KEY"]) },
      { schluessel: welt.DEMO_KEY, ablage: "sessionStorage", was: "le mode de démonstration (le Tutorial le lève, il existait avant lui)",
        leserUndSchreiber: lesern(['"' + welt.DEMO_KEY + '"', "DEMO_KEY"]) },
      { schluessel: FORTSCHRITT_KEY, ablage: "localStorage", was: "la progression par appareil : { [kapitelId]: { gesehen, zuletzt } } ; à CONSERVER par profil dans la forme intégrée",
        leserUndSchreiber: lesern([FORTSCHRITT_KEY, "FORTSCHRITT_KEY"]) },
      { schluessel: welt.ANGEBOTEN_KEY, ablage: "localStorage", was: "l'invitation de la première fois, une fois par appareil",
        leserUndSchreiber: lesern([welt.ANGEBOTEN_KEY, "ANGEBOTEN_KEY"]) },
    ],
    i18n: {
      _: "la clé est la phrase allemande elle-même ; tt() la rend, i18n.auto.js porte les cinq langues (fr, en, tr, pl, ro), i18n.js les entrées à la main. La liste unique des textes du Tutorial vit dans scripts/tutorial/texte.mjs (jamais une seconde liste).",
      texte: texte.length,
      liste: "scripts/tutorial/texte.mjs",
      pruefung: "node scripts/tutorial/texte.mjs --fehlend",
    },
    bancs,
    profile: Object.fromEntries(PROFILE.map((p) => [p, {
      name: PROFIL_TEXT[p].name, kapitel: kapitelFuer(p).map((k) => k.id),
    }])),
    sichten,
    module,
    kapitel,
  };

  const ziel = path.join(WURZEL, "docs/AUTOPILOT/VT2609/LAUF-4/TUTORIAL-INVENTAR.json");
  fs.writeFileSync(ziel, JSON.stringify(inventar, null, 1) + "\n");
  process.stdout.write(`écrit : ${path.relative(WURZEL, ziel)} (${kapitel.length} chapitres, ${Object.keys(sichten).length} vues, ${Object.keys(module).length} modules)\n`);
}

await main();
