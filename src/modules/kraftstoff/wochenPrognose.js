// ============================================================
//  HOTFIX-FLOTTE · LOT K-PROGNOSE (ordre de Proprietaire, 11.11.2026 ~12:05Z).
//
//  « le Kraftstoff-Manager anticipe la consommation previsible de la
//  semaine » ; « par defaut, l adresse de la Baustelle = l adresse du
//  Treffpunkt » ; « la prevision ne prend QUE le plan » ; « le Tank-Manager
//  compare la prevision (+ tolerance) a ce qui est vraiment depense, et
//  chaque semaine il explique l ecart ».
//
//  CE FICHIER EST PUR : ni horloge, ni magasin, ni reseau. Il ne refait rien :
//   . les trajets du plan    : `planFahrten` (verbrauchSchaetzung.js) — une
//                              Schicht « Auto » = un trajet aller-retour ;
//   . le chiffrage           : `fahrtSchaetzen`, la meme Weg-Toleranz ;
//   . le Treffpunkt          : `treffpunktZiel` / `treffpunktFuerBaustelle`
//                              (treffpunkt.js) ; un lien de carte se resout
//                              HORS d ici (hook : kartenlink + adresseAusPunkt)
//                              et entre par `aufgeloest` ;
//   . l argent               : `istGenehmigt`, `betragDerAnfrage`.
//
//  ADRESSE DU CHANTIER = TREFFPUNKT (regle generale, 12:15Z). Ordre de
//  lecture : ① Treffpunkt du JOUR (texte d adresse, ou lien resolu) ;
//  ② Treffpunkt de la Baustelle dans la semaine (un seul, sinon on ne choisit
//  pas) ; ③ l adresse de base du bloc (`basis`) ; ④ rien : « geschätzt ».
//  Le jour ou `src/lib/baustellenOrt.js` (A.chef-lib) est pose, `zielDerFahrt`
//  se branche dessus ; la forme de sortie est deja la sienne.
//
//  LA PREVISION NE PREND QUE LE PLAN (complement 12:15Z) : aucune course
//  ponctuelle (Material holen, Werkstatt, Buero, Sonstiges) n y entre. Au
//  reel, l argent se range en TROIS : `plan` (lie a une Schicht), `punktuell`
//  (motif hors plan connu), `nicht_zugeordnet` (aucun type : on ne devine
//  pas, le Tank-Manager classe).
// ============================================================
import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js";
import { berlinTag } from "../../lib/dates.js";
import { clean, gleicherName } from "../../lib/format.js";
import { istGenehmigt, betragDerAnfrage, schichtKoordinaten, betragVorschlag, anfrageZeitpunkt } from "./logic.js";
import {
  planFahrten, fahrtSchaetzen, verbrauchDesMitarbeiters, wochenTage, aktuelleWoche, FAHRT_MOTIVE,
  VERBRAUCH_SCHWELLE_STANDARD, SCHAETZ_WORT,
} from "./verbrauchSchaetzung.js";
import { treffpunktZiel, treffpunktFuerBaustelle } from "./treffpunkt.js";
import { ORT_QUELLE } from "../../lib/baustellenOrt.js";

const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;
const summe = (xs, f) => xs.reduce((s, x) => s + (f(x) || 0), 0);

// La destination d un trajet prevu vient de LA fonction centrale
// `src/lib/baustellenOrt.js` (A.chef-lib, 11.11) : le hook la resout par
// (semaine, bloc, jour) et la passe ici dans `orte`. `ORT_QUELLE` est la sienne.
export { ORT_QUELLE };
/** La clef d un lieu resolu : semaine, bloc, jour. */
export const ortSchluessel = (weekTag, bi, d) => `${weekTag}|${bi}|${d}`;

/** La clef d une distance resolue hors du fichier (aller simple, km). */
export const kmSchluessel = (von, nach) => `${clean(von).toLowerCase()}→${clean(nach).toLowerCase()}`;

/** La destination d un trajet du plan. `aufgeloest` : { [tp brut nettoye] :
 *  { adresse } } — les liens de carte deja resolus par le hook. */
export function zielDerFahrt({ tp = "", baustelle = "", basis = "", eintraege = [], aufgeloest = {} } = {}) {
  const tpRoh = clean(tp);
  const ausLink = (x) => { const r = x && aufgeloest && aufgeloest[clean(x)]; return r && clean(r.adresse) ? clean(r.adresse) : null; };
  const tag = tpRoh ? (treffpunktZiel(tpRoh) || ausLink(tpRoh)) : null;
  if (tag) return { adresse: tag, quelle: ORT_QUELLE.TREFFPUNKT, lien: tpRoh, ebene: "tag" };
  // ② le Treffpunkt de la Baustelle dans la semaine, s il est unique
  const bs = treffpunktFuerBaustelle({ baustelle, eintraege });
  if (bs && bs.eindeutig && bs.adresse) {
    const z = treffpunktZiel(bs.adresse) || bs.adresse;
    return { adresse: z, quelle: ORT_QUELLE.TREFFPUNKT, lien: bs.url || "", ebene: "baustelle" };
  }
  // ②bis un lien de carte resolu ailleurs dans la semaine, meme chantier
  const links = [...new Set((eintraege || []).filter((e) => e && gleicherName(e.baustelle, baustelle))
    .map((e) => ausLink(e.tp)).filter(Boolean))];
  if (links.length === 1) return { adresse: links[0], quelle: ORT_QUELLE.TREFFPUNKT, lien: "", ebene: "baustelle" };
  if (clean(basis)) return { adresse: clean(basis), quelle: ORT_QUELLE.BASIS, lien: "", ebene: "basis" };
  return { adresse: "", quelle: ORT_QUELLE.GESCHAETZT, lien: tpRoh, ebene: "" };
}

/** Les trajets prevus d une semaine, destination = Treffpunkt resolu.
 *  `orte` : { [ortSchluessel(semaine, bloc, jour)] : sortie de `baustellenOrt` }
 *  — quand elle y est, c est ELLE qui decide ; sinon (banc pur, lecture pas
 *  encore rendue) le repli local `zielDerFahrt`, meme ordre, meme marque. */
export function prognoseFahrten({ week, mitarbeiter = [], unterkuenfte = null, aufgeloest = {}, orte = null } = {}) {
  if (!week) return [];
  const eintraege = weekEinsaetze(week);
  const jeId = new Map(eintraege.map((e) => [e.id, e]));
  return planFahrten({ week, mitarbeiter, unterkuenfte }).map((f) => {
    const e = jeId.get(f.schichtId) || {};
    const zentral = orte && e.block != null ? orte[ortSchluessel(week.tag, e.block, e.tag)] : null;
    const ort = zentral
      ? { adresse: clean(zentral.adresse), quelle: zentral.quelle, lien: zentral.lien || "", ebene: "baustellenOrt",
        grund: zentral.grund || null, lat: zentral.lat ?? null, lon: zentral.lon ?? null }
      : zielDerFahrt({ tp: e.tp, baustelle: f.baustelle, basis: f.nach, eintraege, aufgeloest });
    return { ...f, nach: ort.adresse, basis: f.nach, ort };
  });
}

/** Les (bloc, jour) d une semaine qui portent un trajet prevu : ce que le hook
 *  doit resoudre par `baustellenOrt`. */
export function zuLoesendeOrte(week) {
  const out = new Map();
  for (const e of weekEinsaetze(week)) {
    if (!e || !e.auto) continue;
    const b = ((week && week.blocks) || [])[e.block];
    if (!b) continue;
    const k = ortSchluessel(week.tag, e.block, e.tag);
    if (!out.has(k)) out.set(k, { schluessel: k, block: b, tag: e.tag, sig: `${k}|${clean(e.tp)}|${clean(b.addr)}` });
  }
  return [...out.values()];
}

/** Les liens de carte a resoudre pour une semaine (le hook les passe a
 *  kartenlink / adresseAusPunkt) : les Treffpunkte qui ne sont PAS deja une
 *  adresse en texte. */
export function offeneTreffpunktLinks(week) {
  const out = new Set();
  for (const e of weekEinsaetze(week)) {
    const tp = clean(e && e.tp);
    if (e && e.auto && tp && !treffpunktZiel(tp)) out.add(tp);
  }
  return [...out];
}

const median = (xs) => {
  const s = [...xs].sort((a, b) => a - b);
  if (!s.length) return null;
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

/**
 * LA PREVISION D UNE SEMAINE (la suivante, ou une passee pour le Soll/Ist).
 * `zusatzKm` : { [kmSchluessel(von, nach)] : km aller simple } — distances
 * calculees hors du fichier quand la matrice ne connait pas le Treffpunkt.
 * Un trajet sans distance prend la MEDIANE des trajets chiffres de la
 * semaine et porte `geschaetzt: true` ; sans aucun trajet chiffre, il reste
 * ouvert avec son motif. On ne cache jamais un repli.
 */
export function wochenPrognose({ week, mitarbeiter = [], unterkuenfte = null, matrix = {}, zusatzKm = {},
  fahrzeuge = [], preisEurL = null, wegToleranzProzent = 0, aufgeloest = {}, orte = null } = {}) {
  const tage = wochenTage(week);
  const roh = prognoseFahrten({ week, mitarbeiter, unterkuenfte, aufgeloest, orte });
  let fahrten = roh.map((f) => {
    const verbrauch = verbrauchDesMitarbeiters(fahrzeuge, f.maId);
    let s = fahrtSchaetzen(f, { matrix, verbrauch, preisEurL, wegToleranzProzent });
    if (s.km == null && clean(f.von) && clean(f.nach)) {
      const z = zusatzKm && zusatzKm[kmSchluessel(f.von, f.nach)];
      if (+z > 0) s = chiffrer(f, r1(+z * 2), verbrauch, preisEurL, wegToleranzProzent);
    }
    return { ...s, verbrauch, geschaetzt: f.ort.quelle === ORT_QUELLE.GESCHAETZT };
  });
  const bekannt = fahrten.filter((f) => f.km != null && !f.geschaetzt).map((f) => f.km);
  const med = median(bekannt);
  fahrten = fahrten.map((f) => {
    if (f.km != null || med == null) return f;
    return { ...chiffrer(f, r1(med), f.verbrauch, preisEurL, wegToleranzProzent), verbrauch: f.verbrauch,
      geschaetzt: true, ersatzGrund: f.grund || SCHAETZ_WORT.nichtBerechnet };
  });
  const gruppe = (schl) => {
    const m = new Map();
    for (const f of fahrten) {
      const k = schl(f);
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(f);
    }
    return [...m.entries()].map(([k, fs]) => ({ schluessel: k, ...summen(fs), fahrten: fs }));
  };
  const jeMa = gruppe((f) => f.maId || "n:" + clean(f.name).toLowerCase())
    .map((g) => ({ ...g, maId: g.fahrten[0].maId, name: g.fahrten[0].name }))
    .sort((a, b) => (b.eur || 0) - (a.eur || 0) || String(a.name).localeCompare(String(b.name), "de"));
  const jeBaustelle = gruppe((f) => clean(f.baustelle).toLowerCase())
    .map((g) => ({ ...g, baustelle: g.fahrten[0].baustelle, ziel: g.fahrten[0].ort }))
    .sort((a, b) => (b.eur || 0) - (a.eur || 0) || String(a.baustelle).localeCompare(String(b.baustelle), "de"));
  const jeTag = tage.map((iso) => ({ datumIso: iso, ...summen(fahrten.filter((f) => f.datumIso === iso)) }));
  return { weekTag: week ? week.tag : null, tage, fahrten, summe: summen(fahrten), jeMa, jeBaustelle, jeTag };
}

function chiffrer(f, km, verbrauch, preisEurL, wegToleranzProzent) {
  const l100 = verbrauch && verbrauch.l100;
  if (!(l100 > 0)) return { ...f, km, liter: null, eur: null, grund: SCHAETZ_WORT.keinVerbrauch };
  const liter = r2(km * l100 / 100);
  const eur = preisEurL > 0 ? betragVorschlag(km, l100, preisEurL, wegToleranzProzent) : null;
  return { ...f, km, liter, eur, grund: eur == null ? SCHAETZ_WORT.preisFehlt : "" };
}

function summen(fs) {
  const offen = fs.filter((f) => f.eur == null).length;
  return {
    anzahl: fs.length, offen, geschaetzt: fs.filter((f) => f.geschaetzt).length,
    vollstaendig: offen === 0,
    km: r1(summe(fs, (f) => f.km)), liter: r2(summe(fs, (f) => f.liter)), eur: r2(summe(fs, (f) => f.eur)),
  };
}

// ------------------------------------------------------------
//  LE REEL, EN TROIS LIGNES.
// ------------------------------------------------------------
export const AUSGABE_TYP = Object.freeze({ PLAN: "plan", PUNKTUELL: "punktuell", OFFEN: "nicht_zugeordnet" });
export const AUSGABE_TYP_WORT = Object.freeze({
  plan: "Laut Plan", punktuell: "Punktuell (ohne Prognose)", nicht_zugeordnet: "Nicht zugeordnet",
});
const MOTIV_IDS = new Set(FAHRT_MOTIVE.map((m) => m.id));

/** Le type d une depense. `klassen` : { [anfrageId] : { typ } } — le classement
 *  du Tank-Manager, qui l emporte. Sans type lisible : `nicht_zugeordnet`. */
export function ausgabeTyp(a, klassen = {}) {
  if (!a) return AUSGABE_TYP.OFFEN;
  const k = a.id != null && klassen ? klassen[a.id] : null;
  if (k && Object.values(AUSGABE_TYP).includes(k.typ)) return k.typ;
  if (!a.besonderheit && schichtKoordinaten(a.schichtId)) return AUSGABE_TYP.PLAN;
  if (a.besonderheit && MOTIV_IDS.has(a.motiv)) return AUSGABE_TYP.PUNKTUELL;
  return AUSGABE_TYP.OFFEN;
}

// BA-05 / K-01 : même autorité que la Buchhaltung (`anfrageZeitpunkt`), jamais `new Date("07.10.26")`.
const tagDerAnfrage = (a) => {
  const z = anfrageZeitpunkt(a);
  const d = z ? new Date(z) : null;
  return !d || isNaN(d) ? "" : berlinTag(d);
};

/** La semaine du plan a laquelle une depense appartient : celle de sa
 *  Schicht, sinon celle de son jour. `null` hors des semaines connues. */
export function wocheDerAusgabe(a, weeks = []) {
  const k = a && !a.besonderheit ? schichtKoordinaten(a.schichtId) : null;
  if (k && (weeks || []).some((w) => w && w.tag === k.tag)) return k.tag;
  const iso = tagDerAnfrage(a);
  if (!iso) return null;
  const w = (weeks || []).find((x) => x && wochenTage(x).includes(iso));
  return w ? w.tag : null;
}

/** Les depenses LIBEREES d une semaine, rangees par type. */
export function ausgabenDerWoche({ weekTag, weeks = [], anfragen = [], klassen = {} } = {}) {
  const out = { plan: [], punktuell: [], nicht_zugeordnet: [] };
  for (const a of anfragen || []) {
    if (!a || !istGenehmigt(a.status)) continue;
    if (wocheDerAusgabe(a, weeks) !== weekTag) continue;
    out[ausgabeTyp(a, klassen)].push(a);
  }
  return out;
}

export const SOLL_IST_STATUS = Object.freeze({
  IM_RAHMEN: "im_rahmen", OFFEN: "offen", ERKLAERT: "erklaert", OHNE_PROGNOSE: "ohne_prognose",
  NICHT_BERECHNET: "nicht_berechnet",   // A4 23.12 : des trajets au plan, aucun chiffré — ni « im Rahmen », ni une Begründung à demander
});

/** Une Begruendung compte si elle porte un texte. */
export const begruendungGilt = (b) => !!(b && clean(b.text));

/**
 * LE SOLL/IST D UNE SEMAINE. `prognose` : sortie de `wochenPrognose` ;
 * `toleranzProzent` : la tolerance (defaut = seuil de la maison, 20 %).
 * L ecart a expliquer porte sur la ligne `plan` SEULE ; le ponctuel et le
 * non classe sont montres a cote, sans prevision.
 */
export function wochenSollIst({ prognose, weeks = [], anfragen = [], klassen = {},
  toleranzProzent = VERBRAUCH_SCHWELLE_STANDARD, begruendung = null } = {}) {
  const weekTag = prognose && prognose.weekTag;
  const tol = +toleranzProzent > 0 ? +toleranzProzent : VERBRAUCH_SCHWELLE_STANDARD;
  const posten = ausgabenDerWoche({ weekTag, weeks, anfragen, klassen });
  const ct = (xs) => Math.round(summe(xs, (a) => Math.round(betragDerAnfrage(a) * 100))) / 100;
  const ist = { plan: ct(posten.plan), punktuell: ct(posten.punktuell), nicht_zugeordnet: ct(posten.nicht_zugeordnet) };
  ist.gesamt = r2(ist.plan + ist.punktuell + ist.nicht_zugeordnet);
  const s = (prognose && prognose.summe) || { eur: 0, anzahl: 0, offen: 0, vollstaendig: true };
  const soll = r2(s.eur || 0);
  const grenze = r2(soll * (1 + tol / 100));
  const abweichungEur = r2(ist.plan - soll);
  const abweichungPz = soll > 0 ? r1((abweichungEur / soll) * 100) : null;
  const nichtBerechnet = s.anzahl > 0 && (s.offen || 0) >= s.anzahl;
  const ueberToleranz = nichtBerechnet ? false : soll > 0 ? ist.plan > grenze : ist.plan > 0;
  let status;
  if (!s.anzahl && !ist.plan) status = SOLL_IST_STATUS.OHNE_PROGNOSE;
  else if (nichtBerechnet) status = begruendungGilt(begruendung) ? SOLL_IST_STATUS.ERKLAERT : SOLL_IST_STATUS.NICHT_BERECHNET;
  else if (!ueberToleranz) status = SOLL_IST_STATUS.IM_RAHMEN;
  else status = begruendungGilt(begruendung) ? SOLL_IST_STATUS.ERKLAERT : SOLL_IST_STATUS.OFFEN;
  return {
    weekTag, toleranzProzent: tol, soll, nichtBerechnet, sollVollstaendig: !!s.vollstaendig, sollOffen: s.offen || 0,
    sollGeschaetzt: s.geschaetzt || 0, grenze, ist, abweichungEur, abweichungPz, ueberToleranz,
    status, begruendung: begruendungGilt(begruendung) ? begruendung : null, posten,
  };
}

// ------------------------------------------------------------
//  LA BEGRUENDUNG DE LA SEMAINE — la porte (ecran ET magasin).
// ------------------------------------------------------------
export const BEGRUENDUNG_MIN = 10;
export const BEGRUENDUNG_MAX = 2000;

/** `null` = valide, sinon le motif du refus (allemand, passe a `tt`). */
export function begruendungFehler({ weekTag, text } = {}) {
  if (!clean(weekTag)) return "Woche fehlt";
  const t = clean(text);
  if (t.length < BEGRUENDUNG_MIN) return `Begründung: mindestens ${BEGRUENDUNG_MIN} Zeichen`;
  if (t.length > BEGRUENDUNG_MAX) return `Begründung: höchstens ${BEGRUENDUNG_MAX} Zeichen`;
  return null;
}

/** La fiche stockee : texte, auteur (profil), horodatage ; l ancienne
 *  version part dans `verlauf` (rien ne s efface). */
export function begruendungEintrag(alt, { text, akteur, akteurId = null, rolle = null, am }) {
  const neu = { text: clean(text), von: clean(akteur) || null, vonId: akteurId || null, rolle: rolle || null, am };
  const verlauf = alt && begruendungGilt(alt)
    ? [...(alt.verlauf || []), { text: alt.text, von: alt.von || null, vonId: alt.vonId || null, am: alt.am || null }]
    : ((alt && alt.verlauf) || []);
  return { ...neu, verlauf };
}

/** La porte du classement d une depense par le Tank-Manager. */
export function klasseFehler({ anfrageId, typ } = {}) {
  if (anfrageId == null || clean(String(anfrageId)) === "") return "Anfrage fehlt";
  if (!Object.values(AUSGABE_TYP).includes(typ)) return "Unbekannter Typ";
  return null;
}

// ------------------------------------------------------------
//  LE CADRE DES SEMAINES (pour la vue) : la suivante, la courante, les passees.
// ------------------------------------------------------------
const nachLundi = (weeks) => [...(weeks || [])].filter((w) => w && wochenTage(w).length)
  .sort((a, b) => wochenTage(a)[0].localeCompare(wochenTage(b)[0]));

/** Les semaines autour d'aujourd'hui : la suivante, la courante, les passées. */
export function wochenRahmen(weeks, heute) {
  const s = nachLundi(weeks);
  const h = String(heute || "").slice(0, 10);
  const jetzt = aktuelleWoche(s, h);
  const d = new Date(h + "T12:00:00Z");
  const inSieben = isNaN(d) ? "" : new Date(d.getTime() + 7 * 864e5).toISOString().slice(0, 10);
  const naechste = inSieben ? aktuelleWoche(s, inSieben) : null;
  const vergangene = s.filter((w) => wochenTage(w)[6] < h).reverse();
  return { naechste: naechste || null, jetzt: jetzt || null, vergangene };
}
