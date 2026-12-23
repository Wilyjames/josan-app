// ============================================================
//  PLANSPIEL V2 1218 · INTÉRIEURS — LE BRANCHEMENT dans l'hôte (le moteur : clic ou zoom sur un élément → son intérieur).
//  Ordre du Chef (18.12, 19:50 Berlin) : « Quand on zoome ou clique sur un élément, l'univers de cet élément doit s'ouvrir,
//  pas seulement un texte explicatif … Chaque élément du Planspiel est un Planspiel en lui-même. » Décisions COORD (18:47Z,
//  20:10Z, 20:17Z, 20:19Z) : un moteur générique ; la table unique lesen/innen/zuordnung.gen.json (PLANSPIEL-3 : 1 412
//  éléments → { domaene, datei, leser, anker, filter | ziel, hinweis } ou { keinInneres }) ; les lecteurs PURS lesen/innen/*
//  (PLANSPIEL-2 et PLANSPIEL-3, contrat : en-tête de lesen/innen/_innen.js) ; les vues dessinées par PLANSPIEL-2/3 (montées,
//  jamais redessinées ici). L'HÔTE NE CALCULE RIEN : il choisit le lecteur que la table nomme, lui passe les sources DÉJÀ LUES
//  par le Planspiel et rend le modèle.
//   · un domaine dont la clé est AUS (planspiel:innen_<domaine>_1218) : rien n'est chargé, l'élément garde sa fiche d'aujourd'hui ;
//   · une source que l'hôte ne passe pas : le lecteur dit « nicht gelesen » — jamais 0, jamais une valeur par défaut ;
//   · les droits : rechte = ansichtenVon(profil) (les écrans que le profil ouvre déjà) ; sans droit, le lecteur rend
//     { verweigert: true } et rien d'autre ;
//   · les noms : la règle des lecteurs (_innen.js#namenRegel, tout le bureau) ; l'hôte ne passe que [{ id, name }] des
//     Stammdaten ; jamais de paie, de motif d'absence, ni de ville pour un Mitarbeiter.
//  Rien ici n'écrit, ne lit le serveur ni ne démarre de minuterie — sauf, clé planspiel:innen_quellen_1218 AN, les lectures d'écran de innenQuellenJe.js à l'ouverture d'un intérieur.
// ============================================================
import { innenModellAn, ohneGebaeude } from "../../../lib/planspielInnenModell1222.js";   // C2-PS-INTERIEURS-3 1222
import { bildQuellenAn, PROFIL_DOMAENEN, profilBild1221 } from "../../../lib/fixPlanspielInnenBild1221.js";   // C2-INNEN2 1221
import ZUORDNUNG from "../lesen/innen/zuordnung.gen.json";
import { schalterAn } from "../../../lib/schalterKarte.js"; import { innenKwAn } from "../lesen/innen/_kw.js"; import { kwGrenzen, kwVon } from "../lesen/innen/kw.js";   // C2-NICHT-GELESEN P1 (fix:planspiel_innen_kw_1221 AUS : rien)
import { ansichtenVon, DROLE_LABEL } from "../../../lib/roles.js";
import { leseAnsichten } from "./serverSicht1223.js";
import { adressSchluessel } from "../../../lib/baustellen-adresse.js";
import { sGet } from "../../../lib/storage.js";
import { PLANSPIEL_PROFILE, katalog1217An } from "./schalter.js";   import { namenNachRecht } from "./namenRecht.js";   // A39 · fix:planspiel_namen_recht_1219 (AUS : la liste d'avant)
import { STAMMDATEN_SCHLUESSEL } from "./baustellenQuelle.js";
import { baustellenNamenAus } from "../lesen/baustellen.js";
import { schichtenAusWeeks } from "../lesen/innen/_schichten.js";   import { innenSperren1220, sperrenModell1220 } from "./innenSperrenLesen1220.js";   import { innenBauMaterial1220 } from "./innenBauMaterial1220.js";   // L4 1220 (fix:planspiel_innen_sperren_1220, AUS : rien n'est lu, modèle tel quel) ; L5 1220 (fix:planspiel_innen_bau_material_1220, AUS : rien d'ajouté)
import { baustellenIndex } from "../lesen/innen/_innen.js";   import { innenQuellenJe, innenStempel } from "./innenQuellenJe.js";   import { innenListenQuellen } from "./innenListen1220.js";   import { innenListenBaustelle } from "./innenListenBaustelle1220.js";   // PS-C6 lot B 1220 (fix:planspiel_innen_listen_quellen_1220, AUS : le même objet)   // QUELLEN 19.12 (planspiel:innen_quellen_1218, AUS : le même objet)
import { innenSignaleQuellen, innenSignaleSektion } from "./innenSignale1220.js";   import { innenMeldungenDazu } from "./innenMeldungen1220.js";   // P-INNEN-MELDUNGEN 1220 (fix:planspiel_innen_meldungen_1220, AUS : le même objet, rien n'est lu)   // P-INNEN-SIGNALE 1220 (fix:planspiel_innen_signale_1220, AUS : le même objet)
import { innenW1Modell1222, SAKRA_DOMAENE, SAKRA_ELEMENT, sakraInnen } from "./innenW1Modell1222.js";   // C2-PS-INNEN-W1 1222 (planspiel:innen_modell_1222, AUS : le modèle tel quel)
import { innenW3Modell1222 } from "./innenW3Modell1222.js";   // C2-PS-INNEN-W3 1222
import { projekteZeichen } from "./innenSchichtIdentitaet1222.js";   // C2-LUECKEN-A 1222
import { innenReal1220 } from "./innenReal1220.js";   import { innenHalten, innenGrundDazu, innenBereiche, innenGrundAn } from "./plan1222/innen/grund.js"; import { belegeDazu } from "./plan1222/belege/belege.js"; import { tagesberichteDazu } from "./plan1222/berichte/summe.js"; import { hinweiseImHaus } from "./plan1222/innen/haus.js";   // C2-PLAN-QUELLEN 1222 (fix:planspiel_innen_grund_1222, AUS : la même chaîne, les mêmes objets)   // K-INNEN-REAL 1220 (fix:innen_real_1220, AUS : le modèle tel quel)
import { innenW2Modell1222 } from "./innenW2Modell1222.js";   // C2-PS-INNEN-W2 1222 (planspiel:innen_modell_1222, AUS : le modèle tel quel, rien chargé)
import { aktiveProjekte } from "../../zwillingRegler/leitstand/lvAbrufe.js";   // les projets actifs : la même lecture que les maisons (baustellenQuelle.js)

const txt = (v) => (v == null ? "" : String(v).trim());
const istObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/** Le moteur (un clic sur un élément de la ville → son intérieur, monté par l'hôte) : la clé que les vues portent déjà
 *  (PLANSPIEL-2 InnenAnsicht, PLANSPIEL-3 vues spéciales : « c'est l'hôte qui la lit »). AUS : la ville d'hier, à l'octet. */
export const INNEN_MOTOR_SCHALTER = "planspiel:innen_ansicht_1218";
export function innenMotorAn(an = schalterAn) {
  try { return an(INNEN_MOTOR_SCHALTER) === true; } catch { return false; }
}

/** La clé de chaque intérieur, littérale (le manifeste des clés la lit ; le banc la compare à celle que le lecteur exporte). */
export const INNEN_SCHALTER = Object.freeze({
  // ABLÄUFE 1218 : l'intérieur de chacun des 700 Abläufe (PLANSPIEL-2, lesen/innen/ablauf.js) — hors de la table : un id
  // « ablauf.<id 1217> » (la Liste) ou un lien « ablauf:<id> » (« Danach ») l'ouvre ; sa clé est celle que le lecteur exporte
  ablauf: "planspiel:ablauf_innen_1218",
  antraege: "planspiel:innen_antraege_1218",
  baustelle: "planspiel:innen_baustelle_1218",
  berichte: "planspiel:innen_berichte_1218",
  fahrgemeinschaft: "planspiel:innen_fahrgemeinschaft_1218",
  finanzen: "planspiel:innen_finanzen_1218",
  fuhrpark: "planspiel:innen_fuhrpark_1218",
  kommunikation: "planspiel:innen_kommunikation_1218",
  kraftstoff: "planspiel:innen_kraftstoff_1218",
  material: "planspiel:innen_material_1218",
  mitarbeiter: "planspiel:innen_mitarbeiter_1218",
  profil: "planspiel:innen_profile_1218",
  projekte: "planspiel:innen_projekte_1218",
  qm: "planspiel:innen_qm_1218",
  signale: "planspiel:innen_signale_1218",
  unterkunft: "planspiel:innen_unterkunft_1218",
  verwaltung: "planspiel:innen_verwaltung_1218",
  wochenplan: "planspiel:innen_wochenplan_1218",
  zwilling: "planspiel:innen_zwilling_1218",
});

/** Le module de chaque intérieur, chargé à la première ouverture (un morceau à part : la ville d'aujourd'hui n'en charge aucun). */
export const INNEN_MODULE = Object.freeze({
  ablauf: () => import("../lesen/innen/ablauf.js"),
  antraege: () => import("../lesen/innen/antraege.js"),
  baustelle: () => import("../lesen/innen/baustelle.js"),
  berichte: () => import("../lesen/innen/berichte.js"),
  fahrgemeinschaft: () => import("../lesen/innen/fahrgemeinschaft.js"),
  finanzen: () => import("../lesen/innen/finanzen.js"),
  fuhrpark: () => import("../lesen/innen/fuhrpark.js"),
  kommunikation: () => import("../lesen/innen/kommunikation.js"),
  kraftstoff: () => import("../lesen/innen/kraftstoff.js"),
  material: () => import("../lesen/innen/material.js"),
  mitarbeiter: () => import("../lesen/innen/mitarbeiter.js"),
  profil: () => import("../lesen/innen/profil/index.js"),
  projekte: () => import("../lesen/innen/projekte.js"),
  qm: () => import("../lesen/innen/qm.js"),
  signale: () => import("../lesen/innen/signale.js"),
  unterkunft: () => import("../lesen/innen/unterkunft.js"),
  verwaltung: () => import("../lesen/innen/verwaltung.js"),
  wochenplan: () => import("../lesen/innen/wochenplan.js"),
  zwilling: () => import("../lesen/innen/zwilling.js"),
});

/** Vrai si la clé de l'intérieur est « an » ; illisible = AUS. */
export function innenDomaeneAn(domaene, an = schalterAn) {
  if (domaene === SAKRA_DOMAENE) return innenModellAn(an);   // C2-PS-INNEN-W1 1222 : l'intérieur du Sakra n'existe que sous sa clé
  const k = INNEN_SCHALTER[domaene];
  if (!k) return false;
  try { return an(k) === true; } catch { return false; }
}

/** La clé d'une porte « tueren » de la table : exactement "an" (via schalterAn), sinon AUS — jamais d'erreur. */
const wennAn = (k, an) => { if (!txt(k)) return false; try { return an(txt(k)) === true; } catch { return false; } };

/**
 * Ce que la table dit d'un élément de la ville : { art: "innen", domaene, leser, anker, filter, ziel, hinweis } ;
 * { art: "kein", text } (« kein Inneres », la raison dite telle quelle) ; null = élément hors table (sa fiche d'aujourd'hui).
 */
export function innenEintrag(id, tabelle = ZUORDNUNG, an = schalterAn) {
  if (txt(id) === SAKRA_ELEMENT && innenModellAn(an)) return { art: "innen", domaene: SAKRA_DOMAENE, leser: "sakraInnen", anker: null, filter: null, ziel: null, hinweis: null };   // C2-PS-INNEN-W1 1222 (AUS : « kein Inneres » de la table)
  if (txt(id) === "bed.system" && innenModellAn(an)) return { art: "innen", domaene: "zwilling", leser: "lesenInnenZwilling", anker: null, filter: null, ziel: "ort.umsetzung", hinweis: null };   // C2-PS-INNEN-W3 1222 : la condition « System » ouvre la pièce « Umsetzung » de la Werkstatt (AUS : « kein Inneres » de la table)
  const e0 = tabelle && istObj(tabelle.elemente) ? tabelle.elemente[txt(id)] : null;
  // une porte sous clé (zuordnung.py « tueren » : { id: { schalter, …ligne } }) : la variante seulement si SA clé est AN ; AUS → la ligne d'avant
  const t = istObj(e0) && tabelle && istObj(tabelle.tueren) ? tabelle.tueren[txt(id)] : null;
  const e = istObj(t) && wennAn(t.schalter, an) && innenDomaeneAn(t.domaene, an) ? t : e0;   // son domaine AUS : la porte d'avant
  if (!istObj(e)) return null;
  if (typeof e.keinInneres === "string") return { art: "kein", text: e.keinInneres };
  if (!INNEN_SCHALTER[e.domaene] || !txt(e.leser)) return null;
  return { art: "innen", domaene: e.domaene, leser: e.leser, anker: txt(e.anker) || null, filter: istObj(e.filter) ? e.filter : null, ziel: e.ziel == null ? null : txt(e.ziel), hinweis: txt(e.hinweis) || null };
}

/** Les Mitarbeiter des Stammdaten, filtrés : [{ id, name }] et rien d'autre (aucune adresse, aucun taux, aucun champ de paie). */
export function mitarbeiterAus(sd) {
  if (!istObj(sd) || !Array.isArray(sd.mitarbeiter)) return null;
  const out = [];
  for (const m of sd.mitarbeiter) {
    if (!istObj(m)) continue;
    const id = txt(m.id), name = txt(m.name);
    if (id && name) out.push({ id, name });
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

/**
 * Les Baustellen que lisent les intérieurs : [{ id, name }], une ligne par graphie. id = adressSchluessel (lib/baustellen-adresse.js,
 * l'autorité unique « ce nom désigne-t-il le même chantier », la même que les maisons de la ville) : la clé du carnet des Stammdaten
 * quand le nom y est ; sinon le premier nom écrit dans le Wochenplan (une Baustelle hors carnet n'a pas d'autre identité dans l'app).
 * D'abord le carnet, puis chaque titre de Kasten, puis les Baustellen des projets actifs du Leitstand (`projekte`, aktiveProjekte :
 * une Baustelle que l'app ne connaît QUE par un projet — sa maison est dessinée, son intérieur s'ouvre aussi). null = rien lu.
 */
export function innenBaustellen({ carnet = null, weeks = null, projekte = null } = {}) {
  const istBuch = Array.isArray(carnet), istPlan = Array.isArray(weeks), istProj = Array.isArray(projekte);
  if (!istBuch && !istPlan && !istProj) return null;
  const buch = {}, out = [], vu = new Set();
  if (istBuch) for (const n of carnet) { const t = txt(n); if (t) buch[t] = 1; }
  const dazu = (name) => {
    const n = txt(name); if (!n || vu.has(n)) return; vu.add(n);
    const id = adressSchluessel({ baustellenAdr: buch }, n); if (!id) return;
    if (!Object.prototype.hasOwnProperty.call(buch, id)) buch[id] = 1;
    out.push({ id, name: n });
  };
  for (const n of Object.keys(buch)) dazu(n);
  if (istPlan) for (const w of weeks) for (const b of (istObj(w) && Array.isArray(w.blocks) ? w.blocks : [])) for (const t of (istObj(b) && Array.isArray(b.titles) ? b.titles : [])) dazu(t);
  if (istProj) for (const p of aktiveProjekte(projekte)) for (const n of (istObj(p) && Array.isArray(p.baustellen) ? p.baustellen : [])) dazu(n);
  return out;
}

/** Le nom qu'une maison « bau.* » de la ville porte (app.baustellen, lesen/baustellen.js) ; null = inconnue. */
export function bauName(bauId, appBaustellen) {
  const id = txt(bauId);
  if (!id || id === "bau.ohne-name" || !istObj(appBaustellen) || !Array.isArray(appBaustellen.wochen)) return null;
  for (const w of appBaustellen.wochen) for (const b of [...(istObj(w) && Array.isArray(w.mit) ? w.mit : []), ...(istObj(w) && Array.isArray(w.ohne) ? w.ohne : [])]) {
    if (istObj(b) && b.id === id && txt(b.name)) return txt(b.name);
  }
  return null;
}

/** Une lecture du carnet des Stammdaten (la même que la ville, app:stammdaten) : les noms des Baustellen et [{ id, name }] des
 *  Mitarbeiter, rien d'autre. Illisible → { carnet: null, mitarbeiter: null } (« nicht gelesen »). */
export async function innenStammdatenLesen({ lesen = sGet } = {}) {
  let sd = null; try { sd = await lesen(STAMMDATEN_SCHLUESSEL, null); } catch { sd = null; }
  let carnet = null; try { carnet = baustellenNamenAus(sd); } catch { carnet = null; }
  return { carnet: Array.isArray(carnet) ? carnet : null, mitarbeiter: mitarbeiterAus(sd) };
}

/**
 * Les sources passées à chaque lecteur : seulement des lectures que le Planspiel fait déjà (host/quellen.js, le Leitstand,
 * le carnet des Stammdaten). Chaque lecteur ne lit que les noms qu'il déclare (QUELLEN) ; une source absente reste absente.
 *  · karte, schalter, dossiers, profilNamen : host/quellen.js ;
 *  · weeks : les semaines du Wochenplan que le Leitstand a lues (q.leitstand.weeks, la forme de App.jsx) ;
 *  · mitarbeiter : [{ id, name }] (mitarbeiterAus) ; baustellen : [{ id, name }], id = le nom du carnet (clé des Stammdaten).
 */
export function innenQuellen(q = {}, { stammdatenMitarbeiter = null, baustellenNamen = null, an = schalterAn } = {}) {
  const x = istObj(q) ? q : {};
  const out = {};
  if (istObj(x.karte)) out.karte = x.karte;
  if (istObj(x.schalter)) out.schalter = x.schalter;
  if (x.dossiers && !x.dossiers.fehler) out.dossiers = x.dossiers;
  out.profilNamen = istObj(x.profilNamen) ? x.profilNamen : DROLE_LABEL;
  if (x.leitstand && Array.isArray(x.leitstand.weeks)) out.weeks = x.leitstand.weeks;
  if (innenModellAn(an) && x.leitstand && istObj(x.leitstand.lnState)) { out.lnState = x.leitstand.lnState; if (istObj(x.leitstand.quellen) && Array.isArray(x.leitstand.quellen.diagnose)) out.diagnose = x.leitstand.quellen.diagnose; }   // C2-PS-INTERIEURS-3 1222 : l'état des LN déjà lu par le Leitstand (AUS : champ absent)
  if (innenModellAn(an) && x.leitstand && Array.isArray(x.leitstand.projekte)) out.projekteZeichen = projekteZeichen(x.leitstand.projekte);   // C2-LUECKEN-A 1222 : quel projet réclame une Schicht (AUS : champ absent)
  if (Array.isArray(stammdatenMitarbeiter)) out.mitarbeiter = stammdatenMitarbeiter;
  const bs = innenBaustellen({ carnet: Array.isArray(baustellenNamen) ? baustellenNamen : null, weeks: out.weeks || null,
    projekte: x.leitstand && Array.isArray(x.leitstand.projekte) ? x.leitstand.projekte : null });   // bau.1c36798f : la Baustelle d'un projet seulement
  if (bs) out.baustellen = bs;
  // les Schichten à plat (PLANSPIEL-3 _schichten.js, liste blanche de wochenplan.js) ; `sperren` n'a aucune lecture existante
  // dans l'hôte : il n'est pas passé (le Wochenplan dit « sperren: nicht gelesen »)
  if (out.weeks) { try { const s = schichtenAusWeeks(out.weeks, { sperren: null, baustellen: out.baustellen || null, mitarbeiter: out.mitarbeiter || null }); if (Array.isArray(s)) out.schichten = s; } catch { /* nicht gelesen */ } }
  if (innenGrundAn(an) && istObj(x.netzVerlauf) && !x.netzVerlauf.fehler) out.netzVerlauf = x.netzVerlauf;   // C2-PLAN-QUELLEN 1222 : déjà lu par la ville ; AUS : champ absent
  if (katalog1217An(an)) out.katalog1217 = true;   // D1b 1218 (planspiel:katalog_1217_1218) : les intérieurs et les profils lisent le 1217 ; AUS : champ absent
  return out;
}

/** Ce qu'un clic sur `id` ouvre : la ligne de la table, ou pour une maison « bau.* » l'intérieur de SA Baustelle
 *  ({ domaene: "baustelle", ziel: id du carnet }). → { art: "innen", ref } | { art: "kein", text } | null (la fiche d'hier). */
export function innenWas(id, { an = schalterAn, tabelle = ZUORDNUNG, appBaustellen = null, quellen = null } = {}) {
  if (!innenMotorAn(an)) return null;
  const s = txt(id);
  if (/^bau\./.test(s)) {
    if (!innenDomaeneAn("baustelle", an)) return null;
    const name = bauName(s, appBaustellen); if (!name) return null;
    const idx = baustellenIndex(quellen && Array.isArray(quellen.baustellen) ? quellen.baustellen : null);
    const ziel = idx ? idx(name) : null;
    return ziel ? { art: "innen", ref: { domaene: "baustelle", ziel } } : null;
  }
  // ABLÄUFE 1218 : « ablauf.<id 1217> » (PL_SEITE.innen, la Liste) → l'intérieur de CET Ablauf ; un id hors du catalogue, le lecteur
  // le dit (« Ablauf nicht im Katalog. »), rien d'inventé. Clé AUS : null, comme hier (la table n'a aucun élément « ablauf.* »).
  const ab = /^ablauf\.(.+)$/.exec(s);
  if (ab) return innenDomaeneAn("ablauf", an) ? { art: "innen", ref: { domaene: "ablauf", ziel: ab[1] } } : null;
  const e = innenEintrag(s, tabelle, an);
  if (!e) return null;
  if (e.art === "kein") return { art: "kein", text: e.text };
  if (!innenDomaeneAn(e.domaene, an)) return null;
  // une Baustelle : sans ziel, l'aperçu des Baustellen de la KW (lesenInnenBaustelle sans ziel, PLANSPIEL-3 fbd2fc2431) ; avec
  // un ziel, seulement une Baustelle que l'app connaît (carnet ou Wochenplan, par la même norme) — un nom que l'app ne connaît
  // pas serait inventé : la fiche d'hier.
  if (e.domaene === "baustelle" && e.ziel) {
    const idx = baustellenIndex(quellen && Array.isArray(quellen.baustellen) ? quellen.baustellen : null);
    const ziel = idx ? idx(e.ziel) : null;
    return ziel ? { art: "innen", ref: { domaene: "baustelle", ziel } } : null;
  }
  return { art: "innen", ref: s };
}

/**
 * Lit l'intérieur d'un élément (`ref` = id de la ville) ou d'un objet ({ domaene, ziel }, l'univers qu'un objet ouvre).
 * → { art: "innen" | "verweigert" | "kein" | "aus" | "fehler", … } ; null = élément hors table.
 */
export function innenLesen(ref, o = {}) { const { merk = null, an = schalterAn } = o; return merk ? merk.haus(ref, { ...o, an }, () => innenLesenRoh(ref, o)) : innenLesenRoh(ref, o); }   // `merk` (K2 1223, leseMerk1223.js) : la mémoire d'UN passage du direct ; sans elle, la lecture d'hier
async function innenLesenRoh(ref, { profil = null, heute = null, q = null, kw = null, quellen = null, an = schalterAn, module = INNEN_MODULE, tabelle = ZUORDNUNG, jeLaden = innenQuellenJe, meldungenWer = null, merk = null, leser = merk ? merk.w3 : null, uhr } = {}) {   // uhr (« HH:MM », 23.12.) : l'heure de la lecture ; absente : celle de la machine
  const e = typeof ref === "string" ? innenEintrag(ref, tabelle, an) : istObj(ref) && INNEN_SCHALTER[ref.domaene] ? { art: "innen", domaene: ref.domaene, leser: null, anker: txt(ref.anker) || null, filter: istObj(ref.filter) ? ref.filter : null, ziel: ref.ziel == null ? null : txt(ref.ziel), hinweis: null } : null;
  if (!e) return null;
  if (e.art === "kein") return { art: "kein", id: typeof ref === "string" ? ref : null, text: e.text };
  if (!innenDomaeneAn(e.domaene, an)) return { art: "aus", domaene: e.domaene };
  let mod = null;
  try { mod = e.domaene === SAKRA_DOMAENE ? { sakraInnen } : await module[e.domaene](); } catch { mod = null; }
  const f = !mod ? null : e.domaene === "profil" ? (istObj(mod.PROFIL_INNEN) ? mod.PROFIL_INNEN[e.ziel] : null) : mod[e.leser || Object.keys(mod).find((k) => /^lesenInnen/.test(k))];
  if (typeof f !== "function") return { art: "fehler", domaene: e.domaene };
  let rechte = null; try { rechte = leseAnsichten(ansichtenVon(profil) || [], quellen); } catch { rechte = []; }
  const opt = { profil, heute, rechte, namen: namenNachRecht(profil, { an }) ?? PLANSPIEL_PROFILE.includes(profil), ziel: e.ziel, kw, selbst: null };
  if (e.domaene === "mitarbeiter") { opt.ma = e.ziel; delete opt.ziel; }
  let modell = null;
  try { const qq = innenSignaleQuellen(e.domaene, await innenHalten(e.domaene, async () => innenSperren1220(e.domaene, innenBauMaterial1220(e.domaene, await innenListenBaustelle(e.domaene, await innenListenQuellen(e.domaene, await jeLaden(e.domaene, await innenMeldungenDazu(e.domaene, quellen || innenQuellen(q || {}), { an, wer: meldungenWer }), { mod, rechte, an, profil }), { rechte, an }), { rechte, an }), { an }), { rechte, an }), { basis: quellen || innenQuellen(q || {}), rechte, profil, heute, an }), { an, codes: mod.SIGNALE }); modell = innenSignaleSektion(e.domaene, sperrenModell1220(e.domaene, innenStempel(f(qq, opt), qq), { an }), qq, { an, ma: opt.ma }); modell = innenGrundDazu(e.domaene, await innenReal1220(e.domaene, e.ziel, modell, qq, { an, rechte, profil, heute, kw }), qq, { an }); modell = await innenW1Modell1222(e, modell, qq, { ...(uhr === undefined ? {} : { uhr }), an, rechte, profil, heute, kw, selbst: opt.selbst, ...(merk ? { lesen: merk.w1, planLesen: merk.plan } : {}) }); modell = await innenW2Modell1222(e, modell, qq, { rechte, profil, heute, kw, selbst: opt.selbst, an }); modell = tagesberichteDazu(e.domaene, belegeDazu(e.domaene, modell, qq, { an, ziel: e.ziel }), qq, { an, rechte }); } catch { return { art: "fehler", domaene: e.domaene }; }   // P-INNEN-SIGNALE 1220 (fix:planspiel_innen_signale_1220, AUS : qq et le modèle eux-mêmes)   // + L4 P-INNEN-SPERREN (fix:planspiel_innen_sperren_1220) — fusion COORD2 + L5 P-INNEN-BAU-MATERIAL (fix:planspiel_innen_bau_material_1220)   // + P-INNEN-MELDUNGEN (fix:planspiel_innen_meldungen_1220), fusion prod e01dc77734
  if (!istObj(modell)) return { art: "fehler", domaene: e.domaene }; if (modell.verweigert === true && innenKwAn() && !(istObj(modell.stand) && modell.stand.kw)) { const kwW = (typeof kw === "string" && kwGrenzen(kw) ? kwGrenzen(kw).kw : null) || (typeof heute === "string" && kwVon(heute)) || null; if (kwW) modell = { ...modell, stand: { ...(istObj(modell.stand) ? modell.stand : {}), kw: kwW } }; }   // C2-NICHT-GELESEN P1 : tiroir refusé — la KW de la semaine regardée (vraie), pas « nicht gelesen » ; aucun contenu
  // C2-INNEN2 1221 (fix:planspiel_innen_bild_quellen_1221, AUS : le modèle d'hier) : un profil montre les OBJETS LUS de ses domaines
  // (les mêmes intérieurs, par ce même chemin, avec les droits de celui qui regarde), plus le tableau du catalogue
  if (e.domaene === "profil" && modell.verweigert !== true && bildQuellenAn(an) && Object.prototype.hasOwnProperty.call(PROFIL_DOMAENEN, e.ziel)) {
    const teile = [];
    for (const d of PROFIL_DOMAENEN[e.ziel]) {
      let r = null; try { r = await innenLesen({ domaene: d }, { profil, heute, q, kw, quellen, an: ohneGebaeude(an), module, tabelle, jeLaden, meldungenWer, merk, leser }); } catch { r = null; }
      teile.push({ domaene: d, r });
    }
    modell = innenBereiche({ ...modell, bild1221: profilBild1221(teile) }, teile, { an });
  }
  // C2-PS-INNEN-W3 1222 (planspiel:innen_modell_1222, AUS : le modèle tel quel, rien lu) : le bâtiment du lieu, champ `modell1222`
  modell = await innenW3Modell1222(e, modell, quellen || innenQuellen(q || {}), { rechte, profil, heute, kw, selbst: opt.selbst, an, leser, merk });
  // C2-PS-INTERIEURS-3 1222 (planspiel:innen_modell_1222, AUS : rien chargé) : le bâtiment de l'Einsatzleitung, et pour chaque bâtiment son nom et
  // ses voisins ; le modèle d'hier reste entier (la vue le garde sous « Alle bisherigen Angaben »). Lecture illisible : l'intérieur d'hier
  if (modell.verweigert !== true && innenModellAn(an)) {
    try { modell = await (await import("./innenModell1222.js")).modell1222Fertig(e, modell, quellen || innenQuellen(q || {}, { an }), { profil, heute, kw, rechte, an, selbst: opt.selbst, offen: (d) => innenDomaeneAn(d, an), ...(jeLaden === innenQuellenJe ? {} : { jeLaden }), ...(leser ? { leser } : {}), ...(merk ? { planLesen: merk.plan, merk } : {}), ...(uhr === undefined ? {} : { uhr }), lesen: (d, an2 = an) => innenLesen(d, { ...(uhr === undefined ? {} : { uhr }), profil, heute, q, kw, quellen, an: an2, module, tabelle, jeLaden, meldungenWer, merk, leser }), stadt: q }); } catch { /* l'intérieur d'hier */ }
  }
  return { art: modell.verweigert === true ? "verweigert" : "innen", domaene: e.domaene, anker: e.anker, filter: e.filter, ziel: e.ziel, hinweis: e.hinweis, modell: hinweiseImHaus(modell) };
}
