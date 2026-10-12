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
import { ordneTag, fensterTage } from "./tagesplan.mjs";
import { schirmAdresse, schirmForm } from "./seite.mjs";
import { schritteVon, schritteFuer, pruefeSchritte, aktionsAnker, trockenAnker, trockenSchritte, ankerGegenBanc } from "./schritte.mjs";
import { katalogLesen, rezeptFuerGeste } from "./rezepte.mjs";
import { kameraFolien } from "./kamera.mjs";
import { pruefeBasis, basisNoetig } from "./verbot.mjs";
import { kontoPruefen, kontoFuerLeser } from "./konten.mjs";

/**
 * L'inventaire de l'app (`APP-STRUKTUR-LAUF-3.json`) : les 68 ids de vue, et
 * aussi les onglets du Mitarbeiter et les écrans P5, pour qu'un écran mal
 * nommé s'entende dire CE QU'IL EST au lieu d'un simple « inconnu ».
 */
let INVENTAR = null;
export function inventarLesen(datei = join(RACINE, "docs", "AUTOPILOT", "VT2609", "APP-STRUKTUR-LAUF-3.json")) {
  if (INVENTAR) return INVENTAR;
  const leer = { ansichten: new Set(), tabs: new Set(), p5: new Set(), funktionen: new Set() };
  try {
    if (!existsSync(datei)) return (INVENTAR = leer);
    const e = JSON.parse(readFileSync(datei, "utf8")).elemente || [];
    const ids = (art) => new Set(e.filter((x) => x && x.art === art).map((x) => x.id));
    INVENTAR = { ansichten: ids("ansicht"), tabs: ids("ma-tab"), p5: ids("schirm-p5"), funktionen: ids("funktion") };
  } catch { INVENTAR = leer; }
  return INVENTAR;
}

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
  if (inventar.p5.has(id)) return "c'est un écran P5, qui n'a pas d'adresse propre : nommer la vue qui le porte, et ouvrir le volet par un pas";
  if (inventar.funktionen && inventar.funktionen.has(id)) return "c'est une ancre de fonction, pas un écran : nommer la vue, et viser l'ancre dans un pas ou dans lesen";
  return null;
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

  const inv = inventar || inventarLesen();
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
      const art = schirmArt(a, inv);
      const nah = nachbarn(a, inv.ansichten, 4, inv.tabs);
      nenne(`${wo} : « ${a} » n'est pas un id de vue de l'app (l'inventaire en porte ${inv.ansichten.size})`
        + (art ? ` ; ${art}` : nah.length ? ` ; voisines : ${nah.join(", ")}` : ""));
    }
  };
  // Les pas d'abord : le gabarit de la famille peut donner l'écran de départ.
  const gefunden = schritteFuer(g, katalog, rezeptFuerGeste);
  if (gefunden && gefunden.fehlt.length) nenne(`${gefunden.quelle} exige des valeurs que le geste ne porte pas : ${gefunden.fehlt.join(", ")}`);
  const schritte = gefunden && !gefunden.fehlt.length ? gefunden.schritte : schritteVon(g);
  const schirm = (gefunden && gefunden.schirm) || (g.rezept && g.rezept.schirm);
  if (schirm) pruefeSchirm(schirm, "écran de départ");
  if (schritte) for (const x of pruefeSchritte(schritte)) nenne(x);
  for (const s of schritte || []) if (s.geh) pruefeSchirm(s.geh, "pas « geh »");

  const refus = g.erwartet && g.erwartet.ergebnis === "refus";
  if (refus) {
    if (!aktionsAnker(g)) nenne("essai interdit sans ancre d'action : ni rezept.schritte ni rezept.anker");
    if (basisNoetig(g)) for (const x of pruefeBasis(g.eingabe && g.eingabe.basis)) nenne(`essai par la base : ${x}`);
    if ((g.kontrollen || []).includes("WRONG ACTOR") && !(g.eingabe && g.eingabe.basis))
      nenne("WRONG ACTOR : la base doit être essayée aussi (eingabe.basis absent)");
  } else if (g.tor !== null && !schritte && !(gefunden && gefunden.fehlt.length)) {
    // Une porte sans pas, mais avec ses ancres : le jeu à blanc la traverse
    // (phase D), le jeu réel ne la joue pas. Les deux se disent, séparément.
    nenne(trockenSchritte(g)
      ? `recette à écrire : la porte ${g.tor} n'a pas de pas ; ses ancres (${trockenSchritte(g).map((x) => x.warte).join(", ")}) suffisent au jeu à blanc, pas au jeu réel${g.rezept && g.rezept.familie ? ` (famille ${g.rezept.familie} : un gabarit dans scripts/v10/lauf4/ecran/rezepte/${g.rezept.familie}.json jouerait les autres gestes de cette famille)` : ""}`
      : "aucune recette : une porte sans un seul pas ne se joue pas, et aucune ancre n'est nommée (rezept.schritte ou rezept.anker)");
  }

  for (const [i, l] of (g.lesen || []).entries()) {
    pruefeSchirm(l.schirm, `lecteur ${i} (${l.profil})`, l.profil);
    try { kontoFuerLeser(l, g); } catch (e) { nenne(`lecteur ${i} : ${e.message}`); }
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
export function pruefeTag(gesten, tag, opts = {}) {
  const { plan, fehler: ordnung } = ordneTag(gesten, tag);
  const fehler = ordnung.map((m) => ({ id: "(ordre du jour)", fehler: [m] }));
  const profile = new Set(), schirme = new Set(), kontrollen = new Set();
  let spielbar = 0, uebersprungen = 0, ohneAnkerPruefung = 0, nurTrocken = 0;
  for (const g of plan) {
    if (g.ecran && g.ecran.spielbar === false) { uebersprungen++; continue; }
    const f = pruefeGesteAmSchirm(g, opts);
    if (f.length) {
      fehler.push({ id: g.id, fehler: f });
      if (f.length === 1 && f[0].startsWith("recette à écrire")) nurTrocken++;
    } else spielbar++;
    if (!opts.bancAnker) ohneAnkerPruefung++;
    profile.add(g.akteur && g.akteur.profil);
    if (g.rezept && g.rezept.schirm) schirme.add(typeof g.rezept.schirm === "string" ? g.rezept.schirm : JSON.stringify(g.rezept.schirm));
    for (const l of g.lesen || []) schirme.add(typeof l.schirm === "string" ? l.schirm : JSON.stringify(l.schirm));
    for (const k of g.kontrollen || []) kontrollen.add(k);
  }
  return {
    tag, anzahl: plan.length, spielbar, uebersprungen, fehler, ohneAnkerPruefung, nurTrocken,
    profile: [...profile].filter(Boolean).sort(), schirme: [...schirme].sort(), kontrollen: [...kontrollen].sort(),
  };
}

/** Toute la fenêtre, ou un seul jour. Rend { tage, fehler, anzahl, spielbar }. */
export function pruefeFenster(dir = DREHBUCH_DIR, { tag = null, ...opts } = {}) {
  const { gesten, fehler: schema } = liesDrehbuch(dir);
  const tage = (tag ? [tag] : fensterTage()).map((t) => pruefeTag(gesten, t, opts)).filter((r) => tag || r.anzahl);
  return {
    schema, tage,
    anzahl: tage.reduce((n, r) => n + r.anzahl, 0),
    spielbar: tage.reduce((n, r) => n + r.spielbar, 0),
    nurTrocken: tage.reduce((n, r) => n + r.nurTrocken, 0),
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
  if (ohne) console.log(`  ${ohne} geste(s) dont les ancres ne sont pas confrontées (sans --banc-anker, elles se mesurent à l'écran)`);
  console.log(`LAUF 4 · écran · pruefen : ${r.anzahl} geste(s), ${r.spielbar} jouable(s) pour de bon, ${r.nurTrocken} de plus à blanc (recette à écrire), ${r.fehler} à reprendre, ${r.schema.length} faute(s) de schéma.`);
  process.exit(r.fehler || r.schema.length ? 1 : 0);
}
