// ============================================================
//  ZIEL → PLAN · zielPlan1224/platz.js (ZWILLING-SMART-4, 25.12.2026 ; défaut vu par COORD) — OÙ ENTRE LE PLAN CHOISI.
//  Avant : toujours un Kasten de plus, même quand le chantier en avait déjà un ce jour-là à la même heure (deux entrées pour une Schicht).
//  Maintenant : une place ouverte de ce chantier, ce jour, cette heure, cette Funktion est remplie ; un Kasten neuf seulement pour ce qui manque.
//  Place ouverte : la règle de la maison (lib/planung/wochenVorschlag.js `offenePosten`) — une ligne avec une Funktion et sans nom, ou une place
//  que la Sollbesetzung demande et qui n'a pas de ligne. Une ligne à deux Funktionen n'est pas prise : la deuxième n'a pas été jugée.
//  PUR. La carte (uebernehmen.js) et la porte (uebernehmenTuer.js, sur la semaine relue) appellent la même fonction : ce qui est dit est ce qui se fait.
// ============================================================
import { normFunktion } from "../../lib/funktionen.js";
import { normOrt, normZeit } from "../../lib/schichtNorm.js";
import { sollAbgleich } from "../../lib/sollBesetzung.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const L = (v) => (Array.isArray(v) ? v : []);
const code = (f) => normFunktion(txt(f)) || txt(f);
const leer = (z) => !txt(z && z.gemeldet) && !txt(z && z.abgerechnet);

/**
 * @param w  la semaine (dépliée)    @param a  { baustelle, uhrzeit, tage, zeilen: [{ funktion, perDay: { tag: { name, maId } } }] }
 * @returns { fuellen: [{ block, pi | null, zeile, tag, funktion, name, maId }], rest: { tage, zeilen }, offenBleibt, schonDa }
 *   pi null : la place vient de la Sollbesetzung, sa ligne est à ajouter ; `offenBleibt` : places déjà ouvertes que le plan laisse ouvertes ; `schonDa` : personnes déjà là
 */
export function platzVerteilen(w, { baustelle, uhrzeit, tage, zeilen }) {
  const fuellen = [], je = L(zeilen).map(() => new Set()), zuletzt = new Map(), da = new Set(); let offenBleibt = 0;
  for (const d of L(tage)) {
    const frei = [];
    L(w && w.blocks).forEach((b, block) => {
      const D = L(b && b.days)[d] || {};
      if (!b || !txt(baustelle) || normOrt(L(b.titles)[d]) !== normOrt(baustelle) || normZeit(D.uhrzeit) !== normZeit(uhrzeit) || txt(D.status) === "Storniert") return;
      const hier = [];
      L(b.pers).forEach((p, pi) => { const z = L(p && p.perDay)[d] || {}; if (!leer(z)) da.add(txt(z.maId) || txt(z.gemeldet) || txt(z.abgerechnet)); else if (txt(z.funktion) && !txt(z.zweitfunktion)) hier.push({ block, pi, code: code(z.funktion) }); });
      for (const s of sollAbgleich(b, d)) { const c = code(s.funktion), schon = L(b.pers).filter((p) => { const z = L(p && p.perDay)[d] || {}; return leer(z) && txt(z.funktion) && code(z.funktion) === c; }).length; for (let i = schon; i < s.fehlt; i += 1) hier.push({ block, pi: null, code: c }); }
      frei.push(...hier);
    });
    //  d'abord les personnes du plan, puis ses postes sans personne : une place ouverte leur suffit telle quelle
    const reihe = L(zeilen).map((z, i) => ({ z, i, x: z && z.perDay && z.perDay[d] })).filter((r) => r.x), mit = (r) => !!(txt(r.x.maId) || txt(r.x.name));
    for (const r of [...reihe.filter(mit), ...reihe.filter((q) => !mit(q))]) {
      const c = code(r.z.funktion), passt = frei.filter((f) => f.code === c), war = zuletzt.get(r.i), f = passt.find((q) => war && q.block === war.block && q.pi === war.pi) || passt[0];
      if (!f) { je[r.i].add(d); continue; }
      frei.splice(frei.indexOf(f), 1);
      if (!mit(r)) { offenBleibt += 1; continue; }
      zuletzt.set(r.i, f); fuellen.push({ block: f.block, pi: f.pi, zeile: r.i, tag: d, funktion: r.z.funktion, name: txt(r.x.name), maId: txt(r.x.maId) });
    }
  }
  const rest = L(zeilen).map((z, i) => ({ funktion: z.funktion, perDay: Object.fromEntries(Object.entries(z.perDay || {}).filter(([d]) => je[i].has(Number(d)))) })).filter((z, i) => je[i].size);
  return { fuellen, rest: { tage: L(tage).filter((d) => je.some((s) => s.has(d))), zeilen: rest }, offenBleibt, schonDa: da.size };
}

const TAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"], wort = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const tageText = (l) => [...new Set(l)].sort((a, b) => a - b).map((d) => TAGE[d]).join(", ");
/** La ligne de la carte avant le oui, et la phrase qui dit qu'il y a déjà du monde. */
export function platzText(p, baustelle) {
  const n = p.fuellen.length, neu = p.rest.tage.length > 0, posten = p.rest.zeilen.reduce((s, z) => s + Object.keys(z.perDay).length, 0);
  const teile = [n ? `füllt ${wort(n, "offenen Posten", "offene Posten")} in ${baustelle} (${tageText(p.fuellen.map((f) => f.tag))})` : "", neu ? (n || p.offenBleibt ? `neuer Eintrag für ${wort(posten, "weiteren Posten", "weitere Posten")} (${tageText(p.rest.tage)})` : "neuer Eintrag") : ""].filter(Boolean);
  return { zeile: teile.join("; ") || "nichts Neues: die offenen Posten stehen schon im Plan", hinweis: neu && p.schonDa ? `Zu dieser Zeit ${p.schonDa === 1 ? "ist dort schon 1 Person" : `sind dort schon ${p.schonDa} Personen`} eingeteilt. Das neue Team kommt dazu.` : "" };
}
