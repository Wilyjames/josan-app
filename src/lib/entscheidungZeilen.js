// ============================================================
//  DIE ZEILEN DER WARTESCHLANGE (S5, 24.12.2026) — « 298 offene Entscheidungen » : 234 étaient la même chose, une carte par Schicht.
//  PUR : ni lecture, ni écriture. Une seule façon de compter pour le Kompass, le Morgen-Digest, la Koordination, la Lage et le bouton de Josan :
//    · `lohn_ist_abweichung` : une ligne par mois, dès deux Schichten, avec les heures en plus et en moins ;
//    · plus de cinq cas de même règle et de même responsable : une ligne, avec le nombre.
//  AUCUN CAS NE SE FERME ET AUCUN NE SE PERD : la ligne porte tous ses cas (`faelle`), chacun avec son numéro et ses gestes.
//  L'ordre est celui de la file : la ligne prend la place de son cas le plus urgent, et la gravité la plus haute.
// ============================================================
import { entscheidungId, objektSchluessel, regelVon } from "./entscheidungen.js";

/** « Plus de 5 cas » : à partir du sixième, une seule ligne. */
export const GLEICHE_MAX = 5;
export const LOHN_REGEL = "lohn_ist_abweichung";
export const LOHN_SATZ = "Schichten mit anderen Stunden als geplant, im Lohn noch nicht abgerechnet";

const t = (x) => String(x ?? "").trim();
const wer = (f) => t(f.verantwortlich || f.besitzer || (regelVon(f.regel) || {}).besitzer);
const monatVon = (f) => (/^\d{4}-(0[1-9]|1[0-2])-\d{2}/.test(t(f.tag)) ? t(f.tag).slice(0, 7) : null);
const RANG = { rot: 0, orange: 1, info: 2 };

/** Les minutes en plus et en moins de chaque cas, d'après la source déjà lue par l'écran (`welt.lohnIstAbweichung`, ou `welt.lohnStunden` là où la règle vient du serveur : gfcockpit, Koordination). Plusieurs personnes sur une Schicht : un seul cas, leurs minutes s'ajoutent. Source pas lue : null. */
export function lohnMinuten(welt) {
  const liste = welt ? [welt.lohnIstAbweichung, welt.lohnStunden].find(Array.isArray) || null : null;
  if (!liste) return null;
  const m = new Map();
  for (const x of liste) {
    if (!x || !Number.isFinite(x.minuten)) continue;
    const id = entscheidungId(LOHN_REGEL, objektSchluessel(x)).toLowerCase(), z = m.get(id) || { mehr: 0, weniger: 0 };
    if (x.minuten > 0) z.mehr += x.minuten; else z.weniger -= x.minuten;
    m.set(id, z);
  }
  return m;
}

/** Le total d'une ligne, et de combien de ses cas il vient (`von`) : l'écran le dit quand il en manque. Aucun : null, « nicht gelesen ». */
function stundenVon(faelle, minuten) {
  if (!minuten) return null;
  const s = { mehr: 0, weniger: 0, von: 0 };
  for (const f of faelle) { const z = minuten.get(t(f.id).toLowerCase()); if (z) { s.mehr += z.mehr; s.weniger += z.weniger; s.von += 1; } }
  return s.von ? s : null;
}

/** Le nom commun des cas : leur phrase si c'est la même, sinon celle de la règle, sinon ce qui précède « · ». Aucun : null, ils restent séparés plutôt que mal nommés. */
function nameVon(faelle) {
  const texte = new Set(faelle.map((f) => t(f.text)));
  if (texte.size === 1) return [...texte][0] || null;
  const r = regelVon(faelle[0].regel);
  if (r && r.text) return r.text;
  const vorn = new Set([...texte].map((x) => (x.includes(" · ") ? x.split(" · ")[0].trim() : "")));
  return vorn.size === 1 ? [...vorn][0] || null : null;
}

/** @param liste les cas ouverts, dans l'ordre de l'écran (faits de la file ou tâches du Kompass)
 *  @param minuten la sortie de lohnMinuten(), ou null
 *  @returns les lignes : un cas tel quel, ou { gruppe: true, id, regel, text, schwere, faelle, monat, stunden, … } */
export function zeilenVon(liste, minuten = null) {
  const alle = Array.isArray(liste) ? liste.filter(Boolean) : [], g = new Map(), schluessel = new Map();
  for (const f of alle) {
    if (f.nichtGemessen || !f.regel) continue;
    const monat = f.regel === LOHN_REGEL ? monatVon(f) : null, k = monat ? `${f.regel}|${monat}` : `${f.regel}|${wer(f)}`;
    schluessel.set(f, k); if (!g.has(k)) g.set(k, { monat, faelle: [] }); g.get(k).faelle.push(f);
  }
  const aus = [], fertig = new Set();
  for (const f of alle) {
    const k = schluessel.get(f), z = k && g.get(k), name = z && z.faelle.length > (z.monat ? 1 : GLEICHE_MAX) ? (z.monat ? LOHN_SATZ : nameVon(z.faelle)) : null;
    if (!name) { aus.push(f); continue; }
    if (fertig.has(k)) continue;
    fertig.add(k);
    const c = z.faelle;
    aus.push({
      ...c[0], gruppe: true, id: `gruppe:${k}`, faelle: c, monat: z.monat, text: name, stunden: z.monat ? stundenVon(c, minuten) : null,
      schwere: c.reduce((a, x) => ((RANG[x.schwere] ?? 3) < (RANG[a] ?? 3) ? x.schwere : a), c[0].schwere), anzahl: c.length,
      ...("verantwortlichFehlt" in c[0] ? { verantwortlichFehlt: c.some((x) => x.verantwortlichFehlt), fristFehlt: c.some((x) => x.fristFehlt) } : null),
      // ce qui n'appartient qu'à un seul cas ne parle pas pour les autres
      baustelle: null, sid: null, tag: null, wochentag: null, beginn: null, frist: null, person: null, objekte: [], betroffen: null, stand: null, grund: null, aufschub: null, beleg: null,
    });
  }
  return aus;
}

/** Les lignes d'un Kompass lu, avec les heures de sa file ; pas lu : null, jamais une liste vide. */
export const kompassZeilen = (k) => (k && k.gelesen === true && Array.isArray(k.aufgaben) ? zeilenVon(k.aufgaben, k.lohnMinuten || null) : null);
/** Les cas derrière des lignes, comptés comme la pastille du menu (Wortlaut 294, zaehlerFuerMenue) : une source qui ne rend qu'un nombre (`anzahl: 7`) fait sept cas. */
export const faelleZahl = (faelle) => (Array.isArray(faelle) ? faelle : []).reduce((n, f) => (!f || f.nichtGemessen ? n : n + (Number.isFinite(f.anzahl) && f.anzahl > 0 ? f.anzahl : 1)), 0);
export const kompassFaelle = (k) => (k && k.gelesen === true && Array.isArray(k.aufgaben) ? faelleZahl(k.aufgaben) : null);
/** Les lignes du Kompass. Jamais seules à l'écran : « 5 Zeilen · 298 Fälle » (zeilenWorte.js) ; une pastille, elle, dit les cas. Pas lu : null. */
export const kompassZahl = (k) => { const z = kompassZeilen(k); return z ? z.length : null; };
