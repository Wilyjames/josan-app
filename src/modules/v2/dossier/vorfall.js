// ============================================================
//  V2 · DOSSIER (T-A, 16.12.2026) · vorfall.js — UN SEUL DOSSIER POUR UN INCIDENT ET SES CONSÉQUENCES (concept 12.2, 12.3 ; R22).
//  · Un événement { id, quelle, vorfallId?, objekte: [knoten], ursache, erwartet?, text?, segment?, postenId?, team? }.
//  · Les événements d'un même `vorfallId` forment UN dossier, sans effacer leurs états propres (fait, chaîne, rappel…).
//  · Sans vorfallId : si l'ursache ET au moins un identifiant d'objet concordent → association proposée « ids_gleich »
//    (le moteur rattache, la trace le dit). Un texte semblable SEUL ne rattache jamais : « zu_bestaetigen ».
//  · Deux incidents distincts sur la même Schicht gardent deux causes ; les heures se calculent sur leur union
//    (segmente.exposition).
//  · Un seul geste par résultat attendu (dossier × erwartet) : les rappels doublons sont rendus à part (`doppelt`).
//  PUR : importe le kern et ./segmente.js.
// ============================================================
import { fnv64 } from "../kern/verdikt.js";
import { exposition } from "./segmente.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const woerter = (s) => new Set(txt(s).toLowerCase().split(/[^a-z0-9äöüß]+/).filter((w) => w.length > 3));

/** Similarité de texte (Jaccard des mots) — sert seulement à PROPOSER, jamais à rattacher. */
export function textAehnlich(a, b, schwelle = 0.5) {
  const x = woerter(a), y = woerter(b);
  if (!x.size || !y.size) return false;
  let n = 0;
  for (const w of x) if (y.has(w)) n += 1;
  return n / (x.size + y.size - n) >= schwelle;
}

export const vorfallDossierId = (schluessel) => `vf-${fnv64(txt(schluessel))}`;

/**
 * Regroupe les événements en dossiers d'incident.
 * @returns { dossiers: [{ id, vorfallId, ereignisse: [id], quellen: [..], ursachen: [..], objekte: [..],
 *            zuordnung: [{ ereignis, art: "vorfall_id"|"ids_gleich"|"erstes" }], gesten: [{ erwartet, ereignis }], doppelt: [...] }],
 *            zuBestaetigen: [{ ereignis, kandidat, grund }] }
 */
export function vorfaelleBuendeln(ereignisse = []) {
  const E = [];
  const gesehen = new Set();
  for (const e of Array.isArray(ereignisse) ? ereignisse : []) {
    if (!e || !txt(e.id) || gesehen.has(txt(e.id))) continue;          // la même remontée deux fois : une seule
    gesehen.add(txt(e.id)); E.push(e);
  }
  E.sort((a, b) => (txt(a.id) < txt(b.id) ? -1 : 1));
  const dossiers = [], zuBestaetigen = [];
  const neu = (schluessel, vorfallId) => {
    const d = { id: vorfallDossierId(schluessel), vorfallId: vorfallId || null, ereignisse: [], quellen: [], ursachen: [], objekte: [], zuordnung: [], gesten: [], doppelt: [], _text: [] };
    dossiers.push(d); return d;
  };
  const aufnehmen = (d, e, art) => {
    d.ereignisse.push(txt(e.id)); d.zuordnung.push({ ereignis: txt(e.id), art });
    if (!d.quellen.includes(txt(e.quelle))) d.quellen.push(txt(e.quelle));
    if (txt(e.ursache) && !d.ursachen.includes(txt(e.ursache))) d.ursachen.push(txt(e.ursache));
    for (const o of e.objekte || []) if (!d.objekte.includes(txt(o))) d.objekte.push(txt(o));
    d._text.push(txt(e.text));
    const erw = txt(e.erwartet);
    if (erw) {
      if (d.gesten.some((g) => g.erwartet === erw)) d.doppelt.push({ erwartet: erw, ereignis: txt(e.id) });
      else d.gesten.push({ erwartet: erw, ereignis: txt(e.id) });
    }
  };
  // ① Les identifiants d'incident font foi.
  const jeVorfall = new Map();
  for (const e of E.filter((x) => txt(x.vorfallId))) {
    const k = txt(e.vorfallId);
    if (!jeVorfall.has(k)) jeVorfall.set(k, neu(`vorfall:${k}`, k));
    aufnehmen(jeVorfall.get(k), e, "vorfall_id");
  }
  // ② Sans identifiant d'incident : même cause ET même objet → association ; sinon un dossier propre.
  for (const e of E.filter((x) => !txt(x.vorfallId))) {
    const objekte = (e.objekte || []).map(txt).filter(Boolean);
    const passt = dossiers.find((d) => txt(e.ursache) && d.ursachen.includes(txt(e.ursache)) && objekte.some((o) => d.objekte.includes(o)));
    if (passt) { aufnehmen(passt, e, "ids_gleich"); continue; }
    const d = neu(`ereignis:${txt(e.id)}`, null);
    aufnehmen(d, e, "erstes");
    const aehnlich = dossiers.find((x) => x !== d && x._text.some((t) => textAehnlich(t, e.text)));
    if (aehnlich) zuBestaetigen.push({ ereignis: txt(e.id), kandidat: aehnlich.id, grund: "Nur der Text ähnelt sich. Bitte bestätige, ob es derselbe Vorfall ist." });
  }
  for (const d of dossiers) { delete d._text; d.quellen.sort(); d.ursachen.sort(); d.objekte.sort(); }
  return { dossiers, zuBestaetigen };
}

/**
 * Les heures touchées par plusieurs incidents : chaque incident garde ses causes, l'exposition se fait sur leur union.
 * Les signaux portent `vorfall` (= l'id du dossier d'incident).
 */
export function vorfallStunden(posten, signale) {
  const e = exposition(posten, signale);
  const jeVorfall = {};
  for (const s of Array.isArray(signale) ? signale : []) {
    const k = txt(s.vorfall) || "ohne";
    (jeVorfall[k] = jeVorfall[k] || []).push(s);
  }
  return {
    gemeinsamMinuten: e.direktMinuten,
    jeVorfall: Object.fromEntries(Object.entries(jeVorfall).map(([k, l]) => [k, exposition(posten, l).direktMinuten])),
    ursachen: e.ursachen,
  };
}
