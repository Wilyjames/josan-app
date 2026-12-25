// ============================================================
//  M3 · 08.12.2026 — « JUMEAU NUMÉRIQUE ÉTENDU » D'UN MITARBEITER : LA CHAÎNE MODULE → MITARBEITER.
//  Ordre de la propriétaire : « crée un jumeau numérique étendu pour les mitarbeiter » ; « la chaîne (module →
//  mitarbeiter) doit être corrigée » ; « chaque profil reçoit tout ce qu'il doit recevoir ».
//
//  CE FICHIER EST PUR : il ne lit rien. Il reçoit ce que les lectures EXISTANTES ont rendu (quellen.js les fait,
//  par les repositories et les règles en place) et en tire, pour UN Mitarbeiter :
//   · des FILS (faeden) : l'état, qui doit agir maintenant (lui, ou un profil nommé), depuis quand, ce qui bloque
//     et pourquoi, le geste suivant avec l'écran qui le permet ;
//   · des RUPTURES DE CHAÎNE (brueche), pour le bureau : rouge ou orange, une phrase claire en allemand.
//
//  CONTRAT DES SOURCES : chaque source est une « Lesung » :
//     { ok: true, daten }   — lue ;
//     { ok: false, grund }  — lecture refusée ou en échec ;
//     undefined / null      — pas lue.
//  Une source non lue ou en échec rend son domaine « nicht lesbar » — JAMAIS une liste vide (« rien à faire »).
//
//  Vue `sicht` : "ma" (le Mitarbeiter lui-même) ou "buero" (Leitung, Dispo, Verwaltung). En vue "ma", aucun montant
//  sauf SES retenues (Lohnabzug Kraftstoff, Vorschuss, retenue Fuhrpark), déjà visibles ailleurs pour lui ; aucune
//  donnée de paie ; aucune rupture de chaîne (elles parlent de comptes et de profils).
// ============================================================

import { lohnFaeden } from "./lohnEigen.js"; import { krankMitAU } from "../abwesenheit/regeln.js";
import { altWegAn, maAblaufZu } from "../../lib/altWeg1217.js";   // C8 K8b (hotfix:alt_weg_1217) : la carte des clés, rien d'autre

export const NICHT_LESBAR = "nicht lesbar";

/** Les profils, dits comme le menu les dit (lib/roles.js DROLE_LABEL), et « Du » pour le Mitarbeiter. */
export const WER = Object.freeze({
  ma: "Du",
  dispo: "Einsatzleitung (Dispo)",
  lohn: "Lohnbuchhaltung",
  fuhrpark: "Fuhrpark",
  kraftstoff: "Kraftstoff",
  verwaltung: "Verwaltung",
  unterkunft: "Unterkunft",
  lnb: "LN-Management",
  material: "Materialwirtschaft",
  leitung: "Geschäftsführung",
  sakra: "Sakra der Schicht",
  kollege: "Kollege",
  niemand: "niemand",
});

/** Les domaines, dans l'ordre de l'écran. */
export const BEREICHE = Object.freeze([
  ["schichten", "Schichten"],
  ["zeiten", "Zeiten"],
  ["ln", "Leistungsnachweise"],
  ["antraege", "Anträge"],
  ["kraftstoff", "Kraftstoff"],
  ["fuhrpark", "Fuhrpark"],
  ["material", "Material"],
  ["unterkunft", "Unterkunft"],
  ["netz", "Abläufe"],
  ["glocken", "Benachrichtigungen"],
  ["dokumente", "Dokumente"],
]);
/** 23.12 (Chef) : son Lohn, dans SA vue seulement et seulement si l'hôte l'a lu (`quellen.lohn`) ; le bureau a son propre écran. */
export const BEREICH_LOHN = Object.freeze(["lohn", "Lohn"]);

/** L'Ablauf (modèle du netz) qui porte chaque sorte de fil — pour « étape sans destinataire ». */
export const ABLAUF_ZU = Object.freeze({
  urlaub: "urlaub_antrag", krank: "abwesenheit_ersatz", vorschuss: "vorschuss", tausch: "schicht_tausch",
  gespraech: "mitarbeitergespraech", tankbeleg: "tank_beleg_fehlt", panne: "fahrzeug_schaden",
  bussgeld: "strafzettel", verlust: "material_verlust", unterkunft: "unterkunft_einzug", ln: "ln_anforderung",
  schicht: "wochenplan_bestaetigung",
});

const txt = (v) => (v == null ? "" : String(v).trim());
const liste = (v) => (Array.isArray(v) ? v : []);
const ISO = /^\d{4}-\d{2}-\d{2}/;
/** Le jour ISO (AAAA-MM-JJ) d'une valeur, ou null. */
export function tagVon(v) {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v.toISOString().slice(0, 10);
  const s = txt(v);
  if (ISO.test(s)) return s.slice(0, 10);
  const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})/.exec(s);
  if (m) return `${m[3].length === 2 ? 2000 + +m[3] : m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  return null;
}
/** Jours entiers entre deux jours ISO (b − a), ou null. */
export function tageZwischen(a, b) {
  const x = tagVon(a), y = tagVon(b);
  if (!x || !y) return null;
  return Math.round((Date.parse(y + "T12:00:00Z") - Date.parse(x + "T12:00:00Z")) / 86400000);
}
const monatVon = (v) => { const t = tagVon(v); return t ? t.slice(0, 7) : null; };
const datumDe = (v) => { const t = tagVon(v); return t ? `${t.slice(8, 10)}.${t.slice(5, 7)}.${t.slice(0, 4)}` : ""; };
const betragDe = (n) => (Number.isFinite(Number(n)) && n !== null && n !== "" ? `${Number(n).toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €` : null);

/** Une Lesung normalisée : { lesbar, daten, grund }. */
export function lesung(q) {
  if (q && q.ok === true) return { lesbar: true, daten: q.daten, grund: null };
  if (q && q.ok === false) return { lesbar: false, daten: null, grund: txt(q.grund) || NICHT_LESBAR };
  return { lesbar: false, daten: null, grund: "nicht gelesen" };
}

/** Est-ce cette personne ? L'id d'abord ; sans id des deux côtés, le nom (jamais le nom quand les deux ids existent). */
export function istPerson(id, name, ma) {
  const a = txt(id), b = txt(ma && ma.id);
  if (a && b) return a === b;
  const n = txt(name).toLowerCase(), m = txt(ma && ma.name).toLowerCase();
  return !!n && !!m && n === m;
}

// Le geste suivant : l'écran qui le permet, selon la vue (MA : un onglet ; bureau : une vue de la coque).
const ziel = (sicht, ma, buero) => (sicht === "ma" ? (ma ? { tab: ma } : null) : (buero ? { view: buero } : null));

function faden(f) {
  return {
    id: f.id, bereich: f.bereich, titel: f.titel, detail: f.detail || "", zustand: f.zustand,
    ton: f.ton || "blau", am: f.am || null, wer: f.wer || null, seit: tagVon(f.seit) || null,
    blockiert: !!f.blockiert, grund: f.grund || null, geste: f.geste || null,
    ...(f.betrag ? { betrag: f.betrag } : {}), ...(f.erledigt ? { erledigt: true } : {}),
  };
}

// ---------------------------------------------------------------- Schichten
function schichtenFaeden(d, { sicht, ma }) {
  const out = [];
  const det = (e) => [datumDe(e.datum), txt(e.baustelle)].filter(Boolean).join(" · ");
  const gesperrt = !!d.gesperrt;
  for (const e of liste(d.faellige)) out.push(faden({ id: `schicht:${e.id || e.key || det(e)}`, bereich: "schichten",
    titel: "Schicht bestätigen", detail: det(e), zustand: gesperrt ? "wartet auf Freigabe" : "zu bestätigen",
    ton: gesperrt ? "blau" : "orange", am: gesperrt ? "buero" : "ma", wer: gesperrt ? WER.dispo : WER.ma, seit: e.seit || null,
    blockiert: gesperrt, grund: gesperrt ? "Die Woche ist noch nicht freigegeben." : null,
    geste: gesperrt ? null : { text: "Wochenplan bestätigen", ziel: ziel(sicht, "plan", "unbest") } }));
  for (const e of liste(d.geaenderte)) out.push(faden({ id: `schicht-neu:${e.id || det(e)}`, bereich: "schichten",
    titel: "Geänderte Schicht bestätigen", detail: det(e), zustand: "geändert", ton: "orange", am: "ma", wer: WER.ma,
    seit: e.seit || null, geste: { text: "Wochenplan bestätigen", ziel: ziel(sicht, "plan", "unbest") } }));
  for (const e of liste(d.abgelehnte)) out.push(faden({ id: `schicht-ab:${e.id || det(e)}`, bereich: "schichten",
    titel: "Schicht abgelehnt", detail: det(e), zustand: "abgelehnt — die Dispo plant neu", ton: "rot", am: "buero", wer: WER.dispo,
    seit: e.seit || null, geste: { text: sicht === "ma" ? "Im Plan ansehen" : "Unbestätigte Schichten öffnen", ziel: ziel(sicht, "plan", "unbest") } }));
  const n = Number(d.bestaetigt) || 0;
  if (n > 0) out.push(faden({ id: "schicht-ok", bereich: "schichten", titel: "Bestätigte Schichten", detail: `${n}`,
    zustand: "bestätigt", ton: "gruen", erledigt: true }));
  void ma;
  return out;
}

// Tausch et Ersatz vivent dans les Anträge « sonstige » (typ tausch) : demandeur = Tausch, collègue visé = Ersatz.
function tauschFaeden(sonstige, { sicht, ma }) {
  const out = [];
  for (const a of liste(sonstige).filter((x) => x && x.typ === "tausch" && !x.geloescht && !x.deletedAt)) {
    const st = txt(a.status) || "beantragt";
    const ich = istPerson(a.mitarbeiterId, a.name, ma);
    const kollegeIch = istPerson(a.zielMitarbeiterId, a.zielName || a.kollege, ma);
    if (!ich && !kollegeIch) continue;
    const zu = ["abgelehnt", "umgesetzt", "entfallen"].includes(st);
    const det = [datumDe(a.datum || (a.schicht && a.schicht.datum) || a.von), txt(a.baustelle || (a.schicht && a.schicht.baustelle))].filter(Boolean).join(" · ");
    let am = "buero", wer = WER.dispo, zustand = "in Prüfung bei der Dispo", ton = "blau", geste = null;
    if (st === "kollege") {
      if (kollegeIch && !ich) { am = "ma"; wer = WER.ma; zustand = "Ein Kollege bittet dich um Ersatz"; ton = "orange";
        geste = { text: "Antwort geben", ziel: ziel(sicht, "antr", "antr") }; }
      else { am = "kollege"; wer = WER.kollege; zustand = "wartet auf die Zusage des Kollegen"; ton = "orange"; }
    } else if (st === "rueckfrage") { am = ich ? "ma" : "buero"; wer = ich ? WER.ma : WER.dispo; zustand = "Rückfrage"; ton = "orange";
      geste = { text: "Rückfrage beantworten", ziel: ziel(sicht, "antr", "antr") }; }
    else if (st === "genehmigt") { zustand = "genehmigt — wird im Plan getauscht"; ton = "blau"; }
    else if (st === "umgesetzt") { zustand = "im Plan getauscht"; ton = "gruen"; am = null; wer = null; }
    else if (st === "abgelehnt") { zustand = "abgelehnt"; ton = "rot"; am = null; wer = null; }
    else if (st === "entfallen") { zustand = "entfallen"; ton = "grau"; am = null; wer = null; }
    if (sicht !== "ma" && !geste && am === "buero") geste = { text: "Antrag öffnen", ziel: ziel(sicht, null, "antr") };
    out.push(faden({ id: `tausch:${a.id}`, bereich: "schichten", titel: kollegeIch && !ich ? "Ersatz" : "Schichttausch", detail: det,
      zustand, ton, am, wer, seit: a.createdAt || a.erstellt || a.datum, erledigt: zu, grund: st === "entfallen" ? (txt(a.entfallenGrund) || null) : null, geste }));
  }
  return out;
}

// ---------------------------------------------------------------- Zeiten
function zeitenFaeden(d, { sicht }) {
  const out = [];
  for (const e of liste(d.ohneIst)) out.push(faden({ id: `ist:${e.id || e.datum}`, bereich: "zeiten", titel: "Ist-Zeit fehlt",
    detail: [datumDe(e.datum), txt(e.baustelle)].filter(Boolean).join(" · "), zustand: "noch nicht erfasst", ton: "orange",
    am: e.sakra ? "buero" : "ma", wer: e.sakra ? WER.sakra : WER.ma, seit: e.datum,
    geste: { text: sicht === "ma" ? "Ist-Zeit eintragen" : "Stunden ansehen", ziel: sicht === "ma" && e.schicht ? { tab: "plan", schicht: e.schicht } : ziel(sicht, "plan", "plan") } }));
  for (const a of liste(d.meldungen)) {
    const st = txt(a.status);
    const reklam = a.typ === "reklamation";
    const offen = !["genehmigt", "angenommen", "erledigt", "abgelehnt", "storniert", "zurueckgezogen"].includes(st);
    const rueck = st === "rueckfrage";
    const zu = (st === "genehmigt" || st === "angenommen") && !(a.folge && a.folge.erledigtAm);
    out.push(faden({ id: `zeit:${a.id}`, bereich: "zeiten", titel: reklam ? "Stunden-Reklamation" : "Tag-Nachmeldung",
      detail: [datumDe(a.von), txt(a.baustelle)].filter(Boolean).join(" · "),
      zustand: rueck ? "Rückfrage" : offen ? "wartet auf Prüfung" : zu ? (reklam ? "angenommen — wird korrigiert" : "angenommen — wird eingeplant") : st === "abgelehnt" ? "abgelehnt" : "erledigt",
      ton: rueck ? "orange" : offen ? "blau" : zu ? "blau" : st === "abgelehnt" ? "rot" : "gruen",
      am: rueck ? "ma" : (offen || zu) ? "buero" : null, wer: rueck ? WER.ma : (offen || zu) ? (reklam ? WER.lohn : WER.dispo) : null,
      seit: a.erstellt || a.createdAt || a.von, erledigt: !offen && !zu && !rueck,
      grund: st === "abgelehnt" || rueck ? (txt(a.entscheidGrund || a.grund) || null) : null,
      geste: rueck ? { text: "Rückfrage beantworten", ziel: ziel(sicht, "stunden", "antr") } : sicht !== "ma" && (offen || zu) ? { text: "Antrag öffnen", ziel: ziel(sicht, null, "antr") } : null }));
  }
  return out;
}

// ---------------------------------------------------------------- LN
const LN_ZUSTAND = { angefordert: "zu hinterlegen", eingereicht: "hinterlegt — wird geprüft", akzeptiert: "akzeptiert", abgelehnt: "abgelehnt — neu hochladen", abgeleitet: "zur Unterschrift", unterschrieben: "unterschrieben" };
function lnFaeden(d, { sicht }) {
  const out = [];
  for (const e of liste(d.eintraege)) {
    const st = txt(e.status) || "angefordert";
    const det = [datumDe(e.datum || e.dd), txt(e.baustelle)].filter(Boolean).join(" · ");
    const ma = st === "angefordert" || st === "abgelehnt" || st === "abgeleitet";
    out.push(faden({ id: `ln:${e.key || det}`, bereich: "ln", titel: "Leistungsnachweis", detail: det, zustand: LN_ZUSTAND[st] || st,
      ton: st === "abgelehnt" ? "rot" : ma ? "orange" : st === "eingereicht" ? "blau" : "gruen",
      am: ma ? "ma" : st === "eingereicht" ? "buero" : null, wer: ma ? WER.ma : st === "eingereicht" ? WER.lnb : null,
      seit: (e.rec && (e.rec.ts || e.rec.am)) || e.datum || e.dd, erledigt: !ma && st !== "eingereicht",
      grund: st === "abgelehnt" ? (txt(e.motiv) || "Abgelehnt ohne Begründung.") : null,
      geste: ma ? { text: "Leistungsnachweis hochladen", ziel: ziel(sicht, "plan", "ln") } : st === "eingereicht" && sicht !== "ma" ? { text: "Prüfen", ziel: ziel(sicht, null, "ln") } : null }));
  }
  for (const a of liste(d.anfragen)) {
    out.push(faden({ id: `ln-anfrage:${a.id || a.key}`, bereich: "ln", titel: "Leistungsnachweis angefordert",
      detail: [txt(a.titel), a.von ? datumDe(a.von) : ""].filter(Boolean).join(" · "),
      zustand: (Number(a.mahnungen) || 0) > 0 ? `erinnert (${Number(a.mahnungen)}×)` : "vom Büro angefordert", ton: "orange",
      am: "ma", wer: WER.ma, seit: a.createdAt || a.am, geste: { text: "Leistungsnachweis hochladen", ziel: ziel(sicht, "plan", "ln") } }));
  }
  return out;
}

// ---------------------------------------------------------------- Anträge
const ALT_TITEL = { urlaub: "Urlaub", krank: "Krankmeldung / AU", abwesend: "Abwesenheit", gespraech: "Gespräch", sonstiges: "Sonstiger Antrag", sonstige: "Sonstiger Antrag" };
const ALT_ENTSCHEIDER = { urlaub: WER.leitung, krank: WER.dispo, abwesend: WER.dispo, gespraech: WER.leitung };
const ZU_STATUS = ["genehmigt", "angenommen", "abgelehnt", "abgezogen", "umgesetzt", "entfallen", "erledigt", "storniert", "zurueckgezogen"];
function antraegeFaeden(d, { sicht, ma }) {
  const out = [];
  for (const a of liste(d.alt)) {
    if (!a || a.deletedAt || a.geloescht || a.typ === "nachmeldung" || a.typ === "reklamation") continue;
    const st = txt(a.status) || "beantragt";
    const titel = ALT_TITEL[a.typ] || (a.typ ? `Antrag (${a.typ})` : "Antrag");
    const offen = !ZU_STATUS.includes(st);
    const rueck = st === "rueckfrage";
    const auFehlt = a.typ === "krank" && !rueck && !krankMitAU(a) && (a.auFehlt === true || (a.au === false));   // 25.12 : la Bescheinigung envoyée après coup (auVorhanden) compte, sinon la ligne revenait et la redemandait
    out.push(faden({ id: `antrag:${a.id}`, bereich: "antraege", titel,
      detail: [datumDe(a.von), a.bis && a.bis !== a.von ? datumDe(a.bis) : ""].filter(Boolean).join(" – "),
      zustand: rueck ? "Rückfrage" : auFehlt ? "AU-Bescheinigung fehlt" : offen ? "wartet auf Entscheidung" : st === "abgelehnt" ? "abgelehnt" : "genehmigt",
      ton: rueck || auFehlt ? "orange" : offen ? "blau" : st === "abgelehnt" ? "rot" : "gruen",
      am: rueck || auFehlt ? "ma" : offen ? "buero" : null, wer: rueck || auFehlt ? WER.ma : offen ? (ALT_ENTSCHEIDER[a.typ] || WER.verwaltung) : null,
      seit: a.erstellt || a.createdAt || a.von, erledigt: !offen && !rueck,
      grund: rueck || st === "abgelehnt" ? (txt(a.entscheidGrund || a.grund) || null) : null,
      geste: rueck || auFehlt ? { text: auFehlt ? "AU nachreichen" : "Rückfrage beantworten", ziel: ziel(sicht, "antr", "antr") }
        : offen && sicht !== "ma" ? { text: "Antrag entscheiden", ziel: ziel(sicht, null, a.typ === "urlaub" || a.typ === "krank" ? "abwesenheiten" : "antr") } : null }));
  }
  for (const a of liste(d.sonstige)) {
    if (!a || a.typ !== "vorschuss" || a.geloescht || a.deletedAt || !istPerson(a.mitarbeiterId, a.name, ma)) continue;
    const st = txt(a.status) || "beantragt";
    const rueck = st === "rueckfrage";
    const genehmigt = st === "genehmigt";
    const zu = ["abgelehnt", "abgezogen", "entfallen", "umgesetzt"].includes(st);
    out.push(faden({ id: `vorschuss:${a.id}`, bereich: "antraege", titel: "Vorschuss", detail: datumDe(a.createdAt || a.erstellt),
      zustand: rueck ? "Rückfrage" : genehmigt ? "genehmigt — wird vom Lohn einbehalten" : st === "abgezogen" ? "vom Lohn einbehalten" : st === "abgelehnt" ? "abgelehnt" : st === "entfallen" ? "entfallen" : "wartet auf Entscheidung",
      ton: rueck ? "orange" : zu ? (st === "abgelehnt" ? "rot" : "grau") : "blau",
      am: rueck ? "ma" : zu ? null : genehmigt ? "buero" : "buero", wer: rueck ? WER.ma : zu ? null : genehmigt ? WER.lohn : WER.leitung,
      seit: a.createdAt || a.erstellt, erledigt: zu, betrag: genehmigt || st === "abgezogen" ? betragDe(a.betrag) : null,
      geste: rueck ? { text: "Rückfrage beantworten", ziel: ziel(sicht, "antr", "antr") } : !zu && sicht !== "ma" ? { text: "Antrag öffnen", ziel: ziel(sicht, null, "antr") } : null }));
  }
  return out;
}

// ---------------------------------------------------------------- Kraftstoff
function kraftstoffFaeden(d, { sicht, heute }) {
  const out = [];
  for (const a of liste(d.anfragen)) {
    if (!a || !a.id) continue;
    const st = txt(a.status);
    const det = [txt(a.nummer), datumDe((a.schichtInfo && a.schichtInfo.datum) || a.createdAt)].filter(Boolean).join(" · ");
    const belegFehlt = !!a.belegFehlt;
    const rueck = a.rueckzahlungStatus === "offen";
    let f;
    if (rueck) f = { titel: "Rückzahlung", zustand: "Rückzahlung offen", ton: "orange", am: "ma", wer: WER.ma, geste: { text: "Im Tank ansehen", ziel: ziel(sicht, "tank", "fuel") } };
    else if (belegFehlt) f = { titel: "Tankbeleg", zustand: "Tankbeleg fehlt", ton: "rot", am: "ma", wer: WER.ma, geste: { text: "Tankbeleg hochladen", ziel: ziel(sicht, "tank", "fuel") } };
    else if (st === "eingereicht") f = { titel: "Kraftstoff-Anfrage", zustand: "wartet auf Freigabe", ton: "blau", am: "buero", wer: WER.kraftstoff, geste: sicht !== "ma" ? { text: "Anfrage prüfen", ziel: ziel(sicht, null, "fuel") } : null };
    else if (st === "angenommen") f = { titel: "Kraftstoff-Anfrage", zustand: "freigegeben — Auszahlung folgt", ton: "blau", am: "buero", wer: WER.kraftstoff };
    else if (st === "beleg_erhalten") f = { titel: "Tankbeleg", zustand: "Beleg wird geprüft", ton: "blau", am: "buero", wer: WER.kraftstoff, geste: sicht !== "ma" ? { text: "Beleg prüfen", ziel: ziel(sicht, null, "fuel") } : null };
    else if (st === "abgelehnt") f = { titel: "Kraftstoff-Anfrage", zustand: "abgelehnt", ton: "rot", grund: txt(a.ablehnungsgrund) || null, erledigt: true };
    else if (st === "ausgezahlt") f = { titel: "Kraftstoff-Anfrage", zustand: "ausgezahlt", ton: "gruen", erledigt: true };
    else f = { titel: "Kraftstoff-Anfrage", zustand: "abgeschlossen", ton: "grau", erledigt: true };
    out.push(faden({ id: `kf:${a.id}`, bereich: "kraftstoff", detail: det, seit: a.createdAt, ...f }));
  }
  for (const l of liste(d.lohnabzuege)) {
    if (!l || !l.id) continue;
    const st = txt(l.status);
    const vorg = st === "vorgeschlagen";
    const tage = tageZwischen(l.createdAt || l.am, heute);
    out.push(faden({ id: `kf-abzug:${l.id}`, bereich: "kraftstoff", titel: "Lohnabzug Kraftstoff", detail: txt(l.monat),
      zustand: vorg ? "vorgeschlagen — die Lohnbuchhaltung entscheidet" : st === "bestaetigt" || st === "entschieden" ? "entschieden" : st || "—",
      ton: vorg ? (tage != null && tage > 14 ? "orange" : "blau") : "grau", am: vorg ? "buero" : null, wer: vorg ? WER.lohn : null,
      seit: l.createdAt || l.am, erledigt: !vorg, betrag: betragDe(l.betrag),
      geste: vorg && sicht !== "ma" ? { text: "Lohnabzug öffnen", ziel: ziel(sicht, null, "fuel") } : null }));
  }
  return out;
}

// ---------------------------------------------------------------- Fuhrpark
function fuhrparkFaeden(d, { sicht }) {
  const out = [];
  if (d.fahrzeug) out.push(faden({ id: "fz", bereich: "fuhrpark", titel: "Fahrzeug", detail: txt(d.fahrzeug.kennzeichen || d.fahrzeug.name),
    zustand: "dir zugeordnet", ton: "gruen", seit: d.fahrzeug.seit, erledigt: true }));
  for (const p of liste(d.pannen)) {
    const zu = p.status === "erledigt";
    out.push(faden({ id: `panne:${p.id}`, bereich: "fuhrpark", titel: "Panne / Schaden", detail: [txt(p.kennzeichen), datumDe(p.datum || p.createdAt)].filter(Boolean).join(" · "),
      zustand: txt(p.status) || "gemeldet", ton: zu ? "gruen" : "blau", am: zu ? null : "buero", wer: zu ? null : p.status === "bei der Leitung" ? WER.leitung : WER.fuhrpark,
      seit: p.createdAt || p.datum, erledigt: zu, geste: !zu && sicht !== "ma" ? { text: "Ereignis öffnen", ziel: ziel(sicht, null, "fzereignis") } : null }));
  }
  for (const a of liste(d.anfragen)) {
    const zu = a.status === "erledigt";
    out.push(faden({ id: `fz-anfrage:${a.id}`, bereich: "fuhrpark", titel: "Fahrzeug-Anfrage", detail: txt(a.grund),
      zustand: zu ? (txt(a.antwort) || "erledigt") : "offen", ton: zu ? "gruen" : "blau", am: zu ? null : "buero", wer: zu ? null : WER.fuhrpark,
      seit: a.createdAt, erledigt: zu, geste: !zu && sicht !== "ma" ? { text: "Anfrage öffnen", ziel: ziel(sicht, null, "fzpostfach") } : null }));
  }
  for (const b of liste(d.bussgelder)) {
    const ab = b.abzug || null;
    const vorg = ab && ab.status === "vorgeschlagen";
    out.push(faden({ id: `bussgeld:${b.id}`, bereich: "fuhrpark", titel: b.typ === "unfall" ? "Unfall (Selbstbeteiligung)" : "Bußgeld",
      detail: datumDe(b.datum), zustand: vorg ? "Lohnabzug vorgeschlagen — die Lohnbuchhaltung entscheidet" : ab && ab.status === "entschieden" ? "Lohnabzug entschieden" : ab && ab.status === "zurueckgezogen" ? "Lohnabzug zurückgezogen" : "erfasst",
      ton: vorg ? "blau" : "grau", am: vorg ? "buero" : null, wer: vorg ? WER.lohn : null, seit: b.createdAt || b.datum, erledigt: !vorg,
      betrag: ab && (vorg || ab.status === "entschieden") ? betragDe(ab.betrag != null ? ab.betrag : b.kosten) : null,
      geste: vorg && sicht !== "ma" ? { text: "Ereignis öffnen", ziel: ziel(sicht, null, "fzereignis") } : null }));
  }
  return out;
}

// ---------------------------------------------------------------- Material
function materialFaeden(d, { sicht }) {
  const out = [];
  const n = Number(d.uebergaben) || 0;
  if (n > 0) out.push(faden({ id: "mat-uebergabe", bereich: "material", titel: "Material-Übergabe annehmen", detail: `${n} ${n === 1 ? "Übergabe" : "Übergaben"}`,
    zustand: "wartet auf deine Annahme", ton: "orange", am: "ma", wer: WER.ma, geste: { text: "Übergabe annehmen", ziel: ziel(sicht, "material", "material") } }));
  const h = liste(d.halte);
  if (h.length) out.push(faden({ id: "mat-bei-dir", bereich: "material", titel: "Material bei dir", detail: `${h.length} ${h.length === 1 ? "Position" : "Positionen"}`,
    zustand: "ausgegeben", ton: "gruen", erledigt: true, geste: { text: "Material ansehen", ziel: ziel(sicht, "material", "material") } }));
  for (const v of liste(d.verluste)) {
    const ab = v.abzug || null;
    const vorg = ab && ab.status === "vorgeschlagen";
    out.push(faden({ id: `mat-verlust:${v.id}`, bereich: "material", titel: v.typ === "schaden" ? "Material-Schaden" : "Material-Verlust",
      detail: [txt(v.artikel || v.artikelName), datumDe(v.datum || v.ts)].filter(Boolean).join(" · "),
      zustand: vorg ? "Lohnabzug vorgeschlagen — die Lohnbuchhaltung entscheidet" : "gebucht", ton: vorg ? "blau" : "grau",
      am: vorg ? "buero" : null, wer: vorg ? WER.lohn : null, seit: v.datum || v.ts, erledigt: !vorg,
      betrag: vorg || (ab && ab.status === "entschieden") ? betragDe(ab.betrag) : null }));
  }
  return out;
}

// ---------------------------------------------------------------- Unterkunft
function unterkunftFaeden(d, { sicht }) {
  const out = [];
  const z = d.zuweisung;
  if (z) out.push(faden({ id: "uk", bereich: "unterkunft", titel: "Unterkunft", detail: [txt(z.name), z.bis ? `bis ${datumDe(z.bis)}` : ""].filter(Boolean).join(" · "),
    zustand: "zugewiesen (Einsatztabelle)", ton: "gruen", seit: z.von, erledigt: true, geste: { text: "Unterkunft ansehen", ziel: ziel(sicht, "profil", "unterkunft") } }));
  else if (d.zuweisung === null) out.push(faden({ id: "uk-keine", bereich: "unterkunft", titel: "Unterkunft", zustand: "keine Zuweisung heute", ton: "grau", erledigt: true }));
  if (d.kaution) {
    const k = d.kaution;
    out.push(faden({ id: "uk-kaution", bereich: "unterkunft", titel: "Kaution", detail: txt(k.haus),
      zustand: k.status === "gezahlt" ? "gezahlt" : k.status === "zurueck" ? "zurückgezahlt" : k.status === "einbehalten" ? "einbehalten" : "nicht erfasst",
      ton: k.status ? "grau" : "orange", am: k.status ? null : "buero", wer: k.status ? null : WER.unterkunft, erledigt: !!k.status,
      geste: !k.status && sicht !== "ma" ? { text: "Vertrag öffnen", ziel: ziel(sicht, null, "unterkunft") } : null }));
  }
  return out;
}

// ---------------------------------------------------------------- Netz (Abläufe)
function netzFaeden(d, { sicht }) {
  const out = [];
  for (const s of liste(d.schritte)) {
    const sch = s.schritt || {};
    out.push(faden({ id: `netz:${(s.aufgabe && s.aufgabe.id) || `${s.name}-${s.nr}`}`, bereich: "netz", titel: txt(sch.titel) || "Ablauf-Schritt",
      detail: [txt(s.name), s.nr && s.anzahl ? `Schritt ${s.nr}/${s.anzahl}` : ""].filter(Boolean).join(" · "),
      zustand: s.wartetAufTeile ? "wartet auf andere Teile" : "offen", ton: "orange",
      am: sicht === "ma" ? "ma" : "buero", wer: sicht === "ma" ? WER.ma : (txt(sch.profil) ? (WER[sch.profil] || txt(sch.profil)) : WER.niemand),
      seit: s.aufgabe && (s.aufgabe.createdAt || s.aufgabe.erstellt), blockiert: !!s.wartetAufTeile,
      geste: { text: "Schritt öffnen", ziel: ziel(sicht, "heute", "mein_zwilling") } }));
  }
  return out;
}

// ---------------------------------------------------------------- Glocken
function glockenFaeden(d, { sicht }) {
  const ung = liste(d).filter((n) => n && !n.gelesen_am && !n.gelesen && !n.read);
  if (!ung.length) return [];
  const alt = ung.map((n) => tagVon(n.seit || n.createdAt || n.ts)).filter(Boolean).sort()[0] || null;
  return [faden({ id: "glocken", bereich: "glocken", titel: "Ungelesene Benachrichtigungen", detail: `${ung.length}`,
    zustand: "ungelesen", ton: "orange", am: "ma", wer: WER.ma, seit: alt, geste: sicht === "ma" ? { text: "Glocke öffnen", ziel: ziel(sicht, "heute", null) } : null })];
}

// ---------------------------------------------------------------- Dokumente
function dokumenteFaeden(d, { sicht }) {
  const out = [];
  for (const x of liste(d.zuUnterschreiben)) out.push(faden({ id: `dok:${x.id}`, bereich: "dokumente", titel: txt(x.wort) || "Dokument",
    detail: [txt(x.baustelle), datumDe(x.von)].filter(Boolean).join(" · "), zustand: "zu unterschreiben", ton: "orange", am: "ma", wer: WER.ma,
    seit: x.von, geste: { text: "Unterschreiben", ziel: ziel(sicht, "heute", null) } }));
  for (const x of liste(d.wartet)) out.push(faden({ id: `dok-w:${x.id}`, bereich: "dokumente", titel: txt(x.wort) || "Dokument",
    detail: txt(x.baustelle), zustand: "wartet auf Pflichtangaben", ton: "blau", am: "buero", wer: WER.sakra, blockiert: true,
    grund: liste(x.fehlt).length ? `Es fehlt: ${liste(x.fehlt).join(", ")}` : "Pflichtangaben fehlen." }));
  const psa = Number(d.psaOffen) || 0;
  if (psa > 0) out.push(faden({ id: "psa", bereich: "dokumente", titel: "PSA & Kleidung bestätigen", detail: `${psa}`, zustand: "offen",
    ton: "orange", am: "ma", wer: WER.ma, geste: { text: "PSA bestätigen", ziel: ziel(sicht, "heute", null) } }));
  return out;
}

const BAUER = {
  schichten: schichtenFaeden, zeiten: zeitenFaeden, ln: lnFaeden, antraege: antraegeFaeden, kraftstoff: kraftstoffFaeden,
  fuhrpark: fuhrparkFaeden, material: materialFaeden, unterkunft: unterkunftFaeden, netz: netzFaeden, glocken: glockenFaeden, dokumente: dokumenteFaeden,
};

// ================================================================ RUPTURES DE CHAÎNE
function bruch(stufe, id, bereich, satz) { return { stufe, id, bereich, satz }; }

/** Les détecteurs. Chacun lit les sources LUES ; une source illisible ne fabrique aucune rupture (elle est dite « nicht lesbar »). */
export function bruecheFinden({ ma, quellen = {}, heute }) {
  const out = [];
  const L = (k) => lesung(quellen[k]);
  const maId = txt(ma && ma.id);

  // ① Le compte : une cloche « ma:<id> » arrive-t-elle à quelqu'un ?
  const kk = L("konten");
  if (kk.lesbar) {
    const konten = liste(kk.daten);
    const verknuepft = konten.filter((k) => k && txt(k.mitarbeiter_id) && txt(k.mitarbeiter_id) === maId);
    const glocken = L("glocken");
    const hatGlocken = glocken.lesbar && liste(glocken.daten).length > 0;
    if (!verknuepft.length) {
      out.push(bruch(hatGlocken ? "rot" : "orange", "konto-fehlt", "konto", hatGlocken
        ? `Kein Konto ist mit dieser Personalakte verknüpft: ${liste(glocken.daten).length} Benachrichtigung(en) an ma:${maId} erreichen niemanden.`
        : "Kein Konto ist mit dieser Personalakte verknüpft: Benachrichtigungen an diese Person erreichen niemanden."));
    }
    if (verknuepft.length > 1) out.push(bruch("orange", "konto-doppelt", "konto", `${verknuepft.length} Konten sind mit dieser Personalakte verknüpft.`));
    const mail = txt(ma && ma.email).toLowerCase();
    const lose = konten.filter((k) => k && k.role === "mitarbeiter" && !txt(k.mitarbeiter_id) && mail && txt(k.email).toLowerCase() === mail);
    if (lose.length) out.push(bruch("rot", "konto-ohne-akte", "konto", "Ein Mitarbeiter-Konto mit der E-Mail dieser Person ist mit keiner Personalakte verknüpft: es sieht keinen Plan und erhält keine Benachrichtigung."));
  }

  // ② Homonyme : une autre fiche porte le même nom — tout ce qui se relie par le nom peut aller à l'autre.
  const hh = L("stammdaten");
  if (hh.lesbar) {
    const n = txt(ma && ma.name).toLowerCase();
    const andere = liste(hh.daten).filter((m) => m && txt(m.id) !== maId && n && txt(m.name).toLowerCase() === n);
    if (andere.length) out.push(bruch("orange", "homonym", "konto", `Eine weitere Personalakte trägt denselben Namen: Einträge ohne Mitarbeiter-ID können der falschen Person zugeordnet werden.`));
  }

  // ③ Une étape d'Ablauf sans destinataire : le modèle du fil ouvert a une étape sans profil.
  const ab = L("ablaeufe");
  if (ab.lesbar) {
    const tr = L("traeger");   // le porteur des fonctions (illisible : aucune rupture « fonction » n'est fabriquée)
    const modelle = new Map(liste(ab.daten).filter((a) => a && a.id).map((a) => [a.id, a]));
    const aktiv = aktiveSorten(quellen, ma);
    const gesehen = new Set();
    const neuZu = altWegAn();   // C8 K8b (hotfix:alt_weg_1217) : l'Ablauf ACTUEL du catalogue, plus l'ancien Modell v1 ; AUS : comme hier
    for (const sorte of aktiv) {
      const neu = neuZu ? maAblaufZu(sorte) : undefined;
      if (neu === null) {   // le catalogue n'a aucun Ablauf pour cette sorte : la rupture le dit, sans l'ancien id
        if (!gesehen.has(`ohne:${sorte}`)) { gesehen.add(`ohne:${sorte}`); out.push(bruch("orange", `ablauf-fehlt:${sorte}`, "netz", `Für „${sorte}“ ist kein Ablauf hinterlegt: niemand wird schrittweise geführt.`)); }
        continue;
      }
      const id = neu ? neu.id : ABLAUF_ZU[sorte];
      if (!id || gesehen.has(id)) continue;
      gesehen.add(id);
      const m = neu || modelle.get(id);
      if (!m) { out.push(bruch("orange", `ablauf-fehlt:${id}`, "netz", `Für „${sorte}“ ist kein Ablauf hinterlegt (${id}): niemand wird schrittweise geführt.`)); continue; }
      for (const s of liste(m.schritte)) {
        const teile = liste(s.teile);
        // Un destinataire : un profil (étape ou partie), ou une FONCTION (funktion_id) — celle-ci arrive à son porteur.
        const funktionen = [txt(s.funktion_id), ...teile.map((t) => txt(t && t.funktion_id))].filter(Boolean);
        const ohne = !txt(s.profil) && !teile.some((t) => t && txt(t.profil)) && !funktionen.length;
        if (ohne) { out.push(bruch("orange", `schritt-ohne-profil:${id}:${s.nr}`, "netz", `Ablauf „${txt(m.name) || id}“, Schritt ${s.nr} („${txt(s.titel)}“) hat kein Empfänger-Profil: die Aufgabe kommt bei niemandem an.`)); continue; }
        // Une étape par fonction n'est une rupture que si la fonction n'a AUCUN porteur sur la période lue (source lue).
        if (tr.lesbar && !txt(s.profil) && !teile.some((t) => t && txt(t.profil))) {
          const mit = new Set(liste(tr.daten && tr.daten.mitTraeger));
          if (!funktionen.some((f) => mit.has(f))) out.push(bruch("orange", `schritt-funktion-ohne-traeger:${id}:${s.nr}`, "netz", `Ablauf „${txt(m.name) || id}“, Schritt ${s.nr} („${txt(s.titel)}“) geht an eine Funktion, die diese Woche niemand trägt: die Aufgabe kommt bei niemandem an.`));
        }
      }
    }
  }
  const nz = L("netz");
  if (nz.lesbar) for (const s of liste(nz.daten && nz.daten.schritte)) {
    const sch = s && s.schritt;
    if (sch && !txt(sch.profil) && !liste(sch.teile).length && !(s.aufgabe && txt(s.aufgabe.besitzerId || s.aufgabe.besitzerRolle)) && !txt(sch.funktion_id))
      out.push(bruch("rot", `netz-ohne:${s.aufgabe && s.aufgabe.id}`, "netz", `Offener Ablauf-Schritt „${txt(sch.titel)}“ ohne Empfänger.`));
  }

  // ④ Une demande ouverte sur un mois clos : personne ne peut plus l'exécuter.
  const mo = L("monate");
  if (mo.lesbar) {
    const zu = new Set(liste(mo.daten && mo.daten.geschlossen));
    const an = L("antraege");
    if (an.lesbar) {
      for (const a of [...liste(an.daten && an.daten.alt), ...liste(an.daten && an.daten.sonstige)]) {
        if (!a || a.deletedAt || a.geloescht || ZU_STATUS.includes(txt(a.status))) continue;
        if (a.typ === "tausch" || a.typ === "vorschuss" ? !istPerson(a.mitarbeiterId, a.name, ma) : false) continue;
        const m = monatVon(a.von || a.datum);
        if (m && zu.has(m)) out.push(bruch("rot", `antrag-monat-zu:${a.id}`, "antraege", `Offener Antrag (${ALT_TITEL[a.typ] || a.typ}) vom ${datumDe(a.von || a.datum)} liegt in einem abgeschlossenen Monat (${m}): er kann nicht mehr umgesetzt werden.`));
      }
    }
    const zt = L("zeiten");
    if (zt.lesbar) for (const a of liste(zt.daten && zt.daten.meldungen)) {
      const st = txt(a.status);
      if (["genehmigt", "angenommen", "erledigt", "abgelehnt", "storniert", "zurueckgezogen"].includes(st)) continue;
      const m = monatVon(a.von);
      if (m && zu.has(m) && !a.monatAbgeschlossen) out.push(bruch("rot", `zeit-monat-zu:${a.id}`, "zeiten", `Offene ${a.typ === "reklamation" ? "Stunden-Reklamation" : "Tag-Nachmeldung"} vom ${datumDe(a.von)} liegt in einem abgeschlossenen Monat (${m}) und ist dort nicht als Nachtrag markiert.`));
    }
  }

  // ⑤ Un LN « vorhanden » sans document.
  const ln = L("ln");
  if (ln.lesbar) for (const e of liste(ln.daten && ln.daten.eintraege)) {
    if (txt(e.status) !== "akzeptiert") continue;
    const hatDatei = liste(e.dateien).length > 0 || !!(e.rec && e.rec.fileId) || !!e.fileId;
    if (hatDatei) continue;
    const det = [datumDe(e.datum || e.dd), txt(e.baustelle)].filter(Boolean).join(" · ");
    if (e.rec && e.rec.st === "geprueft") out.push(bruch("rot", `ln-ohne-dok:${e.key}`, "ln", `Leistungsnachweis ${det} ist als geprüft markiert, aber es liegt kein Dokument vor.`));
    else if (!e.rec || !e.rec.st) out.push(bruch("orange", `ln-haken:${e.key}`, "ln", `Leistungsnachweis ${det} gilt nur über das Häkchen im Plan als vorhanden — kein Dokument hinterlegt.`));
  }

  // ⑥ Ce qui attend un profil depuis trop longtemps (plus de 14 jours) : le signal est arrivé, personne n'agit.
  const fristTage = 14;
  const kf = L("kraftstoff");
  if (kf.lesbar) for (const l of liste(kf.daten && kf.daten.lohnabzuege)) {
    const t = tageZwischen(l.createdAt || l.am, heute);
    if (l && l.status === "vorgeschlagen" && t != null && t > fristTage) out.push(bruch("orange", `kf-abzug-alt:${l.id}`, "kraftstoff", `Lohnabzug Kraftstoff seit ${t} Tagen vorgeschlagen, ohne Entscheidung der Lohnbuchhaltung.`));
  }
  const an2 = L("antraege");
  if (an2.lesbar) for (const a of liste(an2.daten && an2.daten.alt)) {
    if (!a || a.deletedAt || a.geloescht || ZU_STATUS.includes(txt(a.status)) || txt(a.status) === "rueckfrage") continue;
    const t = tageZwischen(a.erstellt || a.createdAt, heute);
    if (t != null && t > fristTage) out.push(bruch("orange", `antrag-alt:${a.id}`, "antraege", `${ALT_TITEL[a.typ] || "Antrag"} seit ${t} Tagen ohne Entscheidung.`));
  }

  // ⑦ Une cloche adressée à un autre nom de même personne : une cloche « ma:<nom> » au lieu de « ma:<id> ».
  const gl = L("glocken");
  if (gl.lesbar && maId) {
    const nameAn = liste(gl.daten).filter((n) => n && txt(n.an) && txt(n.an) !== `ma:${maId}` && txt(n.an).startsWith("ma:"));
    if (nameAn.length) out.push(bruch("orange", "glocke-adresse", "glocken", `${nameAn.length} Benachrichtigung(en) sind nicht an die Mitarbeiter-ID adressiert: sie erreichen die Person nur über den Namen.`));
  }

  // ⑧ Fuhrpark : un véhicule assigné à une fiche sans compte — ses cloches de Zuordnung partent dans le vide.
  return out;
}

/** Les sortes de fil OUVERTES (pour relier chacune à son Ablauf). */
export function aktiveSorten(quellen = {}, ma = null) {
  const s = new Set();
  const an = lesung(quellen.antraege);
  if (an.lesbar) {
    for (const a of liste(an.daten && an.daten.alt)) if (a && !ZU_STATUS.includes(txt(a.status)) && ABLAUF_ZU[a.typ]) s.add(a.typ);
    for (const a of liste(an.daten && an.daten.sonstige)) if (a && !["abgelehnt", "abgezogen", "umgesetzt", "entfallen"].includes(txt(a.status)) && (a.typ === "vorschuss" || a.typ === "tausch") && (istPerson(a.mitarbeiterId, a.name, ma) || istPerson(a.zielMitarbeiterId, a.zielName, ma))) s.add(a.typ);
  }
  const ln = lesung(quellen.ln);
  if (ln.lesbar && liste(ln.daten && ln.daten.eintraege).some((e) => ["angefordert", "abgelehnt"].includes(txt(e.status)))) s.add("ln");
  const kf = lesung(quellen.kraftstoff);
  if (kf.lesbar && liste(kf.daten && kf.daten.anfragen).some((a) => a && a.belegFehlt)) s.add("tankbeleg");
  const fz = lesung(quellen.fuhrpark);
  if (fz.lesbar) {
    if (liste(fz.daten && fz.daten.pannen).some((p) => p && p.status !== "erledigt")) s.add("panne");
    if (liste(fz.daten && fz.daten.bussgelder).some((b) => b && b.abzug && b.abzug.status === "vorgeschlagen")) s.add("bussgeld");
  }
  const mt = lesung(quellen.material);
  if (mt.lesbar && liste(mt.daten && mt.daten.verluste).some((v) => v && v.abzug && v.abzug.status === "vorgeschlagen")) s.add("verlust");
  const sc = lesung(quellen.schichten);
  if (sc.lesbar && liste(sc.daten && sc.daten.faellige).length) s.add("schicht");
  return [...s];
}

// ================================================================ L'ASSEMBLAGE
/**
 *  @param {{ ma: {id, name, email?}, heute: string, sicht?: "ma"|"buero", quellen: object }} p
 *  @returns {{ bereiche: Array<{ bereich, titel, lesbar, grund, faeden, offen, beiDir }>, brueche: Array, zusammenfassung: object }}
 */
export function ketteBauen({ ma, heute, sicht = "ma", quellen = {} } = {}) {
  const ctx = { sicht: sicht === "buero" ? "buero" : "ma", ma: ma || {}, heute: tagVon(heute) };
  const bereiche = [...BEREICHE.slice(0, 2), ...(ctx.sicht === "ma" && "lohn" in quellen ? [BEREICH_LOHN] : []), ...BEREICHE.slice(2)].map(([bereich, titel]) => {
    // Tausch et Ersatz : de la source des Anträge, rangés sous Schichten.
    if (bereich === "schichten") {
      const sc = lesung(quellen.schichten);
      const an = lesung(quellen.antraege);
      const faeden = [
        ...(sc.lesbar ? BAUER.schichten(sc.daten || {}, ctx) : []),
        ...(an.lesbar ? tauschFaeden(an.daten && an.daten.sonstige, ctx) : []),
      ];
      return abschluss({ bereich, titel, lesbar: sc.lesbar, grund: sc.grund, faeden, teil: !an.lesbar ? "Tausch/Ersatz nicht lesbar" : null });
    }
    const q = lesung(quellen[bereich]);
    if (!q.lesbar) return abschluss({ bereich, titel, lesbar: false, grund: q.grund, faeden: [] });
    let faeden = bereich === "lohn" ? lohnFaeden(q.daten || {}, ctx).map(faden) : BAUER[bereich](q.daten || {}, ctx);
    let teil = null;
    // Un sous-fil illisible dans une source lue (Bußgeld côté MA, Kaution côté MA) : dit, jamais tu.
    if (bereich === "fuhrpark" && q.daten && q.daten.bussgelder === undefined) teil = "Bußgeld/Lohnabzug nicht lesbar";
    if (bereich === "unterkunft" && q.daten && q.daten.kaution === undefined) teil = "Kaution nicht lesbar";
    if (ctx.sicht === "ma") faeden = faeden.map((f) => ohneFremdeBetraege(f));
    return abschluss({ bereich, titel, lesbar: true, grund: null, faeden, teil });
  });
  const brueche = ctx.sicht === "buero" ? bruecheFinden({ ma, quellen, heute: ctx.heute }) : [];
  const alle = bereiche.flatMap((b) => b.faeden);
  const offen = alle.filter((f) => !f.erledigt);
  return {
    bereiche, brueche,
    zusammenfassung: {
      offen: offen.length,
      beiDir: offen.filter((f) => f.am === "ma").length,
      beimBuero: offen.filter((f) => f.am && f.am !== "ma").length,
      blockiert: offen.filter((f) => f.blockiert).length,
      nichtLesbar: bereiche.filter((b) => !b.lesbar).map((b) => b.bereich),
      rot: brueche.filter((b) => b.stufe === "rot").length,
      orange: brueche.filter((b) => b.stufe === "orange").length,
    },
  };
}

// Vue MA : seuls restent les montants de SES retenues (Lohnabzug, Vorschuss, retenue Fuhrpark/Material).
const RETENUE_IDS = /^(kf-abzug|vorschuss|bussgeld|mat-verlust):/;
function ohneFremdeBetraege(f) {
  if (!f.betrag || RETENUE_IDS.test(f.id)) return f;
  const rest = { ...f };
  delete rest.betrag;
  return rest;
}

const RANG = { rot: 0, orange: 1, blau: 2, gruen: 3, grau: 4 };
function abschluss({ bereich, titel, lesbar, grund, faeden, teil = null }) {
  const sortiert = [...faeden].sort((a, b) => (!!a.erledigt - !!b.erledigt) || ((a.am === "ma") ? 0 : 1) - ((b.am === "ma") ? 0 : 1)
    || (RANG[a.ton] ?? 9) - (RANG[b.ton] ?? 9) || String(a.seit || "9").localeCompare(String(b.seit || "9")));
  const offen = sortiert.filter((f) => !f.erledigt);
  return { bereich, titel, lesbar, grund: lesbar ? null : (grund || NICHT_LESBAR), teil, faeden: sortiert,
    offen: offen.length, beiDir: offen.filter((f) => f.am === "ma").length };
}

/** Les besoins de lecture (pour le rapport et l'écran du bureau) : la source, et ce qu'il faudrait. */
export const LESEBEDARF = Object.freeze({
  netz: "Mitarbeiter-Konten lesen keine Ablauf-Aufgaben (state:koordination und state:ketten kommen leer zurück, null statt 42501): ein Leserecht auf die eigenen Ablauf-Schritte fehlt.",
  fuhrpark_bussgeld: "Die Mitarbeiter-Sicht von state:fuhrpark enthält nur eigene Pannen und Fahrzeug-Anfragen, keine Bußgelder und keinen vorgeschlagenen Lohnabzug.",
  unterkunft_kaution: "Die Kaution steht am Mietvertrag (state:unterkunft_vertraege), den ein Mitarbeiter nicht liest.",
  konten: "Die Kontenliste (admin-accounts list) lesen nur Administrator und Zugangs-Leser.",
  ablaeufe: "Die Ablauf-Vorlagen (tagesbericht_ablaeufe_lesen) liest nur die Leitung.",
});
