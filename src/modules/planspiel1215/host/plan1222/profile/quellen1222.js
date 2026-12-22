// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/quellen1222.js — du k du socle (app, profil, stand) aux sources du modèle.
//  Aucune lecture neuve ici : app._q (les lectures de la ville) et l'état commun de STUNDE. Une source
//  absente vaut null (« nicht gelesen »). La seule lecture en plus (plan de Vertretung, Stamm, noms) est dans funktionenLesen :
//  Leitung seulement, à l'ouverture de l'onglet, par les fonctions existantes.
//  Les objectifs et les actions : ceux de l'état commun, pour le profil du compte seulement ; les autres disent « nicht gelesen ».
// ============================================================
import { PROFIL_REGELKREISE } from "../../../../zwillingRegler/etape4/profilRegelkreis.js";
import { HEBEL } from "../../../../zwillingRegler/leitstand/ziele.js";
import { zielFuer } from "../../../../../lib/entscheidungen.js";
import { ansichtenVon } from "../../../../../lib/roles.js";
import { planSchichten } from "../../../../zwillingRegler/conceptReste/plan.js";
import { handFenster } from "../hand/fenster.js";
import { faelleDesProfils } from "../stunde/anschluss.js";
import { schalterAn, readFromKarte } from "../../../../../lib/schalterKarte.js";
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";
import { namenNachRecht } from "../../namenRecht.js";
import { PLANSPIEL_LEITUNG, PLANSPIEL_PROFILE } from "../../schalter.js";
import { PROFILE, liste } from "./daten.js";
import { standProfil } from "./kreise.js";
import { profileModell } from "./modell.js";
import { schirmeVon } from "./schirme.js";

const sicher = (f, sonst = null) => { try { const r = f(); return r === undefined ? sonst : r; } catch { return sonst; } };
export const istLeitung = (profil) => sicher(() => rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) === true, false);
/** Le même droit que la ville (host/appDaten.jsx) : la clé des noms, sinon la liste du bureau. */
export const darfNamen = (profil) => sicher(() => namenNachRecht(profil, { an: schalterAn }) ?? PLANSPIEL_PROFILE.includes(profil), false) === true;
/** Les fenêtres que ce profil peut ouvrir. */
export const fensterVon = (profil) => new Set(sicher(() => ansichtenVon(profil), []) || []);

/** Les objectifs et les actions d'un profil, mesurés par STUNDE (ziele.js = « Mein Regelkreis ») ; null : pas lus (autre compte). */
export function arbeitVon(stand, profil) {
  const e = standProfil(stand, profil);
  if (!e || !Array.isArray(e.aktionen)) return null;
  return { ziele: { ziele: liste(e.ziele) }, arbeit: { gelesen: true, stumm: [], faelle: null, alleWahr: e.alleWahr === true,
    aktionen: e.aktionen.map((a, i) => ({ ...a, id: a.id || `${a.regel}.${i}`, ziel: sicher(() => zielFuer(a.regel, profil)) })) } };
}

/** La file des cas du compte, celle que STUNDE a déjà lue ; null : pas lue. */
export const fileVon = (app) => sicher(() => { if (app && typeof app.faelleLesen === "function") { const l = app.faelleLesen(); return Array.isArray(l) ? l : null; } return app && app._profil ? faelleDesProfils(app._profil).faelle : null; });
const klein = (x) => String(x || "").trim().toLowerCase();
/**
 * Un cas → la case du plan lu qu'il désigne ({ id, weekTag, block, tag, pi, name, bestaetigt }) ; construit au premier besoin.
 * Par sa sid ; sinon par le jour avec la personne ou la Baustelle, et seulement si UNE Schicht correspond : jamais au hasard.
 */
export function zelleAus(weeks) {
  let l = null, m = null;
  return (fall) => {
    if (!l) { l = sicher(() => planSchichten(weeks || []), []); m = new Map(); for (const x of l) for (const k of [x.id, x.sid]) if (k) m.set(String(k), m.has(String(k)) && m.get(String(k)) !== x ? null : x); }
    if (fall.sid) return m.get(String(fall.sid)) || null;
    const tag = String(fall.tag || fall.frist || "").slice(0, 10), wer = klein(fall.person), wo = klein(fall.baustelle);
    if (!tag || (!wer && !wo)) return null;
    const t = l.filter((x) => x.iso === tag && (!wer || klein(x.name) === wer) && (!wo || klein(x.baustelle) === wo));
    return t.length === 1 ? t[0] : null;
  };
}
/** Une seule fois par lecture du plan (la même liste de semaines) : la ville se redessine souvent, le plan entier coûte des secondes. */
const ZELLEN = new WeakMap();
export function zelleJeLesung(weeks) {
  if (!Array.isArray(weeks)) return zelleAus(weeks);
  if (!ZELLEN.has(weeks)) ZELLEN.set(weeks, zelleAus(weeks));
  return ZELLEN.get(weeks);
}
/** Un nom du plan → sa fiche de la Stammdatei déjà chargée par la fenêtre ; deux homonymes ou aucune fiche : null. */
export const personAus = (name) => { const l = name ? liste(sicher(() => handFenster().stammdaten.mitarbeiter, [])).filter((x) => x.id && !x.geloescht && String(x.name || "").trim().toLowerCase() === String(name).trim().toLowerCase()) : []; return l.length === 1 ? { id: l[0].id, name: l[0].name } : null; };

/** Toutes les sources du modèle, depuis `app` (PL_APP). */
export function quellenAus(app, { stand = null, karte = null } = {}) {
  const q = (app && app._q) || {}, kat = q.katalog && Array.isArray(q.katalog.zeilen) ? q.katalog : null;
  const ziele = {}, arbeit = {};
  for (const p of PROFILE) { const a = arbeitVon(stand, p); if (a) { ziele[p] = a.ziele; arbeit[p] = a.arbeit; } }
  return { katalog: kat ? kat.zeilen : null, vertretungen: kat && liste(kat.vertretungen).length ? kat.vertretungen : (q.regler && q.regler.matrix) || null, autonomie: q.autonomie || null,
    karte: karte || q.karte || sicher(readFromKarte), regelkreise: PROFIL_REGELKREISE, hebel: HEBEL, ziele, arbeit, schirme: schirmeVon(app),
    faelle: app && app._profil ? { [app._profil]: fileVon(app) } : {}, zelle: zelleJeLesung(q.leitstand && q.leitstand.weeks), person: personAus, zielFuer: (regel, p) => regel === "ausfall" ? "plan" : sicher(() => zielFuer(regel, p)) };
}

// Une fois par lecture, par état et par jeu : la scène se redessine souvent (une fois par étiquette), le catalogue a 1535 lignes et le plan
// est relu en entier. standSammeln rend un nouvel objet à chaque appel : on compare ses PARTIES, jamais l'objet. Quelques places en mémoire :
// l'étiquette de la personne, la fiche ouverte et l'Organisation ne se chassent pas l'une l'autre.
const PLAETZE = 4; let merk = [], zaehler = 0;
const flach = (a, b) => { if (a === b) return true; if (!a || !b || typeof a !== "object" || typeof b !== "object") return false; const k = Object.keys(a); return k.length === Object.keys(b).length && k.every((x) => a[x] === b[x]); };
/** Combien de fois le modèle a vraiment été calculé (banc). */
export const modellZaehler = () => zaehler;
/** Le modèle complet pour le k du socle. `spiel` : { abwesend:[profils] }. */
export function modellFuer(k, spiel = null, funktionen = null) {
  const app = k && k.app, q = app && app._q, stand = (k && k.stand) || null, profil = (k && k.zoom && k.zoom.stufe === "profil" && k.zoom.id) || (k && k.profil) || null;
  const schluessel = [app, q, schirmeVon(app), stand, spiel, funktionen, profil, (k && k.profil) || null, (app && app._heute) || ""];
  const da = merk.find((x) => x.s.every((y, i) => (i === 3 ? flach(y, stand) : y === schluessel[i])));
  if (da) return da.m;
  const quellen = { ...quellenAus(app, { stand }), ...(funktionen || {}), darfPlan: istLeitung(k && k.profil), namenErlaubt: darfNamen(k && k.profil) };
  zaehler += 1;
  const m = profileModell({ stand, quellen, profil, heute: (app && app._heute) || "", spiel });
  merk = [{ s: schluessel, m }, ...merk].slice(0, PLAETZE);
  return m;
}

const PLUS = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
export const PLAN_TAGE = 28;
/** Le plan de Vertretung, le Stamm et les noms : Leitung seulement ; chaque lecture peut manquer seule. */
export async function funktionenLesen({ profil, heute, laden = null } = {}) {
  if (!istLeitung(profil) || !heute) return { vertretungsplan: null, stamm: null, namen: null };
  const L = laden || (await import("./funktionenLaden.js")).LADEN;
  const eins = (f) => Promise.resolve().then(f).then((r) => (r && !r.fehler ? r : null), () => null);
  const [vertretungsplan, stamm, namen] = await Promise.all([eins(() => L.plan({ von: heute, bis: PLUS(heute, PLAN_TAGE - 1) })), eins(() => L.stamm()), darfNamen(profil) ? eins(() => L.namen()) : null]);
  return { vertretungsplan, stamm, namen };
}
