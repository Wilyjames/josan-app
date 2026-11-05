// 05.11.2026 · LN-KONFORMITÄT — DIE BÄNKE, DIE VOR DEM REJEU DER NACHWEISE GEEICHT SIND, BLEIBEN AUF IHRER RECHNUNG.
//
// Der Rejeu aller Lohnnachweise 2025/2026 hat sechs Regeln ausgerichtet (lib/lnAbgleich.js, LN_KONFORMITAET_FELDER) :
// keine Zuschläge für Geringfügig/Teilzeit, VMA nur Vollzeit/Werkstudent, keine Pause bis 6 h, die Pause nach
// Mitternacht, AZK-Aufbau bleibt im Konto, kein 8-h-Boden — ab 01.09.2026. Die Bänke, deren Orakel auf der Rechnung
// DAVOR geeicht ist (8-h-Aufstockung im Oktober/November, Minijob mit Zuschlägen, Aufbau im Folgemonat ausgezahlt …),
// importieren diese Datei als ERSTEN Import : nur diese sechs Regeln stehen auf « aus », alles andere wie bisher —
// derselbe Grundsatz wie `_ln-abgleich-aus.js`. Die neue Rechnung prüft ln-konformitaet-*.test.js.
import { setLnKonformitaetStandard } from "../lib/lnAbgleich.js";

setLnKonformitaetStandard("aus");
