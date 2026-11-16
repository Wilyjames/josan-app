// ============================================================
//  LAUF 4 · K9 · « L'ÉCRAN SAURA-T-IL JOUER CE GESTE ? » (Wortlaut 540, Wortlaut 541).
//
//  Le concept le dit du banc (§3, point 4) : « un geste structuré que le banc
//  ne sait pas jouer est un défaut de conversion, trouvé en secondes ». Le
//  joueur de l'écran a besoin du même juge, et il doit rendre son verdict
//  SANS navigateur, SANS base et SANS état de session : les lots qui écrivent
//  des gestes (K4 à K8, K10) travaillent dans le cloud, où rien de tout cela
//  n'existe.
//
//  Ce module lit les gestes d'un jour (ou de toute la fenêtre) et dit, geste
//  par geste, ce qui empêcherait l'exécuteur générique de le jouer :
//    · aucune recette (une porte sans un seul pas : l'exécuteur ne devine pas) ;
//    · un pas de sorte inconnue, sans ancre, sans valeur ;
//    · un écran de départ ou de lecteur qui n'est pas une adresse de l'app ;
//    · un compte d'acteur ou de lecteur inconnu (un lecteur Mitarbeiter sans konto) ;
//    · un essai interdit sans son ancre d'action, ou dont `eingabe.basis` est fautif ;
//    · une caméra mal décrite.
//  Il lit aussi l'inventaire de l'app (`APP-STRUKTUR-LAUF-3.json`, 68 vues) :
//  un écran nommé « wochenplan » (le libellé du menu) au lieu de « plan »
//  (l'id de la vue) se voit ici, et non trois semaines plus tard devant Chrome.
//
//  Il ne peut PAS dire si une ancre existe dans l'app : cela se mesure à
//  l'écran, ou par le balisage du banc (`--banc-anker`, §4.2 du concept). Ce
//  qu'il ne sait pas, il ne le déclare pas : il le compte à part.
//
//  Usage :
//    node scripts/v10/lauf4/ecran/pruefen.mjs [--tag 2026-11-26] [--drehbuch D]
//        [--banc-anker fichier.json] [--still]
//  Sortie 0 si chaque geste est jouable à l'écran, 1 sinon (chaque faute nommée).
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { liesDrehbuch, DREHBUCH_DIR, KONTROLLEN, RACINE } from "../geste-schema.mjs";
import { ordneTag, testTage, ohneJ0Fensterfehler } from "./tagesplan.mjs";
import { schirmAdresse, schirmForm, ZUSTAND_WOERTER } from "./seite.mjs";
import { schritteVon, schritteFuer, pruefeSchritte, schreibt, schrittArt, aktionsAnker, trockenAnker, trockenSchritte, ankerGegenBanc, nurTrockenSpielbar, blindeSchritte, blindeLast } from "./schritte.mjs";
import { katalogLesen, rezeptFuerGeste, rezeptFehlt } from "./rezepte.mjs";
import { inventarLesen as invLesen, istP5, p5Tuer } from "./p5.mjs";
import { kameraFolien } from "./kamera.mjs";
import { pruefeBasis, basisNoetig } from "./verbot.mjs";
import { kontoPruefen, kontoFuerLeser } from "./konten.mjs";
import { blindName, BLINDE_ANKER } from "./befehle.mjs";

export { inventarLesen } from "./p5.mjs";

/** La vue qu'un écran nomme, ou null (un chemin littéral, un onglet du Mitarbeiter). */
export function ansichtVon(schirm, profil = null) {
  if (schirm && typeof schirm === "object") return String(schirm.view || schirm.schirm || "") || null;
  const roh = String(schirm == null ? "" : schirm).trim();
  if (!roh || roh.startsWith("/")) return null;
  const { kopf } = schirmForm(roh, { profil });
  return !kopf || /^ma[/:]/.test(kopf) ? null : kopf;
}

/**
 * Les écrans dont l'id ressemble à celui qu'on cherche, pour nommer le bon.
 * Un onglet du Mitarbeiter est rendu sous sa forme adressable (« ma/antr ») :
 * la phrase du refus se recopie telle quelle dans le geste.
 */
export function nachbarn(id, ansichten, n = 4, tabs = new Set()) {
  const x = String(id || "").toLowerCase();
  const nah = (a) => a.includes(x.slice(0, 4)) || x.includes(a) || a.includes(x);
  return [...[...ansichten].filter(nah), ...[...tabs].filter(nah).map((t) => `ma/${t}`)].slice(0, n);
}

/** Ce qu'un écran mal nommé EST, s'il est autre chose qu'une vue. */
export function schirmArt(id, inventar) {
  if (!id) return null;
  if (inventar.tabs.has(id)) return `c'est un onglet du Mitarbeiter : « ma/${id} »`;
  if (inventar.p5.has(id)) {
    const t = p5Tuer(id, { inventar });
    return t.fehlt ? `c'est un écran P5, et ${t.fehlt}` : `c'est un écran P5 : le joueur y arrive par sa vue hôte « ${t.schirm || "l'écran courant"} » et ouvre son volet (${(t.voletAnker || []).join(", ") || "aucune ancre connue"})`;
  }
  if (inventar.funktionen && inventar.funktionen.has(id)) return "c'est une ancre de fonction, pas un écran : nommer la vue, et viser l'ancre dans un pas ou dans lesen";
  return null;
}

/**
 * LA PORTE SILENCIEUSE EST ÉCARTÉE AVEC MOTIF, PAS JUGÉE (r35, Inhaber
 * 28.10.2026 ; décision R3 de la coordination, 31.10.2026).
 * `still` est une CLASSE D'ISSUE à part entière : la porte marquée silencieuse
 * (R3.3 P2) est SAUTÉE faute de droit — elle n'écrit rien et ne rend ni « ok »
 * ni « refus » (`{ gesetzt: false, still: true }`, lu par banc/ergebnis.mjs,
 * art « still »). `geste-schema.mjs` l'accepte depuis ce jour-là et
 * `kontrollen.mjs` la produit par son oracle de garde ; SEULS LES DEUX
 * COMPTEURS D'ÉCRAN l'ignoraient.
 *
 * Elle se compte donc comme un geste ÉCARTÉ AVEC MOTIF : ni jouable, ni une
 * faute. « La porte se tait exprès » n'est pas un constat à reprendre, et la
 * juger lui réclamerait la recette d'un geste que personne ne jouera.
 *
 * LA RÈGLE VIT ICI, UNE SEULE FOIS, parce que DEUX compteurs la lisent :
 * `pruefeTag` ci-dessous et la boucle de `joubar.mjs`. Recopier le test aurait
 * laissé les deux dériver — c'est exactement le défaut qui a fait manquer la
 * première mesure de ce poste.
 */
export function stillErwartet(g) {
  return !!(g && g.erwartet && g.erwartet.ergebnis === "still");
}

/**
 * Les fautes d'UN geste, du point de vue de l'écran. Rend une liste de
 * phrases ; vide = l'exécuteur générique sait le jouer.
 */
export function pruefeGesteAmSchirm(g, { bancAnker = null, inventar = null, katalog = null } = {}) {
  const f = [];
  const nenne = (m) => f.push(m);
  if (g.ecran && g.ecran.spielbar === false) return f;        // écarté avec son motif, et c'est écrit

  try { kontoPruefen(g.akteur && g.akteur.konto); } catch (e) { nenne(`acteur : ${e.message}`); }

  const inv = inventar || invLesen();
  const pruefeSchirm = (schirm, wo, profil = (g.akteur && g.akteur.profil) || null) => {
    try { schirmAdresse(schirm, g.tag, { profil }); } catch (e) {
      // Un écran que l'adresse ne sait pas lire est souvent autre chose qu'une
      // vue : on le DIT, au lieu de laisser chercher.
      const art = schirmArt(ansichtVon(schirm, profil) || "", inv);
      nenne(`${wo} : ${e.message}${art ? ` ; ${art}` : ""}`);
      return;
    }
    const a = ansichtVon(schirm, profil);
    if (a && inv.ansichten.size && !inv.ansichten.has(a)) {
      // Un écran P5 n'est pas une faute : le joueur y arrive par sa vue hôte
      // et ouvre son volet (p5.mjs). Seule une porte qui ne mène à rien l'est.
      if (istP5(a, inv)) {
        const t = p5Tuer(a, { inventar: inv });
        if (!t.fehlt) return;
        nenne(`${wo} : ${t.fehlt}`);
        return;
      }
      // L'ÉCHELLE DES NOMS SAIT SOUVENT POURQUOI (schirmnamen.mjs) : une
      // section du menu, un début de titre, un titre que deux vues portent, un
      // onglet nommé par un autre profil. Quand elle le sait, c'est elle qui
      // parle, parce qu'elle dit QUOI ÉCRIRE. Quand elle ne sait rien de plus
      // que « inconnu », la phrase d'ici vaut mieux : elle nomme les voisines.
      const f = typeof schirm === "string" ? schirmForm(schirm, { profil }) : {};
      if (f.fehlt && f.grund && f.grund !== "unbekannt") { nenne(`${wo} : ${f.fehlt}`); return; }
      const art = schirmArt(a, inv);
      const nah = nachbarn(a, inv.ansichten, 4, inv.tabs);
      nenne(`${wo} : « ${a} » n'est pas un id de vue de l'app (l'inventaire en porte ${inv.ansichten.size})`
        + (art ? ` ; ${art}` : nah.length ? ` ; voisines : ${nah.join(", ")}` : ""));
    }
  };
  // Les pas d'abord : le gabarit de la famille peut donner l'écran de départ.
  const gefunden = schritteFuer(g, katalog, rezeptFuerGeste);
  // `braucht` NE SE JUGE QUE SUR LES PAS QUI SERONT JOUÉS. Un essai interdit
  // ne joue jamais les pas du gabarit : `verbotSpielen` ne prend que les pas
  // PROPRES du geste (`schritteVon`) et l'ancre de l'action. Lui réclamer les
  // valeurs du gabarit le ferait tomber de jouable à fautif pour des pas que
  // personne ne jouera (mesure de CET, 12.10 au soir).
  const refusErwartet = !!(g.erwartet && g.erwartet.ergebnis === "refus");
  if (gefunden && gefunden.fehlt.length && !refusErwartet) {
    nenne(`${gefunden.quelle} exige des valeurs que le geste ne porte pas : ${gefunden.fehlt.join(", ")}`);
  }
  const schritte = gefunden && !gefunden.fehlt.length ? gefunden.schritte : schritteVon(g);
  const schirm = (gefunden && gefunden.schirm) || (g.rezept && g.rezept.schirm);
  if (schirm) pruefeSchirm(schirm, "écran de départ");
  // `eingabe` EST PASSÉ, et ce n'était pas le cas : le juge appelait
  // `pruefeSchritte(schritte)` sans elle, donc la vérification des chemins
  // cités ne tournait PAS du tout de son côté, pendant que le joueur
  // (spielen.mjs) la faisait. Le juge disait vert, le jeu levait « valeur
  // introuvable ». C'est la moitié invisible du défaut que CET a trouvé sur
  // la forme d'interpolation.
  if (schritte) for (const x of pruefeSchritte(schritte, g.eingabe || {})) nenne(x);
  for (const s of schritte || []) if (s.geh) pruefeSchirm(s.geh, "pas « geh »");

  // LA LOI POSITIVE DES COMMANDES SANS QUESTION (befehle.mjs). L'app déclare
  // par `braucht` nul qu'une commande écrit au premier clic, sans champ ni
  // confirmation : jouer une telle commande est un GESTE, pas un constat.
  // Deux fautes, et aucune n'est devinée : la liste se calcule depuis la
  // table de l'app, et un septième `braucht` nul y entrerait le jour de son
  // commit.
  for (const b of blindeSchritte(schritte || [])) {
    if (b.nav) {
      nenne(`pas ${b.i} : « ${b.art} ${b.anker} » est marqué nav, mais c'est une ${blindName(b.anker)} : `
        + "elle écrit au premier clic, et le jeu à blanc joue les clics de navigation ; retirer nav");
    }
    if (g.tor === null || g.tor === undefined) {
      nenne(`pas ${b.i} : « ${b.art} ${b.anker} » joue une ${blindName(b.anker)}, qui écrit au premier clic, `
        + "et le geste ne nomme aucune porte (tor nul, il se dit lecture) : nommer la porte écrite, "
        + "ou viser l'ancre dans lesen au lieu de la cliquer");
    }
  }

  const refus = refusErwartet;
  if (refus) {
    try {
      if (!aktionsAnker(g, katalog, rezeptFuerGeste)) nenne("essai interdit sans ancre d'action : ni rezept.schritte, ni rezept.anker, ni le gabarit d'une famille ou d'une porte");
    } catch (e) { nenne(`essai interdit : son ancre d'action ne se résout pas — ${e.message}`); }
    if (basisNoetig(g)) for (const x of pruefeBasis(g.eingabe && g.eingabe.basis)) nenne(`essai par la base : ${x}`);
    if ((g.kontrollen || []).includes("WRONG ACTOR") && !(g.eingabe && g.eingabe.basis))
      nenne("WRONG ACTOR : la base doit être essayée aussi (eingabe.basis absent)");
  } else if (g.tor !== null && !schritte && !(gefunden && gefunden.fehlt.length)) {
    // Une porte sans pas, mais avec ses ancres : le jeu à blanc la traverse
    // (phase D), le jeu réel ne la joue pas. Les deux se disent, séparément.
    // LE MÊME REFUS NOMMÉ QUE LE JOUEUR, mot pour mot (rezepte.mjs) : le lot
    // qui écrit le geste n'a pas à lire un BEWEIS pour savoir quoi écrire.
    nenne(rezeptFehlt(g, katalog).grund);
  }

  for (const [i, l] of (g.lesen || []).entries()) {
    pruefeSchirm(l.schirm, `lecteur ${i} (${l.profil})`, l.profil);
    try { kontoFuerLeser(l, g); } catch (e) { nenne(`lecteur ${i} : ${e.message}`); }
    // UNE ABSENCE ET UNE PRÉSENCE NE SE DEMANDENT PAS ENSEMBLE : `ohne` dit
    // « rien de cela sous cette ancre », `wert` et `zustand` disent « ceci ».
    // Les deux à la fois ne se joue pas, et le dire ici vaut mieux que de
    // choisir à la place du lot qui a écrit le geste.
    if (l && l.ohne !== undefined && (l.wert !== undefined || l.zustand !== undefined)) {
      nenne(`lecteur ${i} : ohne et ${l.wert !== undefined ? "wert" : "zustand"} ensemble se contredisent `
        + "(ohne dit « rien de cela sous cette ancre », l'autre dit « ceci ») : garder l'un des deux, "
        + "et au besoin écrire deux lecteurs");
    }
  }

  try { kameraFolien(g); } catch (e) { nenne(`caméra : ${e.message}`); }

  for (const k of g.kontrollen || []) if (!KONTROLLEN.includes(k)) nenne(`contrôle inconnu : ${k}`);

  if (bancAnker) {
    const anker = [...trockenAnker(schritte || []).geprueft, ...((g.rezept && g.rezept.anker) || [])];
    const c = ankerGegenBanc(g, schirm, anker, bancAnker);
    if (c.geprueft && c.fehlend.length) nenne(`ancres absentes du balisage du banc : ${c.fehlend.join(", ")}`);
  }
  return f;
}

/**
 * Un jour entier. Rend { tag, anzahl, spielbar, uebersprungen, fehler: [{ id, fehler }],
 *   ohneAnkerPruefung, profile, schirme, kontrollen }.
 * `ohneAnkerPruefung` compte ce qu'aucun relevé statique ne peut juger : les
 * ancres, faute du balisage du banc. On ne le déclare pas vert.
 */
/**
 * CE QU'UN ROUGE DEVIENT QUAND SEUL UN ÉCRAN PEUT LE FERMER (décision de la
 * coordination, 15.10.2026, sur une question d'A2) : il se requalifie en
 * DÉPENDANCE DE LA PORTE D, nommée et datée — il ne se tait pas, et il ne
 * passe pas en vert. Ce juge disait DEUX de ces relevés en TOTAL seulement, et
 * le geste restait muet : un lot qui lisait le jugement de SON geste n'y
 * voyait rien. Chaque geste porte maintenant sa dépendance.
 */
export const PORTE_D_AM = "15.10.2026";
const warteD = (quoi) => `dépendance de la porte D (requalifiée le ${PORTE_D_AM}) : ${quoi}`;

export function pruefeTag(gesten, tag, opts = {}) {
  const { plan, fehler: ordnung } = ordneTag(gesten, tag);
  const fehler = ordnung.map((m) => ({ id: "(ordre du jour)", fehler: [m] }));
  const profile = new Set(), schirme = new Set(), kontrollen = new Set();
  let spielbar = 0, uebersprungen = 0, ohneAnkerPruefung = 0, nurTrocken = 0;
  // Les commandes sans question, COMPTÉES même quand elles ne sont pas une
  // faute : un geste qui en joue une écrit au premier clic, et un essai
  // interdit qui en vise une écrit si l'app le laisse passer. Le compte dit
  // combien de gestes du jour portent ce risque, au lieu de le laisser
  // dormir dans sept recettes.
  const blind = { spielt: 0, versucht: 0 };
  // LES ÉTATS ÉCRITS EN PHRASE, comptés sans être refusés. Hors du
  // vocabulaire déclaré (seite.mjs), l'état attendu doit être CONTENU dans le
  // `status`, une classe, le libellé ou le `title` de l'élément : un mot y
  // arrive, une phrase presque jamais. Ce que ce juge ne peut pas trancher
  // sans écran, il le COMPTE au lieu de le déclarer vert ou rouge.
  let zustandPhrasen = 0;
  // LA PORTE D, LE COMPTE QUE CE JUGE PEUT TENIR SANS ÉCRAN : un geste dont la
  // recette ne fait qu'ARRIVER (geh, warte, un clic nav) et qui nomme pourtant
  // une porte. Ce n'est PAS une faute ici — huit gabarits du catalogue sont
  // dans ce cas et sont justes, leur porte partant au montage (`useEffect`,
  // sans bouton) ; mais leur preuve est alors sur le FIL et non dans les pas,
  // et c'est le joueur qui l'exige (`gesteBezeugt`, spielen.mjs). Ce juge
  // COMPTE, pour que personne ne prenne un PASS d'arrivée pour un geste.
  let ohneAktion = 0;
  const wartetAufD = [];
  // Les lectures d'ABSENCE, et celles qui n'ont pas de témoin : une absence
  // est vraie sur un écran vide, donc un vert sans témoin vaut moins qu'un
  // vert avec. Le compte le dit au lieu de le laisser croire.
  const ohne = { lecteurs: 0, ohneZeuge: 0 };
  for (const g of plan) {
    // r35 / R3 : écarté avec motif — le geste non jouable déclaré tel, et la
    // porte silencieuse, qui ne rend ni ok ni refus (stillErwartet).
    if ((g.ecran && g.ecran.spielbar === false) || stillErwartet(g)) { uebersprungen++; continue; }
    const warum = [];                      // ce que seul l'écran peut fermer, pour CE geste
    const f = pruefeGesteAmSchirm(g, opts);
    if (f.length) {
      fehler.push({ id: g.id, fehler: f });
      if (f.length === 1 && nurTrockenSpielbar(g, opts.katalog, rezeptFuerGeste)) nurTrocken++;
    } else spielbar++;
    if (!opts.bancAnker) ohneAnkerPruefung++;
    profile.add(g.akteur && g.akteur.profil);
    if (g.rezept && g.rezept.schirm) schirme.add(typeof g.rezept.schirm === "string" ? g.rezept.schirm : JSON.stringify(g.rezept.schirm));
    for (const l of g.lesen || []) schirme.add(typeof l.schirm === "string" ? l.schirm : JSON.stringify(l.schirm));
    for (const k of g.kontrollen || []) kontrollen.add(k);
    for (const l of g.lesen || []) {
      if (l.ohne !== undefined) { ohne.lecteurs++; if (l.ohne === true && !l.zeuge) ohne.ohneZeuge++; }
      if (l.zustand === undefined || l.zustand === null) continue;
      const z = String(l.zustand).trim().toLowerCase();
      if (!ZUSTAND_WOERTER.includes(z) && /\s/.test(z)) {
        zustandPhrasen++;
        warum.push(warteD(`le lecteur ${l.profil} attend l'état « ${String(l.zustand).trim()} », hors du vocabulaire déclaré`
          + " : il se juge par le status, une classe, le libellé ou le title de l'élément, donc à l'écran et pas ici"));
      }
    }
    if (g.tor !== null && g.tor !== undefined && !(g.erwartet && g.erwartet.ergebnis === "refus")) {
      const t = schritteFuer(g, opts.katalog, rezeptFuerGeste);
      const pas = (t && t.schritte) || [];
      if (pas.length && !pas.some(schreibt)) {
        ohneAktion++;
        warum.push(warteD(`aucun pas de sa recette n'agit (${pas.map((x) => schrittArt(x) || "?").join("+")})`
          + " : si sa porte part au montage du composant, la trace de ce geste est SUR LE FIL (une écriture mesurée)"
          + " et non dans ses pas — le joueur l'exige avant tout PASS (gesteBezeugt), et elle ne se mesure qu'à l'écran"));
      }
    }
    const bl = blindeLast(g, opts.katalog, rezeptFuerGeste);
    if (bl.gespielt.length) blind.spielt++;
    if (bl.versucht) blind.versucht++;
    if (warum.length) wartetAufD.push({ id: g.id, warum });
  }
  return {
    tag, anzahl: plan.length, spielbar, uebersprungen, fehler, ohneAnkerPruefung, nurTrocken, blindeBefehle: blind, zustandPhrasen, ohneLesungen: ohne, ohneAktion, wartetAufD,
    profile: [...profile].filter(Boolean).sort(), schirme: [...schirme].sort(), kontrollen: [...kontrollen].sort(),
  };
}

/** Toute la fenêtre, ou un seul jour. Rend { tage, fehler, anzahl, spielbar }. */
export function pruefeFenster(dir = DREHBUCH_DIR, { tag = null, ...opts } = {}) {
  const { gesten, fehler: rohSchema } = liesDrehbuch(dir);
  const schema = ohneJ0Fensterfehler(rohSchema);   // le J0 précède la fenêtre par construction (tagesplan.mjs)
  const tage = (tag ? [tag] : testTage()).map((t) => pruefeTag(gesten, t, opts)).filter((r) => tag || r.anzahl);
  return {
    schema, tage,
    anzahl: tage.reduce((n, r) => n + r.anzahl, 0),
    spielbar: tage.reduce((n, r) => n + r.spielbar, 0),
    nurTrocken: tage.reduce((n, r) => n + r.nurTrocken, 0),
    ohneAktion: tage.reduce((n, r) => n + r.ohneAktion, 0),
    wartetAufD: tage.reduce((n, r) => n + r.wartetAufD.length, 0),
    blindeBefehle: {
      spielt: tage.reduce((n, r) => n + r.blindeBefehle.spielt, 0),
      versucht: tage.reduce((n, r) => n + r.blindeBefehle.versucht, 0),
    },
    zustandPhrasen: tage.reduce((n, r) => n + r.zustandPhrasen, 0),
    ohneLesungen: {
      lecteurs: tage.reduce((n, r) => n + r.ohneLesungen.lecteurs, 0),
      ohneZeuge: tage.reduce((n, r) => n + r.ohneLesungen.ohneZeuge, 0),
    },
    fehler: tage.reduce((n, r) => n + r.fehler.length, 0),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const args = process.argv.slice(2);
  const arg = (n, d = null) => { const i = args.indexOf(n); return i >= 0 && args[i + 1] && !args[i + 1].startsWith("--") ? args[i + 1] : d; };
  const still = args.includes("--still");
  const bancAnker = arg("--banc-anker") ? JSON.parse(readFileSync(arg("--banc-anker"), "utf8")) : null;
  const kat = katalogLesen(arg("--rezepte", undefined));
  for (const f of kat.fehler) console.error(`gabarit refusé : ${f}`);
  if (kat.rezepte.size) console.log(`catalogue : ${kat.rezepte.size} famille(s) — ${[...kat.rezepte.keys()].join(", ")}`);
  const r = pruefeFenster(arg("--drehbuch", DREHBUCH_DIR), { tag: arg("--tag"), bancAnker, katalog: kat.rezepte });
  for (const x of r.schema) console.error(`schéma : ${x}`);
  for (const t of r.tage) {
    if (!still) console.log(`${t.tag} : ${t.anzahl} geste(s), ${t.spielbar} jouable(s) à l'écran, ${t.fehler.length} à reprendre${t.uebersprungen ? `, ${t.uebersprungen} écarté(s) avec motif` : ""}`
      + `${t.profile.length ? ` · profils : ${t.profile.join(", ")}` : ""}`);
    for (const e of t.fehler) for (const m of e.fehler) console.error(`  ${e.id} : ${m}`);
  }
  const ohne = r.tage.reduce((n, t) => n + t.ohneAnkerPruefung, 0);
  if (ohne) console.log(`  ${ohne} geste(s) dont les ancres ne sont pas confrontées : dépendance de la porte D`
    + ` (requalifiée le ${PORTE_D_AM}) — elles se mesurent à l'écran, ou avec --banc-anker dès que le banc rend sa table`);
  // LE GESTE LE DIT, PAS SEULEMENT LE TOTAL (décision du 15.10) : chaque geste
  // qui attend la porte D est nommé avec son motif. La liste est bornée pour
  // que la sortie reste courte, et le total est toujours dit.
  const warten = r.tage.flatMap((t) => t.wartetAufD);
  if (warten.length) {
    console.log(`  ${warten.length} geste(s) ATTENDENT LA PORTE D (ni faute, ni vert — requalifiés le ${PORTE_D_AM})`);
    for (const w of warten.slice(0, 12)) for (const m of w.warum) console.log(`    ${w.id} : ${m}`);
    if (warten.length > 12) console.log(`    … et ${warten.length - 12} autre(s) ; la liste entière est dans pruefeFenster().tage[].wartetAufD`);
  }
  if (r.zustandPhrasen) console.log(`  ${r.zustandPhrasen} lecteur(s) dont le zustand est une PHRASE : hors du vocabulaire déclaré, `
    + "l'état attendu doit être contenu dans le status, une classe, le libellé ou le title de l'élément ; cela se mesure à l'écran, pas ici");
  if (r.ohneLesungen.lecteurs) console.log(`  ${r.ohneLesungen.lecteurs} lecture(s) d'absence, dont ${r.ohneLesungen.ohneZeuge} sans témoin nommé `
    + "(une absence est vraie sur un écran vide : sans témoin, c'est l'arrivée à l'écran qui en tient lieu)");
  const bl = r.blindeBefehle;
  if (bl.spielt || bl.versucht) console.log(`  commandes sans question (${BLINDE_ANKER.join(", ")}) : ${bl.spielt} geste(s) en jouent une, `
    + `${bl.versucht} essai(s) interdit(s) en visent une — un clic y écrit sans confirmation à annuler`);
  if (r.ohneAktion) console.log(`  ${r.ohneAktion} geste(s) dont la recette ne fait qu'ARRIVER (aucun pas qui agit) : leur porte doit partir au montage, et l'écriture se mesure sur le fil — le joueur exige cette trace avant tout PASS (porte D)`);
  console.log(`LAUF 4 · écran · pruefen : ${r.anzahl} geste(s), ${r.spielbar} jouable(s) pour de bon, ${r.nurTrocken} de plus à blanc (recette à écrire), ${r.fehler} à reprendre, ${r.schema.length} faute(s) de schéma.`);
  process.exit(r.fehler || r.schema.length ? 1 : 0);
}
