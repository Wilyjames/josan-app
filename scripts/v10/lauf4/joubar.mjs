// ============================================================
//  LAUF 4 · F2 · LE TABLEAU DES JOUABLES (ordre de le propriétaire du 12.10.2026).
//
//  La phase F (jeu d'écran) exige « jouables = tous » au juge de K9
//  (scripts/v10/lauf4/ecran/pruefen.mjs) sur les 28 jours du Drehbuch.
//  Sept lots corrigent leurs jours en parallèle ; ce module est l'INSTRUMENT
//  de la coordination : il passe le juge sur chaque jour (les 21 de la
//  fenêtre, puis les 7 jours d'hiver ciblés ; J0 n'a pas de Drehbuch) et
//  écrit le compte à rebours dans
//    docs/AUTOPILOT/VT2609/LAUF-4/JOUBAR-TABELLE.json :
//  pour chaque jour, par source (v3, woche3, stoerung, kontrolle, regression,
//  deckung) : gestes au total, jouables, écartés avec motif, fautifs, fautes
//  de schéma, et le décompte des CAUSES du juge (aucune recette, schirm hors
//  inventaire, lecteur sans konto, …), plus la tête mesurée et l'heure.
//
//  Il MESURE, il n'édite jamais un jour : les jours appartiennent à K5,
//  K6A/B/C, K7, K8, K10, K4. Il rend 0 dès que le tableau est écrit : les
//  jours rouges sont le CONTENU du tableau, pas un échec de l'instrument.
//  Comme le juge, il tourne sans navigateur, sans base, sans état de session ;
//  sans --banc-anker les ancres ne sont pas confrontées (elles se mesurent à
//  l'écran), et le tableau le dit dans `hinweis`.
//
//  Usage :
//    node scripts/v10/lauf4/joubar.mjs [--drehbuch D] [--ziel F] [--still]
//  Sortie 0 si le tableau est écrit, 1 si la mesure elle-même a échoué.
// ============================================================
import { execSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { liesDrehbuch, DREHBUCH_DIR, QUELLEN, WINTERTAGE, FENSTER, RACINE } from "./geste-schema.mjs";
import { ordneTag, fensterTage } from "./ecran/tagesplan.mjs";
import { pruefeGesteAmSchirm, inventarLesen, stillErwartet } from "./ecran/pruefen.mjs";
import { katalogLesen, rezeptFuerGeste } from "./ecran/rezepte.mjs";
import { nurTrockenSpielbar } from "./ecran/schritte.mjs";

export const ZIEL_REL = "docs/AUTOPILOT/VT2609/LAUF-4/JOUBAR-TABELLE.json";

/** Les 28 jours mesurés : les 21 de la fenêtre, puis les 7 jours d'hiver ciblés. */
export const MESSTAGE = Object.freeze([...fensterTage(), ...WINTERTAGE]);

/**
 * La cause d'une phrase du juge, en un mot stable : le tableau compte des
 * causes, pas des phrases (une ancre ou un id changeant ferait cent causes
 * d'une seule). L'ordre des motifs compte : « n'est pas un id de vue » se
 * teste avant « lecteur », car l'inventaire juge aussi l'écran d'un lecteur.
 */
export const URSACHEN = Object.freeze([
  // « n'est pas un id de vue de l'app » (texte d'avant le 12.10, gardé en
  // secours) et « n'est ni un id de vue, ni un titre de vue, ni un onglet du
  // Mitarbeiter, ni un écran P5 » (schirmnamen.mjs, cas « unbekannt ») disent
  // la même chose : l'écran ne se résout à rien de connu.
  [/n'est pas un id de vue de l'app|n'est ni un id de vue, ni un titre de vue/, "schirm hors inventaire"],
  ["onglet du Mitarbeiter sans adresse", "onglet sans adresse"],
  [/écran non nommé|écran illisible/, "schirm illisible"],
  [/aucune porte connue pour l'écran P5|qui n'est ni une vue ni un onglet/, "porte P5 inconnue"],
  // L'échelle des noms (schirmnamen.mjs, arrivée le 12.10 dans la vague du
  // soir) : quand elle sait POURQUOI un écran est mal nommé, elle le dit par
  // sa propre phrase, distincte de « n'est pas un id de vue de l'app ».
  [/est le titre de \d+ vues/, "titre ambigu entre vues"],
  [/est un onglet du Mitarbeiter, et le lecteur n'est pas un mitarbeiter/, "onglet du mauvais profil"],
  [/n'est que le DÉBUT du titre d'une vue/, "titre tronqué"],
  [/est une SECTION du menu, pas un écran/, "section au lieu d'une vue"],
  ["exige des valeurs que le geste ne porte pas", "gabarit sans valeurs"],
  // Une seule phrase du juge (rezeptFehlt, ecran/rezepte.mjs) couvre ce qui
  // reste jouable à blanc et ce qui ne l'est pas du tout : on ne les sépare
  // plus sur le texte (il a changé une fois déjà, le 12.10) ; nurTrocken
  // (via nurTrockenSpielbar) dit lequel des deux, à côté du compte des causes.
  ["aucune recette d'écran", "aucune recette"],
  [/sorte inconnue/, "pas de sorte inconnue"],
  [/^pas \d+ : (klick|doppelklick|fuelle|waehle|warte|lies) sans ancre/, "pas sans ancre"],
  [/^pas \d+ : (fuelle sans wert|waehle sans text|geh sans écran)/, "pas incomplet"],
  // Arrivée avec la fusion S2/K16 (train 53) : un pas de gabarit cite un champ
  // en template (${eingabe...}) que ce geste précis ne porte pas dans son
  // eingabe — distinct de « gabarit sans valeurs » (aucune valeur du tout).
  [/^pas \d+ : wert cite .+, que le geste ne porte pas/, "valeur de gabarit absente du geste"],
  ["essai interdit sans ancre d'action", "essai interdit sans ancre"],
  [/^essai par la base/, "basis fautif"],
  [/^WRONG ACTOR/, "WRONG ACTOR sans basis"],
  ["lecteur mitarbeiter sans konto", "lecteur sans konto"],
  ["profil de lecteur sans compte connu", "lecteur sans konto"],
  [/^acteur :/, "acteur sans compte valide"],
  [/^caméra :/, "caméra"],
  [/^contrôle inconnu/, "contrôle inconnu"],
  ["ancres absentes du balisage du banc", "ancre hors balisage"],
]);

export function ursacheVon(satz) {
  const s = String(satz || "");
  for (const [motiv, name] of URSACHEN) {
    if (motiv instanceof RegExp ? motiv.test(s) : s.includes(motiv)) return name;
  }
  return "autre";
}

/** Un objet aux clés ordonnées : le plus compté d'abord, puis l'alphabet. */
const geordnet = (zaehler) => Object.fromEntries(
  Object.entries(zaehler).sort((a, b) => (b[1] - a[1]) || (a[0] < b[0] ? -1 : 1)),
);

const leererEimer = () => ({ gesamt: 0, spielbar: 0, ausgeschlossen: 0, fehlerhaft: 0, nurTrocken: 0, schema: 0, ursachen: {} });

/**
 * LA MESURE, pure et déterministe : lit le Drehbuch, passe le juge de K9 sur
 * chaque geste des 28 jours, et rend le tableau SANS tête ni heure (elles
 * s'ajoutent à l'écriture, pour que deux mesures du même arbre soient égales).
 * Rend { tage, synthese, schemaSonstige }.
 */
export function joubarBerechnen(dir = DREHBUCH_DIR) {
  const { gesten, fehler: schema } = liesDrehbuch(dir);
  const inventar = inventarLesen();
  // Le catalogue des gabarits, comme le CLI du juge le charge : une famille
  // gagnée y rend jouables tous les gestes qui la nomment.
  const kat = katalogLesen();
  const katalog = kat.rezepte;

  // Les fautes de schéma retrouvent leur jour et leur source par le nom du
  // fichier qui les porte ; le reste (ids en double, nach absent) va à part.
  const schemaProTag = new Map();
  const schemaSonstige = [];
  for (const m of schema) {
    const x = /^(?:\[[^\]]*\] )?(\d{4}-\d{2}-\d{2})\.([a-z0-9]+)\.json(?:#\d+)?\s*:/.exec(m);
    if (!x) { schemaSonstige.push(m); continue; }
    const proQuelle = schemaProTag.get(x[1]) || new Map();
    proQuelle.set(x[2], (proQuelle.get(x[2]) || 0) + 1);
    schemaProTag.set(x[1], proQuelle);
  }

  // Le relevé nommé des gestes à blanc (recette à écrire) : la coordination
  // doit pouvoir découper les prochains lots de gabarits par famille (le
  // préfixe de la porte, qui est aussi le lot S2 dans GABARITS-EN-REVUE)
  // sans deviner. On ne note QUE l'identité (porte, famille, vue de départ,
  // jour, source) : aucun jugement sur le jour, juste ce que le juge a déjà
  // dit en passant.
  const aBlanc = [];
  const tage = MESSTAGE.map((tag) => {
    const { plan, fehler: ordnung } = ordneTag(gesten, tag);
    const quellen = {};
    const tagesUrsachen = {};
    const zaehle = (eimer, satz) => {
      const u = ursacheVon(satz);
      eimer.ursachen[u] = (eimer.ursachen[u] || 0) + 1;
      tagesUrsachen[u] = (tagesUrsachen[u] || 0) + 1;
    };
    for (const g of plan) {
      const q = QUELLEN.includes(g.quelle) ? g.quelle : "?";
      const eimer = quellen[q] || (quellen[q] = leererEimer());
      eimer.gesamt++;
      // LA MÊME RÈGLE QUE LE JUGE, par la MÊME fonction et non par une copie
      // (stillErwartet, pruefen.mjs) : la porte silencieuse est écartée avec
      // motif, ni jouable ni fautive (r35 / décision R3).
      if ((g.ecran && g.ecran.spielbar === false) || stillErwartet(g)) { eimer.ausgeschlossen++; continue; }
      const fehler = pruefeGesteAmSchirm(g, { inventar, katalog });
      if (!fehler.length) { eimer.spielbar++; continue; }
      eimer.fehlerhaft++;
      // La même règle que le juge (pruefeTag, pruefen.mjs) : la SEULE faute
      // « aucune recette d'écran » dont le geste a ses ancres à blanc laisse
      // le geste jouable à blanc, pas au jeu réel. On appelle la même
      // fonction (nurTrockenSpielbar) plutôt que de deviner sur la phrase :
      // le 12.10 au matin, le juge a changé son texte sans prévenir, et une
      // mesure par motif de la phrase se serait tue en silence (nurTrocken
      // tombé à 0 sans faute levée).
      if (fehler.length === 1 && nurTrockenSpielbar(g, katalog, rezeptFuerGeste)) {
        eimer.nurTrocken++;
        const tor = g.tor || null;
        aBlanc.push({
          tor, famille: tor ? tor.split(".")[0] : "sans porte",
          vue: g.lesen && g.lesen[0] ? g.lesen[0].schirm || null : null,
          tag, quelle: q,
        });
      }
      for (const satz of fehler) zaehle(eimer, satz);
    }
    for (const [q, n] of schemaProTag.get(tag) || []) (quellen[q] || (quellen[q] = leererEimer())).schema = n;
    if (ordnung.length) tagesUrsachen["ordre du jour"] = ordnung.length;
    const summe = (k) => Object.values(quellen).reduce((n, e) => n + e[k], 0);
    const inReihe = Object.fromEntries(
      [...QUELLEN, "?"].filter((q) => quellen[q]).map((q) => [q, { ...quellen[q], ursachen: geordnet(quellen[q].ursachen) }]),
    );
    return {
      tag,
      gesamt: summe("gesamt"), spielbar: summe("spielbar"), ausgeschlossen: summe("ausgeschlossen"),
      fehlerhaft: summe("fehlerhaft"), nurTrocken: summe("nurTrocken"), schema: summe("schema"), ordnung: ordnung.length,
      ursachen: geordnet(tagesUrsachen),
      quellen: inReihe,
    };
  });

  const summe = (k) => tage.reduce((n, t) => n + t[k], 0);
  const ursachenGesamt = {};
  for (const t of tage) for (const [u, n] of Object.entries(t.ursachen)) ursachenGesamt[u] = (ursachenGesamt[u] || 0) + n;
  const quellenGesamt = {};
  for (const t of tage) for (const [q, e] of Object.entries(t.quellen)) {
    const z = quellenGesamt[q] || (quellenGesamt[q] = leererEimer());
    for (const k of ["gesamt", "spielbar", "ausgeschlossen", "fehlerhaft", "nurTrocken", "schema"]) z[k] += e[k];
    for (const [u, n] of Object.entries(e.ursachen)) z.ursachen[u] = (z.ursachen[u] || 0) + n;
  }
  for (const q of Object.keys(quellenGesamt)) quellenGesamt[q].ursachen = geordnet(quellenGesamt[q].ursachen);
  const gesamt = summe("gesamt"), spielbar = summe("spielbar");
  const prozent = gesamt ? Math.round((spielbar / gesamt) * 1000) / 10 : 0;

  // Les trois plus gros obstacles (ordre de le propriétaire relayé le 12.10, via une
  // session sœur) : pour que la coordination redistribue sans chercher, on
  // nomme la cause, le nombre de jours qu'elle touche et ses fautifs, triés
  // par fautifs (le poids réel), à jours égal par nombre de jours.
  const joursProUrsache = {};
  for (const t of tage) for (const u of Object.keys(t.ursachen)) joursProUrsache[u] = (joursProUrsache[u] || 0) + 1;
  const obstaclesComplets = Object.entries(ursachenGesamt)
    .map(([cause, fautifs]) => ({ cause, jours: joursProUrsache[cause] || 0, fautifs }))
    .sort((a, b) => b.fautifs - a.fautifs || b.jours - a.jours);
  const topObstacles = obstaclesComplets.slice(0, 3);

  // Regroupement des gestes à blanc par famille (le préfixe de la porte, qui
  // est le découpage des lots de gabarits S2 dans GABARITS-EN-REVUE/LOTS.md)
  // et par vue de départ : la coordination découpe les prochains lots sur ce
  // groupement plutôt que de deviner. Les occurrences comptent les gestes
  // (un même jour peut rejouer la même porte), les portes sont l'ensemble
  // distinct (une seule recette couvre toutes ses occurrences).
  const grouper = (clef) => {
    const g = {};
    for (const a of aBlanc) {
      const k = a[clef] || "(aucune)";
      const e = g[k] || (g[k] = { occurrences: 0, portes: new Set() });
      e.occurrences++;
      if (a.tor) e.portes.add(a.tor);
    }
    return Object.fromEntries(
      Object.entries(g)
        .map(([k, e]) => [k, { occurrences: e.occurrences, portes: [...e.portes].sort() }])
        .sort((x, y) => y[1].occurrences - x[1].occurrences || (x[0] < y[0] ? -1 : 1)),
    );
  };
  const aBlancParFamille = grouper("famille");
  const aBlancParVue = grouper("vue");

  const synthese = {
    text: `jouables ${spielbar}/${gesamt} (${String(prozent).replace(".", ",")} %), à blanc ${summe("nurTrocken")} de plus (recette à écrire), écartés ${summe("ausgeschlossen")}, fautifs ${summe("fehlerhaft")}, fautes de schéma ${summe("schema") + schemaSonstige.length}, fautes d'ordre ${summe("ordnung")}, sur ${tage.length} jours`,
    gesamt, spielbar, prozent,
    nurTrocken: summe("nurTrocken"),
    ausgeschlossen: summe("ausgeschlossen"), fehlerhaft: summe("fehlerhaft"),
    schema: summe("schema") + schemaSonstige.length, ordnung: summe("ordnung"),
    tageGesamt: tage.length, tageFertig: tage.filter((t) => t.gesamt > 0 && !t.fehlerhaft && !t.schema && !t.ordnung).length,
    tageLeer: tage.filter((t) => !t.gesamt).length,
    gestenGelesen: gesten.length,
    ursachen: geordnet(ursachenGesamt),
    topObstacles,
    obstaclesComplets,
    aBlancParFamille,
    aBlancParVue,
    quellen: Object.fromEntries([...QUELLEN, "?"].filter((q) => quellenGesamt[q]).map((q) => [q, quellenGesamt[q]])),
  };
  const rezepte = { familien: [...katalog.keys()].sort(), fehler: kat.fehler };
  return { tage, synthese, rezepte, schemaSonstige };
}

/** La tête mesurée : celle de l'arbre, et celle du socle si le dépôt la connaît. */
export function kopfLesen(wurzel = RACINE) {
  const git = (ref) => {
    try { return execSync(`git rev-parse ${ref}`, { cwd: wurzel, stdio: ["ignore", "pipe", "ignore"] }).toString().trim(); }
    catch { return null; }
  };
  return { kopf: git("HEAD"), sockel: git("origin/v2-socle") };
}

/**
 * La phrase exigée par la coordination (décision de vocabulaire du 12.10,
 * relayée par une session sœur) : JOUABLE (au banc ET à l'écran, ce
 * tableau) n'est pas JOUÉ (K13, le banc seul) ; la phrase porte toujours
 * le mot, le dénominateur et le hash du socle mesuré, pour qu'un lecteur
 * ne confonde jamais les deux chiffres ni ne mesure contre une tête morte.
 */
export function ligneEtat(synthese, hash) {
  const pct = String(synthese.prozent).replace(".", ",");
  return `${synthese.spielbar} des ${synthese.gesamt} gestes jouables, ${pct} %, socle ${hash || "?"}`;
}

/** Le tableau entier, prêt à écrire : la mesure, la tête et l'heure. */
export function joubarTabelle(dir = DREHBUCH_DIR, { jetzt = () => new Date().toISOString(), wurzel = RACINE } = {}) {
  const r = joubarBerechnen(dir);
  const { kopf, sockel } = kopfLesen(wurzel);
  return {
    titel: "LAUF 4 · phase F · le tableau des jouables (juge de K9, jeu d'écran, sans navigateur)",
    befehl: "node scripts/v10/lauf4/joubar.mjs",
    fenster: { von: FENSTER.von, bis: FENSTER.bis, wintertage: WINTERTAGE.length },
    hinweis: "sans --banc-anker, les ancres ne sont pas confrontées : elles se mesurent à l'écran",
    gemessenAm: jetzt(),
    kopf, sockel,
    ligneEtat: ligneEtat(r.synthese, sockel || kopf),
    synthese: r.synthese,
    rezepte: r.rezepte,
    tage: r.tage,
    schemaSonstige: r.schemaSonstige,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const still = args.includes("--still");
  const t = joubarTabelle(arg("--drehbuch", DREHBUCH_DIR));
  const ziel = resolve(arg("--ziel", join(RACINE, ZIEL_REL)));
  writeFileSync(ziel, JSON.stringify(t, null, 1) + "\n");
  if (!still) for (const x of t.tage) {
    const q = Object.entries(x.quellen).map(([k, e]) => `${k} ${e.spielbar}/${e.gesamt}`).join(", ");
    console.log(`${x.tag} : ${x.spielbar}/${x.gesamt} jouable(s)${x.nurTrocken ? `, ${x.nurTrocken} à blanc` : ""}${x.ausgeschlossen ? `, ${x.ausgeschlossen} écarté(s)` : ""}${x.schema ? `, ${x.schema} faute(s) de schéma` : ""}${x.ordnung ? `, ${x.ordnung} faute(s) d'ordre` : ""}${q ? ` (${q})` : " (aucun fichier)"}`);
  }
  console.log(`LAUF 4 · joubar : ${t.ligneEtat} (${t.synthese.text}) ; écrit ${ZIEL_REL}`);
  console.log(`  trois plus gros obstacles : ${t.synthese.topObstacles.map((o) => `${o.cause} (${o.jours}j, ${o.fautifs} fautifs)`).join(" ; ")}`);
}
