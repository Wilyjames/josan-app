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
import { FLUSS_ZIEL, antwortVorOrtAn } from "../../anforderungen/fuerDichAnsicht.js";   // FAUTE-A2-partiels-09 : antwortVorOrtAn
import { p106An } from "./p106Schalter.js";   // P106 : le bouton d'un dokument_anfordern vers Profil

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
//  P106 (14.11.2026) — UNE DEMANDE DE DOCUMENT SANS AUCUNE PORTE. `dokument_anfordern`
//  est l'un des deux types du serveur (migration 270100) sans entrée dans ANFORDERUNG_TYP :
//  il a bien son Abteilung (HEIM_ABTEILUNG, ci-dessus, F08 du 11.11) et le titre du
//  serveur, donc une carte EST peinte — mais `t.fluss` est null, donc `tab` est null,
//  donc la dernière branche ci-dessous ne pose AUCUN bouton. Le Mitarbeiter lisait
//  « envoie ce document » sans rien pour le faire : l'envers de la doctrine de la maison
//  (« sans handler, pas de bouton » — un écran qui demande sans porte est pire encore).
//  La cible n'est pas à inventer, elle est DÉJÀ TRANCHÉE ailleurs :
//  anforderungen/fuerDichAnsicht.js l.40 — « TRANCHÉ D1 : Dokument senden → Profil
//  (Meine Nachweise) » — et le libellé existe (KARTEN_TEXT.nachweise). On ne déplace pas
//  la carte de fil pour autant : son Abteilung reste « einsatzleitung » (arbitrage CTRL
//  du 18:01Z), parce qu'un déplacement de fil est une autre décision.
export function anforderungKarte(a, opts) {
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
  else if (a.typ === "tankbeleg_anfordern") knoepfe = [ziel(KARTEN_TEXT.beleg, "tank")];
  else if (a.typ === "ln_anfordern") knoepfe = [ziel(KARTEN_TEXT.ln, "plan")];
  else if (a.typ === "aushang_lesebestaetigung") knoepfe = antwortVorOrtAn() ? [antwort(KARTEN_TEXT.gelesen, { ja: true }, true), ziel(KARTEN_TEXT.aushangOeffnen, "chat")] : [ziel(KARTEN_TEXT.gelesen, "chat")];   // FAUTE-A2-partiels-09 (13.11, OUI M1) : sous EIN, « Gelesen & verstanden » répond sur place ; le lien reste à côté
  else if (a.typ === "wochenplan_senden") knoepfe = antwortVorOrtAn() ? [antwort(KARTEN_TEXT.gesehen, { ja: true }, true), ziel(KARTEN_TEXT.plan, "plan")] : [ziel(KARTEN_TEXT.plan, "plan")];   // OUI M1 …4q8n : sous EIN, « Gesehen » répond sur place ; le lien Plan reste
  else if (a.typ === "dokument_anfordern" && !tab && p106An(opts)) knoepfe = [ziel(KARTEN_TEXT.nachweise, "profil")];   // P106 : la cible tranchée en D1, et rien d'autre ne change
  else if (a.typ !== "checkliste" && tab) knoepfe = [ziel(t.ma, tab)];
  return {
    id: a.id, quelle: "anforderung", art: a.typ,
    titel: t.ma,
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

//  P106 (14.11.2026) — LES CARTES RÜCKGABE, DEPUIS LA LECTURE QUI EXISTE DÉJÀ.
//  `rueckgabeKarte` était écrite depuis le 07.11 et personne ne l'appelait. La
//  donnée n'est pas sur la position : la date de retour est posée par la
//  Materialwirtschaft SUR LA SORTIE (`bewegung.typ === "ausgabe"`,
//  `rueckgabeBis`), et l'écran du MA la lit déjà exactement ainsi —
//  `src/modules/maB3/MaterialMa.jsx:57-59` (MT-04). On REPREND cette lecture,
//  on n'en écrit pas une seconde : même règle, même source, même résultat.
//  L'id de la carte : la position n'en a pas (meinMaterial rend `artikelId` et
//  `baustelle`, material/logic.js:2930), donc la carte prend la clef de la
//  position elle-même, `<artikelId>|<baustelle>` — c'est la clef interne de
//  `meinMaterial` (l.2869), stable et unique par position. Rien n'est inventé
//  pour l'œil du Mitarbeiter : la carte montre le nom de l'article et la VRAIE
//  date de la sortie.
/** Les cartes Rückgabe d'un Mitarbeiter : ses positions « noch bei mir » qui portent une date de retour.
 *  `mein` = meinMaterialOhneUnterwegs(...) ; `bewegungen` = les mouvements lus par le même appel. */
export function rueckgabeKartenAus(mein, bewegungen, maName, opts) {
  if (!p106An(opts)) return [];
  const wer = s(maName).toLowerCase();
  if (!wer) return [];
  const letzte = [...(bewegungen || [])].reverse();
  return (mein || []).map((m) => {
    if (!m || !m.artikelId) return null;
    const frist = letzte.find((b) => b && b.typ === "ausgabe" && b.artikelId === m.artikelId
      && (s(b.baustelle) || "—") === m.baustelle && s(b.rueckgabeBis)
      && s(b.empfaenger).toLowerCase() === wer);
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
