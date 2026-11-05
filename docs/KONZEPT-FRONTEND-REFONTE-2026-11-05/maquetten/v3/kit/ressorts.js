// RESSORTS DE LA MAISON (zentralen.js) avec leurs modules (mots du menu, n°60 : inchangés).
// ---- Ressorts der Maison (zentralen.js), mit Modulen aus NAVG (Wörter unverändert) ----
const RESSORTS = [
 {id:'assistenz', ik:'star', t:'Assistenz', z:null, m:[['lage','Lage','compass'],['assistent','Josan-Assistent','chat'],['entscheidungen','Entscheidungen','alert']]},
 {id:'koordination', ik:'grid', t:'Koordination', z:'7', m:[['koord','Koordination','compass'],['todosall','Alle Aufgaben','inbox'],['ziele','Ziele','check'],['ueberwachung','Überwachung','chart'],['gfcockpit','Zahlen-Cockpit','chart'],['berichte','Berichte','doc'],['todos','Meine Aufgaben','inbox']]},
 {id:'controlling', ik:'chart', t:'Controlling', z:null, m:[['rentab','Rentabilität je Baustelle','chart'],['statzuord','Kosten-Zuordnung','inbox'],['statkosten','Kostenmodell','euro'],['defizit','Wirtschaft','euro'],['monat','Monat & Statistik','chart'],['finanzen','Kosten & Erlöse','euro']]},
 {id:'disposition', ik:'plan', t:'Disposition', z:'21', m:[['plan','Wochenplan','plan'],['quartal','Wochen-Übersicht','grid'],['bilanz','Wochenbilanz','layers'],['postfach','Baustellen-Postfach','inbox'],['datencenter','Datencenter','box'],['notation','Notation & Stellungnahme','alert'],['cockpit','Cockpit','compass']]},
 {id:'ln', ik:'check', t:'Leistungsnachweise', z:'9', m:[]},
 {id:'material', ik:'box', t:'Material', z:'3', m:[['material','Material','box'],['matverfolgung','Material-QR','scan']]},
 {id:'kraftstoff', ik:'drop', t:'Kraftstoff', z:'4', m:[]},
 {id:'kommunikation', ik:'chat', t:'Kommunikation', z:'12', m:[['msgs','Mitteilungen','chat'],['wa','WhatsApp','send'],['unbest','Bestätigungen','clock'],['durchfuehrung','Durchführung','check'],['antr','Anträge','inbox'],['abwesenheiten','Abwesenheiten','users'],['showroom','Showroom','users']]},
 {id:'unterkunft', ik:'home', t:'Unterkunft', z:'3', m:[]},
 {id:'fahrgemeinschaft', ik:'car', t:'Fahrgemeinschaften', z:null, m:[]},
 {id:'fuhrpark', ik:'truck', t:'Fuhrpark', z:'1', m:[['fzliste','Fahrzeugliste','grid'],['fzzuord','Auto ↔ Mitarbeiter','users'],['fzprotokoll','Übergabe-Protokolle','doc'],['fzpostfach','Fahrzeugpostfach','inbox'],['fzfuehrerschein','Führerscheine','person'],['fzadac','ADAC','check'],['fzwartung','TÜV & Wartung','clock'],['fzereignis','Ereignisse','alert'],['fzfahrten','Fahrten je Fahrzeug','chart'],['fzversicherung','Versicherung','shield'],['fzkosten','Kfz-Kosten','euro']]},
 {id:'personal', ik:'users', t:'Personal', z:'25', m:[['dokumente','Dokumente & Befähigungen','doc'],['schulungen','Schulungen','check'],['urlaubverw','Urlaub','cal'],['bestaetigungen','Bestätigungen','check'],['kosten','Kosten','euro'],['psakleidung','PSA & Kleidung','box'],['medizinisch','Medizin. Unterlagen','users']]},
 {id:'lohn', ik:'euro', t:'Lohn & Gehalt', z:null, m:[['lohnauto','Lohn (automatisch)','euro'],['lohnmonat','Lohn-Monat','cal'],['lohn','Lohnabrechnungen','doc'],['loehne','Stundenlöhne','euro']]},
 {id:'projekt', ik:'doc', t:'Projekte', z:'2', m:[]},
 {id:'qm', ik:'shield', t:'Qualitätsmanagement', z:'4', m:[['qmcockpit','QM-Übersicht','grid'],['abweichungen','Abweichungen & Maßnahmen','alert'],['auditmappe','Audit-Mappe','check']]},
 {id:'protokoll', ik:'clock', t:'Protokoll & Archiv', z:null, m:[['dokumentation','Dokumentation','doc'],['verlauf','Verlauf (wer hat was getan)','clock']]},
 {id:'system', ik:'settings', t:'Verwaltung & System', z:'3', m:[['stamm','Stammdaten','users'],['speicher','Speicher','grid'],['diagnose','System-Health','alert']]},
 {id:'team', ik:'person', t:'Mein Konto', z:null, m:[]},
];
