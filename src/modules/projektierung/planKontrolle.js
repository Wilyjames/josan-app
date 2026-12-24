// ============================================================
//  PROJEKTIERUNG · LE CONTRÔLE DE LA PLANIFICATION PAR LE SICHERUNGSPLAN
//  (calcul pur)
//
//  Ordre du propriétaire, 16.11.2026 : « chaque planification commence par le
//  SiPla. Et il doit y avoir un système qui contrôle si la planification faite
//  par le planificateur respecte les conditions du SiPla. »
//
//  Ce fichier ne recalcule rien : il RANGE ce que les juges du module disent
//  déjà d'une Schicht, thème par thème, et en tire un verdict.
//    · bindung()          (wochenplanBindung.js) : validité, heures 1.4,
//                         état du dossier, Betra, km / voie / lieu, et le
//                         personnel (besetzungPruefen, besetzung.js) ;
//    · bedarfVon()        (bedarf.js) : le matériel que le plan exige ;
//    · artikelFuerPosition (bedarfLager.js, le juge de lagerAbgleich) : quelle
//                         ligne de matériel de la Schicht désigne une position.
//
//  Trois espèces de ligne, jamais mélangées :
//    abweichung  un écart établi par les données ;
//    hinweis     ce qui ne se décide pas d'ici (dont « nicht eingetragen ») ;
//    ok          ce qui a été vérifié et tient (pour que le vert se lise).
//
//  Le verdict :
//    abweichung  au moins une ligne « abweichung » ;
//    offen       sinon, un contrôle requis n'a pas pu se faire (OFFEN_CODES) ;
//    entspricht  sinon. Ce qui n'a pas été jugé ici et n'empêche pas le
//                verdict (VORBEHALT_CODES) l'accompagne en « vorbehalte ».
//  Les phrases : hinweisTextKontrolle.js.
// ============================================================
import { STUFE, arbeitszeiten, bindung, planOrt, schichtOrt } from "./wochenplanBindung.js";
import { schichtSchluessel } from "./wochenplan.js";
import { ROLLEN_CODES } from "./besetzung.js";
import { materialGesamt } from "./bedarfGesamt.js";
import { artikelFuerPosition } from "./bedarfLager.js";
import { modellMitKorrekturen, planVon } from "./dossier.js";
import { einheitFamilie } from "../material/materialName.js";
import { mengeZahl } from "../material/logic.js";
import { istAtws } from "../../lib/atws.js";
import { funktionsLabel } from "../../lib/funktionen.js";
import { dayDate, isoDay } from "../../lib/dates.js";

export const OK = "ok";
export { STUFE };

/** Les thèmes, dans l'ordre de l'écran. */
export const THEMEN = Object.freeze(["gueltigkeit", "arbeitszeit", "zustand", "personal", "material", "ort"]);

/** Le thème de chaque constat de la liaison (wochenplanBindung.js, besetzung.js). */
const THEMA_VON = Object.freeze({
  schicht_vor_geltung: "gueltigkeit", schicht_nach_geltung: "gueltigkeit", schicht_beginn_vor_inkrafttreten: "gueltigkeit",
  schicht_ende_nach_ausserkrafttreten: "gueltigkeit", randtag_ohne_schichtzeit: "gueltigkeit", geltung_unbekannt: "gueltigkeit",
  plan_abgelaufen: "gueltigkeit", plan_laeuft_ab: "gueltigkeit", schicht_entfaellt: "gueltigkeit",
  schichtzeit_fehlt: "arbeitszeit", schicht_ausserhalb_arbeitszeit: "arbeitszeit", schicht_an_feiertag: "arbeitszeit", schicht_ueberragt_arbeitszeit: "arbeitszeit",
  schicht_ausserhalb_tageszeit_des_plans: "arbeitszeit", arbeitszeit_nicht_lesbar: "arbeitszeit",
  dossier_nicht_geprueft_schicht_steht_an: "zustand", dossier_nicht_geprueft: "zustand", schicht_lief_ohne_gepruefte_projektierung: "zustand",
  kurzfassung_erst_nach_pruefung: "zustand",
  betra_weicht_ab: "ort", plan_ohne_betra: "ort", km_ausserhalb_plan: "ort", gleis_nicht_im_plan: "ort", ort_nicht_wiedergefunden: "ort",
  mehrere_sipla_in_schicht: "ort",
});

/** Sans ces contrôles, le verdict ne se prononce pas. */
export const OFFEN_CODES = Object.freeze([
  "geltung_unbekannt", "randtag_ohne_schichtzeit", "schichtzeit_fehlt", "datum_der_schicht_fehlt",
  "material_mehrdeutig", "material_einheit_passt_nicht", "material_menge_fehlt", "rolle_nicht_eingetragen",
]);
/** Les écarts qui tiennent au registre des qualifications, pas à la planification elle-même. */
export const NACHWEIS_CODES = Object.freeze(["person_ohne_qualifikation", "person_nachweis_abgelaufen"]);
/** Ce qui n'a pas été jugé ici, sans empêcher le verdict : dit à côté du vert. */
export const VORBEHALT_CODES = Object.freeze([
  "qualis_nicht_gelesen", "material_nicht_eingetragen", "material_nicht_gelesen", "material_atws_pauschal", "material_soll_offen",
  "arbeitszeit_nicht_lesbar", "arbeitszeit_nicht_im_plan", "rolle_offen", "personal_sonder_offen",
  // Une Schicht passée : personnel et matériel ne sont plus jugés.
  "schicht_vergangen",
]);

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const plie = (s) => String(s == null ? "" : s).trim().toLowerCase().replace(/\s+/g, " ");
const rund2 = (x) => Math.round(x * 100) / 100;
/** La qualification qu'un rôle exige : la fonction du Wochenplan qui le tient (« 425 WS HFE »). */
export const qualifikationVon = (rolle) => (ROLLEN_CODES[rolle] || []).map((c) => funktionsLabel(c) || c).join(" / ");

// ============================================================
//  LE MATÉRIEL : le Soll de la Projektierung contre les lignes de la Schicht
// ============================================================

/**
 * Les lignes de matériel d'une Schicht : celles du Kasten pour ce jour
 * (`block.mat`, une ligne { tag, artikelId, name, menge, einheit }).
 * `null` quand le Kasten n'est pas lu. `bleibtLiegen` : le matériel reste posé d'une Schicht à l'autre (réglage du
 * dossier) ; ce qu'un jour d'avant du même Kasten a sorti est donc encore là, et chaque article vaut son plus gros jour.
 */
export function materialDerSchicht(weeks, s, { bleibtLiegen = false } = {}) {
  const b = weeks && weeks[s.wi] && weeks[s.wi].blocks && weeks[s.wi].blocks[s.bi];
  if (!b || !Array.isArray(b.mat)) return null;
  const tagVon = (m) => +(m.tag ?? 0);
  if (!bleibtLiegen) return b.mat.filter((m) => m && tagVon(m) === s.tag);
  const jeArtikel = new Map();
  for (const m of b.mat) {
    if (!m || tagVon(m) > s.tag) continue;
    const k = plie(m.name);
    if (!jeArtikel.has(k)) jeArtikel.set(k, new Map());
    const tage = jeArtikel.get(k);
    tage.set(tagVon(m), [...(tage.get(tagVon(m)) || []), m]);
  }
  const summe = (zeilen) => zeilen.reduce((n, m) => n + (mengeZahl(m.menge) || 0), 0);
  return [...jeArtikel.values()].flatMap((tage) => [...tage.entries()].sort((x, y) => summe(y[1]) - summe(x[1]) || y[0] - x[0])[0][1]);
}

/**
 * Le Soll du matériel (bedarf.js) contre les lignes de la Schicht. Chaque
 * position cherche SA ligne par le juge du Lager (artikelFuerPosition) ; une
 * ligne déjà prise par une position précédente n'est pas comptée deux fois.
 * @param {object} liste  rendu par bedarf.js `bedarfVon()`
 * @param {Array|null} mat  lignes du jour ; null = pas lu
 * @returns {Array<{code, stufe, …}>}
 */
export function materialGegenSchicht(liste, mat) {
  const positionen = ((liste && liste.positionen) || []).filter((p) => !p.mass && !p.person);
  if (!positionen.length) return [{ code: "material_kein_soll", stufe: STUFE.HINWEIS }];
  if (mat == null) return [{ code: "material_nicht_gelesen", stufe: STUFE.HINWEIS }];
  if (!mat.length) return [{ code: "material_nicht_eingetragen", stufe: STUFE.HINWEIS, anzahl: positionen.length }];
  // Les lignes du jour, une par nom (deux lignes du même article s'additionnent).
  const jeName = new Map();
  for (const m of mat) {
    const name = String((m && m.name) || "").trim();
    if (!name) continue;
    const k = plie(name);
    const e = jeName.get(k) || { id: `zeile:${k}`, name, einheit: String(m.einheit || "").trim(), menge: 0, ohneMenge: false, atws: false };
    const n = mengeZahl(m.menge);
    if (istZahl(n)) e.menge = rund2(e.menge + n); else e.ohneMenge = true;
    if (istAtws(m)) e.atws = true;
    jeName.set(k, e);
  }
  const inventar = [...jeName.values()];
  const atwsPauschal = inventar.some((a) => a.atws);
  const verbraucht = new Map();
  const aus = [];
  const sollOffen = [];
  for (const p of positionen) {
    const basis = { position: p.bezeichnung, einheit: p.einheit, soll: p.menge };
    if (p.menge == null) { sollOffen.push(p.bezeichnung); continue; }
    const t = artikelFuerPosition(p, inventar);
    if (t.artikel) {
      const a = t.artikel;
      if (a.einheit && einheitFamilie(a.einheit) !== einheitFamilie(p.einheit)) { aus.push({ code: "material_einheit_passt_nicht", stufe: STUFE.HINWEIS, ...basis, zeile: a.name, zeileEinheit: a.einheit }); continue; }
      if (a.ohneMenge && !a.menge) { aus.push({ code: "material_menge_fehlt", stufe: STUFE.HINWEIS, ...basis, zeile: a.name }); continue; }
      const frei = rund2(Math.max(0, a.menge - (verbraucht.get(a.id) || 0)));
      const ist = Math.min(frei, p.menge);
      verbraucht.set(a.id, rund2((verbraucht.get(a.id) || 0) + ist));
      if (ist < p.menge) aus.push({ code: "material_fehlt", stufe: STUFE.ABWEICHUNG, ...basis, ist, fehlt: rund2(p.menge - ist), zeile: a.name });
      else aus.push({ code: "material_gedeckt", stufe: OK, ...basis, ist, zeile: a.name });
      continue;
    }
    if (t.kandidaten.length > 1) { aus.push({ code: "material_mehrdeutig", stufe: STUFE.HINWEIS, ...basis, zeilen: t.kandidaten.map((a) => a.name) }); continue; }
    // La maison compte l'ATWS au mètre : une ligne « ATWS » ne dit pas ses pièces.
    if (p.familie === "warnsystem" && atwsPauschal) { aus.push({ code: "material_atws_pauschal", stufe: STUFE.HINWEIS, ...basis }); continue; }
    aus.push({ code: "material_fehlt", stufe: STUFE.ABWEICHUNG, ...basis, ist: 0, fehlt: p.menge });
  }
  if (sollOffen.length) aus.push({ code: "material_soll_offen", stufe: STUFE.HINWEIS, positionen: sollOffen });
  return aus;
}

// ============================================================
//  LE PERSONNEL : par rôle, Soll / Ist, et le titre de chaque personne
// ============================================================

/** Ce que besetzungPruefen() dit, en lignes : rôles, personnes, puis le reste. */
function personalZeilen(s, bedarf) {
  const aus = [];
  if (s.entfaellt) return aus;
  if (!s.besetzung) {
    if (s.vergangen) aus.push({ code: "schicht_vergangen", stufe: STUFE.HINWEIS, datum: s.datum });
    return aus;
  }
  if (!bedarf.rollen.length) aus.push({ code: "kein_personal_aus_plan", stufe: STUFE.HINWEIS });
  // Une Schicht où rien n'est encore posé ne s'écarte pas du plan : elle n'est
  // pas encore planifiée. Ce qui manque se dit, en Hinweis, et le verdict reste ouvert.
  const leer = s.besetzung.befunde.some((f) => f.code === "kein_personal_gesetzt");
  for (const z of s.besetzung.zeilen) {
    const werte = { rolle: z.rolle, soll: z.soll, ist: z.ist, mindestens: z.mindestens, qualifikation: qualifikationVon(z.rolle) };
    if (z.status === "fehlt" && leer) aus.push({ code: "rolle_nicht_eingetragen", stufe: STUFE.HINWEIS, ...werte, fehlt: z.fehlt });
    else if (z.status === "fehlt") aus.push({ code: "rolle_fehlt", stufe: STUFE.ABWEICHUNG, ...werte, fehlt: z.fehlt });
    else if (z.status === "offen") aus.push({ code: "rolle_offen", stufe: STUFE.HINWEIS, ...werte });
    else aus.push({ code: "rolle_gedeckt", stufe: OK, ...werte });
    for (const p of z.personen) {
      const pw = { rolle: z.rolle, name: p.name, funktion: p.alsFunktion };
      if (p.qualifikation === "ja") aus.push({ code: "person_qualifiziert", stufe: OK, ...pw, schein: p.schein && p.schein.name, ablauf: p.schein && p.schein.ablauf });
      else if (p.qualifikation === "abgelaufen") aus.push({ code: "person_nachweis_abgelaufen", stufe: STUFE.ABWEICHUNG, ...pw, schein: p.schein && p.schein.name, ablauf: p.schein && p.schein.ablauf });
      // Le registre est lu et ne porte aucun titre pour cette fonction : écart établi.
      else if (p.qualifikation === "fehlt") aus.push({ code: "person_ohne_qualifikation", stufe: STUFE.ABWEICHUNG, ...pw });
      else aus.push({ code: "person_gesetzt", stufe: OK, ...pw });
    }
  }
  const schonGesagt = new Set(["besetzung_fehlt", "qualifikation_abgelaufen", "qualifikation_nicht_hinterlegt"]);
  for (const f of s.besetzung.befunde) if (!schonGesagt.has(f.code)) aus.push({ ...f });
  return aus;
}

// ============================================================
//  LIEU ET BETRA : ce qui tient, et ce que la Schicht ne dit pas
// ============================================================
function ortZeilen(s, k) {
  const aus = [];
  const befundCodes = new Set(s.befunde.map((b) => b.code));
  const betraSchicht = String((s.z && s.z.betra) || "").trim();
  if (k.betra && !betraSchicht) aus.push({ code: "betra_nicht_eingetragen", stufe: STUFE.HINWEIS, plan: k.betra });
  else if (k.betra && betraSchicht && !befundCodes.has("betra_weicht_ab")) aus.push({ code: "betra_passt", stufe: OK, schicht: betraSchicht });
  const ort = schichtOrt(s);
  if (!ort.km.length && !ort.gleise.length) aus.push({ code: "km_gleis_nicht_eingetragen", stufe: STUFE.HINWEIS, plan: k.ort.text });
  else if (!befundCodes.has("km_ausserhalb_plan") && !befundCodes.has("gleis_nicht_im_plan")) {
    aus.push({ code: "km_gleis_passt", stufe: OK, km: [...new Set(ort.km)], gleise: ort.gleise });
  }
  return aus;
}

const GEPRUEFT = new Set(["geprueft", "exportiert"]);

/** Le contrôle d'UNE Schicht de la liaison `b`. */
function kontrolleVon(b, s, k) {
  const themen = Object.fromEntries(THEMEN.map((t) => [t, []]));
  const setze = (thema, z) => themen[thema].push(z);
  const personal = new Set(["besetzung_fehlt", "qualifikation_abgelaufen", "qualifikation_nicht_hinterlegt"]);
  // ① ce que la liaison a constaté, hors personnel (repris ci-dessous dans sa forme par rôle)
  for (const f of s.befunde) {
    if (personal.has(f.code) || (s.besetzung && s.besetzung.befunde.includes(f))) continue;
    setze(THEMA_VON[f.code] || "ort", { ...f });
  }
  // ② ce qui vaut pour tout le dossier
  for (const h of b.hinweise) {
    if (h.code === "keine_schicht_im_wochenplan") continue;
    // L'expiration du plan ne juge pas une Schicht déjà passée ou annulée.
    if ((s.vergangen || s.entfaellt) && (h.code === "plan_abgelaufen" || h.code === "plan_laeuft_ab")) continue;
    if (THEMA_VON[h.code]) setze(THEMA_VON[h.code], { ...h });
    else setze("personal", { ...h });
  }
  // ③ ce qui tient, pour que le vert se lise
  if (s.lage === "innerhalb" && !themen.gueltigkeit.some((z) => z.stufe === STUFE.ABWEICHUNG)) setze("gueltigkeit", { code: "in_geltung", stufe: OK, von: b.geltung.von, bis: b.geltung.bis });
  if (k.zeiten.fenster.length && s.von && s.bis && !themen.arbeitszeit.length && s.lage !== "vor" && s.lage !== "nach") {
    setze("arbeitszeit", { code: "in_arbeitszeit", stufe: OK, schicht: `${s.von}–${s.bis}`, plan: k.zeiten.fenster.map((f) => f.text).join(" · ") });
  }
  if (!k.zeiten.fenster.length && !k.zeiten.unlesbar.length) setze("arbeitszeit", { code: "arbeitszeit_nicht_im_plan", stufe: STUFE.HINWEIS });
  if (GEPRUEFT.has(b.zustand)) setze("zustand", { code: "dossier_geprueft", stufe: OK });
  for (const z of personalZeilen(s, b.bedarf)) setze("personal", z);
  // Des personnes que le plan demande hors des rôles du Wochenplan (Bahnübergangsposten) : du personnel, jamais du matériel.
  if (!s.entfaellt && !s.vergangen) for (const p of k.material.positionen.filter((x) => x.person)) setze("personal", { code: "personal_sonder_offen", stufe: STUFE.HINWEIS, position: p.bezeichnung, anzahl: p.menge });
  if (!s.entfaellt && !s.vergangen) for (const z of materialGegenSchicht(k.material, s.mat)) setze("material", z);
  for (const z of ortZeilen(s, k)) setze("ort", z);

  const alle = THEMEN.flatMap((t) => themen[t]);
  const zaehler = {
    abweichungen: alle.filter((z) => z.stufe === STUFE.ABWEICHUNG).length,
    hinweise: alle.filter((z) => z.stufe === STUFE.HINWEIS).length,
    ok: alle.filter((z) => z.stufe === OK).length,
    // D'où vient le nombre : écarts par thème, et ceux qui tiennent au registre des qualifications
    // (aucun justificatif valable pour la fonction, ou justificatif échu) — ils se lèvent au registre, pas au Wochenplan.
    jeThema: Object.fromEntries(THEMEN.map((t) => [t, themen[t].filter((z) => z.stufe === STUFE.ABWEICHUNG).length]).filter(([, n]) => n > 0)),
    nachweise: alle.filter((z) => z.stufe === STUFE.ABWEICHUNG && NACHWEIS_CODES.includes(z.code)).length,
  };
  const offen = alle.filter((z) => z.stufe === STUFE.HINWEIS && OFFEN_CODES.includes(z.code)).map((z) => z.code);
  const vorbehalte = [...new Set(alle.filter((z) => VORBEHALT_CODES.includes(z.code)).map((z) => z.code))];
  const urteil = s.entfaellt ? "offen" : zaehler.abweichungen ? "abweichung" : offen.length ? "offen" : "entspricht";
  return {
    urteil, nummer: b.nummer, schluessel: s.schluessel, datum: s.datum, tag: s.tag, uhrzeit: s.uhrzeit, baustelle: s.baustelle,
    vergangen: s.vergangen, entfaellt: s.entfaellt, ziel: s.ziel,
    themen: THEMEN.map((thema) => ({ thema, zeilen: themen[thema] })).filter((t) => t.zeilen.length),
    zaehler, offen: [...new Set(offen)], vorbehalte,
  };
}

/** Ce que les contrôles d'un dossier partagent : la liaison, le matériel exigé. */
function vorbereiten({ dossier, plan, weeks, qualis, stammdaten, haus, heute, parameter }) {
  if (!dossier || !dossier.modell || !dossier.modell.kopf || !dossier.modell.kopf.nummer) return null;
  const rechnung = plan || planVon(dossier, { haus });
  const modell = modellMitKorrekturen(dossier.modell, dossier.korrekturen || {});
  const b = bindung({ dossier, plan: rechnung, weeks: weeks || [], heute, qualis, stammdaten, haus, parameter });
  // Le matériel ENTIER du dossier : plan calculé, Lf-Signalisierung, Feste Absperrung, cas spéciaux.
  const material = materialGesamt(rechnung, { optionen: dossier.optionen || {}, modell, haus });
  const k = { betra: modell.kopf.betra || "", ort: planOrt(modell, rechnung), zeiten: arbeitszeiten(modell), material, modell, plan: rechnung };
  return { b, k };
}

const leer = (code) => ({ urteil: "offen", themen: [{ thema: "gueltigkeit", zeilen: [{ code, stufe: STUFE.HINWEIS }] }], zaehler: { abweichungen: 0, hinweise: 1, ok: 0 }, offen: [code], vorbehalte: [] });

/**
 * Le contrôle d'UNE Schicht contre le Sicherungsplan.
 * @param {object} p
 *   dossier, plan (refait s'il manque), weeks, qualis (null = registre non lu), stammdaten, haus, heute (jour ISO) ;
 *   schicht  { weekTag, bi, tag } ou la clef `schichtSchluessel`.
 * @returns {{urteil:"entspricht"|"abweichung"|"offen", themen:Array<{thema:string, zeilen:Array<{code:string, stufe:string}>}>,
 *   zaehler:{abweichungen:number, hinweise:number, ok:number}, offen:string[], vorbehalte:string[]}}
 */
export function schichtKontrolle({ dossier, plan = null, schicht, weeks = [], qualis = null, stammdaten = null, haus = undefined, heute = null, parameter = {} } = {}) {
  const v = vorbereiten({ dossier, plan, weeks, qualis, stammdaten, haus, heute, parameter });
  if (!v) return leer("kontrolle_ohne_sicherungsplan");
  const ziel = typeof schicht === "string" ? schicht : schicht ? schichtSchluessel(schicht) : null;
  const s = v.b.schichten.find((x) => x.schluessel === ziel);
  if (!s) return leer("schicht_nennt_plan_nicht");
  return kontrolleVon(v.b, { ...s, mat: materialDerSchicht(weeks, s, v.k.material.einstellungen) }, v.k);
}

/**
 * Le contrôle d'ensemble : toutes les Schichten qui citent le plan, chacune
 * avec son verdict, les compteurs, et les Sollvorgaben du plan.
 * Les jours de la Gültigkeit sans Schicht ne sont pas un écart : le
 * Sicherungsplan ne dit pas quels jours on travaille (un Hinweis, au plus).
 */
export function planKontrolle({ dossier, plan = null, weeks = [], qualis = null, stammdaten = null, haus = undefined, heute = null, parameter = {} } = {}) {
  const v = vorbereiten({ dossier, plan, weeks, qualis, stammdaten, haus, heute, parameter });
  if (!v) return { nummer: null, schichten: [], zaehler: { schichten: 0, entsprechen: 0, abweichungen: 0, offen: 0 }, hinweise: [{ code: "kontrolle_ohne_sicherungsplan", stufe: STUFE.HINWEIS }], soll: null };
  const schichten = v.b.schichten.map((s) => kontrolleVon(v.b, { ...s, mat: materialDerSchicht(weeks, s, v.k.material.einstellungen) }, v.k));
  const gezaehlt = schichten.filter((s) => !s.vergangen && !s.entfaellt);
  const hinweise = [];
  const g = v.b.geltung;
  if (g) {
    const belegt = new Set(v.b.schichten.filter((s) => !s.entfaellt).map((s) => s.datum));
    let frei = 0;
    for (let t = new Date(`${g.von}T12:00:00`); isoDay(t) <= g.bis && frei < 400; t = dayDate(t, 1)) if (!belegt.has(isoDay(t))) frei += 1;
    if (frei > 0) hinweise.push({ code: "tage_ohne_schicht", stufe: STUFE.HINWEIS, anzahl: frei });
  }
  if (!v.b.schichten.length) hinweise.push({ code: "keine_schicht_im_wochenplan", stufe: STUFE.HINWEIS });
  return {
    nummer: v.b.nummer, schichten, hinweise, soll: sollAus(v, dossier),
    zaehler: {
      schichten: schichten.length, kommend: gezaehlt.length, vergangen: schichten.filter((s) => s.vergangen).length,
      entsprechen: gezaehlt.filter((s) => s.urteil === "entspricht").length,
      abweichungen: gezaehlt.filter((s) => s.urteil === "abweichung").length,
      offen: gezaehlt.filter((s) => s.urteil === "offen").length,
    },
  };
}

// ============================================================
//  LES SOLLVORGABEN : la planification commence par le SiPla
// ============================================================

/** L'Uhrzeit d'une Schicht tirée de l'Abschnitt 1.4, seulement quand elle se lit sans doute. */
export function uhrzeitAusPlan(zeiten, datum = null) {
  const f = (zeiten && zeiten.fenster) || [];
  if (f.length !== 1) return null;
  const e = f[0];
  if (e.art === "taeglich") return `${e.vonZeit}-${e.bisZeit}`;
  if (e.art === "zeitraum" && e.vonTag === e.bisTag && (!datum || datum === e.vonTag)) return `${e.vonZeit}-${e.bisZeit}`;
  return null;
}

function sollAus(v, dossier) {
  const { b, k } = v;
  const kmText = k.ort.kmKlein == null ? "" : k.ort.kmKlein === k.ort.kmGross ? `km ${String(k.ort.kmKlein).replace(".", ",")}` : `km ${String(k.ort.kmKlein).replace(".", ",")} – ${String(k.ort.kmGross).replace(".", ",")}`;
  const gleise = k.ort.gleise.map((g) => `Gleis ${g}`);
  return {
    nummer: b.nummer, zustand: dossier.zustand, geprueft: b.geprueft, geltung: b.geltung,
    arbeitszeit: { fenster: k.zeiten.fenster.map((f) => f.text), unlesbar: k.zeiten.unlesbar, uhrzeit: uhrzeitAusPlan(k.zeiten) },
    ort: { text: k.ort.text, km: kmText, gleise, adresse: [k.ort.text, kmText, gleise.join(", ")].filter(Boolean).join(" · ") },
    betra: k.betra || "",
    personal: b.bedarf.rollen.map((r) => ({ rolle: r.rolle, anzahl: r.anzahl, offen: r.offen, mindestens: r.mindestens, qualifikation: qualifikationVon(r.rolle), quelle: r.quelle })),
    personalHinweise: b.bedarf.hinweise,
    material: k.material.positionen.filter((p) => !p.mass && !p.person).map((p) => ({ schluessel: p.schluessel, bezeichnung: p.bezeichnung, menge: p.menge, einheit: p.einheit, familie: p.familie })),
    felder: b.vorschlag ? { ...b.vorschlag.felder } : {},
    vorschlagHinweise: b.vorschlag ? b.vorschlag.hinweise : [],
  };
}

/** Les Sollvorgaben seules (sans Wochenplan). */
export function sollvorgaben({ dossier, plan = null, haus = undefined } = {}) {
  const v = vorbereiten({ dossier, plan, weeks: [], qualis: null, stammdaten: null, haus, heute: null, parameter: {} });
  return v ? sollAus(v, dossier) : null;
}

// ============================================================
//  LA SCHICHT DU DÉTAIL : ce que le détail d'une Schicht connaît, en semaine
// ============================================================

/**
 * Une semaine d'un seul Kasten, faite de ce que le détail d'une Schicht
 * connaît (le Wochenplan entier n'y est pas) : le Zusatz, le jour, l'heure,
 * les personnes du jour, le matériel du jour. Rend `{ weeks, schicht }`
 * pour `schichtKontrolle`, ou null sans jour.
 * @param {object} p
 *   z, datum (ISO), tag (0–6), von, bis, titel, adresse (du Kasten) ;
 *   personen  [{ name, funktion, id }] (SchichtDetail : les lignes du jour) ;
 *   mat       lignes { name, menge, einheit } du jour ; null = pas lu ;
 *   status    celui de la Schicht : « Storniert » et « Ausfallschicht » ne se jugent pas.
 */
export function detailWoche({ z, datum, tag = 0, von = "", bis = "", titel = "", adresse = "", personen = [], mat = null, status = "" } = {}) {
  const d = Number(tag);
  if (!/^\d{4}-\d\d-\d\d$/.test(String(datum || "")) || !Number.isInteger(d) || d < 0 || d > 6) return null;
  const montag = dayDate(new Date(`${datum}T12:00:00`), -d);
  const tage = Array.from({ length: 7 }, () => null);
  tage[d] = { uhrzeit: von && bis ? `${von}-${bis}` : "", z: z && typeof z === "object" ? z : {}, status: String(status || ""), sid: "detail" };
  const pers = (Array.isArray(personen) ? personen : []).map((p) => {
    const perDay = Array.from({ length: 7 }, () => null);
    const name = String((p && p.name) || "").trim();
    perDay[d] = { funktion: (p && p.funktion) || "", gemeldet: name, maId: p && p.id && p.id !== name ? String(p.id) : "", abgerechnet: "" };
    return { perDay };
  });
  const block = { addr: String(adresse || ""), titles: Array(7).fill(String(titel || "")), days: tage, pers, mat: Array.isArray(mat) ? mat.map((m) => ({ ...m, tag: d })) : null };
  const weekTag = "detail";
  return { weeks: [{ tag: weekTag, monday: montag, blocks: [block] }], schicht: { weekTag, bi: 0, tag: d } };
}

/**
 * Le matériel d'un jour dans les lignes que le détail reçoit déjà
 * (`planMaterial`, nachweis.js materialAusPlan : { name, artikel, menge, einheit, von, bis }).
 * `null` reste `null` (« nicht gelesen »).
 */
export function materialAmTag(planMaterial, datum) {
  if (!Array.isArray(planMaterial) || !datum) return null;
  return planMaterial.filter((m) => m && (!m.von || m.von <= datum) && (!m.bis || m.bis >= datum))
    .map((m) => ({ name: m.name || m.artikel || "", menge: m.menge, einheit: m.einheit || "" }));
}
