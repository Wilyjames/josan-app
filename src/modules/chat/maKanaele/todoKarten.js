// ============================================================
//  07.11.2026 · MA v22 · B.k5 point 3 — les cartes « à faire » DANS le chat
//  (maquettes/team.html#ma, wTodoCard / wTodoBtns). PUR : aucune lecture,
//  aucune écriture, aucune règle d'échéance (le serveur les porte).
//
//  Chaque bouton mène à une porte qui EXISTE :
//   - Checkliste, Bestätigen / Ablehnen → team_anforderung_antworten
//     ({ punkte } / { ja }) — le Mitarbeiter répond à SA Anforderung ;
//   - Beleg jetzt senden → onglet Tank ; LN jetzt senden → Plan ;
//   - Erklärung senden → onglet Anträge (MaNkErklaerungen, sa porte) ;
//   - Jetzt zurückbringen → onglet Material (le retour existant) ;
//   - Nachweise hochladen → Profil (Meine Nachweise).
//  « Bitte abholen » (décision B, option a) : prérempli « Bitte abholen: <Artikel> »
//   dans le champ du fil Material — la MA relit, change, et envoie elle-même
//   par le même envoi que tout message (mêmes gardes ; rien ne part sans son geste).
//  Le Mitarbeiter ne lit jamais « Aufgabe » (v23).
// ============================================================
import { ANFORDERUNG_TYP } from "../../anforderungen/index.js";
import { FLUSS_ZIEL, antwortVorOrtAn, einspringenFrage, EINSPRINGEN_WORTE } from "../../anforderungen/fuerDichAnsicht.js";   // FAUTE-A2-partiels-09 : antwortVorOrtAn

const s = (x) => (typeof x === "string" ? x.trim() : "");

/** Wortlaut de la maquette (team.html#ma l. 3081-3093). */
export const KARTEN_TEXT = Object.freeze({
  bestaetigen: "Bestätigen",
  ablehnen: "Ablehnen",
  checklisteFertig: "Checkliste abschließen",
  checklisteTeil: (n, m) => `Senden (${n} von ${m} erledigt)`,
  beleg: "Beleg jetzt senden",
  ln: "LN jetzt senden",
  gelesen: "Gelesen & verstanden", aushangOeffnen: "Aushang öffnen", gesehen: "Gesehen",   // FAUTE-A2-partiels-09 ; wochenplan_senden
  erklaerung: "Erklärung senden",
  erklaerungTitel: "Deine Erklärung ist gefragt",
  zurueck: "Jetzt zurückbringen",
  abholen: "Bitte abholen",
  nachweise: "Nachweise hochladen",
  plan: "Wochenplan ansehen",
});

/** Le fil d'Abteilung où une Anforderung SANS fil nommé se range. */
export const HEIM_ABTEILUNG = Object.freeze({
  schicht_bestaetigen: "einsatzleitung",
  ln_anfordern: "ln",
  tankbeleg_anfordern: "kraftstoff",
  verfuegbarkeit_abfragen: "einsatzleitung",
  aushang_lesebestaetigung: "einsatzleitung",
  checkliste: "einsatzleitung",
  wochenplan_senden: "einsatzleitung", erinnerung: "einsatzleitung", dokument_anfordern: "einsatzleitung",   // F08 (11.11) : les deux types du serveur (270100) sans entrée dans ANFORDERUNG_TYP
});

const ziel = (label, tab, pri = true) => ({ label, ziel: tab, pri });
const antwort = (label, a, pri) => ({ label, antwort: a, pri });

/** Une Anforderung brute (team_fuer_dich_lesen.offen[i]) → carte de chat. */
export function anforderungKarte(a) {
  if (!a || !a.id || !(ANFORDERUNG_TYP[a.typ] || (HEIM_ABTEILUNG[a.typ] && s(a.titel)))) return null;   // F08 : erinnerung / dokument_anfordern → titre du serveur
  const t = ANFORDERUNG_TYP[a.typ] || { ma: s(a.titel), fluss: null };
  const d = a.details && typeof a.details === "object" ? a.details : {};
  const f = a.faelligkeit || {};
  const von = s(a.von_name);
  const punkte = a.typ === "checkliste" && Array.isArray(d.punkte) ? d.punkte.map(s).filter(Boolean) : [];
  const erledigt = a.antwort && Array.isArray(a.antwort.punkte) ? a.antwort.punkte.filter((n) => Number.isInteger(n) && n < punkte.length) : [];
  const fluss = a.fluss || t.fluss;
  const tab = Object.prototype.hasOwnProperty.call(FLUSS_ZIEL, fluss) ? FLUSS_ZIEL[fluss] : null;
  let knoepfe = [];
  if (a.typ === "schicht_bestaetigen") knoepfe = [antwort(KARTEN_TEXT.bestaetigen, { ja: true }, true), antwort(KARTEN_TEXT.ablehnen, { ja: false }, false)];
  else if (einspringenFrage(a)) knoepfe = [antwort(EINSPRINGEN_WORTE[0], { ja: true }, true), antwort(EINSPRINGEN_WORTE[1], { ja: false }, false)];   // 24.12
  else if (a.typ === "tankbeleg_anfordern") knoepfe = [ziel(KARTEN_TEXT.beleg, "tank")];
  else if (a.typ === "ln_anfordern") knoepfe = [ziel(KARTEN_TEXT.ln, "plan")];
  else if (a.typ === "aushang_lesebestaetigung") knoepfe = antwortVorOrtAn() ? [antwort(KARTEN_TEXT.gelesen, { ja: true }, true), ziel(KARTEN_TEXT.aushangOeffnen, "chat")] : [ziel(KARTEN_TEXT.gelesen, "chat")];   // FAUTE-A2-partiels-09 (13.11, OUI M1) : sous EIN, « Gelesen & verstanden » répond sur place ; le lien reste à côté
  else if (a.typ === "wochenplan_senden") knoepfe = antwortVorOrtAn() ? [antwort(KARTEN_TEXT.gesehen, { ja: true }, true), ziel(KARTEN_TEXT.plan, "plan")] : [ziel(KARTEN_TEXT.plan, "plan")];   // OUI M1 …4q8n : sous EIN, « Gesehen » répond sur place ; le lien Plan reste
  else if (a.typ !== "checkliste" && tab) knoepfe = [ziel(t.ma, tab)];
  return {
    id: a.id, quelle: "anforderung", art: a.typ,
    titel: einspringenFrage(a) ? "Kannst du einspringen?" : t.ma,
    zeilen: [von ? "Von " + von : "Von der Disposition", s(d.dokument) && "Dokument: " + s(d.dokument), s(d.text)].filter(Boolean),
    frist: s(f.etikett), dringend: f.gruppe === "dringend" || !!f.ueberfaellig,
    erinnert: Number(a.erinnert_zahl) > 0,
    konv: s(d.konv) || null, abteilung: HEIM_ABTEILUNG[a.typ] || null,
    punkte, erledigtePunkte: erledigt, knoepfe,
  };
}

/** La réponse d'une Checkliste : le bouton dit ce qui part. */
export function checklisteKnopf(karte, gesetzt) {
  const m = karte.punkte.length;
  const n = [...new Set(gesetzt || [])].filter((i) => Number.isInteger(i) && i >= 0 && i < m).length;
  return { label: n === m ? KARTEN_TEXT.checklisteFertig : KARTEN_TEXT.checklisteTeil(n, m), pri: n === m, fertig: n === m };
}

/** Une question d'Abweichung (erklaerungenFuer) encore sans réponse → carte. */
export function erklaerungKarte(e) {
  if (!e || !e.erklaerungId || e.antwortAm) return null;
  return {
    id: "nk:" + e.erklaerungId, quelle: "nk", art: "erkl",
    titel: KARTEN_TEXT.erklaerungTitel,
    zeilen: [s(e.titel), s(e.frage)].filter(Boolean),
    frist: "", dringend: false, erinnert: false,
    konv: null, abteilung: "einsatzleitung",
    punkte: [], erledigtePunkte: [], knoepfe: [ziel(KARTEN_TEXT.erklaerung, "antr")],
  };
}

/** Une position « noch bei mir » avec date de retour → carte (Material). */
export function rueckgabeKarte(p) {
  if (!p || !p.id || !s(p.rueckgabeBis)) return null;
  return {
    id: "rk:" + p.id, quelle: "material", art: "rueck",
    titel: s(p.name) || "Material",
    zeilen: ["Zurück bis " + s(p.rueckgabeBis).slice(0, 10).split("-").reverse().join(".")],
    frist: "", dringend: false, erinnert: false,
    konv: null, abteilung: "material",
    punkte: [], erledigtePunkte: [],
    knoepfe: [ziel(KARTEN_TEXT.zurueck, "material"), { label: KARTEN_TEXT.abholen, vorlage: KARTEN_TEXT.abholen + ": " + (s(p.name) || "Material"), pri: false }],
  };
}

/** P106 (repris de m4/t42-p106-1114) : ce que la personne garde encore (`meinMaterialOhneUnterwegs`) et dont la sortie porte une
 *  date de retour → une carte dans le fil Material. La date vient de la dernière sortie à SON nom, même Baustelle (comme MaterialMa). */
export function rueckgabeKartenAus(mein, bewegungen, maName) {
  const wer = s(maName).toLowerCase();
  const letzte = [...(bewegungen || [])].reverse();
  return (mein || []).map((m) => {
    if (!m || !m.artikelId || !(m.menge > 0)) return null;
    const frist = letzte.find((b) => b && b.typ === "ausgabe" && b.artikelId === m.artikelId
      && (s(b.baustelle) || "—") === m.baustelle && s(b.rueckgabeBis) && s(b.empfaenger).toLowerCase() === wer);
    return frist ? rueckgabeKarte({ id: m.artikelId + "|" + m.baustelle, name: m.name, rueckgabeBis: frist.rueckgabeBis }) : null;
  }).filter(Boolean);
}

/** Des Nachweise demandés → carte (Profil). */
export function nachweisKarte(n) {
  if (!n || !n.id || !s(n.titel)) return null;
  return {
    id: "nw:" + n.id, quelle: "nachweis", art: "dok",
    titel: s(n.titel), zeilen: [s(n.text)].filter(Boolean),
    frist: s(n.frist), dringend: false, erinnert: false,
    konv: null, abteilung: "verwaltung",
    punkte: [], erledigtePunkte: [], knoepfe: [ziel(KARTEN_TEXT.nachweise, "profil")],
  };
}

/** Les cartes d'UN fil : celles qui le nomment, sinon celles de son Abteilung. */
export function kartenFuerFaden(karten, { konvId = null, abteilung = null } = {}) {
  const k = (karten || []).filter(Boolean);
  return k.filter((x) => (x.konv ? x.konv === konvId : !!abteilung && x.abteilung === abteilung));
}
