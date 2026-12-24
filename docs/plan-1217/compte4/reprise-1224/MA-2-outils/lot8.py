import json,re,subprocess
R='docs/ablaeufe-1216/dissection/lohn/'
T={
"src/modules/lohn/lohnAutoZiele.css":"Nur CSS der Lohn-Schirme (Klickflächen), keine Logik.",
"src/lib/lohnRecht1223.js":"darfLohnKette: Recht für den Lohn im Zwilling = Menüpunkt lohnauto, ohne einsatzleiter und qm. Rein, vor jedem Laden geprüft; ändert kein Recht.",
"src/modules/lohn/auszahlung1224.js":"Bestätigung « Lohn bezahlt » je Monat und Person (nur Profil master) über die Server-Türen lohn_auszahlungen_lesen, _bestaetigen, _zuruecknehmen ; kein Betrag, keine Überweisung ; Verlauf ohne Name und Betrag ; fehlende Tür = Schritt gibt es nicht, gefallene Lesung = null.",
"src/modules/lohn/ausgetretenePersonal.js":"Schalter lohn:austritt_abwesenheit_1223 (AUS): im letzten Monat zählen Urlaub, Krank und Feiertag einer ausgetretenen Person bis zum Austrittstag wie mit Fiche. Rein, liefert die Personalliste des Monats; schreibt nichts.",
"src/modules/lohn/betragLive.jsx":"Satz in der offenen Rückfrage, sobald der Betrag am Schirm ein anderer ist (dieselbe Prüfung wie nach dem Ja). Nur Anzeige.",
"src/modules/lohn/bueroNachweisEuro.js":"Schalter lohn:nachweis_buero_euro_1223 (AUS): das Büro-Dokument nennt den Euro der Büro-Lohnrechnung (geschlossener Monat: das Foto). Lohn selbst unverändert, schreibt nichts.",
"src/modules/lohn/components/LohnSperreBand.jsx":"Band im Lohn-Monat bei gefallener Lesung: welche, Stand der Beträge (lohnStandText), Knopf zum neuen Lesen. Schreibt nichts.",
"src/modules/lohn/components/MonatRuhig1223.jsx":"Schalter perf:app_tempo_1223: rechnet den Monat in Etappen vor, bis alle Quellen da sind, dann MonatTab. Nur Tempo, gleiche Beträge.",
"src/modules/lohn/exportGesagt.js":"Satz nach einem leeren oder unvollständigen Lohn-Export; die Datei bleibt gleich. Rein.",
"src/modules/lohn/feiertagSchreiben.js":"Tor vor dem Ändern der Feiertagsliste: geschlossene Monate werden genannt und abgelehnt, unlesbare Abschlüsse sperren, Server-Ablehnung ist kein Erfolg. Rechnet nichts.",
"src/modules/lohn/freigabeWartet.js":"Freigaben, die noch in der Schlange liegen: Merker je Konto (ausstand:lohnfreigabe_zeilen), Zustand wartet/abgelehnt/konflikt, Zeilen im Verlauf bei Ablehnung und späterer Annahme, gleiche Freigabe zweier Personen klären, Glocke erst nach dem Server. MA-2 24.12: fällt Lesung oder Senden, bleibt die Glocke gemerkt und geht später einmal hinaus.",
"src/modules/lohn/grundlageFreigabe.js":"Lohn-Grundlage: Rückfrage und CSV-Spalte Freigegeben für Personen ohne Lohn-Freigabe. DATEV-Inhalt unverändert, schreibt nichts.",
"src/modules/lohn/grundlageTeile.js":"Nennt die Teile des Brutto (Aufstockung, AZK-Geld, Ausgleich Vormonat) in Lohn-Monat, Druck und CSV Grundlage. Keine Rechnung geändert.",
"src/modules/lohn/kette1223/kette.js":[(60,"Zehn Schritte des Lohn-Monats (SCHRITTE), Monat an der Reihe (monatDran), Zahltag 15., Hilfen je Person; nennt(): Zuordnung nach id, Name nur wenn die id keiner anderen Zeile gehört (MA-2 24.12, Namensgleiche). Rein."),(110,"JE stunden, abwesenheit, abzuege, vorschuss, azk, pruefung: offen, Grund, Personen, Geste; nicht gelesen = offen null."),(0,"JE freigabe (Sperrgründe, zurückgenommen, veraltet, bereit), abschluss, datev, abrechnung; lohnKette(): Stand je Schritt, blockiert, aktuell. Schreibt nichts.")],
"src/modules/lohn/kette1223/lesen.js":[(58,"Liest die Quellen des Lohn-Monats mit den Funktionen des Schirms; ohne Recht darf:false. Gefallene Quelle = null. MA-2 24.12: offener Kraftstoff-Abzug eines früheren Monats wartet weiter, wie im Schirm Abzüge."),(0,"Rechnet den Monat in Etappen (lohnMonatArgumente, mitAbzuegen), Sperren, Auffälligkeiten, Abschlussprüfung, AZK, Vormonat; am Ende ohneBetraege. Schreibt nichts.")],
"src/modules/lohn/kette1223/ohneBetraege.js":"Weiße Liste der Felder für ein Profil ohne Beträge je Person: kein Betrag verlässt die Kette. Rein.",
"src/modules/lohn/kette1223/vorbereiten.js":"Aufträge des Zwillings aus der Kette: Monat, Anzahl, interne Nummer; nie Name oder Betrag im Auftrag; Fingerabdruck macht ein altes Ja ungültig. Rein.",
"src/modules/lohn/krankAmAustritt.js":"Hinweis § 8 EFZG, wenn die Person am Austrittstag krankgemeldet ist, auch wenn die Meldungen nicht gelesen sind. Rechnet und schreibt nichts.",
"src/modules/lohn/lohnGeteilt1223.js":"Gemeinsame Merkplätze (kategorien, AZK-Geld, Ausgleich, Monat) für Schirm und Vorbereitung; Schlüssel = Identität der Eingaben.",
"src/modules/lohn/lohnSperren1223.js":"lohnSperrenImMonat: wer wegen Dokumenten gesperrt ist, dieselbe Regel für Schirm und Kette; nicht prüfbar ist nicht fehlend. Rein.",
"src/modules/lohn/lohnStand.js":"Zeitpunkt der letzten vollständigen Lesung auf dem Gerät (spiegelstand:lohn:gelesen) und der Satz dazu, in Berliner Zeit (MA-2 24.12).",
"src/modules/lohn/lohnStandGeaendert.js":"Vergleicht Zeilen vor und nach der Rückfrage (Brutto, Auszahlung, Freigabe) und nennt höchstens drei; bei gleicher Auszahlung wird das Brutto genannt (MA-2 24.12). Rein.",
"src/modules/lohn/monatSchritte1223.js":"Der Lohn-Monat in Etappen ohne React: Kategorien, AZK-Geld, Ausgleich, Monate; dieselben Funktionen wie MonatTab.",
"src/modules/lohn/monatVorab1223.js":"Schalter perf:app_tempo_1223: AZK-Geld der Untersicht Lohn-Monat je Person in Etappen; bis dahin ohne AZK-Geld. Nur Tempo.",
"src/modules/lohn/monatWunsch1223.js":"Merkt 30 Sekunden den Monat, mit dem der Lohn-Schirm öffnen soll. Nur Speicher im Fenster.",
"src/modules/lohn/planTor.js":"Rückfrage, wenn eine frühere Woche des Plans nicht gelesen ist; das Ja steht im Verlauf (wer, welche Geste, welche Woche). Rechnet nichts.",
"src/modules/lohn/pruefassistent.css.txt":"Nur CSS-Text des Prüfassistenten, keine Logik.",
"src/modules/lohn/sammelFrisch.js":"Sammel-PDF ohne veraltete Freigaben (Brutto seitdem geändert); geschlossener Monat behält sein Foto. Rein.",
"src/modules/lohn/satzUngelesen.js":"Prüft vor einer Lohn-Geste, ob die Stundensätze gelesen sind; ungelesen sperrt mit Grund. Schreibt nichts.",
"src/modules/lohn/stunden1224/faelle.js":"Schichten mit anderen Ist-Zeiten als der Plan, nach Gruppen; vorgeschlagene Minuten = heute schon bezahlte; Fälle, die den Lohn ändern würden, tragen einzeln. Rein.",
"src/modules/lohn/stunden1224/setzen.js":"Rechnet gewählte Schichten eine nach der anderen ab, durch das heutige Tor (abrechnungSetzen, bei geschlossenem Monat abrechnungNachtragen): Ist vorher neu gelesen, eine Ablehnung hält die anderen nicht auf, eine Glocke je Empfänger. Keine neuen Rechte.",
"src/modules/lohn/tagBezahlt1224.js":"andereMinutenBezahlt: die anderen Schichten des Tages zählen nur, wenn der Lohn sie zählt (Grund unter 8 Stunden). Hook nur für wer abrechnet. Rein, schreibt nichts.",
"src/modules/lohn/vertragAbDatum.js":"Schalter lohn:vertrag_ab_datum_1223 (AUS): Wechsel der Vertragsart mit gültig ab; Feiertag nach dem Vertrag des Tages, Minijob-Grenze nur wenn am Ersten schon geringfügig. Rein.",
"src/modules/lohn/vertragAbFrage.js":"Frage gültig ab beim Wechsel der Vertragsart; geschlossene oder unlesbare Monate werden abgelehnt. Schreiben macht der Aufrufer.",
"src/modules/lohn/zeilenLauf1223.js":"Merkt die Nachweis-Zeilen eines Monats während eines Rechenlaufs und vergisst sie danach; gibt Kopien. Nur Tempo.",
}
import os; T={f:t for f,t in T.items() if os.path.exists(f)}
reg={}
for f,t in T.items():
    n=len(open(f,encoding='utf8').read().split('\n')); s=open(f,encoding='utf8').read(); n=n-1 if s.endswith('\n') else n
    tr=[]; a=1
    for (e,txt) in (t if isinstance(t,list) else [(0,t)]):
        e=e or n; tr.append([a,e,txt]); a=e+1
    reg[f]={"lignes":n,"tranches":tr}
json.dump({"fichiers":reg},open(R+'lot-08.registre.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
open(R+'lot-08.liste','w').write('\n'.join(T)+'\n')
json.dump({"lot":8,"ablaeufe":[],"regler_ohne_wirkung":[],"schutz":[],"einstiege":[],"katalog_alt":[],"schreibgesten":[],"zweifel":[]},open(R+'lot-08.befunde.json','w'),indent=1)
p=[x for x in open(R+'perimetre.txt').read().split('\n') if x]
p+= [f for f in T if f not in p]
open(R+'perimetre.txt','w').write('\n'.join(p)+'\n')
print(len(T),len(p))
