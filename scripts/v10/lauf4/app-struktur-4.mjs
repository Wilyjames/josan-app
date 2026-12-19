// ============================================================
//  LAUF 4 · L'INVENTAIRE DE L'APP, RELU SUR LE CODE D'AUJOURD'HUI
//  (Wortlaut 540 : « tout est rejoué deux fois, au banc et à l'écran » ;
//  concept docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §2).
//
//  POURQUOI UNE VERSION 4. L'outil du LAUF 3 (scripts/v10/kampagne/
//  app-struktur.mjs, 1 415 éléments le 08.10) lisait l'app comme elle était
//  le 08.10. Relu le 11.10 sur le code d'aujourd'hui (clause 546 : le code
//  d'aujourd'hui fait foi), il se trompe en quatre endroits, mesurés :
//    1. Les libellés du menu : il cherchait `id:"…"` dans NAVG, qui est
//       écrit en tableaux `["plan","Wochenplan",I.plan]` ; aucune vue n'avait
//       son libellé ni son groupe de menu.
//    2. Les « onglets du Mitarbeiter » : il prenait chaque `tab==="…"`
//       d'App.jsx. Sur 15, sept seulement sont la barre de l'app Mitarbeiter
//       (heute, plan, stunden, chat, material, antr, profil) ; six sont les
//       onglets de « Kosten & Erlöse » (FinanzenView) et deux le choix
//       Mitarbeiter ou Dispo de l'écran d'accueil (Login).
//    3. Les composants : il ne lisait que src/modules. Les 23 composants
//       partagés de src/components (SignaturPad, DokumentLeser, SitzungsWache…),
//       l'écran de connexion (src/AuthGate.jsx) et les 65 composants posés
//       dans src/legacy/App.jsx (Dispo, PlanEdit, LohnMonatView, MaPlan…)
//       n'y étaient pas.
//    4. Les clauses : toutes comptaient comme comportement. Le §2 (précision
//       2) sépare les clauses de PROCÉDURE, qui règlent la conduite du test
//       et ne décrivent pas l'app ; elles ne reçoivent pas de geste et leur
//       liste est tenue à part.
//
//  CE QU'IL LIT, chaque source dans le fichier qui la porte :
//    ansicht     src/lib/roles.js (DISPO_ALLOW, les profils qui voient la vue ;
//                « chefin » du code s'écrit « gf », comme dans le Drehbuch),
//                NAVG de src/legacy/App.jsx (libellé, groupe de menu), et les
//                onglets `tab==="…"` d'une vue, sous l'id « <vue>/<onglet> » ;
//    ma-tab      la barre de l'app Mitarbeiter (fonction MA d'App.jsx) ;
//    schirm-p5   src/diagnose/schirme-nach-abbildung.json (avec leurs ancres) ;
//    funktion    src/diagnose/seiten-abdeckung.json (avec leur ancre) ;
//    komponente  tout .jsx de src/modules et src/components hors bancs,
//                src/AuthGate.jsx, et les composants de haut niveau
//                d'App.jsx ; chacun avec les ancres `data-anker` qu'il porte
//                (une ancre bâtie « préfixe » + variable finit par « * ») ;
//    klausel     docs/ANFORDERUNGEN-WORTLAUT.md depuis la 195, avec leur
//                classe : verhalten, prozedur ou ersetzt (table KLAUSEL_URTEIL
//                ci-dessous, jugée le 11.10 clause par clause).
//
//  CE QU'IL NE FAIT PAS. Il ne dit pas si un élément est couvert : c'est le
//  travail de deckung-plan.mjs, qui lit les gestes. Il n'écrit rien d'autre
//  que son fichier, ne touche ni réseau ni base. Sa sortie ne porte aucune
//  heure de calcul : deux passages sur le même code donnent le même octet.
//
//  Usage :
//    node scripts/v10/lauf4/app-struktur-4.mjs            écrit le JSON, imprime le bilan
//    node scripts/v10/lauf4/app-struktur-4.mjs --pruefen  n'écrit rien, sort 1 si le fichier posé n'est plus à jour
//  Écrit docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json.
// ============================================================
import { gardeFs, importOhnePaie } from "../../paie-garde.mjs"; import fsRoh from "node:fs"; const fsG = gardeFs(fsRoh); const { readFileSync, readdirSync, statSync, writeFileSync, existsSync } = fsG;
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { eintragTitel } from "../../wortlaut-registre.mjs";

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const ZIEL = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "APP-STRUKTUR-LAUF-4.json");
export const LAUF3 = join(RACINE, "docs", "AUTOPILOT", "VT2609", "APP-STRUKTUR-LAUF-3.json");
/** La première clause inventoriée : la même que le LAUF 3, pour que les deux inventaires se comparent. */
export const ERSTE_KLAUSEL = 195;
/** L'ordre des familles dans le fichier. */
export const ARTEN = Object.freeze(["ansicht", "ma-tab", "schirm-p5", "funktion", "komponente", "klausel"]);

/** Le code nomme la Geschäftsführung « chefin » ; le Drehbuch et geste-schema.mjs disent « gf ». */
export const profilName = (p) => (p === "chefin" ? "gf" : p);
const lesen = (repo, p) => readFileSync(join(repo, p), "utf8").replace(/\r\n/g, "\n");
const nachId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const einmalig = (l) => [...new Set(l)].sort();

/** Une ancre est un nom simple : lettres, chiffres, points, tirets, soulignés. Un morceau de
 *  sélecteur (`${a}`, `' + anker + '`) n'en est pas une. */
const ANKER = /^[A-Za-z0-9][A-Za-z0-9._\-]*$/;
/** Les ancres qu'un morceau de code porte : littérales, les deux branches d'un ternaire littéral,
 *  ou un préfixe bâti suivi de « * ». Un sélecteur `[data-anker="…"]` n'est pas une ancre portée. */
export function ankerAus(code) {
  const a = new Set();
  const nimm = (x) => { if (x && ANKER.test(x)) a.add(x); };
  const nimmPraefix = (x) => { if (x && /^[A-Za-z0-9][A-Za-z0-9._\-]*$/.test(x)) a.add(x + "*"); };
  for (const m of code.matchAll(/(\[?)data-anker=(?:"([^"]+)"|\{"([^"]+)"\}|\{'([^']+)'\})/g)) if (!m[1]) nimm(m[2] || m[3] || m[4]);
  for (const m of code.matchAll(/data-anker=\{[^{}]*?\?\s*"([^"]+)"\s*:\s*"([^"]+)"\s*\}/g)) { nimm(m[1]); nimm(m[2]); }
  for (const m of code.matchAll(/data-anker=\{\s*["'`]([^"'`$]+)["'`]\s*\+/g)) nimmPraefix(m[1]);
  for (const m of code.matchAll(/data-anker=\{`([^`$]+)\$\{/g)) nimmPraefix(m[1]);
  for (const m of code.matchAll(/\banker="([^"]+)"/g)) nimm(m[1]);
  return [...a].sort();
}

/** Les composants de haut niveau d'App.jsx : nom, ligne de début, corps. Un composant commence à
 *  `function X(` (avec `export`, `export default`, `async`) et finit à sa première ligne `}` en
 *  colonne 0, ou au composant suivant : la racine `export default function App` est le sien, et
 *  ses ancres ne passent pas au composant qui la précède. */
export function appKomponenten(app) {
  const zeilen = app.split("\n");
  const starts = [];
  zeilen.forEach((z, i) => {
    const m = z.match(/^(?:export\s+(?:default\s+)?)?(?:async\s+)?function\s+([A-Z][A-Za-z0-9]*)\s*\(/);
    if (m) starts.push({ name: m[1], zeile: i + 1 });
  });
  return starts.map((s, k) => {
    const naechster = k + 1 < starts.length ? starts[k + 1].zeile - 1 : zeilen.length;
    let bis = naechster;
    if (!/}\s*;?\s*$/.test(zeilen[s.zeile - 1]) || /\{\s*$/.test(zeilen[s.zeile - 1]))
      for (let i = s.zeile; i < naechster; i++) if (/^}/.test(zeilen[i])) { bis = i + 1; break; }
    return { ...s, bis, code: zeilen.slice(s.zeile - 1, bis).join("\n") };
  });
}

/** Le composant qui contient une ligne donnée d'App.jsx. */
const wirtVon = (komps, zeile) => komps.find((k) => zeile >= k.zeile && zeile <= k.bis) || null;

export function inventar({ repo = RACINE, DISPO_ALLOW } = {}) {
  const app = lesen(repo, "src/legacy/App.jsx");
  const komps = appKomponenten(app);

  // ---- 1. Les vues du menu ----------------------------------------
  const navAnfang = app.indexOf("const NAVG=[");
  const navText = navAnfang >= 0 ? app.slice(navAnfang, app.indexOf("\n];", navAnfang) + 3) : "";
  const libelle = {}, gruppe = {};
  // Une ligne de NAVG par groupe : ["GRUPPE",[["id","Libellé",I.x],…]].
  for (const zeile of navText.split("\n")) {
    const g = zeile.match(/^\s*\["([^"]+)",\[\[/);
    if (!g) continue;
    for (const m of zeile.matchAll(/\["([a-z0-9_]+)","([^"]+)"/g)) { libelle[m[1]] = m[2]; gruppe[m[1]] = g[1]; }
  }
  // Les composants qu'une vue rend : après `{view==="x"&&` ou `{[…].includes(view)&&`, le premier
  // `<Composant` de la ligne ou des trois suivantes (un `<div data-anker…>` d'enveloppe est sauté).
  const sichtKomp = {};
  const appZeilen = app.split("\n");
  appZeilen.forEach((z, i) => {
    const bed = z.match(/\{\s*view===?"([a-z0-9_]+)"\s*&&/) || z.match(/\{\s*(\[[^\]]*\])\.includes\(view\)\s*&&/);
    if (!bed) return;
    const sichten = bed[1].startsWith("[") ? [...bed[1].matchAll(/"([a-z0-9_]+)"/g)].map((m) => m[1]) : [bed[1]];
    const rest = [z.slice(bed.index + bed[0].length), ...appZeilen.slice(i + 1, i + 4)].join("\n");
    const k = rest.match(/<([A-Z][A-Za-z0-9]*)/);
    if (k) for (const v of sichten) (sichtKomp[v] ||= new Set()).add(k[1]);
  });
  const kompSichten = {};
  for (const [v, s] of Object.entries(sichtKomp)) for (const k of s) (kompSichten[k] ||= new Set()).add(v);

  const ansichten = new Map();
  for (const [profil, liste] of Object.entries(DISPO_ALLOW)) for (const v of liste) {
    if (!ansichten.has(v)) ansichten.set(v, new Set());
    ansichten.get(v).add(profilName(profil));
  }

  // ---- 2. La barre de l'app Mitarbeiter ---------------------------
  const ma = komps.find((k) => k.name === "MA");
  const maTabs = [];
  if (ma) for (const m of ma.code.matchAll(/\["([a-z_]+)",tt\("([^"]+)"\),I\.[A-Za-z]+\]/g)) maTabs.push({ id: m[1], titel: `Mitarbeiter › ${m[2]}` });
  const maTabIds = new Set(maTabs.map((t) => t.id));

  // Les autres onglets `tab==="…"` d'App.jsx : rangés sous la vue qui les porte.
  const zeilen = app.split("\n");
  const unterTabs = new Map();
  zeilen.forEach((z, i) => {
    for (const m of z.matchAll(/\btab==="([a-z_]+)"/g)) {
      const w = wirtVon(komps, i + 1);
      const wirt = w ? w.name : "App";
      if ((wirt === "MA" || wirt.startsWith("Ma")) && maTabIds.has(m[1])) continue;
      const sichten = [...(kompSichten[wirt] || [])].sort();
      const traeger = sichten.length ? sichten : [wirt];
      for (const v of traeger) {
        const id = `${v}/${m[1]}`;
        if (!unterTabs.has(id)) unterTabs.set(id, { id, wirt, sicht: sichten.length ? v : null, tab: m[1] });
      }
    }
  });

  // ---- 3. et 4. Le registre P5 et la couverture --------------------
  const p5 = JSON.parse(lesen(repo, "src/diagnose/schirme-nach-abbildung.json"));
  const ab = JSON.parse(lesen(repo, "src/diagnose/seiten-abdeckung.json"));

  // ---- 5. Les composants ------------------------------------------
  const dateien = [];
  const gehen = (d) => {
    if (!existsSync(join(repo, d))) return;
    for (const f of readdirSync(join(repo, d)).sort()) {
      const p = d + "/" + f;
      if (statSync(join(repo, p)).isDirectory()) { if (f !== "__tests__") gehen(p); }
      else if (f.endsWith(".jsx") && !/\.test\.jsx$/.test(f)) dateien.push(p);
    }
  };
  gehen("src/modules");
  gehen("src/components");
  if (existsSync(join(repo, "src/AuthGate.jsx"))) dateien.push("src/AuthGate.jsx");

  // ---- 6. Les clauses ---------------------------------------------
  const reg = lesen(repo, "docs/ANFORDERUNGEN-WORTLAUT.md");
  const klauseln = [];
  const gesehen = new Set();
  for (const e of eintragTitel(reg)) {
    if (e.nummer < ERSTE_KLAUSEL) continue;
    const id = `${e.nummer}${e.zusatz}`.replace(" ", "");
    if (gesehen.has(id)) continue;
    gesehen.add(id);
    klauseln.push({ id, nr: e.nummer, titel: e.titel.replace(/\s+/g, " ").trim().slice(0, 220) });
  }

  // ---- Les éléments --------------------------------------------------
  const elemente = [
    ...[...ansichten.entries()].map(([v, profile]) => ({
      art: "ansicht", id: v, titel: libelle[v] || v, gruppe: gruppe[v] || null, profile: [...profile].sort(),
      komponenten: [...(sichtKomp[v] || [])].sort(),
    })),
    ...[...unterTabs.values()].map((t) => ({
      art: "ansicht", id: t.id, titel: `${t.sicht ? libelle[t.sicht] || t.sicht : t.wirt} › onglet ${t.tab}`,
      gruppe: t.sicht ? gruppe[t.sicht] || null : null,
      profile: t.sicht ? [...(ansichten.get(t.sicht) || [])].sort() : [],
      komponenten: [t.wirt], onglet: true,
    })),
    ...maTabs.map((t) => ({ art: "ma-tab", id: t.id, titel: t.titel, profile: ["mitarbeiter"], komponenten: ["MA"] })),
    ...p5.schirme.map((s) => ({
      art: "schirm-p5", id: s.id, titel: s.titel, profile: [...new Set((s.profile || []).map(profilName))].sort(), klausel: s.klausel || null,
      datei: s.datei || null, rezepte: (s.rezepte || []).length,
      anker: einmalig([...(s.anker || []), ...(s.tueren || []).flatMap((t) => t.anker || [])].map(String)),
      sichten: einmalig((s.tueren || []).map((t) => t.sicht).filter(Boolean)),
    })),
    ...ab.zeilen.map((z) => ({
      art: "funktion", id: z.szenario || z.funktion, titel: z.funktion, profile: [profilName(z.profil)], ergebnis: z.result,
      anker: z.anker || null,
    })),
    ...dateien.map((p) => {
      const name = p.split("/").pop().replace(/\.jsx$/, "");
      const teile = p.split("/");
      return { art: "komponente", id: p, titel: name, modul: teile[1] === "modules" ? teile[2] : teile[1], anker: ankerAus(lesen(repo, p)) };
    }),
    ...komps.map((k) => ({
      art: "komponente", id: `src/legacy/App.jsx#${k.name}`, titel: k.name, modul: "legacy", zeile: k.zeile,
      sichten: [...(kompSichten[k.name] || [])].sort(), anker: ankerAus(k.code),
    })),
    ...klauseln.map((k) => {
      const u = KLAUSEL_URTEIL[k.id];
      const klasse = u ? u.k : "verhalten";
      return {
        art: "klausel", id: k.id, titel: k.titel, klasse, beurteilt: !!u,
        ...(u && u.k === "prozedur" ? { motif: u.m } : {}),
        ...(u && u.k === "ersetzt" ? { motif: u.m, durch: u.durch } : {}),
        ...(u && u.k === "verhalten" && u.w ? { was: u.w } : {}),
      };
    }),
  ];
  elemente.sort((a, b) => ARTEN.indexOf(a.art) - ARTEN.indexOf(b.art) || nachId(a, b));

  // Les modules des portes, comme au LAUF 3.
  const gs = JSON.parse(lesen(repo, "src/diagnose/gate-sweep.json"));
  const portesParModule = {};
  for (const t of gs.tore || []) portesParModule[t.modul] = (portesParModule[t.modul] || 0) + 1;

  const zahl = (art, f = () => true) => elemente.filter((e) => e.art === art && f(e)).length;
  const kl = (k) => zahl("klausel", (e) => e.klasse === k);
  const summe = {
    elemente: elemente.length,
    ansicht: zahl("ansicht"), ansichtMenu: zahl("ansicht", (e) => !e.onglet), ansichtOnglet: zahl("ansicht", (e) => !!e.onglet),
    maTab: zahl("ma-tab"), schirmP5: zahl("schirm-p5"), funktion: zahl("funktion"),
    komponente: zahl("komponente"),
    komponenteModules: zahl("komponente", (e) => e.id.startsWith("src/modules/")),
    komponenteGeteilt: zahl("komponente", (e) => e.id.startsWith("src/components/") || e.id === "src/AuthGate.jsx"),
    komponenteApp: zahl("komponente", (e) => e.id.startsWith("src/legacy/App.jsx#")),
    klausel: zahl("klausel"), klauselVerhalten: kl("verhalten"), klauselProzedur: kl("prozedur"), klauselErsetzt: kl("ersetzt"),
    klauselNichtBeurteilt: zahl("klausel", (e) => !e.beurteilt),
    zuDecken: elemente.filter((e) => !(e.art === "klausel" && e.klasse !== "verhalten")).length,
    funktionErgebnis: ab.summe, portes: (gs.tore || []).length,
    portesSchreibend: (gs.tore || []).filter((t) => t.schreibend).length,
    portesLesend: (gs.tore || []).filter((t) => !t.schreibend).length,
    portesParModule,
  };
  return {
    _: "L'inventaire de l'app, relu sur le code d'aujourd'hui (scripts/v10/lauf4/app-struktur-4.mjs, LAUF 4, Wortlaut 540). Chaque élément est une chose à couvrir par un geste du Drehbuch, au banc et à l'écran, sauf les clauses de procédure et les clauses remplacées, tenues à part. deckung-plan.mjs le lit.",
    version: 4,
    quellen: {
      abdeckungErzeugt: ab.erzeugtAm, p5Erzeugt: p5.erzeugtAm, gateSweepErzeugt: gs.erzeugtAm,
      ersteKlausel: ERSTE_KLAUSEL, letzteKlausel: klauseln.length ? Math.max(...klauseln.map((k) => k.nr)) : null,
      urteilBis: URTEIL_BIS,
    },
    summe,
    elemente,
  };
}

/** Ce qui a changé d'un inventaire à l'autre, par famille : nombres, ids entrés, ids sortis. */
export function vergleich(alt, neu) {
  const aus = {};
  for (const art of ARTEN) {
    const a = new Set((alt.elemente || []).filter((e) => e.art === art).map((e) => e.id));
    const n = new Set((neu.elemente || []).filter((e) => e.art === art).map((e) => e.id));
    aus[art] = {
      lauf3: a.size, lauf4: n.size,
      neu: [...n].filter((x) => !a.has(x)).sort(),
      weg: [...a].filter((x) => !n.has(x)).sort(),
    };
  }
  aus.gesamt = { lauf3: (alt.elemente || []).length, lauf4: (neu.elemente || []).length };
  return aus;
}

// ============================================================
//  LES CLAUSES JUGÉES, UNE PAR UNE (11.10.2026, lot K11).
//  k : « verhalten » (la clause décrit l'app : elle reçoit un geste),
//      « prozedur » (elle règle la conduite du test, le déploiement ou la
//      coordination et ne décrit rien de l'app : §2, précision 2),
//      « ersetzt » (une clause plus récente la remplace entière : `durch`).
//  m : le motif d'une prozedur ou d'un remplacement ; w : le comportement à
//  prouver. Une clause absente de la table (plus récente que URTEIL_BIS, ou
//  oubliée) compte comme « verhalten » : le sens prudent, elle demande un
//  geste tant que personne ne l'a jugée, et `beurteilt: false` la signale.
//  Jugées par cinq agents Opus, une tranche chacun, sur le texte de chaque
//  clause ; une clause qui mêle méthode et comportement est « verhalten ».
//  Deux remplacements entiers seulement : 433 remplace 414, 506 lève 505.
//  La 293 écrit que « la clause 254 qui faisait primer le jour tombe » : elle
//  n'en lève que le point ⑦, la 254 reste « verhalten » pour ses points ② à ⑥.
// ============================================================
export const URTEIL_BIS = 548;
export const KLAUSEL_URTEIL = {
  "196": {"k":"verhalten","w":"le Verlauf se remet à zéro, l'écran Verlauf lit les deux clés"},
  "195": {"k":"verhalten","w":"chaque Abteilung documente son activité, planifié face au réalisé; le Verlauf n'est plus qu'une annexe"},
  "197": {"k":"verhalten","w":"quinze décisions: Lohnbuch sans montants au Teamleiter, seuils des Auffälligkeiten, livre mensuel automatique, pièce figée et versionnée"},
  "197bis": {"k":"verhalten","w":"la documentation envoyée arrive dans la cloche du GF, du Teamleiter et de l'Admin, pièce présente et ouvrable"},
  "198": {"k":"prozedur","m":"fixe le plafond du pool de navigateurs du test, rien dans l'app"},
  "199": {"k":"verhalten","w":"la démo remplit Abgerechnet als; le livre du mois de l'Einsatzleitung porte douze chantiers"},
  "200": {"k":"verhalten","w":"le livre cite abgerechnet als ou le déclaré, n'écarte aucune Schicht, et montre les tableaux de chantier à toute période"},
  "201": {"k":"verhalten","w":"le document ne dit plus d'où vient le nom; un nom retiré s'écrit « [Name entfernt] »"},
  "202": {"k":"verhalten","w":"neuf crans de taille de 80 à 200 % et six polices, appliqués à la racine"},
  "203": {"k":"verhalten","w":"le Mitarbeiter écrit aux seules Abteilungen liées à lui; la Disposition a son écran de réception; archivage des conversations"},
  "204": {"k":"verhalten","w":"la police Inter charge depuis notre domaine; l'aperçu d'une pièce reçue s'ouvre sans requête réseau"},
  "205": {"k":"verhalten","w":"l'écran d'entrée tient sur trois lignes, bascule de profil à côté d'Anmelden, sans lokal, Team-Modus ni Aa"},
  "206": {"k":"verhalten","w":"le choix de la police est visible et porte le thème bleu nuit et or"},
  "207": {"k":"verhalten","w":"le choix d'affichage reste sur le poste et prime sur le standard; il ne descend chez personne"},
  "207bis": {"k":"verhalten","w":"seul le profil master voit la section « Anzeige, Standard für alle » de Mein Konto"},
  "208": {"k":"verhalten","w":"la langue se choisit sur le poste; seul le master pose la Standard-Sprache; sans stockage, l'app démarre en allemand"},
  "209": {"k":"prozedur","m":"règle la fin de la campagne de test: rejouer les gestes, partager le staging entre fenêtres"},
  "210": {"k":"prozedur","m":"remet à zéro le sol de test du staging, avec sauvegarde relue et conditions du semis"},
  "210bis": {"k":"prozedur","m":"consigne une faute de procédure du semis et la leçon sur l'arrêt des processus"},
  "211": {"k":"verhalten","w":"chaque processus a sa table, une ligne par unité métier; deux gestes sans rapport ne se heurtent plus"},
  "212": {"k":"verhalten","w":"la migration 20260912070000 ferme à tout compte connecté les tables des propositions de note et des dépositions"},
  "213": {"k":"prozedur","m":"règle le semis de test du staging et son effacement exact par manifeste"},
  "213bis": {"k":"verhalten","w":"après migration, un profil ordinaire connecté se voit refuser la lecture des deux tables verrouillées"},
  "214": {"k":"verhalten","w":"après migration vers les tables et bascule du drapeau, l'écran montre exactement les mêmes données"},
  "215": {"k":"verhalten","w":"chaque couloir, clef fixe, famille de clefs ou source_key, a sa migration vers une table à lignes métier"},
  "216": {"k":"verhalten","w":"chaque clef de la sauvegarde a sa table; une restauration ne rend jamais l'audit de remise à zéro"},
  "215bis": {"k":"verhalten","w":"les familles geo:, route: et standard d'affichage ont leur migration, leur sauvegarde, leur purge et l'isolement démo"},
  "216bis": {"k":"verhalten","w":"les clefs des caches de géocodage et d'itinéraires sont des empreintes, sans adresse ni coordonnées lisibles"},
  "217": {"k":"verhalten","w":"la sortie d'usine garde la grille des forfaits et le compteur des documentations, efface lignes, dépenses et chantiers"},
  "218": {"k":"verhalten","w":"les documents sortants se produisent en PDF fidèles au gabarit, paginés, avec aperçu; jamais de signature fabriquée"},
  "219": {"k":"verhalten","w":"le concept du 28.09 fait foi; une règle non dite affiche « Regel fehlt »; menu « Entscheidungen » ajouté"},
  "220": {"k":"verhalten","w":"une ligne ATWS du Kasten porte un champ Box, seulement pour les ATWS, conservé à l'export, l'import et la copie"},
  "221": {"k":"prozedur","m":"règle le déploiement: même build et mêmes migrations sur staging et production, effet constaté"},
  "222": {"k":"verhalten","w":"l'écran de paie montre proposition et décompte du Lohn-Manager; tout écart exige un motif, vu par trois rôles"},
  "222bis": {"k":"verhalten","w":"une correction d'heures exige catégorie et texte de motif, sinon refusée; elle entre au journal"},
  "223": {"k":"verhalten","w":"les règles 23 à 31 et 42 s'appliquent; les valeurs proposées sont des réglages datés marqués « vorläufig »"},
  "223bis": {"k":"verhalten","w":"le seuil du logement vaut 400 km ou 3 h aller simple, deux jours, 15 %, marqué « vorläufig »"},
  "224": {"k":"verhalten","w":"Helfer vaut 200, TD est un matériel, AKTE-<année>-<0001>, le rôle Kraftstoff approuve le Tankgeld, aucun plafond par nuit"},
  "225": {"k":"verhalten","w":"le bloc app:stammdaten fait foi; ses 32 fiches entrent en table, les 10 seules en table sont sorties"},
  "226": {"k":"verhalten","w":"absences, présences et Durchführung se saisissent une seule fois, partagées par Lohn-Manager et LN-Manager, sans copie"},
  "227": {"k":"verhalten","w":"le Büro-Kalender laisse cliquer les absences; les autres jours valent nach Vertrag après validation du mois"},
  "228": {"k":"verhalten","w":"chaque écran livré est responsive et premium, vérifié à 375, 768 et 1280 px, clair et sombre"},
  "229": {"k":"verhalten","w":"toute fonction figure au Nachweis à gabarit identique; une double fonction se décompte selon la première, SAS/BE comme SAS"},
  "230": {"k":"verhalten","w":"le LNW se remplit selon les pages « Zuordnung der Felder »: Sakra d'abord, dix lignes par feuille, aucune signature"},
  "231": {"k":"verhalten","w":"le Schicht-Detail porte et explique tous les champs qui préremplissent LNW, Checkliste et Baustellenkontrolle, responsive"},
  "232": {"k":"verhalten","w":"chaque porte livrée passe les onze contrôles du Gate Sweep; chaque écran passe sa recette au registre"},
  "233": {"k":"verhalten","w":"la colonne du LNW InfraGO se nomme GSM-R et se compte en pièces; « GS/SR » n'apparaît nulle part"},
  "234": {"k":"verhalten","w":"« Art der Arbeit » du Schicht-Detail préremplit la Baustellenkontrolle, pas le LNW"},
  "235": {"k":"verhalten","w":"chaque Baustelle engendre seule sa Checkliste, une seule pour tous ses jours, les jours suivants s'y ajoutent"},
  "236": {"k":"verhalten","w":"un bouton crée une seule Baustellenkontrolle par chantier, datée du premier au dernier jour; un second appui l'ouvre"},
  "237": {"k":"verhalten","w":"un seul Leistungsnachweis par chantier couvre tout son Leistungszeitraum, en autant de feuilles que nécessaire"},
  "238": {"k":"verhalten","w":"LNW InfraGO: SVS et NK vides, sans WGH ni EB, GSM-R en nombre dans sa colonne, matériaux en remarque"},
  "239": {"k":"verhalten","w":"FWD et FSG: le matériel déborde dans la remarque; « Bündelmaßnahme zu » reste vide"},
  "240": {"k":"verhalten","w":"le point 12 des manuels FWD et FSG disparaît; le moteur du LNW suit les manuels corrigés"},
  "241": {"k":"verhalten","w":"la cloche d'une Schicht va aux abgerechnet als; plusieurs planificateurs sans collision; saisie de nom sans erreur; assistance expliquée"},
  "242": {"k":"verhalten","w":"abgerechnet als vide vaut gemeldet als; seule la personne effective reçoit la cloche de la Schicht"},
  "243": {"k":"verhalten","w":"le bouton « Akte anlegen » s'affiche et marche pour les quatorze profils, domaine « akte »"},
  "244": {"k":"verhalten","w":"le dépôt de la Checkliste au Baustellen-Postfach pose, versionne, ou n'écrit rien et le dit"},
  "245": {"k":"verhalten","w":"tout gabarit écrit le nom de la personne effective, abgerechnet als sinon gemeldet als"},
  "246": {"k":"verhalten","w":"une Checkliste par A-Nummer; section A si Auftrag JOSAN, B si Fremdfirma; SOLL repris du Wochenplan"},
  "247": {"k":"verhalten","w":"Betra et SiPla se saisissent au Schicht-Detail et la Checkliste les reprend pour toute l'A-Nummer"},
  "248": {"k":"verhalten","w":"chaque document préparé offre PDF, Drucken, WhatsApp et envoi dans l'app; case obligatoire ouverte bloque l'envoi"},
  "249": {"k":"verhalten","w":"aucune saisie ne refuse lettre par lettre; la liste propose, le jugement porte sur la valeur complète"},
  "250": {"k":"verhalten","w":"l'interne Nr. FWD est un texte libre; BED vaut Bediener; bouton Baustellenkontrolle pour tous; WhatsApp en partage simple"},
  "251": {"k":"verhalten","w":"« In der App senden » est ouvert aux quatorze profils, sous le domaine « dokument-senden »"},
  "252": {"k":"verhalten","w":"un partage WhatsApp mené à terme marque le document « gesendet » pour tous les profils"},
  "254": {"k":"verhalten","w":"la Checkliste liste le matériel planifié de l'A-Nummer, le personnel de ses Schichten, et la section selon l'Eigentum"},
  "255": {"k":"verhalten","w":"« Senden an » propose les Sakras de chaque Schicht, sinon toute l'équipe, avec le motif"},
  "256": {"k":"verhalten","w":"l'annexe Personal se range par premier jour, heure de début, fonction puis nom"},
  "257": {"k":"verhalten","w":"le Kunde décide du gabarit InfraGO, FWD ou FSG; sinon on choisit parmi ces trois seulement"},
  "258": {"k":"verhalten","w":"un aperçu du vrai PDF s'ouvre avant le téléchargement; une LNW-Vorbereitung déposée s'ouvre en PDF"},
  "259": {"k":"verhalten","w":"les Stammdaten classent chaque Mitarbeiter par fonction confirmée; la liste du plan propose d'abord les qualifiés"},
  "260": {"k":"verhalten","w":"Checkliste, Kontrolle et LNW se signent dans l'app par chaque signataire; version toute signée figée; papier toujours possible"},
  "261": {"k":"prozedur","m":"Abonnement Supabase, sauvegarde en pause et pause du travail : rien que l'app fasse."},
  "262": {"k":"verhalten","w":"Au Schicht-Detail, statut du matériel posé par jour, prime sur la déduction, repris dans LN, Checkliste et Kontrolle."},
  "263": {"k":"verhalten","w":"LN vorbereitet corrigé, envoyé, signé au n° 12 dans l'app, Sakra seulement sur InfraGO, rendu signé en PDF."},
  "264": {"k":"verhalten","w":"Toutes les vues du matériel entrent dans le menu de l'Einsatzleiter. Ses notifications du matériel s'ouvrent chez lui."},
  "265": {"k":"prozedur","m":"Règle le déploiement de la tête verte en staging et en production. Rien dans l'app."},
  "266": {"k":"verhalten","w":"Un Leistungsnachweis-Postfach range les LN signés par jour, semaine, mois, année, lié sans double saisie au Baustellen-Postfach."},
  "267": {"k":"verhalten","w":"Chaque document vit une fois au Datencenter. Les Abteilungen pointent un Zeiger, jamais une copie."},
  "268": {"k":"verhalten","w":"L'app prévoit, propose et prévient d'elle-même dans tous les domaines. L'humain décide, rien n'est inventé."},
  "269": {"k":"verhalten","w":"L'app signale le Tank de plusieurs jours, compare avec une Unterkunft avant Plan et Überweisung, signale le repos."},
  "270": {"k":"verhalten","w":"Onglets LN défilants au téléphone, bouton « Dateien wählen », libellés mobiles sur deux lignes, QM-Freigabe du modèle de Kontrolle."},
  "271": {"k":"verhalten","w":"Une Unterkunft déjà bonne est proposée en premier. Après le séjour, l'app compare économie prévue et réelle."},
  "272": {"k":"verhalten","w":"La comparaison route contre Unterkunft ne compte aucun salaire pour le trajet. Le volant reste raison de repos."},
  "273": {"k":"verhalten","w":"Seuils 150 €, 400 € et 5 jours. Trajet calculé comme au Kraftstoff. Planning jamais bloqué. Aucun plafond par nuit."},
  "274": {"k":"prozedur","m":"Règle quelle version des documents de concept fait foi entre fenêtres. Rien que l'app fasse."},
  "275": {"k":"prozedur","m":"Commit et push pour reprendre depuis l'autre compte. Rien dans l'app."},
  "276": {"k":"prozedur","m":"Plan des missions et ordre des vagues. Les comportements sont dans les clauses des concepts."},
  "277": {"k":"prozedur","m":"Dit quelles fenêtres reprennent et où vont les updates du Tagesbericht. Rien dans l'app."},
  "278": {"k":"prozedur","m":"Confie les premiers messages à une seule fenêtre intégratrice. Coordination des sessions, rien dans l'app."},
  "279": {"k":"prozedur","m":"Réouverture des fenêtres voisines et partage des rôles. Coordination, rien dans l'app."},
  "280": {"k":"prozedur","m":"Régénération des registres avant chaque départ et règles des agents. Déploiement et conduite du travail."},
  "281": {"k":"prozedur","m":"Relance des agents coupés et ordre des vagues. Coordination du travail, rien dans l'app."},
  "285": {"k":"prozedur","m":"Lancement des agents selon la mémoire libre de la machine. Conduite du travail, rien dans l'app."},
  "286": {"k":"verhalten","w":"Profil Qualitätsmanager à part entière : QM-Freigabe passe par lui, masque médical appliqué, règles de la file aux trois profils."},
  "287": {"k":"verhalten","w":"Le Qualitätsmanager atterrit sur postfach, ses règles portent besitzer qm, sa file s'ouvre sur « Meine »."},
  "288": {"k":"prozedur","m":"Fixe la nature du travail : réformes à mesurer, aucune déclaration. Aucun comportement précis de l'app."},
  "289": {"k":"verhalten","w":"Décisions tranchées appliquées : pas de plafond par nuit, LN archivé par GF ou Admin, Material-QR en onglet."},
  "290": {"k":"prozedur","m":"Choisit la version du concept smart et retire des missions non lancées. Rien de livré ne change."},
  "291": {"k":"prozedur","m":"Délègue l'exécution à la fenêtre 1 et fixe l'ordre de son travail. Coordination, rien dans l'app."},
  "292": {"k":"prozedur","m":"Actes de mesure et de pose sur les mondes, staging avant production. Conduite du test et déploiement."},
  "293": {"k":"verhalten","w":"L'Eigentum se pose au Baustellenkasten et entraîne Personal, Material, Leistung. Le Schicht-Detail ne garde que le complémentaire."},
  "294": {"k":"verhalten","w":"Les pastilles du menu additionnent les cas. Plus de tiret gris permanent, l'inconnu reste sans pastille."},
  "295": {"k":"prozedur","m":"Met de côté le travail de carte R1 à R17. Ordre du travail, rien dans l'app."},
  "296": {"k":"prozedur","m":"Lancement de neuf missions selon la mémoire. Coordination, les comportements sont dans les missions."},
  "297": {"k":"prozedur","m":"Parallélisme des agents et choix de l'arbre distant. Conduite du travail sur la machine."},
  "298": {"k":"prozedur","m":"Partage des décisions et missions entre fenêtres et agents. Coordination, rien dans l'app."},
  "299": {"k":"prozedur","m":"Travail sur un deuxième ordinateur et ses règles. Machine et coordination, rien dans l'app."},
  "300": {"k":"verhalten","w":"Le push vit en staging et en production. Les deux mondes portent le même code, schéma et BUILD."},
  "301": {"k":"prozedur","m":"Délègue décisions et commandes PowerShell à la fenêtre 1, corrige le moyen des agents. Rien dans l'app."},
  "302": {"k":"prozedur","m":"Le plancher de mémoire de la machine passe à 200 Mo. Conduite des agents."},
  "303": {"k":"prozedur","m":"La fenêtre 1 coordonne les fenêtres, aucune sans travail. Rien dans l'app."},
  "304": {"k":"prozedur","m":"Cadence de déploiement en staging et en production. Déploiement seulement."},
  "305": {"k":"verhalten","w":"Chaque pastille du menu porte un nombre. Abwesenheiten et Durchführung reçoivent leur source et leur règle."},
  "306": {"k":"verhalten","w":"L'assistant de planification garde son design. Barème élargi, commandes moins nombreuses, expliquées avant et après, six langues."},
  "307": {"k":"verhalten","w":"Tout écran modifié tient à 375 et 320 px. Le Baustellen-Postfach n'écrit plus de mots à la verticale."},
  "308": {"k":"verhalten","w":"La colonne de texte .drow .grow garde au moins 18ch. Plus de phrase écrasée lettre par lettre."},
  "309": {"k":"verhalten","w":"Le Qualitätsmanager lit loehne et lohnauto en lecture seule, sans rien écrire, pour signaler les manques."},
  "310": {"k":"prozedur","m":"Campagne de recettes au navigateur jusqu'à 100 %. Conduite du test, aucun comportement précis."},
  "311": {"k":"verhalten","w":"Les écrans nés depuis le 28.09 sont redessinés selon la charte premium, à 1440 et 375 px."},
  "312": {"k":"verhalten","w":"Seul le signataire, le receveur ou un profil Disposition des documents rend le document au manager. Sinon refus motivé."},
  "313": {"k":"verhalten","w":"L'explication d'un champ suit la Vorlage du chantier. Une colonne absente de la Vorlage disparaît de l'écran."},
  "314": {"k":"verhalten","w":"La Vorlage suit le Kunde. Lettres, Personalnummer, matériel, pauses et signature suivent les trois Vorlagen jointes."},
  "315": {"k":"prozedur","m":"Répartition et surveillance de tout le reste par la fenêtre 1. Coordination, rien dans l'app."},
  "316": {"k":"prozedur","m":"La liste du reste devient l'ordre de travail partagé. Coordination, les comportements sont ailleurs."},
  "317": {"k":"prozedur","m":"Délègue toutes les décisions à la fenêtre 1. Ses deux choix concrets sont renversés par la 318."},
  "318": {"k":"verhalten","w":"Wirtschaft : la phrase des coûts répartis, 936 €, se dit une fois dans la bande. Le verdict y renvoie."},
  "319": {"k":"verhalten","w":"« Frage an Josan » devient un module avec menu, écran, droits, historique, favoris, voix et nouvelles familles de questions."},
  "320": {"k":"verhalten","w":"L'assistant reconnaît une question par mots-clés, fautes comprises, répond sur une date seule, puis demande le reste."},
  "321": {"k":"verhalten","w":"L'assistant devient une couche dans chaque écran, aide tous les profils dans leur langue, parle le premier."},
  "322": {"k":"verhalten","w":"La Prüfung de l'Unterkunft tourne seule en arrière-plan, pose et retire ses cloches. L'acte d'argent reste humain."},
  "323": {"k":"verhalten","w":"L'assistant reçoit dix types de questions par domaine, des actions confirmées et trois modes : Fragen, Beauftragen, Wachen."},
  "324": {"k":"verhalten","w":"La réponse de l'assistant se lit aérée, s'écoute à voix haute, se dicte. Il salue chaque profil."},
  "325": {"k":"verhalten","w":"L'assistant suit le concept V4 : compréhension, réponse confortable, voix, écran et tiroir pour seize profils."},
  "326": {"k":"prozedur","m":"Autorise la fenêtre 1 à semer les recettes de test sur le staging. Données de campagne."},
  "327": {"k":"verhalten","w":"À « wer kann am », l'assistant dit qui peut travailler selon disponibilités, absences, fonctions. Sinon « ohne Angabe »."},
  "328": {"k":"verhalten","w":"Le Planungsassistent porte enfin la mise à jour de la clause 306, visible au Wochenplan."},
  "329": {"k":"prozedur","m":"Ordonne d'ouvrir le site local et de regarder les écrans. Conduite du test."},
  "330": {"k":"prozedur","m":"Ordre de corriger la chaîne, finir les recettes et implémenter le reste. Coordination du travail."},
  "331": {"k":"verhalten","w":"colonne collante du Lager et table Zeiterfassung à 375 px, signalement d'écart par le Mitarbeiter, suite du Josan-Assistent"},
  "332": {"k":"verhalten","w":"le Planungsassistent propose un plan dans un panneau à trois onglets, avec raisons, conflits réparés et deux variantes"},
  "333": {"k":"verhalten","w":"panneau unique, onglet Zu tun, Woche vorschlagen en brouillon, raisons des propositions en phrases"},
  "334": {"k":"verhalten","w":"les 632 fonctions de la Seitenabdeckung passent au vert, chacune jouée à l'écran sur le staging"},
  "335": {"k":"verhalten","w":"les courriels de l'app partent en production. Ordre remis à une autre fois, rien posé chez Strato"},
  "336": {"k":"verhalten","w":"Checkliste et Baustellenkontrolle sortent sur le PDF original rempli, rien coché ni signé à la place d'un humain"},
  "337": {"k":"verhalten","w":"les Leistungsnachweise des trois types sortent sur la Vorlage officielle, avec toutes les règles de remplissage et de signature"},
  "338": {"k":"verhalten","w":"au téléphone, le Planungsassistent s'affiche en haut de l'écran, avant le planning"},
  "339": {"k":"verhalten","w":"matériel avec statut dans la Bemerkung, feuille annexe de Checkliste, InfraGO à dix lignes, aperçu sur le formulaire original"},
  "340": {"k":"verhalten","w":"les push des Mitarbeiter marchent en production. Lots E à I, lots du Josan-Assistent et SMART livrés"},
  "341": {"k":"verhalten","w":"le relevé Entfernung berechnen de l'Unterkunft s'enregistre et le tour automatique de la clause 322 le lit"},
  "342": {"k":"verhalten","w":"l'indicateur hilfreich compte l'appareil et le dit en toutes lettres. Le point du tiroir est repris par 343"},
  "343": {"k":"verhalten","w":"au téléphone, l'entrée reste en haut et le contenu s'ouvre en tiroir, une proposition par carte, accepter au pouce"},
  "344": {"k":"verhalten","w":"au téléphone, Frage an Josan, Planungsqualität, Entfernungs-Matrix et les autres cartes s'affichent avant le plan"},
  "345": {"k":"verhalten","w":"la démonstration porte des données inventées pour chaque nouveauté : postes ouverts, distances, logements, leçons, trois types de Leistungsnachweise"},
  "346": {"k":"verhalten","w":"chaque profil, Mitarbeiter compris, a un onglet Tutorial en haut, animé, module par module, sur les données de démonstration"},
  "347": {"k":"verhalten","w":"le Tutorial suit le concept V1 : moteur, onglet et accueil, chapitres Mitarbeiter et Einsatzleiter, puis les quatorze autres profils"},
  "348": {"k":"verhalten","w":"la planification se lit à l'horizontale, comme avant, et non en colonnes verticales sans fin"},
  "349": {"k":"verhalten","w":"le plan à l'horizontale et le Tutorial sont justes aussi à la largeur du bureau"},
  "350": {"k":"verhalten","w":"la démonstration ne porte plus aucun nom réel, seulement des noms inventés"},
  "351": {"k":"verhalten","w":"la démonstration a des postes ouverts que Woche vorschlagen pourvoit. Le Tutorial Einsatzleiter a son chapitre Checkliste et Leistungsnachweis"},
  "352": {"k":"prozedur","m":"ordonne le déploiement en production sous condition d'une suite verte. Les contenus relèvent d'autres clauses"},
  "353": {"k":"verhalten","w":"le module Josan-Assistent est harmonieux et raffiné, tailles corrigées"},
  "354": {"k":"prozedur","m":"ordre de corriger et de basculer, la bascule tenue par la fenêtre 1. Aucun comportement décrit"},
  "355": {"k":"prozedur","m":"ordonne la bascule de la chaîne 13 en production sans vert complet. Rien dans l'app"},
  "356": {"k":"verhalten","w":"josan-cockpit.de se charge et fonctionne de nouveau en production"},
  "357": {"k":"verhalten","w":"le Tutorial fonctionne au téléphone et s'adapte à la largeur de l'écran"},
  "358": {"k":"prozedur","m":"consigne l'état dans le fichier de reprise. Document de travail, rien dans l'app"},
  "359": {"k":"prozedur","m":"fixe l'ordre de travail puis le déploiement. Le Tutorial au téléphone relève de la clause 357"},
  "360": {"k":"verhalten","w":"la page d'accueil du Tutorial au téléphone montre son titre et ses chapitres, plus de 0 / 0"},
  "361": {"k":"verhalten","w":"l'affichage du Tutorial est premium et luxueux"},
  "362": {"k":"prozedur","m":"ordre de continuer, commiter et déployer sur les deux mondes. Le test vient après"},
  "363": {"k":"verhalten","w":"le point Tutorial du menu est mieux présenté et la nouvelle version se voit en production"},
  "364": {"k":"verhalten","w":"le point Tutorial se fond dans le menu, au téléphone et à l'ordinateur, sans casser son harmonie"},
  "365": {"k":"verhalten","w":"les notifications push partent avec la clé VAPID des deux mondes et push-dispatch en v5"},
  "366": {"k":"prozedur","m":"ordonne de corriger trois rouges de la suite en parallèle. Aucun comportement de l'app nommé"},
  "367": {"k":"prozedur","m":"confie le problème Supabase pg_net à une autre fenêtre. Pure coordination"},
  "368": {"k":"verhalten","w":"SMART à sept dimensions à l'écran : Fahrgemeinschaft et Lohn au compas, chaîne de fin de chantier, écran de remplacement"},
  "369": {"k":"prozedur","m":"règle de déploiement : une correction vérifiée part en production sans attendre l'ordre. Rien dans l'app"},
  "370": {"k":"prozedur","m":"synchronise les fenêtres pour une seule chaîne de déploiement. Coordination seule"},
  "371": {"k":"verhalten","w":"la mise à jour de l'app s'applique seule, même pendant une saisie ou après un rechargement récent"},
  "372": {"k":"verhalten","w":"le point Tutorial se fond dans le menu selon la clause 364"},
  "373": {"k":"verhalten","w":"le Tutorial de chaque profil est riche, en profondeur, plus premium et moins monotone"},
  "374": {"k":"verhalten","w":"une Baustelle par ligne, duplication complète d'un jour, Früh Spät Nacht sur la ligne, heure vide, incomplet en rouge foncé"},
  "375": {"k":"verhalten","w":"toutes les infos obligatoires, heures vides, vécu non copié, duplication outillée, deux ou trois Schichten, Schicht incomplète envoyable"},
  "376": {"k":"verhalten","w":"le nom de abgerechnet als porte la couleur de Bestätigung, la notification, le Lohn, le matériel et le Leistungsnachweis"},
  "377": {"k":"verhalten","w":"les KW 41 et 42 de l'Excel Dispo sont planifiées dans l'app sans détail oublié, chaque ligne horizontale"},
  "378": {"k":"verhalten","w":"le remplaçant va en abgerechnet als, la copie emporte ce nom, l'Austritt vide les deux colonnes, Doppelschicht sur gemeldet als"},
  "380": {"k":"verhalten","w":"Josan accomplit des tâches sur ordre et planifie, avec le Planungsassistent, ses options et le Prüfassistent du Lohn"},
  "381": {"k":"verhalten","w":"SMART visible et ses sept dimensions à l'écran, catalogue de ce qu'on demande à Josan, adapté aux seize profils"},
  "382": {"k":"verhalten","w":"Planungsassistent avec cinq bandeaux, matrice et simulation Zwilling. Prüfassistent avec douze anomalies groupées, clôture par clic humain"},
  "383": {"k":"prozedur","m":"question répondue par une explication et ajoutée au §14 du concept. La décision est à la clause 384"},
  "384": {"k":"verhalten","w":"Lage à l'arrivée, groupe SMART au menu, rien n'écrit sans oui, sept mots traduits, un seul Josan à seize postes"},
  "385": {"k":"verhalten","w":"les lots A à K du concept SMART et assistant sont livrés, sauf le lot J tombé"},
  "386": {"k":"prozedur","m":"règle le commit et le déploiement sur les deux mondes, en commun avec les autres fenêtres"},
  "387": {"k":"prozedur","m":"règle la coordination des fenêtres, arbres, branches et chaîne unique. Rien dans l'app"},
  "388": {"k":"prozedur","m":"règle la conduite du travail pendant le sommeil de Proprietaire. Rien dans l'app"},
  "389": {"k":"verhalten","w":"l'écran WhatsApp liste tous les Mitarbeiter planifiés, le message est complet, envoi et Bestätigungen séparés sans doublon"},
  "390": {"k":"verhalten","w":"la Verwaltung invite et réinvite les seuls Mitarbeiter, l'Edge Function refuse tout autre rôle, elle attribue les fonctions"},
  "391": {"k":"verhalten","w":"action reinvite, bouton d'invitation groupée qui s'arrête au versand_limit et nomme les restants, motif d'échec lisible"},
  "392": {"k":"verhalten","w":"le magasin du Wörterbuch et sa porte SQL existent au staging et en production"},
  "393": {"k":"verhalten","w":"mode client en allemand puis retour à la langue de la Sakra, Unterschrift Kontrolleur ouverte, un oui par étape"},
  "394": {"k":"prozedur","m":"règle qui exécute commandes et déploiements. La migration du Wörterbuch relève de la clause 392"},
  "395": {"k":"verhalten","w":"après vingt-cinq minutes sans geste, la session avertit puis se ferme. Une horloge douteuse ne déconnecte pas"},
  "396": {"k":"prozedur","m":"fixe le contenu du déploiement, les lots Q5 à Q7 ensemble. Aucun comportement nouveau décrit"},
  "397": {"k":"verhalten","w":"le lecteur Dispo lit ce classeur sans perte : postes ouverts, personnes, heures, matériel, SAP. Remarques au détail de Schicht"},
  "398": {"k":"prozedur","m":"règle de conduite de la suite et de la chaîne : les rouges se corrigent avant le déploiement"},
  "399": {"k":"verhalten","w":"miniatures du Wochenplan de même taille et même écart, plus premium, la case défile s'il y a plus de Mitarbeiter"},
  "400": {"k":"verhalten","w":"la porte Früh, Spät, Nacht, rund um die Uhr se voit sur la ligne et la Schicht. Rouge incomplet harmonieux"},
  "401": {"k":"verhalten","w":"le champ Suchen se place à côté de la grille du Wochenplan, au téléphone au-dessus de la barre des jours"},
  "402": {"k":"verhalten","w":"flèches ou sommaire permettent d'aller vite en haut, tout en bas et d'une Baustelle à l'autre du Wochenplan"},
  "403": {"k":"verhalten","w":"chaque écran tient de 320 px au 21:9 sans défilement horizontal ni texte coupé, police de 100 à 150 %"},
  "404": {"k":"verhalten","w":"le clic sur une case du Wochenplan n'ouvre que la Schicht de ce jour, sans les autres jours"},
  "405": {"k":"verhalten","w":"chaque écran se lit en mode sombre avec les jetons sombres, sans fond blanc ni texte invisible"},
  "406": {"k":"verhalten","w":"Früh, Spät et Nacht se posent dans la case du jour, une seule ligne par Baustelle"},
  "407": {"k":"verhalten","w":"navigation d'ensemble: fil d'Ariane, recherche globale au clavier, raccourcis, historique récent et favoris, pour tous les profils"},
  "408": {"k":"verhalten","w":"LnwTab écarte les cases vides, offre « Akte anlegen » sur place et un guide en quatre pas coché"},
  "409": {"k":"verhalten","w":"la Verwaltung invite un Mitarbeiter et admin-accounts l'accepte; un refus nomme role et drole du profil"},
  "410": {"k":"verhalten","w":"la Vorbereitung prend le dernier état daté, recalcule à chaque modification, et exclut toujours Helfer et Arbeiter (200, 225)"},
  "411": {"k":"verhalten","w":"la colonne Baustelle disparaît; nom, Soll et « + Schicht » vivent dans le Kasten de la ligne"},
  "412": {"k":"verhalten","w":"cases denses de même hauteur, bandeau une fois par ligne, incomplet signalé par un liseré fin, pas un pavé rouge"},
  "413": {"k":"verhalten","w":"plusieurs statuts cochables par matériel dans le détail de la Schicht, repris tels quels dans la Vorbereitung"},
  "414": {"k":"ersetzt","m":"la clause 433 remplace la fusion « Excel fait foi, vécu gardé » par l'effacement et le seul Excel","durch":"433"},
  "415": {"k":"verhalten","w":"la grille du Wochenplan de l'app suit la maquette approuvée (clauses 399 à 412)"},
  "416": {"k":"verhalten","w":"par Mitarbeiter, estimation de carburant semaine et jour tirée du Wochenplan; décaissés liés défalqués, hors planning à part"},
  "417": {"k":"verhalten","w":"fil d'Ariane sous le titre, loupe étendue, groupe Favoriten en tête du menu, barre du bas inchangée au téléphone"},
  "418": {"k":"verhalten","w":"Wochenplan chic et dense: hiérarchie nette, signes fins, outils à portée de case (dupliquer, Schichten, Soll, raccourcis)"},
  "419": {"k":"verhalten","w":"estimation par trajets fois véhicule, Schicht proposée à la demande, motifs fermés, alerte au seuil de 20 %, statut Nutzung"},
  "420": {"k":"verhalten","w":"la bande Josan denkt mit change de rendu, mêmes ancres et phrases, clair et sombre, 375 et 1280 px"},
  "421": {"k":"verhalten","w":"le Wochenplan passe aux contrôles discrets et filets fins, sans pastilles dorées ni bouton rouge plein"},
  "422": {"k":"verhalten","w":"les émojis 🧰, 🚗 et ⚠ restent dans les cartes du Wochenplan"},
  "423": {"k":"verhalten","w":"bande et boutons partagés compacts au bureau, 44 px au téléphone, gravité par un point, Warum en filet"},
  "424": {"k":"verhalten","w":"le Kasten porte une rangée Schichten (Früh, Tag, Spät, Nacht, Soll) et « Tag duplizieren » sans cacher l'heure"},
  "425": {"k":"verhalten","w":"un seul liseré rouge par Schicht, jours vides sans cadre hors survol, étiquettes alignées sur le nom"},
  "426": {"k":"verhalten","w":"la finition des clauses 421 à 425 est en ligne: bandeau par ligne, un liseré, outils dans le Kasten"},
  "427": {"k":"verhalten","w":"le tiroir du dossier change de rendu, mêmes ancres, sections lisibles, clair et sombre, 375 et 1280 px"},
  "428": {"k":"prozedur","m":"règle le déploiement: le même build sur staging et production; ne décrit aucun comportement de l'app"},
  "429": {"k":"prozedur","m":"précise le déploiement: paquet identique sur les deux mondes, vérifié par sonde; aucun comportement de l'app"},
  "430": {"k":"verhalten","w":"l'Assistant prend la police et l'échelle de la maison, écritures hiérarchisées, cartes au niveau du Wochenplan"},
  "431": {"k":"prozedur","m":"la fenêtre de coordination s'arrête et pose une question à Proprietaire; rien de l'app"},
  "432": {"k":"verhalten","w":"en KW 42, Kasten 0, mercredi, Kirch Göns, la cellule porte « Dimitri Deumeni », tracée au Verlauf"},
  "433": {"k":"verhalten","w":"KW 41 et 42 contiennent exactement les Kästen du classeur Excel, rien de l'ancien plan"},
  "434": {"k":"verhalten","w":"KW 41 et 42 en ligne égalent le classeur (3) de 23 h 28, sinon elles sont réécrites"},
  "435": {"k":"verhalten","w":"le Kasten offre d'effacer une Baustelle ou une ligne, avec confirmation nommée, trace au Verlauf et retour possible"},
  "436": {"k":"verhalten","w":"heures, repos, paie et cloches lisent « abgerechnet als »; seule la Doppelschicht lit « gemeldet als »"},
  "437": {"k":"verhalten","w":"le Planungsassistent a une hauteur maximale d'écran, défile à l'intérieur, en-tête toujours visible"},
  "438": {"k":"prozedur","m":"règle la conduite du travail: agents parallèles, worktrees, RAM, merge-tree; rien sur l'app"},
  "439": {"k":"prozedur","m":"la coordination confie tout aux agents et ne code plus; liste de travaux, aucun comportement neuf"},
  "440": {"k":"verhalten","w":"l'import lit chaque colonne du classeur Dispo (3) sans perte et produit les Kästen de la clause 433"},
  "441": {"k":"verhalten","w":"la largeur du menu de gauche suit l'échelle de police; de 140 à 200 %, aucun libellé coupé"},
  "442": {"k":"verhalten","w":"chaque panneau à hauteur liée aux données a une hauteur maximale d'écran, un défilement intérieur, l'en-tête fixe"},
  "443": {"k":"verhalten","w":"les défilements ne montrent aucun cadre gris: dégradé de fin de liste et barre fine, au niveau du Wochenplan"},
  "444": {"k":"verhalten","w":"profil Mitarbeiter et Dispo redessinés, une seule échelle --t-*, police Inter, jetons de la charte partout"},
  "445": {"k":"verhalten","w":"la consécration se porte dans le code sous la forme choisie par Proprietaire à la clause 446"},
  "446": {"k":"verhalten","w":"dédicace en commentaire de src/main.jsx, absente du paquet servi; rien à l'écran; messages chaleureux, refus motivés"},
  "447": {"k":"verhalten","w":"la barre du bas mobile respire (moins d'onglets ou « Mehr », cibles 44 px), cartes du Mitarbeiter aérées"},
  "448": {"k":"verhalten","w":"chaque zone de signature du Leistungsnachweis se signe dans l'app, PDF original rempli, archivé, tracé au Verlauf"},
  "449": {"k":"verhalten","w":"tout Leistungsnachweis utilise l'original de Proprietaire; aucun gabarit maison; sans original, l'écran le dit"},
  "450": {"k":"verhalten","w":"le PDF et l'envoi du Leistungsnachweis ne joignent plus le Beiblatt « Noch zu ergänzen »"},
  "451": {"k":"verhalten","w":"pour LN, Checkliste et Kontrolle, seuls les originaux remplis comptent; les pièces engendrées sont écartées, non effacées"},
  "452": {"k":"verhalten","w":"LN, Checkliste et Kontrolle se recalculent au dernier état modifié; un document signé reste figé avec sa version"},
  "453": {"k":"verhalten","w":"messages clairs sans code technique, annuler possible, confirmation après sauvegarde, suppression ou envoi, partout dans l'app"},
  "454": {"k":"verhalten","w":"un dossier dure après résolution avec qui, quand, quelle décision; liste ouverts, résolus, ajournés; jamais écran vide"},
  "455": {"k":"verhalten","w":"aucune entrée de menu des seize profils ne mène à un écran vide ou « Wird geladen »"},
  "455bis": {"k":"verhalten","w":"chaque écran, panneau ou geste promis par un concept de docs/ existe dans l'app"},
  "456": {"k":"verhalten","w":"menu élargi pour « Nach Nutzung ordnen », personnes réindexées après effacement, annulation d'ordre câblée, refus muet compté refus"},
  "457": {"k":"verhalten","w":"l'écran Material borne sa liste en hauteur, en-tête fixe, défilement intérieur, une ligne par matériel"},
  "458": {"k":"verhalten","w":"la voix de l'Assistant fonctionne; quand vorlesen échoue, l'écran nomme la raison du silence"},
  "459": {"k":"verhalten","w":"aucune liste de choix native: chaque choix s'ouvre dans une feuille de la maison avec défilement propre"},
  "460": {"k":"verhalten","w":"une porte unique demande caméra ou micro au besoin, dit pourquoi, distingue trois états, montre ce qui est accordé"},
  "461": {"k":"prozedur","m":"dit seulement qui programme 458 à 460 et comment la fenêtre confie; rien de l'app"},
  "462": {"k":"verhalten","w":"Verlauf, protocoles et journaux ont une hauteur maximale, un défilement intérieur, l'en-tête fixe et le compte montré"},
  "463": {"k":"verhalten","w":"l'import lit « Absperrposten » en SIPO 100, « RINGO » en Ringo Fischer, « HFE Helfer » en 425"},
  "464": {"k":"verhalten","w":"l'import ne lit jamais Helfer ATWS ni ATWS Helfer en HIB 375; HFE Helfer reste 425"},
  "465": {"k":"verhalten","w":"l'import ne classe « Helfer ATWS » ni en HIB 375 ni en ATWS BED 400"},
  "466": {"k":"verhalten","w":"l'import lit « Helfer ATWS » et « ATWS Helfer » en 200 ARB, avec Helfer et ATWS en remarque"},
  "467": {"k":"verhalten","w":"les codes 200 et 225 sont écartés du Leistungsnachweis mais comptés au Lohn avec leur taux"},
  "468": {"k":"prozedur","m":"annule un lot de travail et arrête un agent; décision de campagne, aucun comportement à prouver"},
  "469": {"k":"verhalten","w":"chaque carte du Wochenplan a la même hauteur par densité; la liste des personnes défile dedans"},
  "470": {"k":"prozedur","m":"fixe l'enchaînement et le protocole des chaînes de déploiement et de test; rien de l'app"},
  "471": {"k":"prozedur","m":"Règle la correction des bancs rouges et le déploiement de la chaîne 6, rien dans l'app."},
  "472": {"k":"prozedur","m":"Fixe l'ordre de déploiement : le lot H part en dernier, sans freiner les autres chaînes."},
  "473": {"k":"verhalten","w":"Chaque fonction recensée a son écran et son geste ; les écrans manquants existent ; le témoin est à 100 %."},
  "474": {"k":"verhalten","w":"Au téléphone en portrait, chaque écran est lisible à 360, 375 et 412 px, clair et sombre."},
  "475": {"k":"verhalten","w":"Avant de signer, l'original s'ouvre en plein écran, zoomable au doigt, page par page, et ouvre le pavé."},
  "476": {"k":"verhalten","w":"Le menu de gauche garde 4 px entre entrées d'un groupe et 12 px entre groupes, sans s'allonger."},
  "477": {"k":"verhalten","w":"Cloches et push arrivent sans perte ni doublon ; les migrations sont au même état dans les deux bases."},
  "478": {"k":"prozedur","m":"Retire la Seitenabdeckung de la chaîne 7 par un revert ; organisation des chaînes seulement."},
  "479": {"k":"prozedur","m":"Reprend le test d'entreprise de quatorze jours (LAUF 3) ; règle la campagne de test."},
  "480": {"k":"verhalten","w":"Le Verlauf s'archive par tranches d'un jour et le débit d'écriture sur app_state baisse."},
  "481": {"k":"prozedur","m":"Fixe les agents Sonnet et Opus du test et leur nombre selon la mémoire de la machine."},
  "482": {"k":"verhalten","w":"Le Statistiker lit le coût agrégé de la main d'œuvre par chantier et par mois, sans fiche de paie."},
  "483": {"k":"prozedur","m":"Chaque chaîne déploie staging et production ensemble ; règle de déploiement et de coordination."},
  "484": {"k":"verhalten","w":"Chaque écran et chaque profil de la démo montre un cas vrai, cohérent, rejouable, sans sol vide."},
  "485": {"k":"prozedur","m":"Fixe l'ordre des chaînes 7, 8 et 9 ; organisation du déploiement."},
  "486": {"k":"prozedur","m":"Place le film en avant-dernière chaîne ; ordre des chaînes seulement."},
  "487": {"k":"prozedur","m":"Une chaîne verte part aussitôt sur les deux mondes par deploy:beide ; règle de déploiement."},
  "488": {"k":"prozedur","m":"Ordonne le déploiement rapide de la chaîne 7 bis ; conduite du déploiement."},
  "489": {"k":"verhalten","w":"Le cockpit porte l'effet d'écran incurvé validé, jetons figés, sur l'écran normal et le 21:9."},
  "490": {"k":"verhalten","w":"Le Planungsassistent s'ouvre avec tous les jours repliés ; la flèche les ouvre, Ersatz vorschlagen caché avec eux."},
  "491": {"k":"verhalten","w":"Aucun lecteur, bouton ni fichier vidéo du film dans l'app ; Tutorial et livrets du Mitarbeiter restent."},
  "492": {"k":"prozedur","m":"Règle la fabrication du film, livrable hors de l'app ; rien dans l'app ne change."},
  "493": {"k":"prozedur","m":"Confie le film à Fable 5.1 et règle ses captures ; le film reste hors de l'app."},
  "494": {"k":"verhalten","w":"La barre du bas du Mitarbeiter montre ses sept onglets sans libellé coupé à 360, 375 et 412 px."},
  "495": {"k":"verhalten","w":"L'écran Mitarbeiter au téléphone est aéré : barre, tête, cartes et textes redessinés, aucune fonction retirée."},
  "496": {"k":"prozedur","m":"Règle la fabrication des vidéos du film, livrées hors de l'app ; rien dans l'app."},
  "497": {"k":"verhalten","w":"Le Cockpit montre chaque Ist-Zeit avec sa source ou « nicht gemessen » ; Diagnose compte les recettes laissées."},
  "498": {"k":"verhalten","w":"L'écran Mitarbeiter au téléphone garde le dessin 495 validé par Proprietaire."},
  "499": {"k":"verhalten","w":"Aucune vidéo du film n'entre dans l'app ni dans le paquet déployé."},
  "500": {"k":"verhalten","w":"Diagnose montre « ausgelassen (497) » et « braucht Staging (500) » avec motif ; le taux porte sur le jouable."},
  "501": {"k":"prozedur","m":"Lance la chaîne 9 sans attendre les captures du film ; conduite du déploiement."},
  "502": {"k":"verhalten","w":"Au téléphone, les dépliants repliés de la Dispo passent au-dessus de la grille du Wochenplan ; le bureau ne bouge pas."},
  "503": {"k":"prozedur","m":"Rend le film à la coordination et à Fable 5.1 ; fabrication hors de l'app."},
  "504": {"k":"prozedur","m":"Fixe l'ordre de rendu des vidéos du film ; rien dans l'app."},
  "505": {"k":"ersetzt","m":"506 dit « 505 est levée » : le film repasse à un agent Fable 5.1 piloté.","durch":"506"},
  "506": {"k":"prozedur","m":"Confie le film à un agent Fable 5.1 piloté par la coordination ; hors de l'app."},
  "507": {"k":"verhalten","w":"Au téléphone le défilement marche partout ; les documents à signer se dérivent du plan et s'ouvrent pour signer."},
  "508": {"k":"prozedur","m":"Limite le rendu du film à l'allemand ; livrable hors de l'app."},
  "509": {"k":"prozedur","m":"Passe le film à un agent Opus et règle ses rendus ; hors de l'app."},
  "510": {"k":"verhalten","w":"« In der App unterschreiben » est toujours visible pour qui figure sur le document ; un refus dit son motif."},
  "511": {"k":"verhalten","w":"Dans la LNW-Vorbereitung et toute liste JosanWahl, chaque ligne se choisit à la souris, au clavier et au doigt."},
  "512": {"k":"verhalten","w":"Chaque liste JosanWahl ouvre une feuille assez large ; aucune ligne repliée lettre par lettre."},
  "513": {"k":"verhalten","w":"Un geste « Bauüberwacher unterschreiben lassen » ouvre la feuille et le pad, nom pré-rempli, un bouton Fertig."},
  "514": {"k":"verhalten","w":"Des lignes « geplant » avertissent sans bloquer l'envoi ; le message dit quoi faire et demande confirmation."},
  "515": {"k":"verhalten","w":"La KW 41 de production n'a plus de plan ni de pièces liées ; le signé reste ; trace au Verlauf."},
  "516": {"k":"verhalten","w":"Sur les vraies données, chaque Schicht a son Leistungsnachweis dérivé sans geste ; OHNE LN tombe à zéro."},
  "517": {"k":"verhalten","w":"Les défauts d'app du rapport H3 sont corrigés, dont les heures perdues après « Planzeiten als Ist übernehmen »."},
  "518": {"k":"verhalten","w":"Les six colonnes et la file de l'Übersicht QM ont une hauteur bornée et défilent à l'intérieur."},
  "519": {"k":"verhalten","w":"Un Mitarbeiter porte plusieurs fonctions ; on en retire une seule avec motif, les autres restent."},
  "520": {"k":"verhalten","w":"Aucune clé hors schéma ; System-Health offre « Jetzt reparieren » là où une porte existe, avec confirmation."},
  "521": {"k":"verhalten","w":"Plusieurs fonctions se cochent et se posent en une écriture ; la Verwaltung refuse un code inconnu en le nommant."},
  "522": {"k":"verhalten","w":"Deux saisies rapprochées dans Projekte gardent leurs valeurs ; un refus de notify s'affiche en toast avec motif."},
  "523": {"k":"verhalten","w":"Dossier Kraftstoff hebdomadaire par Mitarbeiter, Verbrauch réglable par véhicule utilisé en priorité, et un Kraftstoffpostfach."},
  "525": {"k":"verhalten","w":"Chaque profil a son Postfach, une coque commune qui lit le Datencenter : à traiter, par période, couverture."},
  "526": {"k":"verhalten","w":"Le LN rendu apparaît chez le LN-Manager ; push possible pour la Dispo ; LN visibles au pied des Kästen."},
  "527": {"k":"verhalten","w":"La KW 42 montre exactement l'onglet du classeur, chaque nom relié à sa fiche, les sid gardés."},
  "528": {"k":"verhalten","w":"Les six noms de la KW 42 désignent leur fiche ; la fiche « Frau von Juri » existe."},
  "531": {"k":"verhalten","w":"La cloche bouge et montre une carte à l'arrivée ; la synchronisation relit toutes les clés ; System-Health dit l'état."},
  "532": {"k":"verhalten","w":"Planning, cloche puis Stammdaten s'écrivent d'abord en table transactionnelle, KV recopié, interrupteur par domaine."},
  "536": {"k":"verhalten","w":"La dictée nomme sa cause de blocage et le chemin selon l'appareil, avec le code brut."},
  "537": {"k":"verhalten","w":"Un refus de caméra au scan Material donne le chemin selon l'appareil et le code brut."},
  "538": {"k":"verhalten","w":"Dans une réponse de l'Assistant, la pastille passe sous le nom ; le nom n'est jamais écrasé."},
  "539": {"k":"prozedur","m":"Arrête le LAUF 3 et restructure le test d'entreprise ; conduite du test seulement."},
  "540": {"k":"prozedur","m":"Fixe la règle du test : chaque geste joué au banc puis à l'écran."},
  "541": {"k":"verhalten","w":"Sous master, l'app affiche les registres Seitenabdeckung et Gate Sweep avec colonnes banc et écran."},
  "542": {"k":"prozedur","m":"Fixe la durée et les scénarios transversaux du test ; conduite du test."},
  "543": {"k":"prozedur","m":"Règle la vérification de transversalité et l'usage des semis du test ; rien dans l'app."},
  "544": {"k":"prozedur","m":"Répartit le test entre cloud et machine, et ses agents ; conduite de la campagne."},
  "545": {"k":"prozedur","m":"Fixe la couverture du test par profil et module ; conduite du test seulement."},
  "546": {"k":"prozedur","m":"dit d'où viennent les attendus du test : le code d'aujourd'hui, jamais un test passé ; rien dans l'app"},
  "547": {"k":"prozedur","m":"fixe la vitesse du test et le nombre d'agents du cloud et de la machine ; rien dans l'app"},
  "548": {"k":"prozedur","m":"corrige 544 et fixe quel modele (Sonnet 5 ou Opus 5, jamais 5.5) chaque lot et chaque agent lance ; rien dans l'app"},
};

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { DISPO_ALLOW } = await importOhnePaie(pathToFileURL(join(RACINE, "src", "lib", "roles.js")).href);
  const inv = inventar({ DISPO_ALLOW });
  if (existsSync(LAUF3)) inv.vergleichLauf3 = vergleich(JSON.parse(readFileSync(LAUF3, "utf8")), inv);
  const text = JSON.stringify(inv, null, 1) + "\n";
  if (process.argv.includes("--pruefen")) {
    const alt = existsSync(ZIEL) ? readFileSync(ZIEL, "utf8") : "";
    console.log(alt === text ? "APP-STRUKTUR-LAUF-4.json est à jour." : "APP-STRUKTUR-LAUF-4.json n'est plus à jour : relancer sans --pruefen.");
    process.exit(alt === text ? 0 : 1);
  }
  writeFileSync(ZIEL, text);
  const s = inv.summe;
  console.log(`APP-STRUKTUR LAUF 4 : ${s.elemente} éléments, dont ${s.zuDecken} à couvrir → docs/AUTOPILOT/VT2609/LAUF-4/APP-STRUKTUR-LAUF-4.json`);
  console.log(`  ansicht    ${s.ansicht} (${s.ansichtMenu} vues du menu, ${s.ansichtOnglet} onglets de vue)`);
  console.log(`  ma-tab     ${s.maTab}`);
  console.log(`  schirm-p5  ${s.schirmP5}`);
  console.log(`  funktion   ${s.funktion}`);
  console.log(`  komponente ${s.komponente} (${s.komponenteModules} de src/modules, ${s.komponenteGeteilt} partagés, ${s.komponenteApp} dans App.jsx)`);
  console.log(`  klausel    ${s.klausel} (${s.klauselVerhalten} comportement, ${s.klauselProzedur} procédure, ${s.klauselErsetzt} remplacées, ${s.klauselNichtBeurteilt} non jugées)`);
  console.log(`  portes     ${s.portes} (${s.portesSchreibend} d'écriture, ${s.portesLesend} de lecture) dans ${Object.keys(s.portesParModule).length} modules`);
  if (inv.vergleichLauf3) {
    const v = inv.vergleichLauf3;
    console.log(`  contre le LAUF 3 (08.10) : ${v.gesamt.lauf3} → ${v.gesamt.lauf4}`);
    for (const art of ARTEN) console.log(`    ${art.padEnd(10)} ${String(v[art].lauf3).padStart(4)} → ${String(v[art].lauf4).padStart(4)}   +${v[art].neu.length} −${v[art].weg.length}`);
  }
}
