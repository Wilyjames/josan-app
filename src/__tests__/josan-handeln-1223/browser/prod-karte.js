// S2-HANDELN (23.12.2026) — les interrupteurs « josan » et « smart » allumés en production (relevé H96 du 23.12.2026) : la scène montre l’écran d’aujourd’hui.
const AN = [
  "josan:antwort_breit_1213", "josan:antwort_premium_1213", "josan:assistent_premium_1213", "josan:auftraege_katalog_1219", "josan:buero_auftraege_1121", "josan:eine_skala_1213",
  "josan:frage_lesbar_1121", "josan:katalog_ziel_1214", "josan:nachricht_vorab_1121", "josan:ort_teilname_1121", "josan:plan_bestaetigt_1122", "josan:plan_updater_warten_1122",
  "josan:plan_vorab_1121", "josan:voll_handeln_1213", "josan:wissen_kette_1213", "josan:wissen_voll_1213", "josan:wochentag_frage_1121", "josan:zeit_wort_1121",
  "josan:ziel_antrag_1121", "smart.kette_kompass", "smart.vorschau_kette", "smart.zwilling_woche",
];
const EIN = [
  "josan.antrag_arten", "josan.deutsch_zuerst", "josan.dimensionen", "josan.gedaechtnis", "josan.handeln", "josan.lernen", "josan.ma_heute", "josan.vorwarnen", "josan.woher",
  "josan.zustaendig", "smart:bilanz_luecke", "smart:dossier_link_sicht", "smart:radar_oeffnen_recht", "smart.auftragsbuch_server", "smart.band_sieben", "smart.bilanz_lesen_recht",
  "smart.dauerauftrag_server", "smart.erfahrung_verbunden", "smart.ki_knopf", "smart.ma_pastille", "smart.morgen_abend", "smart.radar_lage", "smart.staffelstab_lage",
  "smart.verbunden_alle", "smart.ziele_44",
];
export const PROD = { ...Object.fromEntries(AN.map((k) => [k, "an"])), ...Object.fromEntries(EIN.map((k) => [k, "ein"])) };
