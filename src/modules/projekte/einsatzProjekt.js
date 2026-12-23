// ============================================================
//  T51 · W1 (12.11.2026, M1.ba-14) — LE PROJET (ET SON LOS) D'UN EINSATZ DU
//  WOCHENPLAN. Pur : ni React, ni stockage. Plan : docs/T51-W1-PLAN.md.
//
//  Le trou relevé par ba-04 (docs/T51-CARTE-APP.md §9.2) : `gehoertZuProjekt`
//  ne regarde que `projekt.pnr`. Quand chaque Los porte SA Projekt-Nr. (le
//  tableur « Nachtrag-Tracker », 4 Lose) et que le plan écrit celle du Los,
//  l'Einsatz n'appartient à aucun projet. Ici, le Los d'abord.
//
//  `gehoertZuProjekt` N'EST PAS modifié (décision M1, E1) : il nourrit
//  `projektIst` et le budget. Cette fonction ne sert qu'à l'AFFICHAGE
//  (pastille du Kasten, facette du Wochenplan), derrière l'interrupteur.
// ============================================================
import { clean } from "../../lib/format.js";
import { gehoertZuProjekt } from "./logic.js";

/** read_from["projekte:nachtrag_tracker"] = "an" : la pastille et la facette. Absent = AUS = l'écran d'aujourd'hui. */
export const NACHTRAG_TRACKER_SCHALTER = "projekte:nachtrag_tracker";

const norm = (x) => clean(x).toLowerCase();

/** L'Einsatz d'une cellule du plan (bloc `b`, jour `d`) : la MÊME règle que `weekEinsaetze` (src/lib/woche.js:840-843). */
export function einsatzAusKasten(b, d) {
  const D = (b && b.days && b.days[d]) || {};
  const t = (b && b.titles) || null;
  return { pnr: clean(D.pnr), anr: clean(D.anr), baustelle: (t && (t[d] || t.find(Boolean))) || "—" };
}

/**
 * Le projet et le Los d'un Einsatz. Rend toujours un objet :
 *  - { art: "los", projekt, los }                       la Projekt-Nr. est celle d'UN seul Los ;
 *  - { art: "ohne_los", projekt, los: null }            projet sûr (pnr du projet, A-Nr., Baustelle), pas de Los ;
 *  - { art: "mehrdeutig", projekt: null, los: null, kandidaten: [{ projektId, losId|null }] }
 *                                                       deux Lose (ou deux projets) répondent : on ne devine pas (E3) ;
 *  - { art: "kein_projekt", projekt: null, los: null }.
 */
export function einsatzProjektLos(einsatz, projekte) {
  const kein = { art: "kein_projekt", projekt: null, los: null };
  if (!einsatz || !Array.isArray(projekte)) return kein;
  const aktiv = projekte.filter((p) => p && !p.archiviert);
  // ① Le Los d'abord, le plus précis.
  const pnr = norm(einsatz.pnr);
  if (pnr) {
    const treffer = [];
    for (const p of aktiv) for (const l of (Array.isArray(p.lose) ? p.lose : [])) if (l && norm(l.projektNr) && norm(l.projektNr) === pnr) treffer.push({ p, l });
    if (treffer.length === 1) return { art: "los", projekt: treffer[0].p, los: treffer[0].l };
    if (treffer.length > 1) return { art: "mehrdeutig", projekt: null, los: null, kandidaten: treffer.map(({ p, l }) => ({ projektId: p.id, losId: l.id ?? null })) };
  }
  // ② Sinon l'appartenance d'aujourd'hui, inchangée.
  const passt = aktiv.filter((p) => gehoertZuProjekt(p, einsatz));
  if (passt.length === 1) return { art: "ohne_los", projekt: passt[0], los: null };
  if (passt.length > 1) return { art: "mehrdeutig", projekt: null, los: null, kandidaten: passt.map((p) => ({ projektId: p.id, losId: null })) };
  return kein;
}

/** La clé de facette d'un résultat : l:<projekt>:<los> · o:<projekt> · m: · k: */
export function facettenSchluessel(r) {
  if (!r) return "k:";
  if (r.art === "los") return `l:${r.projekt.id}:${r.los.id}`;
  if (r.art === "ohne_los") return `o:${r.projekt.id}`;
  if (r.art === "mehrdeutig") return "m:";
  return "k:";
}

/**
 * Le prédicat d'une facette : (b, d) → bool. `p:<id>` garde le projet entier (ses Lose ET « ohne Los ») ;
 * `l:<id>:<los>` un Los ; `o:<id>` seulement « ohne Los » ; `k:` sans projet ; `m:` mehrdeutig.
 * Une clé inconnue ne laisse RIEN passer (jamais « tout » par erreur).
 */
export function projektFilter(schluessel, projekte) {
  const s = String(schluessel || "");
  const memo = new Map();
  const von = (b, d) => { const k = b; let m = memo.get(k); if (!m) { m = new Map(); memo.set(k, m); }
    if (!m.has(d)) m.set(d, facettenSchluessel(einsatzProjektLos(einsatzAusKasten(b, d), projekte))); return m.get(d); };
  if (s.startsWith("p:")) { const id = s.slice(2); return (b, d) => { const k = von(b, d); return k === `o:${id}` || k.startsWith(`l:${id}:`); }; }
  if (/^(l:|o:)/.test(s) || s === "k:" || s === "m:") return (b, d) => von(b, d) === s;
  return () => false;
}

/** Les options de la facette pour une semaine : [{ wert, text }] (sans « alle »), dans l'ordre du plan. */
export function facettenOptionen(week, projekte, tt = (x) => x) {
  const nachProjekt = new Map(); let ohne = false, mehr = false;
  for (const b of (week && week.blocks) || []) for (let d = 0; d < ((b.days && b.days.length) || 0); d++) {
    const r = einsatzProjektLos(einsatzAusKasten(b, d), projekte);
    if (r.art === "kein_projekt") { if (clean(b.days[d] && b.days[d].pnr) || clean(b.days[d] && b.days[d].anr) || (b.titles && (b.titles[d] || b.titles.find(Boolean)))) ohne = true; continue; }
    if (r.art === "mehrdeutig") { mehr = true; continue; }
    const e = nachProjekt.get(r.projekt.id) || { projekt: r.projekt, lose: new Map(), ohneLos: false };
    if (r.art === "los") e.lose.set(r.los.id, r.los); else e.ohneLos = true;
    nachProjekt.set(r.projekt.id, e);
  }
    const out = [];
  for (const { projekt, lose, ohneLos } of nachProjekt.values()) {
    out.push({ wert: `p:${projekt.id}`, text: `${titelVon(projekt)} · ${tt("alle Lose")}` });
    for (const l of lose.values()) out.push({ wert: `l:${projekt.id}:${l.id}`, text: `${titelVon(projekt)} · ${losName(l, tt)}` });
    if (ohneLos) out.push({ wert: `o:${projekt.id}`, text: `${titelVon(projekt)} · ${tt("ohne Los")}` });
  }
  if (ohne) out.push({ wert: "k:", text: tt("ohne Projekt") });
  if (mehr) out.push({ wert: "m:", text: tt("Projekt-Nr. mehrdeutig") });
  return out;
}

/** Un Los déjà nommé « Los 2 » ne se dit pas « Los Los 2 » (A1, 23.12.2026). */
function losName(l, tt) { const n = clean(l.titel || l.projektNr); return /^los\b/i.test(n) ? n : `${tt("Los")} ${n}`; }
const titelVon = (p) => clean(p.titel || p.pnr || p.id);

/** Le texte de la pastille ; « mehrdeutig » liste les Lose possibles (E3). */
export function chipText(r, projekte = [], tt = (x) => x) {
  if (!r) return "";
  const los = (l) => losName(l, tt);
  if (r.art === "los") return `📁 ${titelVon(r.projekt)} · ${los(r.los)}`;
  if (r.art === "ohne_los") return `📁 ${titelVon(r.projekt)} · ${tt("ohne Los")}`;
  if (r.art === "mehrdeutig") {
    const n = (k) => { const p = (projekte || []).find((x) => x && x.id === k.projektId); const l = p && (p.lose || []).find((x) => x && x.id === k.losId);
      return (p ? titelVon(p) : String(k.projektId)) + (l ? " · " + los(l) : ""); };
    return `⚠ ${tt("Projekt-Nr. mehrdeutig")}: ${r.kandidaten.map(n).join(" | ")}`;
  }
  return "";
}

/** Le changement de la facette : un NOUVEL objet `filters` ; « alle » (valeur vide) retire `projekt`. */
export function facetteSetzen(filters, wert, projekte) {
  const rest = { ...(filters || {}) }; delete rest.projekt;
  return wert ? { ...rest, projekt: { schluessel: wert, passt: projektFilter(wert, projekte) } } : rest;
}

/**
 * La cible de la pastille dans l'écran Projekte (ProjekteBereich, `beimZiel` de SucheKopf).
 * AN et `extra.oeffnen === "nachtraege"` sur `projekt:<id>` : ouvre le projet, puis pose l'écran sur sa liste NACHTRÄGE
 * (`data-anker="projekte.nachtraege"`, ProjekteBereich.jsx:1028). Rend true si elle a agi. AUS : rien (false).
 */
export function trackerZielOeffnen(z, { an, setPjSeg, setOffenId, fenster = globalThis.window, takt = 120, versuche = 20 } = {}) {
  if (!an || !z || !z.extra || z.extra.oeffnen !== "nachtraege") return false;
  const m = /^projekt:(.+)$/.exec(String(z.schluessel || ""));
  if (!m) return false;
  if (setPjSeg) setPjSeg("projekte");
  setOffenId(m[1]);
  if (fenster && fenster.document) {
    let n = 0;
    const versuch = () => { const el = fenster.document.querySelector('[data-anker="projekte.nachtraege"]');
      if (el) { try { el.scrollIntoView({ block: "start", behavior: "smooth" }); } catch { /* jsdom */ } el.setAttribute("data-suchziel", "an"); return; }
      if (++n < versuche) fenster.setTimeout(versuch, takt); };
    fenster.setTimeout(versuch, takt);
  }
  return true;
}

const einziger = (x) => { const l = [...new Set((Array.isArray(x) ? x : [x]).map(clean).filter(Boolean))]; return l.length === 1 ? l[0] : ""; };
/** 23.12.2026 — A-Nr. ou Projekt-Nr. saisie au plan : ce que LE projet qui la porte sait déjà, pour les champs encore VIDES
 *  du jour. Rend { projekt, felder } ou null (aucun projet, plusieurs projets, rien à compléter). Jamais par le nom de
 *  la Baustelle : seul un numéro désigne un projet. */
export function felderAusProjekt(tag, feld, wert, projekte) {
  const w = norm(wert);
  if (!w || !Array.isArray(projekte) || !["anr", "pnr"].includes(feld)) return null;
  const treffer = projekte.filter((p) => p && !p.archiviert && !p.geloescht && (feld === "anr" ? (p.anrs || []).some((a) => norm(a) === w)
    : norm(p.pnr) === w || (Array.isArray(p.lose) ? p.lose : []).some((l) => l && norm(l.projektNr) === w)));
  if (treffer.length !== 1) return null;
  const p = treffer[0], felder = {};
  for (const [k, v] of [["kunde", clean(p.kunde)], ["anr", einziger(p.anrs)], ["pnr", clean(p.pnr)], ["shareId", clean(p.shareId)], ["sap", clean(p.sap)]])
    if (k !== feld && v && !clean(tag && tag[k])) felder[k] = v;
  return Object.keys(felder).length ? { projekt: p, felder } : null;
}
