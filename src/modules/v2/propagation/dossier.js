// ============================================================
//  V2 · R-C vague 2 — §12.2 UN SEUL DOSSIER POUR UN INCIDENT ET SES CONSÉQUENCES. Clé concept:v2_propagation_1216 (AUS).
//  PUR, aucune écriture.
//
//  · Un même fait arrivé par deux canaux (chat, formulaire, V2) a le même identifiant (règle du serveur :
//    `ereignis:<art>:<objektArt>:<objektRef>`) : il compte UNE fois, ses canaux sont gardés.
//  · Un rapprochement fondé seulement sur un texte semblable n'est jamais fait : il reste PROPOSÉ (« zu bestätigen »).
//  · Un incident = un objet source. Ses conséquences sont propagées dans le graphe des dépendances (Zuteilungen :
//    ressource ↔ engagement) ; les objets déjà visités sont marqués (pas de boucle) et chaque chemin utile est gardé.
//  · Deux incidents distincts qui touchent la même vacation gardent deux causes ; les heures concernées sont
//    calculées sur l'UNION des segments (kern.minutenEinmal), jamais sur la somme.
// ============================================================
import { minutenEinmal, vereinigung, stundenText } from "../kern/zeit.js";
import { ereignisNormalisieren, ereignisDef } from "./ereignisse.js";
import { schalterAn } from "../../../lib/schalterKarte.js";
import { auditTerrainAn, dossierZusatz } from "./audit1218.js";   // AUDIT 18.12 : clé concept:v2_audit_terrain_1218, AUS = rien ajouté

const txt = (v) => (v == null ? "" : String(v)).trim();
const norm = (s) => txt(s).toLowerCase().replace(/[^a-z0-9äöüß ]/g, " ").replace(/\s+/g, " ").trim();

/** Les doublons d'un même fait (même id) fusionnés : canaux et versions gardés. */
export function ereignisseEinmal(roh = []) {
  const m = new Map();
  for (const e of (Array.isArray(roh) ? roh : []).map((x) => (x && x.def ? x : ereignisNormalisieren(x))).filter(Boolean)) {
    const x = m.get(e.id);
    if (!x) { m.set(e.id, { ...e, kanaele: [e.kanal], meldungen: 1 }); continue; }
    x.meldungen += 1;
    if (!x.kanaele.includes(e.kanal)) x.kanaele.push(e.kanal);
    x.engagementIds = [...new Set([...x.engagementIds, ...e.engagementIds])];
    x.segmente = vereinigung([...x.segmente, ...e.segmente]);
    if (e.version > x.version) { x.version = e.version; x.aenderung = e.aenderung; x.frist = e.frist ?? x.frist; }
  }
  return [...m.values()];
}

/** Rapprochements PROPOSÉS par le seul texte (jamais appliqués) : paires d'événements de même type, objets différents,
 *  textes identiques une fois normalisés. */
export function textVorschlaege(ereignisse = []) {
  const out = [];
  for (let i = 0; i < ereignisse.length; i += 1)
    for (let j = i + 1; j < ereignisse.length; j += 1) {
      const a = ereignisse[i], b = ereignisse[j];
      if (a.def === b.def && a.objektRef !== b.objektRef && norm(a.text) && norm(a.text) === norm(b.text))
        out.push({ a: a.id, b: b.id, stand: "zu_bestaetigen", grund: "Nur ähnlicher Text — Zuordnung bitte bestätigen" });
    }
  return out;
}

/** Clé concept:v2_zuordnung_bestaetigen_1220 (§12.2, 16.5) — livrée AUS. AUS : aucun champ ajouté aux dossiers, à l'octet. */
export const V2_ZUORDNUNG_BESTAETIGEN = "concept:v2_zuordnung_bestaetigen_1220";
export const zuordnungBestaetigenAn = () => { try { return schalterAn(V2_ZUORDNUNG_BESTAETIGEN) === true; } catch { return false; } };

/** Les propositions « zu_bestaetigen » qui touchent CE dossier (un de ses événements est a ou b). Aucune autre donnée. */
export function vorschlaegeFuerDossier(dossier, vorschlaege = []) {
  const ids = new Set(((dossier && dossier.ursachen) || []).map((u) => u.ereignis));
  return (Array.isArray(vorschlaege) ? vorschlaege : []).filter((v) => v && v.stand === "zu_bestaetigen" && (ids.has(v.a) || ids.has(v.b)))
    .map((v) => ({ a: v.a, b: v.b, stand: v.stand, grund: v.grund }));
}

/**
 * La propagation : de l'objet source vers les engagements (par les Zuteilungen), puis vers les autres ressources de
 * ces engagements (dépendance secondaire), jusqu'à `tiefe`. → { objekte: Set, pfade: [[noeud…]] }
 * Noeuds : `ressource:<id>`, `engagement:<id>`.
 */
export function ausbreiten(start, zuteilungen = [], { tiefe = 2 } = {}) {
  const kanten = new Map();
  const add = (a, b) => { if (!kanten.has(a)) kanten.set(a, new Set()); kanten.get(a).add(b); };
  for (const z of Array.isArray(zuteilungen) ? zuteilungen : []) {
    if (!z || !z.ressourceId || !z.engagementId) continue;
    add(`ressource:${z.ressourceId}`, `engagement:${z.engagementId}`);
    add(`engagement:${z.engagementId}`, `ressource:${z.ressourceId}`);
  }
  const besucht = new Set(start), pfade = [];
  let welle = start.map((s) => [s]);
  for (let t = 0; t < tiefe && welle.length; t += 1) {
    const neu = [];
    for (const pfad of welle) for (const n of kanten.get(pfad[pfad.length - 1]) || []) {
      if (besucht.has(n)) continue;
      besucht.add(n);
      const p = [...pfad, n];
      pfade.push(p); neu.push(p);
    }
    welle = neu;
  }
  return { objekte: besucht, pfade };
}

/**
 * Les dossiers.
 * @param {object} a
 * @param {Array} a.ereignisse  événements bruts ou normalisés
 * @param {Array} a.zuteilungen Zuteilungen (toutes sources) : le graphe des dépendances
 * @param {object} a.segmenteJeEngagement { [engagementId]: Segment[] } — les vacations à exposer
 * @param {object} a.ressourceVon { [objektRef]: ressourceId } — quand l'objet de l'événement est une ressource connue
 * → { dossiers: [{ id, quelle, ursachen[], engagements[], pfade[], minuten, stunden, reagieren[], frist, offen }],
 *     jeEngagement: { [engagementId]: { ursachen[], minuten } }, vorschlaege[] }
 */
export function dossiersBilden({ ereignisse = [], zuteilungen = [], segmenteJeEngagement = {}, ressourceVon = {}, tiefe = 2, versionVon = null, getan = null } = {}) {
  const zusatz = auditTerrainAn();   // AUDIT 18.12 (A1, A2) : AUS → aucun champ ajouté
  const liste = ereignisseEinmal(ereignisse);
  const jeObjekt = new Map();   // un incident = un objet source (art d'objet + référence)
  for (const e of liste) {
    const k = `${e.objektArt}:${e.objektRef}`;
    if (!jeObjekt.has(k)) jeObjekt.set(k, []);
    jeObjekt.get(k).push(e);
  }
  const dossiers = [];
  const jeEngagement = new Map();
  for (const [k, evs] of jeObjekt) {
    const start = [];
    for (const e of evs) {
      if (ressourceVon[e.objektRef]) start.push(`ressource:${ressourceVon[e.objektRef]}`);
      for (const id of e.engagementIds) start.push(`engagement:${id}`);
    }
    const { objekte, pfade } = ausbreiten([...new Set(start)], zuteilungen, { tiefe });
    const engagements = [...objekte].filter((n) => n.startsWith("engagement:")).map((n) => n.slice(11)).sort();
    const segmente = [...evs.flatMap((e) => e.segmente), ...engagements.flatMap((id) => segmenteJeEngagement[id] || [])];
    const minuten = minutenEinmal(segmente);
    const ursachen = evs.map((e) => ({ ereignis: e.id, typ: e.def, kanaele: e.kanaele, meldungen: e.meldungen }));
    const reagieren = [...new Set(evs.flatMap((e) => (ereignisDef(e.def) || {}).reagieren || []))];
    const fristen = evs.map((e) => e.frist).filter((f) => Number.isInteger(f));
    const d = {
      id: `dossier:${k}`.toLowerCase(), quelle: k, ursachen, engagements, pfade, minuten, stunden: stundenText(minuten),
      reagieren, frist: fristen.length ? Math.min(...fristen) : null,
      gesundheit: evs.some((e) => e.gesundheit), geld: evs.some((e) => e.geld), prioritaet: evs.some((e) => e.prioritaet),
      version: Math.max(...evs.map((e) => e.version)), aenderung: [...new Set(evs.flatMap((e) => e.aenderung))],
    };
    dossiers.push(zusatz ? { ...d, ...dossierZusatz(d, evs, { defVon: ereignisDef, versionVon, getan }) } : d);
    for (const id of engagements) {
      if (!jeEngagement.has(id)) jeEngagement.set(id, { ursachen: [], segmente: [] });
      const x = jeEngagement.get(id);
      x.ursachen.push(...ursachen.map((u) => u.ereignis));
      x.segmente.push(...(segmenteJeEngagement[id] || []), ...evs.filter((e) => e.engagementIds.includes(id)).flatMap((e) => e.segmente));
    }
  }
  const vorschlaege = textVorschlaege(liste);
  const mitZuordnung = zuordnungBestaetigenAn() ? dossiers.map((d) => ({ ...d, zuBestaetigen: vorschlaegeFuerDossier(d, vorschlaege) })) : dossiers;   // clé AUS : le tableau d'hier, le même
  return {
    dossiers: mitZuordnung,
    jeEngagement: Object.fromEntries([...jeEngagement].map(([id, x]) => [id, { ursachen: [...new Set(x.ursachen)], minuten: minutenEinmal(x.segmente) }])),
    vorschlaege,
  };
}
