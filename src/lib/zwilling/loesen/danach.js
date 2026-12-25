// ============================================================
//  DER ZWILLING LÖST · DAS WORT DANACH (JUMEAU-1, 25.12.2026 ; ordre du Chef de 0:55). PUR. Contrat : vertrag.js.
//  Après un appui, la ligne dit le vrai effet : « angefordert », « erinnert », « An die Lohnbuchhaltung übergeben ». « erledigt » seulement là où la chose est vraiment finie.
//  Le mot vient du bouton, jamais d'une recherche dans le texte. Dans l'ordre : le mot que la porte rend elle-même (ERGEBNIS.worte), le mot du bouton (LOESUNG.danach), la liste d'ici.
// ============================================================
import { DIENST, dienstVon } from "./vertrag.js";
import { profileVon } from "./u-meldungen.js";

const uebergeben = (p) => `An ${DIENST[p]} übergeben`;
/** Le mot par porte ; une fonction reçoit (ding, { eingabe, loesung, wer }). */
const NACH_TUER = Object.freeze({
  aufgabeGeben: (d, { loesung, wer }) => { const p = dienstVon(loesung.ursache, [d]); return wer && wer.drole === p ? "In deinen Aufgaben" : uebergeben(p); },
  hinweisGeben: (d, { loesung }) => `Hinweis an ${DIENST[dienstVon(loesung.ursache, [d])]}`,
  meldungAufgabe: (d, { wer }) => { const l = profileVon(d).filter((p) => DIENST[p] && !(wer && wer.drole === p)); return l.length === 1 ? uebergeben(l[0]) : `An ${l.length || "mehrere"} Abteilungen übergeben`; },
  bueroAufgabeUebergeben: "übergeben", bueroZustaendig: (d, { loesung, eingabe }) => { const p = ((loesung.args([d], { eingabe }) || {}).wer || {})[d.id]; return DIENST[p] ? uebergeben(p) : "übergeben"; }, bueroRechtGeben: "Recht gegeben", bueroEinladen: "eingeladen", bueroDoppeltSchliessen: "gesperrt", bueroAkteVerbinden: "verbunden", bueroZugangSperren: "gesperrt",
  belegErinnern: "erinnert", lnErinnern: "erinnert", nwBerichtErinnern: "erinnert", planZusageErinnern: "erinnert", rsUebernahmeErinnern: "erinnert", rsZurueckfordern: "zurückgefordert", meldungErinnern: "erinnert", nachrichtNochmal: "erinnert",
  rsScheinFragen: "angefordert", vwNachweisAnfordern: "angefordert", lohnIstAnfordern: "angefordert", stundenIstAnfordern: "angefordert",
  lohnKlaerungFragen: "nachgefragt", lohnStundenNachfragen: "nachgefragt", rsBelegFrage: "nachgefragt", rsTankgeldFrage: "nachgefragt", vwAntragNachfragen: "nachgefragt",
  ersatzEinsetzen: "eingesetzt", planZusageErsatz: "eingesetzt", planSakra: "eingeteilt", planZusageBestaetigen: "Zusage eingetragen", planSchichtenSenden: "gesendet", planUhrzeit: "eingetragen",
  geldRechnungLoesen: "bearbeitet", geldRechnungNummer: "eingetragen", geldRechnungBezahlt: "bezahlt", geldKostenBaustelle: "zugeordnet",
  lohnSatzEintragen: "eingetragen", lohnVorschussAbziehen: "abgezogen", lohnMonatSchliessen: "abgeschlossen", lohnDatevErstellen: "erstellt", lohnBezahltBestaetigen: "bezahlt", lohnNaechsterSchritt: "Schritt gemacht", lohnFertigeFreigeben: "freigegeben", lohnKlaerungGeklaert: "geklärt", lohnStundenEntscheiden: "übernommen",
  schrittErledigen: "erledigt", meldungBestaetigen: "bestätigt", meldungGelesen: "gelesen", nachrichtLesen: "gelesen", nachrichtAntworten: "beantwortet",
  nwLnVorbereiten: "vorbereitet", nwDurchgefuehrt: "bestätigt", nwNichtStattgefunden: "nicht stattgefunden", nwProjektAnlegen: "angelegt", nwProjektZuordnen: "zugeordnet", nwProjektErgaenzen: "ergänzt", nwNachtrag: "Nachtrag erfasst", nwProjektWert: "eingetragen",
  rsBelegSelbst: "eingetragen", rsBelegVerloren: "als verloren eingetragen", rsBelegFreigeben: "freigegeben", rsBelegAblehnen: "abgelehnt", rsTankgeldFrei: "freigegeben", rsTankgeldNein: "abgelehnt", rsRueckgabeAnnehmen: "angenommen", rsRueckgabeAblehnen: "abgelehnt",
  rsTuev: "eingetragen", rsTuevAufgabe: () => uebergeben("fuhrpark"), rsSchein: "eingetragen", rsVersicherung: "eingetragen", rsFahrzeugBereit: "fahrbereit", rsFahrzeugTauschen: "getauscht", rsFahrzeugWerkstatt: "in der Werkstatt", rsFahrzeugWeg: "freigegeben",
  rsBestellAufgabe: () => uebergeben("material"), rsLieferung: "eingebucht", rsGezaehlt: "gezählt", rsMindest: "geändert", rsPsaBestellt: "bestellt", rsPsaBestand: "gezählt", rsMeldungAusgeben: "ausgegeben", rsMeldungWeg: "angekommen", rsUmbuchen: "umgebucht", rsAusgeben: "ausgegeben",
  rsRueckgabeBuchen: "zurück im Lager", rsVerloren: "als verloren gebucht", rsMieteZurueck: "zurückgegeben", rsMieteBis: "verlängert", rsRepariert: "repariert", rsAusbuchen: "ausgebucht", rsVerlustUebernehmen: "Verlust gebucht", rsVerlustAblehnen: "abgelehnt",
  vwNachweisDatum: "eingetragen", vwNachweisGeprueft: "geprüft", vwAntragGenehmigen: "genehmigt", vwAntragAblehnen: "abgelehnt", vwErsatzAufgabe: () => uebergeben("einsatzleiter"),
});
/** Là où une porte fait deux gestes différents, le bouton décide. */
const NACH_KNOPF = Object.freeze({
  "zahlung-nachfassen": uebergeben("verwaltung"), "defizit-pruefen": uebergeben("statistiker"), "defizit-nachtrag": uebergeben("projektmanager"), "defizit-rechnung": uebergeben("lnb"), "zuordnung-annehmen": "zugeordnet", "zuordnung-alle": "auf alle verteilt",
  "lohn-abzug-ja": "bestätigt", "lohn-abzug-nein": "abgelehnt", "lohn-vorschuss-ja": "genehmigt", "lohn-vorschuss-nein": "abgelehnt", "fahrzeug-unterschrift": "erinnert", "beleg-nachricht": "Nachricht gesendet",
  "zahlung-schreiben": uebergeben("verwaltung"), "rechnung-nachweise": "Nachweise angefordert", "vertrag-nachtrag": uebergeben("projektmanager"), "ln-annehmen": "angenommen", "konto-mail-fehlt": "E-Mail eingetragen", "konto-mail-selbst": "E-Mail eingetragen", "schulung-termin": "Termin eingetragen",
  "nk-massnahme": "Maßnahme festgelegt", "nk-massnahme-eigene": "Maßnahme festgelegt", "nk-stellungnahme": "angefordert", "nk-schliessen": "abgeschlossen", "nk-frist": "verlängert", "unfall-angaben": "angefordert", "unfall-fertig": "abgeschlossen",
  "fahrzeug-reparatur-geben": "zur Freigabe gegeben", "fahrzeug-reparatur-bitten": "Freigabe erbeten", "fahrzeug-reparatur-freigeben": "Reparatur freigegeben",
  "bett-buchen": "Unterkunft gebucht", "bett-nicht-noetig": "fährt täglich", "aufenthalt-ja": "wohnt noch dort", "aufenthalt-auszug": "ausgezogen", "fahrt-planen": "Fahrt geplant", "fahrt-fahrer": "Fahrt eingetragen", "adresse-plan": "Adresse eingetragen", "adresse-eintragen": "Adresse eingetragen", "adresse-wahl": "Adresse eingetragen", "adresse-person": "Adresse eingetragen",
  "zusage-fahrt-erinnern": "erinnert", "zusage-fahrt-eintragen": "fährt mit", "fahrzeug-fahrt-auto": "Auto getauscht", "fahrzeug-vorschlag-weg": "verworfen", "fahrzeug-problem-geklaert": "geklärt", "fahrzeug-bedarf-geben": "Fahrzeug gegeben", "termin-bedarf-geben": "Fahrzeug gegeben",
  "todo-erledigt": "erledigt", "todo-nachweis": "erledigt", "todo-erinnern": "erinnert", "todo-frist": "neue Frist", "todo-weitergeben": (_d, { eingabe }) => (DIENST[eingabe] ? uebergeben(eingabe) : "weitergegeben"),
});
/** Le mot d'un bouton pour une chose ; "" : personne ne l'a écrit (dit par le test danach.test.js, jamais remplacé par « erledigt »). */
export function wortDanach(l, ding, { eingabe = "", wer = null } = {}) {
  const w = l.danach || NACH_KNOPF[l.id] || NACH_TUER[l.porte] || ""; try { return String(typeof w === "function" ? w(ding, { eingabe, loesung: l, wer }) : w).trim(); } catch { return ""; }
}
