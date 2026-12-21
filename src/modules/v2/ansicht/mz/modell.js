// ============================================================
//  V2-MZ · modell.js — « Mein digitaler Zwilling » pour le bureau (concept 10.4, 11.1–11.3). PUR : aucun React, aucune
//  lecture, aucune écriture, aucune horloge (`jetzt` en minutes est passé par l'écran).
//
//  Entrée : les verdicts V2 de la semaine — les MÊMES objets que la Lage et le Wochenplan (même id du kern), copie fictive
//  ou données réelles selon `datenWahl` — les profils portés aujourd'hui, et les suppléances lues par l'écran d'aujourd'hui.
//  Sortie : les six blocs du 10.4 pour CE profil :
//   · Meine Aufgaben heute   — l'action qui revient au profil, verbe métier, heure limite utile (= début de la Schicht),
//                              résultat attendu ; au plus trois en tête, les urgentes toujours en tête (10.4) ;
//   · Heute in Vertretung    — la mission déléguée : durée, périmètre, retour (11.3 : passationAnlegen / rueckkehr) ;
//   · Im Blick behalten      — visible sans action personnelle ;
//   · Keine eigene Aufgabe offen — avec le périmètre vérifié, les alertes partagées restent à part ;
//   · Noch nicht vollständig geprüft — source indisponible, moyen de réessayer ;
//   · « 16 Std. betroffen, weitere Bedingung offen » — les heures concernées, jamais un gain annoncé.
//  Une responsabilité par résultat (11.1) : chaque règle nomme UN profil qui agit ; les autres regardent.
//  Détail selon le rôle : la planification voit les raisons de personnel ; les autres métiers voient leurs raisons
//  seulement. Jamais le motif privé d'une absence (filtré pour tous). La paie n'est pas lue ici (Lohn : rien).
// ============================================================
import { berlinTeile, schichtSegment, tagVon } from "../../kern/index.js"; import { fallLink } from "../warum/modell.js"; import { verbUndErgebnis, nullStatt0 } from "./audit104.js"; import { v2A53An } from "../../a53/schalter.js"; import { rueckgabeProtokoll, rueckgabeText, rueckgabeWann } from "../../a53/rueckgabe.js";   // V2-MZ Lot C·B : le lien du cas, pour le module
import { meinZwillingStand } from "../../propagation/benachrichtigung.js"; import { rechtOderListe1219 } from "../../../../lib/rollenRecht1219.js"; import { planPostenAn } from "../lage/planPosten1219.js";   // fix:rollen_recht_1219 (AUS : VOLLER_BLICK.includes) · SELBST R2 (19.12) : planPostenAn (echte AN : profil inconnu → « ein Profil »)
import { passationAnlegen, rueckkehr } from "../../szenario/profile.js"; import { mitKopf } from "../mzRechte/rechteUngelesen.js";   // c3 mz01 (fix:v2_mz_rechte_ungelesen_1219, AUS : même objet) : l'en-tête quand la lecture est incomplète (§10.2)
import { ohneIdNullAn, eigeneOhneProfil, kennungText } from "../ohneIdNull.js"; import { v2Audit104An } from "../../audit104/schalter.js"; /* K-OHNE-ID-NULL (concept:v2_ohne_id_null_1219 ; AUS : à l'octet) */ import { eingabe as kopieEingabe, referenzVerdikte } from "../tranche172.js";

const txt = (v) => (v == null ? "" : String(v)).trim();
const liste = (v) => (Array.isArray(v) ? v : []);

export const PROFIL_NAME = Object.freeze({
  master: "Administrator", chefin: "Geschäftsführung", teamleiter: "Teamleiter", einsatzleiter: "Einsatzleitung", statistiker: "Statistiker",
  kraftstoff: "Kraftstoff", fuhrpark: "Fuhrpark", verwaltung: "Verwaltung", lohn: "Lohnbuchhaltung", material: "Materialwirtschaft",
  lnb: "LN-Management", projektmanager: "Projektmanager", unterkunft: "Unterkunft", fahrgemeinschaft: "Fahrgemeinschaft", qm: "Qualitätsmanagement",
});
/** Les profils qui voient les raisons de personnel (planification et direction) ; les autres : leurs raisons seulement. */
export const VOLLER_BLICK = Object.freeze(["chefin", "master", "einsatzleiter", "teamleiter", "projektmanager"]);
export const PFLICHT = Object.freeze(["Wochenplan", "Qualifikationen", "Abwesenheiten"]);
/** Une action est « dringend » quand sa limite utile est à moins de 6 Std. (ou passée). */
export const DRINGEND_MIN = 6 * 60;
export const PRIO_MAX = 3; const profilName = (p) => PROFIL_NAME[p] || (planPostenAn() ? "ein Profil" : p);   // SELBST R2 (19.12) : profil inconnu → « ein Profil » sous echte AN, jamais son code

const nichtGelesen = (v, q) => ((v && v.quellen) || {})[q] !== "gelesen";   // absente = non vérifiée (« Nur Personal geprüft »)
const offen = (v) => v && v.zustand !== "bereit";
const nm = (v) => v && v.zustand === "nicht_moeglich";
const fehltText = (v) => (liste(v.fehlend).length ? `${liste(v.fehlend).join(", ")} fehlt` : "Besetzung unvollständig");

/**
 * Les règles : { profil, art: "handeln"|"blick", wenn(v), verb, was(v), ergebnis, schluessel: mots des raisons de ce métier }.
 * UN profil agit par résultat ; le verbe est un verbe métier précis (10.4).
 */
export const REGELN = Object.freeze([
  { profil: "einsatzleiter", art: "handeln", wenn: nm, verb: "Posten besetzen", was: fehltText, ergebnis: "Team vollständig und bestätigt", schluessel: [] },
  { profil: "einsatzleiter", art: "handeln", wenn: (v) => v.zustand === "zu_bestaetigen", verb: "Besetzung bestätigen", was: () => "Plan zulässig, Bestätigung fehlt", ergebnis: "Plan zulässig und bestätigt", schluessel: [] },
  { profil: "teamleiter", art: "handeln", wenn: nm, verb: "Vertretung prüfen", was: fehltText, ergebnis: "Keine Aufgabe ohne Abdeckung", schluessel: [] },
  { profil: "teamleiter", art: "blick", wenn: (v) => v.zustand === "zu_bestaetigen", was: () => "Bestätigung durch die Einsatzleitung offen", wer: "einsatzleiter" },
  { profil: "chefin", art: "handeln", wenn: nm, verb: "Einsatz entscheiden", was: fehltText, ergebnis: "Szenario gewählt, Grenzen des Auftrags gesetzt", schluessel: [] },
  { profil: "chefin", art: "blick", wenn: (v) => v.zustand === "zu_bestaetigen", was: () => "Bestätigung durch die Einsatzleitung offen", wer: "einsatzleiter" },
  { profil: "projektmanager", art: "handeln", wenn: nm, verb: "Kundenzusage klären", was: fehltText, ergebnis: "Zusage im Auftrag bestätigt oder angepasst", schluessel: [] },
  { profil: "projektmanager", art: "blick", wenn: (v) => v.zustand === "zu_bestaetigen", was: () => "Bestätigung durch die Einsatzleitung offen", wer: "einsatzleiter" },
  { profil: "master", art: "handeln", wenn: (v) => offen(v) && PFLICHT.some((q) => nichtGelesen(v, q)), verb: "Datenquelle prüfen",
    was: (v) => `${PFLICHT.filter((q) => nichtGelesen(v, q)).join(", ")}: nicht gelesen`, ergebnis: "Quelle wieder lesbar, Verdikt prüfbar", schluessel: ["Quelle", "Daten fehlen"] },
  { profil: "fuhrpark", art: "handeln", wenn: (v) => offen(v) && nichtGelesen(v, "Fahrzeuge"), verb: "Fahrzeug bestätigen", was: () => "Fahrzeug für diese Schicht nicht bestätigt",
    ergebnis: "Zugelassenes Fahrzeug rechtzeitig vor Ort, Ersatz benannt", schluessel: ["Fahrzeug"] },
  { profil: "unterkunft", art: "handeln", wenn: (v) => offen(v) && nichtGelesen(v, "Betten"), verb: "Bett prüfen", was: () => "Nacht nicht bestätigt",
    ergebnis: "Jede nötige Nacht gebucht", schluessel: ["Betten", "Unterkunft"] },
  { profil: "material", art: "handeln", wenn: (v) => offen(v) && nichtGelesen(v, "Material"), verb: "Material bereitstellen", was: () => "Material für diese Schicht nicht geprüft",
    ergebnis: "Einheiten zur rechten Zeit am rechten Ort", schluessel: ["Material"] },
  { profil: "verwaltung", art: "handeln", wenn: (v) => offen(v) && (nichtGelesen(v, "Abwesenheiten") || nichtGelesen(v, "Qualifikationen")), verb: "Nachweise prüfen",
    was: (v) => `${["Abwesenheiten", "Qualifikationen"].filter((q) => nichtGelesen(v, q)).join(", ")}: nicht gelesen`,
    ergebnis: "Gültigkeit zum Einsatztag geprüft, privater Grund bleibt verborgen", schluessel: ["Abwesenheiten", "Qualifikationen"] },
  { profil: "verwaltung", art: "blick", wenn: (v) => nm(v) && !nichtGelesen(v, "Abwesenheiten") && !nichtGelesen(v, "Qualifikationen"), was: () => "Besetzung offen", wer: "einsatzleiter" },
  { profil: "fahrgemeinschaft", art: "handeln", wenn: nm, verb: "Fahrgemeinschaft prüfen", was: () => "Team ändert sich: Fahrt und Plätze offen",
    ergebnis: "Mitfahrer gedeckt, neue Route bestätigt", schluessel: ["Fahrzeug"] },
  { profil: "fahrgemeinschaft", art: "blick", wenn: (v) => v.zustand === "zu_bestaetigen" && nichtGelesen(v, "Fahrzeuge"), was: () => "Fahrzeug noch nicht bestätigt", wer: "fuhrpark" },
  { profil: "kraftstoff", art: "blick", wenn: (v) => offen(v) && nichtGelesen(v, "Fahrzeuge"), was: () => "Fahrtkosten: nicht gemessen", wer: "fuhrpark" },
  { profil: "statistiker", art: "blick", wenn: offen, was: () => "Kosten und Erlös: nicht gemessen", wer: "einsatzleiter" },
  { profil: "lnb", art: "blick", wenn: nm, was: () => "Ohne Besetzung kein Leistungsnachweis", wer: "einsatzleiter" },
  { profil: "lnb", art: "blick", wenn: (v) => v.zustand === "zu_bestaetigen", was: () => "Nachweis nach der Schicht anfordern", wer: "einsatzleiter" },
  { profil: "qm", art: "blick", wenn: nm, was: () => "Ursache beobachten: kehrt sie wieder?", wer: "einsatzleiter" },
]);

/** Le périmètre vérifié pour un profil (« Keine eigene Aufgabe offen » le précise). */
export const UMFANG = Object.freeze({
  lohn: "Lohn wird hier nicht gelesen: Prüfung im Lohnmodul nach deinen Rechten.",
});

// ---------------------------------------------------------------- vie privée
const PRIVAT = /krank|arzt|attest|urlaub|kur\b|schwanger|mutterschutz|diagnose|gesundheit|privat|therapie|reha\b/i;
/** Le motif d'une absence ne sort jamais : la raison entière est remplacée. */
export const privatFrei = (g) => (PRIVAT.test(String(g)) ? "Abwesend · Grund nicht sichtbar" : String(g));

/** Les raisons qu'un profil voit : toutes (sans motif privé) pour la planification ; sinon celles de son métier. */
export function gruendeFuer(v, profil, schluessel = []) {
  const alle = liste(v && v.gruende).map(privatFrei);
  if (rechtOderListe1219("sonder.v2_gruende_alle_sehen", profil, VOLLER_BLICK)) return { gruende: alle, verborgen: 0 };
  const eigen = alle.filter((g) => schluessel.some((s) => g.includes(s)));
  return { gruende: eigen, verborgen: alle.length - eigen.length };
}

// ---------------------------------------------------------------- temps
const WT = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];
/** « Mo 14.12., 22 Uhr » (Berlin) pour une minute epoch ; "" sinon. */
export function zeitpunktText(min) {
  if (!Number.isInteger(min)) return "";
  const t = berlinTeile(min);
  const [y, m, d] = t.tag.split("-");
  const wt = WT[new Date(Date.UTC(+y, +m - 1, +d)).getUTCDay()];
  return `${wt} ${d}.${m}., ${t.minute ? `${t.stunde}:${String(t.minute).padStart(2, "0")}` : t.stunde} Uhr`;
}
const std = (min) => `${String(Math.round((min / 60) * 10) / 10).replace(".", ",")} Std.`;
/** « noch 14 Std. » · « seit 2 Std. überschritten » · « nicht gemessen » (pas de limite). */
export function restText(frist, jetzt) {
  if (!Number.isInteger(frist) || !Number.isInteger(jetzt)) return "nicht gemessen";
  const d = frist - jetzt;
  return d >= 0 ? `noch ${std(d)}` : `seit ${std(-d)} überschritten`;
}

/** « 16 Std. betroffen, weitere Bedingung offen » — les heures d'abord, jamais un gain (10.4, dernière ligne). */
export function unsicherText(v) {
  const m = liste(v && v.gruende).map(String).map((g) => g.match(/\((\d+(?:,\d+)?) Std\. betroffen\)/)).find(Boolean);
  if (!m) return null;
  const weitere = ["Fahrzeuge", "Betten", "Material", ...PFLICHT].some((q) => nichtGelesen(v, q));
  return weitere ? `${m[1]} Std. betroffen, weitere Bedingung offen` : `${m[1]} Std. betroffen`;
}

// ---------------------------------------------------------------- la copie
/** L'heure de la copie (concept 17.3 « Référence ») : lundi 14.12.2026, 08 Uhr — la copie n'a pas l'heure du jour. */
export const KOPIE_JETZT = schichtSegment("2026-12-14", "08:00", "09:00").von;
/** Les verdicts de la copie : ceux de la Lage (`referenzVerdikte`, mêmes ids), avec leur Schicht. Une copie neuve par appel. */
export function kopieVerdikte() {
  const seg = new Map(kopieEingabe("normal").bedarfe.map((b) => [b.engagementId, b.segment]));
  return referenzVerdikte().map((v) => ({ ...v, segment: seg.has(v.baustelle) ? { ...seg.get(v.baustelle) } : null }));
}

// ---------------------------------------------------------------- vertretung → profil
const norm = (s) => txt(s).toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
/** Une fonction du Tagesbericht correspond-elle à un profil de bureau ? (id ou nom ; sinon null) */
export function profilVonFunktion(f) {
  const kand = [norm(f && f.funktion_id), norm(f && f.funktion)].filter(Boolean);
  for (const [k, n] of Object.entries(PROFIL_NAME)) if (kand.some((c) => c === k || c === norm(n))) return k;
  return null;
}

// ---------------------------------------------------------------- le modèle
function aufgabeBauen(v, r, profil, jetzt, fuer = null) {
  const frist = v.segment && Number.isInteger(v.segment.von) ? v.segment.von : null;
  const { gruende, verborgen } = gruendeFuer(v, profil, r.schluessel || []);
  const rest = Number.isInteger(frist) && Number.isInteger(jetzt) ? frist - jetzt : null; const ve = verbUndErgebnis(r);   // audit 10.4 E-5 (concept:v2_audit_10_4_1219 ; AUS : le verbe de la règle)
  return {
    key: `${v.id}|${r.profil}|${r.verb}`, verdiktId: v.id, kurz: kennungText(v.kurz), zustand: v.zustand, baustelle: v.baustelle, tag: v.tag || "", team: v.team || "",
    profil: r.profil, verb: ve.verb, was: r.was(v), ergebnis: ve.ergebnis,
    frist, fristText: frist != null ? `bis ${zeitpunktText(frist)}` : "Frist: nicht gemessen", restText: restText(frist, jetzt),
    ueberschritten: rest != null && rest < 0, dringend: rest != null && (rest < 0 || (rest <= DRINGEND_MIN && nm(v))),
    unsicher: unsicherText(v), gruende, verborgen, quellen: { ...(v.quellen || {}) }, fuer, fallLink: fallLink(v, v2A53An() ? { frist, ergebnis: ve.ergebnis } : null), datum: v.datum || (frist != null ? tagVon(frist) : ""),   // Lot C·B : le cas et son jour, pour ouvrir le module en le gardant
  };
}
const ordnen = (a, b) => (b.dringend - a.dringend) || ((b.zustand === "nicht_moeglich") - (a.zustand === "nicht_moeglich"))
  || ((a.frist ?? Infinity) - (b.frist ?? Infinity)) || (a.key < b.key ? -1 : 1);

/**
 * @param {object} o
 * @param {string[]} o.profile   profils portés aujourd'hui (drole)
 * @param {Array} o.verdikte     verdicts V2 (forme de la Lage : id, kurz, zustand, baustelle, gruende, fehlend, quellen, segment?, tag, team)
 * @param {number} o.jetzt       minutes epoch
 * @param {object} o.vertretung  { ich_vertrete:[{ funktion_id, funktion, datum, titular }], mich_vertreten:[…] } (écran d'aujourd'hui)
 * @param {string} o.heute       jour ISO
 * @param {boolean} o.echt       données réelles (true) ou copie
 * @param {string|null} o.grund  raison d'un repli sur la copie / d'une lecture absente
 * @param {boolean} o.gelesen    la lecture a eu lieu (sinon « Noch nicht vollständig geprüft »)
 */
export function mzModell({ profile = [], verdikte = [], jetzt = null, vertretung = null, heute = "", echt = false, grund = null, gelesen = true } = {}) {
  const meine = [...new Set(liste(profile).map(txt).filter(Boolean))];
  const vs = liste(verdikte).filter((v) => v && v.id);
  const aufgaben = [], blick = [];
  const gesehen = new Set();
  for (const v of vs) {
    for (const r of REGELN) {
      if (!meine.includes(r.profil) || !r.wenn(v)) continue;
      if (r.art === "handeln") { const a = aufgabeBauen(v, r, r.profil, jetzt); if (!gesehen.has(a.key)) { gesehen.add(a.key); aufgaben.push(a); } }
      else blick.push({ key: `${v.id}|${r.profil}|blick|${r.wer}`, verdiktId: v.id, kurz: kennungText(v.kurz), zustand: v.zustand, baustelle: v.baustelle, tag: v.tag || "", was: r.was(v), wer: profilName(r.wer), profil: r.profil });
    }
  }
  // un verdict où j'agis n'est pas aussi « im Blick » pour moi
  const meineIds = new Set(aufgaben.map((a) => a.verdiktId));
  const imBlick = [...new Map(blick.filter((b) => !meineIds.has(b.verdiktId)).map((b) => [b.verdiktId, b])).values()];

  // 11.3 — Heute in Vertretung : la mission, sa durée, son périmètre, son retour
  const v0 = vertretung || {};
  const tagStart = /^\d{4}-\d{2}-\d{2}$/.test(heute) ? schichtSegment(heute, "00:00", "23:59").von : null;
  const nurTerrain = v2A53An() && !meine.some((p) => PROFIL_NAME[p]); const vertretungen = liste(v0.ich_vertrete).filter((x) => !nurTerrain && (!heute || x.datum === heute)).map((x) => {   /* A53-6 : un compte sans profil du bureau (Mitarbeiter) ne voit ni suppléance ni « Rückgabe an … » (AUS : comme hier) */
    const p = profilVonFunktion(x);
    const fuerTxt = txt(x.funktion) || (p ? PROFIL_NAME[p] || (planPostenAn() ? "ein Profil" : undefined) : "Funktion");
    const auf = p && !meine.includes(p) ? vs.flatMap((v) => REGELN.filter((r) => r.profil === p && r.art === "handeln" && r.wenn(v)).map((r) => aufgabeBauen(v, r, p, jetzt, fuerTxt))) : [];
    let rueck = null; const pk = v2A53An() && tagStart != null ? rueckgabeProtokoll(v0.entscheidungen, { beginn: tagStart, ende: tagStart + 24 * 60 }) : null; const wann = pk ? rueckgabeWann(v0.bisListe, p) : null;   /* A56 (b) : la fin réelle (null : « heute um 24 Uhr » d'hier) */   // A53-3 §11 n° 28 (AUS : null, le protocole vide d'hier)
    if (tagStart != null) {
      const pass = passationAnlegen({ id: `vertretung:${txt(x.funktion_id)}:${x.datum}`, vonProfil: p || txt(x.funktion_id), anProfil: meine[0] || "ich", beginn: tagStart, ende: wann && wann.art === "datum" ? schichtSegment(wann.tag, "00:00", "23:59").von : tagStart + 24 * 60,
        domaene: [p || txt(x.funktion_id)], rechte: [p || txt(x.funktion_id)],
        dossiers: [...auf.map((a) => ({ id: a.verdiktId, uebertragbar: true, frist: a.frist })), ...(pk ? pk.dossiers : []), { id: "lohn", uebertragbar: false, grund: "Lohn wird nie übertragen" }] });
      const r = rueckkehr(pass, pk ? pk.protokoll : []);
      rueck = { bis: wann && wann.art === "offen" ? null : zeitpunktText(pass.ende), offen: r.offen.length, ausgeschlossen: r.ausgeschlossen.map((a) => a.grund), text: pk ? rueckgabeText({ an: fuerTxt, lief: pk.lief, r, wann }) : `Rückgabe heute um 24 Uhr an ${fuerTxt}: ${r.offen.length} offen gehen mit, mit Zusammenfassung.`, ...(pk ? { entscheidungen: pk.lief ? r.entscheidungen : null } : {}) };
    }
    return { key: `${txt(x.funktion_id)}:${x.datum}`, funktion: fuerTxt, profil: p, titular: txt(x.titular), dauer: x.datum === heute ? "heute" : txt(x.datum),
      umfang: p ? [...new Set(REGELN.filter((r) => r.profil === p && r.art === "handeln").map((r) => r.verb))] : [], aufgaben: auf.sort(ordnen), rueckgabe: rueck };
  });
  const michVertreten = nurTerrain ? 0 : liste(v0.mich_vertreten).filter((x) => x && x.heute).length;

  aufgaben.sort(ordnen);
  const alleAufgaben = [...aufgaben, ...vertretungen.flatMap((x) => x.aufgaben)].sort(ordnen);
  const prioritaer = alleAufgaben.filter((a, i) => i < PRIO_MAX || a.dringend);
  const weitere = alleAufgaben.filter((a) => !prioritaer.includes(a));

  const pflichtFehlt = [...new Set(vs.flatMap((v) => PFLICHT.filter((q) => nichtGelesen(v, q))))];
  const unvollstaendig = !gelesen || grund || pflichtFehlt.length
    ? { text: "Noch nicht vollständig geprüft", grund: !gelesen ? "Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen." : grund || `Quelle nicht gelesen: ${pflichtFehlt.join(", ")}.`, quellen: pflichtFehlt }
    : null;
  // R26 : l'état personnel, par le moteur (jamais « rien » quand la lecture est incomplète)
  const signale = [...alleAufgaben.map((a) => ({ an: { profil: "ich" }, zustand: "neu", handeln: "du" })), ...imBlick.map(() => ({ an: { profil: "ich" }, zustand: "neu", handeln: "andere" }))];
  const stand = meinZwillingStand(signale, "ich", { vollstaendigGelesen: !unvollstaendig || alleAufgaben.length > 0 });
  const nurLohn = meine.length > 0 && meine.every((p) => p === "lohn");
  const n0 = eigeneOhneProfil(nullStatt0({ gelesen, meine, geteilt: imBlick.length }, () => v2Audit104An() || ohneIdNullAn()), { meine, aufgaben: alleAufgaben.length }); const leer = alleAufgaben.length ? null : n0.leer || {   // QUELLEN null-statt-0 (concept:v2_audit_10_4_1219 ; AUS : {})
    text: !gelesen ? "Eigene Aufgaben: nicht gelesen" : "Keine eigene Aufgabe offen",   // R2 (QUELLEN ③, 19.12) : lecture en échec → jamais « keine »
    umfang: !gelesen ? "Noch kein Wochenplan geöffnet: die Daten sind nicht gelesen." : nurLohn ? UMFANG.lohn : `Geprüft: ${vs.length} ${vs.length === 1 ? "Einsatz" : "Einsätze"} ${echt ? "dieser Woche" : "auf der Kopie"} für ${meine.map((p) => PROFIL_NAME[p] || (v2A53An() ? "dich" : planPostenAn() ? "ein Profil" : p)).join(" · ") || n0.profilText || "kein Profil"}.`,
    geteilt: imBlick.length,
  };
  return mitKopf({
    profile: meine.map((p) => ({ id: p, name: PROFIL_NAME[p] || (v2A53An() ? "Du" : planPostenAn() ? "ein Profil" : p) })),   /* A53-5 : un profil hors bureau (Mitarbeiter) n'affiche jamais son identifiant (AUS : l'identifiant d'hier) ; R2 SELBST : echte AN → « ein Profil » */ echt: !!echt, satz: stand.text, eigene: alleAufgaben.length,
    prioritaer, weitere, vertretungen, michVertreten, imBlick, leer, unvollstaendig, kopie: !echt, schreibt: false, ...(n0.eigeneText ? { eigeneText: n0.eigeneText } : {}), ...(gelesen ? {} : { gelesen: false }),
  });
}
