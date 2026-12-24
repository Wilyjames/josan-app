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
  Object.freeze({ regel: "S90", migration: "20261204202120_netz_signale_server_plan_s90.sql", inverse: "20261204202120_netz_signale_server_plan_s90_inverse.sql",
    neu: ["netz_plan_einsaetze", "netz_plan_deckt", "netz_plan_unterkunft_fehlt", "netz_plan_s90_fakten"],
    stabil: ["netz_plan_s90_fakten"], definer: ["netz_plan_s90_fakten"] }),
  Object.freeze({ regel: "S70", migration: "20261204202130_netz_signale_server_plan_s70.sql", inverse: "20261204202130_netz_signale_server_plan_s70_inverse.sql",
    neu: ["netz_plan_fahrt_planaenderung", "netz_plan_s70_fakten"], stabil: ["netz_plan_s70_fakten"], definer: ["netz_plan_s70_fakten"] }),
  Object.freeze({ regel: "S80", migration: "20261204202140_netz_signale_server_plan_s80.sql", inverse: "20261204202140_netz_signale_server_plan_s80_inverse.sql",
    neu: ["netz_plan_js_txt", "netz_plan_norm_name", "netz_plan_menge", "netz_plan_material_offen", "netz_plan_s80_fakten"],
    stabil: ["netz_plan_s80_fakten"], definer: ["netz_plan_s80_fakten"] }),
  // M40-P8 (06.12, réponse M10 Q3) : S80, objet stable — redéfinit netz_plan_s80_fakten (aucun objet neuf), posée après 202220
  Object.freeze({ regel: "S80-objet", migration: "20261206100000_netz_s80_objet_stable.sql", inverse: "20261206100000_netz_s80_objet_stable_inverse.sql",
    neu: [], stabil: [], definer: [], faktenZeile: false }),   // n'ajoute aucune ligne à netz_plan_server_fakten
]);
export const T15BIS_MIGRATIONEN = T15BIS_LOT.map((x) => x.migration);
export const T15BIS_NEU = T15BIS_LOT.flatMap((x) => x.neu);
export const T15BIS_STABIL = T15BIS_LOT.flatMap((x) => x.stabil);

// rot-c (10.12) : les migrations POSTÉRIEURES, hors du lot, qui EXIGENT le lot et le refusent tout haut sans lui (garde P0001
// « … posée(s) avant ») — elles n'auraient pas pu être posées dans le monde « SANS le lot » : ce monde les laisse dehors aussi,
// et leurs fonctions (lues dans le fichier) ne comptent pas dans « le reste du monde = hier ».
//   20261208003400 (LN Offenbach, filet ④) : netz_plan_js_wahr / netz_plan_js_clean de 20261204202100.
//   20261223144100 (netz_plan_berlin_tag de 202110) et 20261223158400 (netz_plan_js_wahr) : posées le 23.12., même raison.
export const T15BIS_ABHAENGIG = Object.freeze(["20261208003400_ln_offenbach_signal.sql", "20261223144100_zuordnung_suchen_server_1223.sql", "20261223158400_zwilling_fenster_serveur_1223.sql"]);
/** Les fonctions publiques posées par les migrations de T15BIS_ABHAENGIG ; `lesen(f)` lit un fichier du dépôt. */
export const abhaengigNeu = (lesen) => [...new Set(T15BIS_ABHAENGIG.flatMap((f) =>
  [...lesen(`supabase/migrations/${f}`).matchAll(/create or replace function public\.([a-z0-9_]+)\(/g)].map((m) => m[1])))];

/** Le texte entre `as $$` et `$$;` de la PREMIÈRE définition de `public.<name>(` dans un fichier de migration (= prosrc). */
export function koerperAus(sql, name) {
  const a = sql.indexOf(`create or replace function public.${name}(`);
  if (a < 0) return null;
  const b = sql.indexOf("as $$", a) + "as $$".length;
  return sql.slice(b, sql.indexOf("$$;", b));
}

/** L'aller-retour de l'inverse d'une règle : les inverses du lot À REBOURS jusqu'à elle (la dernière règle d'abord), puis
 *  ses migrations et celles d'après, dans l'ordre. `lesen(f)` lit un fichier du dépôt. Rend le corps de netz_plan_server_fakten
 *  attendu après les inverses (celui de la migration d'avant). */
export function rundgang(regel, lesen) {
  const i = T15BIS_LOT.findIndex((x) => x.regel === regel);
  const ab = T15BIS_LOT.slice(i);
  return {
    inverse: [...ab].reverse().map((x) => lesen(`supabase/rollback/${x.inverse}`)),
    migration: ab.map((x) => lesen(`supabase/migrations/${x.migration}`)),
    neu: ab.flatMap((x) => x.neu),
    fakten_davor: koerperAus(lesen(`supabase/migrations/${T15BIS_LOT[i - 1].migration}`), "netz_plan_server_fakten"),
  };
}
