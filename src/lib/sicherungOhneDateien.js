// ============================================================
//  SRV2-SCHNELL (23.12.2026) — DIE AUTOMATISCHEN FOTOS KOPIEREN DIE DATEIEN NICHT MEHR. Schlüssel sicherung:ohne_dateien_1223, aus.
//  Drei Gesten legen vorher ein Foto des ganzen Hauses in EINEN Wert (backup:vor_monat_oeffnen:latest, backup:admin_reset:latest) : einen
//  geschlossenen Monat öffnen, die Tafeln zurücksetzen, die Protokolle löschen. Darin lag jede Datei (« file: ») noch einmal, als Text.
//  Keine der drei Gesten löscht eine Datei. Das Foto nennt darum nur noch ihren Index (state:fileindex) und ihre Zahl ; beim Zurückholen
//  bleibt jede Datei, wo sie ist (backupWiederherstellen fasst eine Datei, die im Index des Fotos steht, nicht an).
//  Unverändert : das heruntergeladene Backup, der Werksreset (er löscht die Dateien) und das Foto vor einer Wiederherstellung (sie schreibt Dateien).
// ============================================================
import { schalterAn } from "./schalterKarte.js";

export const SICHERUNG_OHNE_DATEIEN_SCHALTER = "sicherung:ohne_dateien_1223";
export const fotoOhneDateienAn = () => schalterAn(SICHERUNG_OHNE_DATEIEN_SCHALTER) === true;
