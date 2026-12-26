// « Wer ist da? » · A4, 26.12.2026 (ordre du Chef) — la feuille de la semaine, sans React et sans réseau.
//  Une ligne = { ma_id, woche (lundi), stand: "da" | "nicht" | "weg", tage: null | [1…7], grund } ; pas de ligne = « nicht geprüft ».
//  Ce qui compte pour un jour, c'est la règle unique (lib/verfuegbarkeit/regel1226.js) qui le dit ; ici seulement ce que la feuille montre et ce qu'un appui écrit.

const TAG = 86400000, mitte = (iso) => new Date(`${String(iso).slice(0, 10)}T12:00:00Z`), iso = (d) => d.toISOString().slice(0, 10);
export const plusTage = (tag, n) => iso(new Date(mitte(tag).getTime() + n * TAG));
export const montagVon = (tag) => plusTage(tag, -((mitte(tag).getUTCDay() + 6) % 7));
export const tageDer = (woche) => [0, 1, 2, 3, 4, 5, 6].map((n) => plusTage(woche, n));
export const wochentag = (tag) => ((mitte(tag).getUTCDay() + 6) % 7) + 1;
export const kwVon = (woche) => { const d = new Date(mitte(woche).getTime() + 3 * TAG), jan = Date.UTC(d.getUTCFullYear(), 0, 4, 12), m = jan - (((new Date(jan).getUTCDay() + 6) % 7) * TAG); return 1 + Math.round((d.getTime() - 3 * TAG - m) / (7 * TAG)); };
export const GRUENDE = Object.freeze(["Schule", "Privat", "Anderer Job", "Im Ausland", "Nicht erreichbar"]);

const L = (x) => (Array.isArray(x) ? x : []), k = (z) => `${z.ma_id}|${z.woche}`;
export const zeileVon = (zeilen, maId, woche) => L(zeilen).find((z) => z && z.ma_id === maId && z.woche === woche) || null;
/** « Arbeitet nicht mehr hier » dure : la dernière ligne d'avant, si elle dit `weg`. */
export function wegSeit(zeilen, maId, woche) {
  let z = null; for (const x of L(zeilen)) if (x && x.ma_id === maId && x.woche <= woche && (!z || x.woche > z.woche)) z = x;
  return z && z.stand === "weg" ? z : null;
}
/** Le point de départ : ce qui était dit la semaine d'avant (ne compte pas encore). Des jours seuls ne se reprennent pas, ils étaient de cette semaine-là. */
export function wieLetzteWoche(zeilen, maId, woche) {
  const z = zeileVon(zeilen, maId, plusTage(woche, -7)); if (!z || z.stand === "weg") return null;
  return z.stand === "nicht" && L(z.tage).length ? { stand: "da", tage: null, grund: null } : { stand: z.stand, tage: null, grund: z.grund || null };
}
const leer = (z) => ({ ma_id: z.ma_id, woche: z.woche, stand: null, tage: null, grund: null });
const rein = (z) => { const tage = z.stand === "nicht" ? [...new Set(L(z.tage).map(Number))].filter((n) => n >= 1 && n <= 7).sort((a, b) => a - b) : []; return { ma_id: z.ma_id, woche: z.woche, stand: z.stand || null, tage: tage.length && tage.length < 7 ? tage : null, grund: z.stand === "nicht" && z.grund ? String(z.grund).trim().slice(0, 80) || null : null }; };

/** Un appui : les lignes à écrire. « bis » : une ligne par semaine jusqu'à cette date, la dernière avec ses jours. */
export function gesteZeilen({ maId, woche, stand, tage = null, grund = null, bis = null }) {
  if (stand !== "nicht" || !bis || bis < woche) return [rein({ ma_id: maId, woche, stand, tage, grund })];
  const aus = [], ende = montagVon(bis);
  for (let w = woche; w <= ende && aus.length < 53; w = plusTage(w, 7)) aus.push(rein({ ma_id: maId, woche: w, stand, grund, tage: w === ende ? tageDer(w).filter((t) => t <= bis).map(wochentag) : w === woche ? tage : null }));
  return aus;
}
/** La suite de semaines « nicht » qui part de `woche` : ce que « bis » a écrit. */
function reihe(zeilen, maId, woche) { const r = []; for (let w = woche, z; (z = zeileVon(zeilen, maId, w)) && z.stand === "nicht" && r.length < 54; w = plusTage(w, 7)) { r.push(z); if (L(z.tage).length && w !== woche) break; } return r; }
/** Jusqu'à quel jour la personne n'est pas là, d'après les lignes ; null : là, ou des jours isolés seulement. */
export function bisVon(zeilen, maId, woche) {
  const r = reihe(zeilen, maId, woche), z = r[r.length - 1]; if (!z) return null; const t = L(z.tage).map(Number).sort((a, b) => a - b);
  if (!t.length) return plusTage(z.woche, 6); return t.every((n, i) => n === i + 1) ? plusTage(z.woche, t.length - 1) : r.length > 1 ? plusTage(z.woche, -1) : null;
}
/** Une nouvelle date « bis » remplace l'ancienne : les semaines que l'ancienne avait écrites plus loin s'en vont. */
export function bisZeilen(zeilen, { maId, woche, grund = null, bis }) {
  const neu = gesteZeilen({ maId, woche, stand: "nicht", grund, bis }), ende = neu[neu.length - 1].woche;
  return [...neu, ...reihe(zeilen, maId, woche).filter((z) => z.woche > ende).map(leer)];
}
/** « Verfügbar » nach einem « bis » : auch die Wochen, die das « bis » dahinter geschrieben hat, gehen weg. */
export const daZeilen = (zeilen, maId, woche) => [rein({ ma_id: maId, woche, stand: "da" }), ...reihe(zeilen, maId, woche).slice(1).map(leer)];
/** Das Wort (Schule, privat …) gilt für die ganze Reihe, nicht nur für die erste Woche. */
export const grundZeilen = (zeilen, maId, woche, grund) => { const r = reihe(zeilen, maId, woche); return r.length ? r.map((z) => rein({ ...z, grund })) : [rein({ ma_id: maId, woche, stand: "nicht", grund })]; };
/** « Arbeitet nicht mehr hier » enlève aussi ce qui était dit pour plus tard : une ligne plus récente y mettrait fin, et la Verwaltung n'aurait pas sa tâche. */
export const wegZeilen = (zeilen, maId, woche) => [rein({ ma_id: maId, woche, stand: "weg" }), ...L(zeilen).filter((z) => z && z.ma_id === maId && z.woche > woche).map(leer)];
/** Les lignes posées dans la liste ; `vorher` = ce qui était là, à renvoyer tel quel pour « Rückgängig ». */
export function anwenden(zeilen, neue) {
  const m = new Map(L(zeilen).map((z) => [k(z), z])), vorher = L(neue).map((z) => m.get(k(z)) || leer(z));
  for (const z of L(neue)) if (z.stand) m.set(k(z), z); else m.delete(k(z));
  return { zeilen: [...m.values()], vorher };
}
/** « Woche geprüft » : le point de départ devient vrai pour ceux qui n'ont pas encore de ligne. */
export const pruefenZeilen = ({ personen, zeilen, woche }) => L(personen).filter((p) => !zeileVon(zeilen, p.id, woche) && !wegSeit(zeilen, p.id, woche)).map((p) => { const v = wieLetzteWoche(zeilen, p.id, woche); return v && rein({ ma_id: p.id, woche, ...v }); }).filter(Boolean);

export const WOCHEN_OHNE = 4;
/** Une personne dans la feuille : son état, le point de départ, et pourquoi elle demande un regard. `urlaub`, `krank` : jours ; `selbst` : jour → « ja » | « nein ». */
export function personLage(p, { zeilen, woche, heute }) {
  const tage = tageDer(woche), z = zeileVon(zeilen, p.id, woche), weg = wegSeit(zeilen, p.id, woche), frei = new Set([...L(p.urlaub), ...L(p.krank)]), fort = tage.filter((t) => frei.has(t));
  const nein = tage.filter((t) => p.selbst && p.selbst[t] === "nein" && !frei.has(t)), ganzFort = tage.slice(0, 5).every((t) => frei.has(t));
  const stand = weg ? "weg" : z ? (z.stand === "nicht" && L(z.tage).length ? "teils" : z.stand) : null, start = stand || ganzFort ? null : wieLetzteWoche(zeilen, p.id, woche);
  const seit = p.letzte ? Math.floor((mitte(heute) - mitte(p.letzte)) / (7 * TAG)) : null, lange = !p.imPlan && (seit == null || seit >= WOCHEN_OHNE);
  const fragen = weg || ganzFort ? [] : [nein.length ? "selbst" : null, lange && !z ? "lange" : null].filter(Boolean);
  return { ...p, z, bis: stand === "nicht" || stand === "teils" ? bisVon(zeilen, p.id, woche) : null, stand, start, fort, ganzFort, nein, seit, lange, fragen, art: fort.length ? (L(p.krank).some((t) => fort.includes(t)) ? "krank" : "urlaub") : null, tageNicht: z && z.stand === "nicht" ? L(z.tage) : [] };
}
export function zaehlen(lagen) {
  const a = { da: 0, teils: 0, nicht: 0, offen: 0, fort: 0 };
  for (const l of L(lagen)) if (l.stand === "weg" || l.stand === "nicht") a.nicht++; else if (l.ganzFort) a.fort++; else if (l.stand === "teils") a.teils++; else if (l.stand) a.da++; else a.offen++;
  return a;
}
/** Les groupes de la feuille : ce qui demande un regard d'abord, puis tout le monde de A à Z, puis Urlaub et krank, puis ceux qui ne travaillent plus ici. */
export function gruppen(lagen, { suche = "", nurOffen = false } = {}) {
  const s = suche.trim().toLowerCase(), l = L(lagen).filter((x) => (!s || x.name.toLowerCase().includes(s)) && (!nurOffen || (!x.stand && !x.ganzFort))).sort((a, b) => a.name.localeCompare(b.name, "de"));
  const g = { ansehen: [], alle: [], fort: [], weg: [] };
  for (const x of l) g[x.stand === "weg" ? "weg" : x.ganzFort ? "fort" : x.fragen.length ? "ansehen" : "alle"].push(x);
  return g;
}
/** Un appui pour ceux dont la réponse est claire : une Schicht cette semaine ou dans les quatre dernières, pas de « Nein », rien d'écrit. */
export const klarDa = (lagen) => L(lagen).filter((l) => !l.stand && !l.start && !l.ganzFort && !l.nein.length && (l.imPlan || (l.seit != null && l.seit < WOCHEN_OHNE)));
