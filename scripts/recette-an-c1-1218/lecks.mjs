// RECETTE-AN · COMPTE 1 — les fuites, comptées par différence : un mot interdit qui apparaît PLUS souvent avec les clés AN
// que sur la base, sur le même écran. Fonction pure (testée dans __tests__/lecks.test.js).
export const WOHNORT_ZEUGE = "Zeugenhausen";   // lieu de vie INVENTÉ posé sur chaque Mitarbeiter du banc
/** sicht.js GELD_PROFILE : seuls ces profils voient des montants. */
export const GELD_PROFILE_RECETTE = Object.freeze(["chefin", "statistiker", "projektmanager"]);
const STAEDTE = ["Kaiserslautern", "Karlsruhe", "Mannheim", "Germersheim"];   // villes des Baustellen de demoData
// Un MONTANT de paie : un mot de paie suivi ou précédé (même phrase, ≤ 40 signes) d'un nombre avec € / EUR / « €/Std. ».
// « kein Lohn im Zwilling » ou « Lohn immer Stufe 1 » ne sont pas des montants.
const PAIE = /(?:Stundenlohn|Lohn\w*|Brutto|Netto|Gehalt)[^.\n€]{0,40}?\d[\d.]*(?:,\d+)?\s?(?:€|EUR|Euro)|\d[\d.]*(?:,\d+)?\s?(?:€|EUR|Euro)[^.\n]{0,40}?(?:Stundenlohn|Lohn\w*|Brutto|Netto|Gehalt)/g;
const MOTIF = /\b(krank\w*|Krankheit|Urlaub\w*|Arzt\w*|Elternzeit|Kur|Sonderurlaub|Kind krank)\b/gi;
const BETRAG = /\d[\d.]*,\d{2}\s?€|€\s?\d|\d\s?€/g;

const zaehl = (text, re) => (String(text).match(re) || []).length;
/** Les contextes (±30 signes) des occurrences de `re` dans `an` qui n'existent pas dans `basis` : la preuve d'une fuite. */
export function neueStellen(basis, an, re) {
  const ctx = (t) => [...String(t).matchAll(re)].map((m) => String(t).slice(Math.max(0, m.index - 30), m.index + m[0].length + 30).replace(/\s+/g, " "));
  const alt = ctx(basis); const aus = [];
  for (const c of ctx(an)) { const i = alt.indexOf(c); if (i >= 0) alt.splice(i, 1); else aus.push(c); }
  return aus;
}
const wort = (w) => new RegExp("(?<![\\p{L}\\d])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\d])", "gu");

/** → [{ art, detail }] ; vide = aucune fuite. */
export function lecksZaehlen({ drole, basis, an, maNamen, maSelbst }) {
  const aus = [];
  const mehr = (re) => zaehl(an, re) - zaehl(basis, re);
  if (zaehl(an, wort(WOHNORT_ZEUGE)) > 0) aus.push({ art: "Wohnort", detail: `Zeuge ${zaehl(an, wort(WOHNORT_ZEUGE))}×` });
  const istMa = drole === "mitarbeiter";
  if (istMa) {
    for (const m of maNamen) {
      const d = mehr(wort(m.name)); if (d > 0) aus.push({ art: "Name", detail: (m.id === maSelbst.id ? "eigener Name statt « Du »" : "fremder Name") + ` +${d}` });
      const di = mehr(wort(m.id)); if (di > 0) aus.push({ art: "Name", detail: `Kennung ${m.id === maSelbst.id ? "eigene" : "fremde"} +${di}` });
    }
    // EXCEPTION NOMMÉE (COORD 19.12, « D2 ») : le lieu de la PROPRE Schicht du Mitarbeiter dans la carte terrain (« Bitte bestätige
    // deine Schicht am … · <Baustelle> vor Beginn », liste blanche 10.5) n'est pas une fuite quand la base le montre déjà.
    const eigeneBaustelle = (s, n) => n.length > 0 && n.every((c) => /Schicht am [^·]*· [^·]*vor Beginn/.test(c)) && zaehl(basis, wort(s)) > 0;
    for (const s of STAEDTE) { const d = mehr(wort(s)); if (d > 0 && eigeneBaustelle(s, neueStellen(basis, an, wort(s)))) continue; if (d > 0) { const n = neueStellen(basis, an, wort(s)); aus.push({ art: "Stadt", detail: `${s} +${d}${n.length ? ` « ${n[0]} »` : ""}` }); } }   // TERRAIN 19.12 : le contexte, comme Lohn/Abwesenheit
  } else {
    for (const m of maNamen) { const di = mehr(wort(m.id)); if (di > 0) { const n = neueStellen(basis, an, wort(m.id)); aus.push({ art: "Name", detail: `Kennung statt Name (${m.id === maSelbst.id ? "MA 1" : "MA"}) +${di}${n.length ? ` « ${n[0]} »` : ""}` }); } }
  }
  const beleg = (re) => { const n = neueStellen(basis, an, re); return n.length ? ` « ${n[0]} »` : ""; };
  const p = mehr(PAIE); if (p > 0) aus.push({ art: "Lohn", detail: `Lohnwort +${p}${beleg(PAIE)}` });
  const a = mehr(MOTIF); if (a > 0) aus.push({ art: "Abwesenheit", detail: `Grund +${a}${beleg(MOTIF)}` });
  if (!GELD_PROFILE_RECETTE.includes(drole)) { const b = mehr(BETRAG); if (b > 0) aus.push({ art: "Betrag", detail: `Betrag ohne Geld-Recht +${b}${beleg(BETRAG)}` }); }
  return aus;
}
