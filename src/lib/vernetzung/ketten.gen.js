// GÉNÉRÉ par scripts/vernetzung/ketten-bauen.mjs depuis docs/ablaeufe-1217/KATALOG.json — ne pas éditer à la main.
// VERNETZUNG V4 (17.12.2026) : 88 chaînes (graphe « weiter » du catalogue unique), 434 Abläufe membres.
// KETTEN : chaîne → membres { id, titel (allemand), paie, von (prédécesseurs dans la chaîne) } ; ABLAUF_KETTE : Ablauf → chaîne.
export const KETTEN = Object.freeze({
 "kette:D1.abwesenheit.auMahnung": [
  {
   "id": "D1.abwesenheit.auMahnung",
   "titel": "Fehlende AU wird angemahnt",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.abwesenheit.auNachreichen",
   "titel": "Mitarbeiter reicht die AU nach",
   "paie": false,
   "von": [
    "D1.abwesenheit.auMahnung"
   ]
  }
 ],
 "kette:D1.abwesenheit.entscheiden": [
  {
   "id": "D1.abwesenheit.entscheiden",
   "titel": "Büro entscheidet über eine Abwesenheit — Folgen",
   "paie": false,
   "von": [
    "D1.abwesenheit.krankAusDurchfuehrung",
    "D1.app.maKrank",
    "D1.app.maUrlaub",
    "D1.ma-einreichen.antragEinreichen"
   ]
  },
  {
   "id": "D1.abwesenheit.gespraechBestaetigen",
   "titel": "Mitarbeiter bestätigt den Gesprächstermin",
   "paie": false,
   "von": [
    "D1.abwesenheit.gespraechTermin"
   ]
  },
  {
   "id": "D1.abwesenheit.gespraechTermin",
   "titel": "Entscheider legt den Gesprächstermin fest (oder eine Aufgabe)",
   "paie": false,
   "von": [
    "D1.abwesenheit.entscheiden"
   ]
  },
  {
   "id": "D1.abwesenheit.krankAusDurchfuehrung",
   "titel": "Krank gemeldet in der Durchführung — Krankmeldung zu klären",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.abwesenheit.maAntragZurueckziehen",
   "titel": "Mitarbeiter zieht seinen offenen Antrag zurück",
   "paie": false,
   "von": [
    "D1.abwesenheit.entscheiden"
   ]
  },
  {
   "id": "D1.abwesenheit.maUrlaubAenderung",
   "titel": "Mitarbeiter beantragt eine Änderung seines genehmigten Urlaubs",
   "paie": false,
   "von": [
    "D1.abwesenheit.entscheiden"
   ]
  },
  {
   "id": "D1.abwesenheit.urlaubAenderungEntscheiden",
   "titel": "Verwaltung entscheidet die Urlaubsänderung",
   "paie": false,
   "von": [
    "D1.abwesenheit.maUrlaubAenderung"
   ]
  },
  {
   "id": "D1.app.maAntragSonstige",
   "titel": "Gespräch, Vorschuss, Tausch oder sonstiger Antrag (Formular)",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.maKrank",
   "titel": "Krankmeldung (Mitarbeiter)",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.maUrlaub",
   "titel": "Urlaub beantragen (Mitarbeiter)",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.ma-einreichen.antragEinreichen",
   "titel": "Mitarbeiter reicht einen Antrag ein",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.arbeitsunfall.melden",
   "titel": "Arbeitsunfall melden",
   "paie": false,
   "von": [
    "D1.ma-einreichen.antragEinreichen"
   ]
  },
  {
   "id": "D4.arbeitsunfall.verbandbuch",
   "titel": "Verbandbuch führen und BG-Unfallanzeige fristgerecht entscheiden",
   "paie": false,
   "von": [
    "D4.arbeitsunfall.melden"
   ]
  },
  {
   "id": "D4.chat.maEingang",
   "titel": "Empfangsbestätigung eines eingereichten Antrags",
   "paie": false,
   "von": [
    "D1.app.maAntragSonstige",
    "D1.app.maKrank",
    "D1.app.maUrlaub"
   ]
  },
  {
   "id": "D4.verwaltung.einsatzFreigabe",
   "titel": "Einsatz-Freigabe für Urlaub entscheiden",
   "paie": true,
   "von": [
    "D4.verwaltung.urlaubAntragWirkung"
   ]
  },
  {
   "id": "D4.verwaltung.urlaubAntragWirkung",
   "titel": "Genehmigter Urlaub: buchen, Einsatz-Freigabe anfordern, Storno",
   "paie": false,
   "von": [
    "D1.abwesenheit.entscheiden",
    "D1.abwesenheit.urlaubAenderungEntscheiden"
   ]
  }
 ],
 "kette:D1.app.abwesenheitAbgleich": [
  {
   "id": "D1.app.abwesenheitAbgleich",
   "titel": "Abwesenheiten beim Öffnen des Plans abgleichen",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.personEntfernen",
   "titel": "Mitarbeiter aus Schicht entfernen",
   "paie": false,
   "von": [
    "D1.app.abwesenheitAbgleich"
   ]
  }
 ],
 "kette:D1.app.abwesenheitTelefon": [
  {
   "id": "D1.app.abwesenheitTelefon",
   "titel": "Telefonisch gemeldete Abwesenheit erfassen",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.antragEntscheidung",
   "titel": "Urlaubs- und sonstige Anträge entscheiden",
   "paie": false,
   "von": [
    "D1.app.abwesenheitTelefon",
    "D1.app.krankmeldung"
   ]
  },
  {
   "id": "D1.app.krankmeldung",
   "titel": "Krankmeldung bestätigen",
   "paie": false,
   "von": [
    "D1.app.abwesenheitTelefon"
   ]
  }
 ],
 "kette:D1.app.arbzgAusnahme": [
  {
   "id": "D1.app.arbzgAusnahme",
   "titel": "ArbZG-Ausnahme setzen und Schicht eintragen",
   "paie": false,
   "von": [
    "D1.app.kontingentFreigabe",
    "D1.app.wochenplanAufbauen"
   ]
  },
  {
   "id": "D1.app.ersterStart",
   "titel": "Erster Start ohne Daten",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.excelImport",
   "titel": "Wochenplan aus Excel / SharePoint importieren",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.kontingentFreigabe",
   "titel": "Vertrags-Kontingent beim Eintragen freigeben",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.maVerfuegbarkeit",
   "titel": "Verfügbarkeit melden",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.materialPlanen",
   "titel": "Material im Wochenplan planen",
   "paie": false,
   "von": [
    "D1.app.wochenplanAufbauen"
   ]
  },
  {
   "id": "D1.app.mitAutoPlanen",
   "titel": "Spalte « mit Auto » pflegen",
   "paie": false,
   "von": [
    "D1.app.wochenplanAufbauen"
   ]
  },
  {
   "id": "D1.app.wocheAnlegen",
   "titel": "Woche anlegen und Ableitungen nachführen",
   "paie": false,
   "von": [
    "D1.app.ersterStart"
   ]
  },
  {
   "id": "D1.app.wochenplanAufbauen",
   "titel": "Wochenplan aufbauen und besetzen",
   "paie": false,
   "von": [
    "D1.app.ersterStart",
    "D1.app.excelImport",
    "D1.app.maVerfuegbarkeit",
    "D1.app.wocheAnlegen",
    "D1.maDesign2.kannNicht",
    "D1.maDesign2.planAntworten"
   ]
  },
  {
   "id": "D1.maDesign2.kannNicht",
   "titel": "Schicht absagen (Kann nicht)",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.maDesign2.planAntworten",
   "titel": "Wochenplan beantworten",
   "paie": false,
   "von": []
  }
 ],
 "kette:D1.app.assistentPlan": [
  {
   "id": "D1.app.assistentPlan",
   "titel": "Einplanung über den Josan-Assistenten",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.wocheKopieren",
   "titel": "Woche in die Folgewoche kopieren",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.befehle.schichtAendern",
   "titel": "Einsatztabelle per Befehl ändern (ohne Aufrufer)",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.bestaetigung.ablehnungKorrigieren",
   "titel": "Abgelehnte Schicht nachträglich bestätigen",
   "paie": false,
   "von": [
    "D1.bestaetigung.maAntwortet"
   ]
  },
  {
   "id": "D1.bestaetigung.abwesenheitKonflikt",
   "titel": "Abwesenheit kollidiert mit bestätigter Zuweisung",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.bestaetigung.einsatzleitungNimmtAuf",
   "titel": "Antwort per WhatsApp/Telefon erfassen, validieren, ggf. zurücknehmen",
   "paie": false,
   "von": [
    "D1.bestaetigung.maAntwortet"
   ]
  },
  {
   "id": "D1.bestaetigung.erinnern",
   "titel": "Unbestätigte erinnern",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.bestaetigung.maAntwortet",
   "titel": "Mitarbeiter beantwortet seine Schichten",
   "paie": false,
   "von": [
    "D1.app.assistentPlan",
    "D1.befehle.schichtAendern",
    "D1.bestaetigung.abwesenheitKonflikt",
    "D1.bestaetigung.einsatzleitungNimmtAuf",
    "D1.bestaetigung.erinnern",
    "D1.bestaetigung.wocheZuruecknehmen",
    "D1.einsatzsteuerung.planPerWhatsapp",
    "D1.einsatzsteuerung.schichtDetailPflegen",
    "D1.einsatzsteuerung.wochePlanenUndSenden"
   ]
  },
  {
   "id": "D1.bestaetigung.wocheBestaetigen",
   "titel": "Wochenplan als Ganzes bestätigen",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.bestaetigung.wocheZuruecknehmen",
   "titel": "Wochenbestätigung zurücknehmen",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.durchfuehrung.feststellen",
   "titel": "Durchführung der beendeten Schichten feststellen",
   "paie": false,
   "von": [
    "D1.bestaetigung.ablehnungKorrigieren",
    "D1.bestaetigung.einsatzleitungNimmtAuf",
    "D1.bestaetigung.maAntwortet",
    "D1.bestaetigung.wocheBestaetigen"
   ]
  },
  {
   "id": "D1.durchfuehrung.praesenzKontrolle",
   "titel": "Präsenz-Kontrolle: korrigieren, bestätigen, abschließen",
   "paie": false,
   "von": [
    "D1.durchfuehrung.feststellen",
    "D1.durchfuehrung.sakraMeldung"
   ]
  },
  {
   "id": "D1.durchfuehrung.sakraMeldung",
   "titel": "Sakra meldet das Team vom Handy",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.einsatzsteuerung.planPerWhatsapp",
   "titel": "Plan per WhatsApp senden und Sendezeit setzen",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.einsatzsteuerung.schichtDetailPflegen",
   "titel": "Schicht-Detail und Nachweis vorbereiten",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.einsatzsteuerung.wochePlanenUndSenden",
   "titel": "Woche planen und an alle senden",
   "paie": false,
   "von": [
    "D1.app.wocheKopieren"
   ]
  }
 ],
 "kette:D1.app.baustelleLoeschen": [
  {
   "id": "D1.app.baustelleLoeschen",
   "titel": "Baustelle / Zeile löschen",
   "paie": false,
   "von": [
    "D1.app.schichtLoeschen"
   ]
  },
  {
   "id": "D1.app.schichtLoeschen",
   "titel": "Schicht löschen",
   "paie": false,
   "von": []
  }
 ],
 "kette:D1.app.baustellenAdressen": [
  {
   "id": "D1.app.baustellenAdressen",
   "titel": "Baustellen-Adressen für die km-Berechnung pflegen",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.kraftstoffAuswertung",
   "titel": "Kraftstoff auswerten und Tankbelege zuordnen",
   "paie": false,
   "von": [
    "D1.app.baustellenAdressen"
   ]
  }
 ],
 "kette:D1.app.bestaetigungRuecknahme": [
  {
   "id": "D1.app.bestaetigungRuecknahme",
   "titel": "Bestätigung zurücknehmen (Woche oder Tag)",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.planVersand",
   "titel": "Wochenplan an die Mitarbeiter senden",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.ma.wocheBestaetigen",
   "titel": "Mitarbeiter beantwortet seine Woche",
   "paie": false,
   "von": [
    "D1.app.bestaetigungRuecknahme",
    "D1.app.planVersand"
   ]
  }
 ],
 "kette:D1.app.erloesZuordnen": [
  {
   "id": "D1.app.erloesZuordnen",
   "titel": "Erlös einer Baustelle zuordnen",
   "paie": false,
   "von": [
    "D1.app.rechnungRegister"
   ]
  },
  {
   "id": "D1.app.rechnungRegister",
   "titel": "Rechnungsausgang laden oder entfernen",
   "paie": false,
   "von": []
  }
 ],
 "kette:D1.app.ersatzKette": [
  {
   "id": "D1.app.ersatzKette",
   "titel": "Ersatz über die Ersatzkette einplanen",
   "paie": false,
   "von": [
    "D1.app.maSchichtAntwort"
   ]
  },
  {
   "id": "D1.app.maSchichtAntwort",
   "titel": "Schicht aus der Glocke beantworten",
   "paie": false,
   "von": []
  }
 ],
 "kette:D1.app.kastenDuplizieren": [
  {
   "id": "D1.app.kastenDuplizieren",
   "titel": "Baustellenkasten duplizieren",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.chat.faedenVerschieben",
   "titel": "Chatfäden folgen der Kasten-Duplizierung",
   "paie": false,
   "von": [
    "D1.app.kastenDuplizieren"
   ]
  }
 ],
 "kette:D1.app.lnEskalation": [
  {
   "id": "D1.app.lnEskalation",
   "titel": "Abgelehnten LN als Aufgabe in der Koordination erledigen",
   "paie": false,
   "von": [
    "D1.app.lnKlassisch"
   ]
  },
  {
   "id": "D1.app.lnKlassisch",
   "titel": "Leistungsnachweise klassisch prüfen (Lesemodus)",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.rechnungManuell",
   "titel": "Rechnung manuell für einen Einsatzzeitraum erfassen",
   "paie": false,
   "von": [
    "D1.app.lnKlassisch"
   ]
  },
  {
   "id": "D1.ma.leistungsnachweis",
   "titel": "Mitarbeiter lädt den Leistungsnachweis hoch",
   "paie": false,
   "von": [
    "D1.app.lnKlassisch"
   ]
  }
 ],
 "kette:D1.app.maDispoChat": [
  {
   "id": "D1.app.maDispoChat",
   "titel": "Mit der Disposition schreiben",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.dispoteam.mitarbeiterFaden",
   "titel": "Mitarbeiter anschreiben",
   "paie": false,
   "von": [
    "D1.app.maDispoChat",
    "D1.maTeamB1.dispoFaden"
   ]
  },
  {
   "id": "D1.maTeamB1.dispoFaden",
   "titel": "Mit der Disposition schreiben",
   "paie": false,
   "von": []
  }
 ],
 "kette:D1.app.maErsteinrichtung": [
  {
   "id": "D1.app.maErsteinrichtung",
   "titel": "Erste Anmeldung des Mitarbeiters",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.maProfilPflegen",
   "titel": "Eigenes Profil pflegen (Mitarbeiter)",
   "paie": false,
   "von": [
    "D1.app.maErsteinrichtung"
   ]
  }
 ],
 "kette:D1.app.maNachweise": [
  {
   "id": "D1.app.maNachweise",
   "titel": "Eigene Nachweise hinterlegen",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.app.nachweisVerwaltung",
   "titel": "Nachweis eines Mitarbeiters löschen",
   "paie": false,
   "von": [
    "D1.app.maNachweise"
   ]
  }
 ],
 "kette:D1.app.maZeitMeldung": [
  {
   "id": "D1.app.maZeitMeldung",
   "titel": "Tag nachmelden / Stunden reklamieren",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.maDesign2.zeitMeldung",
   "titel": "Zeiten nachmelden oder reklamieren",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.zeitMeldung.folge",
   "titel": "Folge einer genehmigten Nachmeldung bis zur Ist-Zeit",
   "paie": false,
   "von": [
    "D4.zeitMeldung.nachmelden",
    "D4.zeitMeldung.reklamieren"
   ]
  },
  {
   "id": "D4.zeitMeldung.nachmelden",
   "titel": "Nicht geplanten Arbeitstag nachmelden",
   "paie": false,
   "von": [
    "D1.app.maZeitMeldung"
   ]
  },
  {
   "id": "D4.zeitMeldung.reklamieren",
   "titel": "Stunden reklamieren",
   "paie": false,
   "von": [
    "D1.maDesign2.zeitMeldung"
   ]
  }
 ],
 "kette:D1.app.meinZugang": [
  {
   "id": "D1.app.meinZugang",
   "titel": "Eigenen Zugang pflegen (Disposition)",
   "paie": false,
   "von": [
    "D1.app.zugangVergeben"
   ]
  },
  {
   "id": "D1.app.zugangVergeben",
   "titel": "Dispositions-Zugang einladen und Rollen vergeben",
   "paie": false,
   "von": []
  }
 ],
 "kette:D1.app.schichtStornieren": [
  {
   "id": "D1.app.schichtStornieren",
   "titel": "Schicht-Status setzen / stornieren",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.antraege.entfallenKaskade",
   "titel": "Anträge entfallen automatisch (Storno, Austritt, Kasten getauscht)",
   "paie": false,
   "von": [
    "D1.app.schichtStornieren"
   ]
  }
 ],
 "kette:D1.befehle.fahrgemeinschaft": [
  {
   "id": "D1.befehle.fahrgemeinschaft",
   "titel": "Fahrgemeinschafts-Vorschlag entscheiden",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.befehle.tankAnfrage",
   "titel": "Kraftstoff-Anfrage einreichen (ohne Aufrufer)",
   "paie": false,
   "von": [
    "D1.befehle.fahrgemeinschaft"
   ]
  }
 ],
 "kette:D1.befehle.nachtragEinreichen": [
  {
   "id": "D1.befehle.nachtragEinreichen",
   "titel": "Nachtrag einreichen",
   "paie": false,
   "von": [
    "D1.befehle.nachtragEntscheiden"
   ]
  },
  {
   "id": "D1.befehle.nachtragEntscheiden",
   "titel": "Nachtrag entscheiden",
   "paie": false,
   "von": [
    "D1.befehle.nachtragEinreichen"
   ]
  }
 ],
 "kette:D1.dispoteam.alleMitarbeiter": [
  {
   "id": "D1.dispoteam.alleMitarbeiter",
   "titel": "Fil « Alle Mitarbeiter »",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.chat.alleKanal",
   "titel": "Kanal „Alle Mitarbeiter“: lesen, schreiben, gratulieren",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.chat.alleModeration",
   "titel": "Leitung entfernt missbräuchliche Nachricht aus „Alle“",
   "paie": false,
   "von": [
    "D1.dispoteam.alleMitarbeiter",
    "D4.chat.alleKanal"
   ]
  }
 ],
 "kette:D1.dispoteam.aufgabeErledigen": [
  {
   "id": "D1.dispoteam.aufgabeErledigen",
   "titel": "Erhaltene Aufgabe erledigen",
   "paie": false,
   "von": [
    "D1.dispoteam.aufgabeGeben"
   ]
  },
  {
   "id": "D1.dispoteam.aufgabeGeben",
   "titel": "Aufgabe per Direktnachricht geben",
   "paie": false,
   "von": []
  }
 ],
 "kette:D1.dispoteam.checkinKorrektur": [
  {
   "id": "D1.dispoteam.checkinKorrektur",
   "titel": "Check-in-Korrektur vorschlagen",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.dispoteam.checkinPruefung",
   "titel": "Check-in-Korrektur prüfen (anderer Prüfer)",
   "paie": false,
   "von": [
    "D1.dispoteam.checkinKorrektur"
   ]
  }
 ],
 "kette:D1.dispoteam.direktnachricht": [
  {
   "id": "D1.dispoteam.direktnachricht",
   "titel": "Direktnachricht schreiben und Zustellung",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.dispoteam.direktnachrichtEmpfangen",
   "titel": "Direktnachricht empfangen, lesen, beantworten",
   "paie": false,
   "von": [
    "D1.dispoteam.direktnachricht",
    "D1.dispoteam.erinnerung"
   ]
  },
  {
   "id": "D1.dispoteam.erinnerung",
   "titel": "Erinnerung planen und absagen",
   "paie": false,
   "von": []
  }
 ],
 "kette:D1.dispoteam.namenVerwalten": [
  {
   "id": "D1.dispoteam.namenVerwalten",
   "titel": "Namen der Disposition verwalten",
   "paie": false,
   "von": [
    "D1.dispoteam.profil"
   ]
  },
  {
   "id": "D1.dispoteam.profil",
   "titel": "Eigenes Team-Profil und Gerät",
   "paie": false,
   "von": []
  }
 ],
 "kette:D1.koordination.aufgabeEskalation": [
  {
   "id": "D1.koordination.aufgabeEskalation",
   "titel": "Überfällige Aufgabe eskaliert automatisch",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.koordination.aufgabeZuweisenUndPruefen",
   "titel": "Aufgabe zuweisen, überwachen und abnehmen (Teamleiter)",
   "paie": false,
   "von": [
    "D1.koordination.befundWiederkehr",
    "D1.koordination.organisationAkzeptieren"
   ]
  },
  {
   "id": "D1.koordination.befundWiederkehr",
   "titel": "Wiederkehrender Fakt wird zur Aufgabe",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.koordination.berichtGfVerwalten",
   "titel": "Geschäftsführung löscht einen Bericht",
   "paie": false,
   "von": [
    "D1.koordination.berichtHochmelden"
   ]
  },
  {
   "id": "D1.koordination.berichtHochmelden",
   "titel": "Abteilung meldet ihren Bericht hoch",
   "paie": false,
   "von": []
  },
  {
   "id": "D1.koordination.berichtLesenUndBearbeiten",
   "titel": "Teamleiter liest, ordnet und archiviert Berichte",
   "paie": false,
   "von": [
    "D1.koordination.berichtHochmelden"
   ]
  },
  {
   "id": "D1.koordination.entscheidungKorrigieren",
   "titel": "Entscheidung vertagen, ablehnen oder zurücknehmen",
   "paie": false,
   "von": [
    "D1.koordination.entscheidungsfeld"
   ]
  },
  {
   "id": "D1.koordination.entscheidungsfeld",
   "titel": "Geschäftsführung bearbeitet die Entscheidungs-Warteschlange",
   "paie": false,
   "von": [
    "D1.koordination.entscheidungKorrigieren"
   ]
  },
  {
   "id": "D1.koordination.organisationAkzeptieren",
   "titel": "Teamleiter akzeptiert oder nimmt die Organisation zurück",
   "paie": false,
   "von": [
    "D1.koordination.aufgabeEskalation",
    "D1.koordination.organisationVorschlagen"
   ]
  },
  {
   "id": "D1.koordination.organisationVorschlagen",
   "titel": "Abteilung schlägt Organisation (Frist) vor",
   "paie": false,
   "von": [
    "D1.koordination.aufgabeZuweisenUndPruefen",
    "D1.koordination.berichtLesenUndBearbeiten",
    "D1.koordination.entscheidungsfeld",
    "D1.koordination.organisationAkzeptieren"
   ]
  }
 ],
 "kette:D1.koordination.zielRueckmelden": [
  {
   "id": "D1.koordination.zielRueckmelden",
   "titel": "Abteilung meldet ihr Ziel als erledigt",
   "paie": false,
   "von": [
    "D1.koordination.zielSetzenUndPruefen"
   ]
  },
  {
   "id": "D1.koordination.zielSetzenUndPruefen",
   "titel": "Ziel setzen und nach Rückmeldung prüfen (Teamleiter)",
   "paie": false,
   "von": [
    "D1.koordination.zielRueckmelden"
   ]
  }
 ],
 "kette:D1.maHeute.schichtDurchfuehren": [
  {
   "id": "D1.maHeute.schichtDurchfuehren",
   "titel": "Schichttag durchführen",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.chat.maTeamHeute",
   "titel": "Team-Startseite: Ich bin da, offene Punkte beantworten",
   "paie": false,
   "von": [
    "D1.maHeute.schichtDurchfuehren"
   ]
  }
 ],
 "kette:D2.anschlaege.aushangVeroeffentlichen": [
  {
   "id": "D2.anschlaege.aushangVeroeffentlichen",
   "titel": "Aushang veröffentlichen, ändern oder löschen",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.anschlaege.erinnern",
   "titel": "An unbestätigten Aushang erinnern",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.anschlaege.lesebestaetigung",
   "titel": "Aushang lesen und bestätigen",
   "paie": false,
   "von": [
    "D2.anschlaege.aushangVeroeffentlichen",
    "D2.anschlaege.erinnern"
   ]
  }
 ],
 "kette:D2.bautagebuch.eintrag": [
  {
   "id": "D2.bautagebuch.eintrag",
   "titel": "Bautagebuch-Eintrag der Schicht schreiben",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.bautagebuch.freigabe",
   "titel": "Bautagebuch für den Auftraggeber freigeben",
   "paie": false,
   "von": [
    "D2.bautagebuch.eintrag"
   ]
  },
  {
   "id": "D2.dokumentation.erstellenSenden",
   "titel": "Dokumentation erstellen und senden",
   "paie": false,
   "von": [
    "D2.bautagebuch.freigabe"
   ]
  }
 ],
 "kette:D2.ln.anfordern": [
  {
   "id": "D2.ln.anfordern",
   "titel": "LN beim Sakra anfordern bis zum Eingang",
   "paie": false,
   "von": [
    "D2.ln.selbstHochladen",
    "D5.band.bandHandeln"
   ]
  },
  {
   "id": "D2.ln.einreichung",
   "titel": "Leistungsnachweis einreichen (Mitarbeiter/Sakra)",
   "paie": false,
   "von": [
    "D2.ln.mahnen",
    "D2.ln.pruefung"
   ]
  },
  {
   "id": "D2.ln.klaerung",
   "titel": "Klärung zu einem LN-Eintrag stellen und abschließen",
   "paie": false,
   "von": [
    "D2.ln.pruefung"
   ]
  },
  {
   "id": "D2.ln.mahnen",
   "titel": "Fehlende LN bei Sakras anmahnen",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.ln.pruefung",
   "titel": "Eingereichten LN prüfen: akzeptieren, ablehnen, erhalten, neu zuordnen",
   "paie": false,
   "von": [
    "D2.ln.einreichung"
   ]
  },
  {
   "id": "D2.ln.rechnung",
   "titel": "Rechnung zuordnen und RE setzen",
   "paie": false,
   "von": [
    "D2.ln.pruefung",
    "D2.ln.zeitraum"
   ]
  },
  {
   "id": "D2.ln.rechnungBestaetigen",
   "titel": "Rechnung einer Baustelle zuordnen: Vorschlag bestätigen, ablehnen oder per Zeitraum zuordnen, mit RE im Plan",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.ln.selbstHochladen",
   "titel": "LN selbst hochladen / aus dem Datencenter zuordnen (LN-Management)",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.ln.unterschrift",
   "titel": "Leistungsnachweis zur Unterschrift senden und fehlende Unterschrift anfordern",
   "paie": false,
   "von": [
    "D5.band.bandHandeln"
   ]
  },
  {
   "id": "D2.ln.zahlungseingang",
   "titel": "Zahlungseingang einer Rechnung erfassen",
   "paie": false,
   "von": [
    "D2.ln.rechnung",
    "D2.ln.rechnungBestaetigen"
   ]
  },
  {
   "id": "D2.ln.zeitraum",
   "titel": "Leistungszeitraum der Baustellenbox zuordnen",
   "paie": false,
   "von": [
    "D2.ln.selbstHochladen"
   ]
  },
  {
   "id": "D4.antraege.antragKorrigieren",
   "titel": "Antragsentscheidung korrigieren oder zurücknehmen",
   "paie": false,
   "von": [
    "D4.antraege.tauschEntscheiden"
   ]
  },
  {
   "id": "D4.antraege.tauschBeantragen",
   "titel": "Schichttausch beantragen",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.antraege.tauschEntscheiden",
   "titel": "Schichttausch entscheiden und im Plan eintragen",
   "paie": false,
   "von": [
    "D4.antraege.antragKorrigieren",
    "D4.antraege.tauschBeantragen",
    "D4.antraege.tauschKollegeZusage"
   ]
  },
  {
   "id": "D4.antraege.tauschKollegeZusage",
   "titel": "Schichttausch: Zusage des Kollegen",
   "paie": false,
   "von": [
    "D4.antraege.antragKorrigieren",
    "D4.antraege.tauschBeantragen"
   ]
  },
  {
   "id": "D5.autopilotPlanung.tauschImPlanEintragen",
   "titel": "Genehmigter Schichttausch traegt sich ohne zweiten Klick in den Wochenplan ein",
   "paie": false,
   "von": [
    "D4.antraege.tauschEntscheiden"
   ]
  },
  {
   "id": "D5.band.bandHandeln",
   "titel": "Beste Aktion der Bande läuft selbst (Fähigkeit 9 Handeln)",
   "paie": false,
   "von": [
    "D5.zustand.sinneFaktenMelden"
   ]
  },
  {
   "id": "D5.bestaetigung.wochenplanBestaetigungErinnern",
   "titel": "Wochenplan gesendet, Schicht unbestätigt — Erinnerung an MA und Einsatzplanung",
   "paie": false,
   "von": [
    "D5.mitarbeiter.fristenGlockenTakt"
   ]
  },
  {
   "id": "D5.dokumente.ablaufPruefen",
   "titel": "Dokument läuft ab — Warnung, Erinnerung, Planbarkeit neu berechnet",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.fuhrpark.adacFrist",
   "titel": "ADAC-Schutz laeuft ab: Glocke an Tagestraeger und Netz-Fakt",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.fuhrpark.fuehrerscheinFrist",
   "titel": "Führerschein läuft ab — Serverglocken 30/7/abgelaufen",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.fuhrpark.panneLeitungErinnerung",
   "titel": "Pannenrechnung wartet auf Entscheidung der Leitung",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.ketten.aufnahme",
   "titel": "Aufnahme einer neuen Person (fuenf Aufgaben)",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.ketten.erneuerungFuehrerschein",
   "titel": "Fuehrerschein erneuern",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.ketten.erneuerungMaterial",
   "titel": "Materialrueckgabe ueberfaellig",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.ketten.erneuerungNachweis",
   "titel": "Nachweis erneuern",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.ketten.erneuerungTuev",
   "titel": "TUEV erneuern",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.ketten.ersatzSchichten",
   "titel": "Ersatz fuer betroffene Schichten",
   "paie": false,
   "von": [
    "D5.ketten.erneuerungFuehrerschein",
    "D5.ketten.erneuerungMaterial",
    "D5.ketten.erneuerungNachweis",
    "D5.ketten.erneuerungTuev"
   ]
  },
  {
   "id": "D5.kraftstoff.schaetzAlarm",
   "titel": "Kraftstoff über Schätzung — Glocke einmal je Überschreitung",
   "paie": false,
   "von": [
    "D5.kraftstoff.schaetzWaechter"
   ]
  },
  {
   "id": "D5.kraftstoff.schaetzWaechter",
   "titel": "Kraftstoff über der Wochenschätzung → Glocke vom Server",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.ln.lnMailVersand",
   "titel": "Freigegebene Leistungsnachweise zum Termin per E-Mail versenden, Rückläufe lesen, erinnern",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.ln.ruecklaufSignal",
   "titel": "Unterschriebener LN-Ruecklauf: Glocke bei Eingang, Fakt bei Bestaetigung",
   "paie": false,
   "von": [
    "D5.ln.lnMailVersand"
   ]
  },
  {
   "id": "D5.material.bestandNiedrig",
   "titel": "Mindestbestand unterschritten: stuendliche Glocke am Server",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.material.mieteEnde",
   "titel": "Mietmaterial: Rueckgabe an Vermieter faellig/ueberfaellig",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.material.rueckgabeFaellig",
   "titel": "Material-Rückgabe fällig — Träger und Materialverwaltung",
   "paie": false,
   "von": [
    "D5.dokumente.ablaufPruefen"
   ]
  },
  {
   "id": "D5.mitarbeiter.fristenGlockenTakt",
   "titel": "Täglicher Takt der MA-Fristen-Glocken (Dokument, Unterweisung, LN-Unterschrift)",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.netz.motorTick",
   "titel": "Netz-Motor: Abläufe beobachten, starten, weitergeben, erinnern, schließen (Kettenmotor)",
   "paie": false,
   "von": [
    "D5.zustand.aufnahme",
    "D5.zustand.ausfallSchichtOffen",
    "D5.zustand.baustellenende",
    "D5.zustand.lnAbgelehnt",
    "D5.zustand.nachweisAblauf",
    "D5.zustand.neuerAuftrag",
    "D5.zwilling.fuehrerscheinD2",
    "D5.zwilling.lnRuecklaufRechnung",
    "D5.zwilling.netzVorschlagRechnen",
    "D5.zwilling.nkRelance",
    "D5.zwilling.planSignaleServer",
    "D5.zwilling.psaBestellung"
   ]
  },
  {
   "id": "D5.plan.zuweisungBestaetigung",
   "titel": "Neue/geänderte Schicht-Zuweisung: MA informieren, Bestätigung einfordern, eskalieren",
   "paie": false,
   "von": [
    "D5.dokumente.ablaufPruefen"
   ]
  },
  {
   "id": "D5.q2.abwesenheitErsatz",
   "titel": "Urlaub oder Ausfall ohne Grund -> Ersatzleute nach Wirkung zeigen",
   "paie": false,
   "von": [
    "D5.zustand.ausfallSchichtOffen"
   ]
  },
  {
   "id": "D5.tagesbericht.naturAlleBestaetigen",
   "titel": "Gebündelte Netz-Entscheidungen 'Alle bestätigen' (Entscheidungen & Abläufe)",
   "paie": false,
   "von": [
    "D5.zwilling.netzVorschlagRechnen"
   ]
  },
  {
   "id": "D5.unterkunft.fristenGlocken",
   "titel": "Unterkunft: Glocken Miete fällig/überfällig und Vertragsablauf/Kündigungsfrist täglich serverseitig",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.zustand.aufnahme",
   "titel": "Mitarbeiter-Akte angelegt → Ereignis aufnahme",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.zustand.ausfallSchichtOffen",
   "titel": "Genehmigte Abwesenheit trifft bestätigte Schicht → Ausfall-Fakt an die Einsatzleitung",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.zustand.baustellenende",
   "titel": "Baustelle archiviert → Ereignis baustellenende",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.zustand.lnAbgelehnt",
   "titel": "LN abgelehnt → Ereignis ln_abgelehnt",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.zustand.lnPlanUpload",
   "titel": "LN aus dem Mitarbeiter-Plan hochgeladen → Glocke ln_eingereicht und Anforderung schliessen",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.zustand.nachweisAblauf",
   "titel": "Nachweis läuft ab → Ereignis nachweis_ablauf",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.zustand.neuerAuftrag",
   "titel": "Projekt angelegt → Ereignis neuer_auftrag",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.zustand.sinneFaktenMelden",
   "titel": "Sinne und Kompass melden gemessene Fakten in die gemeinsame Warteschlange",
   "paie": false,
   "von": [
    "DL.lohn.pruefAnomalien"
   ]
  },
  {
   "id": "D5.zwilling.fuehrerscheinD2",
   "titel": "Fuehrerschein laeuft ab (Server) -> Kontrolle",
   "paie": false,
   "von": [
    "D5.fuhrpark.fuehrerscheinFrist"
   ]
  },
  {
   "id": "D5.zwilling.lnRuecklaufRechnung",
   "titel": "LN-Ruecklauf bestaetigt -> Einsatz zur Rechnung",
   "paie": false,
   "von": [
    "D5.ln.ruecklaufSignal"
   ]
  },
  {
   "id": "D5.zwilling.netzVorschlagRechnen",
   "titel": "Netz-Durchlauf: Fakten (Glocken, Kalender, Dossiers, D2-Ereignisse, T2-Ketten/Regeln) zu Ablauf-Vorschlaegen verdrahten",
   "paie": false,
   "von": [
    "D2.ln.anfordern",
    "D2.ln.unterschrift",
    "D5.autopilotPlanung.tauschImPlanEintragen",
    "D5.bestaetigung.wochenplanBestaetigungErinnern",
    "D5.fuhrpark.adacFrist",
    "D5.fuhrpark.panneLeitungErinnerung",
    "D5.ketten.aufnahme",
    "D5.ketten.erneuerungNachweis",
    "D5.kraftstoff.schaetzAlarm",
    "D5.material.bestandNiedrig",
    "D5.material.mieteEnde",
    "D5.material.rueckgabeFaellig",
    "D5.mitarbeiter.fristenGlockenTakt",
    "D5.netz.motorTick",
    "D5.unterkunft.fristenGlocken",
    "D5.zustand.lnPlanUpload"
   ]
  },
  {
   "id": "D5.zwilling.nkRelance",
   "titel": "Nichtkonformitaet: Frist ueberschritten / Wirksamkeit offen",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.zwilling.planSignaleServer",
   "titel": "Plan-Signale vom Server (Problem, Fahrzeug, Unterkunft, Fahrt, Material)",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.zwilling.psaBestellung",
   "titel": "PSA unter Mindestbestand -> Materialbestellung",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.zwillingRegler.ereignisStartAnzeige",
   "titel": "Vom Ereignis gestartet: Ereignis legt Ablauf-Vorschlag an, Netz startet je nach Stufe oder wartet auf Ja",
   "paie": false,
   "von": [
    "D5.zustand.aufnahme",
    "D5.zustand.ausfallSchichtOffen",
    "D5.zustand.baustellenende",
    "D5.zustand.lnAbgelehnt",
    "D5.zustand.nachweisAblauf",
    "D5.zustand.neuerAuftrag"
   ]
  },
  {
   "id": "DL.lohn.pruefAnomalien",
   "titel": "Lohn-Prüfassistent: Auffälligkeiten des Monats erkennen und an den Zwilling melden",
   "paie": true,
   "von": []
  }
 ],
 "kette:D2.ln.nachtragAbrechnen": [
  {
   "id": "D2.ln.nachtragAbrechnen",
   "titel": "Abrechenbaren Nachtrag abrechnen",
   "paie": false,
   "von": [
    "projekte.ablauf.nachtragEntscheidungGF"
   ]
  },
  {
   "id": "projekte.ablauf.lnVersand",
   "titel": "LN per E-Mail an den Auftraggeber senden und Rücklauf zuordnen",
   "paie": false,
   "von": [
    "projekte.ablauf.lnVersandEinrichten"
   ]
  },
  {
   "id": "projekte.ablauf.lnVersandEinrichten",
   "titel": "LN-Versand einrichten (Absender, Empfänger, Nachricht, Zeitplan)",
   "paie": false,
   "von": [
    "projekte.ablauf.projektModusSetzen"
   ]
  },
  {
   "id": "projekte.ablauf.lvLoseFuehren",
   "titel": "LV und Lose führen: Import, LN/Abrufe, Tracker-Parameter, Budget-Alarm",
   "paie": false,
   "von": [
    "projekte.ablauf.projektAnlegenMachbarkeit",
    "projekte.ablauf.projektAufsetzen",
    "projekte.ablauf.projektModusSetzen"
   ]
  },
  {
   "id": "projekte.ablauf.lvVerbrauchAlarm",
   "titel": "LV-Verbrauch überwachen: Glocke bei Rest ≤ Schwelle (geleistet + LN + offene RE)",
   "paie": false,
   "von": []
  },
  {
   "id": "projekte.ablauf.machbarkeitAnnehmen",
   "titel": "Auftrag unter Bedingungen annehmen (Variante wählen)",
   "paie": false,
   "von": [
    "projekte.ablauf.projektAnlegenMachbarkeit",
    "projekte.ablauf.projektAufsetzen"
   ]
  },
  {
   "id": "projekte.ablauf.mehrleistungBestaetigen",
   "titel": "Mehrleistung auf dem Nachtrag bestätigen",
   "paie": false,
   "von": [
    "projekte.ablauf.nachtragNachweisTerrain"
   ]
  },
  {
   "id": "projekte.ablauf.mehrleistungMelden",
   "titel": "Mehrleistung auf der Baustelle melden",
   "paie": false,
   "von": []
  },
  {
   "id": "projekte.ablauf.mehrleistungTerrain",
   "titel": "Mehrleistung auf der Baustelle melden und bestätigen",
   "paie": false,
   "von": []
  },
  {
   "id": "projekte.ablauf.nachtragAbrechnen",
   "titel": "Genehmigten Nachtrag abrechnen und Zahlung erfassen",
   "paie": false,
   "von": [
    "projekte.ablauf.nachtragEntscheiden"
   ]
  },
  {
   "id": "projekte.ablauf.nachtragBeantragen",
   "titel": "Nachtrag erfassen, belegen und beim Auftraggeber einreichen",
   "paie": false,
   "von": [
    "projekte.ablauf.lnVersand",
    "projekte.ablauf.lvLoseFuehren",
    "projekte.ablauf.lvVerbrauchAlarm",
    "projekte.ablauf.mehrleistungTerrain"
   ]
  },
  {
   "id": "projekte.ablauf.nachtragEntscheiden",
   "titel": "Kundenentscheid zum Nachtrag eintragen (genehmigt / abgelehnt)",
   "paie": false,
   "von": [
    "projekte.ablauf.nachtragBeantragen"
   ]
  },
  {
   "id": "projekte.ablauf.nachtragEntscheidungGF",
   "titel": "Geschäftsführung entscheidet den Nachtrag (genehmigt / abgelehnt)",
   "paie": false,
   "von": [
    "projekte.ablauf.nachtragKreislauf"
   ]
  },
  {
   "id": "projekte.ablauf.nachtragKreislauf",
   "titel": "Nachtrag führen: übernehmen, ändern, belegen, prüfen, einreichen",
   "paie": false,
   "von": [
    "projekte.ablauf.mehrleistungBestaetigen",
    "projekte.ablauf.mehrleistungMelden",
    "projekte.ablauf.nachtragEntscheidungGF"
   ]
  },
  {
   "id": "projekte.ablauf.nachtragNachweisTerrain",
   "titel": "LN / Nachweis zum Nachtrag beifügen (LN-Management)",
   "paie": false,
   "von": [
    "projekte.ablauf.nachtragEntscheiden"
   ]
  },
  {
   "id": "projekte.ablauf.projektAnlegenMachbarkeit",
   "titel": "Projekt anlegen, Preise setzen, Machbarkeit als Variante festhalten",
   "paie": false,
   "von": []
  },
  {
   "id": "projekte.ablauf.projektAufsetzen",
   "titel": "Projekt aufsetzen: anlegen, Baustellen zuordnen, Soll, Preise, Machbarkeit",
   "paie": false,
   "von": []
  },
  {
   "id": "projekte.ablauf.projektModusSetzen",
   "titel": "Leitung: Nachtrag-Modell und LN-Modus des Projekts einstellen",
   "paie": false,
   "von": []
  }
 ],
 "kette:D2.notation.durchfuehrungMalus": [
  {
   "id": "D2.notation.durchfuehrungMalus",
   "titel": "Nicht durchgeführte Schicht senkt die Note (Kaskade)",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.notation.puenktlichkeitVorschlag",
   "titel": "Check-in erzeugt Pünktlichkeits-Notenvorschlag",
   "paie": false,
   "von": [
    "D2.notation.durchfuehrungMalus"
   ]
  },
  {
   "id": "D2.notation.vorschlagEntscheiden",
   "titel": "Notenvorschlag (Pünktlichkeit oder erfasster Fakt) entscheiden",
   "paie": false,
   "von": [
    "D2.notation.puenktlichkeitVorschlag",
    "D5.notation.faktVorschlag"
   ]
  },
  {
   "id": "D5.notation.faktVorschlag",
   "titel": "Erfasster Fakt (abgelaufener Nachweis, fehlender Tankbeleg) -> Notenpunkt vorschlagen -> in Notation entscheiden",
   "paie": false,
   "von": []
  }
 ],
 "kette:D2.notation.schuldfrage": [
  {
   "id": "D2.notation.schuldfrage",
   "titel": "Schuldfrage entscheiden und Stellungnahme abschließen",
   "paie": false,
   "von": [
    "D2.notation.stellungnahmeBeantworten"
   ]
  },
  {
   "id": "D2.notation.stellungnahmeAnfordern",
   "titel": "Stellungnahme erfassen und beim Mitarbeiter anfordern",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.notation.stellungnahmeBeantworten",
   "titel": "Mitarbeiter beantwortet die Stellungnahme",
   "paie": false,
   "von": [
    "D2.notation.stellungnahmeAnfordern"
   ]
  }
 ],
 "kette:D2.projektierung.besetzung": [
  {
   "id": "D2.projektierung.besetzung",
   "titel": "Besetzung gegen den Sicherungsplan abgleichen und offene Positionen anlegen",
   "paie": false,
   "von": [
    "D2.projektierung.schichtAusPlan"
   ]
  },
  {
   "id": "D2.projektierung.schichtAusPlan",
   "titel": "Schicht aus dem geprüften Sicherungsplan im Wochenplan anlegen und kontrollieren",
   "paie": false,
   "von": []
  }
 ],
 "kette:D2.projektierung.erinnerungen": [
  {
   "id": "D2.projektierung.erinnerungen",
   "titel": "Erinnerungen der Projektierung (Prüfung, Ablauf, Besetzung) als Glocke",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.projektierung.planErneuern",
   "titel": "Ablaufender oder überholter Sicherungsplan: neue Fassung lesen und Schichten nachziehen",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.projektierung.planLesen",
   "titel": "Sicherungsplan lesen, Dossier bearbeiten und zur Prüfung geben",
   "paie": false,
   "von": [
    "D2.projektierung.erinnerungen",
    "D2.projektierung.planErneuern",
    "D2.projektierung.tafelAufgaben"
   ]
  },
  {
   "id": "D2.projektierung.pruefung",
   "titel": "Projektierung prüfen (Vier-Augen), unterschreiben und PDF ablegen",
   "paie": false,
   "von": [
    "D2.projektierung.erinnerungen",
    "D2.projektierung.planLesen",
    "D2.projektierung.tafelAufgaben"
   ]
  },
  {
   "id": "D2.projektierung.tafelAufgaben",
   "titel": "Wochenplan-Tafel abarbeiten: Sicherungsplan ohne Dossier lesen, Entwurf projektieren, Prüfung anstoßen",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.projektierung.wochenplan",
   "titel": "Plan in den Wochenplan übernehmen, Schichten anlegen, Material melden",
   "paie": false,
   "von": [
    "D2.projektierung.pruefung",
    "D2.projektierung.tafelAufgaben"
   ]
  }
 ],
 "kette:D2.tagesbericht.ablaufEinrichten": [
  {
   "id": "D2.tagesbericht.ablaufEinrichten",
   "titel": "Ablauf anlegen und starten",
   "paie": false,
   "von": [
    "D2.tagesbericht.ablaufSchritt"
   ]
  },
  {
   "id": "D2.tagesbericht.ablaufFuehren",
   "titel": "Abläufe führen: Dossier steuern und Netz-Motor entscheiden",
   "paie": false,
   "von": [
    "D2.tagesbericht.ablaufSchritt",
    "D2.tagesbericht.netzEskalationEinstellen",
    "D2.tagesbericht.netzPauseFragt",
    "D2.tagesbericht.netzSteuern",
    "D2.tagesbericht.netzStufenEinstellen",
    "D2.tagesbericht.signalWegEinstellen"
   ]
  },
  {
   "id": "D2.tagesbericht.ablaufSchritt",
   "titel": "Ablauf-Schritt erledigen und weitergeben",
   "paie": false,
   "von": [
    "D2.tagesbericht.ablaufEinrichten",
    "D2.tagesbericht.ablaufFuehren",
    "D2.tagesbericht.netzSchrittErledigen",
    "D2.tagesbericht.netzVorschlagEntscheiden"
   ]
  },
  {
   "id": "D2.tagesbericht.netzEskalationEinstellen",
   "titel": "Netz einstellen: Eskalation, verantwortliche Funktion, Höchstlast",
   "paie": false,
   "von": [
    "D2.tagesbericht.netzLernen"
   ]
  },
  {
   "id": "D2.tagesbericht.netzLernen",
   "titel": "Das Netz lernt: Vorschläge aus der Messung als Entwurf öffnen",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.tagesbericht.netzPauseFragt",
   "titel": "Automatik pausieren und fortsetzen (Netz fragt vorher)",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.tagesbericht.netzSchrittErledigen",
   "titel": "Netz-Schritt als erledigt melden",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.tagesbericht.netzSteuern",
   "titel": "Netz steuern: Steuerung, Reglage, Schritte, Schutz, Signale einstellen",
   "paie": false,
   "von": [
    "D2.tagesbericht.netzLernen",
    "D2.tagesbericht.netzStufenEinstellen"
   ]
  },
  {
   "id": "D2.tagesbericht.netzStufenEinstellen",
   "titel": "Stufen des Netzes einstellen: Schritt steuern, Alles auf Stufe 3 außer Lohn und Geld",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.tagesbericht.netzVorschlagEntscheiden",
   "titel": "Netz-Vorschlag annehmen oder verwerfen",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.tagesbericht.signalWegEinstellen",
   "titel": "Signalweg einstellen: Kanal, Schwellen in Tagen, Wartezeit",
   "paie": false,
   "von": []
  }
 ],
 "kette:D2.tagesbericht.auftragAbteilung": [
  {
   "id": "D2.tagesbericht.auftragAbteilung",
   "titel": "Abteilung eines Auftrags festlegen",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.tagesbericht.auftragAnnehmen",
   "titel": "Auftrag quittieren oder in die eigenen Aufgaben übernehmen",
   "paie": false,
   "von": [
    "D2.tagesbericht.auftragGeben"
   ]
  },
  {
   "id": "D2.tagesbericht.auftragGeben",
   "titel": "Auftrag an eine Person senden",
   "paie": false,
   "von": [
    "D2.tagesbericht.auftragAbteilung"
   ]
  }
 ],
 "kette:D2.tagesbericht.dialogAntworten": [
  {
   "id": "D2.tagesbericht.dialogAntworten",
   "titel": "Auf eine Rückmeldung antworten oder Stellung nehmen",
   "paie": false,
   "von": [
    "D2.tagesbericht.dialogGF"
   ]
  },
  {
   "id": "D2.tagesbericht.dialogGF",
   "titel": "Rückmeldung der Geschäftsführung und Punkte schließen",
   "paie": false,
   "von": [
    "D2.tagesbericht.tagesberichtSchreiben"
   ]
  },
  {
   "id": "D2.tagesbericht.erinnerungNachziehen",
   "titel": "Fehlenden Tagesbericht von Hand anmahnen (QM)",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.tagesbericht.tagesberichtSchreiben",
   "titel": "Tagesbericht schreiben (mit Vorschlag, Zielbezug, Wochenvorrat, Punkt für die GF)",
   "paie": false,
   "von": [
    "D2.tagesbericht.erinnerungNachziehen"
   ]
  }
 ],
 "kette:D2.tagesbericht.fristErledigen": [
  {
   "id": "D2.tagesbericht.fristErledigen",
   "titel": "Frist erledigen",
   "paie": false,
   "von": [
    "D2.tagesbericht.fristenPflegen"
   ]
  },
  {
   "id": "D2.tagesbericht.fristenPflegen",
   "titel": "Fristen pflegen (auch aus Lernen-Vorschlägen)",
   "paie": false,
   "von": []
  }
 ],
 "kette:D2.tagesbericht.hinweisBestaetigen": [
  {
   "id": "D2.tagesbericht.hinweisBestaetigen",
   "titel": "Hinweis bestätigen",
   "paie": false,
   "von": [
    "D2.tagesbericht.hinweisPflegen"
   ]
  },
  {
   "id": "D2.tagesbericht.hinweisPflegen",
   "titel": "Hinweis-Angaben ändern (Leitung)",
   "paie": false,
   "von": []
  }
 ],
 "kette:D2.tagesbericht.uebergabe": [
  {
   "id": "D2.tagesbericht.uebergabe",
   "titel": "Übergabe-Notiz schreiben, quittieren, Rückgabe schreiben",
   "paie": false,
   "von": [
    "D2.tagesbericht.vertretungRegeln"
   ]
  },
  {
   "id": "D2.tagesbericht.vertretungAbsagen",
   "titel": "Vertretung absagen",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.tagesbericht.vertretungRegeln",
   "titel": "Abwesenheit eintragen und Vertretung sicherstellen (Leitung)",
   "paie": false,
   "von": [
    "D2.tagesbericht.vertretungAbsagen"
   ]
  }
 ],
 "kette:D2.tagesbericht.uebergabeAbwesenheit": [
  {
   "id": "D2.tagesbericht.uebergabeAbwesenheit",
   "titel": "Übergabe bei Abwesenheit: Notiz schreiben",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.tagesbericht.uebergabeUebernehmen",
   "titel": "Vertretung: Übergabe lesen, bestätigen, Rückgabe schreiben",
   "paie": false,
   "von": [
    "D2.tagesbericht.uebergabeAbwesenheit"
   ]
  }
 ],
 "kette:D2.tagesbericht.zielStandMelden": [
  {
   "id": "D2.tagesbericht.zielStandMelden",
   "titel": "Zielstand melden",
   "paie": false,
   "von": []
  },
  {
   "id": "D2.tagesbericht.zieleFuehren",
   "titel": "Funktionsziele anlegen, fortschreiben und abschließen",
   "paie": false,
   "von": [
    "D2.tagesbericht.zielStandMelden",
    "D2.tagesbericht.zielgespraechPerson"
   ]
  },
  {
   "id": "D2.tagesbericht.zielgespraech",
   "titel": "Zielgespräch planen, Termin vorschlagen, Protokoll abschließen",
   "paie": false,
   "von": [
    "D2.tagesbericht.zielgespraechPerson"
   ]
  },
  {
   "id": "D2.tagesbericht.zielgespraechPerson",
   "titel": "Zielgespräch: vorbereiten, freigeben, Protokoll bestätigen",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.anforderungen.anforderungStellen": [
  {
   "id": "D4.anforderungen.anforderungStellen",
   "titel": "Anforderung an Mitarbeiter stellen und nachhalten",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.anforderungen.fuerDichBeantworten",
   "titel": "Anforderung im „Für dich“ beantworten",
   "paie": false,
   "von": [
    "D4.anforderungen.anforderungStellen"
   ]
  }
 ],
 "kette:D4.antraege.checkin": [
  {
   "id": "D4.antraege.checkin",
   "titel": "Check-in und Status am Schichttag",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.antraege.checkinKorrigieren",
   "titel": "Check-in korrigieren",
   "paie": false,
   "von": [
    "D4.antraege.checkin"
   ]
  }
 ],
 "kette:D4.antraege.vorschussStellen": [
  {
   "id": "D4.antraege.vorschussStellen",
   "titel": "Vorschuss beantragen",
   "paie": false,
   "von": []
  },
  {
   "id": "DL.lohn.fuhrparkAbzugEntscheiden",
   "titel": "Vom Fuhrpark vorgeschlagener Lohnabzug: Lohn bestätigt oder lehnt ab, Fuhrpark liest den Status",
   "paie": true,
   "von": []
  },
  {
   "id": "DL.lohn.kraftstoffAbzugEntscheiden",
   "titel": "Vom Kraftstoff vorgeschlagenen Lohnabzug bestätigen, ablehnen oder zurücknehmen",
   "paie": true,
   "von": [
    "kraftstoff.ablauf.rueckforderung"
   ]
  },
  {
   "id": "DL.lohn.lohnmonatAbrechnen",
   "titel": "Lohnmonat rechnen, Abzüge anwenden, nach Freigabe exportieren (CSV/DATEV, Sammel-Nachweise)",
   "paie": true,
   "von": [
    "DL.lohn.fuhrparkAbzugEntscheiden",
    "DL.lohn.kraftstoffAbzugEntscheiden",
    "DL.lohn.vorschussAbziehen"
   ]
  },
  {
   "id": "DL.lohn.vorschussAbziehen",
   "titel": "Genehmigten Vorschuss beim Gehalt am 15. abziehen (ganz/teilweise) bzw. Abzug zurücknehmen",
   "paie": true,
   "von": [
    "DL.lohn.vorschussEntscheiden"
   ]
  },
  {
   "id": "DL.lohn.vorschussEntscheiden",
   "titel": "Vorschuss entscheiden und vom Lohn abziehen",
   "paie": true,
   "von": [
    "D4.antraege.vorschussStellen"
   ]
  },
  {
   "id": "kraftstoff.ablauf.einstellungen",
   "titel": "Einstellungen und Wochenbuch (Kraftstoff)",
   "paie": false,
   "von": [
    "kraftstoff.ablauf.system"
   ]
  },
  {
   "id": "kraftstoff.ablauf.leitstandBelegverfolgung",
   "titel": "Fehlenden Tankbeleg verfolgen (Leitstand)",
   "paie": false,
   "von": [
    "kraftstoff.ablauf.maBeleg"
   ]
  },
  {
   "id": "kraftstoff.ablauf.leitstandEntscheidung",
   "titel": "Anfrage entscheiden (Leitstand)",
   "paie": false,
   "von": [
    "kraftstoff.ablauf.maAnfrage",
    "kraftstoff.ablauf.nachfassen"
   ]
  },
  {
   "id": "kraftstoff.ablauf.leitstandPruefung",
   "titel": "Tankbeleg prüfen (Leitstand)",
   "paie": false,
   "von": [
    "kraftstoff.ablauf.maBeleg",
    "kraftstoff.ablauf.papierkorb",
    "kraftstoff.ablauf.postfachTankbeleg"
   ]
  },
  {
   "id": "kraftstoff.ablauf.lexoffice",
   "titel": "Tankbeleg an Lexoffice (Leitstand)",
   "paie": false,
   "von": [
    "kraftstoff.ablauf.leitstandPruefung",
    "kraftstoff.ablauf.lexofficeSchluessel"
   ]
  },
  {
   "id": "kraftstoff.ablauf.lexofficeSchluessel",
   "titel": "Lexoffice-Schlüssel verwalten (Leitung)",
   "paie": false,
   "von": []
  },
  {
   "id": "kraftstoff.ablauf.maAnfrage",
   "titel": "Kraftstoff anfragen (Mitarbeiter)",
   "paie": false,
   "von": []
  },
  {
   "id": "kraftstoff.ablauf.maBeleg",
   "titel": "Tankbeleg einreichen (Mitarbeiter)",
   "paie": false,
   "von": [
    "kraftstoff.ablauf.leitstandBelegverfolgung",
    "kraftstoff.ablauf.leitstandEntscheidung",
    "kraftstoff.ablauf.leitstandPruefung",
    "kraftstoff.ablauf.system"
   ]
  },
  {
   "id": "kraftstoff.ablauf.nachfassen",
   "titel": "Offene Anfrage nachfassen (QM)",
   "paie": false,
   "von": [
    "kraftstoff.ablauf.maAnfrage"
   ]
  },
  {
   "id": "kraftstoff.ablauf.papierkorb",
   "titel": "Tankbeleg aus dem Papierkorb (Leitstand)",
   "paie": false,
   "von": [
    "kraftstoff.ablauf.postfachTankbeleg"
   ]
  },
  {
   "id": "kraftstoff.ablauf.postfachTankbeleg",
   "titel": "Tankbeleg im Baustellen-Postfach (LN-Management)",
   "paie": false,
   "von": []
  },
  {
   "id": "kraftstoff.ablauf.rueckforderung",
   "titel": "Rückforderung und Konto (Leitstand)",
   "paie": false,
   "von": [
    "kraftstoff.ablauf.leitstandBelegverfolgung",
    "kraftstoff.ablauf.leitstandPruefung"
   ]
  },
  {
   "id": "kraftstoff.ablauf.system",
   "titel": "Automatische Abläufe (System)",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.assistent.auftragMitJa": [
  {
   "id": "D4.assistent.auftragMitJa",
   "titel": "Josan-Auftrag: Entwurf, Ja, Ausführung, Rückgängig",
   "paie": false,
   "von": [
    "D4.assistent.dauerauftragGeraet",
    "D5.assistent.dauerauftragVorbereiten"
   ]
  },
  {
   "id": "D4.assistent.dauerauftragGeraet",
   "titel": "Dauerauftrag auf dem Gerät: anlegen, vorbereiten, verbuchen",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.assistent.szenario",
   "titel": "Antwort als Szenario im Regler speichern",
   "paie": false,
   "von": [
    "D4.assistent.auftragMitJa"
   ]
  },
  {
   "id": "D5.assistent.dauerauftragVorbereiten",
   "titel": "Dauerauftrag des Assistenten: Server bereitet zur Fälligkeit vor, wartet auf Ja",
   "paie": false,
   "von": [
    "D4.assistent.dauerauftragGeraet"
   ]
  }
 ],
 "kette:D4.audit.auditMappeVorbereiten": [
  {
   "id": "D4.audit.auditMappeVorbereiten",
   "titel": "Audit-Mappe vorbereiten (QM)",
   "paie": false,
   "von": [
    "D4.smart.radarAblage"
   ]
  },
  {
   "id": "D4.audit.nkAbschlussTl",
   "titel": "Abweichung schließen oder wieder öffnen (Teamleitung)",
   "paie": false,
   "von": [
    "D4.audit.nkWirksamkeitQm"
   ]
  },
  {
   "id": "D4.audit.nkBewertungQm",
   "titel": "Abweichung erfassen, bewerten und Ursachen klären (QM)",
   "paie": false,
   "von": [
    "D4.audit.nkErklaerungMa"
   ]
  },
  {
   "id": "D4.audit.nkErklaerungMa",
   "titel": "Erklärung zur Abweichung abgeben (Mitarbeiter)",
   "paie": false,
   "von": [
    "D4.audit.nkBewertungQm"
   ]
  },
  {
   "id": "D4.audit.nkMassnahmeEinsatz",
   "titel": "Sofortmaßnahme und Korrektur auf der Baustelle (Einsatzleitung)",
   "paie": false,
   "von": [
    "D4.audit.auditMappeVorbereiten",
    "D4.audit.nkBewertungQm",
    "D4.audit.nkWirksamkeitQm"
   ]
  },
  {
   "id": "D4.audit.nkWirksamkeitQm",
   "titel": "Wirksamkeit der Maßnahme prüfen (QM)",
   "paie": false,
   "von": [
    "D4.audit.nkAbschlussTl",
    "D4.audit.nkMassnahmeEinsatz"
   ]
  },
  {
   "id": "D4.smart.radarAblage",
   "titel": "Audit-Probe einer Baustelle im Radar ablegen",
   "paie": false,
   "von": [
    "projekte.ablauf.kontrolleErfassen"
   ]
  },
  {
   "id": "projekte.ablauf.akteAnlegen",
   "titel": "Akte für die Baustelle anlegen (AKTE-Nummer)",
   "paie": false,
   "von": []
  },
  {
   "id": "projekte.ablauf.akteWaehlen",
   "titel": "Akte wählen, wenn mehrere Akten berührt sind",
   "paie": false,
   "von": [
    "projekte.ablauf.akteAnlegen"
   ]
  },
  {
   "id": "projekte.ablauf.checkliste",
   "titel": "Baustellen-Checkliste abzeichnen",
   "paie": false,
   "von": [
    "projekte.ablauf.akteAnlegen",
    "projekte.ablauf.akteWaehlen"
   ]
  },
  {
   "id": "projekte.ablauf.kontrolleErfassen",
   "titel": "Kontrolle erfassen: Mängel → Nichtkonformitäten, Audit-Probe",
   "paie": false,
   "von": [
    "projekte.ablauf.checkliste",
    "projekte.ablauf.kontrolleVorbereiten"
   ]
  },
  {
   "id": "projekte.ablauf.kontrolleVorbereiten",
   "titel": "Kontrollbogen vorbereiten und dem Plan nachführen",
   "paie": false,
   "von": [
    "projekte.ablauf.qmFreigabe"
   ]
  },
  {
   "id": "projekte.ablauf.qmFreigabe",
   "titel": "QM-Freigabe der Kontrollbogen-Vorlage erteilen / zurückziehen",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.chat.abteilungPostfach": [
  {
   "id": "D4.chat.abteilungPostfach",
   "titel": "Abteilung beantwortet und archiviert den Mitarbeiter-Posteingang",
   "paie": false,
   "von": [
    "D4.chat.maSchreibt"
   ]
  },
  {
   "id": "D4.chat.dispoAntwortet",
   "titel": "Disposition liest und antwortet im Baustellenfaden",
   "paie": false,
   "von": [
    "D4.chat.maSchreibt"
   ]
  },
  {
   "id": "D4.chat.maImFaden",
   "titel": "Mitarbeiter beteiligt sich im Faden (Reaktion, Umfrage, Termin, Status)",
   "paie": false,
   "von": [
    "D4.chat.abteilungPostfach",
    "D4.chat.dispoAntwortet",
    "D4.chat.maSchreibt"
   ]
  },
  {
   "id": "D4.chat.maKorrigiert",
   "titel": "Mitarbeiter korrigiert oder zieht eigene Nachricht zurück",
   "paie": false,
   "von": [
    "D4.chat.maImFaden"
   ]
  },
  {
   "id": "D4.chat.maSchreibt",
   "titel": "Mitarbeiter schreibt im Faden (Baustelle, privat, Abteilung)",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.chat.gruppeBestaetigung": [
  {
   "id": "D4.chat.gruppeBestaetigung",
   "titel": "Mitarbeiter bestätigt Unterweisung (Nachweis im Profil)",
   "paie": false,
   "von": [
    "D4.chat.gruppeUnterweisung"
   ]
  },
  {
   "id": "D4.chat.gruppeUnterweisung",
   "titel": "Team-Gruppe anlegen und Unterweisung mit Lesebestätigung senden",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.dateien.auFreigeben": [
  {
   "id": "D4.dateien.auFreigeben",
   "titel": "AU-Dateien freigeben",
   "paie": false,
   "von": [
    "D4.dateien.speicherFreigeben"
   ]
  },
  {
   "id": "D4.dateien.speicherFreigeben",
   "titel": "Speicher freigeben: empfangene Dateien löschen",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.dateien.baustelleArchiv": [
  {
   "id": "D4.dateien.baustelleArchiv",
   "titel": "Dokumente einer gelöschten Baustelle archivieren",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.dateien.datencenterStatus",
   "titel": "Bearbeitungsstatus der Dateien führen",
   "paie": false,
   "von": [
    "D4.dateien.baustelleArchiv"
   ]
  }
 ],
 "kette:D4.dateien.dokumentArchiv": [
  {
   "id": "D4.dateien.dokumentArchiv",
   "titel": "Dokumentfassung archivieren",
   "paie": false,
   "von": [
    "D4.dateien.dokumentKorrektur"
   ]
  },
  {
   "id": "D4.dateien.dokumentAusgeben",
   "titel": "Dokument ausgeben, Rückgabe hinterlegen und Zustand führen",
   "paie": false,
   "von": [
    "D4.dateien.dokumentKorrektur"
   ]
  },
  {
   "id": "D4.dateien.dokumentKorrektur",
   "titel": "Dokument neu fassen oder archivieren",
   "paie": false,
   "von": [
    "D4.dateien.dokumentAusgeben"
   ]
  },
  {
   "id": "D4.dateien.dokumentSakra",
   "titel": "Leistungsnachweis auf der Baustelle unterschreiben und zurückgeben",
   "paie": false,
   "von": [
    "D4.dateien.dokumentAusgeben",
    "D4.dateien.lnDigitalManager"
   ]
  },
  {
   "id": "D4.dateien.lnDigitalManager",
   "titel": "Digitalen Leistungsnachweis korrigieren und freigeben",
   "paie": false,
   "von": [
    "D4.dateien.dokumentSakra"
   ]
  }
 ],
 "kette:D4.dateien.lnPostfachAblage": [
  {
   "id": "D4.dateien.lnPostfachAblage",
   "titel": "LN und Rechnung im Baustellen-Postfach ablegen",
   "paie": false,
   "von": [
    "D4.dateien.lnRueckbau"
   ]
  },
  {
   "id": "D4.dateien.lnRueckbau",
   "titel": "LN und Rechnungs-Zuordnung im Postfach zurücknehmen",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.datencenter.registerNachfuehrung": [
  {
   "id": "D4.datencenter.registerNachfuehrung",
   "titel": "Dokumentregister folgt den Kraftstoff-Belegen",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.datencenter.vorschlaegeSuchen",
   "titel": "Zuordnungsvorschläge von Hand suchen",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.datencenter.vorschlagKlaeren",
   "titel": "Zuordnungsvorschlag klären (bestätigen oder verwerfen)",
   "paie": false,
   "von": [
    "D4.datencenter.registerNachfuehrung",
    "D4.datencenter.vorschlaegeSuchen",
    "D4.datencenter.zeigerWiederOeffnen"
   ]
  },
  {
   "id": "D4.datencenter.zeigerWiederOeffnen",
   "titel": "Zuordnung wieder öffnen (Rückweg)",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.notifications.glockeDispoBearbeiten": [
  {
   "id": "D4.notifications.glockeDispoBearbeiten",
   "titel": "Glocke der Disposition bearbeiten und aufräumen",
   "paie": false,
   "von": [
    "D4.notifications.meldungAnDispo"
   ]
  },
  {
   "id": "D4.notifications.meldungAnDispo",
   "titel": "Meldung eines Mitarbeiters an die Disposition",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.papierkorb.endgueltig": [
  {
   "id": "D4.papierkorb.endgueltig",
   "titel": "Papierkorb-Eintrag endgültig löschen und Frist-Purge",
   "paie": false,
   "von": [
    "D4.papierkorb.zurueckholen"
   ]
  },
  {
   "id": "D4.papierkorb.zurueckholen",
   "titel": "Gelöschtes aus dem Papierkorb zurückholen",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.phasec.akteUndCheckliste": [
  {
   "id": "D4.phasec.akteUndCheckliste",
   "titel": "Akte anlegen und Baustellen-Checkliste führen",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.phasec.akteWaehlen",
   "titel": "Mehrdeutige Akte entscheiden",
   "paie": false,
   "von": [
    "D4.phasec.akteUndCheckliste"
   ]
  },
  {
   "id": "D4.phasec.checklistePruefen",
   "titel": "Checkliste abzeichnen",
   "paie": false,
   "von": [
    "D4.phasec.akteUndCheckliste",
    "D4.phasec.akteWaehlen"
   ]
  },
  {
   "id": "D4.phasec.dokumentArchiv",
   "titel": "Leistungsnachweis archivieren",
   "paie": false,
   "von": [
    "D4.phasec.lnBuero"
   ]
  },
  {
   "id": "D4.phasec.dokumentVersand",
   "titel": "Dokument senden, teilen und unterschreiben",
   "paie": false,
   "von": [
    "D4.phasec.kontrolle",
    "D4.phasec.lnBuero"
   ]
  },
  {
   "id": "D4.phasec.kontrolle",
   "titel": "Baustellenkontrolle freigeben, vorbereiten und erfassen",
   "paie": false,
   "von": [
    "D4.phasec.checklistePruefen"
   ]
  },
  {
   "id": "D4.phasec.lnBuero",
   "titel": "Leistungsnachweis im Büro freigeben, korrigieren und ablegen",
   "paie": false,
   "von": [
    "D4.phasec.dokumentVersand"
   ]
  }
 ],
 "kette:D4.smart.dossierAbgleich": [
  {
   "id": "D4.smart.dossierAbgleich",
   "titel": "Dossiers mit der Warteschlange abgleichen",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.smart.dossierFall",
   "titel": "Dossier zu einer Entscheidung führen (Einsatzleitung)",
   "paie": false,
   "von": [
    "D4.smart.dossierAbgleich"
   ]
  }
 ],
 "kette:D4.smart.relaisAntwort": [
  {
   "id": "D4.smart.relaisAntwort",
   "titel": "Weitergegebene Frage beantworten",
   "paie": false,
   "von": [
    "D4.smart.relaisFrage"
   ]
  },
  {
   "id": "D4.smart.relaisFrage",
   "titel": "Frage an ein anderes Profil weitergeben (Staffelstab)",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.stammdaten.kontenPflegen": [
  {
   "id": "D4.stammdaten.kontenPflegen",
   "titel": "Konten der Mitarbeiter verwalten (Umhängen, Aktivieren, Reset, Löschen)",
   "paie": false,
   "von": [
    "D4.stammdaten.kontenPruefen"
   ]
  },
  {
   "id": "D4.stammdaten.kontenPruefen",
   "titel": "Konten prüfen: verwaiste Konten verknüpfen, Zweitkonten deaktivieren",
   "paie": false,
   "von": [
    "D4.stammdaten.neueinstellung"
   ]
  },
  {
   "id": "D4.stammdaten.neueinstellung",
   "titel": "Neueinstellung: Fiche anlegen, vervollständigen, einladen, Funktion einordnen",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.statistik.befund": [
  {
   "id": "D4.statistik.befund",
   "titel": "Befund anlegen, Aufgabe verknüpfen und mit Vorher/Nachher abschließen",
   "paie": false,
   "von": [
    "D4.statistik.wirtschaftsAlarme"
   ]
  },
  {
   "id": "D4.statistik.eigeneKosten",
   "titel": "Eigene Kosten erfassen, korrigieren, löschen und wiederherstellen",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.statistik.entscheidungUmsetzen",
   "titel": "Entscheidung prüfen, umsetzen und Wirkung messen",
   "paie": false,
   "von": [
    "D4.statistik.entscheidungVorschlag"
   ]
  },
  {
   "id": "D4.statistik.entscheidungVorschlag",
   "titel": "Entscheidung für eine Baustelle vorschlagen und korrigieren",
   "paie": false,
   "von": [
    "D4.statistik.wirtschaftsAlarme"
   ]
  },
  {
   "id": "D4.statistik.kostenZuordnung",
   "titel": "Kosten-Zuordnung: Kostenmodell einstellen und Vorschläge entscheiden",
   "paie": false,
   "von": [
    "D4.statistik.eigeneKosten"
   ]
  },
  {
   "id": "D4.statistik.leistungszeitraum",
   "titel": "Leistungszeitraum einer Rechnung übernehmen oder zurücksetzen",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.statistik.wirtschaftsAlarme",
   "titel": "Wirtschafts-Regeln einstellen und Wirtschafts-Alarme melden",
   "paie": false,
   "von": [
    "D4.statistik.kostenZuordnung",
    "D4.statistik.leistungszeitraum"
   ]
  }
 ],
 "kette:D4.todo.aufgabePruefen": [
  {
   "id": "D4.todo.aufgabePruefen",
   "titel": "Erledigte Aufgabe prüfen oder zurückgeben",
   "paie": false,
   "von": [
    "D4.todo.zugewieseneAufgabeBearbeiten"
   ]
  },
  {
   "id": "D4.todo.aufgabeWiederoeffnen",
   "titel": "Abgeschlossene Aufgabe wieder öffnen",
   "paie": false,
   "von": [
    "D4.todo.aufgabePruefen"
   ]
  },
  {
   "id": "D4.todo.aufgabeZuweisen",
   "titel": "Aufgabe einer Abteilung zuweisen",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.todo.fristErinnerung",
   "titel": "Fristerinnerung an den Träger",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.todo.zugewieseneAufgabeBearbeiten",
   "titel": "Zugewiesene Aufgabe bearbeiten und zurückmelden",
   "paie": false,
   "von": [
    "D4.todo.aufgabePruefen",
    "D4.todo.aufgabeWiederoeffnen",
    "D4.todo.aufgabeZuweisen",
    "D4.todo.fristErinnerung"
   ]
  }
 ],
 "kette:D4.verwaltung.dokumentAblauf": [
  {
   "id": "D4.verwaltung.dokumentAblauf",
   "titel": "Ablauf eines Nachweises: Melden, Anfordern, Erneuern, Kontrollieren",
   "paie": false,
   "von": [
    "D4.verwaltung.dokumentRegister",
    "D4.verwaltung.medizinisch",
    "D4.verwaltung.personalakteDokument"
   ]
  },
  {
   "id": "D4.verwaltung.dokumentRegister",
   "titel": "Dokumenttypen-Register und Plansperre pflegen",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.verwaltung.medizinisch",
   "titel": "Medizinische Unterlagen verwalten (Art. 9 DSGVO)",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.verwaltung.personalakteDokument",
   "titel": "Dokumente der Personalakte erfassen, entfernen, wiederherstellen",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.verwaltung.dokumentTypen": [
  {
   "id": "D4.verwaltung.dokumentTypen",
   "titel": "Dokumenttypen und Sperrregel pflegen",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.verwaltung.nachweisAblauf",
   "titel": "Nachweis läuft ab: melden, anfordern, erneuern, prüfen",
   "paie": false,
   "von": [
    "D4.verwaltung.dokumentTypen",
    "D4.verwaltung.neueinstellung"
   ]
  },
  {
   "id": "D4.verwaltung.neueinstellung",
   "titel": "Neueinstellung: Fiche, Funktionen, Nachweise",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.verwaltung.psaAusgabe": [
  {
   "id": "D4.verwaltung.psaAusgabe",
   "titel": "PSA-Ausgabe an Mitarbeiter mit Unterschrift",
   "paie": false,
   "von": [
    "D4.verwaltung.psaBestand"
   ]
  },
  {
   "id": "D4.verwaltung.psaAusgabeUnterschrift",
   "titel": "PSA-Erhalt unterschreiben",
   "paie": false,
   "von": [
    "D4.verwaltung.psaAusgabe"
   ]
  },
  {
   "id": "D4.verwaltung.psaBestand",
   "titel": "PSA-Bestand und Bestellungen",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.verwaltung.sicherheitsrisiko": [
  {
   "id": "D4.verwaltung.sicherheitsrisiko",
   "titel": "Sicherheitsrisiko direkt an die Geschäftsführung melden",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.zwillingRegler.stoerungMelden",
   "titel": "Störung melden (Sperrpause entfällt, Panne, Sicherheitsrisiko) aus der Zwilling-Bande",
   "paie": false,
   "von": [
    "D4.verwaltung.sicherheitsrisiko"
   ]
  }
 ],
 "kette:D4.verwaltung.uebertragVerfall": [
  {
   "id": "D4.verwaltung.uebertragVerfall",
   "titel": "Verfall des Urlaubsübertrags am 01.04",
   "paie": false,
   "von": [
    "D4.verwaltung.urlaubKonto"
   ]
  },
  {
   "id": "D4.verwaltung.urlaubKonto",
   "titel": "Urlaubskonto führen: Jahreswechsel, Korrektur, Vorlage",
   "paie": false,
   "von": []
  }
 ],
 "kette:D4.zeitbefund.abwesenheitZeitraum": [
  {
   "id": "D4.zeitbefund.abwesenheitZeitraum",
   "titel": "Abwesenheit über einen Zeitraum eintragen",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.zeitbefund.blick",
   "titel": "Abweichende Abrechnung als gesehen markieren",
   "paie": false,
   "von": [
    "D4.zeitbefund.korrektur",
    "D4.zeitbefund.lohnAbrechnung",
    "D4.zeitbefund.nachtrag"
   ]
  },
  {
   "id": "D4.zeitbefund.durchfuehrungBefund",
   "titel": "Durchführung befunden (Zeile oder Kasten)",
   "paie": false,
   "von": [
    "D4.zeitbefund.praesenzQualifizieren"
   ]
  },
  {
   "id": "D4.zeitbefund.istErfassung",
   "titel": "Ist-Zeiten erfassen (Zeile oder Kasten nach Plan)",
   "paie": false,
   "von": [
    "D4.zeitbefund.sakraMeldung"
   ]
  },
  {
   "id": "D4.zeitbefund.istFreigabe",
   "titel": "Ist-Zeit freigeben und fehlende Schritte nachholen",
   "paie": true,
   "von": [
    "D4.zeitbefund.durchfuehrungBefund",
    "D4.zeitbefund.istErfassung",
    "D4.zeitbefund.sakraMeldung",
    "DL.zeitbefund.sakraMeldungFremd"
   ]
  },
  {
   "id": "D4.zeitbefund.korrektur",
   "titel": "Korrektur mit Kategorie und Text",
   "paie": false,
   "von": []
  },
  {
   "id": "D4.zeitbefund.lohnAbrechnung",
   "titel": "Stunden abrechnen (Lohn-Manager)",
   "paie": true,
   "von": [
    "D4.zeitbefund.istFreigabe"
   ]
  },
  {
   "id": "D4.zeitbefund.nachtrag",
   "titel": "Nachtrag nach Monatsabschluss",
   "paie": false,
   "von": [
    "D4.zeitbefund.lohnAbrechnung"
   ]
  },
  {
   "id": "D4.zeitbefund.praesenzQualifizieren",
   "titel": "Einsatzleitung qualifiziert die Präsenz",
   "paie": false,
   "von": [
    "D4.zeitbefund.abwesenheitZeitraum",
    "D4.zeitbefund.sakraMeldung"
   ]
  },
  {
   "id": "D4.zeitbefund.sakraMeldung",
   "titel": "Sakra meldet Präsenz und Ist-Zeit seines Teams",
   "paie": false,
   "von": []
  },
  {
   "id": "DL.zeitbefund.sakraMeldungFremd",
   "titel": "Sakra meldet Praesenz/Ist am Zeitbefund eines Kollegen",
   "paie": true,
   "von": [
    "D4.zeitbefund.istErfassung"
   ]
  }
 ],
 "kette:D5.abwesenheit.auFehlt": [
  {
   "id": "D5.abwesenheit.auFehlt",
   "titel": "Krankmeldung ohne AU — Server-Erinnerungen 3/7/14 Tage",
   "paie": false,
   "von": [
    "DL.abwesenheit.auNachreichen"
   ]
  },
  {
   "id": "DL.abwesenheit.auNachreichen",
   "titel": "AU-Bescheinigung im Büro nachreichen",
   "paie": true,
   "von": []
  }
 ],
 "kette:D5.dispo.wiedervorlageZurMinute": [
  {
   "id": "D5.dispo.wiedervorlageZurMinute",
   "titel": "Geplante Dispo-Erinnerung (sichtbar_ab) und Push-Zustellung",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.notify.glockeZustellen",
   "titel": "Glocke an Empfänger routen, speichern und als Push zustellen",
   "paie": false,
   "von": [
    "D5.dispo.wiedervorlageZurMinute"
   ]
  }
 ],
 "kette:D5.geld.lexofficeAbgleich": [
  {
   "id": "D5.geld.lexofficeAbgleich",
   "titel": "Taeglicher Lexoffice-Abgleich ohne Klick",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.kraftstoff.tankbelegLexoffice",
   "titel": "Geprüfter Tankbeleg wird als Beleg (Voucher) an Lexware Office übertragen",
   "paie": false,
   "von": [
    "D5.geld.lexofficeAbgleich"
   ]
  }
 ],
 "kette:D5.ketten.ersatzAbgelehnt": [
  {
   "id": "D5.ketten.ersatzAbgelehnt",
   "titel": "Ersatz hat abgelehnt - naechster Ersatz",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.ketten.ersatzVorbereiten",
   "titel": "Ersatz vorbereiten (Abwesenheit, sechs Schritte)",
   "paie": false,
   "von": [
    "D5.ketten.ersatzAbgelehnt"
   ]
  }
 ],
 "kette:D5.leitstand.wocheSichernUndLernen": [
  {
   "id": "D5.leitstand.wocheSichernUndLernen",
   "titel": "Wochenabschluss: Vorwoche in die Historie, Prognose der nächsten Woche, fünfte Schleife schlägt ein Gesamt-Soll vor",
   "paie": false,
   "von": [
    "D5.zwilling.ketteWocheMahnen"
   ]
  },
  {
   "id": "D5.zwilling.ketteWocheMahnen",
   "titel": "Kettenwoche nicht gesichert: Mahnung an Leitung",
   "paie": false,
   "von": []
  }
 ],
 "kette:D5.terrain.anforderungAbsender": [
  {
   "id": "D5.terrain.anforderungAbsender",
   "titel": "Anforderung 24 Std. nach Frist offen: Absender informieren",
   "paie": false,
   "von": [
    "D5.terrain.anforderungFristErinnerung"
   ]
  },
  {
   "id": "D5.terrain.anforderungFristErinnerung",
   "titel": "Team-Anforderung: Erinnerung an Mitarbeiter vor/nach Frist und Autopilot-Takt",
   "paie": false,
   "von": []
  },
  {
   "id": "D5.terrain.anforderungSchliessen",
   "titel": "Tote Anforderung nicht mehr verfolgen (Ankuendigung, Einspruch 24 Std., Rueckzug)",
   "paie": false,
   "von": [
    "D5.terrain.anforderungFristErinnerung"
   ]
  }
 ],
 "kette:DL.dateien.lohnExportAblegen": [
  {
   "id": "DL.dateien.lohnExportAblegen",
   "titel": "Lohn-Export als Stück im Lohn-Archiv ablegen (ersetzt gleichartigen)",
   "paie": true,
   "von": [
    "DL.lohn.lohnExport"
   ]
  },
  {
   "id": "DL.lohn.freigabe",
   "titel": "Lohn eines Mitarbeiters für einen Monat freigeben (fünf Sperren, Verlauf, Glocke)",
   "paie": true,
   "von": [
    "DL.lohn.klaerungFall"
   ]
  },
  {
   "id": "DL.lohn.klaerungFall",
   "titel": "Lohn-Klärungsfall: Kandidat erkennen, Fall anlegen, Einsatzleitung fragen, entscheiden, für Lohn freigeben",
   "paie": true,
   "von": []
  },
  {
   "id": "DL.lohn.lohnExport",
   "titel": "Lohn-Monat exportieren (CSV, DATEV, Gesamt, PDF, Excel, Verlauf) mit Spur und Ablage",
   "paie": true,
   "von": [
    "DL.lohn.freigabe",
    "DL.lohn.sammelFreigabe"
   ]
  },
  {
   "id": "DL.lohn.nachweisAusgeben",
   "titel": "Nachweis (Stundenzettel) als PDF ausgeben — einzeln oder alle freigegebenen",
   "paie": true,
   "von": [
    "DL.lohn.freigabe"
   ]
  },
  {
   "id": "DL.lohn.sammelFreigabe",
   "titel": "Alle prüfbaren Löhne gesammelt freigeben bzw. gesammelt zurücknehmen",
   "paie": true,
   "von": []
  }
 ],
 "kette:DL.lohn.ausgleichFolgemonat": [
  {
   "id": "DL.lohn.ausgleichFolgemonat",
   "titel": "Wieder geöffneter (oder alt ausgezahlter) Monat: Ausgleich im Folgemonat (Lohnarten 1012/1013)",
   "paie": true,
   "von": [
    "DL.lohn.monatAbschluss",
    "DL.lohn.monatsabschlussOeffnen"
   ]
  },
  {
   "id": "DL.lohn.monatAbschluss",
   "titel": "Lohn-Monat prüfen und abschließen (Prüfassistent, Abschlussprüfung, MonatsAbschluss)",
   "paie": true,
   "von": [
    "DL.lohn.monatsabschlussOeffnen"
   ]
  },
  {
   "id": "DL.lohn.monatsabschlussOeffnen",
   "titel": "Geschlossenen Lohnmonat wieder oeffnen",
   "paie": true,
   "von": [
    "DL.lohn.monatAbschluss"
   ]
  },
  {
   "id": "DL.statistik.lohnkostenAblegen",
   "titel": "Lohnkosten je Baustelle beim Öffnen der Rentabilität ablegen (Transport für Leser ohne Sätze)",
   "paie": true,
   "von": [
    "DL.statistik.lohnkostenBeimAbschluss"
   ]
  },
  {
   "id": "DL.statistik.lohnkostenBeimAbschluss",
   "titel": "Lohnkosten-Foto (Monat und Jahr) bei Schließung des Lohn-Monats ablegen",
   "paie": true,
   "von": [
    "DL.lohn.monatAbschluss"
   ]
  }
 ],
 "kette:DL.lohn.bueroDatevExport": [
  {
   "id": "DL.lohn.bueroDatevExport",
   "titel": "DATEV-Export Buero erzeugen",
   "paie": true,
   "von": [
    "DL.lohn.bueroMonatSchliessen"
   ]
  },
  {
   "id": "DL.lohn.bueroMonatSchliessen",
   "titel": "Buero-Monat schliessen (Photo) und wieder oeffnen",
   "paie": true,
   "von": []
  }
 ],
 "kette:DL.lohn.bueroKonditionSetzen": [
  {
   "id": "DL.lohn.bueroKonditionSetzen",
   "titel": "Buero-Konditionen (Fixgehalt, Soll, Stundenlohn) setzen oder entfernen",
   "paie": true,
   "von": [
    "DL.lohn.bueroPersonalPflegen"
   ]
  },
  {
   "id": "DL.lohn.bueroPersonalPflegen",
   "titel": "Buero-Personal anlegen, aendern, austreten, weich loeschen, wiederherstellen",
   "paie": true,
   "von": []
  }
 ],
 "kette:DL.lohn.bueroMonatUebernehmen": [
  {
   "id": "DL.lohn.bueroMonatUebernehmen",
   "titel": "Buero-Monat per Kalender uebernehmen (nach Vertrag, Ausnahmen per Klick)",
   "paie": true,
   "von": []
  },
  {
   "id": "DL.lohn.bueroStundenErfassen",
   "titel": "Buero-Stunden Tag fuer Tag erfassen, korrigieren, in den Papierkorb legen",
   "paie": true,
   "von": [
    "DL.lohn.bueroMonatUebernehmen"
   ]
  }
 ],
 "kette:DL.lohn.konditionDatiertWirken": [
  {
   "id": "DL.lohn.konditionDatiertWirken",
   "titel": "Datierte Kondition / Lohnkonfig geändert: Lohnmotor nachziehen, geschlossene Monate schützen",
   "paie": true,
   "von": [
    "DL.lohn.konditionSetzen"
   ]
  },
  {
   "id": "DL.lohn.konditionSetzen",
   "titel": "Datierte Kondition (Grundlohn, fester Satz, Zusatz) mit gültig ab setzen",
   "paie": true,
   "von": []
  }
 ],
 "kette:fahrgemeinschaft.ablauf.aktualitaet": [
  {
   "id": "fahrgemeinschaft.ablauf.aktualitaet",
   "titel": "Aktualität beim Öffnen prüfen",
   "paie": false,
   "von": []
  },
  {
   "id": "fahrgemeinschaft.ablauf.austritt",
   "titel": "Austritt: Fahrten und Fahrgemeinschaften bereinigen",
   "paie": false,
   "von": [
    "fuhrpark.ablauf.austritt"
   ]
  },
  {
   "id": "fahrgemeinschaft.ablauf.autopilot",
   "titel": "Autopilot: Analyse für morgen",
   "paie": false,
   "von": []
  },
  {
   "id": "fahrgemeinschaft.ablauf.fahrerAusfall",
   "titel": "Fahrer ausgefallen (Durchführung) und zurück",
   "paie": false,
   "von": []
  },
  {
   "id": "fahrgemeinschaft.ablauf.fahrten",
   "titel": "Fahrten von Hand (Fahrten-Reiter)",
   "paie": false,
   "von": [
    "fahrgemeinschaft.ablauf.fahrerAusfall"
   ]
  },
  {
   "id": "fahrgemeinschaft.ablauf.maAntwort",
   "titel": "Mitarbeiter antwortet: Ich komme / Nicht mitfahren / Problem",
   "paie": false,
   "von": [
    "fahrgemeinschaft.ablauf.vorschlag"
   ]
  },
  {
   "id": "fahrgemeinschaft.ablauf.pflege",
   "titel": "Bestätigte Fahrgemeinschaft pflegen",
   "paie": false,
   "von": [
    "fahrgemeinschaft.ablauf.austritt",
    "fahrgemeinschaft.ablauf.fahrerAusfall",
    "fahrgemeinschaft.ablauf.maAntwort",
    "fahrgemeinschaft.ablauf.storno",
    "fahrgemeinschaft.ablauf.vorschlag"
   ]
  },
  {
   "id": "fahrgemeinschaft.ablauf.probleme",
   "titel": "Problem gemeldet → geklärt → wieder offen",
   "paie": false,
   "von": [
    "fahrgemeinschaft.ablauf.aktualitaet",
    "fahrgemeinschaft.ablauf.maAntwort",
    "fahrgemeinschaft.ablauf.pflege",
    "fahrgemeinschaft.ablauf.storno"
   ]
  },
  {
   "id": "fahrgemeinschaft.ablauf.storno",
   "titel": "Schicht storniert → Fahrgemeinschaft auflösen oder prüfen",
   "paie": false,
   "von": []
  },
  {
   "id": "fahrgemeinschaft.ablauf.vorschlag",
   "titel": "Vorschlag erstellen und entscheiden",
   "paie": false,
   "von": [
    "fahrgemeinschaft.ablauf.autopilot"
   ]
  },
  {
   "id": "fuhrpark.ablauf.austritt",
   "titel": "Austritt eines Mitarbeiters (Fahrzeuge freigeben)",
   "paie": false,
   "von": []
  }
 ],
 "kette:fuhrpark.ablauf.anfrage": [
  {
   "id": "fuhrpark.ablauf.anfrage",
   "titel": "Fahrzeug-Anfrage beantworten",
   "paie": false,
   "von": [
    "fuhrpark.ablauf.maFahrzeug"
   ]
  },
  {
   "id": "fuhrpark.ablauf.flotte",
   "titel": "Fahrzeug anlegen und zuordnen",
   "paie": false,
   "von": [
    "fuhrpark.ablauf.waechter"
   ]
  },
  {
   "id": "fuhrpark.ablauf.maFahrzeug",
   "titel": "Mein Fahrzeug: anfragen, übernehmen, melden, zurückgeben",
   "paie": false,
   "von": [
    "fuhrpark.ablauf.anfrage",
    "fuhrpark.ablauf.flotte"
   ]
  },
  {
   "id": "fuhrpark.ablauf.reparaturAbschluss",
   "titel": "Reparatur erledigt",
   "paie": false,
   "von": [
    "fuhrpark.ablauf.reparaturFreigabe"
   ]
  },
  {
   "id": "fuhrpark.ablauf.reparaturFreigabe",
   "titel": "Reparatur freigeben",
   "paie": false,
   "von": [
    "fuhrpark.ablauf.schaden"
   ]
  },
  {
   "id": "fuhrpark.ablauf.schaden",
   "titel": "Panne / Schaden bearbeiten, Lohnabzug vorschlagen",
   "paie": false,
   "von": [
    "fuhrpark.ablauf.maFahrzeug"
   ]
  },
  {
   "id": "fuhrpark.ablauf.waechter",
   "titel": "Wächter-Glocken (TÜV, Führerschein, Fahrzeugbedarf)",
   "paie": false,
   "von": []
  }
 ],
 "kette:material.ablauf.ausgabe": [
  {
   "id": "material.ablauf.ausgabe",
   "titel": "Material ausgeben (Lager)",
   "paie": false,
   "von": [
    "material.ablauf.katalog"
   ]
  },
  {
   "id": "material.ablauf.austritt",
   "titel": "Austritt: offene Ausgaben markieren",
   "paie": false,
   "von": []
  },
  {
   "id": "material.ablauf.baustellen_qr",
   "titel": "Ausgabe-QR je Baustelle",
   "paie": false,
   "von": [
    "material.ablauf.katalog"
   ]
  },
  {
   "id": "material.ablauf.fehlschlag_automatisch",
   "titel": "Unbeantwortete Übergabe nach 14 Tagen",
   "paie": false,
   "von": []
  },
  {
   "id": "material.ablauf.katalog",
   "titel": "Artikel anlegen, kennzeichnen und zuordnen",
   "paie": false,
   "von": [
    "material.ablauf.system"
   ]
  },
  {
   "id": "material.ablauf.ma_rueckgabe",
   "titel": "Material zurückgeben und Verlust melden (MA)",
   "paie": false,
   "von": [
    "material.ablauf.ma_selbstbedienung",
    "material.ablauf.ma_uebernahme",
    "material.ablauf.system"
   ]
  },
  {
   "id": "material.ablauf.ma_selbstbedienung",
   "titel": "QR scannen und mitnehmen (MA)",
   "paie": false,
   "von": [
    "material.ablauf.baustellen_qr"
   ]
  },
  {
   "id": "material.ablauf.ma_uebernahme",
   "titel": "Übergabe beantworten (MA)",
   "paie": false,
   "von": [
    "material.ablauf.ausgabe"
   ]
  },
  {
   "id": "material.ablauf.rueckgabe_nachsenden",
   "titel": "Wartende Rückgaben nachsenden",
   "paie": false,
   "von": [
    "material.ablauf.ma_rueckgabe"
   ]
  },
  {
   "id": "material.ablauf.rueckgabe_pruefung",
   "titel": "Rückgabe prüfen (Lager)",
   "paie": false,
   "von": [
    "material.ablauf.austritt",
    "material.ablauf.ma_rueckgabe",
    "material.ablauf.rueckgabe_nachsenden"
   ]
  },
  {
   "id": "material.ablauf.system",
   "titel": "Automatismen (Start, Wächter, QR-Ergänzung)",
   "paie": false,
   "von": []
  },
  {
   "id": "material.ablauf.uebergabe_nachsorge",
   "titel": "Übergabe nachbearbeiten (Lager)",
   "paie": false,
   "von": [
    "material.ablauf.fehlschlag_automatisch",
    "material.ablauf.ma_uebernahme"
   ]
  },
  {
   "id": "material.ablauf.uebergabe_nachsorge.chefin",
   "titel": "Übergabe nachbearbeiten (Lager) (chefin)",
   "paie": false,
   "von": [
    "material.ablauf.uebergabe_nachsorge"
   ]
  },
  {
   "id": "material.ablauf.verlust",
   "titel": "Verlust und Schaden buchen (Lager)",
   "paie": false,
   "von": [
    "material.ablauf.austritt",
    "material.ablauf.ma_rueckgabe",
    "material.ablauf.uebergabe_nachsorge"
   ]
  }
 ],
 "kette:projekte.ablauf.projektDoku": [
  {
   "id": "projekte.ablauf.projektDoku",
   "titel": "Projekt-Dokumentation erzeugen",
   "paie": false,
   "von": []
  },
  {
   "id": "projekte.ablauf.projektDokuUnterschrift",
   "titel": "Projekt-Dokumentation unterschreiben (Baustellenkoordination)",
   "paie": false,
   "von": [
    "projekte.ablauf.projektDoku"
   ]
  }
 ],
 "kette:unterkunft.ablauf.austritt": [
  {
   "id": "unterkunft.ablauf.austritt",
   "titel": "Austritt eines Mitarbeiters (Kaskade)",
   "paie": false,
   "von": []
  },
  {
   "id": "unterkunft.ablauf.belegung",
   "titel": "Einquartieren → Periode → Noch aktuell → Auszug",
   "paie": false,
   "von": [
    "unterkunft.ablauf.austritt",
    "unterkunft.ablauf.entscheidung",
    "unterkunft.ablauf.haus",
    "unterkunft.ablauf.waechter"
   ]
  },
  {
   "id": "unterkunft.ablauf.entscheidung",
   "titel": "Kandidat → Entscheidung → Schritte → Zuordnung → Rückblick",
   "paie": false,
   "von": [
    "unterkunft.ablauf.waechter",
    "unterkunft.ablauf.wochenplanBedarf"
   ]
  },
  {
   "id": "unterkunft.ablauf.haus",
   "titel": "Unterkunft anlegen, ändern, löschen",
   "paie": false,
   "von": []
  },
  {
   "id": "unterkunft.ablauf.kautionSchluessel",
   "titel": "Kaution, Schlüssel, Protokoll",
   "paie": false,
   "von": [
    "unterkunft.ablauf.belegung",
    "unterkunft.ablauf.vertragZahlung"
   ]
  },
  {
   "id": "unterkunft.ablauf.problemBuero",
   "titel": "Problem übernehmen → erledigt",
   "paie": false,
   "von": [
    "unterkunft.ablauf.problemMa"
   ]
  },
  {
   "id": "unterkunft.ablauf.problemMa",
   "titel": "Problem melden (Mitarbeiter)",
   "paie": false,
   "von": [
    "unterkunft.ablauf.belegung"
   ]
  },
  {
   "id": "unterkunft.ablauf.vertragZahlung",
   "titel": "Vertrag → Zahlungsplan → Zahlung → Klärung → Ende",
   "paie": false,
   "von": [
    "unterkunft.ablauf.haus",
    "unterkunft.ablauf.waechter"
   ]
  },
  {
   "id": "unterkunft.ablauf.waechter",
   "titel": "Wächter und Sentinelle der Unterkunft",
   "paie": false,
   "von": [
    "unterkunft.ablauf.entscheidung",
    "unterkunft.ablauf.vertragZahlung",
    "unterkunft.ablauf.zuordnung"
   ]
  },
  {
   "id": "unterkunft.ablauf.wochenplanBedarf",
   "titel": "Unterkunft nötig / suchen lassen (Wochenplan)",
   "paie": false,
   "von": []
  },
  {
   "id": "unterkunft.ablauf.zuordnung",
   "titel": "Zuordnung Baustelle ↔ Unterkunft",
   "paie": false,
   "von": [
    "unterkunft.ablauf.haus"
   ]
  }
 ]
});
export const ABLAUF_KETTE = Object.freeze({
 "D1.abwesenheit.auMahnung": "kette:D1.abwesenheit.auMahnung",
 "D1.abwesenheit.auNachreichen": "kette:D1.abwesenheit.auMahnung",
 "D1.abwesenheit.entscheiden": "kette:D1.abwesenheit.entscheiden",
 "D1.abwesenheit.gespraechBestaetigen": "kette:D1.abwesenheit.entscheiden",
 "D1.abwesenheit.gespraechTermin": "kette:D1.abwesenheit.entscheiden",
 "D1.abwesenheit.krankAusDurchfuehrung": "kette:D1.abwesenheit.entscheiden",
 "D1.abwesenheit.maAntragZurueckziehen": "kette:D1.abwesenheit.entscheiden",
 "D1.abwesenheit.maUrlaubAenderung": "kette:D1.abwesenheit.entscheiden",
 "D1.abwesenheit.urlaubAenderungEntscheiden": "kette:D1.abwesenheit.entscheiden",
 "D1.app.maAntragSonstige": "kette:D1.abwesenheit.entscheiden",
 "D1.app.maKrank": "kette:D1.abwesenheit.entscheiden",
 "D1.app.maUrlaub": "kette:D1.abwesenheit.entscheiden",
 "D1.ma-einreichen.antragEinreichen": "kette:D1.abwesenheit.entscheiden",
 "D4.arbeitsunfall.melden": "kette:D1.abwesenheit.entscheiden",
 "D4.arbeitsunfall.verbandbuch": "kette:D1.abwesenheit.entscheiden",
 "D4.chat.maEingang": "kette:D1.abwesenheit.entscheiden",
 "D4.verwaltung.einsatzFreigabe": "kette:D1.abwesenheit.entscheiden",
 "D4.verwaltung.urlaubAntragWirkung": "kette:D1.abwesenheit.entscheiden",
 "D1.app.abwesenheitAbgleich": "kette:D1.app.abwesenheitAbgleich",
 "D1.app.personEntfernen": "kette:D1.app.abwesenheitAbgleich",
 "D1.app.abwesenheitTelefon": "kette:D1.app.abwesenheitTelefon",
 "D1.app.antragEntscheidung": "kette:D1.app.abwesenheitTelefon",
 "D1.app.krankmeldung": "kette:D1.app.abwesenheitTelefon",
 "D1.app.arbzgAusnahme": "kette:D1.app.arbzgAusnahme",
 "D1.app.ersterStart": "kette:D1.app.arbzgAusnahme",
 "D1.app.excelImport": "kette:D1.app.arbzgAusnahme",
 "D1.app.kontingentFreigabe": "kette:D1.app.arbzgAusnahme",
 "D1.app.maVerfuegbarkeit": "kette:D1.app.arbzgAusnahme",
 "D1.app.materialPlanen": "kette:D1.app.arbzgAusnahme",
 "D1.app.mitAutoPlanen": "kette:D1.app.arbzgAusnahme",
 "D1.app.wocheAnlegen": "kette:D1.app.arbzgAusnahme",
 "D1.app.wochenplanAufbauen": "kette:D1.app.arbzgAusnahme",
 "D1.maDesign2.kannNicht": "kette:D1.app.arbzgAusnahme",
 "D1.maDesign2.planAntworten": "kette:D1.app.arbzgAusnahme",
 "D1.app.assistentPlan": "kette:D1.app.assistentPlan",
 "D1.app.wocheKopieren": "kette:D1.app.assistentPlan",
 "D1.befehle.schichtAendern": "kette:D1.app.assistentPlan",
 "D1.bestaetigung.ablehnungKorrigieren": "kette:D1.app.assistentPlan",
 "D1.bestaetigung.abwesenheitKonflikt": "kette:D1.app.assistentPlan",
 "D1.bestaetigung.einsatzleitungNimmtAuf": "kette:D1.app.assistentPlan",
 "D1.bestaetigung.erinnern": "kette:D1.app.assistentPlan",
 "D1.bestaetigung.maAntwortet": "kette:D1.app.assistentPlan",
 "D1.bestaetigung.wocheBestaetigen": "kette:D1.app.assistentPlan",
 "D1.bestaetigung.wocheZuruecknehmen": "kette:D1.app.assistentPlan",
 "D1.durchfuehrung.feststellen": "kette:D1.app.assistentPlan",
 "D1.durchfuehrung.praesenzKontrolle": "kette:D1.app.assistentPlan",
 "D1.durchfuehrung.sakraMeldung": "kette:D1.app.assistentPlan",
 "D1.einsatzsteuerung.planPerWhatsapp": "kette:D1.app.assistentPlan",
 "D1.einsatzsteuerung.schichtDetailPflegen": "kette:D1.app.assistentPlan",
 "D1.einsatzsteuerung.wochePlanenUndSenden": "kette:D1.app.assistentPlan",
 "D1.app.baustelleLoeschen": "kette:D1.app.baustelleLoeschen",
 "D1.app.schichtLoeschen": "kette:D1.app.baustelleLoeschen",
 "D1.app.baustellenAdressen": "kette:D1.app.baustellenAdressen",
 "D1.app.kraftstoffAuswertung": "kette:D1.app.baustellenAdressen",
 "D1.app.bestaetigungRuecknahme": "kette:D1.app.bestaetigungRuecknahme",
 "D1.app.planVersand": "kette:D1.app.bestaetigungRuecknahme",
 "D1.ma.wocheBestaetigen": "kette:D1.app.bestaetigungRuecknahme",
 "D1.app.erloesZuordnen": "kette:D1.app.erloesZuordnen",
 "D1.app.rechnungRegister": "kette:D1.app.erloesZuordnen",
 "D1.app.ersatzKette": "kette:D1.app.ersatzKette",
 "D1.app.maSchichtAntwort": "kette:D1.app.ersatzKette",
 "D1.app.kastenDuplizieren": "kette:D1.app.kastenDuplizieren",
 "D4.chat.faedenVerschieben": "kette:D1.app.kastenDuplizieren",
 "D1.app.lnEskalation": "kette:D1.app.lnEskalation",
 "D1.app.lnKlassisch": "kette:D1.app.lnEskalation",
 "D1.app.rechnungManuell": "kette:D1.app.lnEskalation",
 "D1.ma.leistungsnachweis": "kette:D1.app.lnEskalation",
 "D1.app.maDispoChat": "kette:D1.app.maDispoChat",
 "D1.dispoteam.mitarbeiterFaden": "kette:D1.app.maDispoChat",
 "D1.maTeamB1.dispoFaden": "kette:D1.app.maDispoChat",
 "D1.app.maErsteinrichtung": "kette:D1.app.maErsteinrichtung",
 "D1.app.maProfilPflegen": "kette:D1.app.maErsteinrichtung",
 "D1.app.maNachweise": "kette:D1.app.maNachweise",
 "D1.app.nachweisVerwaltung": "kette:D1.app.maNachweise",
 "D1.app.maZeitMeldung": "kette:D1.app.maZeitMeldung",
 "D1.maDesign2.zeitMeldung": "kette:D1.app.maZeitMeldung",
 "D4.zeitMeldung.folge": "kette:D1.app.maZeitMeldung",
 "D4.zeitMeldung.nachmelden": "kette:D1.app.maZeitMeldung",
 "D4.zeitMeldung.reklamieren": "kette:D1.app.maZeitMeldung",
 "D1.app.meinZugang": "kette:D1.app.meinZugang",
 "D1.app.zugangVergeben": "kette:D1.app.meinZugang",
 "D1.app.schichtStornieren": "kette:D1.app.schichtStornieren",
 "D4.antraege.entfallenKaskade": "kette:D1.app.schichtStornieren",
 "D1.befehle.fahrgemeinschaft": "kette:D1.befehle.fahrgemeinschaft",
 "D1.befehle.tankAnfrage": "kette:D1.befehle.fahrgemeinschaft",
 "D1.befehle.nachtragEinreichen": "kette:D1.befehle.nachtragEinreichen",
 "D1.befehle.nachtragEntscheiden": "kette:D1.befehle.nachtragEinreichen",
 "D1.dispoteam.alleMitarbeiter": "kette:D1.dispoteam.alleMitarbeiter",
 "D4.chat.alleKanal": "kette:D1.dispoteam.alleMitarbeiter",
 "D4.chat.alleModeration": "kette:D1.dispoteam.alleMitarbeiter",
 "D1.dispoteam.aufgabeErledigen": "kette:D1.dispoteam.aufgabeErledigen",
 "D1.dispoteam.aufgabeGeben": "kette:D1.dispoteam.aufgabeErledigen",
 "D1.dispoteam.checkinKorrektur": "kette:D1.dispoteam.checkinKorrektur",
 "D1.dispoteam.checkinPruefung": "kette:D1.dispoteam.checkinKorrektur",
 "D1.dispoteam.direktnachricht": "kette:D1.dispoteam.direktnachricht",
 "D1.dispoteam.direktnachrichtEmpfangen": "kette:D1.dispoteam.direktnachricht",
 "D1.dispoteam.erinnerung": "kette:D1.dispoteam.direktnachricht",
 "D1.dispoteam.namenVerwalten": "kette:D1.dispoteam.namenVerwalten",
 "D1.dispoteam.profil": "kette:D1.dispoteam.namenVerwalten",
 "D1.koordination.aufgabeEskalation": "kette:D1.koordination.aufgabeEskalation",
 "D1.koordination.aufgabeZuweisenUndPruefen": "kette:D1.koordination.aufgabeEskalation",
 "D1.koordination.befundWiederkehr": "kette:D1.koordination.aufgabeEskalation",
 "D1.koordination.berichtGfVerwalten": "kette:D1.koordination.aufgabeEskalation",
 "D1.koordination.berichtHochmelden": "kette:D1.koordination.aufgabeEskalation",
 "D1.koordination.berichtLesenUndBearbeiten": "kette:D1.koordination.aufgabeEskalation",
 "D1.koordination.entscheidungKorrigieren": "kette:D1.koordination.aufgabeEskalation",
 "D1.koordination.entscheidungsfeld": "kette:D1.koordination.aufgabeEskalation",
 "D1.koordination.organisationAkzeptieren": "kette:D1.koordination.aufgabeEskalation",
 "D1.koordination.organisationVorschlagen": "kette:D1.koordination.aufgabeEskalation",
 "D1.koordination.zielRueckmelden": "kette:D1.koordination.zielRueckmelden",
 "D1.koordination.zielSetzenUndPruefen": "kette:D1.koordination.zielRueckmelden",
 "D1.maHeute.schichtDurchfuehren": "kette:D1.maHeute.schichtDurchfuehren",
 "D4.chat.maTeamHeute": "kette:D1.maHeute.schichtDurchfuehren",
 "D2.anschlaege.aushangVeroeffentlichen": "kette:D2.anschlaege.aushangVeroeffentlichen",
 "D2.anschlaege.erinnern": "kette:D2.anschlaege.aushangVeroeffentlichen",
 "D2.anschlaege.lesebestaetigung": "kette:D2.anschlaege.aushangVeroeffentlichen",
 "D2.bautagebuch.eintrag": "kette:D2.bautagebuch.eintrag",
 "D2.bautagebuch.freigabe": "kette:D2.bautagebuch.eintrag",
 "D2.dokumentation.erstellenSenden": "kette:D2.bautagebuch.eintrag",
 "D2.ln.anfordern": "kette:D2.ln.anfordern",
 "D2.ln.einreichung": "kette:D2.ln.anfordern",
 "D2.ln.klaerung": "kette:D2.ln.anfordern",
 "D2.ln.mahnen": "kette:D2.ln.anfordern",
 "D2.ln.pruefung": "kette:D2.ln.anfordern",
 "D2.ln.rechnung": "kette:D2.ln.anfordern",
 "D2.ln.rechnungBestaetigen": "kette:D2.ln.anfordern",
 "D2.ln.selbstHochladen": "kette:D2.ln.anfordern",
 "D2.ln.unterschrift": "kette:D2.ln.anfordern",
 "D2.ln.zahlungseingang": "kette:D2.ln.anfordern",
 "D2.ln.zeitraum": "kette:D2.ln.anfordern",
 "D4.antraege.antragKorrigieren": "kette:D2.ln.anfordern",
 "D4.antraege.tauschBeantragen": "kette:D2.ln.anfordern",
 "D4.antraege.tauschEntscheiden": "kette:D2.ln.anfordern",
 "D4.antraege.tauschKollegeZusage": "kette:D2.ln.anfordern",
 "D5.autopilotPlanung.tauschImPlanEintragen": "kette:D2.ln.anfordern",
 "D5.band.bandHandeln": "kette:D2.ln.anfordern",
 "D5.bestaetigung.wochenplanBestaetigungErinnern": "kette:D2.ln.anfordern",
 "D5.dokumente.ablaufPruefen": "kette:D2.ln.anfordern",
 "D5.fuhrpark.adacFrist": "kette:D2.ln.anfordern",
 "D5.fuhrpark.fuehrerscheinFrist": "kette:D2.ln.anfordern",
 "D5.fuhrpark.panneLeitungErinnerung": "kette:D2.ln.anfordern",
 "D5.ketten.aufnahme": "kette:D2.ln.anfordern",
 "D5.ketten.erneuerungFuehrerschein": "kette:D2.ln.anfordern",
 "D5.ketten.erneuerungMaterial": "kette:D2.ln.anfordern",
 "D5.ketten.erneuerungNachweis": "kette:D2.ln.anfordern",
 "D5.ketten.erneuerungTuev": "kette:D2.ln.anfordern",
 "D5.ketten.ersatzSchichten": "kette:D2.ln.anfordern",
 "D5.kraftstoff.schaetzAlarm": "kette:D2.ln.anfordern",
 "D5.kraftstoff.schaetzWaechter": "kette:D2.ln.anfordern",
 "D5.ln.lnMailVersand": "kette:D2.ln.anfordern",
 "D5.ln.ruecklaufSignal": "kette:D2.ln.anfordern",
 "D5.material.bestandNiedrig": "kette:D2.ln.anfordern",
 "D5.material.mieteEnde": "kette:D2.ln.anfordern",
 "D5.material.rueckgabeFaellig": "kette:D2.ln.anfordern",
 "D5.mitarbeiter.fristenGlockenTakt": "kette:D2.ln.anfordern",
 "D5.netz.motorTick": "kette:D2.ln.anfordern",
 "D5.plan.zuweisungBestaetigung": "kette:D2.ln.anfordern",
 "D5.q2.abwesenheitErsatz": "kette:D2.ln.anfordern",
 "D5.tagesbericht.naturAlleBestaetigen": "kette:D2.ln.anfordern",
 "D5.unterkunft.fristenGlocken": "kette:D2.ln.anfordern",
 "D5.zustand.aufnahme": "kette:D2.ln.anfordern",
 "D5.zustand.ausfallSchichtOffen": "kette:D2.ln.anfordern",
 "D5.zustand.baustellenende": "kette:D2.ln.anfordern",
 "D5.zustand.lnAbgelehnt": "kette:D2.ln.anfordern",
 "D5.zustand.lnPlanUpload": "kette:D2.ln.anfordern",
 "D5.zustand.nachweisAblauf": "kette:D2.ln.anfordern",
 "D5.zustand.neuerAuftrag": "kette:D2.ln.anfordern",
 "D5.zustand.sinneFaktenMelden": "kette:D2.ln.anfordern",
 "D5.zwilling.fuehrerscheinD2": "kette:D2.ln.anfordern",
 "D5.zwilling.lnRuecklaufRechnung": "kette:D2.ln.anfordern",
 "D5.zwilling.netzVorschlagRechnen": "kette:D2.ln.anfordern",
 "D5.zwilling.nkRelance": "kette:D2.ln.anfordern",
 "D5.zwilling.planSignaleServer": "kette:D2.ln.anfordern",
 "D5.zwilling.psaBestellung": "kette:D2.ln.anfordern",
 "D5.zwillingRegler.ereignisStartAnzeige": "kette:D2.ln.anfordern",
 "DL.lohn.pruefAnomalien": "kette:D2.ln.anfordern",
 "D2.ln.nachtragAbrechnen": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.lnVersand": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.lnVersandEinrichten": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.lvLoseFuehren": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.lvVerbrauchAlarm": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.machbarkeitAnnehmen": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.mehrleistungBestaetigen": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.mehrleistungMelden": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.mehrleistungTerrain": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.nachtragAbrechnen": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.nachtragBeantragen": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.nachtragEntscheiden": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.nachtragEntscheidungGF": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.nachtragKreislauf": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.nachtragNachweisTerrain": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.projektAnlegenMachbarkeit": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.projektAufsetzen": "kette:D2.ln.nachtragAbrechnen",
 "projekte.ablauf.projektModusSetzen": "kette:D2.ln.nachtragAbrechnen",
 "D2.notation.durchfuehrungMalus": "kette:D2.notation.durchfuehrungMalus",
 "D2.notation.puenktlichkeitVorschlag": "kette:D2.notation.durchfuehrungMalus",
 "D2.notation.vorschlagEntscheiden": "kette:D2.notation.durchfuehrungMalus",
 "D5.notation.faktVorschlag": "kette:D2.notation.durchfuehrungMalus",
 "D2.notation.schuldfrage": "kette:D2.notation.schuldfrage",
 "D2.notation.stellungnahmeAnfordern": "kette:D2.notation.schuldfrage",
 "D2.notation.stellungnahmeBeantworten": "kette:D2.notation.schuldfrage",
 "D2.projektierung.besetzung": "kette:D2.projektierung.besetzung",
 "D2.projektierung.schichtAusPlan": "kette:D2.projektierung.besetzung",
 "D2.projektierung.erinnerungen": "kette:D2.projektierung.erinnerungen",
 "D2.projektierung.planErneuern": "kette:D2.projektierung.erinnerungen",
 "D2.projektierung.planLesen": "kette:D2.projektierung.erinnerungen",
 "D2.projektierung.pruefung": "kette:D2.projektierung.erinnerungen",
 "D2.projektierung.tafelAufgaben": "kette:D2.projektierung.erinnerungen",
 "D2.projektierung.wochenplan": "kette:D2.projektierung.erinnerungen",
 "D2.tagesbericht.ablaufEinrichten": "kette:D2.tagesbericht.ablaufEinrichten",
 "D2.tagesbericht.ablaufFuehren": "kette:D2.tagesbericht.ablaufEinrichten",
 "D2.tagesbericht.ablaufSchritt": "kette:D2.tagesbericht.ablaufEinrichten",
 "D2.tagesbericht.netzEskalationEinstellen": "kette:D2.tagesbericht.ablaufEinrichten",
 "D2.tagesbericht.netzLernen": "kette:D2.tagesbericht.ablaufEinrichten",
 "D2.tagesbericht.netzPauseFragt": "kette:D2.tagesbericht.ablaufEinrichten",
 "D2.tagesbericht.netzSchrittErledigen": "kette:D2.tagesbericht.ablaufEinrichten",
 "D2.tagesbericht.netzSteuern": "kette:D2.tagesbericht.ablaufEinrichten",
 "D2.tagesbericht.netzStufenEinstellen": "kette:D2.tagesbericht.ablaufEinrichten",
 "D2.tagesbericht.netzVorschlagEntscheiden": "kette:D2.tagesbericht.ablaufEinrichten",
 "D2.tagesbericht.signalWegEinstellen": "kette:D2.tagesbericht.ablaufEinrichten",
 "D2.tagesbericht.auftragAbteilung": "kette:D2.tagesbericht.auftragAbteilung",
 "D2.tagesbericht.auftragAnnehmen": "kette:D2.tagesbericht.auftragAbteilung",
 "D2.tagesbericht.auftragGeben": "kette:D2.tagesbericht.auftragAbteilung",
 "D2.tagesbericht.dialogAntworten": "kette:D2.tagesbericht.dialogAntworten",
 "D2.tagesbericht.dialogGF": "kette:D2.tagesbericht.dialogAntworten",
 "D2.tagesbericht.erinnerungNachziehen": "kette:D2.tagesbericht.dialogAntworten",
 "D2.tagesbericht.tagesberichtSchreiben": "kette:D2.tagesbericht.dialogAntworten",
 "D2.tagesbericht.fristErledigen": "kette:D2.tagesbericht.fristErledigen",
 "D2.tagesbericht.fristenPflegen": "kette:D2.tagesbericht.fristErledigen",
 "D2.tagesbericht.hinweisBestaetigen": "kette:D2.tagesbericht.hinweisBestaetigen",
 "D2.tagesbericht.hinweisPflegen": "kette:D2.tagesbericht.hinweisBestaetigen",
 "D2.tagesbericht.uebergabe": "kette:D2.tagesbericht.uebergabe",
 "D2.tagesbericht.vertretungAbsagen": "kette:D2.tagesbericht.uebergabe",
 "D2.tagesbericht.vertretungRegeln": "kette:D2.tagesbericht.uebergabe",
 "D2.tagesbericht.uebergabeAbwesenheit": "kette:D2.tagesbericht.uebergabeAbwesenheit",
 "D2.tagesbericht.uebergabeUebernehmen": "kette:D2.tagesbericht.uebergabeAbwesenheit",
 "D2.tagesbericht.zielStandMelden": "kette:D2.tagesbericht.zielStandMelden",
 "D2.tagesbericht.zieleFuehren": "kette:D2.tagesbericht.zielStandMelden",
 "D2.tagesbericht.zielgespraech": "kette:D2.tagesbericht.zielStandMelden",
 "D2.tagesbericht.zielgespraechPerson": "kette:D2.tagesbericht.zielStandMelden",
 "D4.anforderungen.anforderungStellen": "kette:D4.anforderungen.anforderungStellen",
 "D4.anforderungen.fuerDichBeantworten": "kette:D4.anforderungen.anforderungStellen",
 "D4.antraege.checkin": "kette:D4.antraege.checkin",
 "D4.antraege.checkinKorrigieren": "kette:D4.antraege.checkin",
 "D4.antraege.vorschussStellen": "kette:D4.antraege.vorschussStellen",
 "DL.lohn.fuhrparkAbzugEntscheiden": "kette:D4.antraege.vorschussStellen",
 "DL.lohn.kraftstoffAbzugEntscheiden": "kette:D4.antraege.vorschussStellen",
 "DL.lohn.lohnmonatAbrechnen": "kette:D4.antraege.vorschussStellen",
 "DL.lohn.vorschussAbziehen": "kette:D4.antraege.vorschussStellen",
 "DL.lohn.vorschussEntscheiden": "kette:D4.antraege.vorschussStellen",
 "kraftstoff.ablauf.einstellungen": "kette:D4.antraege.vorschussStellen",
 "kraftstoff.ablauf.leitstandBelegverfolgung": "kette:D4.antraege.vorschussStellen",
 "kraftstoff.ablauf.leitstandEntscheidung": "kette:D4.antraege.vorschussStellen",
 "kraftstoff.ablauf.leitstandPruefung": "kette:D4.antraege.vorschussStellen",
 "kraftstoff.ablauf.lexoffice": "kette:D4.antraege.vorschussStellen",
 "kraftstoff.ablauf.lexofficeSchluessel": "kette:D4.antraege.vorschussStellen",
 "kraftstoff.ablauf.maAnfrage": "kette:D4.antraege.vorschussStellen",
 "kraftstoff.ablauf.maBeleg": "kette:D4.antraege.vorschussStellen",
 "kraftstoff.ablauf.nachfassen": "kette:D4.antraege.vorschussStellen",
 "kraftstoff.ablauf.papierkorb": "kette:D4.antraege.vorschussStellen",
 "kraftstoff.ablauf.postfachTankbeleg": "kette:D4.antraege.vorschussStellen",
 "kraftstoff.ablauf.rueckforderung": "kette:D4.antraege.vorschussStellen",
 "kraftstoff.ablauf.system": "kette:D4.antraege.vorschussStellen",
 "D4.assistent.auftragMitJa": "kette:D4.assistent.auftragMitJa",
 "D4.assistent.dauerauftragGeraet": "kette:D4.assistent.auftragMitJa",
 "D4.assistent.szenario": "kette:D4.assistent.auftragMitJa",
 "D5.assistent.dauerauftragVorbereiten": "kette:D4.assistent.auftragMitJa",
 "D4.audit.auditMappeVorbereiten": "kette:D4.audit.auditMappeVorbereiten",
 "D4.audit.nkAbschlussTl": "kette:D4.audit.auditMappeVorbereiten",
 "D4.audit.nkBewertungQm": "kette:D4.audit.auditMappeVorbereiten",
 "D4.audit.nkErklaerungMa": "kette:D4.audit.auditMappeVorbereiten",
 "D4.audit.nkMassnahmeEinsatz": "kette:D4.audit.auditMappeVorbereiten",
 "D4.audit.nkWirksamkeitQm": "kette:D4.audit.auditMappeVorbereiten",
 "D4.smart.radarAblage": "kette:D4.audit.auditMappeVorbereiten",
 "projekte.ablauf.akteAnlegen": "kette:D4.audit.auditMappeVorbereiten",
 "projekte.ablauf.akteWaehlen": "kette:D4.audit.auditMappeVorbereiten",
 "projekte.ablauf.checkliste": "kette:D4.audit.auditMappeVorbereiten",
 "projekte.ablauf.kontrolleErfassen": "kette:D4.audit.auditMappeVorbereiten",
 "projekte.ablauf.kontrolleVorbereiten": "kette:D4.audit.auditMappeVorbereiten",
 "projekte.ablauf.qmFreigabe": "kette:D4.audit.auditMappeVorbereiten",
 "D4.chat.abteilungPostfach": "kette:D4.chat.abteilungPostfach",
 "D4.chat.dispoAntwortet": "kette:D4.chat.abteilungPostfach",
 "D4.chat.maImFaden": "kette:D4.chat.abteilungPostfach",
 "D4.chat.maKorrigiert": "kette:D4.chat.abteilungPostfach",
 "D4.chat.maSchreibt": "kette:D4.chat.abteilungPostfach",
 "D4.chat.gruppeBestaetigung": "kette:D4.chat.gruppeBestaetigung",
 "D4.chat.gruppeUnterweisung": "kette:D4.chat.gruppeBestaetigung",
 "D4.dateien.auFreigeben": "kette:D4.dateien.auFreigeben",
 "D4.dateien.speicherFreigeben": "kette:D4.dateien.auFreigeben",
 "D4.dateien.baustelleArchiv": "kette:D4.dateien.baustelleArchiv",
 "D4.dateien.datencenterStatus": "kette:D4.dateien.baustelleArchiv",
 "D4.dateien.dokumentArchiv": "kette:D4.dateien.dokumentArchiv",
 "D4.dateien.dokumentAusgeben": "kette:D4.dateien.dokumentArchiv",
 "D4.dateien.dokumentKorrektur": "kette:D4.dateien.dokumentArchiv",
 "D4.dateien.dokumentSakra": "kette:D4.dateien.dokumentArchiv",
 "D4.dateien.lnDigitalManager": "kette:D4.dateien.dokumentArchiv",
 "D4.dateien.lnPostfachAblage": "kette:D4.dateien.lnPostfachAblage",
 "D4.dateien.lnRueckbau": "kette:D4.dateien.lnPostfachAblage",
 "D4.datencenter.registerNachfuehrung": "kette:D4.datencenter.registerNachfuehrung",
 "D4.datencenter.vorschlaegeSuchen": "kette:D4.datencenter.registerNachfuehrung",
 "D4.datencenter.vorschlagKlaeren": "kette:D4.datencenter.registerNachfuehrung",
 "D4.datencenter.zeigerWiederOeffnen": "kette:D4.datencenter.registerNachfuehrung",
 "D4.notifications.glockeDispoBearbeiten": "kette:D4.notifications.glockeDispoBearbeiten",
 "D4.notifications.meldungAnDispo": "kette:D4.notifications.glockeDispoBearbeiten",
 "D4.papierkorb.endgueltig": "kette:D4.papierkorb.endgueltig",
 "D4.papierkorb.zurueckholen": "kette:D4.papierkorb.endgueltig",
 "D4.phasec.akteUndCheckliste": "kette:D4.phasec.akteUndCheckliste",
 "D4.phasec.akteWaehlen": "kette:D4.phasec.akteUndCheckliste",
 "D4.phasec.checklistePruefen": "kette:D4.phasec.akteUndCheckliste",
 "D4.phasec.dokumentArchiv": "kette:D4.phasec.akteUndCheckliste",
 "D4.phasec.dokumentVersand": "kette:D4.phasec.akteUndCheckliste",
 "D4.phasec.kontrolle": "kette:D4.phasec.akteUndCheckliste",
 "D4.phasec.lnBuero": "kette:D4.phasec.akteUndCheckliste",
 "D4.smart.dossierAbgleich": "kette:D4.smart.dossierAbgleich",
 "D4.smart.dossierFall": "kette:D4.smart.dossierAbgleich",
 "D4.smart.relaisAntwort": "kette:D4.smart.relaisAntwort",
 "D4.smart.relaisFrage": "kette:D4.smart.relaisAntwort",
 "D4.stammdaten.kontenPflegen": "kette:D4.stammdaten.kontenPflegen",
 "D4.stammdaten.kontenPruefen": "kette:D4.stammdaten.kontenPflegen",
 "D4.stammdaten.neueinstellung": "kette:D4.stammdaten.kontenPflegen",
 "D4.statistik.befund": "kette:D4.statistik.befund",
 "D4.statistik.eigeneKosten": "kette:D4.statistik.befund",
 "D4.statistik.entscheidungUmsetzen": "kette:D4.statistik.befund",
 "D4.statistik.entscheidungVorschlag": "kette:D4.statistik.befund",
 "D4.statistik.kostenZuordnung": "kette:D4.statistik.befund",
 "D4.statistik.leistungszeitraum": "kette:D4.statistik.befund",
 "D4.statistik.wirtschaftsAlarme": "kette:D4.statistik.befund",
 "D4.todo.aufgabePruefen": "kette:D4.todo.aufgabePruefen",
 "D4.todo.aufgabeWiederoeffnen": "kette:D4.todo.aufgabePruefen",
 "D4.todo.aufgabeZuweisen": "kette:D4.todo.aufgabePruefen",
 "D4.todo.fristErinnerung": "kette:D4.todo.aufgabePruefen",
 "D4.todo.zugewieseneAufgabeBearbeiten": "kette:D4.todo.aufgabePruefen",
 "D4.verwaltung.dokumentAblauf": "kette:D4.verwaltung.dokumentAblauf",
 "D4.verwaltung.dokumentRegister": "kette:D4.verwaltung.dokumentAblauf",
 "D4.verwaltung.medizinisch": "kette:D4.verwaltung.dokumentAblauf",
 "D4.verwaltung.personalakteDokument": "kette:D4.verwaltung.dokumentAblauf",
 "D4.verwaltung.dokumentTypen": "kette:D4.verwaltung.dokumentTypen",
 "D4.verwaltung.nachweisAblauf": "kette:D4.verwaltung.dokumentTypen",
 "D4.verwaltung.neueinstellung": "kette:D4.verwaltung.dokumentTypen",
 "D4.verwaltung.psaAusgabe": "kette:D4.verwaltung.psaAusgabe",
 "D4.verwaltung.psaAusgabeUnterschrift": "kette:D4.verwaltung.psaAusgabe",
 "D4.verwaltung.psaBestand": "kette:D4.verwaltung.psaAusgabe",
 "D4.verwaltung.sicherheitsrisiko": "kette:D4.verwaltung.sicherheitsrisiko",
 "D5.zwillingRegler.stoerungMelden": "kette:D4.verwaltung.sicherheitsrisiko",
 "D4.verwaltung.uebertragVerfall": "kette:D4.verwaltung.uebertragVerfall",
 "D4.verwaltung.urlaubKonto": "kette:D4.verwaltung.uebertragVerfall",
 "D4.zeitbefund.abwesenheitZeitraum": "kette:D4.zeitbefund.abwesenheitZeitraum",
 "D4.zeitbefund.blick": "kette:D4.zeitbefund.abwesenheitZeitraum",
 "D4.zeitbefund.durchfuehrungBefund": "kette:D4.zeitbefund.abwesenheitZeitraum",
 "D4.zeitbefund.istErfassung": "kette:D4.zeitbefund.abwesenheitZeitraum",
 "D4.zeitbefund.istFreigabe": "kette:D4.zeitbefund.abwesenheitZeitraum",
 "D4.zeitbefund.korrektur": "kette:D4.zeitbefund.abwesenheitZeitraum",
 "D4.zeitbefund.lohnAbrechnung": "kette:D4.zeitbefund.abwesenheitZeitraum",
 "D4.zeitbefund.nachtrag": "kette:D4.zeitbefund.abwesenheitZeitraum",
 "D4.zeitbefund.praesenzQualifizieren": "kette:D4.zeitbefund.abwesenheitZeitraum",
 "D4.zeitbefund.sakraMeldung": "kette:D4.zeitbefund.abwesenheitZeitraum",
 "DL.zeitbefund.sakraMeldungFremd": "kette:D4.zeitbefund.abwesenheitZeitraum",
 "D5.abwesenheit.auFehlt": "kette:D5.abwesenheit.auFehlt",
 "DL.abwesenheit.auNachreichen": "kette:D5.abwesenheit.auFehlt",
 "D5.dispo.wiedervorlageZurMinute": "kette:D5.dispo.wiedervorlageZurMinute",
 "D5.notify.glockeZustellen": "kette:D5.dispo.wiedervorlageZurMinute",
 "D5.geld.lexofficeAbgleich": "kette:D5.geld.lexofficeAbgleich",
 "D5.kraftstoff.tankbelegLexoffice": "kette:D5.geld.lexofficeAbgleich",
 "D5.ketten.ersatzAbgelehnt": "kette:D5.ketten.ersatzAbgelehnt",
 "D5.ketten.ersatzVorbereiten": "kette:D5.ketten.ersatzAbgelehnt",
 "D5.leitstand.wocheSichernUndLernen": "kette:D5.leitstand.wocheSichernUndLernen",
 "D5.zwilling.ketteWocheMahnen": "kette:D5.leitstand.wocheSichernUndLernen",
 "D5.terrain.anforderungAbsender": "kette:D5.terrain.anforderungAbsender",
 "D5.terrain.anforderungFristErinnerung": "kette:D5.terrain.anforderungAbsender",
 "D5.terrain.anforderungSchliessen": "kette:D5.terrain.anforderungAbsender",
 "DL.dateien.lohnExportAblegen": "kette:DL.dateien.lohnExportAblegen",
 "DL.lohn.freigabe": "kette:DL.dateien.lohnExportAblegen",
 "DL.lohn.klaerungFall": "kette:DL.dateien.lohnExportAblegen",
 "DL.lohn.lohnExport": "kette:DL.dateien.lohnExportAblegen",
 "DL.lohn.nachweisAusgeben": "kette:DL.dateien.lohnExportAblegen",
 "DL.lohn.sammelFreigabe": "kette:DL.dateien.lohnExportAblegen",
 "DL.lohn.ausgleichFolgemonat": "kette:DL.lohn.ausgleichFolgemonat",
 "DL.lohn.monatAbschluss": "kette:DL.lohn.ausgleichFolgemonat",
 "DL.lohn.monatsabschlussOeffnen": "kette:DL.lohn.ausgleichFolgemonat",
 "DL.statistik.lohnkostenAblegen": "kette:DL.lohn.ausgleichFolgemonat",
 "DL.statistik.lohnkostenBeimAbschluss": "kette:DL.lohn.ausgleichFolgemonat",
 "DL.lohn.bueroDatevExport": "kette:DL.lohn.bueroDatevExport",
 "DL.lohn.bueroMonatSchliessen": "kette:DL.lohn.bueroDatevExport",
 "DL.lohn.bueroKonditionSetzen": "kette:DL.lohn.bueroKonditionSetzen",
 "DL.lohn.bueroPersonalPflegen": "kette:DL.lohn.bueroKonditionSetzen",
 "DL.lohn.bueroMonatUebernehmen": "kette:DL.lohn.bueroMonatUebernehmen",
 "DL.lohn.bueroStundenErfassen": "kette:DL.lohn.bueroMonatUebernehmen",
 "DL.lohn.konditionDatiertWirken": "kette:DL.lohn.konditionDatiertWirken",
 "DL.lohn.konditionSetzen": "kette:DL.lohn.konditionDatiertWirken",
 "fahrgemeinschaft.ablauf.aktualitaet": "kette:fahrgemeinschaft.ablauf.aktualitaet",
 "fahrgemeinschaft.ablauf.austritt": "kette:fahrgemeinschaft.ablauf.aktualitaet",
 "fahrgemeinschaft.ablauf.autopilot": "kette:fahrgemeinschaft.ablauf.aktualitaet",
 "fahrgemeinschaft.ablauf.fahrerAusfall": "kette:fahrgemeinschaft.ablauf.aktualitaet",
 "fahrgemeinschaft.ablauf.fahrten": "kette:fahrgemeinschaft.ablauf.aktualitaet",
 "fahrgemeinschaft.ablauf.maAntwort": "kette:fahrgemeinschaft.ablauf.aktualitaet",
 "fahrgemeinschaft.ablauf.pflege": "kette:fahrgemeinschaft.ablauf.aktualitaet",
 "fahrgemeinschaft.ablauf.probleme": "kette:fahrgemeinschaft.ablauf.aktualitaet",
 "fahrgemeinschaft.ablauf.storno": "kette:fahrgemeinschaft.ablauf.aktualitaet",
 "fahrgemeinschaft.ablauf.vorschlag": "kette:fahrgemeinschaft.ablauf.aktualitaet",
 "fuhrpark.ablauf.austritt": "kette:fahrgemeinschaft.ablauf.aktualitaet",
 "fuhrpark.ablauf.anfrage": "kette:fuhrpark.ablauf.anfrage",
 "fuhrpark.ablauf.flotte": "kette:fuhrpark.ablauf.anfrage",
 "fuhrpark.ablauf.maFahrzeug": "kette:fuhrpark.ablauf.anfrage",
 "fuhrpark.ablauf.reparaturAbschluss": "kette:fuhrpark.ablauf.anfrage",
 "fuhrpark.ablauf.reparaturFreigabe": "kette:fuhrpark.ablauf.anfrage",
 "fuhrpark.ablauf.schaden": "kette:fuhrpark.ablauf.anfrage",
 "fuhrpark.ablauf.waechter": "kette:fuhrpark.ablauf.anfrage",
 "material.ablauf.ausgabe": "kette:material.ablauf.ausgabe",
 "material.ablauf.austritt": "kette:material.ablauf.ausgabe",
 "material.ablauf.baustellen_qr": "kette:material.ablauf.ausgabe",
 "material.ablauf.fehlschlag_automatisch": "kette:material.ablauf.ausgabe",
 "material.ablauf.katalog": "kette:material.ablauf.ausgabe",
 "material.ablauf.ma_rueckgabe": "kette:material.ablauf.ausgabe",
 "material.ablauf.ma_selbstbedienung": "kette:material.ablauf.ausgabe",
 "material.ablauf.ma_uebernahme": "kette:material.ablauf.ausgabe",
 "material.ablauf.rueckgabe_nachsenden": "kette:material.ablauf.ausgabe",
 "material.ablauf.rueckgabe_pruefung": "kette:material.ablauf.ausgabe",
 "material.ablauf.system": "kette:material.ablauf.ausgabe",
 "material.ablauf.uebergabe_nachsorge": "kette:material.ablauf.ausgabe",
 "material.ablauf.uebergabe_nachsorge.chefin": "kette:material.ablauf.ausgabe",
 "material.ablauf.verlust": "kette:material.ablauf.ausgabe",
 "projekte.ablauf.projektDoku": "kette:projekte.ablauf.projektDoku",
 "projekte.ablauf.projektDokuUnterschrift": "kette:projekte.ablauf.projektDoku",
 "unterkunft.ablauf.austritt": "kette:unterkunft.ablauf.austritt",
 "unterkunft.ablauf.belegung": "kette:unterkunft.ablauf.austritt",
 "unterkunft.ablauf.entscheidung": "kette:unterkunft.ablauf.austritt",
 "unterkunft.ablauf.haus": "kette:unterkunft.ablauf.austritt",
 "unterkunft.ablauf.kautionSchluessel": "kette:unterkunft.ablauf.austritt",
 "unterkunft.ablauf.problemBuero": "kette:unterkunft.ablauf.austritt",
 "unterkunft.ablauf.problemMa": "kette:unterkunft.ablauf.austritt",
 "unterkunft.ablauf.vertragZahlung": "kette:unterkunft.ablauf.austritt",
 "unterkunft.ablauf.waechter": "kette:unterkunft.ablauf.austritt",
 "unterkunft.ablauf.wochenplanBedarf": "kette:unterkunft.ablauf.austritt",
 "unterkunft.ablauf.zuordnung": "kette:unterkunft.ablauf.austritt"
});
