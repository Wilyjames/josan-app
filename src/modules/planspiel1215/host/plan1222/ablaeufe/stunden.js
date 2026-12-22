// ============================================================
//  PLANSPIEL · PLAN 1222 · ABLÄUFE — LE RETARD EN HEURES. PUR. Aucune heure n'est calculée : elles viennent des Schichten de l'état
//  commun (stunde/_vertrag.js, `stand.schichten`) que le dossier nomme (Baustelle ou projet).
//  Une Schicht compte pour un dossier si elle est ENCORE OUVERTE ou PERDUE au maillon de l'Ablauf (`stufen[nr]` offen | nein), ou bloquée
//  par sa condition. Dossier sans Baustelle : pas d'heure (« nicht zuordenbar »), jamais 0. Deux dossiers sur la même Schicht : comptée UNE fois
//  dans le total (l'union des Schichten), comme les additions du contrat.
// ============================================================
const txt = (v) => (v == null ? "" : String(v).trim());
const klein = (v) => txt(v).toLocaleLowerCase("de-DE").replace(/\s+/g, " ");
const liste = (v) => (Array.isArray(v) ? v : []);
const R2 = (x) => Math.round(x * 100) / 100;
const FAELLE = Object.freeze({ kraftstoff: 1, system: 1 });   // conditions mesurées en cas, pas en heures (stundenKette.js `stunden: false`)

/** `nadel` est dans `heu` en mots entiers (« Nord » n'est pas dans « Nordhausen »). */
function wortDrin(heu, nadel) {
  if (nadel.length < 4) return false;
  let i = heu.indexOf(nadel);
  while (i >= 0) {
    const vor = i ? heu[i - 1] : " ", nach = heu[i + nadel.length] || " ";
    if (!/[\p{L}\p{N}]/u.test(vor) && !/[\p{L}\p{N}]/u.test(nach)) return true;
    i = heu.indexOf(nadel, i + 1);
  }
  return false;
}

/** Les Schichten qu'un dossier nomme → { schichten: [..], ueber, name } | { schichten: null, grund }. */
export function bezugVon(kontext, stand) {
  if (!stand || !Array.isArray(stand.schichten)) return { schichten: null, grund: "Schichten der Woche nicht gelesen" };
  const k = kontext && typeof kontext === "object" ? kontext : {};
  const ids = [...liste(k.schichten).map((x) => txt(x && x.id ? x.id : x)), txt(k.schichtId)].filter(Boolean);
  const direkt = ids.length ? stand.schichten.filter((s) => ids.includes(s.id)) : [];
  if (direkt.length) return { schichten: direkt, ueber: "Schicht", name: null };
  const feld = [k.baustelle, k.projekt, k.projektId].map(klein).filter(Boolean), anlass = klein(k.anlass);
  const orte = new Map();   // le même nom peut être un projet ET une Baustelle : une seule entrée par nom
  for (const p of liste(stand.projekte)) if (klein(p.name)) orte.set(klein(p.name), { art: "Projekt", name: p.name, id: p.id, f: (s) => s.projekt === p.id });
  for (const s of stand.schichten) if (klein(s.baustelle) && !orte.has(klein(s.baustelle))) orte.set(klein(s.baustelle), { art: "Baustelle", name: s.baustelle, id: null, f: (x) => klein(x.baustelle) === klein(s.baustelle) });
  const treffer = [...orte.entries()].filter(([n, o]) => feld.includes(n) || (o.id && feld.includes(klein(o.id))));
  let gef = treffer.length ? treffer : [...orte.entries()].filter(([n]) => wortDrin(anlass, n));
  if (gef.length > 1) { const lang = gef.filter(([n]) => !gef.some(([m]) => m !== n && wortDrin(m, n))); gef = lang; }   // « Süd » dans « Süd West » : le nom le plus précis
  if (gef.length !== 1) return { schichten: null, grund: gef.length ? "Mehrere Baustellen im Vorgang: Stunden nicht zuordenbar" : "Der Vorgang nennt keine Baustelle dieser Woche: Stunden nicht zuordenbar" };
  const o = gef[0][1];
  return { schichten: stand.schichten.filter(o.f), ueber: o.art, name: o.name };
}

/** Les heures du dossier à SON maillon ou à SA condition → { wert, schichten: [id], ueber, name } | { wert: null, grund }. */
export function stundenAmOrt(ort, bezug) {
  if (!ort) return { wert: null, schichten: [], grund: "Ohne Platz in der Kette der Stunde" };
  if (ort.bedingung && FAELLE[ort.bedingung]) return { wert: null, schichten: [], grund: "Zählt in Fällen, nicht in Stunden" };
  if (!bezug.schichten) return { wert: null, schichten: [], grund: bezug.grund };
  const l = bezug.schichten.filter((s) => (ort.glied ? ["offen", "nein"].includes(s.stufen && s.stufen[ort.glied]) : s.bedingungen && s.bedingungen[ort.bedingung] === "blockiert"));
  return { wert: R2(l.reduce((a, s) => a + s.stunden, 0)), schichten: l.map((s) => s.id), ueber: bezug.ueber, name: bezug.name };
}

/** L'union des Schichten de plusieurs dossiers → { wert (null si aucun dossier n'a d'heures), schichten, ohne (dossiers sans heures), gruende (pourquoi) }. */
export function stundenSumme(dossiers, stand) {
  const mit = dossiers.filter((d) => d.stunden.wert != null), ids = new Set(mit.flatMap((d) => d.stunden.schichten));
  const l = liste(stand && stand.schichten).filter((s) => ids.has(s.id));
  return { wert: mit.length ? R2(l.reduce((a, s) => a + s.stunden, 0)) : null, schichten: [...ids], ohne: dossiers.length - mit.length,
    gruende: [...new Set(dossiers.filter((d) => d.stunden.wert == null && d.stunden.grund).map((d) => d.stunden.grund.replace(/: Stunden nicht zuordenbar$/, "")))] };
}
