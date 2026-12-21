// ============================================================
//  V2 · DOSSIER (plan 1217, LOT R6, 18.12.2026) · speicher.js — LE DOSSIER DE DÉCISION STOCKÉ, EXÉCUTÉ PAR UN SEUL EXÉCUTEUR.
//  Concept 14.1 (diagnostic, options, choix, qui, quand, exécution), 14.2 (cycle de vie). Décision du 18.12 (LISTE-RESTE-V2 §H) :
//  « réutiliser l'ordre de la Vernetzung, un seul exécuteur ».
//  Clé concept:v2_dossier_1218 (AUS par défaut). Serveur : migration 20261218490000_v2_entscheidungsdossier.sql.
//   · speichern : le diagnostic (état de départ du dossier pur, entscheidung.js dossierOeffnen) et les options (varianten) sont
//     stockés une fois ; même id → le même dossier (rien n'est réécrit).
//   · entscheiden : la variante choisie passe par la MAIN de la Vernetzung (`handeln` = stufeHandeln de l'exécuteur commun (Vernetzung, ausfuehren.js)
//     injectée par l'appelant : la V2 n'importe pas la couche d'I/O) avec la clé « v2dossier:<id>:<option> » ;
//     puis le serveur note le choix, QUI (auth.uid) et QUAND (now), et la référence à l'ordre. Le serveur n'accepte qu'un ordre
//     EXISTANT de zwilling_auftraege portant exactement cette clé : aucun second chemin d'écriture. L'exécution (Ja, délai,
//     Rückgängig) reste celle de la Vernetzung ; ce fichier n'appelle jamais v2/ausfuehrung.
//   · Paie : aucune option dont le geste ou l'Ablauf touche la paie ; aucune clé de paie ni de motif d'absence dans le diagnostic,
//     le mandat ou les options (refus ici ET au serveur).
//  Clé AUS : chaque fonction rend { lief: false, grund: "aus" } sans rien appeler. Aucun écran n'importe ce fichier (Lot E, plus
//  tard) : clé AUS = app identique à l'octet.
//  PUR : n'importe que la carte des clés et l'acteur (schalterKarte.js, akteurKarte.js, sans import) ; les appels serveur passent par `rpc` injecté.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { verlaufAkteur } from "../../../lib/akteurKarte.js";

export const SPEICHER_SCHALTER = "concept:v2_dossier_1218";
export const SCHLUESSEL_PREFIX = "v2dossier";
const NIE = /(^|[-:_.\s])(lohn|paie|gehalt|lohnsaetze)([-:_.\s]|$)/i;
/** Clés interdites dans un dossier (paie, motif d'absence) — même règle que public.v2_dossier_verbotene_schluessel. */
const VERBOTEN = /(lohn|gehalt|paie|stundensatz|lohnsatz|brutto|netto|verdienst|abwesenheitsgrund|abwesenheit_grund|abwesenheitsart|krank|urlaub|motiv)/i;
/** AUDIT §19 G6 (18.12, clé v2audit:g6_wohnort_1218, AUS) : le lieu de VIE d'une personne non plus (jamais de ville d'un
 *  Mitarbeiter) — même règle que public.v2_dossier_verbotene_schluessel (20261218540000). Le lieu d'une Baustelle reste permis. */
export const WOHNORT_SCHALTER = "v2audit:g6_wohnort_1218";
const WOHNORT = /(wohnort|wohnadresse|wohnsitz|heimatort|anschrift|privatadresse)/i;
export function wohnortAn(karte = schalterAn) { try { return karte(WOHNORT_SCHALTER) === true; } catch { return false; } }
/** Correctif F40 S1 (compte 2, 19.12, migration 20261218595000) : le motif d'absence sous « grund ». Une clé « abwesenheit(en) »
 *  dont la valeur est un objet ou une liste est refusée ; une clé qui finit par « grund » est refusée sous une clé « abwes… » ou
 *  à côté d'une clé « abwes… ». Hors de ce contexte, « grund » (explication) et la source « Abwesenheiten » : "gelesen" restent
 *  permis — même règle que public.v2_dossier_verbotene_schluessel. */
const ABW = /abwes/i;
const ABW_LISTE = /^abwesenheit(en)?$/i;
const GRUND = /grund$/i;
/** Vrai si un objet porte, à toute profondeur, une clé de paie ou de motif d'absence (et, clé G6 AN, de lieu de vie). */
export function verboteneSchluessel(x, mitWohnort = wohnortAn(), imAbw = false) {
  if (Array.isArray(x)) return x.some((y) => verboteneSchluessel(y, mitWohnort, imAbw));
  if (x && typeof x === "object") {
    const abwHier = imAbw || Object.keys(x).some((k) => ABW.test(k));
    return Object.entries(x).some(([k, v]) => VERBOTEN.test(k) || (mitWohnort && WOHNORT.test(k))
      || (ABW_LISTE.test(k) && v !== null && typeof v === "object") || (abwHier && GRUND.test(k))
      || verboteneSchluessel(v, mitWohnort, imAbw || ABW.test(k)));
  }
  return false;
}
const WIRKUNGEN = Object.freeze(["nichts", "signal", "vorschlag", "wartet_ja", "einspruch_frist"]);
const txt = (v) => (v == null ? "" : String(v)).trim();

/**
 * F50 (C2-PATCHS-POSE-N, 19.12.2026) — GARDE CLIENT « compte du bureau », même méthode que v2/ansicht/zwilling/bueroTor.js
 * (C2-403-C2) : la porte serveur (zwilling_regler_garde, « Nur für das Büro ») répond 42501 au Mitarbeiter et au compte
 * connecté sans profil. Un tel compte n'appelle donc AUCUNE RPC du dossier : lecture → état vide, écriture → refus sans appel.
 * `akteur` injectable (bancs) ; absent → l'acteur courant (lib/akteurKarte.js, aucun import). Pas d'acteur du tout (hors app,
 * banc sans acteur) : rien n'est jugé ici, le serveur juge comme avant. Toujours APRÈS la clé : clé AUS = app identique.
 */
export function nichtBuero(akteur, { karte, bueroProfile } = {}) {
  let a = akteur;
  if (a === undefined) { try { a = verlaufAkteur(); } catch { a = null; } }
  if (a == null) return false;
  if (typeof a === "string") a = { drole: a };
  if (bueroRegelAn(karte, bueroProfile)) return bueroRegel(a, bueroProfile) !== true;   // A63 : clé AN → la règle zwillingBuero
  const l = Array.isArray(a.droles) && a.droles.length ? a.droles : [a.drole];
  return !l.map(txt).some((d) => d !== "" && d !== "mitarbeiter");
}
/**
 * A63 (19.12.2026) — la règle de `zwillingBuero` (zwillingRegler/freigabe1216.js), reprise ICI sans import pour que ce
 * fichier reste pur : la LISTE des profils du bureau est injectée par l'écran (`bueroProfile` = zwillingRegler/stand.js
 * BUERO_PROFILE, le miroir de public.zwilling_buero_profile()). Session Mitarbeiter (drole/rolle « mitarbeiter », C2b) → false ;
 * sinon un profil de drole + droles dans la liste. Active seulement sous fix:v2_dossier_garde_1219 (AN) ET avec une liste
 * non vide ; sinon F50 telle quelle (clé AUS = l'app d'avant). Fiche : docs/schalter/fix-v2-dossier-garde-1219.md.
 */
export function bueroRegel(a, liste) {
  if (!a || typeof a !== "object") return null;
  if (a.drole === "mitarbeiter" || a.rolle === "mitarbeiter") return false;
  const profile = [a.drole, ...(Array.isArray(a.droles) ? a.droles : [])].filter(Boolean).map(String);
  return profile.some((p) => liste.includes(p));
}
const bueroRegelAn = (karte, liste) => Array.isArray(liste) && liste.length > 0 && dossierGardeAn(karte);
const NICHT_BUERO = Object.freeze({ lief: false, grund: "nicht_buero" });

/** Vrai si la clé du lot est « an » (lecteur injectable pour les bancs). */
export function speicherAn(karte = schalterAn) {
  try { return karte(SPEICHER_SCHALTER) === true; } catch { return false; }
}

/** La clé d'ordre de la Vernetzung pour une option d'un dossier. */
export const auftragSchluessel = (dossierId, optionId) => `${SCHLUESSEL_PREFIX}:${txt(dossierId)}:${txt(optionId)}`;

/** Une option est-elle de la paie ? (geste, ablauf ou modul) */
export const istLohn = (o) => !!o && [o.geste, o.ablauf, o.modul].some((x) => NIE.test(txt(x)));

/**
 * Forme stockée d'un dossier pur (entscheidung.js) : diagnostic = état de départ ; options = variantes, chacune avec son geste
 * Vernetzung (`gesten[varianteId] = { geste, ablauf?, schritt? }`). Une variante sans geste reste une option à lire seulement.
 * PURE ; rend { ok, zeile?, fehler? }.
 */
export function zumSpeichern(d, gesten = {}) {
  if (!d || !/^ent-[0-9a-f]{16}$/.test(txt(d.id))) return { ok: false, fehler: "Dossier ohne gültige Kennung" };
  if (!d.mandat || !txt(d.mandat.objekt)) return { ok: false, fehler: "Objekt fehlt" };
  if (!Array.isArray(d.varianten) || !d.varianten.length) return { ok: false, fehler: "Keine Option" };
  const optionen = d.varianten.map((v) => {
    const g = gesten[v.id] || {};
    return { id: v.id, name: txt(v.name), hypothesen: [...(v.hypothesen || [])], abgelehnt: [...(v.abgelehnt || [])],
      ergebnis: { ...(v.ergebnis || {}) }, kosten: v.kosten || { wert: null, text: "nicht gemessen" },
      geste: txt(g.geste) || null, ablauf: txt(g.ablauf) || null, schritt: txt(g.schritt) || null };
  });
  if (optionen.some(istLohn)) return { ok: false, fehler: "Lohn ist tabu: keine Option" };
  const a = d.ausgang || {};
  const diagnose = { stichtag: a.stichtag ?? null, versionen: { ...(a.versionen || {}) }, quellen: { ...(a.quellen || {}) },
    fehlendeLesung: [...(a.fehlendeLesung || [])], einheiten: [...(a.einheiten || [])] };
  const w = wohnortAn();
  if (verboteneSchluessel(diagnose, w) || verboteneSchluessel(d.mandat, w) || verboteneSchluessel(optionen, w)) return { ok: false, fehler: "Lohn, Abwesenheitsgrund oder Wohnort ist tabu" };
  return { ok: true, zeile: { p_id: d.id, p_objekt: txt(d.mandat.objekt), p_diagnose: diagnose, p_mandat: { ...d.mandat }, p_optionen: optionen } };
}

const serverFehler = (r) => !r || r.fehler;
/**
 * A44 (19.12) — la garde du RPC frère, côté client : le serveur (zwilling_regler_garde, migrations 490000 / 590000) refuse
 * (42501) un compte sans profil du bureau ou un Mitarbeiter. `buero` (injecté : zwillingRegler/freigabe1216.js zwillingBuero,
 * ou une valeur) : seul `true` appelle ; false / null (MA, profil absent ou inconnu) → { grund: "kein_recht" }, AUCUN appel
 * (ni rpc, ni main de la Vernetzung). Non fourni : comme avant (le serveur garde) — l'écran A2 le fournit toujours.
 */
/** A44-E (19.12) : la même garde pour l'écran du Lot E (V2Ausfuehrung.jsx) — clé fix:v2_dossier_garde_1219, AUS par défaut :
 *  AUS → l'écran ne passe pas `buero` (appel identique à avant) ; AN → il passe le lecteur du compte (zwillingBuero). */
export const GARDE_SCHALTER = "fix:v2_dossier_garde_1219";
export function dossierGardeAn(karte = schalterAn) {
  try { return speicherAn(karte) && karte(GARDE_SCHALTER) === true; } catch { return false; }
}
export function ohneRecht(buero) {
  if (buero === undefined) return false;
  let b = null;
  try { b = typeof buero === "function" ? buero() : buero; } catch { b = null; }
  return b !== true;
}

/** Stocke le dossier (diagnostic + options). → { lief, dossier?, grund? } */
export async function dossierSpeichern(d, { gesten = {}, rpc, karte, akteur, buero, bueroProfile } = {}) {
  if (!speicherAn(karte)) return { lief: false, grund: "aus" };
  if (nichtBuero(akteur, { karte, bueroProfile })) return { ...NICHT_BUERO };
  if (ohneRecht(buero)) return { lief: false, grund: "kein_recht" };
  const z = zumSpeichern(d, gesten);
  if (!z.ok) return { lief: false, grund: "ungueltig", fehler: z.fehler };
  if (typeof rpc !== "function") return { lief: false, grund: "ohne_rpc" };
  const r = await rpc("zwilling_entscheidung_speichern", z.zeile);
  return serverFehler(r) ? { lief: false, grund: "server", code: r ? r.code || "" : "" } : { lief: true, dossier: r };
}

/**
 * Décide : la variante passe par l'exécuteur de la Vernetzung, puis le serveur note le choix et l'ordre.
 * @param gespeichert  le dossier tel que le serveur l'a rendu (dossierSpeichern / dossierLesen)
 * @param deps { handeln: stufeHandeln (Vernetzung, ausfuehren.js), rpc, ctx, karte, relesen (G7), nein (deux onglets) }
 * @returns { lief, wirkung?, auftrag?, dossier?, grund? }
 */
export async function entscheiden(gespeichert, optionId, { handeln, rpc, ctx = {}, karte, relesen, nein, akteur, buero, bueroProfile } = {}) {
  if (!speicherAn(karte)) return { lief: false, grund: "aus" };
  if (nichtBuero(akteur, { karte, bueroProfile })) return { ...NICHT_BUERO };   // avant `handeln` : aucun ordre de la Vernetzung pour un compte hors bureau
  if (ohneRecht(buero)) return { lief: false, grund: "kein_recht" };
  if (!gespeichert || !Array.isArray(gespeichert.optionen)) return { lief: false, grund: "ohne_dossier" };
  const o = gespeichert.optionen.find((x) => x && x.id === optionId);
  if (!o) return { lief: false, grund: "option_unbekannt" };
  if (istLohn(o)) return { lief: false, grund: "lohn" };
  if (!o.geste) return { lief: false, grund: "ohne_geste" };
  if (typeof handeln !== "function" || typeof rpc !== "function") return { lief: false, grund: "ohne_hand" };
  const schluessel = auftragSchluessel(gespeichert.id, o.id);
  if (vorpruefungAn(karte)) {   // G7 (clé AN seulement) : relire les sources juste avant ; écart ou source non lue → aucun ordre
    const v = await vorpruefen(gespeichert, { relesen, rpc, karte, akteur, buero });
    if (!v.lief || !v.gueltig) return { lief: false, grund: "neu_pruefen", vorpruefung: v };
  }
  const zweiTabs = zweiTabsAn(karte);
  if (zweiTabs) {   // 590000 (clé AN) : relire et réserver le dossier côté serveur AVANT l'ordre de la Vernetzung
    let res;
    try { res = await rpc("zwilling_entscheidung_reservieren", { p_id: gespeichert.id, p_option: o.id }); }
    catch { return { lief: false, grund: "vernetzung" }; }
    if (serverFehler(res)) {
      const code = res ? res.code || "" : "";
      if (code === "40001" || code === "PT409") return { lief: false, grund: "inzwischen_geaendert", text: INZWISCHEN_TEXT, code };   // PT409 : 20261219640000 (plus de 40001 au serveur)
      return code ? { lief: false, grund: "server", code } : { lief: false, grund: "vernetzung" };   // sans code = hors ligne : rien créé
    }
  }
  let h;
  try { h = await handeln({ geste: o.geste, ablauf: o.ablauf, schritt: o.schritt, ctx, schluessel, ausgeloestVon: "v2_dossier" }); }
  catch { return { lief: false, grund: "vernetzung" }; }
  if (!h || !h.lief) return { lief: false, grund: "vernetzung", vernetzung: h ? h.grund || "" : "" };
  const wirkung = WIRKUNGEN.includes(h.effekt) ? h.effekt : null;
  if (!wirkung) return { lief: false, grund: "vernetzung" };
  const auftragId = h.auftrag && h.auftrag.id ? h.auftrag.id : null;
  if (!["nichts", "signal"].includes(wirkung) && (!auftragId || h.auftrag.schluessel !== schluessel)) return { lief: false, grund: "vernetzung" };
  const r = await rpc("zwilling_entscheidung_entscheiden", { p_id: gespeichert.id, p_option: o.id, p_effekt: wirkung,
    p_auftrag_id: ["nichts", "signal"].includes(wirkung) ? null : auftragId });
  if (serverFehler(r)) {
    const code = r ? r.code || "" : "";
    // 590000 (clé AN) : refus NET du serveur (pas une panne réseau) → l'ordre que l'on vient de poser est retiré (« Nein »)
    if (zweiTabs && code && auftragId && typeof nein === "function") {
      let weg = false;
      try { const n = await nein(h.auftrag, "Entscheidung inzwischen geändert"); weg = !!(n && n.lief); } catch { weg = false; }
      return { lief: false, grund: "inzwischen_geaendert", text: INZWISCHEN_TEXT, code, wirkung, auftrag: h.auftrag || null, auftragZurueckgenommen: weg };
    }
    return { lief: false, grund: "server", code, wirkung, auftrag: h.auftrag || null };
  }
  return { lief: true, wirkung, auftrag: h.auftrag || null, dossier: r };
}

/** Abandonne un dossier non décidé, sans effet métier. */
export async function verwerfen(gespeichert, grund = "", { rpc, karte, akteur, buero, bueroProfile } = {}) {
  if (!speicherAn(karte)) return { lief: false, grund: "aus" };
  if (nichtBuero(akteur, { karte, bueroProfile })) return { ...NICHT_BUERO };
  if (ohneRecht(buero)) return { lief: false, grund: "kein_recht" };
  if (!gespeichert || typeof rpc !== "function") return { lief: false, grund: "ohne_rpc" };
  const r = await rpc("zwilling_entscheidung_verwerfen", { p_id: gespeichert.id, p_grund: txt(grund) || null });
  return serverFehler(r) ? { lief: false, grund: "server", code: r ? r.code || "" : "" } : { lief: true, dossier: r };
}

/** Lit un dossier (id) ou les derniers, avec l'état de l'ordre lu à la source. */
export async function dossierLesen(id = null, { rpc, karte, akteur, buero, bueroProfile } = {}) {
  if (!speicherAn(karte)) return { lief: false, grund: "aus" };
  if (nichtBuero(akteur, { karte, bueroProfile })) return { lief: true, dossiers: [], grund: "nicht_buero" };
  if (ohneRecht(buero)) return { lief: false, grund: "kein_recht" };
  if (typeof rpc !== "function") return { lief: false, grund: "ohne_rpc" };
  const r = await rpc("zwilling_entscheidungen_lesen", { p_id: id });
  return Array.isArray(r) ? { lief: true, dossiers: r } : { lief: false, grund: "server", code: r ? r.code || "" : "" };
}

/** Ce que le dossier dit de son exécution (allemand) — l'état vient de l'ordre de la Vernetzung, jamais d'une copie. */
const AUFTRAG_TEXT = Object.freeze({
  vorschlag: "Vorschlag (keine Schreibung)", wartet_ja: "Wartet auf Ja", einspruch_frist: "Einspruchsfrist läuft",
  faellig: "Fällig", ausgefuehrt: "Ausgeführt", fehler: "Fehler bei der Ausführung", abgelehnt: "Abgelehnt", einspruch: "Einspruch",
  rueckgaengig: "Rückgängig gemacht", verworfen: "Verworfen",
});
export function ausfuehrungText(gespeichert) {
  if (!gespeichert) return "nicht gelesen";
  if (gespeichert.phase === "verworfen") return "Verworfen (ohne Wirkung)";
  if (gespeichert.phase !== "entschieden") return "Noch nicht entschieden";
  if (gespeichert.effekt === "nichts") return "Entschieden: keine Wirkung (Stufe 0)";
  if (gespeichert.effekt === "signal") return "Entschieden: nur Hinweis (Stufe 1)";
  const a = gespeichert.auftrag;
  return a && AUFTRAG_TEXT[a.status] ? AUFTRAG_TEXT[a.status] : "nicht gelesen";
}

/**
 * Le dernier dossier stocké pour un objet (ex. le verdict.id d'un cas mis dans mandat.objekt) : lecture seule, sans
 * paramètre serveur neuf — parmi les 200 derniers que rend zwilling_entscheidungen_lesen. Plus ancien : { lief: true,
 * dossier: null } (l'écran dit « nicht gelesen »). → { lief, dossier?, grund? }
 */
export async function letzterDossierFuer(objekt, { rpc, karte, akteur, buero, bueroProfile } = {}) {
  const o = txt(objekt);
  if (!speicherAn(karte)) return { lief: false, grund: "aus" };
  if (ohneRecht(buero)) return { lief: false, grund: "kein_recht" };
  if (!o) return { lief: false, grund: "ohne_objekt" };
  const r = await dossierLesen(null, { rpc, karte, akteur, bueroProfile });
  if (!r.lief) return r;
  const treffer = r.dossiers.filter((d) => d && txt(d.objekt) === o)
    .sort((a, b) => String(b.erstellt_am || "").localeCompare(String(a.erstellt_am || "")) || String(b.id).localeCompare(String(a.id)));
  return { lief: true, dossier: treffer[0] || null };
}

// ------------------------------------------------------------
//  AUDIT §19 G3 (18.12, clé v2audit:g3_messung_1218, AUS) — la mesure du résultat d'une décision exécutée (migration
//  20261218540100) : population, période, résultat, source (zeit/vertraege.js pruefeMessung). Ajoutée, jamais réécrite.
// ------------------------------------------------------------
export const MESSUNG_SCHALTER = "v2audit:g3_messung_1218";
export function messungAn(karte = schalterAn) {
  try { return speicherAn(karte) && karte(MESSUNG_SCHALTER) === true; } catch { return false; }
}
const MESS_FELDER = Object.freeze(["population", "referenzzeit", "ergebnis", "quelle"]);
/** Enregistre une observation pour un dossier décidé et exécuté. → { lief, messung?, grund?, fehlt? } */
export async function messungErfassen(gespeichert, m = {}, { rpc, karte, akteur, buero, bueroProfile } = {}) {
  if (!messungAn(karte)) return { lief: false, grund: "aus" };
  if (nichtBuero(akteur, { karte, bueroProfile })) return { ...NICHT_BUERO };
  if (ohneRecht(buero)) return { lief: false, grund: "kein_recht" };
  if (!gespeichert || !gespeichert.id || typeof rpc !== "function") return { lief: false, grund: "ohne_rpc" };
  const fehlt = MESS_FELDER.filter((k) => !txt(m[k]) || txt(m[k]).length > 300);
  if (fehlt.length) return { lief: false, grund: "ungueltig", fehlt };
  const r = await rpc("zwilling_entscheidung_messen", { p_id: gespeichert.id, p_population: txt(m.population), p_referenzzeit: txt(m.referenzzeit),
    p_ergebnis: txt(m.ergebnis), p_quelle: txt(m.quelle) });
  return serverFehler(r) ? { lief: false, grund: "server", code: r ? r.code || "" : "" } : { lief: true, messung: r };
}
/** Les observations de ces dossiers, groupées par id. → { lief, je?: { [id]: Messung[] }, grund? } */
export async function messungenLesen(ids = [], { rpc, karte, akteur, buero, bueroProfile } = {}) {
  if (!messungAn(karte)) return { lief: false, grund: "aus" };
  if (nichtBuero(akteur, { karte, bueroProfile })) return { lief: true, je: {}, grund: "nicht_buero" };
  if (ohneRecht(buero)) return { lief: false, grund: "kein_recht" };
  if (typeof rpc !== "function") return { lief: false, grund: "ohne_rpc" };
  const l = [...new Set((Array.isArray(ids) ? ids : []).map(txt).filter(Boolean))].slice(0, 200);
  if (!l.length) return { lief: true, je: {} };
  const r = await rpc("zwilling_entscheidung_messungen_lesen", { p_ids: l });
  if (!Array.isArray(r)) return { lief: false, grund: "server", code: r ? r.code || "" : "" };
  const je = {};
  for (const x of r) if (x && x.entscheidung_id) (je[x.entscheidung_id] = je[x.entscheidung_id] || []).push(x);
  return { lief: true, je };
}

// ---------- lot G7 (18.12, AUDIT-16 relu par V2-RACCORD ; concept 14.3/16.4/16.8, v2/ausfuehrung/vorpruefung.js vorAnwendung) ----------
// Juste avant d'exécuter, l'appelant relit les sources du diagnostic (`relesen(gespeichert)` → { quelle: version }) ; le serveur
// compare aux versions stockées (diagnose.versionen) et note la relecture. Écart, source non lue ou diagnostic sans version →
// « neu_pruefen » : nouvel accord, AUCUN ordre de la Vernetzung n'est posé. Le serveur refuse aussi entscheiden sans relecture
// valide de moins de 15 minutes (migration 20261218540200). Clé AUS : entscheiden fait exactement ce qu'il faisait.
export const VORPRUEFUNG_SCHALTER = "v2audit:g7_vorpruefung_1218";
export function vorpruefungAn(karte = schalterAn) {
  try { return speicherAn(karte) && karte(VORPRUEFUNG_SCHALTER) === true; } catch { return false; }
}

/** Relit les sources et demande au serveur si le dossier est encore valable. → { lief, gueltig?, geaendert?, nichtGelesen?, grund? } */
export async function vorpruefen(gespeichert, { relesen, rpc, karte, akteur, buero, bueroProfile } = {}) {
  if (!vorpruefungAn(karte)) return { lief: false, grund: "aus" };
  if (nichtBuero(akteur, { karte, bueroProfile })) return { ...NICHT_BUERO };
  if (ohneRecht(buero)) return { lief: false, grund: "kein_recht" };
  if (!gespeichert || !txt(gespeichert.id)) return { lief: false, grund: "ohne_dossier" };
  if (typeof relesen !== "function" || typeof rpc !== "function") return { lief: false, grund: "ohne_lesung" };
  let gelesen;
  try { gelesen = await relesen(gespeichert); } catch { return { lief: false, grund: "nicht_gelesen" }; }
  if (!gelesen || typeof gelesen !== "object" || Array.isArray(gelesen)) return { lief: false, grund: "nicht_gelesen" };
  const flach = Object.fromEntries(Object.entries(gelesen).map(([k, v]) => [k, v == null ? null : String(v)]));
  if (verboteneSchluessel(flach, wohnortAn(karte))) return { lief: false, grund: "ungueltig", fehler: "Lohn, Abwesenheitsgrund oder Wohnort ist tabu" };
  const r = await rpc("zwilling_entscheidung_vorpruefen", { p_id: gespeichert.id, p_relesen: flach });
  if (serverFehler(r)) return { lief: false, grund: "server", code: r ? r.code || "" : "" };
  return { lief: true, gueltig: r.gueltig === true, geaendert: Array.isArray(r.geaendert) ? r.geaendert : [],
    nichtGelesen: Array.isArray(r.nicht_gelesen) ? r.nicht_gelesen : [], ohneQuellen: r.ohne_quellen === true };
}

/** Phrase allemande pour un refus « neu_pruefen » (aucun montant, aucun nom). */
export function neuPruefenText(v) {
  if (!v || !v.lief) return "Quellen nicht gelesen: erst neu lesen, dann neu freigeben.";
  if (v.ohneQuellen) return "Die Diagnose nennt keine Quelle: neue Freigabe nötig.";
  const teile = [];
  if (v.geaendert.length) teile.push(`geändert: ${v.geaendert.map((g) => g.quelle).join(", ")}`);
  if (v.nichtGelesen.length) teile.push(`nicht gelesen: ${v.nichtGelesen.join(", ")}`);
  return teile.length ? `Seit der Diagnose ${teile.join("; ")}. Neue Freigabe nötig.` : "Quellen unverändert.";
}

// ---------- deux onglets (18.12, relecture compte 2 F48 (3), docs/plan-1217/audit/ZWEI-TABS-C1.md ; migration 20261218590000) ----------
// Clé AN : entscheiden réserve l'option au serveur (« for update », dossier encore « gespeichert », aucune AUTRE option réservée)
// AVANT l'ordre de la Vernetzung ; si le serveur refuse ensuite, l'ordre posé est retiré par `nein` (neinSagen de la Vernetzung,
// injecté). L'onglet resté sur l'écran d'avant lit « Inzwischen geändert — bitte neu laden. ». Clé AUS : rien de cela, même sortie.
export const ZWEI_TABS_SCHALTER = "fix:v2_dossier_zwei_tabs_1218";
export const INZWISCHEN_TEXT = "Inzwischen geändert — bitte neu laden.";
export function zweiTabsAn(karte = schalterAn) {
  try { return speicherAn(karte) && karte(ZWEI_TABS_SCHALTER) === true; } catch { return false; }
}

// ---------- LOT 12 (compte 3, 20.12.2026) · concept §16.2 — décision → opération → quantité → preuve économique ----------
// Clé concept:v2_dossier_statistik_1220 (AUS) : rien n'est appelé, { lief: false, grund: "aus" }. AN : lecture des références
// stockées (zwilling_entscheidung_bezuege_lesen — migration ÉCRITE SEULEMENT, BESOIN COORD2 : docs/plan-1217/compte3/besoins/
// concept-v2-dossier-statistik-1220.sql). Tant qu'elle n'est pas posée : 42883 / PGRST202 → { grund: "fehlt" }, l'écran dit
// « nicht verknüpft ». Aucun montant n'est lu (le serveur ne rend que l'état de la ligne Statistik et du LN).
export const STATISTIK_SCHALTER = "concept:v2_dossier_statistik_1220";
export function statistikAn(karte = schalterAn) {
  try { return speicherAn(karte) && karte(STATISTIK_SCHALTER) === true; } catch { return false; }
}
const FEHLT_CODE = new Set(["42883", "PGRST202"]);
/** Les références des dossiers `ids` → { lief, je: { [id]: [bezug] } } | { lief: false, grund } ; une seule lecture, indexée. */
export async function bezuegeLesen(ids = [], { rpc, karte, akteur, buero, bueroProfile } = {}) {
  if (!statistikAn(karte)) return { lief: false, grund: "aus" };
  if (nichtBuero(akteur, { karte, bueroProfile })) return { lief: true, je: {}, grund: "nicht_buero" };
  if (ohneRecht(buero)) return { lief: false, grund: "kein_recht" };
  if (typeof rpc !== "function") return { lief: false, grund: "ohne_rpc" };
  const l = [...new Set((Array.isArray(ids) ? ids : []).map(txt).filter(Boolean))].slice(0, 200);
  if (!l.length) return { lief: true, je: {} };
  let r;
  try { r = await rpc("zwilling_entscheidung_bezuege_lesen", { p_ids: l }); } catch (e) { r = { fehler: true, code: String((e && e.code) || "") }; }
  if (!Array.isArray(r)) { const code = r ? String(r.code || "") : ""; return { lief: false, grund: FEHLT_CODE.has(code) ? "fehlt" : "server", code }; }
  const je = {};
  for (const x of r) if (x && x.entscheidung_id) (je[x.entscheidung_id] = je[x.entscheidung_id] || []).push(x);
  return { lief: true, je };
}
