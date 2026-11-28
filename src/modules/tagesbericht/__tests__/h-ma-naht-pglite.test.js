// ============================================================
//  TAGESBERICHT · AUDIT H (28.11.2026) — LA COUTURE AVEC LES COMPTES MITARBEITER.
//  Monde de la matrice RLS (toutes les migrations, droits de PRODUCTION), clés tagesbericht:* comme en prod
//  (toutes « an », datenschutz « aus ») puis datenschutz « an ». DONNÉES INVENTÉES.
//   ① chaque RPC tagesbericht_* ouverte à `authenticated` (énumérée depuis le catalogue, aucune liste à la main)
//     refuse un compte Mitarbeiter (42501), arguments nuls comme arguments plausibles — y compris un Mitarbeiter
//     qui porterait par erreur drole/droles d'un profil Dispo (master, chefin, teamleiter) ; les deux juges du
//     bucket (anhang_lesbar / anhang_ablegbar) rendent faux ; RIEN n'est écrit (tables du module, notifications) ;
//   ② un compte Dispo relié à une fiche (mitarbeiter_id : « le MA qui est aussi Teamleiter ») est un compte
//     bureau comme un autre : il écrit SON jour ; le compte Mitarbeiter de la même personne n'entre pas ;
//   ③ ce que le module dépose dans l'état partagé (state:koordination : Auftrag, étape d'Ablauf ; state:ketten :
//     dossier funktion_folge) ne se lit pas depuis une session Mitarbeiter (lecture directe de app_state).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const uid = (i) => `00000000-0000-4000-8000-0000117000${String(i).padStart(2, "0")}`;
// Des Mitarbeiter hors norme (données inventées) : un drole/droles de bureau posé par erreur sur un compte MA.
const EXTRA = Object.freeze({
  ma_master: { sub: uid(1), role: "mitarbeiter", drole: "master", droles: ["master", "chefin"], maId: "ma-x1" },
  ma_tl:     { sub: uid(2), role: "mitarbeiter", drole: "teamleiter", droles: ["teamleiter"], maId: "ma-x2" },
  // la même personne : un compte Dispo (Teamleiter) relié à SA fiche, et son ancien compte Mitarbeiter
  tl_dispo:  { sub: uid(3), role: "disposition", drole: "teamleiter", droles: ["teamleiter"], maId: "ma-x3" },
  tl_ma:     { sub: uid(4), role: "mitarbeiter", maId: "ma-x3" },
});
const MA_KONTEN = ["ma", "ma2", "ma_master", "ma_tl", "tl_ma"];
const sub = (k) => (EXTRA[k] || KONTEN[k]).sub;
const F = { thema: uid(11), thema_tl: uid(12), zuo: uid(21), zuo_v: uid(22), zuo_tl: uid(23) };

let db, H;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const tag = (n) => { const d = new Date(H + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** fn dans la session REST de `wer` (authenticated), dans la transaction en cours (set local). */
async function sitzung(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: sub(wer), role: "authenticated" })]);
  await db.exec("set local role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); }
}
/** Un appel sous savepoint : { ok, wert } | { code }. */
async function ruf(sql, p) {
  await db.exec("savepoint h");
  try { const r = await db.query(sql, p); await db.exec("release savepoint h"); return { ok: true, wert: r.rows[0] ? Object.values(r.rows[0])[0] : null }; } catch (e) { await db.exec("rollback to savepoint h"); return { code: e.code || String(e.message) }; }
}
const alsRpc = async (wer, sql, p) => { await db.exec("begin"); try { return await sitzung(wer, () => ruf(sql, p)); } finally { await db.exec("commit"); } };

async function schalter(werte) {
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`, [JSON.stringify(werte)]);
}
const PROD_SCHALTER = Object.fromEntries(["modul", "josan", "ziele", "ablauf", "anhang", "design", "dialog", "diktat", "lernen", "vorrat",
  "auftrag", "fristen", "kompakt", "schnell", "signale", "rueckgabe", "uebergabe", "ungedeckt", "vorschlag", "erinnerung", "vertretung",
  "vorrat_ruhe", "diktat_online", "zielgespraech", "uebergabe_quittung", "datenschutz_angaben", "zielgespraech_termin"].map((k) => [`tagesbericht:${k}`, "an"]));

/** Les compteurs de toutes les tables du module, plus les avis. */
async function zaehler() {
  const ts = (await q("select tablename t from pg_tables where schemaname = 'public' and (tablename like 'tagesbericht\\_%' or tablename = 'notifications') order by 1")).map((x) => x.t);
  const out = {};
  for (const t of ts) out[t] = (await q(`select count(*)::int n from public.${t}`))[0].n;
  return out;
}

beforeAll(async () => {
  db = await weltAufbauen();
  for (const [name, k] of Object.entries(EXTRA)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${name}@h-naht.test`]);
    await db.query("insert into public.profiles (id, email, role, drole, droles, mitarbeiter_id, aktiv) values ($1, $2, $3, $4, $5, $6, true)",
      [k.sub, `${name}@h-naht.test`, k.role, k.drole || null, k.droles || [], k.maId || null]);
  }
  await schalter({ ...PROD_SCHALTER, "tagesbericht:datenschutz": "aus" });
  H = (await q("select public.tagesbericht_heute()::text h"))[0].h;
  // le monde du bureau : une fonction tenue par la Verwaltung (haupt), remplacée par QM ; une seconde par le Teamleiter relié
  const ops = [
    { art: "funktion", id: "verw", name: "Verwaltung", position: 1 },
    { art: "funktion", id: "tl", name: "Teamleitung", position: 2 },
    { art: "thema", id: F.thema, funktion_id: "verw", titel: "Post", position: 1, gueltig_ab: tag(-30) },
    { art: "thema", id: F.thema_tl, funktion_id: "tl", titel: "Einsätze", position: 1, gueltig_ab: tag(-30) },
    { art: "zuordnung", id: F.zuo, profil_id: KONTEN.verwaltung.sub, funktion_id: "verw", rolle: "haupt", gueltig_ab: tag(-30) },
    { art: "zuordnung", id: F.zuo_v, profil_id: KONTEN.qm.sub, funktion_id: "verw", rolle: "vertretung", gueltig_ab: tag(-30) },
    { art: "zuordnung", id: F.zuo_tl, profil_id: EXTRA.tl_dispo.sub, funktion_id: "tl", rolle: "haupt", gueltig_ab: tag(-30) },
  ];
  const r = await alsRpc("chefin", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
  expect(r.ok, JSON.stringify(r)).toBe(true);
  const w = await alsRpc("verwaltung", "select public.tagesbericht_tag_schreiben($1, $2::jsonb, null) r",
    [tag(0), JSON.stringify({ status: "buero", eintraege: [{ thema_id: F.thema, erledigt: "Post erledigt", geplant: "Ablage" }] })]);
  expect(w.ok, JSON.stringify(w)).toBe(true);
  // ce que le module dépose dans l'état partagé (forme des todos du module, contenu inventé)
  await db.exec("set session_replication_role = replica");
  await db.query(`insert into public.app_state (key, value, updated_at) values ('state:koordination', $1, now()), ('state:ketten', $2, now())
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ todos: [
      { id: "auftrag-h1", titel: "Auftrag an Verwaltung", besitzerRolle: "verwaltung", refTabelle: "tagesbericht_auftraege", refId: "auftrag-h1", status: "zugewiesen" },
      { id: "kette:funktion_folge:h:folge_1", titel: "Schritt eins", besitzerId: KONTEN.verwaltung.sub, refTabelle: "ketten", refId: "funktion_folge:h", status: "zugewiesen" }] }),
    JSON.stringify([{ id: "funktion_folge:h", kette: "funktion_folge", kontext: { folge: { modell: { name: "Ablauf H" }, schritte: [{ nr: 1, funktion_id: "verw", titel: "Schritt eins" }] } } }])]);
  await db.exec("set session_replication_role = origin");
}, 600_000);
afterAll(async () => { await db?.close(); });

/** Les RPC du module ouvertes à `authenticated`, d'après le catalogue. */
async function offeneRpc() {
  return (await q(`select p.proname n, pg_get_function_identity_arguments(p.oid) a,
                          coalesce((select array_agg(format_type(t, null) order by o) from unnest(p.proargtypes) with ordinality u(t, o)), '{}') typen
                     from pg_proc p join pg_namespace s on s.oid = p.pronamespace
                    where s.nspname = 'public' and p.proname like 'tagesbericht\\_%'
                      and has_function_privilege('authenticated', p.oid, 'execute') order by 1, 2`));
}
const RICHTER = new Set(["tagesbericht_anhang_lesbar", "tagesbericht_anhang_ablegbar"]);

describe("Audit H · la couture Tagesbericht ↔ comptes Mitarbeiter", () => {
  for (const datenschutz of ["aus", "an"]) {
    it(`① toute RPC tagesbericht_* refuse un Mitarbeiter (datenschutz ${datenschutz}), rien n'est écrit`, async () => {
      await schalter({ "tagesbericht:datenschutz": datenschutz });
      const rpcs = await offeneRpc();
      expect(rpcs.length).toBeGreaterThan(60);
      const vorher = await zaehler();
      const abweichend = [];
      await db.exec("begin");
      try {
        for (const wer of MA_KONTEN) {
          await sitzung(wer, async () => {
            for (const f of rpcs) {
              const args = f.typen.map((t) => `null::${t}`).join(", ");
              const r = await ruf(`select public.${f.n}(${args}) r`);
              const gut = RICHTER.has(f.n) ? r.ok && r.wert === false : r.code === "42501";
              if (!gut) abweichend.push(`${wer} ${f.n}(${f.a}) → ${JSON.stringify(r).slice(0, 160)}`);
            }
            // arguments plausibles pour les lectures qui visent une personne ou une période
            const plausibel = [
              ["select public.tagesbericht_lesen(null, $1, $2) r", [tag(-7), tag(0)]],
              ["select public.tagesbericht_lesen($3, $1, $2) r", [tag(-7), tag(0), KONTEN.verwaltung.sub]],
              ["select public.tagesbericht_team($1, $2) r", [tag(-7), tag(0)]],
              ["select public.tagesbericht_dialog_lesen($3, $1, $2) r", [tag(-7), tag(0), KONTEN.verwaltung.sub]],
              ["select public.tagesbericht_anhaenge_lesen($3, $1, $2) r", [tag(-7), tag(0), KONTEN.verwaltung.sub]],
              ["select public.tagesbericht_vertretung_lesen($1, $2) r", [tag(-7), tag(0)]],
              ["select public.tagesbericht_stand($1, $2) r", [tag(-7), tag(0)]],
              ["select public.tagesbericht_auskunft(1) r", []],
              ["select public.tagesbericht_zielgespraech_lesen($1) r", [KONTEN.verwaltung.sub]],
              ["select public.tagesbericht_tag_schreiben($1, $2::jsonb, null) r", [tag(0), JSON.stringify({ status: "buero" })]],
              ["select public.tagesbericht_ablauf_empfaenger('verw', $1) r", [tag(0)]],
            ];
            for (const [sql, p] of plausibel) {
              const r = await ruf(sql, p);
              if (r.code !== "42501") abweichend.push(`${wer} ${sql} → ${JSON.stringify(r).slice(0, 160)}`);
            }
          });
        }
        expect(abweichend, abweichend.join("\n")).toEqual([]);
        expect(await zaehler(), "aucune ligne écrite par une session Mitarbeiter").toEqual(vorher);
      } finally { await db.exec("rollback"); }
    }, 300_000);
  }

  it("② le Teamleiter relié à sa fiche (compte Dispo) écrit SON jour ; son compte Mitarbeiter n'entre pas", async () => {
    await schalter({ "tagesbericht:datenschutz": "aus" });
    const w = await alsRpc("tl_dispo", "select public.tagesbericht_tag_schreiben($1, $2::jsonb, null) r",
      [tag(0), JSON.stringify({ status: "einsatz", eintraege: [{ thema_id: F.thema_tl, erledigt: "Einsatz begleitet" }] })]);
    expect(w.ok, JSON.stringify(w)).toBe(true);
    const l = await alsRpc("tl_dispo", "select public.tagesbericht_lesen(null, $1, $2) r", [tag(0), tag(0)]);
    expect(l.wert.profil_id).toBe(EXTRA.tl_dispo.sub);
    expect(l.wert.tage.map((g) => g.datum)).toEqual([tag(0)]);
    expect((await alsRpc("tl_ma", "select public.tagesbericht_lesen(null, $1, $2) r", [tag(0), tag(0)])).code).toBe("42501");
    expect((await alsRpc("tl_ma", "select public.tagesbericht_lesen($3, $1, $2) r", [tag(0), tag(0), EXTRA.tl_dispo.sub])).code).toBe("42501");
  });

  it("③ l'état partagé du module (Auftrag, étape d'Ablauf, dossier funktion_folge) ne se lit pas d'une session Mitarbeiter", async () => {
    const fuer = [];
    for (const wer of MA_KONTEN) {
      const r = await alsRpc(wer, "select coalesce(jsonb_agg(a.key order by a.key), '[]'::jsonb) r from public.app_state a where a.key in ('state:koordination', 'state:ketten')");
      if (!(r.ok && Array.isArray(r.wert) && r.wert.length === 0) && r.code !== "42501") fuer.push(`${wer} → ${JSON.stringify(r).slice(0, 200)}`);
    }
    expect(fuer, fuer.join("\n")).toEqual([]);
    // témoin : la Verwaltung (Dispo) les lit
    const v = await alsRpc("verwaltung", "select coalesce(jsonb_agg(a.key order by a.key), '[]'::jsonb) r from public.app_state a where a.key in ('state:koordination', 'state:ketten')");
    expect(v.ok && v.wert.length, JSON.stringify(v)).toBe(2);
  });
});
