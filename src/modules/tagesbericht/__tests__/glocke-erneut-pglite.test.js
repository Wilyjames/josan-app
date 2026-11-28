// ============================================================
//  TAGESBERICHT · B · 20261128130000 — une cloche du dialogue RETIRÉE ou LUE, demandée de nouveau À L'IDENTIQUE,
//  sonne de nouveau (audit du module, 28.11.2026, lot D). Monde de la matrice RLS (droits de PRODUCTION, toutes les
//  migrations ; la nôtre jouée à part pour mesurer avant / après), clés comme en production (tagesbericht:* « an »,
//  datenschutz « aus », glocke:keine_auferstehung_1064 « an »). Le jour de Berlin est fixé par le banc. DONNÉES INVENTÉES.
//   ① AVANT : « Braucht GF » — point posé puis retiré, nouveau point le même jour → la cloche de la GF reste retirée ;
//     Rückmeldung retirée puis réécrite → la personne n'a plus de cloche ; Antwort de même chez la GF ;
//     cloche lue au compte périmé (« 2 », un message retiré) puis un message neuf → reste lue
//   ② APRÈS : les mêmes gestes rallument la cloche (non lue ; push armé, sauf « Braucht GF » : 1re du jour puis silence,
//     et personne absente : sans push), texte daté
//     « · erneut JJ.MM. HH:MI » ; jamais un texte du rapport
//   ③ APRÈS : le chemin ordinaire au bit près (1re cloche, compte qui change, mise à jour silencieuse d'une cloche vivante)
//   ④ la migration : droits (service_role seul), rejouable, garde (sans B : rien posé), aucun DELETE
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { spielen } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261128130000_tagesbericht_glocke_erneut.sql";
const MIG_TEXT = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
const SIG = "public.tagesbericht_dialog_glocke(uuid, text, text, text, text, jsonb, text, boolean)";
const GF = KONTEN.chefin.sub, ADMIN = KONTEN.master.sub, P1 = KONTEN.verwaltung.sub, P2 = KONTEN.qm.sub;
const TANK = "00000000-0000-4000-8000-0000000000a1";
const GEHEIM = "Inhalt-VERTRAULICH-17";

let db, n = 0;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const kid = () => `kennung-ge-${String(++n).padStart(4, "0")}`;
async function als(sub, sql, p) {
  await db.exec("begin");
  try {
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await db.query(sql, p)).rows[0];
    await db.exec("commit");
    return r ? Object.values(r)[0] : null;
  } catch (e) { await db.exec("rollback"); throw e; }
}
const heute = (d) => q("select set_config('tb.heute', $1, false)", [d]);
const glocke = async (an, quelle) => (await q(`select titel, text, gelesen_am, zurueckgezogen_am, push_gesendet_am, push_ergebnis
  from public.notifications where empfaenger_id = $1 and quelle_id = $2`, [an, quelle]))[0] || null;
const punkt = (wer, datum) => als(wer, "select public.tagesbericht_gf_punkt_setzen($1, null, false, null, $2)", [datum, kid()]);
const punktZurueck = (wer, id) => als(wer, "select public.tagesbericht_gf_punkt_zurueckziehen($1)", [id]);
const rm = (profil, datum, text = GEHEIM) => als(GF, "select public.tagesbericht_rueckmeldung_schreiben($1, $2, null, $3, null, null, $4, false)", [profil, datum, text, kid()]);
const antwort = (wer, datum) => als(wer, "select public.tagesbericht_rueckmeldung_schreiben(null, $1, null, $2, null, 'antwort', $3, false)", [datum, GEHEIM, kid()]);
const zurueck = (wer, id) => als(wer, "select public.tagesbericht_rueckmeldung_zuruecknehmen($1)", [id]);
const gelesen = (wer, profil, datum) => als(wer, "select public.tagesbericht_faden_gelesen($1, $2)", [profil, datum]);
const qGf = (datum, gf = GF) => `tb:gf:${datum}:konto:${gf}`;
const qRm = (profil, datum) => `tb:rm:${profil}:${datum}:konto:${profil}`;
const qAw = (profil, datum, gf = GF) => `tb:aw:${profil}:${datum}:konto:${gf}`;

/** Les quatre gestes, un jour donné ; rend les cloches telles qu'elles sont à la fin de chaque geste. */
async function gesten(tag) {
  await heute(tag);
  // « Braucht GF » : P1 pose, retire ; P2 pose le même jour
  const a = await punkt(P1, tag);
  await punktZurueck(P1, a.id);
  const vorher = await glocke(GF, qGf(tag));
  const b = await punkt(P2, tag);
  const gf = await glocke(GF, qGf(tag));
  await punktZurueck(P2, b.id);   // plus rien d'ouvert : le jour suivant part de zéro
  // Rückmeldung : la GF écrit, retire, réécrit
  const r1 = await rm(P1, tag);
  await zurueck(GF, r1.id);
  await rm(P1, tag);
  const rueck = await glocke(P1, qRm(P1, tag));
  // Antwort : P1 répond, retire, répond
  const w1 = await antwort(P1, tag);
  await zurueck(P1, w1.id);
  await antwort(P1, tag);
  const aw = await glocke(GF, qAw(P1, tag));
  // lue au compte périmé : deux messages, P2 lit, la GF en retire un (la cloche garde « 2 »), puis en écrit un
  const s1 = await rm(P2, tag);
  await rm(P2, tag);
  await gelesen(P2, null, tag);
  await zurueck(GF, s1.id);
  await rm(P2, tag);
  const lue = await glocke(P2, qRm(P2, tag));
  return { vorher, gf, rueck, aw, lue };
}

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  const schl = Object.fromEntries(["modul", "dialog", "ziele", "zielgespraech", "kompakt", "vertretung", "uebergabe"].map((k) => ["tagesbericht:" + k, "an"]));
  schl["tagesbericht:datenschutz"] = "aus";
  schl["glocke:keine_auferstehung_1064"] = "an";
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(schl)]);
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), '')::date, (now() at time zone 'Europe/Berlin')::date) $$;`);
  await db.exec(`insert into public.tagesbericht_funktionen (id, name, position) values ('tank', 'Tank', 1);
    insert into public.tagesbericht_themen (id, funktion_id, titel, position, gueltig_ab) values ('${TANK}', 'tank', 'Tankbelege', 1, '2026-01-01');
    insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values
      ('00000000-0000-4000-8000-0000000000c1', '${P1}', 'tank', 'haupt', '2026-01-01'),
      ('00000000-0000-4000-8000-0000000000c2', '${P2}', 'tank', 'vertretung', '2026-01-01');`);
}, 600000);

describe("20261128130000 · cloche du dialogue revenue à l'identique", () => {
  it("① AVANT : retirée ou lue, la même cloche ne revient pas — personne n'est averti du fait neuf", async () => {
    expect(await q("select to_regprocedure($1) is not null da", [SIG])).toEqual([{ da: true }]);
    const g = await gesten("2026-11-17");
    expect(g.vorher.zurueckgezogen_am).not.toBeNull();
    expect(g.gf.zurueckgezogen_am).not.toBeNull();       // un point ouvert, aucune cloche vivante chez la GF
    expect(g.rueck.zurueckgezogen_am).not.toBeNull();    // une Rückmeldung active, la personne sans cloche
    expect(g.aw.zurueckgezogen_am).not.toBeNull();       // une Antwort active, la GF sans cloche
    expect(g.lue.gelesen_am).not.toBeNull();             // un message neuf, la cloche reste « lue »
  });

  it("② APRÈS : les mêmes gestes rallument la cloche, datée, non lue, push armé ; jamais un texte du rapport", async () => {
    await spielen(db, MIG);
    const g = await gesten("2026-11-18");
    for (const x of [g.gf, g.rueck, g.aw, g.lue]) {
      expect(x).toMatchObject({ zurueckgezogen_am: null, gelesen_am: null });
      expect(x.text).toMatch(/ · erneut \d\d\.\d\d\. \d\d:\d\d$/);
      expect(x.text).not.toContain(GEHEIM);
    }
    for (const x of [g.rueck, g.aw, g.lue]) expect(x).toMatchObject({ push_gesendet_am: null, push_ergebnis: null });
    // « Braucht GF » : décision TB.2 « première cloche du jour puis silence » — la cloche du jour revit, sans 2e push
    expect(g.gf.push_ergebnis).toBe("vor_start");
    expect(g.gf.titel).toBe("Tagesbericht: 1 Punkt für die GF");
    expect(g.gf.text).toMatch(/^Im Tagesbericht öffnen\. · erneut /);
    expect(g.rueck.text).toMatch(/^1 Nachricht der Geschäftsführung — im Tagesbericht öffnen\. · erneut /);
    expect(g.aw.text).toMatch(/^1 Antwort — im Tagesbericht öffnen\. · erneut /);
    expect(g.lue.text).toMatch(/^2 Nachrichten der Geschäftsführung — im Tagesbericht öffnen\. · erneut /);
    // l'Administrator ne reçoit toujours rien
    expect(await q("select count(*)::int n from public.notifications where empfaenger_id = $1 and quelle_id like 'tb:%'", [ADMIN])).toEqual([{ n: 0 }]);
  });

  it("② APRÈS : personne absente du jour (son Tagesbericht « krank ») → rallumée SANS push", async () => {
    const tag = "2026-11-19";
    await heute(tag);
    await als(P1, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, null)", [tag, JSON.stringify({ status: "krank", eintraege: [] })]);
    const r1 = await rm(P1, tag);
    await zurueck(GF, r1.id);
    await rm(P1, tag);
    const g = await glocke(P1, qRm(P1, tag));
    expect(g).toMatchObject({ zurueckgezogen_am: null, gelesen_am: null, push_ergebnis: "vor_start" });
    expect(g.text).toMatch(/ · erneut /);
  });

  it("③ APRÈS : le chemin ordinaire ne change pas (1re cloche, compte qui change, cloche vivante tenue sans push)", async () => {
    const tag = "2026-11-20";
    await heute(tag);
    await rm(P2, tag);
    const eins = await glocke(P2, qRm(P2, tag));
    expect(eins).toMatchObject({ text: "1 Nachricht der Geschäftsführung — im Tagesbericht öffnen.", push_gesendet_am: null, push_ergebnis: null });
    await rm(P2, tag);
    const zwei = await glocke(P2, qRm(P2, tag));
    expect(zwei).toMatchObject({ text: "2 Nachrichten der Geschäftsführung — im Tagesbericht öffnen.", push_ergebnis: "vor_start" });
    await gelesen(P2, null, tag);
    await rm(P2, tag);   // lue, puis un fait neuf au compte neuf : sans marque, push réarmé
    expect(await glocke(P2, qRm(P2, tag))).toMatchObject({ text: "3 Nachrichten der Geschäftsführung — im Tagesbericht öffnen.",
      gelesen_am: null, push_gesendet_am: null, push_ergebnis: null });
    expect((await als(GF, "select public.tagesbericht_gf_punkte_offen()")).punkte).toEqual([]);
    const a = await punkt(P1, tag);
    await punkt(P2, tag);
    expect(await glocke(GF, qGf(tag))).toMatchObject({ titel: "Tagesbericht: 2 Punkte für die GF", text: "Im Tagesbericht öffnen.", push_ergebnis: "vor_start" });
    await punktZurueck(P1, a.id);
    expect(await glocke(GF, qGf(tag))).toMatchObject({ titel: "Tagesbericht: 1 Punkt für die GF", text: "Im Tagesbericht öffnen.", zurueckgezogen_am: null });
  });

  it("④ la migration : droits identiques, rejouable, garde sans B, aucun DELETE ni droit neuf", async () => {
    const droits = async () => q(`select r.rolname, has_function_privilege(r.rolname, to_regprocedure($1), 'execute') x
      from pg_roles r where r.rolname in ('anon', 'authenticated', 'service_role', 'public') order by 1`, [SIG]);
    expect(await droits()).toEqual([{ rolname: "anon", x: false }, { rolname: "authenticated", x: false }, { rolname: "service_role", x: true }]);
    const vorher = (await q("select md5(prosrc) m from pg_proc where oid = to_regprocedure($1)", [SIG]))[0].m;
    await spielen(db, MIG);
    expect((await q("select md5(prosrc) m from pg_proc where oid = to_regprocedure($1)", [SIG]))[0].m).toBe(vorher);
    expect(await droits()).toEqual([{ rolname: "anon", x: false }, { rolname: "authenticated", x: false }, { rolname: "service_role", x: true }]);
    const leer = new PGlite();
    await leer.exec(MIG_TEXT);
    expect((await leer.query("select count(*)::int n from pg_proc where proname = 'tagesbericht_dialog_glocke'")).rows).toEqual([{ n: 0 }]);
    await leer.close();
    const code = MIG_TEXT.replace(/^\s*--.*$/gm, "");
    expect(code).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(code).not.toMatch(/grant\s+execute[^;]*to\s+(authenticated|anon|public)/i);
    expect(code).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
  });
});
