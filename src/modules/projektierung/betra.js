// ============================================================
//  PROJEKTIERUNG · LE PLAN CONFRONTÉ À LA BETRA ET À LA La (calcul pur)
//
//  Un Sicherungsplan ne vit pas seul : la Betra (Betriebs- und Bauanweisung)
//  fixe les Sperrzeiten, les voies fermées et la vitesse admise sur la voie
//  voisine ; la La (Zusammenstellung der vorübergehenden Langsamfahrstellen)
//  fixe les Langsamfahrstellen. Le module calcule avec la vitesse du plan
//  (2.9) ; ce fichier CONTRÔLE le plan contre ces deux documents.
//
//  Il ne change AUCUN calcul : chaque écart ressort comme Hinweis (code),
//  et l'effet d'un écart de vitesse se montre en mètres, avec la formule du
//  module (regeln.js : annaeherungsstrecke, mêmes réglages que le plan).
//
//  Ce qui ne se décide pas (voie de la Betra sans voie du plan, Sperrung
//  sans dates, La sans voie) ressort aussi comme Hinweis : rien n'est deviné.
// ============================================================
import { annaeherungsstrecke, kmZahl } from "./regeln.js";
import { regelwerk } from "./regelwerk.js";

/** D'où viennent les deux documents (cadre ; le numéro du module de la
 *  Richtlinie n'a pas été vérifié, il n'est donc pas cité). */
export const BETRA_QUELLE = Object.freeze({
  betra: "DB InfraGO, Ril 406 (Fahren und Bauen): Betriebs- und Bauanweisung (Betra)",
  la: "DB InfraGO, Ril 406 (Fahren und Bauen): Zusammenstellung der vorübergehenden Langsamfahrstellen (La)",
  as: "DGUV Regel 101-024, Anhang 4.1 bis 4.3 (Annäherungsstrecke, wie regeln.js sie rechnet)",
});

/** Sperrung d'une traite (du début à la fin) ou reprise chaque jour entre deux heures. */
export const SPERR_ART = Object.freeze(["durchgehend", "taeglich"]);

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);
const text = (x) => (typeof x === "string" && x.trim() ? x.trim() : null);
const TAG_MIN = 1440;

/** « 2026-03-10 » ou « 10.03.2026 » → « 2026-03-10 » ; une date qui n'existe pas → null. */
export function isoDatum(wert) {
  const s = String(wert ?? "").trim();
  let m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s);
  let j; let mo; let t;
  if (m) [j, mo, t] = [Number(m[1]), Number(m[2]), Number(m[3])];
  else {
    m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(s);
    if (!m) return null;
    [t, mo, j] = [Number(m[1]), Number(m[2]), Number(m[3])];
  }
  const d = new Date(Date.UTC(j, mo - 1, t));
  if (d.getUTCFullYear() !== j || d.getUTCMonth() !== mo - 1 || d.getUTCDate() !== t) return null;
  return `${String(j).padStart(4, "0")}-${String(mo).padStart(2, "0")}-${String(t).padStart(2, "0")}`;
}

/** « 22:00 », « 22.00 », « 5:30 » → « 22:00 » ; tout le reste → null. */
export function uhrzeit(wert) {
  const m = /^(\d{1,2})[:.](\d\d)$/.exec(String(wert ?? "").trim());
  if (!m) return null;
  const h = Number(m[1]); const mi = Number(m[2]);
  if (h > 24 || mi > 59 || (h === 24 && mi > 0)) return null;
  return `${String(h).padStart(2, "0")}:${m[2]}`;
}

const tagNr = (iso) => Math.round(Date.parse(`${iso}T00:00:00Z`) / 86400000);
const minuten = (zeit) => (zeit ? Number(zeit.slice(0, 2)) * 60 + Number(zeit.slice(3)) : null);
/** Jour de la semaine ISO (1 = lundi … 7 = dimanche) d'un numéro de jour. */
const wochentag = (nr) => ((nr + 3) % 7 + 7) % 7 + 1;

/** Une Betra vide : tout reste à saisir. */
export function betraLeer() {
  return {
    nummer: null, gueltigVon: null, gueltigVonZeit: null, gueltigBis: null, gueltigBisZeit: null,
    sperrungen: [], gleise: [], langsamfahrstellen: [], besonderheiten: null,
  };
}

/**
 * La Betra telle que le calcul la lit : ce qui est gardé au dossier
 * (`optionen.betra`) peut être incomplet ou abîmé, chaque champ est repris
 * seulement s'il a la forme attendue.
 *
 *   sperrungen[]          { gleis, planGleis, art, vonDatum, vonZeit, bisDatum, bisZeit, wochentage }
 *   gleise[]              { gleis, planGleis, vKmh }   — voie qui reste ouverte, vitesse admise
 *   langsamfahrstellen[]  { gleis, planGleis, kmVon, kmBis, vKmh }
 *
 * `gleis` = le nom que la Betra donne à la voie ; `planGleis` = la clé de la
 * voie du plan (« agl1 », « ngl2 ») quand le planificateur l'a désignée.
 */
export function betraNormal(roh) {
  const b = betraLeer();
  if (!roh || typeof roh !== "object") return b;
  const liste = (x) => (Array.isArray(x) ? x.filter((e) => e && typeof e === "object") : []);
  b.nummer = text(roh.nummer);
  b.gueltigVon = isoDatum(roh.gueltigVon); b.gueltigVonZeit = uhrzeit(roh.gueltigVonZeit);
  b.gueltigBis = isoDatum(roh.gueltigBis); b.gueltigBisZeit = uhrzeit(roh.gueltigBisZeit);
  b.besonderheiten = text(roh.besonderheiten);
  // Ce que la lecture d'une Betra de DB InfraGO ajoute (betraLesenDb.js) ne
  // paraît que s'il est là : une Betra saisie à la main garde sa forme courte.
  const spanne4 = (x) => (x && typeof x === "object" && isoDatum(x.vonDatum) && isoDatum(x.bisDatum)
    ? { vonDatum: isoDatum(x.vonDatum), vonZeit: uhrzeit(x.vonZeit), bisDatum: isoDatum(x.bisDatum), bisZeit: uhrzeit(x.bisZeit) } : null);
  if (Number.isInteger(roh.berichtigung) && roh.berichtigung > 0) b.berichtigung = roh.berichtigung;
  if (spanne4(roh.arbeitszeit)) b.arbeitszeit = spanne4(roh.arbeitszeit);
  if (roh.ohneLa === true) b.ohneLa = true;
  if (roh.keineWarnung === true) b.keineWarnung = true;
  if (istZahl(roh.gleisabstandM) && roh.gleisabstandM > 0) b.gleisabstandM = roh.gleisabstandM;
  if (typeof roh.ril100 === "string" && /^[A-Z]{2,5}$/.test(roh.ril100)) b.ril100 = roh.ril100;
  // Le Formbogen Lf 819.1305 (lecture élargie, clé projektierung:lf_abschnitt1) : gardé quand il est là.
  if (roh.formbogen && typeof roh.formbogen === "object") {
    const fb = {};
    for (const k of ["antrag", "strecke", "verortung"]) if (text(roh.formbogen[k])) fb[k] = text(roh.formbogen[k]).slice(0, 120);
    for (const k of ["vKmh", "kennziffer"]) if (istZahl(roh.formbogen[k])) fb[k] = roh.formbogen[k];
    if (Object.keys(fb).length) b.formbogen = fb;
  }
  b.sperrungen = liste(roh.sperrungen).map((s) => ({
    gleis: text(s.gleis), planGleis: text(s.planGleis), art: SPERR_ART.includes(s.art) ? s.art : null,
    vonDatum: isoDatum(s.vonDatum), vonZeit: uhrzeit(s.vonZeit), bisDatum: isoDatum(s.bisDatum), bisZeit: uhrzeit(s.bisZeit),
    wochentage: Array.isArray(s.wochentage) ? [...new Set(s.wochentage.filter((t) => Number.isInteger(t) && t >= 1 && t <= 7))].sort() : [],
    ...(text(s.nr) ? { nr: text(s.nr) } : {}), ...(text(s.bezeichnung) ? { bezeichnung: text(s.bezeichnung) } : {}), ...(text(s.grenzen) ? { grenzen: text(s.grenzen) } : {}),
    ...(kmZahl(s.kmVon) != null && kmZahl(s.kmBis) != null ? { kmVon: kmZahl(s.kmVon), kmBis: kmZahl(s.kmBis) } : {}),
    ...(s.inPausen === true ? { inPausen: true } : {}), ...(s.baugleis === true ? { baugleis: true } : {}), ...(s.uv === true ? { uv: true } : {}),
    ...(s.arbeitszeit === true ? { arbeitszeit: true } : {}),
  }));
  b.gleise = liste(roh.gleise).map((g) => ({ gleis: text(g.gleis), planGleis: text(g.planGleis), vKmh: istZahl(g.vKmh) && g.vKmh > 0 ? g.vKmh : null }));
  b.langsamfahrstellen = liste(roh.langsamfahrstellen).map((l) => ({
    gleis: text(l.gleis), planGleis: text(l.planGleis), kmVon: kmZahl(l.kmVon), kmBis: kmZahl(l.kmBis), vKmh: istZahl(l.vKmh) && l.vKmh > 0 ? l.vKmh : null,
    ...(text(l.richtung) ? { richtung: text(l.richtung) } : {}), ...(text(l.bezeichnung) ? { bezeichnung: text(l.bezeichnung) } : {}),
    // La voie et la gare des signaux (lecture élargie, clé projektierung:lf_abschnitt1) : gardées quand elles sont là.
    ...(text(l.gleisText) ? { gleisText: text(l.gleisText) } : {}), ...(text(l.bahnhof) ? { bahnhof: text(l.bahnhof) } : {}),
    ...(istZahl(l.laengeM) && l.laengeM > 0 ? { laengeM: l.laengeM } : {}), ...(spanne4(l) || {}),
    ...(liste(l.signale).length ? { signale: liste(l.signale).filter((x) => text(x.signal) && kmZahl(x.km) != null).map((x) => ({
      signal: text(x.signal), kennziffer: istZahl(x.kennziffer) ? x.kennziffer : null, km: kmZahl(x.km), ...(x.seite === "rechts" || x.seite === "links" ? { seite: x.seite } : {}), ...(text(x.bemerkung) ? { bemerkung: text(x.bemerkung) } : {}),
    })) } : {}),
  }));
  return b;
}

/** Une Betra où rien n'est saisi : il n'y a rien à confronter. */
export function betraIstLeer(betra) {
  const b = betraNormal(betra);
  return !b.nummer && !b.gueltigVon && !b.gueltigBis && !b.sperrungen.length && !b.gleise.length && !b.langsamfahrstellen.length && !b.besonderheiten;
}

const schluessel = (g) => `${g.art}${g.nr}`;
const glatt = (s) => String(s ?? "").toLowerCase().replace(/^gleis\s+/, "").replace(/[\s.]+/g, "");

/**
 * La voie du plan qu'une ligne de la Betra désigne : la clé posée par le
 * planificateur, sinon le nom — égal à la clé, au nom entier ou à son début
 * avant la virgule (« 9999-1, von … nach … ») — et seulement s'il n'y en a
 * qu'UNE. Deux voies possibles, ou aucune : `null`.
 */
export function gleisZuordnen(eintrag, modell) {
  const gleise = (modell && modell.gleise) || [];
  if (!eintrag) return null;
  if (eintrag.planGleis) return gleise.some((g) => schluessel(g) === eintrag.planGleis) ? eintrag.planGleis : null;
  const n = glatt(eintrag.gleis);
  if (!n) return null;
  const treffer = gleise.filter((g) => glatt(schluessel(g)) === n || glatt(g.name) === n || glatt(String(g.name || "").split(",")[0]) === n);
  if (treffer.length) return treffer.length === 1 ? schluessel(treffer[0]) : null;
  // Les limites de la Sperrung (« von Asig 7P3 bis Esig 7AA ») reprises telles
  // quelles dans le nom de la voie du plan : la voie est celle-là.
  const paare = grenzPaare(eintrag.grenzen);
  const grenzTreffer = paare.length ? gleise.filter((g) => grenzPaare(g.name).some((p) => paare.includes(p))) : [];
  if (grenzTreffer.length === 1) return schluessel(grenzTreffer[0]);
  // La Betra dit « 2 », le plan « Bf Musterstadt Gleis 2 zwischen … » : le numéro
  // de voie écrit dans le nom du plan, s'il ne désigne qu'UNE voie du plan.
  const nrTreffer = /\d/.test(n) && n.length <= 8 ? gleise.filter((g) => gleisNummern(g.name).includes(n)) : [];
  if (nrTreffer.length) return nrTreffer.length === 1 ? schluessel(nrTreffer[0]) : null;
  // « Streckengleis von A nach B » : la voie du plan qui va de A à B, dans ce sens.
  const weg = vonNach(eintrag.gleis);
  const wegTreffer = weg ? gleise.filter((g) => { const w = vonNach(g.name); return w && w[0] === weg[0] && w[1] === weg[1]; }) : [];
  return wegTreffer.length === 1 ? schluessel(wegTreffer[0]) : null;
}

const RE_GLEIS_NR = /\bGleis(?:e|es)?\s+((?:[A-Za-z]{0,2}\d[0-9A-Za-z]*)(?:\s*(?:,|und|u\.|\/|\+)\s*(?:[A-Za-z]{0,2}\d[0-9A-Za-z]*))*)/g;
/** Les numéros de voie écrits dans un nom (« Gleis 702/712 » → 702, 712). */
function gleisNummern(name) {
  return [...String(name ?? "").matchAll(RE_GLEIS_NR)].flatMap((m) => m[1].split(/\s*(?:,|und|u\.|\/|\+)\s*/)).map(glatt).filter(Boolean);
}
/** « von A bis B », « zwischen A in km … und B » → « a|b » (les deux bouts triés), pour chaque paire écrite. */
function grenzPaare(text) {
  const ende = (x) => String(x).toLowerCase().replace(/\bin\s+km\s+[\d,.]+/g, "").replace(/[^a-zäöüß0-9]/g, "");
  return [...String(text ?? "").matchAll(/(?:^|[\s;,(])(?:von|zwischen)\s+((?:(?!\s(?:von|nach|zwischen)\s).)+?)\s+(?:bis|und)\s+(.+?)(?=\s+(?:sowie|auf|mit|von|zwischen)\b|[;,]|$)/gi)]
    .map((m) => [ende(m[1]), ende(m[2])]).filter(([a, b]) => a && b && a !== b).map((p) => p.sort().join("|"));
}
const ortGlatt = (s) => String(s).toLowerCase().replace(/\([^)]*\)/g, "").replace(/\b(?:bf|bahnhof|hbf|hp|abzw|üst)\b\.?/g, "").replace(/[^a-zäöüß0-9]/g, "");
/** « (Strecken)gleis von A nach B » → [a, b], sans « Bf » ni parenthèses ; sinon null. */
function vonNach(name) {
  const m = /(?:^|[^A-Za-zÄÖÜäöüß])(?:Strecken)?gleis\s+von\s+(.+?)\s+nach\s+(.+?)(?=\s+(?:mit|von|zwischen|auf|bis)\b|\s*,|$)/i.exec(String(name ?? ""));
  if (!m) return null;
  const a = ortGlatt(m[1]); const b = ortGlatt(m[2]);
  return a && b ? [a, b] : null;
}

/** Début et fin en minutes absolues ; une heure qui manque prend le bord du jour. */
const spanne = (vonDatum, vonZeit, bisDatum, bisZeit) => {
  if (!vonDatum || !bisDatum) return null;
  return [tagNr(vonDatum) * TAG_MIN + (minuten(vonZeit) ?? 0), tagNr(bisDatum) * TAG_MIN + (minuten(bisZeit) ?? TAG_MIN)];
};

/** Les fenêtres d'une Sperrung qui peuvent toucher le jour `tag` (numéro de jour). */
function fenster(s, tag) {
  const ganz = spanne(s.vonDatum, s.vonZeit, s.bisDatum, s.bisZeit);
  if (!ganz) return [];
  if (s.art !== "taeglich" || !s.vonZeit || !s.bisZeit) return [ganz];
  const a = minuten(s.vonZeit); const e = minuten(s.bisZeit);
  const aus = [];
  // Une fenêtre de nuit commencée la veille touche encore le jour demandé.
  for (const d of [tag - 1, tag]) {
    if (d < tagNr(s.vonDatum) || d > tagNr(s.bisDatum)) continue;
    if (s.wochentage.length && !s.wochentage.includes(wochentag(d))) continue;
    aus.push([d * TAG_MIN + a, d * TAG_MIN + (e > a ? e : e + TAG_MIN)]);
  }
  return aus;
}

/** La validité du plan (en-tête : « In Kraft ab » / « Außer Kraft ab »). */
function planGeltung(kopf) {
  const von = kopf && kopf.inKraft ? isoDatum(kopf.inKraft.datum) : null;
  const bis = kopf && kopf.ausserKraft ? isoDatum(kopf.ausserKraft.datum) : null;
  return { von, vonZeit: kopf && kopf.inKraft ? uhrzeit(kopf.inKraft.uhrzeit) : null, bis, bisZeit: kopf && kopf.ausserKraft ? uhrzeit(kopf.ausserKraft.uhrzeit) : null };
}

/** « F 515570 26 » et « F515570-26 » sont la même Betra : seuls lettres et chiffres comptent. */
const nummerGlatt = (s) => String(s ?? "").toUpperCase().replace(/^BETRA\s*-?\s*(NR\.?)?\s*/, "").replace(/[^A-Z0-9ÄÖÜ]/g, "");

/** Ce que la voie du plan occupe, [petit, grand] en km, ou null. */
function bereich(g) {
  const a = kmZahl(g.kmVon); const b = kmZahl(g.kmBis);
  return a == null || b == null ? null : [Math.min(a, b), Math.max(a, b)];
}

/** Les Schichten, qu'elles arrivent en liste ou dans le rendu de schichtenZumPlan(). */
const schichtListe = (s) => (Array.isArray(s) ? s : s && Array.isArray(s.schichten) ? s.schichten : []).filter((x) => x && typeof x === "object");

/**
 * Confronte le plan à la Betra et à la La.
 *
 * @param {object} modell   rendu par siplaModell() (corrigé)
 * @param {object} plan     rendu par planen() — `rechnungen`, `tabelle31`, `regelwerk`
 * @param {object} betra    `optionen.betra` (voir betraNormal)
 * @param {{haus?:object, schichten?:Array|{schichten:Array}}} [umfeld]
 *        `haus` ne sert que si `plan.regelwerk` manque ; `schichten` : { datum, beginn?, ende?, baustelle? }
 * @returns {{erfasst:boolean, nummer:object, geltung:object, gleise:Array, schichten:Array, hinweise:Array<{code:string, stufe:"abweichung"|"offen"|"info"}>}}
 */
export function betraAbgleich(modell, plan, betra, { haus, schichten } = {}) {
  const b = betraNormal(betra);
  const hinweise = [];
  const melde = (code, stufe, mehr = {}) => hinweise.push({ code, stufe, ...mehr });
  const m = modell && typeof modell === "object" ? modell : {};
  const kopf = m.kopf || {};
  const planGleise = Array.isArray(m.gleise) ? m.gleise : [];
  const p = plan && typeof plan === "object" ? plan : {};
  const leer = { erfasst: false, nummer: { plan: text(kopf.betra), betra: null, gleich: null }, geltung: { plan: planGeltung(kopf), betra: null, ueberdeckung: null }, gleise: [], schichten: [], hinweise };

  if (betraIstLeer(b)) {
    // Le plan cite une Betra et rien n'est saisi : le contrôle reste ouvert.
    melde(text(kopf.betra) ? "betra_nicht_erfasst" : "betra_weder_im_plan_noch_erfasst", text(kopf.betra) ? "offen" : "info", text(kopf.betra) ? { plan: text(kopf.betra) } : {});
    return leer;
  }

  // ---- 1. Le numéro ---------------------------------------------------
  const nrPlan = text(kopf.betra);
  let gleich = null;
  if (!b.nummer) melde("betra_nummer_nicht_erfasst", "offen", nrPlan ? { plan: nrPlan } : {});
  else if (!nrPlan) melde("betra_nummer_fehlt_im_plan", "offen", { betra: b.nummer });
  else {
    gleich = nummerGlatt(nrPlan) === nummerGlatt(b.nummer);
    if (!gleich) melde("betra_nummer_weicht_ab", "abweichung", { plan: nrPlan, betra: b.nummer });
  }

  // ---- 2. Les validités -----------------------------------------------
  const gp = planGeltung(kopf);
  const spPlan = spanne(gp.von, gp.vonZeit, gp.bis, gp.bisZeit);
  const spBetra = spanne(b.gueltigVon, b.gueltigVonZeit, b.gueltigBis, b.gueltigBisZeit);
  let ueberdeckung = null;
  if (!spBetra) melde("betra_geltung_nicht_erfasst", "offen");
  else if (spBetra[1] < spBetra[0]) melde("betra_geltung_verkehrt", "abweichung", { von: b.gueltigVon, bis: b.gueltigBis });
  else if (!spPlan) melde("plan_geltung_fehlt", "offen");
  else {
    const mehrBetra = { planVon: gp.von, planBis: gp.bis, betraVon: b.gueltigVon, betraBis: b.gueltigBis };
    if (spPlan[1] <= spBetra[0] || spBetra[1] <= spPlan[0]) { ueberdeckung = "keine"; melde("betra_geltung_ohne_ueberdeckung", "abweichung", mehrBetra); }
    else if (spPlan[0] < spBetra[0] || spPlan[1] > spBetra[1]) { ueberdeckung = "teilweise"; melde("plan_geltung_ueber_betra_hinaus", "abweichung", mehrBetra); }
    else ueberdeckung = "ganz";
  }

  // ---- 3. Les voies : fermées ici, ouvertes là ------------------------
  // Une voie lue sur plusieurs lignes (une par période) n'est signalée qu'une fois.
  const gemeldet = new Set();
  const zu = (liste, was) => liste.map((e, i) => {
    const k = gleisZuordnen(e, m);
    const marke = `${was}|${e.gleis || i}`;
    if (!k && !gemeldet.has(marke)) { gemeldet.add(marke); melde("betra_gleis_nicht_zugeordnet", "offen", { betraGleis: e.gleis || null, zeile: i + 1, was }); }
    return { ...e, zugeordnet: k };
  });
  const sperrungen = zu(b.sperrungen, "sperrung");
  const offene = zu(b.gleise, "befahren");
  const las = b.langsamfahrstellen.map((l, i) => {
    // Une La sans voie n'est rattachée à aucune voie : elle se saisit par voie.
    const k = l.gleis || l.planGleis ? gleisZuordnen(l, m) : null;
    if (!k) melde(l.gleis || l.planGleis ? "betra_gleis_nicht_zugeordnet" : "la_ohne_gleis", "offen", { betraGleis: l.gleis || null, zeile: i + 1, was: "la" });
    if (l.kmVon == null || l.kmBis == null || l.vKmh == null) melde("la_unvollstaendig", "offen", { zeile: i + 1 });
    return { ...l, zugeordnet: k };
  });
  sperrungen.forEach((s, i) => {
    if (!s.vonDatum || !s.bisDatum) melde("betra_sperrzeit_unvollstaendig", "offen", { zeile: i + 1, betraGleis: s.gleis });
    else if (!s.art) melde("betra_sperrart_offen", "offen", { zeile: i + 1, betraGleis: s.gleis });
  });
  if (!b.sperrungen.length) melde("betra_sperrungen_nicht_erfasst", "offen");

  const werte = (p.regelwerk && p.regelwerk.werte) || regelwerk(haus).werte;
  const rechnungen = Array.isArray(p.rechnungen) ? p.rechnungen : [];
  const tabelle = Array.isArray(p.tabelle31) ? p.tabelle31 : [];
  const gleise = planGleise.map((g) => {
    const k = schluessel(g);
    const name = g.name || k;
    const spalte = tabelle.find((s) => s.gleis === k) || null;
    const r = rechnungen.find((x) => x.gleis === k) || null;
    const planGesperrt = spalte && !spalte.fehler ? spalte.sperrung === "Ja" : null;
    const betraSperrt = sperrungen.some((s) => s.zugeordnet === k);
    const betraOffen = offene.filter((o) => o.zugeordnet === k);
    const betraGesperrt = betraSperrt ? true : betraOffen.length ? false : b.sperrungen.length ? false : null;
    if (betraSperrt && betraOffen.length) melde("betra_gleis_gesperrt_und_befahren", "abweichung", { gleis: k, name });
    // Tant qu'une Sperrung de la Betra n'est rattachée à aucune voie, « la Betra ne ferme pas cette voie » ne se dit pas.
    const ohneZuordnung = sperrungen.some((s) => !s.zugeordnet);
    if (planGesperrt === true && betraGesperrt === false) melde(ohneZuordnung ? "plan_gesperrt_betra_offen" : "plan_gesperrt_betra_nicht", ohneZuordnung ? "offen" : "abweichung", { gleis: k, name });
    // La Betra ne ferme la voie qu'une partie de la validité du plan (une nuit,
    // des Zugpausen) : hors de ces heures on y roule, le plan la protège à raison.
    const meine = sperrungen.filter((s) => s.zugeordnet === k);
    const ganzeZeit = spPlan && meine.some((s) => { const f = !s.inPausen && s.art === "durchgehend" ? spanne(s.vonDatum, s.vonZeit, s.bisDatum, s.bisZeit) : null; return f && f[0] <= spPlan[0] && f[1] >= spPlan[1]; });
    if (planGesperrt === false && betraSperrt) melde(spPlan && !ganzeZeit ? "betra_gesperrt_zeitweise_plan_nicht" : "betra_gesperrt_plan_nicht", spPlan && !ganzeZeit ? "info" : "abweichung", { gleis: k, name });
    if (planGesperrt === true && meine.length && meine.every((s) => s.inPausen)) melde("betra_sperrung_nur_in_pausen", "offen", { gleis: k, name });

    // ---- 4. La vitesse, et son effet sur l'Annäherungsstrecke ----------
    const vergleiche = [];
    const vPlan = istZahl(g.vArbeitKmh) ? g.vArbeitKmh : null;
    const gerechnet = r && r.as && istZahl(r.as.meter) && istZahl(r.fristS);
    const optionenAs = gerechnet ? {
      asVerfahren: werte.asVerfahren, stufeKmh: werte.stufeKmh, laVerfahren: werte.laVerfahren,
      vOrtKmh: istZahl(g.vZulKmh) ? g.vZulKmh : null, zuschlagM: r.as.zuschlagM || 0,
    } : null;
    const vergleiche1 = (quelle, vKmh, mehr = {}) => {
      const e = { quelle, vKmh, vPlanKmh: vPlan, asPlanM: gerechnet ? r.as.meter : null, asM: null, differenzM: null, fristS: gerechnet ? r.fristS : null, ...mehr };
      if (gerechnet && vPlan != null) {
        const as = annaeherungsstrecke(vKmh, r.fristS, optionenAs);
        if (as.fehler) melde("betra_as_nicht_berechenbar", "offen", { gleis: k, name, quelle, vKmh, fehler: as.fehler });
        else { e.asM = as.meter; e.differenzM = as.meter - r.as.meter; e.asQuelle = as.quelle || null; }
      }
      vergleiche.push(e);
      if (vPlan == null) { if (gerechnet || planGesperrt === false) melde("plan_geschwindigkeit_fehlt", "offen", { gleis: k, name, quelle, vKmh }); return; }
      const zahlen = { gleis: k, name, quelle, vPlanKmh: vPlan, vKmh, asPlanM: e.asPlanM, asM: e.asM, differenzM: e.differenzM };
      // Le plan roule moins vite que le document ne l'admet : l'approche calculée est trop courte.
      if (vPlan < vKmh) melde("plan_v_unter_betra", "abweichung", zahlen);
      else if (vPlan > vKmh) melde("plan_v_ueber_betra", "info", zahlen);
    };
    for (const o of betraOffen) if (o.vKmh != null) vergleiche1("betra", o.vKmh);
    const zone = bereich(g);
    for (const l of las.filter((x) => x.zugeordnet === k && x.kmVon != null && x.kmBis != null && x.vKmh != null)) {
      const [lo, hi] = [Math.min(l.kmVon, l.kmBis), Math.max(l.kmVon, l.kmBis)];
      if (!zone) { melde("la_lage_nicht_pruefbar", "offen", { gleis: k, name, kmVon: lo, kmBis: hi }); continue; }
      if (hi <= zone[0] || lo >= zone[1]) {
        // À côté de la zone : elle peut encore tomber dans l'approche.
        const asKm = gerechnet ? r.as.meter / 1000 : 0;
        if (gerechnet && hi > zone[0] - asKm && lo < zone[1] + asKm) melde("la_in_annaeherung", "offen", { gleis: k, name, kmVon: lo, kmBis: hi, vKmh: l.vKmh });
        else melde("la_ausserhalb_arbeitsstelle", "info", { gleis: k, name, kmVon: lo, kmBis: hi, vKmh: l.vKmh });
        continue;
      }
      if (lo > zone[0] + 1e-9 || hi < zone[1] - 1e-9) { melde("la_deckt_arbeitsstelle_teilweise", "offen", { gleis: k, name, kmVon: lo, kmBis: hi, vKmh: l.vKmh }); continue; }
      vergleiche1("la", l.vKmh, { kmVon: lo, kmBis: hi });
      // La vitesse réduite ne vaut pour le calcul que si elle règne sur TOUTE
      // l'approche (regeln.js) : la La doit dépasser la zone de l'Annäherungsstrecke.
      if (gerechnet) {
        const asKm = r.as.meter / 1000;
        const fehltM = Math.round(Math.max(lo - (zone[0] - asKm), (zone[1] + asKm) - hi, 0) * 1000);
        if (fehltM > 0 && werte.laVerfahren !== "arbeitsstelle") melde("la_deckt_annaeherung_nicht", "abweichung", { gleis: k, name, kmVon: lo, kmBis: hi, asPlanM: r.as.meter, fehltM });
      }
    }
    // Le plan compte sur une vitesse réduite que ni la Betra ni la La ne portent.
    if (gerechnet && vPlan != null && istZahl(g.vZulKmh) && vPlan < g.vZulKmh && !vergleiche.length) {
      melde("plan_v_reduziert_ohne_beleg", "abweichung", { gleis: k, name, vPlanKmh: vPlan, vZulKmh: g.vZulKmh });
    }
    return { gleis: k, name, art: g.art, planGesperrt, betraGesperrt, vPlanKmh: vPlan, asPlanM: gerechnet ? r.as.meter : null, vergleiche };
  });

  // ---- 5. Les Schichten dans les Sperrzeiten --------------------------
  const mitZeit = sperrungen.filter((s) => s.vonDatum && s.bisDatum);
  const aus = schichtListe(schichten).map((s) => {
    const datum = isoDatum(s.datum);
    const e = { datum, baustelle: s.baustelle || "", inGeltung: null, inSperrzeit: null, geprueft: null };
    if (!datum) return e;
    const tag = tagNr(datum);
    const a = minuten(uhrzeit(s.beginn)); const z = minuten(uhrzeit(s.ende));
    const genau = a != null && z != null;
    const dauer = genau ? [tag * TAG_MIN + a, tag * TAG_MIN + (z > a ? z : z + TAG_MIN)] : [tag * TAG_MIN, (tag + 1) * TAG_MIN];
    if (spBetra && spBetra[1] >= spBetra[0]) {
      e.inGeltung = genau ? dauer[0] >= spBetra[0] && dauer[1] <= spBetra[1] : dauer[1] > spBetra[0] && dauer[0] < spBetra[1];
      if (!e.inGeltung) melde("schicht_ausserhalb_betra_geltung", "abweichung", { datum, baustelle: e.baustelle });
    }
    if (mitZeit.length) {
      const alle = mitZeit.flatMap((sp) => fenster(sp, tag));
      const fest = mitZeit.filter((sp) => !sp.inPausen).flatMap((sp) => fenster(sp, tag));
      e.geprueft = genau ? "uhrzeit" : "tag";
      // Avec les heures : la Schicht entière tient dans une fenêtre. Sans : le jour en touche une.
      e.inSperrzeit = genau ? alle.some((f) => dauer[0] >= f[0] && dauer[1] <= f[1]) : alle.some((f) => dauer[1] > f[0] && dauer[0] < f[1]);
      if (!e.inSperrzeit) melde("schicht_ausserhalb_sperrzeit", "abweichung", { datum, baustelle: e.baustelle, beginn: uhrzeit(s.beginn), ende: uhrzeit(s.ende), teilweise: genau && alle.some((f) => dauer[1] > f[0] && dauer[0] < f[1]) });
      // Seule une Sperrung « in Zugpausen » couvre la Schicht : entre les trains seulement.
      else if (!(genau ? fest.some((f) => dauer[0] >= f[0] && dauer[1] <= f[1]) : fest.some((f) => dauer[1] > f[0] && dauer[0] < f[1]))) { e.nurInPausen = true; melde("schicht_nur_in_zugpausen", "info", { datum, baustelle: e.baustelle }); }
    }
    return e;
  });

  return {
    erfasst: true,
    nummer: { plan: nrPlan, betra: b.nummer, gleich },
    geltung: { plan: gp, betra: { von: b.gueltigVon, vonZeit: b.gueltigVonZeit, bis: b.gueltigBis, bisZeit: b.gueltigBisZeit }, ueberdeckung },
    gleise, schichten: aus, hinweise,
  };
}

/** Ce que le dossier dit déjà et que le document lu dit autrement : la saisie reste, l'écart se montre. */
export function betraBehalten(alt, gelesen) {
  const glatt = (x) => String(x).replace(/[^\p{L}\p{N}]/gu, "").toUpperCase();
  return [["nummer", "nummer"], ["gueltigVon", "geltung"], ["gueltigBis", "geltung"], ["gleisabstandM", "gleisabstand"]]
    .filter(([k]) => alt && gelesen && alt[k] && gelesen[k] && glatt(alt[k]) !== glatt(gelesen[k]))
    .map(([k, feld]) => ({ code: "betra_angabe_behalten", feld, alt: alt[k], gelesen: gelesen[k] }));
}
