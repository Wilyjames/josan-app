// ============================================================
//  M9 (05.12) lot E — la carte des clés de PROD EXACTE : carte-prod-afd5b1e51c-0801.json (travail/M4/controle, copie à
//  l'octet, md5 ef46ff04285f, 1370 clés), plus les DEUX clés posées depuis (journal M3 05.12) : netz:qe_saisie_1202 = aus
//  (07:58Z) et netz:zurueck_garde_1205 = an (08:09Z) — 1371 clés, md5 22f8e8bba995 (format VAGUES-43, outils/m4/carte-md5.mjs),
//  la carte relue par M3 aux poses de train19 et train20 —, puis les DEUX clés allumées à 11:20Z (train20, journal M3) :
//  fuhrpark:glocke_lot2_1205 = an et ui:ressort_zwilling_1205 = an — 1373 clés, md5 fed99c3e6076 (= la carte relue par M3 au train21, 12:18Z).
//  « avant » = cette carte (netz:audit_bild_1205 absente) ;
//  « après » = la même, plus netz:audit_bild_1205 = an.
// ============================================================
import PROD_0801 from "./carte-prod-afd5b1e51c-0801.json";

export const PROD_1371 = Object.freeze({ ...PROD_0801, "netz:qe_saisie_1202": "aus", "netz:zurueck_garde_1205": "an" });
export const PROD_HEUTE = Object.freeze({ ...PROD_1371, "fuhrpark:glocke_lot2_1205": "an", "ui:ressort_zwilling_1205": "an" });
export const karte = (an) => (an ? { ...PROD_HEUTE, "netz:audit_bild_1205": "an" } : { ...PROD_HEUTE });
