// ---------- PSA & Sicherheit ----------
export const PSA_BASE=["Warnkleidung EN ISO 20471 Kl. 3","S3-Sicherheitsschuhe","Ausweis / Qualifikationsnachweis","Wasser & geladenes Telefon"];
export const PSA={"100 SiPO":[...PSA_BASE,"Schutzhelm","Rottenwarnhorn / Signalmittel","Funkgerät (geladen, geprüft)","Warnflaggen"],
"150 SA":[...PSA_BASE,"Schutzhelm","Funkgerät","Sicherungsplan (aktuell)","Dokumentationsunterlagen"],
"175 SA W":[...PSA_BASE,"Schutzhelm","Funkgerät","Sicherungsplan (aktuell)","Wetterschutz"],
"200 ARB":[...PSA_BASE,"Schutzhelm","Schutzhandschuhe","Gehörschutz"],
"250 BE":[...PSA_BASE,"Schutzhelm","Funkgerät"],
"300 SAS":[...PSA_BASE,"Schutzhelm","Selbstsicherungs-Ausrüstung geprüft"],
"325 BÜP":[...PSA_BASE,"Signalflagge / Warnhorn","Handlampe (Dämmerung/Nacht)","Warnweste zusätzlich sichtbar"],
"375 HIBa":[...PSA_BASE,"Schutzhelm","Schutzhandschuhe"]};
export const SAFE_BASE=["Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit einstellen und melden","0,0 ‰ — kein Alkohol, keine Drogen","Ausgeruht zur Schicht erscheinen","Fluchtweg VOR Arbeitsbeginn festlegen"];
export const SAFE={"100 SiPO":["Gleisbereich nur mit Freigabe betreten","Ständiger Sichtkontakt zur Rotte","Warnsignal rechtzeitig, deutlich, wiederholt",...SAFE_BASE],
"150 SA":["Sicherungsplan vor Schichtbeginn prüfen","Einweisung aller Kräfte dokumentieren","Kommunikationskette testen",...SAFE_BASE],
"175 SA W":["Sicherungsplan prüfen","Wetterlage laufend beobachten",...SAFE_BASE],
"200 ARB":["Nur im gesicherten Bereich arbeiten","Werkzeuge sichern",...SAFE_BASE],
"300 SAS":["Selbstsicherung: nie allein im Gefahrenbereich","Fahrzeugannäherung aktiv beobachten",...SAFE_BASE],
"325 BÜP":["BÜ erst nach Bestätigung sichern","Straßenverkehr durchgehend im Blick","Technikausfall sofort melden",...SAFE_BASE],
"375 HIBa":["Anweisungen der Aufsicht strikt folgen",...SAFE_BASE]};
export function psaFor(sd,fn){const c=sd&&sd.psa&&sd.psa[fn];if(c&&c.k&&c.k.length)return c.k;return PSA[fn]||PSA_BASE;}
export function safeFor(sd,fn){const c=sd&&sd.psa&&sd.psa[fn];if(c&&c.s&&c.s.length)return c.s;return SAFE[fn]||SAFE_BASE;}
