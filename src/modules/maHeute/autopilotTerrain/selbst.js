// AUTO-TERRAIN (14.12.2026) — l'inscription de l'interrupteur « Eskalation an die GF » sur la page Selbstständigkeit
// d'AUTO (convention INTERFACE-1214.md : src/modules/<module>/autopilot*/selbst.js, chargé par la page seule).
// Éteint par défaut ; posé par la Geschäftsführung seule (le serveur juge : autopilot_terrain_1214_meldung_gf_setzen).
import { selbstSchalterRegistrieren } from "../../zwillingRegler/selbst/selbst.js";
import { terrainSchalterBeschreibung } from "../autopilotTerrain.js";

selbstSchalterRegistrieren(terrainSchalterBeschreibung());
