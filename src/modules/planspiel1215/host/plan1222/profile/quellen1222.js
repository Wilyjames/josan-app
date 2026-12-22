// ============================================================
//  PLANSPIEL · PLAN 1222 · profile/quellen1222.js — du k du socle (app, profil, stand) aux sources du modèle.
//  Aucune lecture neuve ici : app._q (les lectures de la ville) et l'état unique déjà tenu par la coque (zustandStand). Une source
//  absente vaut null (« nicht gelesen »). La seule lecture en plus (plan de Vertretung, Stamm, noms) est dans funktionenLesen :
//  Leitung seulement, à l'ouverture de l'onglet, par les fonctions existantes.
//  Les objectifs et les tâches : seulement pour les profils du compte (le serveur a filtré) ; les autres disent « nicht gelesen ».
// ============================================================
import { PROFIL_REGELKREISE } from "../../../../zwillingRegler/etape4/profilRegelkreis.js";
import { HEBEL, profilZieleVoll, stundenVoll } from "../../../../zwillingRegler/leitstand/ziele.js";
import { verteilungStand, katalogGibt, katalogProfileFuerRegel } from "../../../../zwillingRegler/stand.js";
import { zustandStand, zustandNurServer } from "../../../../zwillingZustand/zustand.js";
import { ansichtenVon } from "../../../../../lib/roles.js";
import { schalterAn, readFromKarte } from "../../../../../lib/schalterKarte.js";
import { rechtOderListe1219 } from "../../../../../lib/rollenRecht1219.js";
import { namenNachRecht } from "../../namenRecht.js";
import { PLANSPIEL_LEITUNG, PLANSPIEL_PROFILE } from "../../schalter.js";
import { ketteAus } from "../../quellenLeser.js";
import { PROFILE, liste } from "./daten.js";
import { profileModell } from "./modell.js";

const sicher = (f, sonst = null) => { try { const r = f(); return r === undefined ? sonst : r; } catch { return sonst; } };
export const istLeitung = (profil) => sicher(() => rechtOderListe1219("sonder.vollzugriff", profil, PLANSPIEL_LEITUNG) === true, false);
/** Le même droit que la ville (host/appDaten.jsx) : la clé des noms, sinon la liste du bureau. */
export const darfNamen = (profil) => sicher(() => namenNachRecht(profil, { an: schalterAn }) ?? PLANSPIEL_PROFILE.includes(profil), false) === true;
/** Les fenêtres que ce profil peut ouvrir. */
export const fensterVon = (profil) => new Set(sicher(() => ansichtenVon(profil), []) || []);

const einsaetzeAus = (leitstand, heute) => { const v = leitstand ? sicher(() => ketteAus(leitstand, heute)) : null; return v && Array.isArray(v.einsaetze) ? v.einsaetze : []; };

/** Les objectifs mesurés et les tâches d'un profil du compte ; null si le serveur ne les a pas servis. */
export function arbeitVon(profil, { leitstand = null, heute = "", jetzt = null, zustand = zustandStand() } = {}) {
  const aufgaben = sicher(() => zustandNurServer(profil, new Set(ansichtenVon(profil)), zustand));
  if (!Array.isArray(aufgaben)) return null;
  const d = leitstand || {}, einsaetze = einsaetzeAus(leitstand, heute), stand = sicher(verteilungStand);
  const katalogGibtRegel = (regel) => !stand || katalogProfileFuerRegel(regel, stand) == null || katalogGibt(profil, regel, stand);
  const ziele = sicher(() => profilZieleVoll(profil, { gelesen: true, aufgaben, stumm: [] }, { heute, jetzt, fristen: d.fristen || null, quellen: d.quellen || {}, einsaetze, katalogGibt: katalogGibtRegel, ...(d.messung ? { messung: d.messung } : {}) }));
  const aktionen = aufgaben.map((a) => { const h = sicher(() => stundenVoll(a, einsaetze)); return { id: a.id, text: a.text, anzahl: a.anzahl, stunden: h ? h.h : null, stundenArt: h ? h.art : null, ziel: a.ziel || null, anker: a.anker || null }; });
  return { ziele, arbeit: { gelesen: true, aktionen, stumm: [], faelle: aufgaben.reduce((s, a) => s + (typeof a.anzahl === "number" && a.anzahl > 1 ? a.anzahl : 1), 0), zeit: (zustand && zustand.gelesenAm) || null } };
}

/** Toutes les sources du modèle, depuis `app` (PL_APP). */
export function quellenAus(app, { zustand = zustandStand(), karte = null } = {}) {
  const q = (app && app._q) || {}, heute = (app && app._heute) || "", kat = q.katalog && Array.isArray(q.katalog.zeilen) ? q.katalog : null;
  const ziele = {}, arbeit = {};
  for (const p of PROFILE) { const a = arbeitVon(p, { leitstand: q.leitstand || null, heute, zustand }); if (a) { if (a.ziele) ziele[p] = a.ziele; arbeit[p] = a.arbeit; } }
  return { katalog: kat ? kat.zeilen : null, vertretungen: kat && liste(kat.vertretungen).length ? kat.vertretungen : (q.regler && q.regler.matrix) || null, autonomie: q.autonomie || null,
    karte: karte || q.karte || sicher(readFromKarte), regelkreise: PROFIL_REGELKREISE, hebel: HEBEL, ziele, arbeit };
}

// une fois par lecture, par état et par jeu : la scène se redessine souvent, le catalogue a 1535 lignes
let merk = null;
/** Le modèle complet pour le k du socle. `spiel` : { abwesend:[profils] }. */
export function modellFuer(k, spiel = null, funktionen = null) {
  const app = k && k.app, q = app && app._q, z = zustandStand(), profil = (k && k.zoom && k.zoom.stufe === "profil" && k.zoom.id) || (k && k.profil) || null;
  const schluessel = [q, z, k && k.stand, spiel, funktionen, profil];
  if (merk && merk.s.length === schluessel.length && merk.s.every((x, i) => x === schluessel[i])) return merk.m;
  const quellen = { ...quellenAus(app, { zustand: z }), ...(funktionen || {}), darfPlan: istLeitung(k && k.profil), namenErlaubt: darfNamen(k && k.profil) };
  const m = profileModell({ stand: (k && k.stand) || null, quellen, profil, heute: (app && app._heute) || "", spiel });
  merk = { s: schluessel, m };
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
