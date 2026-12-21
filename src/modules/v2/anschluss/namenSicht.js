// ============================================================
//  V2 · ANSCHLUSS · namenSicht.js — HOTFIX N1 (AUDIT-NOMS, 19.12.2026, fenêtre V2-MZ, ordre COORD 05:27Z).
//  Défaut : en données réelles, une personne est nommée par `anzeige = kuerzel || id` (personal/lesen/personenLesen.js) ; un
//  Mitarbeiter n'a pas de Kürzel (c'est un champ des Funktionen) → les raisons, conflits et Doppelbelegungen montraient son
//  UUID au bureau (Wochenplan, Dossier, Krise), avec la clé technique d'un Einsatz (« KW51-2026|0|0 »).
//  Ici, la RÈGLE DES NOMS du Planspiel (planspiel1215/lesen/innen/_innen.js `namenRegel`, recopiée : elle vit avec le catalogue,
//  ≈ 2 Mo ; banc namen-verdikt-1219 : mêmes réponses, mêmes profils du bureau) appliquée à chaque texte que `sicht.js
//  textFuer` laisse passer :
//    · profil du bureau → le vrai nom (Stammdaten, sinon le nom du Wochenplan) ;
//    · Mitarbeiter → « Du » pour lui-même, aucun autre nom ;
//    · sinon, ou Kennung inconnue → « eine Person ». Jamais l'id.
//  Une clé d'Einsatz « <KW>|<Kasten>|<Tag> » devient « <Baustelle>, <Wt dd.mm.> » (inconnue : « ein Einsatz »).
//  Clé fix:v2_namen_verdikt_1219 (AUS = les textes d'hier, à l'octet : rien n'est lu). PUR : la table vient de l'état que
//  l'app a déjà chargé (anschluss/appStand.js), aucun réseau, aucune paie. Aucun lookbehind (iOS 15).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { schichtenAusWochen } from "../personal/lesen/wocheLesen.js";
import { personSchluessel } from "../personal/lesen/planLesen.js";
import { appStand, appStandVersion } from "./appStand.js";
import { namenPorteSetzen } from "./sicht.js"; import { dingeAus, restIdsErsetzen } from "./namenRest1219.js";   // HOTFIX UUID (19.12, COORD 08:03Z) : aucun id visible, état lu ou non

export const V2_NAMEN_SCHALTER = "fix:v2_namen_verdikt_1219";
export const v2NamenAn = (an = schalterAn) => { try { return an(V2_NAMEN_SCHALTER) === true; } catch { return false; } };

/** Recopie de planspiel1215/lesen/signale.js BUERO (banc : égalité). */
export const BUERO = Object.freeze(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff",
  "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]);
export const EINE_PERSON = "eine Person";
export const EIN_EINSATZ = "ein Einsatz";

const txt = (v) => (v == null ? "" : String(v).trim());
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
const tagKurz = (iso) => { const t = txt(iso).slice(0, 10); return /^\d{4}-\d{2}-\d{2}$/.test(t) ? `${WT[new Date(`${t}T12:00:00Z`).getUTCDay()]} ${t.slice(8, 10)}.${t.slice(5, 7)}.` : ""; };

/**
 * La table des noms tirée de l'état chargé : { personen: Map(Kennung → { id, name }), einsaetze: Map(clé → texte) }.
 * Kennungen d'une personne : son id, « name:<nom> » (personSchluessel sans id) et son Kürzel.
 */
export function namenTafel(stand) { return lageSchnell2An() ? tafelZwischen(stand) : namenTafelRoh(stand); }   // fix:v2_lage_schnell2_1220 : AN = même état lu → même table ; AUS = le calcul d'hier
function namenTafelRoh(stand) {
  const personen = new Map(), einsaetze = new Map();
  if (!stand || typeof stand !== "object") return { personen, einsaetze, nichtGelesen: true };   // HOTFIX I165 (19.12) : état absent = « nicht gelesen » (jamais un id)
  const merke = (id, name, kuerzel) => {
    const i = txt(id), n = txt(name);
    if (!i && !n) return;
    const wer = { id: i || `name:${n.toLowerCase()}`, name: n };
    for (const k of [i, n ? personSchluessel(null, n) : "", txt(kuerzel)]) if (k && k !== "name:" && k.length >= 3 && /\D/.test(k) && !personen.has(k)) personen.set(k, wer);   // jamais un nombre seul (« 12 Std. »)
  };
  let sd; try { sd = stand.sd && Array.isArray(stand.sd.mitarbeiter) ? stand.sd.mitarbeiter : []; } catch { return { personen: new Map(), einsaetze: new Map(), nichtGelesen: true }; }   // HOTFIX I165 : lecture qui lève → « nicht gelesen », jamais un plantage
  try { for (const m of sd) if (m && typeof m === "object") merke(m.id, m.name, m.kuerzel); } catch { return { personen: new Map(), einsaetze: new Map(), nichtGelesen: true }; }
  let schichten;
  try { schichten = schichtenAusWochen(Array.isArray(stand.weeks) ? stand.weeks : []); } catch { schichten = []; }
  try { for (const s of schichten) {
    if (s && s.engagementId) einsaetze.set(s.engagementId, [txt(s.baustelle), tagKurz(s.datum)].filter(Boolean).join(", ") || EIN_EINSATZ);
    for (const p of (s && s.personen) || []) merke(p.maId, p.name, null);
  } } catch { return { personen: new Map(), einsaetze: new Map(), nichtGelesen: true }; }
  return tafelMarken({ personen, einsaetze, dinge: dingeAus(stand) });   // fix:v2_lage_schnell4_1221 : AN, marquée (même objet) ; HOTFIX UUID : les ids d'objets (non-personnes) de l'état → « ein Eintrag »
}

/** La règle (= namenRegel) : ce que `profil` lit pour la personne `wer` ; `selbst` = l'id du Mitarbeiter connecté. */
export function namenFuer(wer, profil, selbst = null) {
  const p = txt(profil), s = txt(selbst);
  if (BUERO.includes(p)) return txt(wer && wer.name) || EINE_PERSON;
  if (p === "mitarbeiter" && s && wer && txt(wer.id) === s) return "Du";
  return EINE_PERSON;
}

const WORT = /[\p{L}\p{N}_-]/u;
const EINSATZ = /[^\s|(),;:]+\|\d+\|\d+/gu;   // HOTFIX UUID : les ids restants sont remplacés par namenRest1219.js (lu ou non)
/** Un texte lisible par `profil` : chaque Kennung connue → le nom selon la règle ; chaque clé d'Einsatz → « Baustelle, Tag ». */
export function namenErsetzen(text, tafel, profil, selbst = null) { if (lageSchnell4An()) return namenErsetzenGemerkt(text, tafel, profil, selbst);   // fix:v2_lage_schnell4_1221 : même texte, gardé par table (AUS : le calcul d'hier ci-dessous)
  if (text == null || !tafel) return text;
  let out = String(text).replace(EINSATZ, (k) => tafel.einsaetze.get(k) || EIN_EINSATZ);
  if (!tafel.personen.size) return restIdsErsetzen(out, tafel.dinge, EINE_PERSON);   // HOTFIX UUID : état lu mais vide aussi → aucun id visible
  const kennungen = [...tafel.personen.keys()].sort((a, b) => b.length - a.length);
  for (const k of kennungen) {
    if (!out.includes(k)) continue;
    let neu = "", i = 0;
    for (;;) {
      const j = out.indexOf(k, i);
      if (j < 0) { neu += out.slice(i); break; }
      const vor = j > 0 ? out[j - 1] : "", nach = out[j + k.length] || "";
      const frei = !(vor && WORT.test(vor)) && !(nach && WORT.test(nach));
      neu += out.slice(i, j) + (frei ? namenFuer(tafel.personen.get(k), profil, selbst) : k);
      i = j + k.length;
    }
    out = neu;
  }
  return restIdsErsetzen(out, tafel.dinge, EINE_PERSON);   // HOTFIX UUID : un id que la table ne résout pas → « eine Person » / « ein Eintrag »
}

/** Le lecteur `L` de sicht.js complété de la règle des noms (clé AN seulement ; AUS : `L` lui-même). `stand` : l'état chargé. */
export function leserMitNamen(L, stand, akteur = null, an = v2NamenAn) {
  if (!L || !an()) return L;
  const a = akteur && typeof akteur === "object" ? akteur : {};
  let tafel; try { tafel = namenTafel(stand); } catch { tafel = { personen: new Map(), einsaetze: new Map(), nichtGelesen: true }; } const selbst = txt(a.maId || a.mitarbeiterId) || null;   // HOTFIX I165
  return Object.freeze({ ...L, namenText: (s) => namenErsetzen(s, tafel, L.profil, selbst) });
}

// la porte de sicht.js (feuille) : posée au chargement de ce module (anschluss/echt.js l'importe — tous les écrans réels)
namenPorteSetzen({ version: () => (v2NamenAn() ? appStandVersion() : -1), mit: (L, akteur) => { let s; try { s = appStand(); } catch { s = null; } return leserMitNamen(L, s, akteur); } });   // HOTFIX I165 : appStand qui lève → « nicht gelesen », jamais un plantage

// fix:v2_lage_schnell2_1220 (AUS) — n°130 : namenTafel était recalculée ~113 fois pendant le chargement de la Lage (et avec elle
// schichtenAusWochen ~115 fois) pour le même état. AN : une table par état LU. La clé est l'identité de chaque partie que
// namenTafel et dingeAus lisent (stand.sd, stand.sd.mitarbeiter, stand.weeks et les parts DING_TEILE) : si l'une change,
// la table est recalculée par le code d'hier. Une lecture qui lève → pas de cache (le code d'hier dit « nicht gelesen »).
import { lageSchnell2An } from "../../smart/lageStabil.js";
const TAFEL_TEILE = ["fuhrpark", "material", "unterkuenfte", "katalog", "schulungen", "maDokumente", "dokumentTypen", "antraege"];   // = namenRest1219.js DING_TEILE
let tafelLetzte = null;
function tafelSchluessel(stand) {
  const sd = stand.sd;
  return [sd, sd && typeof sd === "object" ? sd.mitarbeiter : undefined, stand.weeks, ...TAFEL_TEILE.map((t) => stand[t])];
}
function tafelZwischen(stand) {
  if (!stand || typeof stand !== "object") return namenTafelRoh(stand);
  let schl;
  try { schl = tafelSchluessel(stand); } catch { return namenTafelRoh(stand); }
  if (tafelLetzte && tafelLetzte.schl.length === schl.length && tafelLetzte.schl.every((v, i) => v === schl[i])) return tafelLetzte.tafel;
  const tafel = namenTafelRoh(stand);
  if (!tafel.nichtGelesen) tafelLetzte = { schl, tafel };
  return tafel;
}

// fix:v2_lage_schnell4_1221 (AUS) — n°130, 4e lot : namenErsetzen est appelé pour CHAQUE texte de CHAQUE verdict, par chaque
// écran qui passe le filtre des droits (sicht.js textFuer), avec la même table : profil Chromium de la Lage, semaine dense
// inventée — 435 000 appels pour 933 textes distincts (≈ 45 s). Chaque appel trie toutes les Kennungen et les cherche
// toutes. AN : le résultat est gardé par table, par (profil, selbst) et par texte. Seulement pour une table construite ICI
// (namenTafelRoh, marquée à sa naissance) : personne ne la modifie ensuite (les Map ne sont remplies que dans
// namenTafelRoh) ; une autre table (banc, appelant) passe par le calcul d'hier. Le calcul fait une fois est celui d'hier
// (copie exacte, namenErsetzenHier) : même texte. Au-delà de 50 000 textes par table, plus rien n'est gardé.
import { lageSchnell4An } from "./lageSchnell4.js";
const EIGENE = new WeakSet();
const GEMERKT = new WeakMap();
const MERK_MAX = 50000;
function tafelMarken(t) { if (lageSchnell4An() && t && typeof t === "object") EIGENE.add(t); return t; }
function namenErsetzenGemerkt(text, tafel, profil, selbst = null) {
  if (typeof text !== "string" || !tafel || !EIGENE.has(tafel)) return namenErsetzenHier(text, tafel, profil, selbst);
  let m = GEMERKT.get(tafel); if (!m) GEMERKT.set(tafel, (m = { n: 0, karte: new Map() }));
  const k = `${typeof profil}:${String(profil)}\u0000${typeof selbst}:${String(selbst)}\u0000${text}`;
  if (m.karte.has(k)) return m.karte.get(k);
  const r = namenErsetzenHier(text, tafel, profil, selbst);
  if (m.n < MERK_MAX) { m.karte.set(k, r); m.n++; }
  return r;
}
/** Copie exacte du corps d'hier de namenErsetzen (le calcul fait une fois). */
function namenErsetzenHier(text, tafel, profil, selbst = null) {
  if (text == null || !tafel) return text;
  let out = String(text).replace(EINSATZ, (k) => tafel.einsaetze.get(k) || EIN_EINSATZ);
  if (!tafel.personen.size) return restIdsErsetzen(out, tafel.dinge, EINE_PERSON);   // HOTFIX UUID : état lu mais vide aussi → aucun id visible
  const kennungen = [...tafel.personen.keys()].sort((a, b) => b.length - a.length);
  for (const k of kennungen) {
    if (!out.includes(k)) continue;
    let neu = "", i = 0;
    for (;;) {
      const j = out.indexOf(k, i);
      if (j < 0) { neu += out.slice(i); break; }
      const vor = j > 0 ? out[j - 1] : "", nach = out[j + k.length] || "";
      const frei = !(vor && WORT.test(vor)) && !(nach && WORT.test(nach));
      neu += out.slice(i, j) + (frei ? namenFuer(tafel.personen.get(k), profil, selbst) : k);
      i = j + k.length;
    }
    out = neu;
  }
  return restIdsErsetzen(out, tafel.dinge, EINE_PERSON);   // HOTFIX UUID : un id que la table ne résout pas → « eine Person » / « ein Eintrag »
}
