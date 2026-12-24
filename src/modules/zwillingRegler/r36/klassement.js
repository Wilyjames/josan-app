// ============================================================
//  Z1 · RACCORDEMENT 3 — UN SEUL CLASSEMENT (concept ch. 7, « Les sept raccordements » et « Chaque assistant, avant et
//  après » : le Planungsassistent « classe aussi par effet sur logement, trajets, matériel et enveloppe LV ; ses postes
//  non pourvus deviennent des écarts chiffrés en heures »). Clé zwilling:raccord_36_1213 — AUS : aucun appel.
//
//  Fonctions PURES. Rien n'est écrit, rien n'est lu au réseau : elles prennent ce que l'écran a DÉJÀ lu —
//   · le contexte du Planungsassistent (`ctx` : Stammdaten, matrice des distances de la porte) ;
//   · le monde mesuré que la bande Zwilling a déposé (`welt` : sources unterkunftFehlt, fahrtNachPlanaenderung,
//     materialNichtBereit / nichtErhaltenGemeldet, lvAlarm).
//  Une source absente ou illisible vaut « nicht gemessen », jamais zéro, jamais « ok ».
//
//  Ce qui départage les candidats : seulement ce qui leur est PROPRE (le trajet, et le lit qu'un long trajet demande).
//  Ce qui tient au lieu (matériel, enveloppe LV, lit déjà manquant, Fahrgemeinschaft à revoir) se montre, mais vaut pour
//  tous pareil : il ne change pas le rang, et la raison le dit. Le rang reste celui du Planungsassistent à effet égal
//  (même départage que l'aperçu d'impact : `nachWirkung`). Aucun montant, aucun taux, aucune donnée de santé.
// ============================================================
import { naeheStufe, NAEHE_KM } from "../../../lib/planungsAssistent.js";
import { namensSchluessel } from "../../../lib/format.js";
import { nachWirkung, stundenSumme } from "../etape5/impakt.js";
import { notationAchse } from "../notationImRang.js";   // 163 / A9 : clé propre zwilling:notation_im_rang_1213, AUS = aucun axe
import { lehreWirktAn, wegen } from "../../../lib/erfahrung/lehreWirkt1224.js"; import { lehreMeine } from "../../../lib/erfahrung/lehrenEigen1224.js"; import { schalterAn } from "../../../data/backendFlag.js"; import { lehrenNebenan, kundeAusWochen } from "./gedaechtnis.js";   // N4 13.12 · 203 suite (raccordements 3 et 7) : le juge unique d'Erfahrung, via r36

/** N4 · 13.12.2026 — ligne 203 (M4.5, raccordements 3/6/7) : dans le brouillon de la SEMAINE, les lignes portent sur des
 *  chantiers différents ; ce qui tient au lieu (logement déjà manquant, matériel pas prêt) n'y vaut donc plus « pour tous
 *  pareil » et pèse dans le rang. Clé zwilling:ort_im_rang_1213, AUS : le rang d'hier. Le rang des candidats d'UNE
 *  Schicht (wirkungsRangliste : un seul lieu) ne change pas — là, le lieu vaut vraiment pour tous. */
export const ORT_IM_RANG_SCHALTER = "zwilling:ort_im_rang_1213";
export function ortImRangAn() { try { return schalterAn(ORT_IM_RANG_SCHALTER) === true; } catch { return false; } }
/** Le poids du lieu : 3 par effet contraire mesuré au lieu (logement manquant, matériel pas prêt) — moins qu'un effet
 *  contraire propre à la personne (10), plus qu'un trajet inconnu (1). Le lit déjà compté contre la personne (long
 *  trajet) ne compte pas deux fois. */
export const ORT_GEWICHT = 3;
/** N4 · 13.12.2026 — ligne 203, suite (raccordements 3 et 7 : Erfahrung dans le brouillon). Même clé. Une leçon qui vaut
 *  pour le chantier de la ligne (client lu dans le plan, fonction du poste ; juge `lehrenFuer` via `lehrenNebenan`) pèse
 *  2 par leçon, au plus 2 leçons : moins que le lieu mesuré (3), plus qu'un trajet inconnu (1). Une leçon ne décide rien :
 *  elle met la ligne plus loin pour qu'on la regarde, et la raison la cite. Magasin non lu / muet : rien ne pèse. */
export const ERFAHRUNG_GEWICHT = 2;
export const ERFAHRUNG_MAX = 2;
export function erfahrungAmOrt(lehren, { baustelle = "", funktion = "", wochen = null } = {}) {
  if (!Array.isArray(lehren)) return [];
  const kunde = kundeAusWochen(wochen, baustelle) || "";
  const r = lehrenNebenan(lehren, { baustelle, kunde, funktion });
  return r.stand === "gelesen" ? r.treffen.slice(0, ERFAHRUNG_MAX).map((t) => t.text) : [];
}
export function ortMinus(achsen, ort) {
  const o = ort || {};
  const bettEigen = achsen.some((a) => a.key === "unterkunft" && !a.ort && a.stand === STAND.MINUS);
  const gruende = [];
  if (o.unterkunft && o.unterkunft.stand === "offen" && !bettEigen) gruende.push("Am Ort fehlt schon eine Unterkunft");
  if (o.material && o.material.stand === "offen") gruende.push("Material am Ort nicht bereit");
  return gruende;
}

const txt = (v) => (v == null ? "" : String(v).trim());
const norm = (v) => txt(v).toLowerCase().replace(/\s+/g, " ");

/** Les états d'un axe. */
export const STAND = Object.freeze({ PLUS: "plus", MINUS: "minus", NEUTRAL: "neutral", UNGEMESSEN: "ungemessen" });

/** Les sources du monde mesuré lues par axe, dans l'ordre de préférence (la forme nommée d'abord). */
export const ORT_QUELLEN = Object.freeze({
  unterkunft: ["unterkunftFehlt"],
  fahrt: ["fahrtNachPlanaenderung"],
  material: ["nichtErhaltenGemeldet", "materialNichtBereit"],
  lv: ["lvAlarm"],
});

/** Une source → { gemessen, liste } ; un compte nu (sans lieu) n'est pas attribuable à un chantier : gemessen=false. */
function quelle(welt, namen) {
  if (!welt || typeof welt !== "object") return { gemessen: false, liste: null };
  for (const q of namen) {
    const v = welt[q];
    if (Array.isArray(v)) return { gemessen: true, liste: v.filter((x) => x && typeof x === "object") };
  }
  return { gemessen: false, liste: null };
}

/** Un cas porte-t-il sur ce chantier ? Le nom de la Baustelle, à l'identique (casse et espaces mis à part). */
const amOrt = (x, b) => !!b && (norm(x.baustelle) === b || norm(x.ort) === b);
/** L'enveloppe LV se nomme par le projet ou le Los : elle vaut pour le chantier si son nom le contient. */
const lvAmOrt = (x, b) => !!b && b.length >= 3 && (norm(x.name) === b || norm(x.name).includes(b) || norm(x.baustelle) === b);

/**
 * Ce que le lieu impose, pour tous les candidats pareil.
 * → { unterkunft, fahrt, material, lv } ; chacun { stand: "offen"|"frei"|"ungemessen", zahl }.
 *   « frei » = la source a répondu et ne nomme rien ici ; pour le LV, seulement si AUCUN Los n'est en alarme
 *   (un Los en alarme qu'on ne sait pas rattacher reste « ungemessen »).
 */
export function ortsLage(welt, baustelle) {
  const b = norm(baustelle);
  const aus = {};
  for (const [achse, namen] of Object.entries(ORT_QUELLEN)) {
    const q = quelle(welt, namen);
    if (!q.gemessen || !b) { aus[achse] = { stand: "ungemessen", zahl: null }; continue; }
    if (achse === "lv") {
      const hier = q.liste.filter((x) => lvAmOrt(x, b)).length;
      aus.lv = hier ? { stand: "offen", zahl: hier } : q.liste.length ? { stand: "ungemessen", zahl: null } : { stand: "frei", zahl: 0 };
      continue;
    }
    const hier = q.liste.filter((x) => amOrt(x, b)).length;
    aus[achse] = hier ? { stand: "offen", zahl: hier } : { stand: "frei", zahl: 0 };
  }
  return aus;
}

function startAdresse(ctx, name) {
  const sd = (ctx && ctx.sd) || {};
  const k = namensSchluessel(name);
  const m = (Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : []).find((x) => x && namensSchluessel(x.name) === k);
  return (m && txt(m.start)) || "";
}

/** Le trajet d'un candidat : « nah » | « mittel » | « fern » | null (non mesuré : adresse ou distance manquante). */
export function wegStufe(ctx, name, adresse) {
  const start = startAdresse(ctx, name);
  if (!start || !txt(adresse)) return null;
  try { const s = naeheStufe(ctx, start, adresse); return s === "nah" || s === "mittel" || s === "fern" ? s : null; } catch { return null; }
}

/** Les quatre axes d'un candidat, avec la phrase allemande de chacun. `ort` : `ortsLage(...)`. */
export function kandidatAchsen(name, { ctx = null, adresse = "", ort = null, funktion = "" } = {}) {
  const o = ort || ortsLage(null, "");
  const weg = wegStufe(ctx, name, adresse);
  const achsen = [];
  // Trajet (et Fahrgemeinschaft du lieu, pour information).
  if (weg === "nah") achsen.push({ key: "weg", stand: STAND.PLUS, text: `Kurzer Weg (bis ${NAEHE_KM.nah} km)` });
  else if (weg === "mittel") achsen.push({ key: "weg", stand: STAND.NEUTRAL, text: `Mittlerer Weg (${NAEHE_KM.nah}–${NAEHE_KM.mittel} km)` });
  else if (weg === "fern") achsen.push({ key: "weg", stand: STAND.MINUS, text: `Weiter Weg (über ${NAEHE_KM.mittel} km)` });
  else achsen.push({ key: "weg", stand: STAND.UNGEMESSEN, text: "Weg nicht gemessen (Adresse oder Entfernung fehlt)" });
  if (o.fahrt.stand === "offen") achsen.push({ key: "fahrt", stand: STAND.NEUTRAL, ort: true, text: "Fahrgemeinschaft zu dieser Baustelle wird neu geordnet" });
  else if (o.fahrt.stand === "ungemessen") achsen.push({ key: "fahrt", stand: STAND.UNGEMESSEN, ort: true, text: "Fahrgemeinschaft nicht gemessen" });
  // Logement : seul un long trajet demande un lit.
  if (weg === "nah" || weg === "mittel") achsen.push({ key: "unterkunft", stand: STAND.PLUS, text: "Kein Bett nötig" });
  else if (weg === "fern") {
    if (o.unterkunft.stand === "offen") achsen.push({ key: "unterkunft", stand: STAND.MINUS, text: "Braucht ein Bett — am Ort fehlt schon eine Unterkunft" });
    else achsen.push({ key: "unterkunft", stand: STAND.UNGEMESSEN, text: "Braucht ein Bett — freies Bett am Ort nicht gemessen" });
  } else achsen.push({ key: "unterkunft", stand: STAND.UNGEMESSEN, text: "Bettbedarf nicht gemessen" });
  // Matériel : au lieu (la dotation par personne n'est pas lue ici).
  if (o.material.stand === "offen") achsen.push({ key: "material", stand: STAND.MINUS, ort: true, text: "Material am Ort nicht bereit" });
  else if (o.material.stand === "frei") achsen.push({ key: "material", stand: STAND.NEUTRAL, ort: true, text: "Material am Ort: nichts offen" });
  else achsen.push({ key: "material", stand: STAND.UNGEMESSEN, ort: true, text: "Material nicht gemessen" });
  // Enveloppe LV du projet.
  if (o.lv.stand === "offen") achsen.push({ key: "lv", stand: STAND.MINUS, ort: true, text: "LV-Rahmen fast ausgeschöpft — jede Stunde mehr prüfen" });
  else if (o.lv.stand === "frei") achsen.push({ key: "lv", stand: STAND.NEUTRAL, ort: true, text: "LV-Rahmen: kein Alarm" });
  else achsen.push({ key: "lv", stand: STAND.UNGEMESSEN, ort: true, text: "LV-Rahmen nicht gemessen" });
  const notation = notationAchse(name, { ctx, funktion, STAND }); if (notation) achsen.push(notation);   // 163 : AUS → null
  return achsen;
}

/** Ce qui pèse contre le candidat LUI-MÊME (les axes du lieu exclus). */
export const eigeneMinus = (achsen) => achsen.filter((a) => !a.ort && a.stand === STAND.MINUS && a.gewicht == null).length;   // 163 : un axe à poids propre (Notation) compte à part
/** Le poids du tri : un effet contraire mesuré pèse plus que tout inconnu ; un trajet inconnu passe après un trajet
 *  connu sans effet contraire, jamais devant (même règle que les heures : l'inconnu après le zéro). */
export const wirkungsGewicht = (achsen) => eigeneMinus(achsen) * 10
  + achsen.filter((a) => a.key === "weg" && a.stand === STAND.UNGEMESSEN).length
  + achsen.reduce((n, a) => n + (a.gewicht != null && a.stand === STAND.MINUS ? Number(a.gewicht) || 0 : 0), 0);   // 163 : AUS → 0

/** La raison du rang, en allemand, sans nombre technique. */
export function begruendung(achsen, { rang, vorher } = {}) {
  const eigen = achsen.filter((a) => !a.ort && a.stand !== STAND.UNGEMESSEN);
  const minus = eigen.filter((a) => a.stand === STAND.MINUS).map((a) => a.text);
  const plus = eigen.filter((a) => a.stand === STAND.PLUS).map((a) => a.text);
  const teile = [];
  if (minus.length) teile.push(`Weiter hinten: ${minus.join(", ")}`);
  else if (plus.length) teile.push(`Vorne: ${plus.join(", ")}`);
  else teile.push("Weg und Bett nicht gemessen — hinter Kandidaten mit bekanntem kurzem Weg");
  if (rang != null && vorher != null && rang !== vorher) teile.push(`im Assistenten Platz ${vorher}`);
  if (achsen.some((a) => a.ort && a.stand === STAND.MINUS)) teile.push("Ort gilt für alle gleich");
  return teile.join(" · ");
}

/**
 * Raccordement 3 — les candidats du Planungsassistent rangés par leur effet sur la chaîne de l'heure.
 * `kandidaten` : les noms, dans l'ordre du Planungsassistent. → [{ name, rang, vorher, achsen, grund }]
 * Même tri que l'aperçu d'impact (`nachWirkung`) : moins d'effets contre lui d'abord (un trajet inconnu après un trajet
 * connu sans effet contraire), puis l'ordre du Planungsassistent.
 */
export function wirkungsRangliste(kandidaten, { ctx = null, adresse = "", welt = null, baustelle = "" } = {}) {
  const ort = ortsLage(welt, baustelle);
  const optionen = (Array.isArray(kandidaten) ? kandidaten : []).filter(Boolean).map((name, i) => {
    const achsen = kandidatAchsen(name, { ctx, adresse, ort });
    return { name, vorher: i + 1, achsen, offeneStunden: 0, rot: wirkungsGewicht(achsen) };
  });
  return nachWirkung(optionen).map((o) => ({ name: o.name, rang: o.rang, vorher: o.vorher, achsen: o.achsen,
    grund: begruendung(o.achsen, { rang: o.rang, vorher: o.vorher }) }));
}

/**
 * Les postes non pourvus d'un brouillon (ou d'une liste « Zu tun ») → l'écart chiffré en heures, par la même mesure que
 * l'aperçu d'impact (`stundenSumme` : heures du plan, pause non déduite). Heures inconnues : `stunden` null.
 */
export function lueckeInStunden(posten) {
  const l = (Array.isArray(posten) ? posten : []).filter(Boolean);
  const h = stundenSumme(l);
  return { posten: l.length, stunden: h.stunden, bekannt: h.bekannt };
}

/** La phrase de l'écart. */
export function lueckeText(lk) {
  if (!lk || !lk.posten) return "Kein Posten bleibt offen.";
  const p = `${lk.posten} ${lk.posten === 1 ? "Posten bleibt" : "Posten bleiben"} offen`;
  if (lk.stunden == null) return `${p} — Stunden nicht im Plan`;
  const h = `${String(lk.stunden).replace(".", ",")} Std. ohne Besetzung`;
  return lk.bekannt < lk.posten ? `${p} — mindestens ${h} (${lk.bekannt} von ${lk.posten} mit Uhrzeit)` : `${p} — ${h}`;
}

/**
 * Les propositions du brouillon de la semaine rangées par leur effet (raccordement 3) : la proposition dont la personne
 * pèse le moins contre la chaîne d'abord ; les postes restés vides à la fin, chacun avec ses heures.
 * `zeilen` : `wochenVorschlag(...).zeilen` ; `ctxFuer(zeile)` rend le contexte du jour de la ligne (celui que l'hôte
 * construit déjà), lu une fois par jour.
 * → [{ zeile, rang, achsen, grund, offeneStunden, leer }]
 */
export function vorschlaegeNachWirkung(zeilen, { ctxFuer = null, welt = null, lehren = undefined, wochen = null } = {}) {
  const l = Array.isArray(zeilen) ? zeilen : [];
  const ctxJe = new Map();
  const ctxVon = (z) => {
    const k = z ? txt(z.datum) || String(z.d) : "";
    if (typeof ctxFuer !== "function" || !k) return null;
    if (!ctxJe.has(k)) { let c; try { c = ctxFuer(z); } catch { c = null; } ctxJe.set(k, c); }
    return ctxJe.get(k);
  };
  const optionen = l.map((z, i) => {
    if (!z || !z.vorschlag) {
      const h = stundenSumme([z]);
      return { zeile: z, i, achsen: [], offeneStunden: h.stunden == null ? null : h.stunden, rot: 0, leer: true };
    }
    const ort = ortsLage(welt, z.baustelle);
    const achsen = kandidatAchsen(z.vorschlag, { ctx: ctxVon(z), adresse: z.adresse || "", ort, funktion: z.funktion || "" });
    const amOrt = ortImRangAn() ? ortMinus(achsen, ort) : [];
    const erfahrung = ortImRangAn() ? erfahrungAmOrt(lehren, { baustelle: z.baustelle, funktion: z.funktion, wochen }) : [];
    return { zeile: z, i, achsen, offeneStunden: 0, rot: wirkungsGewicht(achsen) + amOrt.length * ORT_GEWICHT + erfahrung.length * ERFAHRUNG_GEWICHT, amOrt, erfahrung, wort: lehreWirktAn() ? wegen(erfahrung.every((t) => lehren.some((l) => l && l.text === t && lehreMeine(l)))) : "Aus der Erfahrung" };
  });
  // Les postes vides ne concourent pas avec les propositions : ils ferment la liste, dans l'ordre du plan.
  const voll = nachWirkung(optionen.filter((o) => !o.leer));
  const leer = optionen.filter((o) => o.leer);
  return [...voll, ...leer].map((o, k) => ({ zeile: o.zeile, rang: k + 1, achsen: o.achsen,
    grund: o.leer ? "" : erfahrungGrund(ortGrund(begruendung(o.achsen), o.amOrt), o.erfahrung, o.wort), offeneStunden: o.leer ? o.offeneStunden : 0, leer: !!o.leer }));
}

/** La raison, complétée (clé AN) de ce que le lieu fait peser sur le rang de la ligne. */
function ortGrund(grund, amOrt) {
  if (!Array.isArray(amOrt) || !amOrt.length) return grund;
  return `${String(grund).replace(" · Ort gilt für alle gleich", "")} · Weiter hinten wegen des Orts: ${amOrt.join(", ")}`;
}

/** La raison, complétée (clé AN) des leçons qui ont pesé : leur texte, raccourci, jamais un nom de personne ajouté. */
const kurz = (t, n = 90) => { const x = txt(t); if (x.length <= n) return x; const s = x.slice(0, n - 1); const i = s.lastIndexOf(" "); return `${(i > n / 2 ? s.slice(0, i) : s).replace(/[\s,;:—–-]+$/u, "")} …`; };
function erfahrungGrund(grund, erfahrung, wort = "Aus der Erfahrung") {
  if (!Array.isArray(erfahrung) || !erfahrung.length) return grund;
  return `${String(grund).replace(" · Ort gilt für alle gleich", "")} · ${wort}: ${erfahrung.map((t) => kurz(t)).join(" / ")}`;
}
