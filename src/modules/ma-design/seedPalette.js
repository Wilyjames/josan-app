// ============================================================
//  08.11.2026 · MA-DESIGN — LE MONDE DE DÉMO « PALETTE », commun à toutes les fenêtres MA.
//
//  Actif seulement en DEV et seulement avec ?dev=ma&welt=palette (ou ?demo=ma&welt=palette).
//  Ailleurs, et toujours en production, `seedPalette(d)` rend `d` tel quel.
//  La seule ligne qui le branche est dans src/lib/demoData.js (demoData → seedPalette(basis)).
//
//  LES FRAGMENTS : chaque fenêtre pose le sien dans SON module, nommé `seedPalette.<écran>.js`
//  (ex. src/modules/maDesign2/seedPalette.plan.js). L'assembleur les trouve seul
//  (import.meta.glob, non eager, DEV seulement) : aucune fenêtre n'a à toucher ce fichier. Un fragment exporte
//    export default function (welt, h) { … }   // modifie `welt`, ne rend rien
//    export const reihenfolge = 10;            // facultatif : l'ordre (petit d'abord)
//  OU des fonctions nommées `…Palette()` (forme de MA-DESIGN-2b : planPalette, stundenPalette) qui
//  rendent un objet : `week` / `weeks` (fusionnées par lundi), `mitarbeiter` (ajoutés), toute autre
//  clé → demoStates[clé] (ex. conf2, ist, zeitbefunde, urlaubKonto, antraege).
//  `h` donne les aides : woche(mondayIso) (crée la semaine), block(woche, titel, tage),
//  person(maRecord). Les données sont celles des images de la palette : MA-13, BS-014,
//  Mo. 09.11.2026, KW 46 — jamais montrées en production.
// ============================================================
import { emptyBlock } from "../../lib/woche.js";
import { leereZeile } from "../einsatzsteuerung/logic.js";
import { weekTagFor } from "../../lib/dates.js";
import { wKey } from "../bestaetigung/logic.js";

export const PALETTE_WELT = "palette";

export function paletteAktiv(suche = typeof location !== "undefined" ? location.search : "", dev = !!(import.meta.env && import.meta.env.DEV)) {
  if (!dev) return false;
  try { const p = new URLSearchParams(suche || ""); return (p.get("dev") === "ma" || p.get("demo") === "ma") && p.get("welt") === PALETTE_WELT; } catch { return false; }
}

/** Les aides données à chaque fragment. */
export function hilfen(welt) {
  const woche = (mondayIso) => {
    const mo = new Date(`${mondayIso}T00:00:00`);
    let w = welt.weeks.find((x) => x && x.monday && new Date(x.monday).toDateString() === mo.toDateString());
    if (!w) { w = { tag: weekTagFor(mo), monday: mo.toISOString(), blocks: [] }; welt.weeks.push(w); welt.weeks.sort((a, b) => String(a.monday).localeCompare(String(b.monday))); }
    return w;
  };
  /** `tage` : { 0..6 : { u:"07:00-16:00", k, a, tp, ap, z, p:[[funktion, name]] } } */
  const block = (w, titel, tage, addr = "") => {
    const b = emptyBlock(); b.addr = addr;
    for (const [d, cfg] of Object.entries(tage)) {
      const i = +d; b.titles[i] = titel;
      Object.assign(b.days[i], { uhrzeit: cfg.u || "", kunde: cfg.k || "", anr: cfg.a || "", ln: cfg.ln || "", status: cfg.st || "", kritisch: "", tp: cfg.tp || "", ap: cfg.ap || "" });
      if (cfg.z) b.days[i].z = cfg.z;
      for (const [fn, who] of (cfg.p || [])) { const row = leereZeile(); row.perDay[i] = { funktion: fn, gemeldet: who, abgerechnet: "", auto: "" }; b.pers.push(row); }
    }
    w.blocks.push(b); return b;
  };
  const person = (ma) => {
    const L = welt.stammdaten.mitarbeiter || (welt.stammdaten.mitarbeiter = []);
    if (!L.some((x) => x && x.id === ma.id)) L.push({ pin: "0000", setupOk: true, sprache: "de", tel: "", start: "", ...ma });
  };
  /** Un apport sous forme d'objet (fonction `…Palette()`), posé dans le monde. */
  const beitrag = (b) => {
    if (!b || typeof b !== "object") return;
    for (const w of [...(b.week ? [b.week] : []), ...(Array.isArray(b.weeks) ? b.weeks : [])]) {
      const m = new Date(w.monday); const ziel = woche(`${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}-${String(m.getDate()).padStart(2, "0")}`);
      ziel.blocks.push(...(w.blocks || []));
    }
    for (const m of (Array.isArray(b.mitarbeiter) ? b.mitarbeiter : [])) person(m);
    for (const [k, v] of Object.entries(b)) if (!["week", "weeks", "mitarbeiter"].includes(k)) welt.demoStates[k] = v;
  };
  return { woche, block, person, beitrag };
}

/** Assemble le monde : la base de la démo (stammdaten), sans ses semaines, puis chaque fragment. */
export function paletteWelt(basis, fragmente) {
  const welt = { ...basis, weeks: [], demoStates: {}, stammdaten: { ...(basis && basis.stammdaten), mitarbeiter: [] }, demoMsg: null, demoAntrag: null, paletteWelt: true };
  const h = hilfen(welt);
  const liste = [];
  for (const [pfad, m] of Object.entries(fragmente || {})) {
    if (!m) continue;
    const n = m.reihenfolge || 50;
    if (typeof m.default === "function") liste.push({ pfad, n, f: (w) => m.default(w, h) });
    for (const [name, fn] of Object.entries(m)) if (name !== "default" && /Palette$/.test(name) && typeof fn === "function") liste.push({ pfad: pfad + "#" + name, n, f: () => h.beitrag(fn()) });
  }
  liste.sort((a, b) => a.n - b.n || a.pfad.localeCompare(b.pfad));
  for (const { f } of liste) f(welt);
  // PLAN GESENDET (state:wa) : sans envoi, weltFuerMa cache toute case à l'homme (hotfix 07.11, comme
  // demoData). Chaque semaine du monde, pour chaque personne, envoyée le Fr. 06.11.2026 — sauf ce qu'un
  // fragment a déjà posé.
  const wa = { ...(welt.demoStates.wa || {}) };
  for (const w of welt.weeks) for (const m of welt.stammdaten.mitarbeiter) { const k = wKey(w.tag, m.name); if (!(k in wa)) wa[k] = "2026-11-06T08:00:00.000Z"; }
  welt.demoStates.wa = wa;
  return welt;
}

// Les fragments : glob NON eager, chargé dans la seule branche DEV + palette (08.11, A · C.rel-cets bobe).
// Un glob eager devient des imports statiques en tête de module, que le build garde : SEED_PALETTE_NAV partait
// dans dist/. Ici, en production, la condition vaut `false` dès la compilation : aucun import, aucun morceau.
// L'attente de haut de module (DEV seulement) garde seedPalette() synchrone pour demoData().
const FRAGMENTE = import.meta.env && import.meta.env.DEV && paletteAktiv()
  ? await (async () => { const lader = import.meta.glob(["../**/seedPalette.*.js", "!../**/*[lL][oO][hH][nN]*/**", "!../**/*[lL][oO][hH][nN]*"]); const aus = {};
    for (const [pfad, laden] of Object.entries(lader)) { try { aus[pfad] = await laden(); } catch { aus[pfad] = null; } }
    return aus; })()
  : null;

export function seedPalette(basis) {
  if (!(import.meta.env && import.meta.env.DEV)) return basis;   // audit2 restes R7 : hors Vite (node nu, scripts/r355/boot-zeit.mjs) `import.meta.env` est indéfini — la garde de lib/pdfjsLaden.js, ici, ligne 27 et pour FRAGMENTE
  if (!paletteAktiv() || !FRAGMENTE) return basis;
  return paletteWelt(basis, FRAGMENTE);
}
