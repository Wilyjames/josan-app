// ============================================================
//  M10 · LOT T15-bis — la liste des migrations du lot, dans l'ordre de pose, et leurs objets NEUFS.
//  Partagée par les bancs du lot : un monde « SANS le lot » les retire TOUTES (une migration de règle exige le socle
//  202100), l'inverse se joue dans l'ordre INVERSE, et les droits / la volatilité se vérifient sur la liste entière.
//  Une règle ajoutée = une entrée ici (migration, inverse, objets neufs, ceux qui lisent des tables).
// ============================================================
export const T15BIS_LOT = Object.freeze([
  Object.freeze({ regel: "socle+S22", migration: "20261204202100_netz_signale_server_plan.sql", inverse: "20261204202100_netz_signale_server_plan_inverse.sql",
    neu: ["netz_plan_server_fakten", "netz_plan_d2_baustelle", "netz_plan_schicht_problem", "netz_plan_sid", "netz_plan_fnv1a", "netz_plan_js_clean",
      "netz_plan_js_trim", "netz_plan_js_text", "netz_plan_js_wahr"],
    stabil: ["netz_plan_server_fakten", "netz_plan_d2_baustelle"] }),
  Object.freeze({ regel: "S57", migration: "20261204202110_netz_signale_server_plan_s57.sql", inverse: "20261204202110_netz_signale_server_plan_s57_inverse.sql",
    neu: ["netz_plan_js_index", "netz_plan_js_len", "netz_plan_js_cleanj", "netz_plan_js_gleich", "netz_plan_js_zahl", "netz_plan_berlin_tag",
      "netz_plan_dtag", "netz_plan_kz_schluessel", "netz_plan_fahrzeug_bedarf", "netz_plan_wochen_lesen", "netz_plan_s57_fakten"],
    stabil: ["netz_plan_wochen_lesen", "netz_plan_s57_fakten"], definer: ["netz_plan_wochen_lesen", "netz_plan_s57_fakten"] }),
]);
export const T15BIS_MIGRATIONEN = T15BIS_LOT.map((x) => x.migration);
export const T15BIS_NEU = T15BIS_LOT.flatMap((x) => x.neu);
export const T15BIS_STABIL = T15BIS_LOT.flatMap((x) => x.stabil);

/** Le texte entre `as $$` et `$$;` de la PREMIÈRE définition de `public.<name>(` dans un fichier de migration (= prosrc). */
export function koerperAus(sql, name) {
  const a = sql.indexOf(`create or replace function public.${name}(`);
  if (a < 0) return null;
  const b = sql.indexOf("as $$", a) + "as $$".length;
  return sql.slice(b, sql.indexOf("$$;", b));
}
