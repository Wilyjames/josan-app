// ============================================================
//  PLANSPIEL · host/baustelleSicht1222.js (C2-KONZEPT-RECHTE P1, 22.12.2026) — concept V2 §16.5, §10.2 : la ville respecte les
//  droits par chantier. Clé concept:v2_baustelle_rechte_1222 (AUS, ou compte sans restriction : le MÊME objet, rien n'est calculé).
//  Compte restreint : un chantier caché s'appelle « nicht verfügbar » ; son adresse, son client et ses remarques partent. Ses postes
//  RESTENT comptés : une personne engagée là-bas ne doit jamais passer pour libre (§16.7 : « un filtre d'affichage ne libère aucune
//  ressource consommée hors écran »). Les objets de l'app ne sont jamais modifiés : des copies.
// ============================================================
import { aktuellerLeser } from "../../v2/anschluss/sicht.js";
import { NICHT_VERFUEGBAR } from "../../v2/anschluss/baustelleSicht1220.js";
import { baustelleRechteAn } from "../../v2/anschluss/baustelleRechte1222.js";
import { kanalSicht } from "../../v2/propagation/kanal1220.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const DAVOR = new WeakMap();   // semaine lue → sa copie filtrée, par droit : une relecture (60 s) ne recopie rien

/** Le droit du compte : une Map (chantiers visibles) ou null (aucune restriction, ou clé AUS). */
export function sichtDesKontos(leser = aktuellerLeser) {
  if (!baustelleRechteAn()) return null;
  let L; try { L = leser(); } catch { L = null; }
  return L && L.baustellen instanceof Map ? L.baustellen : null;
}
const verborgen = (n, sicht) => { const k = txt(n).toLowerCase(); return !!k && k !== NICHT_VERFUEGBAR && !sicht.has(k); };

const GESEHEN = new Set();   // les noms lus AVANT le filtre : plan1222/rechte/ortMaske1222.js les cherche dans les bâtiments qui lisent leur propre source
export const gesehen1222 = () => [...GESEHEN];
const merken = (l) => { for (const n of Array.isArray(l) ? l : []) { const t = txt(n && typeof n === "object" ? n.name : n); if (t && t !== NICHT_VERFUEGBAR) GESEHEN.add(t); } };

/** Une semaine du plan telle que ce compte peut la voir. Rien de caché → la même référence. */
export function wocheNachSicht(w, sicht) {
  if (!sicht || !w || !Array.isArray(w.blocks)) return w;
  const alt = DAVOR.get(w); if (alt && alt.sicht === sicht) return alt.w;
  let anders = false;
  const blocks = w.blocks.map((b) => {
    const titles = b && Array.isArray(b.titles) ? b.titles : [];
    if (!titles.some((t) => verborgen(t, sicht))) return b;
    anders = true;
    const alles = titles.every((t) => !txt(t) || verborgen(t, sicht));
    const versteckt = (i) => (txt(titles[i]) ? verborgen(titles[i], sicht) : alles);
    // du jour caché ne restent que l'horaire et les heures (le calcul en a besoin) ; du Kasten caché, ni adresse, ni numéro, ni matériel
    return { ...b, ...(alles ? { addr: "", rechnr: "", mat: [], ...(b.notiz === undefined ? {} : { notiz: "" }) } : {}),
      titles: titles.map((t) => (verborgen(t, sicht) ? NICHT_VERFUEGBAR : t)),
      days: Array.isArray(b.days) ? b.days.map((d, i) => (d && typeof d === "object" && versteckt(i) ? tagKarg(d) : d)) : b.days };
  });
  const neu = anders ? { ...w, blocks } : w;
  DAVOR.set(w, { sicht, w: neu }); if (neu !== w) DAVOR.set(neu, { sicht, w: neu });
  return neu;
}
const TAG_BLEIBT = ["uhrzeit", "status", "kritisch", "ln", "lo", "re", "sid"];   // l'état des étapes et la clé technique ; ni client, ni numéro, ni interlocuteur
const tagKarg = (d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, TAG_BLEIBT.includes(k) ? v : typeof v === "string" ? "" : Array.isArray(v) ? [] : v && typeof v === "object" ? {} : v]));

/** Une liste de noms de chantiers sans les cachés. */
export const namenNachSicht = (l, sicht = sichtDesKontos()) => (sicht && Array.isArray(l) ? l.filter((n) => !verborgen(n, sicht)) : l);

/** Un projet dont tous les chantiers sont cachés ne sort pas ; sinon, seulement ses chantiers visibles. */
function projekteNachSicht(l, sicht) {
  if (!Array.isArray(l)) return l;
  return l.map((p) => {
    const bs = p && Array.isArray(p.baustellen) ? p.baustellen : [];
    if (!bs.some((b) => verborgen(b, sicht))) return p;
    const rest = bs.filter((b) => !verborgen(b, sicht));
    return rest.length ? { ...p, baustellen: rest } : null;
  }).filter(Boolean);
}

const TEXTE = ["dossiers", "netzVerlauf", "meinZwilling"];
/** Les lectures de la ville (q) pour ce compte. AUS ou sans restriction → q lui-même. Complété SUR PLACE sinon : q appartient à l'hôte. */
export function quellenNachSicht(q, sicht = sichtDesKontos()) {
  if (!sicht || !q || typeof q !== "object") return q;
  const l = q.leitstand;
  if (l && typeof l === "object") {
    for (const w of Array.isArray(l.weeks) ? l.weeks : []) for (const b of (w && Array.isArray(w.blocks) ? w.blocks : [])) merken(b && b.titles);
    for (const p of Array.isArray(l.projekte) ? l.projekte : []) merken(p && p.baustellen);
    q.leitstand = { ...l, ...(Array.isArray(l.weeks) ? { weeks: l.weeks.map((w) => wocheNachSicht(w, sicht)) } : {}),
      ...(Array.isArray(l.projekte) ? { projekte: projekteNachSicht(l.projekte, sicht) } : {}) };
  }
  for (const k of TEXTE) if (q[k] && typeof q[k] === "object") q[k] = kanalSicht(q[k], { baustellen: sicht }, "ansicht");
  return q;
}

/** Le carnet des Stammdaten de la ville (noms des chantiers) ; AUS ou sans restriction : le même objet. */
export function innenStammNachSicht(x) { if (!x || typeof x !== "object") return x; const c = namenNachSicht(x.carnet); return c === x.carnet ? x : { ...x, carnet: c }; }
