// ============================================================
//  JOSAN · « WOHER? » SUR CHAQUE CHIFFRE (PLAN-SMART-1112 §5, étape JA3).
//
//  But (plan, mot pour mot) : « toute réponse du Faktenraum qui contient un
//  nombre porte sa source (table, date, filtre) et le lien Herkunft ».
//
//  CE FICHIER NE RECALCULE RIEN (même règle que `lib/smart/herkunft.js`). Il
//  LIT ce que la maison a déjà rendu :
//   - la question reconnue et son registre (`FRAGEN[id].quelle`, la fonction
//     qui a lu les données ; `ansichtFuerFrage`, l'écran où elles vivent) ;
//   - les phrases de `formulieren` : chacune porte déjà sa `quelle` ; une
//     phrase de limite qui dit « nicht gelesen » marque sa source NON LUE ;
//   - les paramètres compris (`e.parameter`) et le profil : c'est le FILTRE ;
//   - l'heure du monde (`welt.jetzt`) ou celle de la question : c'est la DATE.
//
//  Le résultat a la forme qu'attend `Herkunft.jsx` (quellen, rechnung, stand,
//  grund, regel), plus trois champs que le volet montre quand ils sont là :
//  `tabelle`, `datum`, `filter`, et `ansicht` (le lien vers l'écran source).
//
//  INTERRUPTEUR `josan.woher` (AUS par défaut) : AUS, `mitWoher` rend l'objet
//  formulé TEL QUEL (même référence) — l'assistant est au bit près celui
//  d'avant.
// ============================================================
import { FRAGEN, ansichtFuerFrage } from "../../lib/assistent/faktenraum.js";
import { QUELLE_LABEL } from "../../lib/assistent/formulierung.js";
import { HERKUNFT_STAND, HERKUNFT_GRUND } from "../../lib/smart/herkunft.js";
import { DROLE_LABEL } from "../../lib/roles.js";
import { JOSAN_SCHALTER, josanSchalterAn } from "./josanSchalter.js";

/** La nature de cette provenance (hors du registre `HERKUNFT_ART`, qui
 *  appartient à `lib/smart` : rien n'y est ajouté). */
export const WOHER_ART = "josan-antwort";

/** La règle, en une phrase-clé de traduction, sans nombre. */
export const WOHER_REGEL = "Diese Antwort liest nur die genannten Quellen, gefiltert nach deiner Frage und deinem Profil.";

const ZIFFER = /\d/;
const NICHT_GELESEN = /nicht gelesen/i;

/** La réponse porte-t-elle un chiffre ? Un nombre dans une valeur posée, ou
 *  un chiffre dans le texte rendu (une date, un compte, une heure). */
export function hatZahl(f) {
  if (!f || f.art !== "antwort" || !Array.isArray(f.saetze)) return false;
  return f.saetze.some((s) => {
    if (s && s.werte && Object.values(s.werte).some((v) => typeof v === "number" && Number.isFinite(v))) return true;
    return !!(s && ZIFFER.test(String(s.text || "")));
  });
}

/** Des cases de l'aiguillage, pas des filtres de la personne (MA-2 : « absicht: liste », « katalog: fg-f1 »). */
const INNEN = new Set(["absicht", "katalog", "jahrQuelle"])   /* 25.12. : « jahrQuelle: relativ » est un mot de machine */;

const wertText = (v) => {
  if (v == null || v === "") return null;
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.toISOString().slice(0, 10);
  if (typeof v === "object") return null;
  return String(v);
};

/** Le filtre : les paramètres compris de la question, et le profil. */
function filterVon(e, kontext) {
  const filter = [];
  for (const [k, v] of Object.entries((e && e.parameter) || {})) {
    if (INNEN.has(k)) continue;
    const w = wertText(v);
    if (w) filter.push({ feld: k, wert: w });
  }
  const rolle = kontext && (kontext.drole || (kontext.person ? "mitarbeiter" : null));
  filter.push({ feld: "profil", wert: rolle || "mitarbeiter", text: DROLE_LABEL[rolle] || "Mitarbeiter" });   // `text` : le nom que la personne lit
  return filter;
}

/** La date de lecture : l'heure du monde lu, sinon celle de la question. */
function datumVon(welt, zeit) {
  const j = welt && welt.jetzt;
  const d = j instanceof Date ? j : j ? new Date(j) : zeit ? new Date(zeit) : null;
  return d && !Number.isNaN(d.getTime()) ? d.toISOString() : null;
}

/**
 *  LA PROVENANCE D'UNE RÉPONSE DE JOSAN.
 *  @returns l'objet `herkunft`, ou `null` quand la réponse ne porte aucun
 *           chiffre (pas de bouton « Woher? » qui ouvrirait du vide).
 */
export function woherVon(e, f, { welt = null, kontext = null, zeit = null } = {}) {
  if (!hatZahl(f)) return null;
  const def = e && e.frage ? FRAGEN[e.frage] : null;
  const namen = [];
  const stumm = new Set();
  for (const s of f.saetze) {
    const q = s && s.quelle;
    if (!q || q === "frage" || q === "rechte") continue;
    if (!namen.includes(q)) namen.push(q);
    if (s.grenze && NICHT_GELESEN.test(String(s.schluessel || ""))) stumm.add(q);
  }
  const zeitIso = datumVon(welt, zeit);
  const quellen = namen.map((q) => ({
    name: QUELLE_LABEL[q] || q, schluessel: q, gelesen: !stumm.has(q), zahl: null, zeit: zeitIso,
  }));
  // une réponse d'un domaine ou du catalogue nomme sa source elle-même (« Quelle: Fuhrpark, gelesen … ») : c'est elle, jamais « Keine Quelle »
  const a = e && e.antwort;
  const quelle = a && a.quelle ? (a.katalog ? String(a.quelle).replace(/, gelesen .*$/, "") : a.titel) : null;   // comme la ligne « Quelle: … » (formulierung.js) : jamais le nom d'un fichier
  if (!quellen.length && quelle) quellen.push({ name: quelle, schluessel: "antwort", gelesen: a.gemessen !== false, zahl: null, zeit: zeitIso });
  const gelesen = quellen.filter((q) => q.gelesen).length;
  const stand = !quellen.length ? HERKUNFT_STAND.NICHT_GEMESSEN
    : gelesen === quellen.length ? HERKUNFT_STAND.GEMESSEN
      : gelesen === 0 ? HERKUNFT_STAND.NICHT_GEMESSEN : HERKUNFT_STAND.TEILWEISE;
  return {
    art: WOHER_ART,
    wert: null,
    einheit: null,
    regel: WOHER_REGEL,
    quellen,
    rechnung: [],
    stand,
    grund: stand === HERKUNFT_STAND.NICHT_GEMESSEN
      ? (quellen.length ? HERKUNFT_GRUND.NICHT_GELESEN : HERKUNFT_GRUND.KEINE_QUELLE) : null,
    frage: (e && e.frage) || null,
    tabelle: (def && def.quelle) || null,
    datum: zeitIso,
    filter: filterVon(e, kontext),
    ansicht: e && e.frage ? ansichtFuerFrage(e.frage) : null,
    ...(a && a.katalog && a.ziel && a.ziel.view ? { ziel: a.ziel } : {}),   // S2 26.12 : der Schirm der Antwort, mit Reiter und Zeitraum
  };
}

/** Le chemin de l'écran : AUS → `f` inchangé (même référence) ; EIN → `f`
 *  avec son champ `herkunft` quand la réponse porte un chiffre. */
export function mitWoher(e, f, opts = {}) {
  if (!josanSchalterAn(JOSAN_SCHALTER.WOHER)) return f;
  const herkunft = woherVon(e, f, opts);
  return herkunft ? { ...f, herkunft } : f;
}
