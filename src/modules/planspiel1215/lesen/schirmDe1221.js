// ============================================================
//  C2-ROUGES-SUITE (22.12.2026, décision COORD2) — fix:planspiel_schirm_deutsch_1221, AUS par défaut.
//  Le champ « schirm » des pas du catalogue 1217 (ablaeufeKatalog1217.gen.json) portait 16 textes français venus des
//  dissections (banc sprache-1218/francais-sichtbar ③). Le générateur (scripts/planspiel-1218/katalog1217-bauen.mjs) écrit
//  désormais l'ALLEMAND de cette table dans le fichier généré ; la lecture (lesen/katalog1217.js) rend, clé AUS, le texte
//  d'hier, à l'octet (table inverse). Clé AN : l'allemand. Fiche : docs/schalter/fix-planspiel-schirm-deutsch-1221.md.
//  Pur : aucune lecture réseau, aucune écriture.
// ============================================================
import { readFromKarte } from "../../../lib/schalterKarte.js";

export const SCHIRM_DEUTSCH_SCHALTER = "fix:planspiel_schirm_deutsch_1221";

/** La clé, lue dans la carte read_from déjà chargée (lecture locale, synchrone). */
export function schirmDeutschAn(karte = readFromKarte) {
  try { const k = karte(); const v = k && typeof k === "object" ? k[SCHIRM_DEUTSCH_SCHALTER] : null; return v === "an" || v === "ein"; } catch { return false; }
}

/** [texte d'hier, texte allemand] — un couple par texte, rien d'autre. */
const PAARE = [
  ["(aucun \u00e9cran)", "(kein Bildschirm)"],
  ["AntragModal \u2014 src/legacy/App.jsx:21911 (ouvert depuis MaAntraege App.jsx:21517-21525, la cloche ziel.modal, l'assistant antragTuer App.jsx:19987)",
    "AntragModal \u2014 src/legacy/App.jsx:21911 (ge\u00f6ffnet aus MaAntraege App.jsx:21517-21525, aus der Glocke ziel.modal, aus dem Assistenten antragTuer App.jsx:19987)"],
  ["FirstLogin \u2014 src/legacy/App.jsx:21869, mont\u00e9 App.jsx:20071 (me sans setupOk, pas en viewAs)",
    "FirstLogin \u2014 src/legacy/App.jsx:21869, eingebunden App.jsx:20071 (me ohne setupOk, nicht in viewAs)"],
  ["KoordinationWaechter (sans \u00e9cran) / ErinnerungenSenden", "KoordinationWaechter (ohne Bildschirm) / ErinnerungenSenden"],
  ["PhaseCSchirme (h\u00f4te des panneaux phase C, mont\u00e9 par PhaseCTor dans App.jsx) \u203a Checkliste",
    "PhaseCSchirme (Rahmen der Phase-C-Bereiche, eingebunden \u00fcber PhaseCTor in App.jsx) \u203a Checkliste"],
  ["PhaseCSchirme (h\u00f4te des panneaux phase C, mont\u00e9 par PhaseCTor dans App.jsx) \u203a Dokument-Ansicht",
    "PhaseCSchirme (Rahmen der Phase-C-Bereiche, eingebunden \u00fcber PhaseCTor in App.jsx) \u203a Dokument-Ansicht"],
  ["PhaseCSchirme (h\u00f4te des panneaux phase C, mont\u00e9 par PhaseCTor dans App.jsx) \u203a Kontrolle",
    "PhaseCSchirme (Rahmen der Phase-C-Bereiche, eingebunden \u00fcber PhaseCTor in App.jsx) \u203a Kontrolle"],
  ["Sentinelle UebertragVerfallWaechter mont\u00e9e dans l'App (src/legacy/App.jsx:5568) ; onglet Urlaub (src/modules/verwaltung/components/VerwaltungBereich.jsx:1830)",
    "W\u00e4chter UebertragVerfallWaechter, in der App eingebunden (src/legacy/App.jsx:5568) ; Reiter Urlaub (src/modules/verwaltung/components/VerwaltungBereich.jsx:1830)"],
  ["aucun (suite de la d\u00e9cision)", "keiner (Folge der Entscheidung)"],
  ["aucun \u00e9cran", "kein Bildschirm"],
  ["aucun \u00e9cran (src/main.jsx:193)", "kein Bildschirm (src/main.jsx:193)"],
  ["aucun \u00e9cran : porte export\u00e9e einheitUmstellen (src/modules/verwaltung/urlaubEinheitSchreiben.js:72)",
    "kein Bildschirm: exportierte Schnittstelle einheitUmstellen (src/modules/verwaltung/urlaubEinheitSchreiben.js:72)"],
  ["aucun \u00e9cran : porte export\u00e9e stammdaten.neuerMitarbeiterMitSpur (src/modules/verwaltung/mitarbeiterAnlegen.js:124)",
    "kein Bildschirm: exportierte Schnittstelle stammdaten.neuerMitarbeiterMitSpur (src/modules/verwaltung/mitarbeiterAnlegen.js:124)"],
  ["aucun \u00e9cran propre : effet de l'approbation (src/modules/abwesenheit/wirkung.js:107)",
    "kein eigener Bildschirm: Wirkung der Genehmigung (src/modules/abwesenheit/wirkung.js:107)"],
  ["aucun \u00e9cran propre : effet de l'approbation d'un Antrag (urlaubGenehmigtWirkung, src/modules/abwesenheit/wirkung.js:82)",
    "kein eigener Bildschirm: Wirkung der Genehmigung eines Antrags (urlaubGenehmigtWirkung, src/modules/abwesenheit/wirkung.js:82)"],
  ["aucun \u00e9cran propre : effet du storno d'un Antrag (urlaubStornoWirkung, src/modules/abwesenheit/wirkung.js:189)",
    "kein eigener Bildschirm: Wirkung der Stornierung eines Antrags (urlaubStornoWirkung, src/modules/abwesenheit/wirkung.js:189)"],
];

/** Pour le générateur : texte d'hier → allemand. */
export const SCHIRM_DE = Object.freeze(Object.fromEntries(PAARE));
/** Pour la lecture clé AUS : allemand → texte d'hier. */
export const SCHIRM_GESTERN = Object.freeze(Object.fromEntries(PAARE.map(([a, b]) => [b, a])));

/** Un texte d'écran tel que l'app l'affiche : clé AN → tel quel (allemand) ; AUS → le texte d'hier s'il en a un. */
export function schirmText(s, an = schirmDeutschAn()) {
  if (an || typeof s !== "string") return s;
  return Object.prototype.hasOwnProperty.call(SCHIRM_GESTERN, s) ? SCHIRM_GESTERN[s] : s;
}

/** Le catalogue 1217 tel que lu : clé AN → `k` (même référence) ; AUS → une copie dont les `schirm` traduits redeviennent
 *  ceux d'hier (aucun autre champ touché). */
export function katalogText(k, an = schirmDeutschAn()) {
  if (an || !k || !Array.isArray(k.ablaeufe)) return k;
  return { ...k, ablaeufe: k.ablaeufe.map((a) => (Array.isArray(a.schritte) && a.schritte.some((s) => s && typeof s.schirm === "string" && SCHIRM_GESTERN[s.schirm])
    ? { ...a, schritte: a.schritte.map((s) => (s && typeof s.schirm === "string" && SCHIRM_GESTERN[s.schirm] ? { ...s, schirm: SCHIRM_GESTERN[s.schirm] } : s)) }
    : a)) };
}
