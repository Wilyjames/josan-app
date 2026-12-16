// ============================================================
//  V2 · ZIEL · suche.js (T-B, 16.12.2026) — LA RECHERCHE COMMUNE D'AFFECTATIONS (concept 7.2, 7.6).
//  · Chaque engagement devient des créneaux (slots) : un par poste obligatoire, un par véhicule, un par nuitée-personne
//    (Nacht(D) du kern), un par unité de matériel. Une équipe est INDIVISIBLE : un engagement compte seulement si TOUS
//    ses slots sont pourvus (contrat §2 règle 2).
//  · 1 ressource × 1 instant = 1 seul slot, toutes demandes réunies (§2, Zuteilung). Un lit est un créneau par nuit :
//    chaque nuit est vérifiée (§2 règle 3). Une unité de matériel n'est comptée qu'une fois par intervalle (§2 règle 5).
//  · Recherche exhaustive avec retour arrière (7.2 étape 6 : les slots aux moins d'alternatives d'abord) et symétries
//    supprimées (deux slots identiques ne permutent pas leurs candidats). Plafond `LIMIT` : au-delà, `vollstaendig:false`
//    (7.5 « recherche interrompue ») — jamais de preuve d'impossibilité ni de « optimal » sans aufzählung complète.
//  POURQUOI un calcul propre et pas machbarkeit.js / simulator.js / besetzungVorschlag.js : ces modules importent
//  supabase transitivement (vérifié avec kern/__tests__/reinheit.js), le contrat exige un moteur PUR. Leurs résultats
//  entrent ici comme données (pruefer, verfuegbar, zulaessig) ; voir ADAPTATION du rapport T-B.
//  PUR : importe seulement ../kern.
// ============================================================
import { nacht, enthaelt, ueberlappt, dauer, istSegment } from "../kern/index.js";

export const LIMIT = 20000;

const txt = (v) => (v == null ? "" : String(v)).trim();
const eig = (r) => (r && r.eigenschaften) || {};

/** Les slots d'un engagement (ordre stable). */
export function slotsVon(e) {
  const out = [];
  const id = e.engagementId;
  (e.posten || []).forEach((p, pi) => {
    for (let k = 0; k < (p.anzahl || 0); k += 1) out.push({ engagementId: id, art: "person", funktion: txt(p.funktion), segment: e.segment, gruppe: `${id}|person|${txt(p.funktion)}|${pi}` });
  });
  const team = (e.posten || []).reduce((s, p) => s + (p.anzahl || 0), 0);
  for (let k = 0; k < (e.fahrzeuge || 0); k += 1) out.push({ engagementId: id, art: "fahrzeug", plaetze: team, segment: e.segment, gruppe: `${id}|fahrzeug` });
  for (const b of e.betten || []) {
    const n = nacht(b.nacht);
    for (let k = 0; k < (b.anzahl || 0); k += 1) out.push({ engagementId: id, art: "bett", nacht: b.nacht, segment: n.segment, gruppe: `${id}|bett|${b.nacht}` });
  }
  for (const a of e.artikel || []) {
    for (let k = 0; k < (a.anzahl || 0); k += 1) out.push({ engagementId: id, art: "artikel", artikel: txt(a.artikel), segment: e.segment, gruppe: `${id}|artikel|${txt(a.artikel)}` });
  }
  return out;
}

/** Minutes de service d'un engagement : postes × durée (unité de prestation, 6.3). */
export const serviceMinuten = (e) => (e.posten || []).reduce((s, p) => s + (p.anzahl || 0), 0) * dauer(e.segment);

/**
 * Un candidat convient-il à un slot ? Rend { ok, grund?, unsicher? }.
 * @param o.hebel  leviers admis (Set) ou null = tous
 */
export function passt(r, slot, e, { hebel = null, pruefer = null } = {}) {
  const x = eig(r);
  if (r.typ !== slot.art) return { ok: false, grund: "typ" };
  if (hebel && !hebel.has(txt(x.hebel) || "intern")) return { ok: false, grund: "hebel" };
  const z = Array.isArray(x.zulaessig) ? x.zulaessig.map(txt) : null;
  if (z && !z.includes(txt(e.engagementId)) && !z.includes(txt(e.baustelle))) return { ok: false, grund: "zulassung" };
  if (slot.art === "person" && !(x.funktionen || []).map(txt).includes(slot.funktion)) return { ok: false, grund: "funktion" };
  if (slot.art === "artikel" && txt(x.artikel) !== slot.artikel) return { ok: false, grund: "artikel" };
  if (slot.art === "fahrzeug" && Number.isInteger(x.plaetze) && x.plaetze < slot.plaetze) return { ok: false, grund: "plaetze" };
  if (!istSegment(slot.segment) || !enthaelt(r.verfuegbar || [], slot.segment)) return { ok: false, grund: "verfuegbar" };
  const f = pruefer && typeof pruefer[slot.art] === "function" ? pruefer[slot.art](r, e, slot) : null;
  if (f && f.ok === false) return { ok: false, grund: txt(f.grund) || "pruefer" };
  return { ok: true, unsicher: !!(f && f.unsicher) };
}

/**
 * Toutes les solutions complètes pour un ensemble d'engagements (chacun entièrement pourvu).
 * @returns { loesungen: [{ zuteilungen: [{ ressourceId, engagementId, segment, rolle, slot }] }], vollstaendig, kandidaten }
 */
export function alleLoesungen(engagements, ressourcen, { hebel = null, pruefer = null, limit = LIMIT, reserviert = [] } = {}) {
  const slots = [];
  for (const e of engagements) for (const s of slotsVon(e)) slots.push({ s, e });
  const kand = slots.map(({ s, e }) => ressourcen.map((r, i) => ({ r, i, p: passt(r, s, e, { hebel, pruefer }) })).filter((x) => x.p.ok));
  const ordnung = slots.map((_, i) => i).sort((a, b) => kand[a].length - kand[b].length || (slots[a].s.gruppe < slots[b].s.gruppe ? -1 : slots[a].s.gruppe > slots[b].s.gruppe ? 1 : a - b));
  const belegt = new Map();                 // ressourceId → [segment]
  for (const z of reserviert) { const l = belegt.get(z.ressourceId) || []; l.push(z.segment); belegt.set(z.ressourceId, l); }
  const wahl = new Array(slots.length);
  const loesungen = [];
  let vollstaendig = true;
  const frei = (r, seg) => !(belegt.get(r.id) || []).some((x) => ueberlappt(x, seg));
  const lauf = (k) => {
    if (loesungen.length >= limit) { vollstaendig = false; return; }
    if (k === ordnung.length) {
      loesungen.push({ zuteilungen: slots.map(({ s }, i) => ({ ressourceId: wahl[i].r.id, engagementId: s.engagementId, segment: s.segment, rolle: s.art === "person" ? s.funktion : s.art, slot: s, unsicher: wahl[i].p.unsicher })) });
      return;
    }
    const si = ordnung[k];
    const prev = k > 0 && slots[ordnung[k - 1]].s.gruppe === slots[si].s.gruppe ? wahl[ordnung[k - 1]].i : -1;
    for (const c of kand[si]) {
      if (c.i <= prev) continue;                               // symétrie : slots identiques en ordre croissant
      if (!frei(c.r, slots[si].s.segment)) continue;
      wahl[si] = c;
      const l = belegt.get(c.r.id) || []; l.push(slots[si].s.segment); belegt.set(c.r.id, l);
      lauf(k + 1);
      l.pop();
      if (loesungen.length >= limit) { vollstaendig = false; return; }
    }
  };
  lauf(0);
  return { loesungen, vollstaendig, kandidaten: slots.map(({ s }, i) => ({ slot: s, ids: kand[i].map((x) => x.r.id) })) };
}

/** Pourquoi un ensemble n'a pas de solution : slots sans candidat, sinon ressources disputées. */
export function blockade(engagements, ressourcen, opt = {}) {
  const out = [];
  for (const e of engagements) {
    const { kandidaten } = alleLoesungen([e], ressourcen, { ...opt, limit: 1 });
    for (const k of kandidaten) if (!k.ids.length) out.push({ engagementId: e.engagementId, slot: k.slot, kandidaten: [] });
  }
  if (out.length) return { art: "kein_kandidat", slots: out };
  const alle = alleLoesungen(engagements, ressourcen, { ...opt, limit: 1 }).kandidaten;
  const zaehl = new Map();
  for (const k of alle) for (const id of k.ids) zaehl.set(id, (zaehl.get(id) || new Set()).add(k.slot.engagementId));
  const umstritten = [...zaehl].filter(([, s]) => s.size > 1).map(([id]) => id).sort();
  return { art: "konkurrenz", umstritten };
}

const ART_TEXT = { fahrzeug: "ein Fahrzeug", bett: "ein Bett", artikel: "Material" };
/** Libellé allemand d'un slot. */
export const slotText = (s) => (s.art === "person" ? `eine Person mit ${s.funktion}` : s.art === "artikel" ? `${s.artikel}` : ART_TEXT[s.art] || s.art);

/**
 * Le goulot : quels slots de `e`, s'ils recevaient UNE ressource de plus, rendraient l'ensemble faisable avec `mit` ?
 * (ressource fictive sur la copie de calcul seulement ; elle n'apparaît dans aucun résultat).
 */
export function engpass(e, mit = [], ressourcen = [], opt = {}) {
  const gesehen = new Set(), out = [];
  for (const s of slotsVon(e)) {
    const k = `${s.art}|${s.funktion || ""}|${s.artikel || ""}|${s.nacht || ""}`;
    if (gesehen.has(k)) continue;
    gesehen.add(k);
    const phantom = { typ: s.art, id: "\u0000engpass", verfuegbar: [s.segment], eigenschaften: { funktionen: s.funktion ? [s.funktion] : [], artikel: s.artikel, zulaessig: null, hebel: "intern", bestaetigt: true } };
    const hebel = opt.hebel ? new Set([...opt.hebel, "intern"]) : null;
    if (alleLoesungen([...mit, e], [...ressourcen, phantom], { ...opt, hebel, limit: 1 }).loesungen.length) out.push(s);
  }
  return out;
}
