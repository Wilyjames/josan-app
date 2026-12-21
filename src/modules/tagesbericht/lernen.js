// ============================================================
//  TAGESBERICHT · G3 — LERNEN : LES PROPOSITIONS DE TÂCHES FIXES (clé tagesbericht:lernen, 25.11.2026).
//  Concept v7 §4 G (apprentissage), axe T6 §2.4. Fichier PUR : ni réseau, ni magasin, ni horloge cachée.
//
//  Quand un même texte revient dans les champs Erledigt / Geplant d'une FONCTION, l'app propose à la
//  Geschäftsführung d'en faire une tâche fixe. Rien ne s'écrit seul : la GF accepte (op « thema » existante,
//  par tagesbericht_lernen_annehmen) ou refuse avec un motif (tagesbericht_lernen_ablehnen).
//
//  LES RÈGLES (chacune a son banc nommé dans __tests__/lernen.test.js) :
//   · normaliser (`normalisieren`) : les marques du champ retirées (textFormat.reinText), minuscules,
//     umlauts à la manière du module (ä → ae, ö → oe, ü → ue, ß → ss : stammOps.funktionSlug), accents retirés,
//     chiffres et ponctuation → espace, blancs resserrés. Le schluessel = empreinte FNV-1a du NOYAU (mots vides
//     retirés) : « Tankbelege prüfen » = « - tankbelege PRUEFEN! ». Le hachage est le MÊME que celui des leçons
//     (lib/erfahrung/lehren.js `empreinte`), mais RECOPIÉ ici (`fnv1a36`) et non importé : la frontière S6-K ⑥
//     (lib/erfahrung/__tests__/s6-kette-erfahrung.test.js) veut que seuls les écrans de préparation importent
//     l'Erfahrungsgedächtnis. lernen.test.js prouve que les deux hachages rendent la même chose.
//   · une ligne = un candidat (retour à la ligne, préfixe de liste retiré) ;
//   · ÉCARTÉ, jamais proposé ni gardé (`ausschlussGrund`) : un MONTANT (chiffre + devise, devise + chiffre,
//     prix décimal « 12,50 » / « 1.234,56 » / « 12.50 »), un mot d'argent (GELD_SCHLUESSEL de koordination,
//     tel quel : prudence avant rappel), un NOM connu de l'app (les comptes reçus en `namen` : chaque mot de
//     3 lettres et plus), une forme de nom prudente (Herr / Frau / Hr. / Fr. / Dr. / Kollege… + majuscule),
//     une adresse e-mail ; moins de 2 mots utiles ; plus de 120 caractères (le titre d'une tâche) ;
//   · le SEUIL : le détecteur EXISTANT de koordination/logic.js, importé tel quel (`wiederkehrTage`,
//     `istWiederkehrend` : 3 jours DISTINCTS sur 28 ; deux passages le même jour = une occurrence) ;
//   · PAR FONCTION (la fonction de la tâche du texte), JAMAIS PAR PERSONNE : une proposition ne porte ni
//     profil_id, ni auteur, ni compte par personne. Seuil d'auteurs (concept v7 principe 4, T4/T6) : avec
//     moins de 2 auteurs distincts, la proposition ne montre NI ses jours NI leur nombre (`belegt: null`) —
//     elle dirait sinon quels jours UNE personne a écrit quoi ;
//   · déjà décidé (même fonction + même schluessel, accepté ou refusé) : jamais reproposé ;
//     déjà une tâche fixe EN VIGUEUR de la fonction (même noyau que son titre) : jamais proposé ;
//     fonction archivée : rien.
//  PAIE : aucun lien (aucun import de lohn/, abwesenheit/, zeitbefund/, du Stundenzettel).
// ============================================================
import { reinText } from "./textFormat.js";
import { wiederkehrTage, istWiederkehrend, GELD_SCHLUESSEL, WIEDERKEHR_TAGE } from "../koordination/logic.js";

/** Le seuil d'auteurs sous lequel une proposition ne montre ni jours ni nombre (concept v7, principe 4). */
export const AUTOREN_MIN = 2;
/** Un candidat a au moins 2 mots utiles, au plus 120 caractères (la borne du titre d'une tâche). */
export const WOERTER_MIN = 2;
export const TITEL_MAX = 120;
/** Les champs lus : jamais zielbezug (objectifs et obstacles, étape E). */
export const LERN_FELDER = Object.freeze(["erledigt", "geplant"]);

/** Les mots vides retirés du noyau (forme normalisée, umlauts déjà dépliés). */
export const STOPPWOERTER = Object.freeze(new Set([
  "der", "die", "das", "den", "dem", "des", "ein", "eine", "einen", "einem", "einer", "eines",
  "und", "oder", "mit", "von", "vom", "zu", "zum", "zur", "im", "in", "am", "an", "auf", "fuer", "bei", "aus",
  "nach", "ist", "sind", "wurde", "wurden", "werden", "wird", "noch", "auch", "heute", "morgen", "gestern",
  "bis", "ab", "so", "wie", "es", "er", "sie", "wir", "ich", "nicht", "alle", "alles",
]));

/** Les motifs écartés, nommés (un banc par motif). */
export const AUSSCHLUSS = Object.freeze({
  betrag_waehrung: /\d[\d.,' ]*\s*(?:€|\beur\b|\beuro\b)/i,
  waehrung_betrag: /(?:€|\beur\b|\beuro\b)\s*\d/i,
  preis_dezimal: /(?:^|[^\d.,])\d{1,3}(?:[.'\s]\d{3})*,\d{2}(?![\d,])|(?:^|[^\d.])\d+\.\d{2}(?![\d.])/,
  geld_wort: GELD_SCHLUESSEL,
  name_anrede: /(?:^|[^\p{L}])(?:[Hh]errn?|[Ff]rau|[Hh]r\.|[Ff]r\.|[Dd]r\.|[Kk]ollegin|[Kk]ollege)\s+\p{Lu}/u,
  email: /[^\s@]+@[^\s@]+\.[^\s@]+/,
});

const s = (v) => (v == null ? "" : String(v));
const PRAEFIX = /^\s*(?:[-–•*·]|\d{1,4}[.)]|\[[ xX]?\])\s+/;

/** La forme normalisée d'un texte (casse, espaces, ponctuation, accents, umlauts, chiffres). */
export function normalisieren(text) {
  return reinText(s(text)).toLowerCase()
    .replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z]+/g, " ")
    .trim();
}

/** Les mots utiles (mots vides et lettres isolées retirés). */
export function kernWoerter(text) {
  return normalisieren(text).split(" ").filter((w) => w.length >= 2 && !STOPPWOERTER.has(w));
}

/** Le noyau d'un texte : ses mots utiles, dans l'ordre. */
export const kern = (text) => kernWoerter(text).join(" ");

/** FNV-1a 32 bits en base 36 : copie à l'identique de lib/erfahrung/lehren.js `empreinte` (voir l'en-tête ;
 *  l'égalité est prouvée par lernen.test.js). Pur : ni réseau, ni magasin, ni horloge. */
export function fnv1a36(s) {
  let h = 0x811c9dc5;
  const t = String(s == null ? "" : s);
  for (let i = 0; i < t.length; i += 1) {
    h ^= t.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36);
}

/** L'identité d'une proposition dans sa fonction : l'empreinte du noyau (base 36, 1 à 7 signes). */
export const schluesselVon = (text) => fnv1a36(kern(text));

/** Les lignes candidates d'un champ : marques retirées, préfixes de liste retirés, blancs resserrés. */
export function zeilenVon(text) {
  return reinText(s(text)).split(/\r?\n/)
    .map((z) => z.replace(PRAEFIX, "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

/** Les mots de nom connus : chaque mot de 3 lettres et plus de chaque nom reçu, normalisé. */
export function namenWoerter(namen) {
  const out = new Set();
  for (const n of Array.isArray(namen) ? namen : []) {
    for (const w of normalisieren(n).split(" ")) if (w.length >= 3) out.add(w);
  }
  return out;
}

/** Pourquoi une ligne n'est JAMAIS proposée (code du motif), ou null. `namen` : un Set de namenWoerter. */
export function ausschlussGrund(zeile, { namen = new Set() } = {}) {
  const z = s(zeile);
  for (const [code, re] of Object.entries(AUSSCHLUSS)) if (re.test(z)) return code;
  const woerter = normalisieren(z).split(" ");
  if (woerter.some((w) => namen.has(w))) return "name_bekannt";
  if (z.length > TITEL_MAX) return "zu_lang";
  if (kernWoerter(z).length < WOERTER_MIN) return "zu_kurz";
  return null;
}

/** « YYYY-MM-DD » → l'instant de midi UTC de ce jour (l'ancre de la fenêtre de 28 jours). */
const mittag = (tag) => new Date(`${tag}T12:00:00Z`);
const istTag = (t) => /^\d{4}-\d{2}-\d{2}$/.test(s(t));

/**
 * Les propositions, par fonction.
 * @param {{ berichte: Array, stamm: { funktionen, themen }, entscheide?: Array, namen?: string[], heute: string }} p
 *   berichte : des `Bericht` (tagesbericht_lesen) — leur profil_id ne sert qu'au seuil d'auteurs et ne sort jamais ;
 *   stamm : le référentiel (fonctions, tâches) ; entscheide : les décisions du serveur ; namen : les noms connus.
 * @returns {{ vorschlaege: Array<{ funktion_id, funktion, schluessel, text, belegt: { tage:string[], anzahl:number }|null }>,
 *             ausgeschlossen: Object<string, number> }}  ausgeschlossen : des NOMBRES de lignes par motif, jamais un texte.
 */
export function vorschlaegeBerechnen({ berichte = [], stamm = null, entscheide = [], namen = [], heute } = {}) {
  const ausgeschlossen = {};
  if (!istTag(heute)) return { vorschlaege: [], ausgeschlossen };
  const jetzt = mittag(heute);
  const funktionen = new Map();
  for (const f of (stamm && Array.isArray(stamm.funktionen)) ? stamm.funktionen : []) if (f && f.id && !f.archiviert) funktionen.set(f.id, f);
  // les tâches fixes EN VIGUEUR aujourd'hui, par fonction : leur noyau ne se repropose pas
  const fest = new Map();
  for (const t of (stamm && Array.isArray(stamm.themen)) ? stamm.themen : []) {
    if (!t || t.archiviert || !funktionen.has(t.funktion_id)) continue;
    if (t.gueltig_ab > heute || (t.gueltig_bis && t.gueltig_bis < heute)) continue;
    if (!fest.has(t.funktion_id)) fest.set(t.funktion_id, new Set());
    fest.get(t.funktion_id).add(kern(t.titel));
  }
  const entschieden = new Set((Array.isArray(entscheide) ? entscheide : []).filter((e) => e && e.funktion_id && e.schluessel)
    .map((e) => `${e.funktion_id}|${e.schluessel}`));
  const namenSet = namenWoerter(namen);
  const zaehle = (code) => { ausgeschlossen[code] = (ausgeschlossen[code] || 0) + 1; };

  // fonction|schluessel → { tage:Set, autoren:Set, varianten:Map(text → { n, letzter }) }
  const gruppen = new Map();
  for (const b of Array.isArray(berichte) ? berichte : []) {
    if (!b || typeof b !== "object") continue;
    const autor = s(b.profil_id);
    const themaFunktion = new Map((Array.isArray(b.themen) ? b.themen : []).filter((t) => t && t.id).map((t) => [t.id, t.funktion_id]));
    for (const g of Array.isArray(b.tage) ? b.tage : []) {
      if (!g || !istTag(g.datum) || g.datum > heute) continue;
      for (const e of Array.isArray(g.eintraege) ? g.eintraege : []) {
        const fid = e && themaFunktion.get(e.thema_id);
        if (!fid || !funktionen.has(fid)) continue;
        for (const feld of LERN_FELDER) {
          for (const zeile of zeilenVon(e[feld])) {
            const grund = ausschlussGrund(zeile, { namen: namenSet });
            if (grund) { zaehle(grund); continue; }
            const k = kern(zeile);
            if (fest.get(fid) && fest.get(fid).has(k)) { zaehle("schon_aufgabe"); continue; }
            const schluessel = fnv1a36(k);
            if (entschieden.has(`${fid}|${schluessel}`)) { zaehle("entschieden"); continue; }
            const id = `${fid}|${schluessel}`;
            if (!gruppen.has(id)) gruppen.set(id, { funktion_id: fid, schluessel, tage: new Set(), autoren: new Set(), varianten: new Map() });
            const gr = gruppen.get(id);
            gr.tage.add(g.datum);
            if (autor) gr.autoren.add(autor);
            const v = gr.varianten.get(zeile) || { n: 0, letzter: "" };
            v.n += 1;
            if (g.datum > v.letzter) v.letzter = g.datum;
            gr.varianten.set(zeile, v);
          }
        }
      }
    }
  }

  const vorschlaege = [];
  for (const gr of gruppen.values()) {
    const opts = { jetzt };
    const tage = wiederkehrTage([...gr.tage], opts);
    if (!istWiederkehrend(tage, opts)) continue;
    // le texte montré : la variante la plus fréquente, puis la plus récente, puis l'ordre alphabétique
    const text = [...gr.varianten.entries()]
      .sort((a, b) => b[1].n - a[1].n || b[1].letzter.localeCompare(a[1].letzter) || a[0].localeCompare(b[0]))[0][0];
    const f = funktionen.get(gr.funktion_id);
    vorschlaege.push({
      funktion_id: gr.funktion_id,
      funktion: s(f.name) || gr.funktion_id,
      schluessel: gr.schluessel,
      text,
      belegt: gr.autoren.size >= AUTOREN_MIN ? { tage, anzahl: tage.length } : null,
    });
  }
  const pos = (id) => { const f = funktionen.get(id); return f && Number.isFinite(Number(f.position)) ? Number(f.position) : 0; };
  vorschlaege.sort((a, b) => pos(a.funktion_id) - pos(b.funktion_id) || a.funktion_id.localeCompare(b.funktion_id)
    || (b.belegt ? b.belegt.anzahl : 0) - (a.belegt ? a.belegt.anzahl : 0) || a.text.localeCompare(b.text));
  return { vorschlaege, ausgeschlossen };
}

/** Les propositions rangées par fonction, dans l'ordre reçu : [{ funktion_id, funktion, vorschlaege }]. */
export function nachFunktion(vorschlaege) {
  const out = [];
  for (const v of Array.isArray(vorschlaege) ? vorschlaege : []) {
    let g = out.find((x) => x.funktion_id === v.funktion_id);
    if (!g) { g = { funktion_id: v.funktion_id, funktion: v.funktion, vorschlaege: [] }; out.push(g); }
    g.vorschlaege.push(v);
  }
  return out;
}

/** La ligne de preuve d'une proposition : les jours (≥ 2 auteurs), sinon une phrase sans nombre. */
export function belegText(v) {
  if (v && v.belegt && v.belegt.anzahl > 0) return `An ${v.belegt.anzahl} Tagen in ${WIEDERKEHR_TAGE / 7} Wochen geschrieben`;
  return "Wiederholt sich in den Berichten dieser Funktion";
}

/** La fenêtre lue : les 28 jours qui finissent aujourd'hui (la même que le détecteur). */
export function lernZeitraum(heute) {
  if (!istTag(heute)) return null;
  const d = mittag(heute);
  d.setUTCDate(d.getUTCDate() - WIEDERKEHR_TAGE);
  return { von: d.toISOString().slice(0, 10), bis: heute };
}

/** Le refus client du motif (le serveur juge aussi : 3 à 300 caractères après trim). */
export const GRUND_MIN = 3;
export const GRUND_MAX = 300;
export const grundOk = (g) => { const t = s(g).trim(); return t.length >= GRUND_MIN && t.length <= GRUND_MAX; };
