// ============================================================
//  REVUE PREMIUM DU 30.09.2026 — les écrans nés depuis le 28.09, pour
//  la revue de Proprietaire (clause 228 : « mobile responsive, raffiné, premium,
//  téléphone ET ordinateur »).
//
//    node scripts/handbuch/revue-premium-30-09.mjs [dossier] [écran,écran,…]
//    JOSAN_URL=http://localhost:5174 pour viser un autre serveur local
//    JOSAN_BREITEN="1440x900,375x812" pour choisir les largeurs (clause 311)
//
//  Nécessite Chrome, puppeteer-core et le serveur de dev (JOSAN_URL, par
//  défaut http://localhost:5173). La démo locale (?dev=dispo, ?dev=ma) met
//  storage.DEMO à true : tout vit en mémoire, aucune écriture ne part vers
//  Supabase, aucune session, aucun mot de passe.
//
//  Chaque écran s'ouvre par sa porte de l'app, l'app chargée À NEUF à chaque
//  largeur (1280, 768, 375 px), puis il est photographié en clair et en
//  sombre : <écran>_<largeur>_<thème>.png. Le masquage de la maison (maskieren.mjs)
//  passe avant CHAQUE cliché, et un contrôle relit le texte visible : un
//  motif interdit qui resterait à l'image est noté dans le journal, et le
//  cliché n'est pas écrit.
//  Un écran qui ne s'ouvre pas n'est pas photographié à côté : il est NOTÉ,
//  avec la raison, dans revue.json et sur la planche.
//  Les constats de la revue (`BEFUNDE`, plus bas) s'écrivent APRÈS avoir
//  regardé les clichés ; `--planche` refait la planche depuis revue.json
//  sans reprendre les clichés :
//    node scripts/handbuch/revue-premium-30-09.mjs --planche [dossier]
// ============================================================
import puppeteer from "puppeteer-core";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { maskieren, MASK_CSS, VERBOTEN } from "./maskieren.mjs";
import { readFileSync as lireMasque } from "node:fs";
import { privatLesen } from "../privat/namen.mjs";

const ICI = dirname(fileURLToPath(import.meta.url));
const CHROMES = [
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "/usr/bin/google-chrome", "/usr/bin/chromium",
];
const CHROME = process.env.CHROME_PATH || CHROMES.find((c) => existsSync(c));
const BASE = process.env.JOSAN_URL || "http://localhost:5173";
const NUR_PLANCHE = process.argv[2] === "--planche";
const ARGS = NUR_PLANCHE ? process.argv.slice(3) : process.argv.slice(2);
const OUT = ARGS[0] || resolve(ICI, "../../docs/AUTOPILOT/REVUE-PREMIUM-30-09");
const NUR = ARGS[1] ? ARGS[1].split(",") : null;

// ------------------------------------------------------------
//  LES CONSTATS DE LA REVUE — écrits en regardant les clichés, jamais
//  devinés. Un écran sans constat n'est pas déclaré « bon » : il est à voir.
// ------------------------------------------------------------
export const BEFUNDE = {
  "zeiterfassung": [
    "Corrigé : à 375 px, 268 px de vide entre le titre et les boutons. Le titre gardait en hauteur sa base de largeur (280 px). La règle est posée dans le patron d'écran, pour tous les écrans.",
    "Corrigé : le jour de chaque chantier se lisait « 2026-09-30 » ; il s'écrit « 30.09.2026 ».",
  ],
  "sakra-mappe": [
    "Ouvert, chez la fenêtre voisine (fichiers de son chantier M1) : les jours se lisent en clé brute, « Aujourd'hui 2026-09-30 » (SakraMappe.jsx) et « 2026-09-24 » dans l'alerte des LN manquants (App.jsx, vue Mitarbeiter).",
  ],
  "buero-kalender": [
    "Corrigé : le mois se lisait « September 202 » (un champ de 12 signes pour 14). Tous les champs de mois ont maintenant la largeur d'un mois.",
    "Corrigé : les jours du tableau, de la corbeille et des messages se lisaient « 2026-09-28 ». Ils s'écrivent « 28.09.2026 », comme ailleurs dans le Lohn.",
  ],
  "schicht-detail": [
    "Corrigé : à 375 px, le choix « Ansprechpartner » et les champs des contacts et des Hinweise faisaient 160 à 180 px de haut.",
    "Corrigé : à 375 px, le contenu défilait au-dessus de l'en-tête collé (les 16 px d'air du corps de la fenêtre).",
  ],
  "nachweis-panel": [
    "Corrigé : la même bande au-dessus de l'en-tête collé que dans le Schicht-Detail.",
  ],
  "menue": [
    "Corrigé : un vide de 44 px sous chaque titre de groupe. Le cadenas du groupe retombait dans le flux.",
  ],
  "kunden": [
    "Démo seulement : le bandeau « HTTP 401 », faute de session. Il est masqué des clichés, comme tout toast.",
  ],
  "stammdaten-kombinationen": [
    "Voulu : à 375 px, le tableau défile latéralement dans son cadre ; la page ne déborde pas.",
    "Démo seulement : le bandeau « HTTP 401 », masqué des clichés.",
  ],
  "wochenplan-material": [
    "Voulu : à 375 px, le tableau du matériel défile latéralement dans son cadre ; la page ne déborde pas.",
  ],
  "lnw-vorbereitung": [
    "À décider par Proprietaire : à 375 px, les onglets des Leistungsnachweise prennent cinq lignes avant le contenu.",
  ],
  "bericht-leser": [
    "À décider par Proprietaire : le champ de fichier est celui du navigateur, sans l'habillage de la maison.",
  ],
  "mobbar": [
    "À décider par Proprietaire : les libellés se coupent (« Entscheid… », « Zahlen-C… »).",
    "Démo seulement : les pastilles « — » disent « nicht gemessen ».",
  ],
};

/** Les corrections qui valent pour TOUS les écrans, dites une fois en tête. */
export const ALLGEMEIN = [
  "Corrigé partout à 768 et 375 px : la langue se lisait « Deutscl » et « Deuts » ; sa borne suit maintenant la police.",
  "Corrigé partout sous 1020 px : l'ombre du tiroir fermé voilait les 70 premiers pixels du bord gauche ; elle ne vit plus qu'avec le tiroir ouvert.",
];

// 01.10.2026 . clause 311 . LES LARGEURS SE DEMANDENT, et le defaut ne bouge
// pas. La revue du 30.09 photographiait a 1280, 768 et 375 ; le redessin 311
// veut 1440 et 375. Plutot que de changer le defaut sous les pieds de qui
// relit les 110 clichés du 30.09, la liste se passe par l environnement :
//   JOSAN_BREITEN="1440x900,375x812" node scripts/handbuch/revue-premium-30-09.mjs ...
// Chaque entree est <largeur>x<hauteur>, et le rapport de pixels vaut 2 sous
// 500 px (un telephone), 1 au-dessus : photographier un telephone a 1 rend une
// image qu on croit nette et ou les demi-pixels de la charte disparaissent.
const BREITEN = (() => {
  const brut = String(process.env.JOSAN_BREITEN || "").trim();
  if (!brut) return [{ w: 1280, h: 860, dpr: 1 }, { w: 768, h: 1024, dpr: 1 }, { w: 375, h: 812, dpr: 2 }];
  const out = [];
  for (const part of brut.split(",")) {
    const m = part.trim().match(/^(\d+)x(\d+)$/);
    if (!m) { console.log(`REVUE: largeur ignoree (« ${part.trim()} ») — format attendu <largeur>x<hauteur>`); continue; }
    const w = Number(m[1]);
    out.push({ w, h: Number(m[2]), dpr: w < 500 ? 2 : 1 });
  }
  if (!out.length) throw new Error("JOSAN_BREITEN ne contient aucune largeur lisible");
  return out;
})();
const THEMEN = [{ name: "hell", attr: "light" }, { name: "dunkel", attr: "dark" }];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Le masque des NOMS, lu une fois depuis son fichier et joue dans la page.
 *  Il vit a cote (`maskieren-im-fenster.js`) pour que les fenetres qui
 *  mesurent a la main puissent le coller tel quel dans leur console : une
 *  regle recopiee a deux endroits finit toujours par diverger. */
//  16.11.2026 · NOMS-3f : la liste vit hors dépôt (privat/noms/maske-namen.json) ;
//  elle est lue au lancement et passée au masque. Absente : arrêt clair.
const NAMEN_MASKE = `window.__MASKE_NAMEN = ${JSON.stringify(privatLesen("maske-namen"))};\n`
  + lireMasque(new URL("./maskieren-im-fenster.js", import.meta.url), "utf8")
  + "; window.__maskieren();";

// Ce qui est vrai dans l'instant et faux dans une revue : la barre de démo,
// les toasts. Le masque de la maison s'y ajoute.
const SHOT_CSS = `
body.shot .demo-bar{display:none!important}
body.shot .wtoast,body.shot .toasts{display:none!important}
${MASK_CSS}`;

// ------------------------------------------------------------
//  LES GESTES DANS LA PAGE
// ------------------------------------------------------------
/** Clique le premier élément qui répond : ancre, sélecteur, titre ou texte.
 *  `.click()` dans la page déclenche le onClick de React, même sous un voile. */
async function klick(page, { anker = null, sel = null, titel = null, text = null, in: dans = null, visible = false } = {}) {
  return page.evaluate(({ anker, sel, titel, text, dans, visible }) => {
    const nrm = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const racine = dans ? document.querySelector(dans) : document;
    if (!racine) return false;
    let kand = [];
    if (anker) kand = [...racine.querySelectorAll(`[data-anker="${anker}"]`)];
    else if (sel) kand = [...racine.querySelectorAll(sel)];
    else kand = [...racine.querySelectorAll("button, a, [role=button], [role=tab], summary, .linkbtn, [data-view], label")];
    if (titel) kand = kand.filter((e) => (e.getAttribute("title") || e.getAttribute("aria-label") || "") === titel);
    if (text) {
      const t = nrm(text);
      const genau = kand.filter((e) => nrm(e.innerText) === t);
      kand = genau.length ? genau : kand.filter((e) => nrm(e.innerText).includes(t));
    }
    if (visible) kand = kand.filter((e) => e.offsetParent !== null);
    const e = kand[0];
    if (!e) return false;
    e.scrollIntoView({ block: "center", behavior: "instant" });
    e.click();
    return true;
  }, { anker, sel, titel, text, dans, visible });
}

/** Le plus petit élément dont le texte contient `text` : on clique là où l'œil lirait. */
async function klickAufText(page, text, dans = "main, body") {
  return page.evaluate(({ text, dans }) => {
    const t = text.toLowerCase();
    const racine = document.querySelector(dans) || document.body;
    const alle = [...racine.querySelectorAll("*")].filter((e) => e.offsetParent !== null
      && (e.innerText || "").toLowerCase().includes(t));
    const blatt = alle.filter((e) => ![...e.children].some((c) => (c.innerText || "").toLowerCase().includes(t)));
    const e = blatt[0];
    if (!e) return false;
    e.scrollIntoView({ block: "center", behavior: "instant" });
    e.click();
    return true;
  }, { text, dans });
}

async function da(page, sel, ms = 8000) {
  try { await page.waitForSelector(sel, { timeout: ms }); return true; } catch { return false; }
}

/** Fait défiler jusqu'à un élément, dans son défileur (voile ou page). */
async function zeigen(page, { anker = null, sel = null, text = null } = {}) {
  return page.evaluate(({ anker, sel, text }) => {
    let e = null;
    if (anker) e = document.querySelector(`[data-anker="${anker}"]`);
    else if (sel) e = document.querySelector(sel);
    if (!e && text) {
      const t = text.toLowerCase();
      e = [...document.querySelectorAll("h1,h2,h3,h4,h5,summary,.sec-title,.sec-h,legend,b,strong")]
        .find((x) => (x.innerText || "").toLowerCase().includes(t)) || null;
    }
    if (!e) return false;
    e.scrollIntoView({ block: "start", behavior: "instant" });
    return true;
  }, { anker, sel, text });
}

async function ansicht(page, id) {
  const ok = await klick(page, { sel: `[data-view="${id}"]` });
  await sleep(1400);
  return ok;
}

async function thema(page, attr) {
  const ist = await page.evaluate(() => document.documentElement.dataset.theme || "light");
  if (ist === attr) return true;
  await page.evaluate(() => {
    const b = [...document.querySelectorAll('button[aria-label="Hell / Dunkel"], button[title="Hell / Dunkel"]')][0];
    if (b) b.click();
  });
  await sleep(500);
  return (await page.evaluate(() => document.documentElement.dataset.theme || "light")) === attr;
}

/** Ce qui reste visible d'un motif interdit, après le masque. */
async function reste(page) {
  return page.evaluate((MOTS) => {
    const txt = (document.body.innerText || "").toLowerCase();
    return MOTS.filter((m) => txt.includes(m));
  }, VERBOTEN);
}

async function demo(page, suche = "?dev=dispo") {
  await page.goto(BASE + "/" + suche, { waitUntil: "networkidle2", timeout: 90000 });
  await da(page, "[data-view], .mobbar, main", 60000);
  await sleep(3000);
  // 01.10.2026 . clause 311 . LA PAGE DE CHOIX DU PROFIL (V21) se montre
  // desormais aussi en demonstration : sans geste, aucune vue n existe et
  // chaque porte rend « introuvable ». On choisit l Administrateur, le profil
  // de la commande, puis on attend le FAIT (une vue), jamais une duree.
  const choix = await page.evaluate(() => {
    if (document.querySelector("[data-view]")) return false;
    const k = [...document.querySelectorAll("button, [role=button], .profil-karte, li, div")]
      .filter((e) => /^\s*\S*\s*Administrator\s*$/.test(e.innerText || "") && e.offsetParent !== null);
    const e = k[k.length - 1];
    if (!e) return false;
    (e.closest("button, [role=button]") || e).click();
    return true;
  });
  if (choix) { await da(page, "[data-view]", 30000); await sleep(1500); }
  await page.addStyleTag({ content: SHOT_CSS }).catch(() => {});
}

// ------------------------------------------------------------
//  LES VINGT ÉCRANS ET LEUR PORTE (liste de la fenêtre voisine, 30.09,
//  tirée de src/diagnose/schirme-nach-abbildung.json). Chaque recette rend
//  `true` quand l'écran est ouvert, ou une raison.
// ------------------------------------------------------------
async function zelleOeffnen(page) {
  await ansicht(page, "plan");
  if (!(await klickAufText(page, "Kaiserslautern Hbf"))) return "Kasten « Kaiserslautern Hbf » introuvable dans le Wochenplan";
  await sleep(1200);
  return (await da(page, '[data-anker="wochenplan.zelle.zusatz"]', 6000)) || "la cellule ne s'ouvre pas";
}
async function schichtDetail(page) {
  const z = await zelleOeffnen(page);
  if (z !== true) return z;
  if (!(await klick(page, { anker: "wochenplan.zelle.zusatz.detail" }))) return "lien « Schicht-Details » introuvable";
  await sleep(1200);
  return (await da(page, '[data-anker="schicht-detail"]', 6000)) || "le Schicht-Detail ne s'ouvre pas";
}
async function postfach(page, titel) {
  await ansicht(page, "postfach");
  if (!(await klick(page, { titel }))) return `bouton « ${titel} » introuvable`;
  await sleep(1800);
  return (await da(page, ".phc-panel", 8000)) || "le panneau ne s'ouvre pas";
}
async function kontrolle(page) {
  const p = await postfach(page, "Baustellenkontrolle für diese Baustelle vorbereiten");
  if (p !== true) return p;
  await klick(page, { sel: '[data-testid="kvb-tag-0"]' });
  await sleep(600);
  return true;
}

export const SCHIRME = [
  { id: "zeiterfassung", titel: "Zeiterfassung (Durchführung)", porte: "KOMMUNIKATION › Durchführung › Zeiterfassung",
    oeffnen: async (p) => { await ansicht(p, "durchfuehrung"); return (await klick(p, { text: "Zeiterfassung" })) || "volet « Zeiterfassung » introuvable"; } },
  { id: "buero-kalender", titel: "Büro · Monatskalender", porte: "LOHN › Büro › Monatskalender",
    oeffnen: async (p) => {
      for (const v of ["lohnmonat", "lohnauto", "lohn"]) {
        await ansicht(p, v);
        if (await klick(p, { text: "Büro" })) { await sleep(900); if (await klick(p, { text: "Monatskalender" })) return true; }
      }
      return "« Büro › Monatskalender » introuvable dans Lohn-Monat, Lohn (automatisch) et Lohnabrechnungen";
    } },
  { id: "akte", titel: "Akte", porte: "Baustellen-Postfach › Akte dieser Baustelle öffnen",
    oeffnen: (p) => postfach(p, "Akte dieser Baustelle öffnen") },
  { id: "dokument-ansicht", titel: "Dokument-Ansicht (Kontrollbogen rangé)", porte: "Postfach › Kontrolle vorbereiten › Kontrollbogen vorbereiten › Version 1",
    oeffnen: async (p) => {
      const k = await kontrolle(p);
      if (k !== true) return k;
      if (!(await klick(p, { text: "Kontrollbogen vorbereiten", in: ".phc-panel" }))) return "« Kontrollbogen vorbereiten » introuvable";
      await sleep(1800);
      if (!(await klick(p, { anker: "dokument.version-oeffnen" }))) return "la version rangée ne s'ouvre pas";
      await sleep(1800);
      return (await da(p, '[data-anker="dokument.schirm"]', 6000)) || "la Dokument-Ansicht ne s'ouvre pas";
    }, ziel: { anker: "dokument.unterschriften" } },
  { id: "baustellen-checkliste", titel: "Baustellen-Checkliste", porte: "Postfach › Baustellen-Checkliste dieser Akte öffnen",
    oeffnen: (p) => postfach(p, "Baustellen-Checkliste dieser Akte öffnen") },
  { id: "kontrolle-vorbereiten", titel: "Kontrolle vorbereiten", porte: "Postfach › Baustellenkontrolle für diese Baustelle vorbereiten",
    oeffnen: kontrolle },
  { id: "lnw-vorbereitung", titel: "LNW-Vorbereitung", porte: "PLANUNG › Leistungsnachweise › LNW-Vorbereitung",
    oeffnen: async (p) => { await ansicht(p, "ln"); return (await klick(p, { text: "LNW-Vorbereitung" })) || "onglet « LNW-Vorbereitung » introuvable"; } },
  { id: "kunden", titel: "Kunden · LNW-Typ, Rollencodes, Periodizität", porte: "VERWALTUNG › Stammdaten › KUNDEN",
    oeffnen: async (p) => {
      await ansicht(p, "stamm");
      await klick(p, { text: "Kunden — LNW-Typ" });
      await sleep(700);
      return (await zeigen(p, { text: "LNW-Typ" })) || "section « KUNDEN » introuvable";
    }, ziel: { text: "LNW-Typ" } },
  { id: "import-vorschau", titel: "Import-Vorschau", porte: "PLANUNG › Wochenplan › Excel laden › un classeur",
    oeffnen: async () => "non photographié : il faut un classeur Excel de Dispo, et le dépôt n'en porte aucun (les classeurs réels contiennent des données personnelles)" },
  { id: "schicht-detail", titel: "Schicht-Detail", porte: "PLANUNG › Wochenplan › cellule › Schicht-Details",
    oeffnen: schichtDetail },
  { id: "nachweis-panel", titel: "Nachweis dieser Schicht (Status setzen, 262)", porte: "Schicht-Detail › Nachweis dieser Schicht",
    oeffnen: async (p) => {
      const s = await schichtDetail(p);
      if (s !== true) return s;
      return (await zeigen(p, { text: "Nachweis dieser Schicht" })) || "section « Nachweis dieser Schicht » introuvable";
    }, ziel: { text: "Nachweis dieser Schicht" } },
  // 01.10.2026 . clause 311 . LES TROIS SECTIONS DU NACHWEIS, ecrites par la
  // fenetre 6 et reprises telles quelles.
  //
  // ELLES OUVRENT LE DEPLIANT AVANT DE PHOTOGRAPHIER, et c est tout l objet
  // de ces trois lignes : ces sections sont des <details> FERMES par defaut.
  // Viser leur ancre sans les ouvrir photographie un titre replie, et le
  // registre inscrit un vert. La premiere passe de la fenetre 6 l a fait : un
  // cliche qui vise une section repliee est VERT et ne montre RIEN. C est le
  // meme piege que celui de la fenetre 2 sur la mesure (un <details> ferme
  // rend des rectangles d une mise en page jamais faite), vu du cote de
  // l image au lieu du cote du nombre.
  ...["nw-team", "nw-vorschau", "nw-material"].map((anker) => ({
    id: "nachweis-" + anker.slice(3),
    titel: "Nachweis . " + anker.slice(3),
    porte: "Schicht-Detail > Nachweis dieser Schicht > " + anker.slice(3),
    oeffnen: async (p) => {
      const s = await schichtDetail(p);
      if (s !== true) return s;
      await p.evaluate((a) => {
        const d = document.querySelector('details[data-anker="' + a + '"]');
        if (d) d.open = true;
      }, anker);
      await sleep(400);
      return (await zeigen(p, { anker })) || ("section " + anker + " introuvable");
    },
    ziel: { anker },
  })),
  { id: "wochenplan-zelle-zusatz", titel: "Wochenplan · la bande du Zusatz", porte: "PLANUNG › Wochenplan › une cellule",
    oeffnen: zelleOeffnen, ziel: { anker: "wochenplan.zelle.zusatz" } },
  { id: "wochenplan-material", titel: "Wochenplan · Material de la cellule", porte: "PLANUNG › Wochenplan › une cellule › Material",
    oeffnen: zelleOeffnen, ziel: { text: "Material" } },
  { id: "stammdaten-kombinationen", titel: "Stammdaten · Kombinationen", porte: "VERWALTUNG › Stammdaten › KOMBINATIONEN",
    oeffnen: async (p) => {
      await ansicht(p, "stamm");
      await klick(p, { text: "Kombinationen" });
      await sleep(700);
      return (await zeigen(p, { text: "Kombinationen" })) || "section « KOMBINATIONEN » introuvable";
    }, ziel: { text: "Kombinationen" } },
  // Le tiroir change de forme avec la largeur : il s'ouvre à chacune. Là où
  // le menu est une barre latérale fixe, il n'y a pas de ☰ à presser, et la
  // barre elle-même est le sujet du cliché.
  { id: "menue", titel: "Menü (Tiroir)", porte: "☰ depuis n'importe quel écran",
    oeffnen: async (p) => {
      await ansicht(p, "plan");
      // Le ☰ est .burger (aria-label « Menü ») ; au bureau il est caché et la
      // barre latérale, toujours là, est le sujet.
      if (await klick(p, { sel: "button.burger", visible: true })) await sleep(1200);
      return true;
    } },
  { id: "mobbar", titel: "Mobile Leiste", porte: "sous 430 px, n'importe quel écran", nurBreiten: [375],
    oeffnen: async (p) => { await ansicht(p, "plan"); return true; } },
  // La vue Mitarbeiter de la démo n'a pas le bouton « Hell / Dunkel », et en
  // démo l'app ne relit pas le réglage de l'appareil au chargement (le
  // chargement DEMO rend la main avant `applyUi`). Le thème se pose donc sur
  // la racine, comme `applyUi` le fait (`data-theme`), et la planche le dit.
  { id: "sakra-mappe", titel: "Sakra-Mappe (vue Mitarbeiter, Heute)", porte: "vue Mitarbeiter › Heute", suche: "?dev=ma&mid=arvid-brachfeld",
    themaDirekt: true,
    notiz: "Thème posé sur la racine (data-theme), comme applyUi : la vue Mitarbeiter de la démo n'a pas de bouton « Hell / Dunkel ».",
    oeffnen: async (p) => {
      // Au premier lancement, l'accueil « Bienvenue » recouvre la Mappe : il
      // se ferme par son « plus tard » (Fabian lit l'app en français).
      if (!(await klick(p, { text: "plus tard" }))) await klick(p, { text: "später" });
      await sleep(900);
      await klick(p, { text: "Heute" });
      await sleep(900);
      return (await da(p, ".sakra-mappe, [data-anker^=\"sakra-mappe\"]", 5000)) || "la Sakra-Mappe ne se montre pas sous ?dev=ma (vue MA de démo)";
    } },
  { id: "bericht-leser", titel: "Bericht-Leser", porte: "GESCHÄFTSFÜHRUNG › Berichte › un rapport",
    // Un rapport s'ouvre par son « 📖 Lesen » (GfCockpit.jsx), et le lecteur
    // prend alors la page (data-anker bericht-leser).
    oeffnen: async (p) => {
      for (const v of ["berichte", "gfcockpit"]) {
        await ansicht(p, v);
        if (await klick(p, { sel: "button.linkbtn", text: "Lesen" })) {
          await sleep(1200);
          if (await da(p, '[data-anker="bericht-leser"]', 5000)) return true;
        }
      }
      return "aucun « Lesen » dans Berichte ni dans le Zahlen-Cockpit de la démo";
    } },
  { id: "wirtschaft", titel: "Wirtschaft (E1)", porte: "STATISTIK › Wirtschaft",
    oeffnen: async (p) => (await ansicht(p, "defizit")) || "vue « Wirtschaft » introuvable" },
  { id: "unterkunft-entscheidung", titel: "Unterkunft · Entscheidung (F2)", porte: "UNTERKUNFT › Entscheidung",
    // L'onglet se cherche DANS le contenu : ailleurs, « Entscheidungen » est
    // aussi une entrée du menu, et le premier essai y était parti.
    oeffnen: async (p) => { await ansicht(p, "unterkunft"); return (await klick(p, { text: "Entscheidung", in: ".content" })) || "onglet « Entscheidung » introuvable"; } },
  // 01.10.2026 . clause 311 . les deux ecrans de la fenetre 3 qui manquaient.
  { id: "datencenter", titel: "Datencenter", porte: "PLANUNG › Datencenter",
    oeffnen: async (p) => {
      await ansicht(p, "datencenter");
      return (await da(p, '[data-anker="datencenter.schirm"], .kf-lt .sec-h', 8000)) || "le Datencenter ne s'ouvre pas";
    } },
  { id: "pflichten-deckung", titel: "Pflichten und Deckung (Unterlagenkasten)", porte: "PERSONAL & KOSTEN › Dokumente & Scheine › Unterlagenkasten › un Mitarbeiter",
    // Le tiroir se choisit dans le `<select>` de l en-tete (S21 : aucune
    // personne par defaut). React lit le changement par le setter natif.
    oeffnen: async (p) => {
      await ansicht(p, "dokumente");
      const ok = await p.evaluate(() => {
        const s = [...document.querySelectorAll("select")]
          .find((x) => x.options.length > 1 && /Mitarbeiter w/.test(x.options[0].text));
        if (!s) return false;
        const set = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
        set.call(s, s.options[1].value);
        s.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      });
      if (!ok) return "le choix du Mitarbeiter est introuvable dans le Unterlagenkasten";
      await sleep(1200);
      return (await da(p, '[data-anker="pflichten.deckung"]', 8000)) || "la lecture « Deckung » ne s'affiche pas";
    }, ziel: { anker: "pflichten.deckung" },
    // LES TYPES DE PIECES D UNE PERSONNE SONT DES DONNEES : « Aufenthaltstitel »
    // ou « Arbeitserlaubnis » sur la ligne d un homme dit son statut de sejour
    // (regle des captures du 10.09). Le mot entier est remplace, ou qu il
    // soit dans la page, et la ligne garde sa place.
    vorKnipsen: async (p) => p.evaluate(() => {
      const RE = /\S*(aufenthalt|arbeitserlaubnis)\S*/gi;
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let k, n = 0;
      while ((k = w.nextNode())) { if (RE.test(k.nodeValue)) { k.nodeValue = k.nodeValue.replace(RE, "Nachweis ···"); n++; } RE.lastIndex = 0; }
      document.querySelectorAll("option").forEach((o) => { if (RE.test(o.text)) { o.text = o.text.replace(RE, "Nachweis ···"); n++; } RE.lastIndex = 0; });
      return n;
    }) },
];

// ------------------------------------------------------------
//  LA CAMPAGNE
// ------------------------------------------------------------
/** Un cliché : le masque, le contrôle du texte visible, puis l'image — ou
 *  la raison pour laquelle elle n'est pas écrite. */
async function knipsen(page, s, b, t, eintrag) {
  await sleep(350);
  await page.evaluate(() => document.body.classList.add("shot"));
  await maskieren(page);
  // 01.10.2026 . clause 311 . LES NOMS DE PERSONNES REELLES, qui ne sont PAS
  // couverts par le masque de la maison : `maskieren.mjs` vide les colonnes
  // sensibles (« gemeldet als », « abgerechnet »), il ne touche pas aux noms.
  // Or `src/lib/demoData.js` en porte CINQ qui sont reels, et une capture de
  // la campagne les a montres le 01.10 dans le tableau « Team des Tages ».
  //
  // Il est pose ICI et non laisse a l appelant, parce qu un masque qu il faut
  // penser a poser sera oublie : il se remet apres CHAQUE navigation, et une
  // seule photo prise avant lui suffit a mettre un nom dans l histoire du
  // depot, ou il reste meme apres remplacement du fichier.
  const remplaces = await page.evaluate(NAMEN_MASKE);
  if (remplaces > 0) eintrag.maskiert = (eintrag.maskiert || 0) + remplaces;
  // Le masque propre a un ecran, quand il en a un (clause 311).
  if (s.vorKnipsen) eintrag.maskeEcran = await s.vorKnipsen(page);
  const r = await reste(page);
  const datei = `${s.id}_${b.w}_${t.name}.png`;
  if (r.length) {
    eintrag.bilder.push({ datei: null, breite: b.w, thema: t.name, verworfen: `motif encore visible : ${r.join(", ")}` });
    console.log(`  ✗ ${datei} — motif visible : ${r.join(", ")}`);
  } else {
    const buf = await page.screenshot({ type: "png" });
    writeFileSync(resolve(OUT, datei), buf);
    eintrag.bilder.push({ datei, breite: b.w, thema: t.name, octets: buf.length });
    console.log(`  ✓ ${datei} (${Math.round(buf.length / 1024)} Ko)`);
  }
  await page.evaluate(() => document.body.classList.remove("shot"));
}

async function main() {
  if (NUR_PLANCHE) {
    const j = JSON.parse(readFileSync(resolve(OUT, "revue.json"), "utf8"));
    writeFileSync(resolve(OUT, "index.html"), planche(j.schirme));
    console.log(`planche refaite : ${j.schirme.length} écrans, ${Object.keys(BEFUNDE).length} constats`);
    return;
  }
  if (!CHROME) { console.error("Chrome introuvable — renseignez CHROME_PATH."); process.exit(1); }
  mkdirSync(OUT, { recursive: true });
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: "new",
    args: ["--hide-scrollbars", "--font-render-hinting=none"],
    defaultViewport: { width: 1280, height: 860, deviceScaleFactor: 1 },
  });
  const journal = [];
  try {
    for (const s of SCHIRME) {
      if (NUR && !NUR.includes(s.id)) continue;
      const eintrag = { id: s.id, titel: s.titel, porte: s.porte, bilder: [], hinweis: null, notiz: s.notiz || null };
      journal.push(eintrag);
      const breiten = BREITEN.filter((b) => !s.nurBreiten || s.nurBreiten.includes(b.w));
      const page = await browser.newPage();
      page.on("dialog", (d) => d.dismiss().catch(() => {}));
      // Une vue qui entre en fondu, photographiée trop tôt, paraît délavée
      // (vu à l'essai : « Entscheidungen » à 350 ms). Le mouvement réduit et
      // une attente après l'ouverture montrent l'écran tel qu'il se lit.
      await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      try {
        // CHAQUE LARGEUR CHARGE L'APP À NEUF. Un téléphone ouvre l'app à sa
        // largeur ; il ne la reçoit pas redimensionnée d'un bureau. Un
        // composant qui mesure sa place au montage se montre donc tel qu'il
        // est vraiment, et un défaut de la largeur ne se cache pas derrière
        // l'état d'une autre.
        for (const b of breiten) {
          await page.setViewport({ width: b.w, height: b.h, deviceScaleFactor: b.dpr });
          await demo(page, s.suche || "?dev=dispo");
          await thema(page, "light");
          const offen = await s.oeffnen(page, b.w);
          if (offen !== true) { eintrag.hinweis = `${b.w} px : ${offen}`; break; }
          if (s.ziel) await zeigen(page, s.ziel);
          await sleep(900);
          for (const t of THEMEN) {
            if (s.themaDirekt) {
              await page.evaluate((a) => { document.documentElement.dataset.theme = a; }, t.attr);
            } else if (!(await thema(page, t.attr))) { eintrag.hinweis = `thème ${t.name} non posé`; continue; }
            await knipsen(page, s, b, t, eintrag);
          }
          if (s.themaDirekt) await page.evaluate(() => { document.documentElement.dataset.theme = "light"; });
          await thema(page, "light");
        }
      } catch (e) {
        eintrag.hinweis = "erreur : " + String((e && e.message) || e).slice(0, 200);
      } finally {
        await page.close().catch(() => {});
      }
      console.log(`${eintrag.hinweis ? "•" : "="} ${s.id}${eintrag.hinweis ? " — " + eintrag.hinweis : ""}`);
    }
  } finally {
    await browser.close().catch(() => {});
  }
  // Une reprise partielle REMPLACE ses écrans dans le journal existant, dans
  // l'ordre de la liste : elle n'efface pas les autres.
  let alle = journal;
  const pfad = resolve(OUT, "revue.json");
  if (NUR && existsSync(pfad)) {
    const alt = JSON.parse(readFileSync(pfad, "utf8")).schirme || [];
    const neu = new Map(journal.map((e) => [e.id, e]));
    const altMap = new Map(alt.map((e) => [e.id, e]));
    alle = SCHIRME.map((s) => neu.get(s.id) || altMap.get(s.id)).filter(Boolean);
  }
  writeFileSync(pfad, JSON.stringify({ erzeugt: new Date().toISOString(), basis: BASE, schirme: alle }, null, 2));
  writeFileSync(resolve(OUT, "index.html"), planche(alle));
  const fehlend = alle.filter((e) => e.hinweis).length;
  console.log(`\n${alle.length} écrans, ${alle.reduce((n, e) => n + e.bilder.filter((b) => b.datei).length, 0)} clichés, ${fehlend} notés sans cliché complet.`);
}

/** La planche : une ligne par écran, ses clichés rangés par largeur et thème. */
function planche(journal) {
  const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const zeilen = journal.map((e0) => {
    // Le titre et la porte viennent de la liste en vigueur, pas d'un ancien
    // journal : une planche refaite dit les noms d'aujourd'hui.
    const s = SCHIRME.find((x) => x.id === e0.id);
    const e = s ? { ...e0, titel: s.titel, porte: s.porte, notiz: s.notiz || e0.notiz } : e0;
    const bilder = e.bilder.map((b) => b.datei
      ? `<figure><a href="${b.datei}"><img src="${b.datei}" alt="${esc(e.titel)} · ${b.breite} px · ${b.thema}" loading="lazy"></a><figcaption>${b.breite} px · ${b.thema}</figcaption></figure>`
      : `<figure class="leer"><figcaption>${b.breite} px · ${b.thema} — ${esc(b.verworfen)}</figcaption></figure>`).join("");
    const befunde = (BEFUNDE[e.id] || []).map((b) => `<li>${esc(b)}</li>`).join("");
    return `<section id="${e.id}"><h2>${esc(e.titel)}</h2><p class="porte">${esc(e.porte)}</p>`
      + (e.hinweis ? `<p class="hinweis">${esc(e.hinweis)}</p>` : "")
      + (e.notiz ? `<p class="porte">${esc(e.notiz)}</p>` : "")
      + (befunde ? `<ul class="befund">${befunde}</ul>` : "")
      + `<div class="bilder">${bilder}</div></section>`;
  }).join("\n");
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Revue premium 30.09</title>
<style>
:root{--ink:#1A2738;--muted:#5F656F;--line:#EAE5DB;--paper:#FAF8F4;--card:#fff;--warn:#8A5119}
@media (prefers-color-scheme:dark){:root{--ink:#E8EAED;--muted:#A9B0B8;--line:#2A3645;--paper:#0C1826;--card:#13233A;--warn:#E4C98D}}
body{margin:0;padding:24px 16px;background:var(--paper);color:var(--ink);font-family:Inter,system-ui,sans-serif}
h1{font-size:22px;margin:0 0 4px}.sub{color:var(--muted);margin:0 0 24px}
section{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;margin:0 0 20px}
h2{font-size:17px;margin:0 0 4px}.porte{color:var(--muted);font-size:13px;margin:0 0 12px}
.hinweis{color:var(--warn);font-size:13px;margin:0 0 12px}
.bilder{display:flex;flex-wrap:wrap;gap:12px}figure{margin:0;flex:0 0 auto}
img{display:block;max-height:320px;width:auto;max-width:100%;border:1px solid var(--line);border-radius:8px}
figcaption{font-size:12px;color:var(--muted);margin-top:4px}.leer figcaption{color:var(--warn)}
.befund{margin:0 0 12px;padding-left:18px;font-size:13px;color:var(--warn)}.befund li{margin:2px 0}
</style></head><body>
<h1>Revue premium : les écrans nés depuis le 28.09</h1>
<p class="sub">Démo locale (?dev=dispo), données inventées, masquage de la maison appliqué. 1280 · 768 · 375 px, clair et sombre.</p>
<ul class="befund">${ALLGEMEIN.map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
${zeilen}
</body></html>`;
}

// 01.10.2026 . clause 311 . le script se LANCE quand on l appelle, et se
// laisse IMPORTER sans rien photographier : la mesure du redessin
// (redesign-311-messen.mjs) reprend ses portes d ecran au lieu de les recopier.
export { demo, thema, zeigen, klick, da, ansicht, NAMEN_MASKE };
if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === resolve(process.argv[1]).toLowerCase()) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
