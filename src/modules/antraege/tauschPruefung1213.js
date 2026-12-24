// ============================================================
//  Z1 · LOT N3 · reste Q2, point 2 (13.12.2026) — LE TAUSCH VÉRIFIÉ AVANT D'ÊTRE ACCEPTÉ (concept 6.P5).
//  Clé `n3:q2_reste_1213` (lue par readFromKarte, seul « an » allume). AUS : rien n'appelle ce fichier.
//
//  Constat : un Schichttausch se jugeait sur deux paroles (le collègue dit oui, l'Einsatzleitung accorde) et sur la
//  forme de la demande — jamais sur CELUI qui reprend la Schicht. Un Helfer pouvait reprendre une Schicht SAS, un
//  collègue dont l'Ersthelfer-Schein était échu ce jour-là aussi, et une Schicht avec « Einweisung ist Pflicht » passait
//  à quelqu'un que personne n'avait jamais eu à confirmer.
//
//  LA RÈGLE (pure, ni React, ni magasin, ni réseau) — pour le collègue nommé, le jour de la Schicht :
//   (a) la FONCTION de la case (le plan : `perDay[tag].funktion`, + `zweitfunktion`) doit figurer dans ses fonctions
//       (`funktionenVon` : la Zuordnung de la Verwaltung d'abord, la fiche des Stammdaten ensuite). Une fonction absente
//       du catalogue, une case sans fonction, une personne absente des Stammdaten, des Stammdaten non lus, une liste de
//       fonctions vide (sauf pour une Schicht Helfer, lue comme la maison lit une liste vide : `mitStandardFunktion`)
//       → « nicht prüfbar », JAMAIS un faux OK et jamais un faux refus ;
//   (b) 23.12.2026, ordre du Chef (« sans la Sperre il ne doit y avoir aucun blocage ») : une Sperre ACTIVÉE pour ce
//       papier et cette fonction refuse (`sperreAktiv`) ; un papier échu sans Sperre n'est qu'un rappel (`expiredCerts`, la règle de la maison, par identifiant : la personne est
//       résolue par son id) ; registre non lu → « nicht prüfbar » ;
//   (c) Schicht « Einweisung ist Pflicht » (Zusatz du jour, `zusatz.js`) : il n'existe AUCUN registre par personne des
//       Einweisungen, et le statut posé sur une Schicht passée ne dit pas QUI a été eingewiesen. On ne déduit donc
//       rien du passé (ce serait deviner) : la Disposition confirme explicitement « Einweisung des Kollegen bestätigt ».
//  Rend { ok, stufe, sperren:[…], hinweise:[…], einweisungPflicht, einweisungNoetig, nichtPruefbar } (phrases allemandes).
//  `ok` n'est vrai que si tout a été LU et que rien ne manque.
// ============================================================
import { readFromKarte } from "../../lib/schalterKarte.js";
import { clean, gleicherName } from "../../lib/format.js"; import { effektiveZelle } from "../../lib/schichtKern.js";
import { dayDate, isoDay } from "../../lib/dates.js";
import { funktionsCode, funktionsLabel, kombiAusText, funktionenTeilen, STANDARD_FUNKTION_CODE } from "../../lib/funktionen.js";
import { funktionenVon } from "../verwaltung/logic.js";
import { expiredCerts } from "../einsatzsteuerung/logic.js";
import { sperreAktiv, nachweisWort, SPERRE_ORT } from "../verwaltung/sperreFrage1223.js";
import { einweisungNormalisieren } from "../einsatzsteuerung/zusatz.js";
import { antragInKraft, antragDecktTag } from "../zeitbefund/adapter.js";

export const Q2_SCHALTER = "n3:q2_reste_1213";
/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function tauschPruefungAn(karte = null) {
  try { return ((karte || readFromKarte()) || {})[Q2_SCHALTER] === "an"; } catch { return false; }
}

export const STUFE = Object.freeze({ OK: "ok", GESPERRT: "gesperrt", EINWEISUNG: "einweisung", ABWESEND: "abwesend", NICHT_PRUEFBAR: "nicht_pruefbar" });

export const TEXT = Object.freeze({
  planUnlesbar: "Diese Schicht ist im Wochenplan nicht zu finden — Qualifikation und Einweisung sind nicht prüfbar. Bitte die Woche im Wochenplan öffnen; steht die Schicht dort nicht mehr, den Antrag ablehnen.",
  keineFunktion: "In der Schicht ist keine Funktion eingetragen — die Qualifikation ist nicht prüfbar.",
  funktionUnbekannt: (f) => `Die Funktion „${f}“ ist im Katalog unbekannt — die Qualifikation ist nicht prüfbar.`,
  stammdatenUngelesen: "Die Stammdaten sind nicht gelesen — die Qualifikation ist nicht prüfbar.",
  personUnbekannt: "Der Kollege steht nicht in den Stammdaten — die Qualifikation ist nicht prüfbar.",
  keineFunktionen: (n) => `Für ${n} sind keine Funktionen hinterlegt — die Qualifikation ist nicht prüfbar.`,
  funktionFehlt: (n, fs) => `${n} hat die Funktion ${fs} nicht (Stammdaten) — die Schicht kann nicht an ${n} gehen.`,
  funktionOk: (n, fs) => `${n} hat die Funktion ${fs}.`,
  qualisUngelesen: "Die Nachweise sind nicht gelesen — abgelaufene Nachweise sind nicht prüfbar.",
  datumFehlt: "Der Tag der Schicht ist unbekannt — abgelaufene Nachweise sind nicht prüfbar.",
  nachweisGesperrt: (n, d, s) => `${n} ist am ${d} gesperrt: ${s} — die Sperre dafür ist eingeschaltet (${SPERRE_ORT}).`,
  nachweisAbgelaufen: (n, d, s) => `Nachweis von ${n} am ${d} abgelaufen: ${s} — Verwaltung kümmert sich, kein Sperrgrund.`,
  nachweisUngelesen: "Die Dokumente der Verwaltung sind nicht gelesen — ob eine Sperre greift, ist nicht prüfbar.",
  abwesend: (n, d) => `${n} ist am ${d} als abwesend eingetragen — wer genehmigt, plant trotzdem ein.`,
  nachweiseOk: (d) => `Keine abgelaufenen Nachweise am ${d}.`,
  einweisungPflicht: (n) => `Für diese Schicht ist eine Einweisung Pflicht. Ein Einweisungsnachweis je Person wird nicht geführt — bitte bestätigen, dass ${n} eingewiesen ist.`,
  einweisungBestaetigt: (n, von) => `Einweisung von ${n} bestätigt${von ? ` (${von})` : ""}.`,
  sperreGenehmigen: "Einweisung des Kollegen nicht bestätigt — für diese Schicht ist eine Einweisung Pflicht. Bitte zuerst bestätigen.",
});

const deDatum = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "");
const zahl = (v) => (v === null || v === undefined || v === "" ? null : (Number.isInteger(+v) ? +v : null));

/** Les codes qu'une écriture de fonction exige : une paire ou un code de combinaison se jugent par SES DEUX fonctions
 *  (funktionen.js : « pour les portes qui jugent une qualification, les DEUX fonctions se jugent »).
 *  → { codes:[…], unbekannt:[écritures sans code] } */
export function geforderteCodes(funktion, zweitfunktion = "") {
  const codes = [], unbekannt = [];
  const nimm = (txt) => {
    const t = clean(txt);
    if (!t) return;
    const kombi = kombiAusText(t);
    if (kombi) { codes.push(kombi.erste, kombi.zweite); return; }
    if (t.includes("/")) { const p = funktionenTeilen(t); nimm(p.funktion); nimm(p.zweitfunktion); return; }
    const c = funktionsCode(t);
    if (c) codes.push(c); else unbekannt.push(t);
  };
  nimm(funktion); nimm(zweitfunktion);
  return { codes: [...new Set(codes)], unbekannt };
}

/** Les codes qu'une personne TIENT (même lecture que les codes exigés, combinaisons dépliées). */
export function gehalteneCodes(liste) {
  const codes = [];
  for (const x of Array.isArray(liste) ? liste : []) codes.push(...geforderteCodes(x).codes);
  return [...new Set(codes)];
}

/** Ce que le plan dit de la Schicht visée : la case (fonction), le jour (Zusatz : Einweisung), la date.
 *  `ref` = le `schichtRef` du Tausch ({ weekTag, block, tag, pi?, datum? }). Sans `pi`, la rangée qui porte le
 *  demandeur (maId, sinon nom) est cherchée — une demande ancienne n'avait pas `pi`.
 *  → { gefunden, funktion, zweitfunktion, datum, baustelle, einweisungPflicht } */
export function tauschSchichtLesen(week, ref, antrag = null) {
  const r = ref || {};
  const block = zahl(r.block), tag = zahl(r.tag);
  const b = week && Array.isArray(week.blocks) && block != null ? week.blocks[block] : null;
  const D = b && Array.isArray(b.days) && tag != null ? b.days[tag] : null;
  if (!b || !D) return { gefunden: false };
  const zeilen = Array.isArray(b.pers) ? b.pers : [];
  let pi = zahl(r.pi);
  if (pi == null || !zeilen[pi]) {
    const a = antrag || {};
    pi = zeilen.findIndex((z) => {
      const c = z && z.perDay && z.perDay[tag];
      if (!c) return false;
      if (a.mitarbeiterId && clean(c.maId) && clean(c.maId) === clean(a.mitarbeiterId)) return true;
      const wer = clean(c.abgerechnet) || clean(c.gemeldet) || clean(z.name);
      return !!wer && !!a.name && !(a.mitarbeiterId && effektiveZelle(c).maId) && gleicherName(wer, a.name);   // une case qui porte une autre maId est à quelqu'un d'autre, même du même nom
    });
  }
  const zelle = pi >= 0 && zeilen[pi] && zeilen[pi].perDay ? (zeilen[pi].perDay[tag] || null) : null;
  const dd = dayDate(week.monday, tag);
  const datum = (dd && isoDay(dd)) || (/^\d{4}-\d{2}-\d{2}/.test(String(r.datum || "")) ? String(r.datum).slice(0, 10) : "");
  const ei = einweisungNormalisieren(D.z && D.z.einweisung);
  return {
    gefunden: true, zelleGefunden: !!zelle,
    funktion: clean(zelle && zelle.funktion), zweitfunktion: clean(zelle && zelle.zweitfunktion),
    datum, baustelle: clean((b.titles || [])[tag]) || clean((b.titles || []).find(Boolean)),
    einweisungPflicht: !!(ei && ei.pflicht),
  };
}

/**
 *  LE VERDICT. Entrées déjà lues (le lecteur async est tauschPruefungLesen1213.js) :
 *   antrag       — le Tausch (zielMitarbeiterId, zielName, schichtRef)
 *   schicht      — tauschSchichtLesen(week, ref, antrag) ; `{ gefunden:false }` = plan illisible
 *   stammdaten   — le blob app:stammdaten ({ mitarbeiter:[…] }), `null` = non lu
 *   maFunktionen — state:verwaltung.maFunktionen (`null` = pas de Zuordnung lue : la fiche parle seule)
 *   qualis       — state:qualis (`null` = non lu)
 *   dokumente    — { dokumentTypen, maDokumente } de state:verwaltung (`null` = non lu)
 *   abwesenheiten — state:antraege (`null` = non lu ; absent = la question n'est pas posée). Jamais la RAISON : « abwesend », rien d'autre
 *   bestaetigt   — { von } quand la Disposition a confirmé l'Einweisung, sinon null
 */
export function tauschPruefen({ antrag, schicht, stammdaten = null, maFunktionen = null, qualis = null, dokumente = null, abwesenheiten = undefined, bestaetigt = null } = {}) {
  const a = antrag || {};
  const sperren = [], hinweise = [], gutes = [];
  let nichtPruefbar = false, abwesend = false;
  const ma = stammdaten && Array.isArray(stammdaten.mitarbeiter)
    ? stammdaten.mitarbeiter.find((m) => m && a.zielMitarbeiterId && m.id === a.zielMitarbeiterId) || null : null;
  const name = clean(ma && ma.name) || clean(a.zielName) || "Der Kollege";
  const s = schicht || { gefunden: false };
  if (!s.gefunden) {
    nichtPruefbar = true; hinweise.push(TEXT.planUnlesbar);
  } else {
    // (a) la fonction
    const { codes, unbekannt } = geforderteCodes(s.funktion, s.zweitfunktion);
    if (!s.funktion && !s.zweitfunktion) { nichtPruefbar = true; hinweise.push(TEXT.keineFunktion); }
    else if (unbekannt.length) { nichtPruefbar = true; hinweise.push(TEXT.funktionUnbekannt(unbekannt[0])); }
    else if (!stammdaten || !Array.isArray(stammdaten.mitarbeiter)) { nichtPruefbar = true; hinweise.push(TEXT.stammdatenUngelesen); }
    else if (!ma) { nichtPruefbar = true; hinweise.push(TEXT.personUnbekannt); }
    else {
      const liste = funktionenVon(ma, maFunktionen);
      const gehalten = gehalteneCodes(liste);
      const nurHelfer = codes.every((c) => c === STANDARD_FUNKTION_CODE);
      if (!gehalten.length && !nurHelfer) { nichtPruefbar = true; hinweise.push(TEXT.keineFunktionen(name)); }
      else {
        const hat = gehalten.length ? gehalten : [STANDARD_FUNKTION_CODE];
        const fehlt = codes.filter((c) => !hat.includes(c));
        const wort = (cs) => cs.map((c) => `„${funktionsLabel(c)}“`).join(" und ");
        if (fehlt.length) sperren.push(TEXT.funktionFehlt(name, wort(fehlt)));
        else gutes.push(TEXT.funktionOk(name, wort(codes)));
      }
    }
    // (b) les Nachweise, le jour même
    if (!s.datum) { nichtPruefbar = true; hinweise.push(TEXT.datumFehlt); }
    else {
      let zu = false;
      if (!dokumente || !Array.isArray(dokumente.dokumentTypen)) { nichtPruefbar = true; hinweise.push(TEXT.nachweisUngelesen); }
      else if (a.zielMitarbeiterId && (s.funktion || s.zweitfunktion)) {
        // le Mitarbeiter reçoit sa part : midi du jour de la Schicht, comme la porte
        const u = sperreAktiv({ maId: a.zielMitarbeiterId, ...dokumente, einstellungen: stammdaten,
          funktionen: [s.funktion, s.zweitfunktion].filter(Boolean), datum: new Date(`${s.datum}T12:00:00`) });
        zu = u.gesperrt;
        if (zu) sperren.push(TEXT.nachweisGesperrt(name, deDatum(s.datum), u.gruende.map(nachweisWort).join(", ")));
      }
      if (!Array.isArray(qualis)) { nichtPruefbar = true; hinweise.push(TEXT.qualisUngelesen); }
      else if (a.zielMitarbeiterId && !zu) {
        const scheine = expiredCerts(qualis, name, s.datum, a.zielMitarbeiterId, { nurId: true });
        if (scheine.length) hinweise.push(TEXT.nachweisAbgelaufen(name, deDatum(s.datum), [...new Set(scheine)].join(", ")));
        else gutes.push(TEXT.nachweiseOk(deDatum(s.datum)));
      }
    }
  }
  // (d) A3-PERSONAL (23.12.2026) : la carte disait « kann genehmigt werden » pour un collègue en congé ou malade ce jour-là.
  if (s.gefunden && s.datum && abwesenheiten === null) { nichtPruefbar = true; hinweise.push(TEXT.abwesenheitUngelesen); }
  else if (s.gefunden && s.datum && Array.isArray(abwesenheiten)) {
    abwesend = abwesenheiten.some((x) => x && ["urlaub", "krank", "abwesend"].includes(x.typ) && antragInKraft(x) && antragDecktTag(x, s.datum)
      && (x.maId && a.zielMitarbeiterId ? x.maId === a.zielMitarbeiterId : gleicherName(x.name, name)));
    if (abwesend) hinweise.push(TEXT.abwesend(name, deDatum(s.datum)));
  }
  // (c) l'Einweisung
  const einweisungPflicht = !!(s.gefunden && s.einweisungPflicht);
  const einweisungNoetig = einweisungPflicht && !bestaetigt;
  if (einweisungPflicht) hinweise.push(bestaetigt ? TEXT.einweisungBestaetigt(name, clean(bestaetigt.von)) : TEXT.einweisungPflicht(name));
  const stufe = sperren.length ? STUFE.GESPERRT : einweisungNoetig ? STUFE.EINWEISUNG : abwesend ? STUFE.ABWESEND : nichtPruefbar ? STUFE.NICHT_PRUEFBAR : STUFE.OK;
  return { ok: stufe === STUFE.OK, stufe, sperren, hinweise, gutes, einweisungPflicht, einweisungNoetig, nichtPruefbar, abwesend,
    name, datum: s.datum || "", baustelle: s.baustelle || "", funktion: s.funktion || "" };
}

/** Le refus de la ZUSAGE du collègue (a) ou (b), ou null. L'Einweisung ne bloque pas la Zusage : c'est la Disposition
 *  qui la confirme, au moment d'accorder. */
export function zusageFehler(p) {
  return p && p.sperren && p.sperren.length ? p.sperren.join(" ") : null;
}

/** Le refus du GENEHMIGEN : (a)/(b), puis l'Einweisung non confirmée ; ou null. */
export function genehmigenFehler(p) {
  if (!p) return null;
  if (p.sperren && p.sperren.length) return p.sperren.join(" ");
  if (p.einweisungNoetig) return TEXT.sperreGenehmigen;
  return null;
}
