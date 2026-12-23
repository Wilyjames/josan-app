// C2-PLAFONDS (23.12.2026) — QUI FAIT L'ÉTAPE ? Aucune étape du catalogue sans profil : « system » et « jedes » reçoivent celui du métier.
//   node scripts/plafonds-1223/wer-macht-es.mjs <inventaire.json> <liste.tsv>   (inventaire : PLAFONDS_AUS=… npx vitest run scripts/plafonds-1223/inventar.test.js)
// Le serveur continue d'exécuter les étapes « system » : le profil nommé ici est celui qui en répond (il lit, il corrige, il est « Dran » quand ça bloque).
import fs from "node:fs";

/** Ablauf → [profil, pourquoi lui]. Un geste d'un autre métier dans le même Ablauf : GESTE. */
export const ABLAUF = {
  "D5.abwesenheit.auFehlt": ["verwaltung", "die AU gehört in die Personalakte"],
  "D5.antraege.tauschPruefen": ["einsatzleiter", "der Tausch ändert den Wochenplan"],
  "D5.assistent.dauerauftragVorbereiten": ["einsatzleiter", "der Dauerauftrag bereitet Schritte der Einsatzleitung vor"],
  "D5.aufbewahrung.s2Purge": ["master", "Löschfristen der App"],
  "D5.autopilotPlanung.tauschImPlanEintragen": ["einsatzleiter", "der Wochenplan ist seine Arbeit"],
  "D5.bestaetigung.erinnerungUndRisiko": ["einsatzleiter", "die Zusagen zum Wochenplan"],
  "D5.bestaetigung.wochenplanBestaetigungErinnern": ["einsatzleiter", "die Zusagen zum Wochenplan"],
  "D5.datencenter.anfrageErledigen": ["verwaltung", "sie hat das Dokument angefragt"],
  "D5.diagnose.clientFehlerMelden": ["master", "Fehler der App"],
  "D5.diagnose.vorhersageFesthalten": ["statistiker", "Vorhersage gegen Ist"],
  "D5.dispo.wiedervorlageZurMinute": ["master", "Zustellung der Meldungen"],
  "D5.dokumente.ablaufPruefen": ["verwaltung", "Nachweise der Personalakte"],
  "D5.durchfuehrung.gesammeltFeststellen": ["einsatzleiter", "stellt die Durchführung fest"],
  "D5.fuhrpark.adacFrist": ["fuhrpark", "Fahrzeugakte"],
  "D5.fuhrpark.fuehrerscheinFrist": ["fuhrpark", "Führerscheinkontrolle"],
  "D5.fuhrpark.panneLeitungErinnerung": ["chefin", "entscheidet über die Pannenrechnung"],
  "D5.fuhrpark.tuevFrist": ["fuhrpark", "Fahrzeugakte"],
  "D5.fuhrpark.versicherungFrist": ["fuhrpark", "Fahrzeugakte"],
  "D5.geld.lexofficeAbgleich": ["statistiker", "Rechnungen und Kosten"],
  "D5.geld.lexofficeFreigabe": ["kraftstoff", "Tankbelege"],
  "D5.hygiene.aufbewahrungInventar": ["master", "Sicherungen der App"],
  "D5.ketten.auditProbe": ["qm", "Audit"],
  "D5.ketten.aufnahme": ["verwaltung", "Neueinstellung"],
  "D5.ketten.baustellenende": ["einsatzleiter", "beendet die Baustelle im Plan"],
  "D5.ketten.ersatzVorbereiten": ["einsatzleiter", "Ersatz im Wochenplan"],
  "D5.ketten.neuerAuftrag": ["projektmanager", "Auftrag und neue Baustelle"],
  "D5.komm.uebergabeOffen": ["teamleiter", "Übergaben im Team"],
  "D5.komm.vertretungGlocke": ["teamleiter", "Vertretungen im Team"],
  "D5.komm.weitergabeEntscheiden": ["teamleiter", "verteilt die Aufgaben"],
  "D5.koordination.anfrageAlsAufgabe": ["einsatzleiter", "die Anfrage hängt an einer Schicht"],
  "D5.kraftstoff.schaetzAlarm": ["kraftstoff", "Verbrauch"],
  "D5.kraftstoff.schaetzWaechter": ["kraftstoff", "Verbrauch"],
  "D5.kraftstoff.tankbelegLexoffice": ["kraftstoff", "Tankbelege"],
  "D5.kv.spiegelFehlerAlarm": ["master", "Technik der App"],
  "D5.leitstand.engpassRegelschleife": ["chefin", "Ziele des Betriebs"],
  "D5.ln.klaerungFrist": ["lnb", "Leistungsnachweise"],
  "D5.ln.kwFehlt": ["lnb", "Leistungsnachweise"],
  "D5.ln.lnMailVersand": ["lnb", "Leistungsnachweise"],
  "D5.ln.ruecklaufSignal": ["lnb", "Leistungsnachweise"],
  "D5.material.bestandNiedrig": ["material", "Lager"],
  "D5.material.mieteEnde": ["material", "Mietmaterial"],
  "D5.material.rueckgabeFaellig": ["material", "Lager"],
  "D5.messung.stundenAbgleich": ["statistiker", "Messung der Stunden"],
  "D5.mitarbeiter.fristenGlockenTakt": ["verwaltung", "Fristen der Personalakte"],
  "D5.netz.motorTick": ["master", "Takt der Abläufe"],
  "D5.notation.stellungnahmeErinnern": ["einsatzleiter", "hat die Stellungnahme angefordert"],
  "D5.notify.autoTaeglich": ["verwaltung", "Unterweisung und Dokumente"],
  "D5.notify.glockeZustellen": ["master", "Zustellung der Meldungen"],
  "D5.plan.abgelehntOhneErsatz": ["einsatzleiter", "Ersatz im Wochenplan"],
  "D5.plan.planungsfallErinnerung": ["einsatzleiter", "Wochenplan"],
  "D5.plan.zuweisungBestaetigung": ["einsatzleiter", "Wochenplan"],
  "D5.psa.ausgabeUnterschrift": ["verwaltung", "PSA-Ausgabe"],
  "D5.push.aboFehltErinnern": ["master", "Geräte und Konten"],
  "D5.q2.aushangRisiko": ["qm", "gelesene Aushänge und Unterweisung"],
  "D5.qualitaet.stellungnahmeBewertung": ["einsatzleiter", "schließt die Stellungnahme ab"],
  "D5.system.dateiWaisen": ["master", "Dateien der App"],
  "D5.system.sicherungTaeglich": ["master", "Sicherungen der App"],
  "D5.tagesbericht.autoErinnerung": ["teamleiter", "Tagesberichte der Profile"],
  "D5.tagesbericht.vorbelegen": ["teamleiter", "Tagesberichte der Profile"],
  "D5.terrain.anforderungAbsender": ["einsatzleiter", "stellt die Anforderung"],
  "D5.terrain.anforderungFristErinnerung": ["einsatzleiter", "stellt die Anforderung"],
  "D5.terrain.anforderungSchliessen": ["einsatzleiter", "stellt die Anforderung"],
  "D5.unterkunft.fristenGlocken": ["unterkunft", "Miete und Verträge"],
  "D5.verlauf.archivKopieTaeglich": ["master", "Verlauf der App"],
  "D5.verlauf.rueckweg": ["master", "Verlauf der App"],
  "D5.verwaltung.bgUnfallanzeigeFrist": ["verwaltung", "Anzeige an die Berufsgenossenschaft"],
  "D5.vorausblick.nachweisVorEinsatz": ["verwaltung", "Nachweise der Personalakte"],
  "D5.zugaenge.austrittKontoDeaktivieren": ["verwaltung", "Austritt"],
  "D5.zwilling.fuehrerscheinD2": ["fuhrpark", "Führerscheinkontrolle"],
  "D5.zwilling.ketteWocheMahnen": ["teamleiter", "Abschluss der Woche"],
  "D5.zwilling.lnRuecklaufRechnung": ["lnb", "Leistungsnachweis und Rechnung"],
  "D5.zwilling.netzVorschlagRechnen": ["master", "Takt der Abläufe"],
  "D5.zwilling.nkRelance": ["qm", "Abweichungen"],
  "D5.zwilling.planSignaleServer": ["einsatzleiter", "Wochenplan"],
  "D5.zwilling.psaBestellung": ["verwaltung", "PSA-Bestand"],
  "D5.zwillingMa.kettenbruchErkennen": ["teamleiter", "Abläufe eines Mitarbeiters"],
  "D5.zwillingRegler.katalogVerteilungSofort": ["master", "Verteilung der Abläufe"],
  "D5.zwillingRegler.stoerungMelden": ["einsatzleiter", "Störung im Einsatz"],
  "DL.lohn.abrechnungAblegen": ["lohn", "Lohn"], "DL.lohn.azkMonatsentscheid": ["lohn", "Lohn"], "DL.lohn.freigabe": ["lohn", "Lohn"], "DL.lohn.klaerungFall": ["lohn", "Lohn"],
  "DL.lohn.konditionDatiertWirken": ["lohn", "Lohn"], "DL.lohn.lohnRechnen": ["lohn", "Lohn"], "DL.lohn.monatAbschluss": ["lohn", "Lohn"], "DL.lohn.monatsabschlussOeffnen": ["lohn", "Lohn"],
  "DL.lohn.vorschussEntscheiden": ["lohn", "Lohn"], "DL.lohnmonat.schreibversuchGeschlossen": ["lohn", "Lohn"], "DL.lohnsaetze.stundensaetzeSpeichern": ["lohn", "Lohn"],
  "fahrgemeinschaft.ablauf.aktualitaet": ["fahrgemeinschaft", "Fahrten"], "fahrgemeinschaft.ablauf.autopilot": ["fahrgemeinschaft", "Fahrten"], "fahrgemeinschaft.ablauf.start": ["master", "Übungsdaten"],
  "fuhrpark.ablauf.lesen": ["fuhrpark", "Fahrzeugliste"], "fuhrpark.ablauf.start": ["master", "Übungsdaten"], "fuhrpark.ablauf.waechter": ["fuhrpark", "Fristen der Fahrzeuge"],
  "kraftstoff.ablauf.system": ["kraftstoff", "Tankbelege und Verbrauch"],
  "material.ablauf.fehlschlag_automatisch": ["material", "Übergaben"], "material.ablauf.rueckgabe_nachsenden": ["material", "Rückgaben"], "material.ablauf.system": ["material", "Lager"],
  "projekte.ablauf.lvVerbrauchAlarm": ["projektmanager", "Leistungsverzeichnis"],
  "unterkunft.ablauf.demo": ["master", "Übungsdaten"], "unterkunft.ablauf.waechter": ["unterkunft", "Betten"],
};
/** Dans un Ablauf, l'étape d'un autre métier. */
export const GESTE = {
  "D5.autopilotPlanung.tauschImPlanEintragen|autopilot.planungMelden": ["einsatzleiter", "liest, was die App eingetragen hat"],
  "D5.fuhrpark.panneLeitungErinnerung|fuhrpark.panneErinnerung": ["chefin", "entscheidet über die Pannenrechnung"],
  "D5.plan.abgelehntOhneErsatz|plan.ohneErsatzEskalieren": ["teamleiter", "bekommt es am Vortag"],
  "D5.zwillingRegler.stoerungMelden|verwaltung.sicherheitsrisikoMelden": ["qm", "Sicherheitsrisiko"],
  "kraftstoff.ablauf.system|kraftstoff.demoSeeden": ["master", "Übungsdaten"],
  "material.ablauf.system|material.demoSaeen": ["master", "Übungsdaten"],
};
const OHNE = /^(system|jedes|)$/;
/** → { profil, grund, quelle : « katalog » | « beruf » } | null (à compléter : le banc est rouge) */
export function werMacht(ablauf, geste, profil) {
  if (!OHNE.test(profil || "")) return { profil, grund: "", quelle: "katalog" };
  const z = GESTE[`${ablauf}|${geste}`] || ABLAUF[ablauf];
  return z ? { profil: z[0], grund: z[1], quelle: "beruf" } : null;
}
export const istOhnePerson = (p) => OHNE.test(p || "");

if (process.argv[1] && process.argv[1].endsWith("wer-macht-es.mjs")) {
  const inv = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), aus = [], offen = [], je = {};
  for (const a of inv) for (const s of a.schritte) {
    const ohne = istOhnePerson(s.profil), allein = s.deckel === 4;
    if (!ohne && !allein) continue;
    const w = werMacht(a.id, s.geste, s.profil); if (!w) { offen.push(`${a.id}|${s.geste}`); continue; }
    const art = s.profil === "system" ? "le serveur le fait" : s.profil === "jedes" ? "tout profil peut le faire" : "peut partir seul (niveau 4)";
    je[w.profil] = (je[w.profil] || 0) + 1;
    aus.push([w.profil, a.paie ? "Lohn" : "", art, a.id, s.geste, a.titel, w.quelle, w.grund]);
  }
  aus.sort((x, y) => (x[0] + x[3] + x[4] < y[0] + y[3] + y[4] ? -1 : 1));
  if (process.argv[3]) fs.writeFileSync(process.argv[3], ["profil", "lohn", "art", "ablauf", "geste", "titel", "quelle", "warum"].join("\t") + "\n" + aus.map((z) => z.join("\t")).join("\n") + "\n");
  const n = (f) => aus.filter(f).length;
  console.log(JSON.stringify({ liste: aus.length, allein: n((z) => z[2].startsWith("peut")), serveur: n((z) => z[2].startsWith("le")), jedes: n((z) => z[2].startsWith("tout")), ohneProfil: offen, je }, null, 1));
}
