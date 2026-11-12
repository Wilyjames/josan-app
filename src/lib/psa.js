// ---------- PSA & Sicherheit ----------
import { normFunktion } from "./funktionen.js";
export const PSA_BASE=["Warnkleidung EN ISO 20471 Kl. 3","S3-Sicherheitsschuhe","Ausweis / Qualifikationsnachweis","Wasser & geladenes Telefon"];
export const PSA={"100 SI":[...PSA_BASE,"Schutzhelm","Rottenwarnhorn / Signalmittel","Funkgerät (geladen, geprüft)","Warnflaggen"],
"150 SA":[...PSA_BASE,"Schutzhelm","Funkgerät","Sicherungsplan (aktuell)","Dokumentationsunterlagen"],
"175 SA W":[...PSA_BASE,"Schutzhelm","Funkgerät","Sicherungsplan (aktuell)","Wetterschutz"],
"200 HELFER":[...PSA_BASE,"Schutzhelm","Schutzhandschuhe","Gehörschutz"],
"250 BAE":[...PSA_BASE,"Schutzhelm","Funkgerät"],
"300 SAS":[...PSA_BASE,"Schutzhelm","Funkgerät","Schaltantrag-Unterlagen (Formblatt, Schaltauftrag, Rückmeldenummer)","Telefon / Funk für die Zentralschaltstelle (geladen, Nummer geprüft)"],   // 14.10.2026, le propriétaire : SAS = Schaltantragsteller
"325 BÜP":[...PSA_BASE,"Signalflagge / Warnhorn","Handlampe (Dämmerung/Nacht)","Warnweste zusätzlich sichtbar"],
"375 HIB":[...PSA_BASE,"Schutzhelm","Schutzhandschuhe"]};
export const SAFE_BASE=["Sicherheit geht vor Pünktlichkeit — im Zweifel Arbeit einstellen und melden","0,0 ‰ — kein Alkohol, keine Drogen","Ausgeruht zur Schicht erscheinen","Fluchtweg VOR Arbeitsbeginn festlegen"];
export const SAFE={"100 SI":["Gleisbereich nur mit Freigabe betreten","Ständiger Sichtkontakt zur Rotte","Warnsignal rechtzeitig, deutlich, wiederholt",...SAFE_BASE],
"150 SA":["Sicherungsplan vor Schichtbeginn prüfen","Einweisung aller Kräfte dokumentieren","Kommunikationskette testen",...SAFE_BASE],
"175 SA W":["Sicherungsplan prüfen","Wetterlage laufend beobachten",...SAFE_BASE],
"200 HELFER":["Nur im gesicherten Bereich arbeiten","Werkzeuge sichern",...SAFE_BASE],
"300 SAS":["Schaltantrag nur bei der zuständigen Zentralschaltstelle stellen","Erst nach Rückmeldung „ausgeschaltet und geerdet“ die Arbeit freigeben","Bahnerdung nur durch den Bahnerder, Sichtkontrolle beider Erdungen","Vor dem Wiedereinschalten: alle Erdungen entfernt, alle Kräfte außerhalb der Gefahrenzone","Abstand zur Oberleitung mindestens 1,5 m, bis die Erdung bestätigt ist",...SAFE_BASE],   // 14.10.2026, le propriétaire : SAS = Schaltantragsteller
"325 BÜP":["BÜ erst nach Bestätigung sichern","Straßenverkehr durchgehend im Blick","Technikausfall sofort melden",...SAFE_BASE],
"375 HIB":["Anweisungen der Aufsicht strikt folgen",...SAFE_BASE]};
export function psaFor(sd,fn){fn=normFunktion(fn)||fn;const c=sd&&sd.psa&&sd.psa[fn];if(c&&c.k&&c.k.length)return c.k;return PSA[fn]||PSA_BASE;}
export function safeFor(sd,fn){fn=normFunktion(fn)||fn;const c=sd&&sd.psa&&sd.psa[fn];if(c&&c.s&&c.s.length)return c.s;return SAFE[fn]||SAFE_BASE;}
// 17.09.2026 (Zweitfunktion) : la personne qui tient deux fonctions le même
// jour prépare l'équipement des DEUX — l'union des listes, sans doublon, la
// première fonction d'abord. Sans seconde fonction, rien ne change.
const vereint=(a,b)=>[...new Set([...(a||[]),...(b||[])])];
export function psaFuer(sd,fn,zf){return zf?vereint(psaFor(sd,fn),psaFor(sd,zf)):psaFor(sd,fn);}
export function safeFuer(sd,fn,zf){return zf?vereint(safeFor(sd,fn),safeFor(sd,zf)):safeFor(sd,fn);}
