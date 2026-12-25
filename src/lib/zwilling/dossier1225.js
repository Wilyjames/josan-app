// ============================================================
//  UN DOSSIER, DU PROBLÈME À LA PREUVE · LE CONTRAT (ZWILLING-SMART-1, 25.12.2026 ; ordre du Chef de 01:48 et 01:56). PUR : ni horloge, ni mémoire, ni écran.
//  Le même dossier s'ouvre dans Smart, dans la ville et chez Wily ; ce que la personne a choisi la suit à l'aller ET au retour. La mémoire partagée : dossierSpeicher1225.js.
//
//  DOSSIER = {
//    v            1
//    id           « dossier:<art>:<empreinte des choses> » : les mêmes choses donnent le même dossier, dans tous les écrans ; jamais un nom
//    art          une clé de loesen/vertrag.js#URSACHEN (« person », « beleg », « ln », « bett », « fahrzeug », « lohn », …) : les boutons viennent donc du registre commun, sans traduction (dossierLoesen)
//    titel, ort   ce que l'écran montre
//    dinge        [{ …DING de loesen/vertrag.js (id du MOTEUR, name, leute, namen, grund…), tag: ISO|absent, von: 'HH:MM', bis: 'HH:MM', funktion, gewaehlt: true|false }]
//    schritteAus  [id] : les étapes que la personne a écartées
//    variante     'A' | 'B' | 'C' | null
//    loesungen    [{ id, knopf, wirkung, beste }] : déjà calculées (V1) ; au plus UNE `beste`, toujours en premier ; id = celui du registre ou de la variante
//    frist        { am: ISO, warum } | null : jusqu'à quand la solution reste possible (V5). Sans donnée réelle : null, et l'écran se tait
//    liegtBei     { dienst, seit: ISO } | null : le service qui l'a en main (V7)
//    beweis       [{ ding, stand: BEWEIS_STAND, am: ISO, quelle }] : ce qui a été RELU après l'appui (V10) ; seul « geprueft » ferme
//    planFassung  la version de la source au moment de la lecture (texte libre) ; gelesenAm : ISO
//    modus        'jetzt' | 'simulation' | 'vorschau' | 'verlauf'
//    zurueck      { view, reiter, filter, scroll } | null : l'endroit d'où l'on vient
//  }
//  Chaque fonction rend un NOUVEAU dossier et n'abîme jamais celui qu'elle reçoit. Un champ inconnu est jeté.
//  Nom : la limite s'appelle `frist` et non `bis`, car `bis` est déjà l'heure de fin d'une chose.
// ============================================================
import { URSACHEN, dingRein } from "./loesen/vertrag.js";

export const DOSSIER_VERSION = 1, DOSSIER_MAX_DINGE = 500;
export const MODI = Object.freeze(["jetzt", "simulation", "vorschau", "verlauf"]), VARIANTEN = Object.freeze(["A", "B", "C"]);
/** eingetragen : écrit chez nous ; gesendet : parti vers quelqu'un ; zugesagt : la personne a dit oui ; geprueft : relu dans la source, c'est réglé ; nicht_gelesen : la relecture a raté, donc on ne sait pas. */
export const BEWEIS_STAND = Object.freeze(["eingetragen", "gesendet", "zugesagt", "geprueft", "nicht_gelesen"]);

const txt = (v, n = 200) => (typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+/gu, " ").trim().slice(0, n) : ""), L = (l) => (Array.isArray(l) ? l : []);
const zeit = (v) => { const t = txt(v, 5); return /^([01]\d|2[0-4]):[0-5]\d$/u.test(t) ? t : ""; }, moment = (v) => { const t = v instanceof Date ? (Number.isNaN(v.getTime()) ? "" : v.toISOString()) : txt(v, 40); return t && /^\d{4}-\d\d-\d\d/u.test(t) && !Number.isNaN(Date.parse(t)) ? t : ""; };
const einmal = (l) => [...new Set(l)];
/** Empreinte courte et stable (FNV-1a, 32 bit deux fois) : pas un secret, seulement un numéro sans nom. */
export function empreinte(s) { let a = 0x811c9dc5, b = 0x1000193; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193) >>> 0; b = Math.imul(b ^ (c + i), 0x85ebca6b) >>> 0; } return a.toString(36) + b.toString(36); }
export const dossierId = (art, dinge) => `dossier:${art}:${empreinte(einmal(L(dinge).map((d) => txt(d && typeof d === "object" ? d.id : d, 300))).sort().join("\n"))}`;

function dingVoll(d) { const r = dingRein(d); if (!r) return null; const von = zeit(d.von), bis = zeit(d.bis), funktion = txt(d.funktion, 80); return { ...r, ...(von ? { von } : {}), ...(bis ? { bis } : {}), ...(funktion ? { funktion } : {}), gewaehlt: d.gewaehlt !== false }; }
function loesungenRein(l) { let beste = false; return L(l).slice(0, 6).map((x) => { const id = txt(x && x.id, 80); if (!id) return null; const b = !beste && x.beste === true; beste ||= b; return { id, knopf: txt(x.knopf, 120), wirkung: txt(x.wirkung, 400), beste: b }; }).filter(Boolean).sort((a, b) => Number(b.beste) - Number(a.beste)); }
const fristRein = (f) => { const am = moment(f && f.am), warum = txt(f && f.warum, 200); return am && warum ? { am, warum } : null; };
const beiRein = (b) => { const dienst = txt(b && b.dienst, 40), seit = moment(b && b.seit); return dienst && seit ? { dienst, seit } : null; };
const beweisRein = (l) => L(l).slice(-DOSSIER_MAX_DINGE * 2).map((b) => { const ding = txt(b && b.ding, 300), am = moment(b && b.am); return ding && am && BEWEIS_STAND.includes(b.stand) ? { ding, stand: b.stand, am, quelle: txt(b.quelle, 80) } : null; }).filter(Boolean);
/** Le filtre d'un écran : des mots, des nombres, des oui/non, des listes de mots ; rien d'autre ne passe. */
function filterRein(f) { if (!f || typeof f !== "object" || Array.isArray(f)) return {}; const o = {}; for (const [k, v] of Object.entries(f).slice(0, 20)) { const s = txt(k, 40); if (!s || s === "__proto__") continue; if (typeof v === "boolean" || (typeof v === "number" && Number.isFinite(v))) o[s] = v; else if (typeof v === "string") o[s] = txt(v); else if (Array.isArray(v)) o[s] = v.slice(0, 50).map((x) => txt(x)).filter(Boolean); } return o; }
const zurueckRein = (z) => { const view = txt(z && z.view, 60); return view ? { view, reiter: txt(z.reiter, 60), filter: filterRein(z.filter), scroll: Number.isFinite(z.scroll) && z.scroll > 0 ? Math.round(z.scroll) : 0 } : null; };

/** Ce qui arrive de dehors (mémoire, message de la ville) → un dossier entier, ou null : art inconnu, ou aucune chose. */
export function dossierRein(d) {
  if (!d || typeof d !== "object" || !Object.hasOwn(URSACHEN, txt(d.art, 40)) || (d.v !== undefined && d.v !== DOSSIER_VERSION)) return null;
  const da = new Map(); for (const x of L(d.dinge)) { if (da.size >= DOSSIER_MAX_DINGE) break; const r = dingVoll(typeof x === "string" ? { id: x } : x || {}); if (r && !da.has(r.id)) da.set(r.id, r); } const dinge = [...da.values()]; if (!dinge.length) return null;
  const art = txt(d.art, 40);
  return { v: DOSSIER_VERSION, id: dossierId(art, dinge), art, titel: txt(d.titel), ort: txt(d.ort), dinge, schritteAus: einmal(L(d.schritteAus).map((x) => txt(x, 120)).filter(Boolean)).slice(0, 100), variante: VARIANTEN.includes(d.variante) ? d.variante : null, loesungen: loesungenRein(d.loesungen), frist: fristRein(d.frist),
    liegtBei: beiRein(d.liegtBei), beweis: beweisRein(d.beweis), planFassung: txt(d.planFassung, 120), gelesenAm: moment(d.gelesenAm), modus: MODI.includes(d.modus) ? d.modus : "jetzt", zurueck: zurueckRein(d.zurueck) };
}

/** La source montre de nouveau une chose « geprueft » : c'est un nouveau problème, sa vieille preuve s'en va. Relue APRÈS cette lecture : la preuve reste. Ce qui est en route (gesendet, zugesagt …) reste aussi. */
function beweisNoch(beweis, gelesenAm) { const letzte = new Map(); for (const b of beweis) letzte.set(b.ding, b); const seit = gelesenAm ? Date.parse(gelesenAm) : Infinity; return beweis.filter((b) => { const l = letzte.get(b.ding); return l.stand !== "geprueft" || Date.parse(l.am) > seit; }); }

/** Ouvrir : { art, dinge, … }. `vorher` : le dossier déjà en main ; si ce sont les mêmes choses, ce que la personne a choisi (cochées, étapes, variante) reste. → DOSSIER | null */
export function dossierOeffnen(neu, vorher = null) {
  const d = dossierRein(neu), alt = d && dossierRein(vorher); if (!alt || alt.id !== d.id) return d;
  const wahl = new Map(alt.dinge.map((x) => [x.id, x.gewaehlt]));
  return { ...d, dinge: d.dinge.map((x) => ({ ...x, gewaehlt: wahl.get(x.id) !== false })), schritteAus: neu.schritteAus ? d.schritteAus : alt.schritteAus, variante: d.variante || alt.variante, beweis: d.beweis.length ? d.beweis : beweisNoch(alt.beweis, d.gelesenAm), zurueck: d.zurueck || alt.zurueck };
}

/**
 * Un choix de la personne : { ding: { [id]: true|false } , nur: [id] (seulement celles-ci), alle: true, schritt: { [id]: true (garder) | false (écarter) }, variante, modus }.
 * Une chose qui n'est pas dans le dossier n'entre pas. Tout décocher est permis : dossierLoesen rend alors null et le bouton se tait.
 */
export function dossierWahl(dossier, wahl = {}) {
  const d = dossierRein(dossier); if (!d) return null; const w = wahl || {}, nur = Array.isArray(w.nur) ? new Set(w.nur.map(String)) : null, je = w.ding && typeof w.ding === "object" ? w.ding : {}, aus = new Set(d.schritteAus);
  for (const [id, an] of Object.entries(w.schritt || {})) if (an === false) aus.add(txt(id, 120)); else aus.delete(txt(id, 120));
  return dossierRein({ ...d, dinge: d.dinge.map((x) => ({ ...x, gewaehlt: Object.hasOwn(je, x.id) ? je[x.id] === true : nur ? nur.has(x.id) : w.alle === true ? true : x.gewaehlt })), schritteAus: [...aus], variante: w.variante === undefined ? d.variante : w.variante, modus: w.modus === undefined ? d.modus : w.modus });
}
export const dossierGewaehlt = (d) => L(d && d.dinge).filter((x) => x.gewaehlt);
/** Pour les boutons du registre (components/loesen/Loesungen.jsx, empfang.js) : { ursache, dinge }, seulement les choses cochées ; rien de coché : null. En simulation, en aperçu et dans le passé : null, on n'écrit pas. */
export function dossierLoesen(d) { const l = dossierGewaehlt(d).map(dingRein); return l.length && d.modus === "jetzt" ? { ursache: d.art, dinge: l } : null; }

/**
 * Le dossier contre la source relue : jetzt = { planFassung, dinge: [{ id, tag, von, bis, funktion }] } ; `dinge` : les choses encore ouvertes dans la source, facultatif si la version est la même.
 * → 'gleich' | 'geaendert' (recalculer, ne pas écrire) | 'weg' (plus rien de ce qui était coché n'est ouvert) | null : la source n'a pas été lue, on ne sait pas ; ce n'est jamais « gleich ».
 */
export function dossierPruefen(dossier, jetzt) {
  const d = dossierRein(dossier); if (!d || !jetzt || typeof jetzt !== "object") return null; const fassung = txt(jetzt.planFassung, 120), da = Array.isArray(jetzt.dinge) ? new Map(jetzt.dinge.map((x) => dingVoll(typeof x === "string" ? { id: x } : x || {})).filter(Boolean).map((x) => [x.id, x])) : null;
  if (!da) return !fassung || !d.planFassung ? null : fassung === d.planFassung ? "gleich" : "geaendert";
  const w = dossierGewaehlt(d), basis = w.length ? w : d.dinge, noch = basis.filter((x) => da.has(x.id)); if (!noch.length) return "weg";
  if (noch.length < basis.length || noch.some((x) => ["tag", "von", "bis", "funktion"].some((k) => da.get(x.id)[k] !== undefined && da.get(x.id)[k] !== x[k]))) return "geaendert";
  return fassung && d.planFassung && fassung !== d.planFassung ? "geaendert" : "gleich";
}

/** Revenir : l'endroit d'où l'on vient, avec ce qui y était choisi. → { view, reiter, filter, scroll, auswahl: [ding.id], schritteAus, variante } | null */
export function dossierZurueck(dossier) { const d = dossierRein(dossier); return d && d.zurueck ? { ...d.zurueck, auswahl: dossierGewaehlt(d).map((x) => x.id), schritteAus: d.schritteAus, variante: d.variante } : null; }

/** Ajouter ce qui a été relu. Une lecture ratée s'écrit « nicht_gelesen », jamais un succès. */
export function dossierBeweis(dossier, eintraege) { const d = dossierRein(dossier); return d ? { ...d, beweis: beweisRein([...d.beweis, ...L(eintraege)]) } : null; }
/** Où en est-on ? La DERNIÈRE ligne de chaque chose cochée compte. 'geprueft' seulement si TOUTES sont relues et réglées ; 'unbekannt' dès qu'une relecture a raté ; 'unterwegs' : quelque chose est parti ; 'offen' : rien. */
export function dossierStand(dossier) {
  const d = dossierRein(dossier), w = d ? dossierGewaehlt(d) : []; if (!w.length) return "offen"; const letzte = new Map(); for (const b of d.beweis) letzte.set(b.ding, b.stand); const l = w.map((x) => letzte.get(x.id));
  return l.every((s) => s === "geprueft") ? "geprueft" : l.includes("nicht_gelesen") ? "unbekannt" : l.some(Boolean) ? "unterwegs" : "offen";
}
