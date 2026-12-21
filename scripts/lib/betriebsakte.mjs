// =============================================================================
// scripts/lib/betriebsakte.mjs — LES ACTES D'EXPLOITATION DE LA PRODUCTION, rejoués dans la reconstruction de m02
// (C17, 17.12.2026). Lecture seule pour toute base réelle : ce module n'agit que sur la base PGlite reconstruite.
//
// POURQUOI. La référence (supabase/baseline/manifest-produktion.json, relevé de la prod par
// `node scripts/db-manifest.mjs produktion --schreiben`) porte, en plus des migrations, l'effet de gestes d'exploitation
// que les migrations NOMMENT mais ne jouent pas (leurs fonctions existent ; la prod les a appelées). Sans eux, la
// reconstruction diffère de la prod sur 50 lignes ; avec eux, joués dans l'ORDRE de la prod, sur 0 (mesure C17 : relevé du
// 17.12 contre la reconstruction + ces deux actes → 0 écart hors « akzeptiert », 0 ligne acceptée en plus).
// Un acte n'est pas une acceptation : c'est le même geste, rejoué, et son effet est comparé ligne à ligne comme le reste.
//
// Chaque acte : `vor` = la première migration que la prod a reçue APRÈS lui (l'acte est joué juste avant elle).
//  ① e42_40 scharf + konto_gueltig_sperre_setzen(true) — la porte « compte désactivé » est armée en prod (265 policies
//    konto_gueltig_sperre au relevé du 25.11 ; docs/schalter/konto-gueltig.md). 20261213210000 (Q7) appelle ensuite
//    konto_gueltig_sperre_nachziehen(), qui ne pose la policy que porte armée : en prod elle l'a posée sur 15 tables nées
//    depuis (kraftstoff_beleg_*, ln_mail_*, psa_ausgaben, rechte_je_konto, vertrag_kontingent_freigaben,
//    client_fehler_zaehler).
//  ② jumeau_nr_filter_setzen(true) — fonction de 20261217200700 (« REPRISE l'appelle ») : les 34 filtres « [1-8] » et la
//    contrainte de netz_schritt_steuerung_versionen passent à 1–40. La prod l'a fait AVANT 20261217410100 : le corps renommé
//    zwilling_ablauf_kontrolle_c14roh porte déjà 1–40 au relevé. La clé concept:jumeau_ablaeufe_1216 est allumée le temps
//    du geste puis retirée (app_config n'est pas dans le manifeste).
//  ③ konto_gueltig_sperre_nachziehen() — rejouée à la main par la coordination, en staging et en prod, le 17.12 après le
//    constat C17 : 6 tables nées après Q7 (geld_autopilot_verlauf, geld_lexoffice_einspruch/_frist/_hinweis,
//    kraftstoff_lexoffice_kategorien, n3_prognose_ist) reçoivent la policy. Joué avant 20261217420000 (C19), qui rend
//    ce rejeu automatique sous sa clé.
// Un acte dont la fonction manque (monde partiel) est sauté sans erreur : la comparaison montre alors l'écart, honnêtement.
// =============================================================================

export const BETRIEBSAKTE = Object.freeze([
  Object.freeze({
    name: "e42_40 scharf + konto_gueltig_sperre_setzen(true)",
    vor: "20261213210000",
    braucht: "public.konto_gueltig_sperre_setzen(boolean)",
    sql: ["update public.app_state_c15_schalter set scharf = true where tuer = 'e42_40'",
      "select public.konto_gueltig_sperre_setzen(true)"],
  }),
  Object.freeze({
    name: "jumeau_nr_filter_setzen(true)",
    vor: "20261217410100",
    braucht: "public.jumeau_nr_filter_setzen(boolean)",
    sql: [`insert into public.app_config (key, value) values ('read_from', '{"concept:jumeau_ablaeufe_1216":"an"}'::jsonb)
             on conflict (key) do update set value = public.app_config.value || excluded.value`,
      "select public.jumeau_nr_filter_setzen(true)",
      "update public.app_config set value = value - 'concept:jumeau_ablaeufe_1216' where key = 'read_from'"],
  }),
  Object.freeze({
    name: "konto_gueltig_sperre_nachziehen() (C17 → C19)",
    vor: "20261217420000",
    braucht: "public.konto_gueltig_sperre_nachziehen()",
    sql: ["select public.konto_gueltig_sperre_nachziehen()"],
  }),
]);

const GESPIELT = new WeakMap();

/** Avant de jouer la migration `datei` : chaque acte encore dû dont `vor` <= cette version. Rend les noms joués. */
export async function betriebsakteVor(db, datei) {
  const v = String(datei).split("_")[0];
  const fait = GESPIELT.get(db) || new Set();
  GESPIELT.set(db, fait);
  const out = [];
  for (const a of BETRIEBSAKTE) {
    if (fait.has(a.name) || v < a.vor) continue;
    fait.add(a.name);
    const da = (await db.query("select to_regprocedure($1) is not null x", [a.braucht])).rows[0].x;
    if (!da) continue;
    for (const s of a.sql) await db.query(s);
    out.push(a.name);
  }
  return out;
}
