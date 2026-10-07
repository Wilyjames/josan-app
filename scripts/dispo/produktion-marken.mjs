// ============================================================
//  LES MARQUES DE LA PRODUCTION — EST-CE QUE LE MONDE EN LIGNE PORTE
//  VRAIMENT CE QUE LE SOCLE PORTE ?
//
//  POURQUOI CE FICHIER EXISTE. La recette `kw41-42-abnahme.mjs` prouve que la
//  SOURCE lit bien le classeur : elle importe `src/lib/dispoImport.js` depuis
//  le disque. Elle ne dit RIEN de ce que la production sert. Or les deux
//  conditions du feu vert de la clause 377 portent justement sur la
//  production :
//    ① elle sert la grille en lignes (`wm-zeilen`) ;
//    ② elle sert le lecteur corrigé de la clause 397.
//  Un correctif non déployé n'existe pas, et « le socle est vert » n'est pas
//  « la production est vraie ». Ce script mesure donc le monde servi, pas le
//  disque.
//
//  COMMENT. Il lit la page, y trouve les morceaux de script, les télécharge et
//  cherche les marques dans leur texte. Un empaquetage minifié garde les
//  LITTÉRAUX de chaîne (« ATWS BED », « shareId », « wm-zeilen ») ; il renomme
//  les variables, donc aucune marque ne porte sur un nom de variable.
//
//  CE QU'IL NE FAIT PAS. Aucune session, aucun compte, aucune écriture : les
//  fichiers d'un empaquetage sont publics et se lisent sans s'authentifier.
//
//  USAGE
//    node scripts/dispo/produktion-marken.mjs
//    node scripts/dispo/produktion-marken.mjs https://staging.josan-cockpit.de
//
//  Code de sortie : 0 si TOUTES les marques sont là, 1 s'il en manque (avec
//  son motif), 2 si la page n'a pas pu être lue.
//
//  ET LE PIÈGE DU BORD. Après un déploiement, rien ne dit vrai tout de suite :
//  le bord sert encore l'ancien pendant quelques minutes, et le service worker
//  d'un onglet déjà ouvert plus longtemps. Un refus de ce script dans les
//  quatre premières minutes ne prouve pas un déploiement manqué — il faut
//  attendre et rejouer. C'est écrit ici parce que c'est exactement le moment où
//  on le jouera.
// ============================================================
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const BASIS_PAR_DEFAUT = "https://josan-cockpit.de";

//  Chaque marque dit CE QU'ELLE PROUVE, pas seulement ce qu'elle cherche : un
//  contrôle dont on ne sait plus ce qu'il garantit finit par être supprimé
//  comme du bruit.
const MARKEN = [
  {
    cle: "wm-zeilen",
    text: "wm-zeilen",
    beweist: "la grille en lignes des clauses 374 à 379 : une Baustelle tient une seule horizontale",
    bedingung: "① du feu vert de la clause 377",
  },
  {
    cle: "atws-bed",
    text: "ATWS BED",
    beweist: "la table de lecture de la Dispo après le renommage des sigles (BE → BAE, ATWS B → ATWS BED)",
    bedingung: "② du feu vert, partie sigles",
  },
  {
    cle: "rolle-ohne-funktion",
    text: "rolle-ohne-funktion",
    beweist: "le lecteur corrigé fait entrer une personne dont le mot n'est pas une fonction (« Fahrer », « Scheibensteller ? ») au lieu de la perdre",
    bedingung: "② du feu vert, clause 397",
  },
];

//  UNE MARQUE QUI EST TOUJOURS LÀ NE PROUVE RIEN, ET J'AI FAILLI IMPORTER
//  SUR LA FOI D'UNE TELLE MARQUE.
//
//  07.10.2026 : ma première marque pour le lecteur corrigé était « shareId ».
//  Elle est sortie « da » sur une production qui ne porte PAS le correctif.
//  Cause : `shareId` est un champ du Kasten depuis toujours, présent dans
//  trente-six fichiers de la maison et dans huit morceaux servis. Le contrôle
//  ne pouvait donc répondre que « oui », et il m'aurait fait conclure que la
//  condition ② était remplie — donc importer dans un monde au lecteur cassé,
//  ce que toute cette procédure existe pour empêcher.
//
//  Les trois marques retenues n'existent QUE dans `dispoImport.js`
//  (`rolle-ohne-funktion`, et pour mémoire `funktion-mit-zusatz`,
//  « art de arbeit »), et `ATWS BED` que dans sa table de sigles. La règle
//  qui en sort : une marque se choisit en vérifiant d'abord qu'elle est
//  ABSENTE là où le correctif est absent. Une marque qu'on n'a jamais vue
//  manquer ne mesure rien.

const hole = async (url) => {
  const r = await fetch(url, { redirect: "follow" });
  if (!r.ok) throw new Error(`${r.status} ${r.statusText} sur ${url}`);
  return r.text();
};

async function main() {
  const basis = (process.argv[2] || BASIS_PAR_DEFAUT).replace(/\/+$/, "");
  let seite;
  try {
    seite = await hole(`${basis}/`);
  } catch (e) {
    console.error(`REFUS : la page n'a pas pu être lue.\n  ${basis}/\n  ${e && e.message ? e.message : e}`);
    process.exit(2);
  }

  //  LA PAGE NE NOMME PAS L'APPLICATION, ET CE SCRIPT A FAILLI REFUSER UN
  //  DÉPLOIEMENT CORRECT À CAUSE DE CELA.
  //
  //  07.10.2026, mesuré : `josan-cockpit.de` ne nomme que SIX morceaux dans sa
  //  page (`index`, le runtime, l'aide au préchargement, `i18n`, `storage`,
  //  `dates`). `App-*.js`, celui qui porte `wm-zeilen`, n'y est PAS : il est
  //  chargé plus tard par un `import()`. Une première version de ce script
  //  s'arrêtait aux six et aurait annoncé « marques absentes » sur une
  //  production parfaitement déployée — un refus au motif faux, le troisième
  //  de la journée, et celui-ci aurait fait annuler un import légitime.
  //
  //  On suit donc la CHAÎNE : chaque morceau lu nomme à son tour les suivants,
  //  et on avance jusqu'à ce qu'aucun nom nouveau n'apparaisse. Le plafond
  //  n'est pas une optimisation, c'est un garde : s'il est atteint, la lecture
  //  est INCOMPLÈTE et ne peut pas prononcer une absence.
  const PLAFOND = 240;
  const ausSeite = [...new Set([...seite.matchAll(/(?:src|href)\s*=\s*["']([^"']+\.js)["']/g)].map((m) => m[1]))];
  if (!ausSeite.length) {
    console.error([
      "REFUS : la page ne nomme aucun morceau de script.",
      "  Soit le bord a servi autre chose que l'application (une page d'erreur,",
      "  une redirection), soit la forme de la page a changé. Les marques ne",
      "  sont PAS cherchées : sur zéro morceau, elles manqueraient toutes.",
    ].join("\n"));
    process.exit(2);
  }

  const volleUrl = (p) => (p.startsWith("http") ? p : `${basis}${p.startsWith("/") ? "" : "/"}${p}`);
  const stuecke = [];
  const gesehen = new Set();
  const warteschlange = ausSeite.map(volleUrl);
  let abgeschnitten = false;

  while (warteschlange.length) {
    if (stuecke.length >= PLAFOND) { abgeschnitten = true; break; }
    const url = warteschlange.shift();
    if (gesehen.has(url)) continue;
    gesehen.add(url);
    let text = "", fehler = null;
    try { text = await hole(url); }
    catch (e) {
      //  Un morceau illisible est DIT et n'est pas compté comme une absence de
      //  marque : ce n'est pas la même panne.
      fehler = e && e.message ? e.message : String(e);
    }
    stuecke.push({ url, text, ...(fehler ? { fehler } : {}) });
    //  Les morceaux suivants se nomment dans le texte, sous la forme que
    //  l'empaqueteur écrit : « assets/App-xxxx.js », avec ou sans barre de
    //  tête. On ne suit que les noms du MÊME dossier d'assets : un script
    //  étranger n'a pas à être téléchargé.
    for (const m of text.matchAll(/["'`]([./]*assets\/[A-Za-z0-9._-]+\.js)["'`]/g)) {
      const u = volleUrl(`/${m[1].replace(/^[./]+/, "")}`);
      if (!gesehen.has(u)) warteschlange.push(u);
    }
  }
  const unlesbar = stuecke.filter((s) => s.fehler);

  const gefunden = {}, fehlen = [];
  for (const m of MARKEN) {
    const traeger = stuecke.filter((s) => s.text.includes(m.text)).map((s) => s.url);
    if (traeger.length) gefunden[m.cle] = { ...m, traeger };
    else fehlen.push(m);
  }

  //  UNE LECTURE INCOMPLÈTE NE PRONONCE PAS UNE ABSENCE. Si le plafond a été
  //  atteint, ou si un morceau n'a pas pu être lu, une marque « absente » peut
  //  simplement vivre dans ce qu'on n'a pas lu. Le script s'arrête et le dit,
  //  au lieu de conclure.
  if (fehlen.length && (abgeschnitten || unlesbar.length)) {
    console.error([
      "REFUS DE CONCLURE : des marques manquent, mais la lecture est incomplète.",
      `  morceaux lus : ${stuecke.length}${abgeschnitten ? ` (plafond ${PLAFOND} atteint)` : ""}`,
      ...(unlesbar.length ? [`  morceaux illisibles : ${unlesbar.length}`, ...unlesbar.slice(0, 5).map((s) => `    ${s.url} — ${s.fehler}`)] : []),
      `  marques non trouvées : ${fehlen.map((f) => f.cle).join(", ")}`,
      "  Elles peuvent vivre dans un morceau non lu. Relever le plafond ou",
      "  régler l'accès, puis rejouer. Aucune absence n'est prononcée ici.",
    ].join("\n"));
    process.exit(2);
  }

  const bericht = {
    was: "Clause 377 — les marques du monde servi",
    wann: new Date().toISOString(),
    basis,
    stuecke: stuecke.length,
    abgeschnitten,
    unlesbar: unlesbar.map((s) => ({ url: s.url, fehler: s.fehler })),
    gefunden, fehlen,
    verdikt: fehlen.length ? "nicht bereit" : "bereit",
    grund: fehlen.length
      ? `marques absentes : ${fehlen.map((f) => f.cle).join(", ")} — ${fehlen.map((f) => f.bedingung).join(" ; ")}`
      : "",
  };

  const ziel = resolve(process.cwd(), `docs/AUTOPILOT/CLAUSE-377-MARKEN-${bericht.wann.replace(/[:.]/g, "-")}.json`);
  mkdirSync(dirname(ziel), { recursive: true });
  writeFileSync(ziel, JSON.stringify(bericht, null, 2), "utf8");

  console.log(JSON.stringify({
    verdikt: bericht.verdikt, grund: bericht.grund, basis,
    stuecke: stuecke.length, unlesbar: bericht.unlesbar.length,
    marken: Object.fromEntries(MARKEN.map((m) => [m.cle, gefunden[m.cle] ? "da" : "fehlt"])),
    bericht: ziel,
  }, null, 2));

  if (fehlen.length) {
    console.error([
      "",
      "RAPPEL AVANT DE CONCLURE : après un déploiement, le bord sert encore",
      "l'ancien pendant quelques minutes. Attendre au moins quatre minutes et",
      "rejouer avant d'appeler cela un déploiement manqué.",
    ].join("\n"));
  }
  process.exit(fehlen.length ? 1 : 0);
}

main();
