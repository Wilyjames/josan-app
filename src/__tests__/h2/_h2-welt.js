// ============================================================
//  LOT H2 (03.11.2026) — die Welt der H2-Bänke : Basis ohne die genannten
//  Migrationen, 16 Rollen + Mitarbeiter (Hans H2-Bank) + Mitarbeiter mit
//  250-Zeichen-Namen + Konto ohne Profil, N Zeilen event_log (ERFUNDEN) —
//  Ids, Namen in Varianten, Bezüge, Beträge, Richtigstellungen mit
//  "korrigiert"/"entscheidung", andere Quelle, ältere Zeilen.
// ============================================================
import { r32Base } from "../w4/_r32.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

export const ROLLEN = ROLLEN_16.map(([r]) => r);
const uid = (i) => `00000000-0000-4000-8000-0000000a2${String(i).padStart(3, "0")}`;
export const SUB = Object.fromEntries(ROLLEN.map((r, i) => [r, uid(i)]));
SUB.ma_lang = uid(40);
SUB.ohne_profil = uid(41);
export const KONTEN = [...ROLLEN, "ma_lang", "ohne_profil"];
export const DOM = ["plan", "durchfuehrung", "zeitbefund", "lohn", "kraftstoff", "notifications", "system", "material", "ln", "antraege", "quartal"];
export const LANG = "Lang " + "n".repeat(245);
export const N = 9000;

export async function h2Welt(ohne) {
  // droits-fuites B2 (20261106120500) greffe le masquage médical sur verlauf_seite / verlauf_zu_refs APRÈS H2 :
  // dans ce monde, H2 se rejoue sur la fassung d'avant elle — sans B2, que H2 ne connaît pas (sa garde md5).
  const db = await r32Base({ ohne: [...(ohne || []), "20261106120500_droits_fuites_b2_verwaltung_medizin.sql", "20261106140300_glocke_meldungen_zwei_masken.sql",
    // train 32b (A.mig) : rev-verlauf n° 26 greffe sur B2 (verlauf_med_verdeckt à 4 arguments, verlauf_seite masquée) — hors du monde H2 avec elle
    "20261111304000_rev_verlauf_h1_lohnsatz_maske_helfer.sql", "20261111304100_rev_verlauf_h2_korrektur_medizin.sql", "20261111304200_rev_verlauf_h5_direkt_lesen.sql", "20261111304300_rev_verlauf_seite_maske.sql", "20261113432720_m2_rechte_je_konto.sql", "20261223520300_verlauf_personendaten_ohne_wert_1223.sql",
    // 20261223149100 (Leitwerk, alles lesen) greffe une ligne sur verlauf_seite APRÈS H2 (garde md5) ; 20261223659100 a besoin d'elle
    "20261223149100_planspiel_alles_lesen_1_1223.sql", "20261223659100_planspiel_alles_lesen_schluessel_1223.sql"] });   // Q6 (420700) greffe authorize APRÈS H2 (garde md5) ; aucune des 68 domaines du Verlauf ne porte baustellen.adresse_bearbeiten, le seul droit de la greffe
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  for (const [i, r] of ROLLEN.entries()) {
    const ma = r === "mitarbeiter";
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [uid(i), `${r}.h2@test`]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, $2, $3, $4, $5) on conflict (id) do nothing",
      [uid(i), `${r}.h2@test`, ma ? "mitarbeiter" : "disposition", ma ? null : ROLLE_ZU_DROLE[r], ma ? "ma-h2" : null]);
  }
  await db.query("insert into public.mitarbeiter (source_key, name) values ('ma:ma-h2', 'Hans H2-Bank'), ('ma:ma-lang', $1)", [LANG]);
  await db.query("insert into auth.users (id, email) values ($1, 'lang.h2@test'), ($2, 'ohne.h2@test') on conflict do nothing", [SUB.ma_lang, SUB.ohne_profil]);
  await db.query("insert into public.profiles (id, email, role, mitarbeiter_id) values ($1, 'lang.h2@test', 'mitarbeiter', 'ma-lang')", [SUB.ma_lang]);
  const maUuid = (await q("select id::text i from public.mitarbeiter where source_key = 'ma:ma-h2'"))[0].i;
  // N Zeilen : 18 Akteure (auch ohne), 11 Domänen (+ domaene_roh), Rollen mit Leerzeichen, ältere Zeilen,
  // andere Quelle, ohne payload-id ; details : Ids, Namen in Varianten (Groß/Leerzeichen), Zahl, Objekt,
  // Array, Skalar, 300 Zeichen, Präfix des langen Namens, Beträge.
  await db.query(`
    insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, payload, demo, quelle_key)
    select now() - (case when g % 23 = 0 then interval '20 days' else interval '0' end) - g * interval '80 seconds',
           'h2.test', (${JSON.stringify(DOM).replace(/"/g, "'").replace("[", "array[")})[1 + g % 11],
           case when g % 97 = 0 then 'eintrag_richtiggestellt' when g % 41 = 0 then 'buero_kondition' else 'h2_test' end,
           case when g % 13 = 0 then null
                when g % 997 = 0 then '${SUB.mitarbeiter}'::uuid
                when g % 1009 = 0 then '${SUB.ohne_profil}'::uuid
                when g % 1013 = 0 then '${SUB.ma_lang}'::uuid
                else ('00000000-0000-4000-8000-0000000a2' || lpad((g % 15)::text, 3, '0'))::uuid end,  -- 15 = Mitarbeiter : nur oben
           'Bank ' || g % 16,
           case when g % 37 = 0 then ' ' || (${JSON.stringify(ROLLEN).replace(/"/g, "'").replace("[", "array[")})[1 + (g + 3) % 16] || ' '
                when g % 43 = 0 then 'nur-domaene'
                else (${JSON.stringify(ROLLEN).replace(/"/g, "'").replace("[", "array[")})[1 + (g * 7) % 16] end,
           case when g % 97 = 0 then '{"korrigiert": "h2-' || (g * 7 % ${N}) || '", "entscheidung": "ent-' || g % 5 || '"}'
                when g % 17 = 0 then null when g % 401 = 0 then 'ma:ma-h2' when g % 409 = 0 then 'ma-h2'
                when g % 419 = 0 then 'ma:ma-lang' when g % 11 = 0 then 'ma:' || g % 16 else 'ref-' || g % 40 end,
           '{"fixgehalt": 3000, "x": 1}', 'n',
           jsonb_strip_nulls(jsonb_build_object(
             'id', case when g % 19 = 0 then null else 'h2-' || g end,
             'domaene_roh', case when g % 29 = 0 then 'roh-' || (${JSON.stringify(DOM).replace(/"/g, "'").replace("[", "array[")})[1 + g % 11] end,
             'details', case
               when g % 194 = 0 then jsonb_build_object('wer', 'Hans H2-Bank')
               when g % 503 = 0 then jsonb_build_object('wer', '  hans H2-BANK ', 'abweichungCent', 120)
               when g % 509 = 0 then jsonb_build_object('fahrer', 'ma-h2')
               when g % 521 = 0 then jsonb_build_object('name', '${maUuid}', 'satzCentProStunde', 1500)
               when g % 523 = 0 then jsonb_build_object('mitarbeiter', 'ma:ma-h2')
               when g % 53 = 0 then jsonb_build_object('empfaenger', 5, 'person', jsonb_build_object('x', 1))
               when g % 61 = 0 then jsonb_build_array(jsonb_build_object('maId', 'ma-h2', 'abweichungCent', 3))
               when g % 67 = 0 then to_jsonb('ma-h2'::text)
               when g % 71 = 0 then jsonb_build_object('name', repeat('x', 300))
               when g % 73 = 0 then jsonb_build_object('name', left('${LANG}', 220) || 'zz')
               when g % 79 = 0 then jsonb_build_object('mitarbeiterId', '  ')
               when g % 83 = 0 then jsonb_build_object('person', '${LANG}')
               else jsonb_build_object('wer', 'Bank Person', 'text', 'x') end)),
           false, case when g % 31 = 0 then 'andere' else 'verlauf' end
      from generate_series(1, ${N}) g`);
  return db;
}

/** Als Konto wer (Claims + Rolle authenticated) fn ausführen. */
export async function als(db, wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: SUB[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
