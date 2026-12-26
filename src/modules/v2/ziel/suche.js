// ============================================================
//  V2 · ZIEL · suche.js (T-B, vague 1 + 2, 16.12.2026) — LA RECHERCHE COMMUNE D'AFFECTATIONS (concept 7.2, 7.6, 16.4).
//  · Chaque engagement devient des créneaux (slots) : un par poste obligatoire, un par véhicule, un par nuitée-personne
//    (Nacht(D) du kern), un par unité de matériel. Une équipe est INDIVISIBLE : un engagement compte seulement si TOUS
//    ses slots sont pourvus (contrat §2 règle 2).
//  · 1 ressource × 1 instant = 1 seul slot, toutes demandes réunies (§2, Zuteilung). Pour une PERSONNE, deux slots à moins
//    de `ruheMinuten` l'un de l'autre se disputent aussi la personne (repos de la maison, passé par le lecteur ; 0 = pas
//    de contrôle). Un lit est un créneau par nuit (§2 règle 3). Une unité de matériel compte une fois par intervalle (règle 5).
//  · Recherche avec retour arrière (7.2 ⑥ : slots aux moins d'alternatives d'abord), symétries supprimées. Plafond
//    `limit` : au-delà, `vollstaendig:false` (7.5 « recherche interrompue ») — jamais de preuve d'impossibilité ni de
//    « optimal » sans énumération complète.
//  · VAGUE 2 (16.4, performance) : le jugement « ce candidat convient-il à ce slot ? » est MÉMOÏSÉ (`cache`, clé
//    ressource × groupe de slot × segment) et partagé par toutes les sous-recherches ; les candidats sont triés (poste
//    ferme du plan, confirmé, sans coût d'abord) pour que les premières solutions soient les bonnes quand la recherche
//    est bornée ; un poste déjà tenu au plan (`slot.fest`) ne garde que sa personne tant qu'elle reste admissible (7.2 ④).
//  · Personne au format R-B (`eigenschaften.funktionen` objet ou null) : le juge est `pruefer.person` (motor de R-B,
//    voir rbPruefer.js) ; ni la fonction ni `verfuegbar` ne sont rejugés ici.
//  POURQUOI un calcul propre et pas machbarkeit.js / simulator.js / besetzungVorschlag.js : ils importent supabase et la
//  paie transitivement (preuve : kern/__tests__/reinheit.js), le contrat exige un moteur PUR.
//  · Lot F2 (18.12.2026) : le parcours est le solveur commun ./loeser.js (le même que personal/motor.js et
//    resilienz/ersatz.js) ; ce fichier garde ses slots, son juge, ses symétries et sa borne `limit`.
//  PUR : importe seulement ../kern et ./loeser.js.
// ============================================================
import { nacht, enthaelt, ueberlappt, dauer, istSegment } from "../kern/zeit.js";
import { durchsuchen } from "./loeser.js";

export const LIMIT = 20000;

const txt = (v) => (v == null ? "" : String(v)).trim();
const eig = (r) => (r && r.eigenschaften) || {};
/** Personne au format R-B (funktionen = objet { code: {gueltig,…} } ou null = registre non lu). */
export const istRbPerson = (r) => !!r && r.typ === "person" && !Array.isArray(eig(r).funktionen);

/** Les slots d'un engagement (ordre stable). `fest` : postes déjà tenus au plan, [{ ressourceId, rolle }]. */
export function slotsVon(e, fest = null) {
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
  if (Array.isArray(fest) && fest.length) {
    const frei = [...fest];
    for (const s of out) {
      const i = frei.findIndex((z) => (s.art === "person" ? txt(z.rolle) === s.funktion : txt(z.rolle) === s.art));
      if (i >= 0) { s.fest = txt(frei[i].ressourceId); s.gruppe = `${s.gruppe}|fest:${s.fest}`; frei.splice(i, 1); }
    }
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
  const z = Array.isArray(x.zulaessig) ? x.zulaessig.map(txt) : Array.isArray(x.baustellen) ? x.baustellen.map(txt) : null;
  if (z && !z.includes(txt(e.engagementId)) && !z.includes(txt(e.baustelle))) return { ok: false, grund: "zulassung" };
  if (istRbPerson(r)) {
    if (x.funktionen && !x.funktionen[slot.funktion]) return { ok: false, grund: "funktion" };   // même refus que R-B (FUNKTION_FEHLT), sans l'appeler
    if (!pruefer || typeof pruefer.person !== "function") return { ok: false, grund: "kein_richter" };
    const f = pruefer.person(r, e, slot);
    return f && f.ok ? { ok: true, unsicher: !!f.unsicher } : { ok: false, grund: txt(f && f.grund) || "pruefer" };
  }
  if (slot.art === "person" && !(x.funktionen || []).map(txt).includes(slot.funktion)) return { ok: false, grund: "funktion" };
  if (slot.art === "artikel" && txt(x.artikel) !== slot.artikel) return { ok: false, grund: "artikel" };
  if (slot.art === "fahrzeug" && Number.isInteger(x.plaetze) && x.plaetze < slot.plaetze) return { ok: false, grund: "plaetze" };
  if (!istSegment(slot.segment) || !enthaelt(r.verfuegbar || [], slot.segment)) return { ok: false, grund: "verfuegbar" };
  const f = pruefer && typeof pruefer[slot.art] === "function" ? pruefer[slot.art](r, e, slot) : null;
  if (f && f.ok === false) return { ok: false, grund: txt(f.grund) || "pruefer" };
  return { ok: true, unsicher: !!(f && f.unsicher) };
}

const rangKandidat = (r) => {
  const x = eig(r);
  const k = x.kosten && typeof x.kosten.betrag === "number" ? x.kosten.betrag : x.kosten ? 1e9 : 0;
  return [x.bestaetigt === true || istRbPerson(r) ? 0 : 1, k];
};

/** Candidats d'un slot, mémoïsés dans `cache` (Map) ; triés : poste ferme, confirmé, moins cher, ordre d'entrée. */
export function kandidatenVon(slot, e, ressourcen, opt = {}) {
  const cache = opt.cache;
  const key = `${slot.gruppe}|${slot.segment.von}|${slot.segment.bis}`;
  if (cache && cache.has(key)) return cache.get(key);
  if (slot.fest && opt.festVertrauen) {                      // mode plan réel : le poste tenu est pris tel quel (R-B le juge à part)
    const i = opt.rIndex ? opt.rIndex.get(slot.fest) : ressourcen.findIndex((r) => r.id === slot.fest);
    const liste = i != null && i >= 0 ? [{ r: ressourcen[i], i, p: { ok: true, unsicher: false } }] : [];
    if (cache) cache.set(key, liste);
    return liste;
  }
  let liste = [];
  const ix = opt.index ? opt.index.get(slot.art) : null;
  const typIdx = !ix ? ressourcen.map((r, i) => i)
    : [...ix.frei, ...(ix.je.get(txt(e.engagementId)) || []), ...(txt(e.baustelle) !== txt(e.engagementId) ? ix.je.get(txt(e.baustelle)) || [] : [])];
  for (const i of typIdx) {
    const r = ressourcen[i];
    const p = passt(r, slot, e, opt);
    if (p.ok) liste.push({ r, i, p });
  }
  if (slot.fest) {
    const f = liste.find((c) => c.r.id === slot.fest);
    if (f) liste = [f];                                       // le poste tenu au plan reste à sa personne (7.2 ④)
  }
  liste.sort((a, b) => { const x = rangKandidat(a.r), y = rangKandidat(b.r); return x[0] - y[0] || x[1] - y[1] || a.i - b.i; });
  if (cache) cache.set(key, liste);
  return liste;
}

/** Index des ressources par type (une fois par recherche). */
export function belegtMap(zuteilungen = []) {
  const m = new Map();
  for (const z of zuteilungen) { const l = m.get(z.ressourceId); if (l) l.push(z.segment); else m.set(z.ressourceId, [z.segment]); }
  return m;
}

/** Index des ressources : par type, puis « partout » ou par engagement/Baustelle admis (16.4 : un renfort lié à UN poste
 *  n'est plus jugé pour tous les autres). */
export function typIndex(ressourcen) {
  const m = new Map();
  ressourcen.forEach((r, i) => {
    const t = m.get(r.typ) || { frei: [], je: new Map() };
    const x = eig(r);
    const z = Array.isArray(x.zulaessig) ? x.zulaessig : Array.isArray(x.baustellen) ? x.baustellen : null;
    if (!z) t.frei.push(i);
    else for (const k of new Set(z.map(txt))) { const l = t.je.get(k) || []; l.push(i); t.je.set(k, l); }
    m.set(r.typ, t);
  });
  for (const t of m.values()) for (const [k, l] of t.je) t.je.set(k, [...new Set(l)]);
  return m;
}

const abstand = (a, b) => Math.max(0, a.von <= b.von ? b.von - a.bis : a.von - b.bis);

/**
 * Toutes les solutions complètes (au plus `limit`) pour un ensemble d'engagements (chacun entièrement pourvu).
 * @param o.reserviert  [{ ressourceId, segment, typ? }] déjà pris (autres composantes, plan)
 * @param o.ruheMinuten repos minimal entre deux slots d'une même personne
 * @returns { loesungen: [{ zuteilungen }], vollstaendig, kandidaten }
 */
export function alleLoesungen(engagements, ressourcen, opt = {}) {
  const { limit = LIMIT, reserviert = [], ruheMinuten = 0, festVon = null, belegtBasis = null, belegtLokal = null } = opt;
  const slots = [];
  for (const e of engagements) for (const s of slotsVon(e, festVon ? festVon(e.engagementId) : null)) slots.push({ s, e });
  const kand = slots.map(({ s, e }) => kandidatenVon(s, e, ressourcen, opt));
  const ordnung = slots.map((_, i) => i).sort((a, b) => kand[a].length - kand[b].length || (slots[a].s.gruppe < slots[b].s.gruppe ? -1 : slots[a].s.gruppe > slots[b].s.gruppe ? 1 : a - b));
  const belegt = new Map();                 // ressourceId → [segment]
  for (const z of reserviert) { const l = belegt.get(z.ressourceId) || []; l.push(z.segment); belegt.set(z.ressourceId, l); }
  const wahl = new Array(slots.length);
  const loesungen = []; let anzahl = 0;      // `nurZahl` (varianten.js, 26.12.2026) : même parcours, même borne, les solutions sont comptées sans être bâties
  let vollstaendig = true;
  const kollidiert = (l, seg, ruhe) => !!l && l.some((x) => ueberlappt(x, seg) || (ruhe > 0 && abstand(x, seg) < ruhe));
  const frei = (r, seg, eigenerPosten = false) => {          // trois couches : base (plan tenu), pas à pas (glouton), recherche
    const ruhe = r.typ === "person" ? ruheMinuten : 0;          // le poste tenu au plan n'est pas jugé contre la base (il y est)
    return !kollidiert(belegt.get(r.id), seg, ruhe) && !(belegtBasis && !eigenerPosten && kollidiert(belegtBasis.get(r.id), seg, ruhe)) && !(belegtLokal && kollidiert(belegtLokal.get(r.id), seg, ruhe));
  };
  const { abgebrochen } = durchsuchen({
    tiefe: ordnung.length,
    kandidaten: (k) => kand[ordnung[k]],
    frei: (k, c) => {
      const si = ordnung[k];
      const prev = k > 0 && slots[ordnung[k - 1]].s.gruppe === slots[si].s.gruppe ? wahl[ordnung[k - 1]].i : -1;
      if (c.i <= prev) return false;                          // symétrie : slots identiques en ordre croissant d'index
      return frei(c.r, slots[si].s.segment, !!slots[si].s.fest && slots[si].s.fest === c.r.id);
    },
    setzen: (k, c) => { const si = ordnung[k]; wahl[si] = c; const l = belegt.get(c.r.id) || []; l.push(slots[si].s.segment); belegt.set(c.r.id, l); },
    loesen: (k, c) => { belegt.get(c.r.id).pop(); },
    blatt: () => {
      if (opt.fahrerRegel === true && !fahrerDa(slots, wahl)) return;   // C2-BANC-CROISE : règle du conducteur de R-C (clé AUS)
      anzahl += 1; if (opt.nurZahl === true) return;
      loesungen.push({ zuteilungen: slots.map(({ s }, i) => ({ ressourceId: wahl[i].r.id, engagementId: s.engagementId, segment: s.segment, rolle: s.art === "person" ? s.funktion : s.art, slot: s, unsicher: wahl[i].p.unsicher })) });
    },
    stopp: () => anzahl >= limit,
  });
  if (abgebrochen) vollstaendig = false;
  return { loesungen, ...(opt.nurZahl === true ? { anzahl } : {}), vollstaendig, kandidaten: slots.map(({ s }, i) => ({ slot: s, ids: kand[i].map((x) => x.r.id) })) };
}

/** C2-BANC-CROISE (concept 8.1, clé concept:v2_banc_croise_1219 AUS, seulement si `opt.fahrerRegel`) : la règle du conducteur
 *  de R-C (ressources/fahrzeug.js `fahrerStand`) — un engagement avec véhicule a dans son équipe au moins un permis
 *  « gueltig » ou « unbekannt » (inconnu = à confirmer, absent = inconnu) ; sinon « Kein zulässiger Fahrer ». */
export function fahrerDa(slots, wahl) {
  const je = new Map();
  slots.forEach(({ s }, i) => { const l = je.get(s.engagementId) || { fz: false, fs: [] }; if (s.art === "fahrzeug") l.fz = true; else if (s.art === "person") l.fs.push(txt(eig(wahl[i].r).fuehrerschein) || "unbekannt"); je.set(s.engagementId, l); });
  for (const l of je.values()) if (l.fz && !l.fs.some((f) => f === "gueltig" || f === "unbekannt")) return false;
  return true;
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
    if (alleLoesungen([...mit, e], [...ressourcen, phantom], { ...opt, hebel, cache: null, index: null, limit: 1 }).loesungen.length) out.push(s);
  }
  return out;
}

/**
 * Découpe (16.4) : composantes d'engagements qui peuvent se disputer une ressource — candidat commun ET segments qui se
 * chevauchent ou se suivent à moins de `ruheMinuten` (personne). Deux composantes sont indépendantes : leurs meilleures
 * solutions s'additionnent sans perte (les critères 8.2 sont des sommes).
 */
export function komponenten(engagements, ressourcen, opt = {}) {
  const ruhe = opt.ruheMinuten || 0;
  const n = engagements.length;
  const eltern = engagements.map((_, i) => i);
  const wurzel = (i) => { while (eltern[i] !== i) { eltern[i] = eltern[eltern[i]]; i = eltern[i]; } return i; };
  const vereinen = (a, b) => { const x = wurzel(a), y = wurzel(b); if (x !== y) eltern[Math.max(x, y)] = Math.min(x, y); };
  const jeRessource = new Map();          // rid → [[engIdx, segment]]
  engagements.forEach((e, ei) => {
    for (const s of slotsVon(e, opt.festVon ? opt.festVon(e.engagementId) : null)) {
      for (const c of kandidatenVon(s, e, ressourcen, opt)) {
        const l = jeRessource.get(c.r.id) || []; l.push([ei, s.segment, c.r.typ]); jeRessource.set(c.r.id, l);
      }
    }
  });
  for (const l of jeRessource.values()) {
    l.sort((a, b) => a[1].von - b[1].von);
    for (let i = 0; i < l.length; i += 1) {
      for (let j = i + 1; j < l.length; j += 1) {
        const r = l[i][2] === "person" ? ruhe : 0;
        if (l[j][1].von >= l[i][1].bis + r) break;           // trié par début : plus loin, plus aucun conflit avec i
        if (l[i][0] !== l[j][0]) vereinen(l[i][0], l[j][0]);
      }
    }
  }
  const gruppen = new Map();
  for (let i = 0; i < n; i += 1) { const w = wurzel(i); const g = gruppen.get(w) || []; g.push(engagements[i]); gruppen.set(w, g); }
  return [...gruppen.values()];
}
