// ============================================================
//  K2 (05.12) — la carte des clés de PROD EXACTE à la pose du train24 (M3, inbox/M10/20261205T165029Z : « 1377 clés,
//  e4dcc23de24f ») : la carte relevée afd5b1e51c-0801 (1370 clés, md5 ef46ff04285f, copie de M9 lot E), plus les clés
//  posées depuis au journal M3 du 05.12 — netz:qe_saisie_1202 = aus (07:58Z), netz:zurueck_garde_1205 = an (08:09Z),
//  fuhrpark:glocke_lot2_1205 et ui:ressort_zwilling_1205 = an (11:20Z), zwilling:admin_voll_1205 = an (lot Admin),
//  fuhrpark:glocke_lot3_1205 = an (14:29Z), zwilling:mein_zwilling_1205 et netz:audit_bild_1205 = an (16:46Z).
//  md5 au format VAGUES-43 (outils/m4/carte-md5.mjs) : clés triées, une par ligne, 12 premiers caractères.
// ============================================================
import crypto from "node:crypto";
import PROD_0801 from "../m9-netz-emoji-1205/carte-prod-afd5b1e51c-0801.json";

export const PROD_1377 = Object.freeze({ ...PROD_0801,
  "netz:qe_saisie_1202": "aus", "netz:zurueck_garde_1205": "an",
  "fuhrpark:glocke_lot2_1205": "an", "ui:ressort_zwilling_1205": "an",
  "zwilling:admin_voll_1205": "an", "fuhrpark:glocke_lot3_1205": "an",
  "zwilling:mein_zwilling_1205": "an", "netz:audit_bild_1205": "an" });

export const karteMd5 = (m) => crypto.createHash("md5")
  .update("{\n" + Object.keys(m).sort().map((k) => JSON.stringify(k) + ": " + JSON.stringify(m[k])).join(",\n") + "\n}").digest("hex").slice(0, 12);
