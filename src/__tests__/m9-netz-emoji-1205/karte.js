// ============================================================
//  M9 (05.12) lot E — la carte des clés de PROD EXACTE : carte-prod-afd5b1e51c-0801.json (travail/M4/controle, copie à
//  l'octet, md5 ef46ff04285f, 1370 clés), plus les DEUX clés posées depuis (journal M3 05.12) : netz:qe_saisie_1202 = aus
//  (07:58Z) et netz:zurueck_garde_1205 = an (08:09Z). « avant » = cette carte (netz:linien_icon_1205 absente) ;
//  « après » = la même, plus netz:linien_icon_1205 = an.
// ============================================================
import PROD_0801 from "./carte-prod-afd5b1e51c-0801.json";

export const PROD_HEUTE = Object.freeze({ ...PROD_0801, "netz:qe_saisie_1202": "aus", "netz:zurueck_garde_1205": "an" });
export const karte = (an) => (an ? { ...PROD_HEUTE, "netz:linien_icon_1205": "an" } : { ...PROD_HEUTE });
