// ============================================================
//  T05 (12.11.2026) · M1.ba-13 — HEURES : JOUR NON PLANIFIÉ ET RÉCLAMATION.
//
//  Besoin (concept T05, validé par le propriétaire) : le Mitarbeiter ne
//  pouvait ni déclarer un jour travaillé que le Plan ne connaît pas (aide sur
//  un autre chantier), ni réclamer une heure corrigée par la paie ou un jour
//  manquant d'un mois clos (Stunden.jsx : « Monat abgeschlossen: keine
//  Änderung mehr möglich … schreib der Lohnbuchhaltung in Team »).
//
//  CE QUE CE MODULE FAIT : deux types d'Antrag NEUFS, déposés par la porte
//  d'Antrag déjà en place (App.jsx `submit` → state:antraege, journal, cloche) :
//    · « nachmeldung » : date, Baustelle, heures, motif → décidé par la Dispo ;
//    · « reklamation » : la ligne visée, motif, pièce facultative → au Lohn.
//  CE QU'IL NE FAIT JAMAIS : écrire une heure. Une demande n'entre dans aucun
//  calcul (`allEinsaetze`, spiegel, Lohn) — elle n'est pas une Schicht. Après
//  l'accord, la Dispo pose la Schicht dans le Plan (chemin d'aujourd'hui, avec
//  sa Bestätigung) ; le Lohn corrige dans l'app (Abrechnung), jamais par SQL.
//
//  INTERRUPTEUR : read_from["zeit:nachmeldung_reklamation"] = "an".
//  Absent (AUS) = l'écran d'aujourd'hui à l'identique (docs/schalter/zeit-nachmeldung-reklamation.md).
//  Pur, sauf `zeitMeldungAn` (lecture du Schalter).
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const ZEIT_MELDUNG_SCHALTER = "zeit:nachmeldung_reklamation";
export const NACHMELDUNG = "nachmeldung";
export const REKLAMATION = "reklamation";
export const ZEIT_MELDUNG_TYPEN = Object.freeze([NACHMELDUNG, REKLAMATION]);

/** Le Schalter ; toute erreur de lecture = AUS. */
export function zeitMeldungAn() {
  try { return schalterAn(ZEIT_MELDUNG_SCHALTER); } catch { return false; }
}

/** Ce qu'en dit la liste des Anträge (App.jsx ANTRAG_META). */
export const ZEIT_MELDUNG_META = Object.freeze({
  nachmeldung: Object.freeze({ label: "Tag nachgemeldet", wort: "Tag-Nachmeldung" }),
  reklamation: Object.freeze({ label: "Stunden-Reklamation", wort: "Stunden-Reklamation" }),
});

/** Qui reçoit la cloche, qui décide (Standard ; le Rechte-Schirm reste au-dessus). */
export const ZEIT_MELDUNG_ZIELE = Object.freeze({
  nachmeldung: Object.freeze(["dispo:einsatzleiter"]),
  reklamation: Object.freeze(["dispo:lohn"]),
});
export const ZEIT_MELDUNG_ENTSCHEIDER = Object.freeze({
  nachmeldung: Object.freeze(["einsatzleiter", "teamleiter", "chefin", "master"]),
  reklamation: Object.freeze(["lohn", "chefin", "master"]),
});
export const istZeitMeldung = (typ) => ZEIT_MELDUNG_TYPEN.includes(String(typ || ""));
/** Le profil voit-il / décide-t-il ce type ? (pour la liste du bureau, App.jsx) */
export function darfZeitMeldungEntscheiden(drole, typ) {
  const l = ZEIT_MELDUNG_ENTSCHEIDER[String(typ || "")];
  return !!(l && l.includes(String(drole || "")));
}

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const tagOk = (s) => { if (!ISO.test(String(s || ""))) return false; const d = new Date(s + "T12:00:00"); return !isNaN(d) && d.toISOString().slice(0, 10) === s; };
/** « 7,5 » · « 7.5 » · « 7:30 » → minutes ; sinon null. */
export function stundenMinuten(roh) {
  const s = String(roh == null ? "" : roh).trim().replace(",", ".");
  if (!s) return null;
  const m = /^(\d{1,2}):([0-5]\d)$/.exec(s);
  if (m) return +m[1] * 60 + +m[2];
  if (!/^\d{1,2}(\.\d{1,2})?$/.test(s)) return null;
  return Math.round(parseFloat(s) * 60);
}
export const MOTIV_MIN = 5;
export const MAX_MIN_TAG = 16 * 60;

/** Le refus (texte allemand, une phrase) ou null. `heuteIso` : le jour Berlin de l'appel. */
export function nachmeldungFehler(f, heuteIso) {
  if (!f) return "Bitte das Formular ausfüllen.";
  if (!tagOk(f.datum)) return "Bitte ein gültiges Datum wählen.";
  if (heuteIso && f.datum > heuteIso) return "Ein Tag in der Zukunft kann nicht nachgemeldet werden.";
  if (!String(f.baustelle || "").trim()) return "Bitte die Baustelle angeben.";
  const min = stundenMinuten(f.stunden);
  if (min == null || min <= 0) return "Bitte die Stunden angeben (z. B. 8 oder 7:30).";
  if (min > MAX_MIN_TAG) return "Mehr als 16 Stunden an einem Tag sind nicht möglich.";
  if (String(f.motiv || "").trim().length < MOTIV_MIN) return "Bitte kurz begründen (wer hat dich eingesetzt, warum).";
  return null;
}
export function reklamationFehler(f) {
  if (!f) return "Bitte das Formular ausfüllen.";
  if (!tagOk(f.datum)) return "Bitte ein gültiges Datum wählen.";
  if (String(f.motiv || "").trim().length < MOTIV_MIN) return "Bitte kurz beschreiben, was nicht stimmt.";
  return null;
}

/** La charge utile remise à la porte d'Antrag (`submit(typ, payload)`). Aucune heure « Ist » : `gemeldetMin` est une
 *  DÉCLARATION, lue seulement par celui qui décide. `von`/`bis` = le jour, pour les listes datées. */
export function nachmeldungPayload(f, { monatZu = false, entwurfId = null, jetzt = null } = {}) {
  return {
    von: f.datum, bis: f.datum, baustelle: String(f.baustelle).trim(),
    gemeldetMin: stundenMinuten(f.stunden), detail: String(f.motiv).trim(),
    monatAbgeschlossen: !!monatZu, zaehltNicht: true,
    ...(entwurfId ? { entwurfId } : {}), ...(jetzt ? { erstellt: jetzt } : {}),
  };
}
export function reklamationPayload(f, { bezug = null, monatZu = false, fileAtt = null, entwurfId = null, jetzt = null, fremd = null, sakraMaId = null } = {}) {
  return {
    von: f.datum, bis: f.datum, detail: String(f.motiv).trim(), ...(fremd ? { art: IST_BESTREITEN, erfasstVon: { wer: fremd.wer, kanal: fremd.kanal || null }, glockeAuch: bestreitenGlocken(fremd, sakraMaId) } : {}),   // R10 : seulement une Ist saisie par un autre (fremd, passé sous zeit:ist_bestreiten_1121)
    bezug: bezug ? { einsatzId: bezug.id || null, baustelle: bezug.site || bezug.baustelle || null, quelle: bezug.src || null, netMin: bezug.net || 0 } : null,
    monatAbgeschlossen: !!monatZu, zaehltNicht: true,
    ...(fileAtt ? { fileAtt } : {}), ...(entwurfId ? { entwurfId } : {}), ...(jetzt ? { erstellt: jetzt } : {}),
  };
}

/** Le Mitarbeiter suit SES demandes : la liste, la plus récente d'abord. */
export function meineZeitMeldungen(antraege, name, maId = null) {   // ma-audit-fix-1208 CONFORT 8 : `maId` (donné seulement sous la clé) — la fiche d'abord, le nom pour une demande sans maId
  const wer = String(name || "").trim().toLowerCase(); const id = String(maId || "").trim();
  if (!wer && !id) return [];
  const meine = (a) => (id && a.maId ? String(a.maId).trim() === id : !!wer && String(a.name || "").trim().toLowerCase() === wer);
  return (Array.isArray(antraege) ? antraege : [])
    .filter((a) => a && istZeitMeldung(a.typ) && !a.deletedAt && !a.geloescht && meine(a))
    .sort((a, b) => String(b.erstellt || "").localeCompare(String(a.erstellt || "")));
}
export const MELDUNG_OFFEN_TEXT = "offen — wartet auf Prüfung";
/** Le statut en clair, pour le Mitarbeiter. */
export function zeitMeldungStatus(a) {
  const s = String((a && a.status) || "").trim();
  if ((s === "genehmigt" || s === "angenommen") && a.folge && a.folge.erledigtAm) return { text: "erledigt", c: "g" };   // M3 L2 vague 2 (C09) : la suite faite (folge.js, sous zeit:meldung_folge_1130 — sans elle, la marque n'existe pas)
  if (s === "genehmigt" || s === "angenommen") return { text: a.typ === REKLAMATION ? "angenommen — wird korrigiert" : "angenommen — wird eingeplant", c: "g" };
  if (s === "erledigt") return { text: "erledigt", c: "g" };
  if (s === "abgelehnt") return { text: "abgelehnt", c: "r", grund: (a && (a.entscheidGrund || a.grund)) || "" };
  if (s === "storniert" || s === "zurueckgezogen") return { text: "zurückgezogen", c: "p" };
  if (s === "rueckfrage") return { text: "Rückfrage", c: "o", grund: (a && (a.entscheidGrund || a.grund)) || "" };
  return { text: MELDUNG_OFFEN_TEXT, c: "o" };
}

// ============================================================
//  NUIT 21.11.2026 · M8.fuhrpark · R10 (réécriture n°6 de m1/ba-13-t05-1112@edf999fc08, « ajout M1 », OUI M3 ji33) —
//  « ZEITEN BESTREITEN » : une Ist SAISIE PAR UN AUTRE (Sakra : « Ist für das Team », zeitbefund istSetzen ; ou la Dispo)
//  se conteste — une « reklamation » de cette nature (`art: "ist_bestreiten"`), au Lohn ET à qui l'a saisie.
//  Une demande, jamais une heure : rien n'est écrit ici. Clé NEUVE AUS : read_from["zeit:ist_bestreiten_1121"] === "an"
//  (fiche docs/schalter/zeit-ist-bestreiten-1121.md) ; AUS = la prod (Stunden ne lit pas l'auteur, App.jsx n'entend pas glockeAuch).
// ============================================================
export const IST_BESTREITEN = "ist_bestreiten";
export const IST_BESTREITEN_SCHALTER = "zeit:ist_bestreiten_1121";
export function istBestreitenAn() {
  try { return schalterAn(IST_BESTREITEN_SCHALTER) === true; } catch { return false; }
}
const nameGleich = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
/** Qui a saisi cette Ist, si ce n'est PAS le Mitarbeiter lui-même — sinon null. `roh` = `befund.istFuer(e)` (Zeitbefund :
 *  `quelle` = la dernière main {wer, kanal}, `meldung` = ce que le MA a déclaré). Sans heure, ou sans auteur connu : null. */
export function fremdErfasst(roh, name) {
  if (!roh || typeof roh !== "object" || !(roh.von || roh.bis) || !String(name || "").trim()) return null;
  const q = roh.quelle && typeof roh.quelle === "object" ? roh.quelle : null;
  if (q && q.wer) return nameGleich(q.wer, name) ? null : { wer: String(q.wer).trim(), kanal: q.kanal || null };
  const m = roh.meldung && typeof roh.meldung === "object" ? roh.meldung : null;
  if (m && m.wer && !nameGleich(m.wer, name)) return { wer: String(m.wer).trim(), kanal: null };
  return null;
}
/** Les cloches EN PLUS du Lohn pour une Ist contestée : le Sakra (son compte MA), sinon l'Einsatzleitung. Forme bornée :
 *  App.jsx ne prend que `ma:<id>` ou `dispo:einsatzleiter` (au plus deux). */
export function bestreitenGlocken(fremd, sakraMaId) {
  if (!fremd) return [];
  if (fremd.kanal === "sakra" && /^[\w-]{1,64}$/.test(String(sakraMaId || ""))) return ["ma:" + sakraMaId];
  return ["dispo:einsatzleiter"];
}
/** Ce que Stunden lit pour une ligne : l'auteur de l'Ist, seulement sous la clé, jamais pour une Schicht à venir. */
export function fremdFuerZeile(r, befund, name) {
  if (!istBestreitenAn() || !r || r.geplant || !befund || typeof befund.istFuer !== "function") return null;
  try { return fremdErfasst(befund.istFuer(r.e), name); } catch { return null; }
}
