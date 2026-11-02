// ============================================================
//  LAUF 4 · K9 · LES NOMS D'ÉCRAN DU DREHBUCH, LUS DANS L'APP (Wortlaut 540,
//  Wortlaut 541).
//
//  MESURE DU 12.10, après la pose des neuf faits de K4 : sur les 13 942 noms
//  d'écran du Drehbuch, 4 365 ne se résolvaient pas, et ce n'était pas la
//  faute des lots de gestes. Ils écrivent l'écran comme le menu de l'app
//  l'écrit — « Leistungsnachweise », « Unterkunft », « Lohn » — c'est-à-dire
//  par son TITRE ALLEMAND, pendant que l'exécuteur ne connaissait que l'ID
//  (`ln`, `unterkunft`, `lohn`). Demander 4 365 réécritures pour une
//  table que l'app porte elle-même serait du travail pour rien.
//
//  L'ÉCHELLE EST EXACTE À CHAQUE BARREAU, et aucun barreau ne devine :
//    1. l'id d'une vue (`durchfuehrung`) ;
//    2. un onglet du Mitarbeiter, y compris sous son titre (« Mitarbeiter ›
//       Profil ») ;
//    3. le TITRE EXACT d'une vue, et seulement si UNE SEULE vue le porte ;
//    4. l'id d'une vue à la casse et aux umlauts près (`Projekte`,
//       `Diagnose`) ;
//    5. l'id ou le titre exact d'un écran P5 (`Akte`, `Dokument-Ansicht`) :
//       le joueur arrive alors par sa porte (p5.mjs) ;
//    6. la cloche de la coque, sous ses deux noms (`glocke`, `cloche`).
//
//  CE QUI NE SE DEVINE PAS, ET QUI EST DIT AU LIEU D'ÊTRE DEVINÉ : un titre
//  dont le nom n'est que le DÉBUT (« Rentabilität » pour « Rentabilität je
//  Baustelle ») ; une SECTION du menu (« Statistik », « Qualität ») qui n'est
//  pas un écran ; un titre que deux vues portent (« Bestätigungen »). Dans ces
//  trois cas le refus NOMME ce qu'il faut écrire, en une ligne, et le lot de
//  gestes corrige en une ligne. Un à-peu-près nous ferait arriver sur le
//  mauvais écran et appeler ça un vert.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../geste-schema.mjs";
import { MA_ADRESS_TABS } from "../../../../src/lib/navigation/adresse.js";

export const INVENTAR_DATEI = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "APP-STRUKTUR-LAUF-4.json");

/** La cloche de la coque, sous ses deux noms : l'app l'ancre `schale-glocke-knopf`. */
export const SCHALE_NAMEN = Object.freeze({ glocke: "cloche", cloche: "cloche" });

/** La casse et les umlauts mis de côté : « Rentabilität » et « rentabilitaet » sont le même mot. */
export const falten = (x) => String(x == null ? "" : x).trim().toLowerCase()
  .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");

let TABELLE = null;

/**
 * La table des noms, lue dans l'inventaire de l'app. Rend
 * { sichten, titel, gefaltet, maTabs, p5, p5Titel, p5Gefaltet, gruppen }.
 * Mise en cache : l'inventaire ne change pas pendant un jeu.
 */
export function namenTabelle(datei = INVENTAR_DATEI) {
  if (TABELLE && TABELLE.datei === datei) return TABELLE;
  const t = {
    datei, sichten: new Map(), titel: new Map(), gefaltet: new Map(),
    maTabs: new Map(), p5: new Map(), p5Titel: new Map(), p5Gefaltet: new Map(), gruppen: new Map(),
  };
  let elemente = [];
  try { if (existsSync(datei)) elemente = JSON.parse(readFileSync(datei, "utf8")).elemente || []; } catch { elemente = []; }
  const eintragen = (karte, schluessel, id) => {
    if (!schluessel) return;
    if (!karte.has(schluessel)) karte.set(schluessel, []);
    const l = karte.get(schluessel);
    if (!l.includes(id)) l.push(id);
  };
  for (const e of elemente) {
    if (!e || !e.id) continue;
    const titel = e.titel ? String(e.titel).trim() : null;
    if (e.art === "ansicht" && !e.onglet) {
      t.sichten.set(e.id, { id: e.id, titel, gruppe: e.gruppe || null });
      eintragen(t.titel, titel, e.id);
      t.gefaltet.set(falten(e.id), e.id);
      if (e.gruppe) eintragen(t.gruppen, falten(e.gruppe), e.id);
    } else if (e.art === "ma-tab") {
      if (MA_ADRESS_TABS.includes(e.id)) {
        t.maTabs.set(falten(e.id), e.id);
        // « Mitarbeiter › Profil » : c'est la queue du titre qui nomme l'onglet.
        if (titel) t.maTabs.set(falten(titel.split("›").pop()), e.id);
      }
    } else if (e.art === "schirm-p5") {
      t.p5.set(e.id, { id: e.id, titel });
      t.p5Gefaltet.set(falten(e.id), e.id);
      // « Zeiterfassung — la saisie des heures » : le titre est devant le tiret.
      if (titel) eintragen(t.p5Titel, titel.split("—")[0].trim(), e.id);
    }
  }
  for (const tab of MA_ADRESS_TABS) if (!t.maTabs.has(tab)) t.maTabs.set(tab, tab);
  TABELLE = t;
  return t;
}

/** Pour les bancs : oublier la table lue. */
export const tabelleVergessen = () => { TABELLE = null; };

/**
 * Ce qu'un nom d'écran désigne, sans jamais deviner. Rend
 *   { art: "sicht" | "ma-tab" | "p5" | "schale", id, quelle }
 * ou { fehlt } quand le nom n'est pas exact, avec DANS LE REFUS ce qu'il faut
 * écrire à la place.
 */
// 14.10.2026 (K7) — TROIS GRAPHIES DE PLUS, ET UNE PROSE QUI EST UNE RÉPONSE.
//  Mesure : sur les lots de K7, 113 noms d'écran sur 113 se résolvent. Sur `v3`,
//  29 noms portant 1 322 citations — 36 % du lot — ne se résolvaient pas, parce
//  qu'il écrit l'onglet du Mitarbeiter `ma-tab:plan` là où `woche3` écrit
//  `ma:plan`, et `deckung` `ma/antr` — LA FORME QUE LE REFUS CI-DESSOUS
//  RECOMMANDE LUI-MÊME. Une fonction qui conseille une écriture doit savoir la
//  relire. Le préfixe est EXPLICITE, donc il tranche avant l'échelle : `plan`,
//  `antr` et `material` sont à la fois des vues et des onglets, et sans lui
//  l'id de vue gagnait toujours — le lecteur arrivait au Wochenplan de la
//  Disposition quand il lisait l'onglet du salarié.
const RE_MA_PREFIX = /^ma(?:-tab)?[:/]\s*/i;
//  La forme courte `ma-stunden` n'est admise que si la queue EST un onglet :
//  sinon `ma-dokument` (un écran P5) deviendrait l'onglet « dokument ».
const RE_MA_KURZ = /^ma-([a-zA-Z0-9]+)$/;
//  Une glose entre parenthèses derrière un nom valide (`lohnauto (lecture)`,
//  `antr (KOMMUNIKATION › Anträge)`). Elle s'enlève AVANT le « › », sinon un
//  « › » vivant dans la parenthèse coupe le nom en deux.
const RE_GLOSE = /\s*\([^()]*\)\s*$/;
//  Un lot qui ÉCRIT qu'il n'y a pas d'écran répond, il ne se trompe pas : 249
//  citations de `kontrolle` disent « aucun écran : la porte n'a pas d'appelant
//  dans l'app ». Le refus le NOMME (`grund: "kein-schirm"`) au lieu de le
//  confondre avec « unbekannt » ; il reste un refus, donc aucun appelant ne
//  change de comportement, mais le juge peut enfin distinguer les deux.
const RE_KEIN_SCHIRM = /aucun(?:e)?\s+(?:écran|ecran|bouton)|sans\s+(?:écran|ecran|bouton)|kein(?:e)?\s+schirm/i;

export function kopfAufloesen(kopf, { profil = null, tabelle = null } = {}) {
  const t = tabelle || namenTabelle();
  let roh = String(kopf == null ? "" : kopf).trim();
  if (!roh) return { grund: "leer", fehlt: "écran non nommé" };

  // ① Un préfixe d'onglet du Mitarbeiter, sous ses quatre graphies. Il vaut pour
  //    TOUT profil : c'est la forme adressable que le refus « ma-tab-fremd »
  //    recommande justement à qui n'est pas mitarbeiter.
  const pre = RE_MA_PREFIX.exec(roh);
  let maQueue = pre ? roh.slice(pre[0].length) : null;
  if (maQueue === null) {
    const kurz = RE_MA_KURZ.exec(roh);
    if (kurz && t.maTabs.has(falten(kurz[1]))) maQueue = kurz[1];
  }
  if (maQueue !== null) {
    const q = falten(maQueue.replace(RE_GLOSE, "").split("\u203a")[0].trim());
    if (t.maTabs.has(q)) return { art: "ma-tab", id: t.maTabs.get(q), quelle: "onglet du Mitarbeiter, nommé par son préfixe" };
    roh = maQueue.trim();
  }

  // ② Une glose entre parenthèses : on l'enlève et on réessaie, sans jamais
  //    perdre le nom d'origine pour le motif du refus.
  const ohneGlose = roh.replace(RE_GLOSE, "").trim();
  if (ohneGlose && ohneGlose !== roh) {
    const r = kopfAufloesen(ohneGlose, { profil, tabelle: t });
    if (r.art) return r;
  }

  const f = falten(roh);

  // 1. l'id d'une vue, tel quel : le barreau qui ne change rien à ce qui marche
  if (t.sichten.has(roh)) return { art: "sicht", id: roh, quelle: "id de vue" };
  // 2. l'onglet du Mitarbeiter (sous son id, ou sous la queue de son titre)
  if (profil === "mitarbeiter" && t.maTabs.has(f)) return { art: "ma-tab", id: t.maTabs.get(f), quelle: "onglet du Mitarbeiter" };
  // 6. la cloche de la coque, avant les titres : elle n'a pas de vue
  if (Object.prototype.hasOwnProperty.call(SCHALE_NAMEN, f)) return { art: "schale", id: SCHALE_NAMEN[f], quelle: "la cloche de la coque" };
  // 3. le titre exact d'une vue, et une seule
  const parTitel = t.titel.get(roh);
  if (parTitel && parTitel.length === 1) return { art: "sicht", id: parTitel[0], quelle: `titre de la vue ${parTitel[0]}` };
  if (parTitel && parTitel.length > 1) {
    return { grund: "titel-mehrdeutig", fehlt: `« ${roh} » est le titre de ${parTitel.length} vues (${parTitel.join(", ")}) : nommer l'id de la vue voulue` };
  }
  // 4. l'id d'une vue, à la casse et aux umlauts près
  if (t.gefaltet.has(f)) return { art: "sicht", id: t.gefaltet.get(f), quelle: "id de vue, à la casse près" };
  // UN ONGLET DU MITARBEITER NOMMÉ PAR UN AUTRE PROFIL : il n'est pas résolu
  // tout seul (`antr` sous un einsatzleiter n'est pas l'app du Mitarbeiter
  // vue de l'extérieur), mais le refus dit la forme adressable à écrire.
  if (t.maTabs.has(f)) {
    return { grund: "ma-tab-fremd", fehlt: `« ${roh} » est un onglet du Mitarbeiter, et le lecteur n'est pas un mitarbeiter : l'écrire sous sa forme adressable « ma/${t.maTabs.get(f)} »` };
  }
  // 5. un écran P5, par son id ou par son titre exact
  if (t.p5.has(roh)) return { art: "p5", id: roh, quelle: "id d'écran P5" };
  if (t.p5Gefaltet.has(f)) return { art: "p5", id: t.p5Gefaltet.get(f), quelle: "id d'écran P5, à la casse près" };
  const p5t = t.p5Titel.get(roh);
  if (p5t && p5t.length === 1) return { art: "p5", id: p5t[0], quelle: `titre de l'écran P5 ${p5t[0]}` };

  // CE QUI NE SE DEVINE PAS : on nomme le candidat au lieu de le choisir.
  const anfang = [...t.titel.entries()].filter(([x]) => falten(x).startsWith(`${f} `) || falten(x).startsWith(`${f}—`));
  if (anfang.length === 1) {
    const [titel, ids] = anfang[0];
    return { grund: "titel-anfang", fehlt: `« ${roh} » n'est que le DÉBUT du titre d'une vue : écrire « ${titel} » en entier, ou son id « ${ids[0]} »` };
  }
  const gruppe = t.gruppen.get(f);
  if (gruppe) {
    return { grund: "sektion", fehlt: `« ${roh} » est une SECTION du menu, pas un écran (${gruppe.length} vue(s) dedans : ${gruppe.slice(0, 5).join(", ")}${gruppe.length > 5 ? "…" : ""}) : nommer la vue` };
  }
  // ③ LE LOT A DIT QU'IL N'Y A PAS D'ÉCRAN. On ne le compte pas comme une faute
  //    de nommage : on le nomme. Testé en DERNIER, après avoir tout essayé, pour
  //    que « Datencenter (porte de retour sans bouton : aucun écran ne l'appelle) »
  //    reste l'écran Datencenter — il en NOMME un, et c'est celui-là qu'on garde.
  if (RE_KEIN_SCHIRM.test(roh)) {
    return { grund: "kein-schirm", fehlt: `le lot déclare lui-même qu'aucun écran ne mène à cette porte : « ${roh} ». Ce n'est pas un nom d'écran mal écrit, c'est une réponse ; le geste se mesure au banc, pas à l'écran` };
  }
  return { grund: "unbekannt", fehlt: `« ${roh} » n'est ni un id de vue, ni un titre de vue, ni un onglet du Mitarbeiter, ni un écran P5 (l'inventaire porte ${t.sichten.size} vues et ${t.p5.size} écrans P5)` };
}
