// ============================================================
//  Z0 · 24.12.2026 — CE QUE JOSAN PEUT FAIRE D'UNE CHOSE QUI ATTEND (V5 §4.3 et §5). PUR.
//  Une chose de la liste commune, ou une ligne de la fiche d'un profil → la phrase d'un ordre que Josan sait déjà exécuter
//  (assistent/handelnBuero.js, handelnEmpfaenger.js), avec la personne, la Baustelle et la semaine de la chose. Aucun ordre neuf, aucune porte neuve :
//  la phrase pose sa carte (à qui, quel texte), et rien ne part sans le « Ja ».
//   · `ergaenzen` : il manque une chose que seule la personne sait (une date, une plaque) ; la phrase attend dans le champ.
//   · une chose qu'un autre métier porte : la question part à ce métier, la réponse revient (Staffelstab).
//   · rien trouvé, ou pas le droit : null, le bouton n'existe pas.
//  Le texte d'une question ne porte jamais le nom d'un document : il peut dire une visite médicale.
// ============================================================
import { ansichtenVon, darfSchreiben } from "../../../lib/roles.js";
import { regelVon } from "../../../lib/entscheidungen.js";
import { anzeigeTag, isoWeek } from "../../../lib/dates.js";

const s = (v) => String(v ?? "").trim();
const A = (wort, satz, mehr = {}) => ({ wort, satz, ...mehr });
/** Les métiers, comme Josan les reconnaît dans « Frag … : ». */
export const FRAG = Object.freeze({ lohn: "die Lohnbuchhaltung", verwaltung: "die Verwaltung", einsatzleiter: "die Einsatzleitung", fuhrpark: "den Fuhrpark", kraftstoff: "den Kraftstoff", material: "das Material",
  lnb: "das LN-Management", projektmanager: "den Projektmanager", unterkunft: "die Unterkunft", fahrgemeinschaft: "die Fahrgemeinschaft", qm: "das Qualitätsmanagement", statistiker: "den Statistiker", teamleiter: "den Teamleiter", chefin: "die Geschäftsführung" });

const tagVon = (e) => { const m = /^\d{4}-\d{2}-\d{2}/.exec(s(e.tag)); return m ? m[0] : ""; };
const am = (e) => (tagVon(e) ? ` am ${anzeigeTag(tagVon(e))}` : "");
const kw = (e) => (tagVon(e) ? ` der KW ${isoWeek(new Date(`${tagVon(e)}T12:00:00Z`))}` : "");
const einer = (e) => ((e.anzahl || 1) === 1 ? s(e.person) : "");
const ort = (e) => (s(e.wo) && s(e.wo) !== s(e.person) ? s(e.wo).replace(/:/g, " ") : "");
const plakette = (e) => (/\b[A-ZÄÖÜ]{1,3}-[A-ZÄÖÜ]{1,2}\s?\d{1,4}\b/u.exec([e.wo, e.was, e.person].map(s).join(" ")) || [])[0] || "";
const bald = (e, jetzt) => !tagVon(e) || tagVon(e) >= new Date(jetzt).toISOString().slice(0, 10);

const POSTEN = { sicht: ["plan"], recht: ["plan"], satz: (e, j) => (bald(e, j) ? A("Besetzen lassen", `Fülle die offenen Posten${kw(e) || " der Woche"}.`) : null) };
const ERSATZ = { sicht: ["plan"], recht: ["plan"], satz: (e, j) => (einer(e) && tagVon(e) && bald(e, j) ? A("Ersatz suchen", `Such einen Ersatz für ${einer(e)}${am(e)}.`) : null) };
const AUSFALL = { ...ERSATZ, satz: (e, j) => ERSATZ.satz(e, j) || POSTEN.satz(e, j) };
const NACHWEIS = { sicht: ["dokumente"], recht: ["verwaltung"], satz: (e) => (einer(e) && s(e.dokument) ? A("Anfordern", `Fordere das Dokument ${s(e.dokument)} von ${einer(e)} an.`) : A("Alle erinnern", "Erinnere alle, deren Nachweis bald abläuft.")) };
const BESTAETIGEN = { sicht: ["unbest"], satz: (e) => (einer(e) ? A("Erinnern", `Erinnere ${einer(e)} an die Bestätigung der Schicht${am(e)}.`) : A("Alle erinnern", "Erinnere alle, die noch nicht bestätigt haben.")) };
const LN = { sicht: ["ln"], recht: ["ln", "ln_anforderung"], satz: (e) => A("Anmahnen", `Mahne die fehlenden Leistungsnachweise${kw(e)} an.`) };
const MASSNAHME = { sicht: ["abweichungen"], recht: ["nichtkonformitaet_massnahme"], satz: (e) => A("Maßnahme anlegen", `Lege eine Maßnahme${ort(e) ? ` zu ${ort(e)}` : ""} an: `, { ergaenzen: true }) };
const IST = { sicht: ["plan", "lohnauto"], recht: ["plan", "lohn"], satz: () => A("Ist-Zeiten anfordern", "Fordere die fehlenden Ist-Zeiten an.") };
const TANK = { sicht: ["fuel"], recht: ["kraftstoff"], satz: (e) => A("Vorbereiten", `Bereite die Entscheidung über ${einer(e) ? `die Tankanfrage von ${einer(e)}` : "eine Tankanfrage"} vor.`) };
const BELEG = { sicht: ["fuel"], recht: ["kraftstoff", "lohn"], satz: (e) => A("Anfordern", einer(e) ? `Fordere die fehlenden Tankbelege von ${einer(e)} an.` : "Fordere die fehlenden Tankbelege an.") };
const RUECKGABE = { sicht: ["matverfolgung", "material"], recht: ["material"], satz: () => A("Anmahnen", "Mahne die überfälligen Rückgaben an.") };
const FAHRZEUG = { sicht: ["fzzuord", "fzliste"], recht: ["fuhrpark"], satz: (e, j) => (einer(e) && tagVon(e) && bald(e, j) ? A("Fahrzeug zuweisen", `Weise ${einer(e)}${am(e)} ein Fahrzeug zu, Kennzeichen `, { ergaenzen: true }) : null) };
const schreib = (sicht, recht, text) => ({ sicht, recht, satz: (e) => (einer(e) ? A("Person fragen", `Schick ${einer(e)} eine Nachricht: ${text(e)}`) : null) });
/** Bei der eigenen Sache fragt Josan den, der die Antwort hat ; die Sache eines anderen geht zu ihrem Träger (« Nachfragen »). */
const frag = (an, wort, text, sicht = null) => ({ fragt: an, sicht, eigen: true, satz: (e) => A(wort, `Frag ${FRAG[an]}: ${text(e, `${ort(e) ? ` in ${ort(e)}` : ""}${am(e)}`)}`) });
const LN_FRAGE = (text) => frag("einsatzleiter", "Einsatzleitung fragen", text, ["ln"]);
const ANTWORT = schreib(["showroom"], null, () => "Zu einer Anfrage der Disposition ist deine Antwort noch offen. Bitte schau in die App.");
const GENEHMIGEN = { sicht: ["urlaubverw"], recht: ["antraege", "verwaltung"], satz: () => A("Vorbereiten", "Bereite die Genehmigung eines Urlaubs vor.") };

/** La règle d'une chose → l'ordre ; plusieurs : le premier que ce profil a le droit de donner. */
export const JE_REGEL = Object.freeze({
  schicht_unbestaetigt: BESTAETIGEN, anforderung_ueberfaellig_bestaetigung: BESTAETIGEN,
  ausfall: POSTEN, posten: POSTEN, niemand: POSTEN, abgesagt: AUSFALL, absage_gemeldet: AUSFALL, abwesend: AUSFALL,   // les sortes du Planspiel (planspielFassung/direkt, `sorteId`)
  schicht_problem: [ERSATZ, frag("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Was ist die Ursache bei der Schicht mit Problem${wo}?`, ["plan"])], abwesenheit_offen: [ERSATZ, GENEHMIGEN],
  // S5 24.12 : ces choses n'avaient qu'un lien
  einweisung_fehlt: schreib(["plan"], ["plan"], (e) => `Für deinen Einsatz${ort(e) ? ` in ${ort(e)}` : ""}${am(e)} ist deine Einweisung noch offen. Bitte melde dich bei der Einsatzleitung.`),
  problem_gemeldet: schreib(["msgs"], null, (e) => `Danke für deine Meldung${ort(e) ? ` zu ${ort(e)}` : ""}. Ist das Problem noch offen?`),
  ln_abgelehnt: LN_FRAGE((e, wo) => `Der Leistungsnachweis${wo} wurde abgelehnt. Wer holt ihn neu ein?`),
  ln_unterschrift_fehlt: LN_FRAGE((e, wo) => `Auf dem Leistungsnachweis${wo} fehlt eine Unterschrift oder eine Seite. Wer holt sie nach?`),
  ln_scan_ohne_zuordnung: LN_FRAGE((e, wo) => `Zu welcher Schicht gehört der Leistungsnachweis ohne Zuordnung${wo}?`),
  ln_zuordnung_abweichung: LN_FRAGE((e, wo) => `Der Leistungsnachweis${wo} nennt eine andere Baustelle als der Plan. Was stimmt?`),
  ln_korrektur_angefordert: LN_FRAGE((e, wo) => `Für den Leistungsnachweis${wo} wurde eine Korrektur verlangt. Welche Angabe stimmt?`),
  ln_freigabe_ohne_empfaenger: frag("projektmanager", "Projektmanager fragen", (e, wo) => `An wen beim Kunden geht der Leistungsnachweis${wo}?`, ["ln"]),
  lohn_ist_abweichung: frag("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Die Ist-Stunden${einer(e) ? ` von ${einer(e)}` : ""}${wo} weichen vom Plan ab. Welche Zeiten stimmen?`, ["lohnmonat", "lohnauto"]),
  material_nicht_bereit: frag("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Das Material für die Schicht${wo} ist noch nicht bereit. Bis wann wird es gebraucht?`, ["material"]),
  dokument_auffaelligkeit: frag("verwaltung", "Verwaltung fragen", () => "Im Datencenter ist ein Dokument auffällig. Könnt ihr es prüfen?", ["datencenter"]),
  nk_wirksamkeit_offen: frag("einsatzleiter", "Einsatzleitung fragen", (e, wo) => `Hat die Korrektur zur Abweichung${wo} gewirkt?`, ["abweichungen"]),
  lv_alarm: frag("chefin", "Geschäftsführung fragen", (e) => `Das LV-Budget${ort(e) ? ` in ${ort(e)}` : ""} ist fast ausgeschöpft. Soll ein Nachtrag gestellt werden?`, ["projekte"]),
  anforderung_ueberfaellig_ln: LN, anforderung_ueberfaellig_kraftstoff: BELEG,
  anforderung_ueberfaellig_verfuegbarkeit: ANTWORT, anforderung_ueberfaellig_anschlaege: ANTWORT, anforderung_ueberfaellig_checkliste: ANTWORT,
  ln_fehlt: LN, beleg_fehlt: BELEG, kraftstoff_offen: TANK, material_rueckgabe_ueberfaellig: RUECKGABE,
  nachweis_laeuft_ab: NACHWEIS, ma_nicht_planbar: NACHWEIS, pflicht_vor_einsatz: NACHWEIS,
  monat_nicht_abschliessbar: IST,
  nk_frist_ueberschritten: MASSNAHME, nk_bewertung_offen: MASSNAHME,
  unterkunft_fehlt: schreib(["unterkunft"], ["unterkunft"], (e) => `Für deinen Einsatz${ort(e) ? ` in ${ort(e)}` : ""}${am(e)} ist noch kein Bett gebucht. Brauchst du eins?`),
  fuehrerschein_laeuft_ab: schreib(["fzfuehrerschein"], ["fuhrpark"], () => "Dein Führerschein läuft ab oder ist abgelaufen. Bitte melde dich beim Fuhrpark."),
  fahrt_nach_planaenderung: { sicht: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"], satz: (e, j) => (ort(e) && tagVon(e) && bald(e, j) ? A("Besatzung informieren", `Informiere die Besatzung für ${ort(e)}${am(e)}: Der Plan hat sich geändert, deine Fahrt wird geprüft.`) : null) },
  fahrzeug_tuev_laeuft_ab: { sicht: ["fzwartung"], recht: ["fuhrpark"], satz: (e) => (plakette(e) ? A("Termin eintragen", `Lege einen TÜV-Termin für ${plakette(e)} an am `, { ergaenzen: true }) : null) },
  fahrzeug_bedarf: FAHRZEUG, fahrzeug: FAHRZEUG,
  stunden_ohne_lv: { fragt: "einsatzleiter", satz: (e) => A("Einsatzleitung fragen", `Frag die Einsatzleitung: Zu welcher LV-Position gehören die Stunden${ort(e) ? ` in ${ort(e)}` : " ohne Zuordnung"}?`) },
});
/** Une ligne de « Dein Tag » que la file ne porte pas (fiche.js, `rechner`) → l'ordre. */
export const JE_ZEILE = Object.freeze({
  posten: { ...POSTEN, satz: () => A("Besetzen lassen", "Fülle die offenen Posten der Woche.") },
  durchfuehrung: IST, eilig: TANK,
  protokoll: { sicht: ["fzprotokoll"], recht: ["fuhrpark"], satz: () => A("Anfordern", "Fordere die fehlenden Protokolle an.") },
  antraege: GENEHMIGEN,
  platz: { sicht: ["fahrgemeinschaft"], recht: ["fahrgemeinschaft"], satz: () => A("Fahrt bestätigen", "Bestätige eine Fahrt.") },
  kosten: { fragt: "einsatzleiter", satz: () => A("Einsatzleitung fragen", "Frag die Einsatzleitung: Zu welcher Baustelle gehören die Kosten ohne Zuordnung?") },
});

/** Le même droit que le geste lui-même : l'écran au menu, l'écriture du domaine. */
function darf(x, profil, schreibRechte) {
  if (x.fragt && x.fragt === profil) return false;
  let sicht = []; try { sicht = ansichtenVon(profil) || []; } catch { return false; }
  if (x.fragt) return !x.sicht || x.sicht.some((v) => sicht.includes(v));
  return x.sicht.some((v) => sicht.includes(v)) && (!x.recht || x.recht.some((b) => { try { return darfSchreiben(b, profil, schreibRechte || undefined); } catch { return false; } }));
}
const rechne = (x, e, profil, jetzt, rechte) => { for (const o of Array.isArray(x) ? x : x ? [x] : []) { const a = !(o.eigen && e.meins === false) && darf(o, profil, rechte) ? o.satz(e, jetzt) : null; if (a) return a; } return null; };

/** Une chose de la liste commune (`wasLiegtBei`) → { wort, satz, ergaenzen? } ou null. */
export function auftragFuer(profil, e, { jetzt = Date.now(), schreibRechte = null } = {}) {
  if (!e || !profil || profil === "mitarbeiter") return null;
  const eigen = rechne(JE_REGEL[e.regel], e, profil, jetzt, schreibRechte); if (eigen) return eigen;
  const r = regelVon(e.regel), an = r && r.besitzer;
  if (e.meins !== false || !an || an === profil || !FRAG[an] || !s(r.text)) return null;
  const wo = [einer(e), ort(e), tagVon(e) ? anzeigeTag(tagVon(e)) : ""].filter(Boolean).join(", ");
  return A("Nachfragen", `Frag ${FRAG[an]}: Wie ist der Stand bei „${s(r.text).replace(/:/g, "")}“${wo ? ` (${wo})` : ""}?`);
}
/** Une ligne de « Dein Tag » (tag.js) → pareil ; plusieurs cas : sans nom. */
export function auftragFuerZeile(profil, z, opt = {}) {
  if (!z || z.art !== "offen" || z.stand) return null;
  const jetzt = opt.jetzt || Date.now(); if (JE_ZEILE[z.id]) return rechne(JE_ZEILE[z.id], {}, profil, jetzt, opt.schreibRechte);
  for (const regel of z.regeln || []) { const a = rechne(JE_REGEL[regel], { regel }, profil, jetzt, opt.schreibRechte); if (a) return a; }
  return null;
}
