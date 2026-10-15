// ============================================================
//  LAUF 4 · K9 · LES ÉCRANS P5 N'ONT PAS D'ADRESSE, ILS ONT UNE PORTE
//  (Wortlaut 540, Wortlaut 541).
//
//  CONSTAT DU LOT M3, phase H, 12.10.2026 : 42 des 52 écrans P5 n'ont aucune
//  adresse, et 540 lecteurs du Drehbuch nomment l'un de ces ids. Deux routes
//  étaient possibles : donner une adresse à chaque P5, ou poser la règle « un
//  lecteur nomme la vue hôte, et le joueur ouvre ».
//
//  LA RÈGLE EST LA SECONDE, et elle ne coûte rien aux lots de gestes. Donner
//  une adresse à un P5 voudrait dire changer l'app (`src/lib/navigation/
//  adresse.js`), ce que ce lot ne fait pas et que le concept de navigation ne
//  demande pas : la clause 407 donne une adresse aux VUES, aux sept onglets du
//  Mitarbeiter et à trois sortes de choses ouvertes, pas aux volets d'un écran.
//
//  ET LES 540 LECTEURS N'ONT PAS À ÊTRE RÉÉCRITS, parce que l'app dit
//  elle-même où est la porte de chaque P5 : `src/diagnose/
//  schirme-nach-abbildung.json` donne, pour les 52, `tueren[].sicht` (la vue
//  hôte) et `tueren[].anker` (les ancres du volet à ouvrir). On lit donc cette
//  table, on arrive par la vue hôte, et on ouvre le volet par ses ancres —
//  la même mécanique que `lesen[].voletAnker` du correctif b.
//
//  CE QUI RESTE AUX LOTS DE GESTES, et c'est peu : un P5 dont la porte nomme
//  autre chose qu'une vue connue (mesuré : un seul, `buero-kalender`), et un
//  P5 à plusieurs portes (quatre) quand la bonne importe — là, le lecteur
//  nomme la vue lui-même, « durchfuehrung › Zeiterfassung », et cette forme
//  passe avant toute table.
// ============================================================
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { RACINE } from "../geste-schema.mjs";
import { MA_ADRESS_TABS } from "../../../../src/lib/navigation/adresse.js";

export const INVENTAR_DATEI = join(RACINE, "docs", "AUTOPILOT", "VT2609", "APP-STRUKTUR-LAUF-3.json");
export const P5_DATEI = join(RACINE, "src", "diagnose", "schirme-nach-abbildung.json");

/** Les ids que l'app porte, par sorte (68 vues, 15 onglets, 52 écrans P5, 765 fonctions). */
let INVENTAR = null;
export function inventarLesen(datei = INVENTAR_DATEI) {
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

/**
 * Les portes des écrans P5, telles que l'app les décrit :
 * Map<id, [{ sicht, weg, anker: [...] }]>, dans l'ordre du registre.
 */
let TUEREN = null;
export function p5TuerenLesen(datei = P5_DATEI) {
  if (TUEREN) return TUEREN;
  TUEREN = new Map();
  try {
    if (!existsSync(datei)) return TUEREN;
    for (const s of JSON.parse(readFileSync(datei, "utf8")).schirme || []) {
      if (!s || !s.id) continue;
      const tueren = (s.tueren || []).map((t) => ({ sicht: String(t.sicht || ""), weg: String(t.weg || ""), anker: [...(t.anker || [])] }));
      if (tueren.length) TUEREN.set(s.id, tueren);
    }
  } catch { /* registre illisible : aucune porte, et la faute se dira */ }
  return TUEREN;
}

/**
 * LES ÉCRANS QUI SONT SUR CHAQUE ÉCRAN, et que le registre des P5 ne nomme
 * pas. Mesuré le 12.10 : 162 lecteurs nomment l'écran « cloche » et visent
 * l'ancre `schale-glocke`. La cloche est rendue DANS LA COQUE de l'app
 * (`NotificationBell` ; son enveloppe porte `data-anker="schale-glocke"`, et
 * son bouton `schale-glocke-knopf`) : elle est donc partout, et « cloche »
 * veut dire « aucune arrivée, le panneau s'ouvre par son bouton ». Chaque
 * ligne de cette table porte la preuve qui l'y met ; rien n'y entre sans elle.
 *
 * 15.10.2026 — SA LIGNE SE DÉRIVE DU TEXTE, ELLE NE S'ÉCRIT PLUS ICI. Cette
 * table a cité la ligne 5536 d'App.jsx pendant que la cloche vivait 63 lignes
 * plus bas, et son banc est resté VERT tout ce temps : il comparait cette
 * citation à une copie du même numéro, jamais au code. Un numéro non dérivé du
 * contenu ne CASSE pas quand le code bouge, il MENT. On relit donc App.jsx et
 * on y cherche le TEXTE de la cloche : plus rien à recaler après une fonte, et
 * si ce texte disparaît, la table le dit au lieu d'inventer une ligne.
 */
const CLOCHE_TEXT = '<NotificationBell who={glockeWer}';

/**
 * La ligne de la cloche de la coque, cherchée par son TEXTE. Rend TROIS états,
 * jamais deux — `{ zeile, grund, motif }`, `grund` parmi :
 *   · « gefunden »  la ligne est mesurée, `zeile` est son numéro ;
 *   · « fehlt »     App.jsx a été LU et ne porte plus ce texte — le vrai signal ;
 *   · « ungelesen » App.jsx n'a pas pu être lu : LA MESURE N'A PAS EU LIEU, ce
 *                   qui n'est pas une absence, et `motif` en porte la cause.
 *
 * 15.10.2026, défaut trouvé par la coordination sur la première version de cette
 * fonction : un `null` unique pour les deux derniers cas les CONFOND, et une
 * mesure qui n'a pas eu lieu se rendrait alors comme une cloche disparue. Une
 * source absente et une source illisible ne disent pas la même chose, et le
 * motif doit voyager avec l'échec au lieu d'être avalé par un `catch` muet.
 */
export function clocheZeile(racine = RACINE) {
  let zeilen;
  try {
    zeilen = readFileSync(join(racine, 'src', 'legacy', 'App.jsx'), 'utf8').split('\n');
  } catch (e) {
    const cause = (e && (e.code || e.message)) || 'unbekannt';
    return { zeile: null, grund: 'ungelesen', motif: `App.jsx nicht lesbar (${cause})` };
  }
  const i = zeilen.findIndex((l) => l.includes(CLOCHE_TEXT));
  if (i < 0) return { zeile: null, grund: 'fehlt', motif: `der Text « ${CLOCHE_TEXT} » steht nicht mehr in App.jsx` };
  return { zeile: i + 1, grund: 'gefunden', motif: '' };
}

const CL = clocheZeile();
export const UEBERALL = Object.freeze({
  cloche: Object.freeze({
    voletAnker: ["schale-glocke-knopf"],
    weg: `la coque de l'app : la cloche est sur chaque écran (NotificationBell, src/legacy/App.jsx${CL.zeile ? ':' + CL.zeile : ' — ' + CL.motif})`,
  }),
});

/**
 * Par où arrive-t-on sur un écran P5 ? Rend
 * { schirm, volet, voletAnker, weg, tuerenZahl } ou { fehlt } quand la porte
 * ne mène à rien de connu.
 *   · une porte dont `sicht` est une vue  → cette vue ;
 *   · `sicht` « * » (le menu, la barre, la loupe : partout) → l'écran courant ;
 *   · `sicht` « ma » ou un onglet → l'onglet du Mitarbeiter ;
 *   · plusieurs portes → la première, et leur nombre est rendu pour que la
 *     preuve le dise ; le lecteur qui veut l'autre nomme sa vue lui-même.
 */
export function p5Tuer(id, { inventar = null, tueren = null } = {}) {
  const inv = inventar || inventarLesen();
  if (Object.prototype.hasOwnProperty.call(UEBERALL, id)) {
    const u = UEBERALL[id];
    return { schirm: null, volet: u.weg, voletAnker: [...u.voletAnker], weg: u.weg, tuerenZahl: 1 };
  }
  const alle = (tueren || p5TuerenLesen()).get(id);
  if (!alle || !alle.length) return { fehlt: `aucune porte connue pour l'écran P5 « ${id} »` };
  const mitVue = alle.find((t) => inv.ansichten.has(t.sicht));
  const t = mitVue || alle[0];
  const gemein = { volet: t.weg || null, voletAnker: t.anker, weg: t.weg, tuerenZahl: alle.length };
  if (inv.ansichten.has(t.sicht)) return { schirm: t.sicht, ...gemein };
  if (t.sicht === "*") return { schirm: null, ...gemein };                       // partout : l'écran courant suffit
  const tab = String(t.sicht).replace(/^ma[-:/]/, "");
  if (t.sicht === "ma") return { schirm: "ma/heute", ...gemein };   // l'app du Mitarbeiter arrive sur « heute »
  if (MA_ADRESS_TABS.includes(tab)) return { schirm: `ma/${tab}`, ...gemein };
  return { fehlt: `la porte de « ${id} » nomme « ${t.sicht} », qui n'est ni une vue ni un onglet : le lecteur doit nommer sa vue hôte (« <vue> › ${id} »)` };
}

/**
 * LA PORTE QUE LE LECTEUR NOMME LUI-MÊME (« lohnauto › buero-kalender »,
 * « ln › zeiterfassung »). L'en-tête de ce module la dit prioritaire sur la
 * table depuis le premier jour ; elle ne pouvait pas échouer, et pourtant le
 * plan de lecture ne la lisait pas (rouge du §2, corrigé le 14.10).
 *
 * La vue nommée EST l'arrivée : aucune faute n'est possible ici. La table ne
 * sert plus qu'à donner LES BONNES ancres de volet :
 *   · une porte dont `sicht` est cette vue → ses ancres (c'est ce qui fait
 *     que « ln › zeiterfassung » ouvre « Präsenz » et non le volet de
 *     `durchfuehrung`, alors que l'écran a cinq portes) ;
 *   · un onglet du Mitarbeiter précise la porte « ma » de la table ;
 *   · une porte « * » (partout) sert pour toute vue ;
 *   · aucune porte utilisable (mesuré : `buero-kalender` seul) → la vue tient
 *     seule, et `tuerQuelle` le dit au lieu de le taire.
 */
export function p5TuerFuerVue(id, vue, { tueren = null } = {}) {
  const alle = (tueren || p5TuerenLesen()).get(id) || [];
  const v = String(vue || "");
  const genau = alle.find((t) => t.sicht === v);
  const maTab = /^ma\//.test(v) ? alle.find((t) => t.sicht === "ma" || /^ma[-:/]/.test(String(t.sicht))) : null;
  const stern = alle.find((t) => t.sicht === "*");
  // UNE SEULE PORTE, dont la `sicht` n'est pas une vue (mesuré : seul
  // `buero-kalender`, dont la porte nomme l'onglet « kalender ») : ses ancres
  // sont bien celles du volet à ouvrir, et c'est l'ARRIVÉE qui manquait — le
  // lecteur vient de la donner. Plusieurs portes et aucune qui s'accorde :
  // aucune ancre n'est prise au hasard (mesuré le 14.10 : zéro cas).
  const einzige = !genau && !maTab && !stern && alle.length === 1 ? alle[0] : null;
  const t = genau || maTab || stern || einzige;
  const wie = genau ? `accordée à la table (sicht « ${t.sicht} »)`
    : maTab ? `l'onglet précise la porte « ${t.sicht} » de la table`
      : stern ? "la table dit « partout »"
        : einzige ? `la seule porte de la table nomme « ${einzige.sicht} », qui n'est pas une vue : le lecteur donne l'arrivée, la table donne les ancres du volet`
          : alle.length ? `la table n'a pour cet écran aucune porte vers cette vue (${alle.map((x) => `« ${x.sicht} »`).join(", ")}) : aucune ancre de volet n'est prise au hasard`
            : "la table ne connaît aucune porte pour cet écran";
  return {
    schirm: v, volet: t ? (t.weg || null) : null, voletAnker: t ? [...t.anker] : [],
    weg: t ? t.weg : null, tuerenZahl: alle.length,
    tuerQuelle: `vue hôte nommée par le lecteur : ${wie}`,
  };
}

/** Cet id est-il un écran P5 (et pas une vue qui porte le même nom) ? */
export function istP5(id, inventar = null) {
  const inv = inventar || inventarLesen();
  const s = String(id || "");
  return !!s && !inv.ansichten.has(s) && (inv.p5.has(s) || p5TuerenLesen().has(s) || Object.prototype.hasOwnProperty.call(UEBERALL, s));
}
