// ============================================================
//  TAGESBERICHT · HOTFIX TB-28 (28.11.2026) sous un vrai Postgres (PGlite), monde aux droits de PRODUCTION
//  (src/__tests__/m2-s-droits/_welt.js : toutes les migrations, rollenrechte-produktion.json). DONNÉES INVENTÉES.
//   A · hypothèse (b) du point 3 : un jour créé d'avance par l'import « classeur » (version 1) + un client qui l'avait lu
//       AVANT (version null) → PT409 (« Ein anderes Gerät war schneller ») : la frappe n'est JAMAIS écrite en silence ;
//       relu (version 1) → écrite, et la Chefin la voit (tagesbericht_team n_erledigt). Le mécanisme est sain ; en prod
//       un tel refus serait un « POST | 409 | …/rpc/tagesbericht_tag_schreiben » (aucun du 26 au 28.11).
//   B · « saisi » côté serveur : un statut de travail SEUL n'est saisi nulle part (tag_erfasst, Stand, team n_*) ;
//       Urlaub / Krank / Frei comptent sans texte, Feiertag sort du Soll.
//   C · 20261128430000 (clé tagesbericht:auto_erinnerung_1128) :
//       ① ROUGE sans la migration : la fonction du job n'existe pas ;
//       ② clé AUS : le job rend { lauf: 'aus' } et n'écrit RIEN (notifications identiques), le déclencheur non plus ;
//       ③ clé AN, passage 08:30 (« morgen ») : UNE cloche par personne qui écrit, les dates = EXACTEMENT les jours offen du
//          Stand dans les 10 jours ouvrés précédents (statut seul compris), jamais aujourd'hui ; aucun texte du rapport,
//          jamais « krank » ; cible Mein Tagesbericht. MA bureau, QM, Administrator : oui ; GF, compte inactif : jamais ;
//       ④ passage 16:00 (« nachmittag ») : aujourd'hui en plus s'il est dû et non saisi ; la MÊME ligne (jamais en double) ;
//          rejeu identique : rien ; lue puis rejouée : elle sonne de nouveau (« erneut ») ;
//       ⑤ la personne remplit : la cloche suit (dates restantes), puis se RETIRE dès que plus rien n'est ouvert ;
//       ⑥ week-end / férié : rien ; heure hors passage : rien ; un compte devenu inactif : sa cloche est retirée ;
//       ⑦ droits : authenticated ne peut appeler aucune fonction neuve (42501) ; SECURITY DEFINER, search_path '' ;
//          ② (jour dû) = tagesbericht_soll_tage jour par jour ; aucune paie ; inverse puis re-aller.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const ROOT = process.cwd();
const MIG = "20261128430000_tagesbericht_auto_erinnerung.sql";
const MIG_PFAD = path.join(ROOT, "supabase", "migrations", MIG);
const INVERSE = path.join(ROOT, "supabase", "rollback", "20261128430000_tagesbericht_auto_erinnerung_inverse.sql");
const QUELLE = "tagesbericht:auto-erinnerung";

const uid = (i) => `00000000-0000-4000-8000-0000112843${String(i).padStart(2, "0")}`;
// les comptes du monde (droits de prod) + deux personnes bureau inventées
const K = {
  gf: KONTEN.chefin, qm: KONTEN.qm, admin: KONTEN.master, inaktiv: KONTEN.inaktiv,
  ma: { sub: uid(1), email: "person-a@tbhf28.test", drole: "verwaltung", name: "Person A" },
  weg: { sub: uid(2), email: "person-b@tbhf28.test", drole: "verwaltung", name: "Person B" },
};
const T = { tank: uid(11), ln: uid(12) };

let db, H, W;   // H : le jour « aujourd'hui » des passages (le dernier jour ouvré AVANT le vrai aujourd'hui) ; W : les 10 jours ouvrés d'avant
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: K[wer].sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const code = async (p) => { try { await p; return "ok"; } catch (e) { return e.code || String(e.message || e); } };
const lies = (p) => fs.readFileSync(p, "utf8");
const spielen = (p) => db.exec(ohneSupabaseExtension(lies(p)));
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:auto_erinnerung_1128') || excluded.value`,
[JSON.stringify(werte)]);
const BASIS = { "tagesbericht:modul": "an", "tagesbericht:erinnerung": "an" };
const schreiben = (wer, datum, t, version = null) => rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [datum, JSON.stringify(t), version]);
const job = (lauf, heute = H) => eins("select public.tagesbericht_auto_erinnerung_1128($1, $2::date) r", [lauf, heute]).then((r) => r.r);
const glocken = (wer) => q(`select id, titel, text, ziel, typ, prioritaet::text prio, gelesen_am, zurueckgezogen_am from public.notifications
  where empfaenger_id = $1 and quelle_id = $2`, [K[wer].sub, QUELLE]);
const alleGlocken = () => q("select empfaenger_id::text e, text, zurueckgezogen_am is null lebt from public.notifications where quelle_id = $1 order by 1", [QUELLE]);
const notifStand = () => eins("select count(*)::int n, coalesce(md5(string_agg(id::text || coalesce(text, '') || coalesce(zurueckgezogen_am::text, ''), ',' order by id)), '') m from public.notifications");
const ddmm = (d) => `${d.slice(8, 10)}.${d.slice(5, 7)}.`;
const offenStand = async (wer, von, bis) => (await rpc("gf", "select public.tagesbericht_stand($1, $2) r", [von, bis])).personen
  .find((x) => x.profil_id === K[wer].sub)?.offen;

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [MIG] });
  for (const k of [K.ma, K.weg]) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', $3, $4, true)", [k.sub, k.email, k.drole, k.name]);
  }
  await schalter(BASIS);
  // H = le dernier jour ouvré (RP) AVANT le vrai aujourd'hui ; W = les 10 jours ouvrés qui précèdent H (croissant)
  const tage = (await q(`select d::date::text d from generate_series(public.tagesbericht_heute() - 40, public.tagesbericht_heute() - 1, interval '1 day') d
    where extract(isodow from d) < 6 and not (d::date = any (public.tagesbericht_feiertage_rp(extract(year from d)::int)))
    order by d desc limit 11`)).map((r) => r.d).reverse();
  H = tage[10]; W = tage.slice(0, 10);
  await rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "funktion", id: "ln", name: "LN", position: 2 },
    { art: "thema", id: T.tank, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.ln, funktion_id: "ln", titel: "LN schreiben", position: 1, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.ma.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.qm.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(23), profil_id: K.admin.sub, funktion_id: "ln", rolle: "vertretung", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(24), profil_id: K.weg.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
  ])]);
  // la personne A : W[0] un texte, W[1] Büro SEUL, W[2] Urlaub, W[3] Krank, W[4] Feiertag (statut), W[5] Homeoffice + texte,
  //  W[6..9] rien ; H : Büro seul. Le QM : tout rempli sauf W[9]. L'Administrator : rien.
  const txt = (s) => ({ thema_id: T.tank, erledigt: s });
  await schreiben("ma", W[0], { status: "buero", eintraege: [txt("Belege geprüft")] });
  await schreiben("ma", W[1], { status: "buero", eintraege: [] });
  await schreiben("ma", W[2], { status: "urlaub", eintraege: [] });
  await schreiben("ma", W[3], { status: "krank", eintraege: [] });
  await schreiben("ma", W[4], { status: "feiertag", eintraege: [] });
  await schreiben("ma", W[5], { status: "homeoffice", eintraege: [txt("Kasse")] });
  await schreiben("ma", H, { status: "buero", eintraege: [] });
  for (const d of W.slice(0, 9)) await schreiben("qm", d, { status: "buero", eintraege: [{ thema_id: T.ln, erledigt: "LN" }] });
}, 900_000);
afterAll(async () => { await db?.close?.(); });

describe("A · (b) un jour créé d'avance par l'import classeur, et un client qui l'avait lu avant", () => {
  it("version null → PT409 (rien n'est écrit) ; relu (version 1) → écrit, visible par la Chefin", async () => {
    const tag = W[7];
    const imp = await rpc("gf", "select public.tagesbericht_import($1, $2::jsonb) r", [K.weg.sub, JSON.stringify([{ datum: tag, status: "buero", eintraege: [] }])]);
    expect(imp.neu).toBe(1);
    const v = await eins("select version, quelle from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.weg.sub, tag]);
    expect(v).toEqual({ version: 1, quelle: "classeur" });
    const t = { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft" }] };
    expect(await code(schreiben("weg", tag, t, null))).toBe("PT409");
    expect((await eins("select count(*)::int n from public.tagesbericht_eintraege e join public.tagesbericht_tage g on g.id = e.tag_id where g.profil_id = $1 and g.datum = $2", [K.weg.sub, tag])).n).toBe(0);
    const ok = await schreiben("weg", tag, t, 1);
    expect(ok.version).toBe(2);
    const team = await rpc("gf", "select public.tagesbericht_team($1, $2) r", [tag, tag]);
    const z = team.personen.find((p) => p.profil_id === K.weg.sub).tage.find((x) => x.datum === tag);
    expect(z).toMatchObject({ status: "buero", n_erledigt: 1 });
  });
});

describe("B · « saisi » au serveur : un statut de travail seul n'est saisi nulle part", () => {
  it("tag_erfasst, Stand, team : Büro seul = offen ; Urlaub/Krank = saisi ; Feiertag hors Soll", async () => {
    const erf = async (d) => (await eins("select public.tagesbericht_tag_erfasst(g.id) e from public.tagesbericht_tage g where g.profil_id = $1 and g.datum = $2", [K.ma.sub, d])).e;
    expect(await erf(W[1])).toBe(false);
    expect(await erf(W[0])).toBe(true);
    expect(await erf(W[2])).toBe(true);
    expect(await erf(W[3])).toBe(true);
    const offen = await offenStand("ma", W[0], H);
    expect(offen).toEqual([W[1], W[6], W[7], W[8], W[9], H]);   // W[4] (Feiertag) n'est pas dû ; H (Büro seul) est offen
    const team = await rpc("gf", "select public.tagesbericht_team($1, $2) r", [W[1], W[1]]);
    expect(team.personen.find((p) => p.profil_id === K.ma.sub).tage[0]).toMatchObject({ status: "buero", n_erledigt: 0, n_geplant: 0 });
  });
});

describe("C · 20261128430000 — le rappel automatique", () => {
  it("① ROUGE sans la migration : aucune fonction du job", async () => {
    expect((await eins("select to_regprocedure('public.tagesbericht_auto_erinnerung_1128(text, date)') is null x")).x).toBe(true);
    await spielen(MIG_PFAD);
    expect((await eins("select to_regprocedure('public.tagesbericht_auto_erinnerung_1128(text, date)') is null x")).x).toBe(false);
  });

  it("② clé AUS : le job ne fait rien, le déclencheur non plus (notifications identiques)", async () => {
    const vor = await notifStand();
    for (const l of ["morgen", "nachmittag", null]) expect(await job(l)).toEqual({ lauf: "aus" });
    for (const w of ["aus", "ja", "AN"]) { await schalter({ ...BASIS, "tagesbericht:auto_erinnerung_1128": w }); expect(await job("morgen")).toEqual({ lauf: "aus" }); }
    await schalter({ "tagesbericht:erinnerung": "an", "tagesbericht:modul": "aus", "tagesbericht:auto_erinnerung_1128": "an" });
    expect(await job("morgen")).toEqual({ lauf: "aus" });                        // sans le module : AUS
    await schalter(BASIS);
    await schreiben("ma", W[9], { status: "buero", eintraege: [] });              // une écriture : le déclencheur se tait
    expect(await notifStand()).toEqual(vor);
  });

  it("③ passage 08:30 : une cloche par personne qui écrit, les jours offen du Stand (10 jours ouvrés), jamais aujourd'hui", async () => {
    await schalter({ ...BASIS, "tagesbericht:auto_erinnerung_1128": "an" });
    const r = await job("morgen");
    expect(r).toMatchObject({ lauf: "morgen", tag: H });
    const ma = await glocken("ma");
    expect(ma).toHaveLength(1);
    const erwartet = (await offenStand("ma", W[0], H)).filter((d) => W.includes(d));   // EXACTEMENT le Stand
    expect(erwartet).toEqual([W[1], W[6], W[7], W[8], W[9]]);
    expect(ma[0].text).toBe(`Noch offen: ${erwartet.map(ddmm).join(", ")} — bitte in „Mein Tagesbericht“ ausfüllen. Ein Status allein gilt nicht als abgegeben.`);
    expect(ma[0]).toMatchObject({ titel: "Tagesbericht ausfüllen", ziel: { view: "tagesbericht" }, typ: "tagesbericht_erinnerung", prio: "wichtig", zurueckgezogen_am: null });
    expect(ma[0].text).not.toContain(ddmm(H));                                   // aujourd'hui : pas au passage du matin
    expect(ma[0].text.toLowerCase()).not.toContain("krank");
    expect(ma[0].text).not.toContain("Belege");
    expect(ma[0].text).not.toContain("Kasse");
    expect((await glocken("qm"))[0].text).toContain(`Noch offen: ${ddmm(W[9])} —`);  // le QM écrit : rappelé
    expect(await glocken("admin")).toHaveLength(1);                               // l'Administrator (affecté) : rappelé
    expect(await glocken("gf")).toHaveLength(0);                                  // la GF : jamais
    expect(await glocken("inaktiv")).toHaveLength(0);                             // inactif : jamais
  });

  it("④ passage 16:00 : aujourd'hui en plus ; la même ligne ; rejeu : rien ; lue puis rejouée : sonne de nouveau", async () => {
    const vor = (await glocken("ma"))[0];
    await job("nachmittag");
    const nach = await glocken("ma");
    expect(nach).toHaveLength(1);
    expect(nach[0].id).toBe(vor.id);
    expect(nach[0].text).toContain(`, ${ddmm(H)} — bitte`);
    const zwei = await notifStand();
    const r = await job("nachmittag");
    expect(r.unveraendert).toBeGreaterThanOrEqual(3);
    expect(await notifStand()).toEqual(zwei);
    await q("update public.notifications set gelesen_am = now() where id = $1", [vor.id]);
    await job("nachmittag");
    const neu = (await glocken("ma"))[0];
    expect(neu.gelesen_am).toBe(null);
    expect(neu.text).toMatch(/ · erneut \d\d\.\d\d\. \d\d:\d\d$/);
    expect((await q("select count(*)::int n from public.notifications where empfaenger_id = $1 and quelle_id = $2", [K.ma.sub, QUELLE]))[0].n).toBe(1);
  });

  it("⑤ la personne remplit : la cloche suit, puis se retire dès que plus rien n'est ouvert", async () => {
    await job("morgen");                                                          // le matin : sans aujourd'hui
    const txt = (s) => ({ thema_id: T.tank, erledigt: s });
    const v = async (d) => (await eins("select version from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.ma.sub, d]))?.version ?? null;
    // M9 (01.12) : le vrai aujourd'hui est rempli AVANT le premier constat — le déclencheur (l.271 de la migration) le compte dès 16:00 Berlin un jour ouvré, le banc était rouge chaque après-midi (hier : rempli après ce constat, « Noch offen: …, 30.11. » le 30.11 à 23 h)
    const heute = (await eins("select public.tagesbericht_heute()::text d")).d;
    await schreiben("ma", heute, { status: "buero", eintraege: [txt("Heute")] }, await v(heute));
    expect((await glocken("ma"))[0].zurueckgezogen_am).toBe(null);
    await schreiben("ma", W[1], { status: "buero", eintraege: [txt("Nachgetragen")] }, await v(W[1]));
    let g = (await glocken("ma"))[0];
    expect(g.zurueckgezogen_am).toBe(null);
    // le déclencheur juge au VRAI aujourd'hui (tagesbericht_heute) : H, d'hier ou d'avant, est alors un jour précédent ouvert
    expect(g.text).toBe(`Noch offen: ${[W[6], W[7], W[8], W[9], H].map(ddmm).join(", ")} — bitte in „Mein Tagesbericht“ ausfüllen. Ein Status allein gilt nicht als abgegeben.`);
    for (const d of [W[6], W[7], W[8], H]) await schreiben("ma", d, { status: "buero", eintraege: [txt("Erledigt")] }, await v(d));
    expect((await glocken("ma"))[0].zurueckgezogen_am).toBe(null);
    // le vrai aujourd'hui (s'il est ouvré et après 16:00, le déclencheur le compterait) : rempli plus haut, le banc ne dépend pas de l'heure   // M9 (01.12) : écriture déplacée avant le premier constat (hier : ici)
    await schreiben("ma", W[9], { status: "urlaub", eintraege: [] }, await v(W[9]));   // le dernier jour : Urlaub compte sans texte
    g = (await glocken("ma"))[0];
    expect(g.zurueckgezogen_am).not.toBe(null);                                   // plus rien d'ouvert : retirée tout de suite
    expect((await job("morgen")).zurueckgezogen ?? 0).toBe(0);                    // le job n'a plus rien à retirer
    expect((await glocken("ma"))[0].zurueckgezogen_am).not.toBe(null);            // et ne la repose pas
  });

  it("⑥ week-end, férié, heure hors passage : rien ; un compte devenu inactif : sa cloche est retirée", async () => {
    const sa = (await eins("select (d::date)::text d from generate_series(public.tagesbericht_heute() - 14, public.tagesbericht_heute(), interval '1 day') d where extract(isodow from d) = 6 limit 1")).d;
    expect(await job("morgen", sa)).toEqual({ lauf: "kein_werktag", tag: sa });
    expect(await job("morgen", "2026-12-25")).toEqual({ lauf: "kein_werktag", tag: "2026-12-25" });
    const r = await job(null);
    expect(["nicht_dran", "morgen", "nachmittag", "kein_werktag"]).toContain(r.lauf);
    expect((await glocken("admin"))[0].zurueckgezogen_am).toBe(null);
    await q("update public.profiles set aktiv = false where id = $1", [K.admin.sub]);
    await job("morgen");
    expect((await glocken("admin"))[0].zurueckgezogen_am).not.toBe(null);
    await q("update public.profiles set aktiv = true where id = $1", [K.admin.sub]);
  });

  it("⑦ droits, jour dû = soll_tage jour par jour, aucune paie ; inverse puis re-aller", async () => {
    const SIGS = ["tagesbericht_auto_erinnerung_an_1128()", "tagesbericht_auto_tag_faellig_1128(uuid, date)", "tagesbericht_auto_offen_1128(uuid, date, boolean)",
      "tagesbericht_auto_glocke_1128(uuid, date, boolean, boolean)", "tagesbericht_auto_erinnerung_1128(text, date)"];
    for (const s of SIGS) {
      const f = await eins(`select p.prosecdef s, p.proconfig::text c, has_function_privilege('authenticated', p.oid, 'execute') a,
        has_function_privilege('anon', p.oid, 'execute') n, has_function_privilege('service_role', p.oid, 'execute') sr from pg_proc p where p.oid = to_regprocedure('public.${s}')`);
      expect(f, s).toEqual({ s: true, c: '{"search_path=\\"\\""}', a: false, n: false, sr: true });
    }
    expect(await code(als("ma", () => q("select public.tagesbericht_auto_erinnerung_1128('morgen', null)")))).toBe("42501");
    expect(await code(als("gf", () => q("select public.tagesbericht_auto_glocke_1128($1, current_date, true, true)", [K.ma.sub])))).toBe("42501");
    // ② = tagesbericht_soll_tage, jour par jour (passés), pour chaque personne
    const von = W[0], bis = (await eins("select (public.tagesbericht_heute() - 1)::text d")).d;
    for (const wer of ["ma", "qm", "admin", "gf", "weg"]) {
      const soll = (await q("select datum::text d from public.tagesbericht_soll_tage($1, $2, $3)", [K[wer].sub, von, bis])).map((x) => x.d);
      const faellig = (await q(`select d::date::text d from generate_series($2::date, $3::date, interval '1 day') d
        where public.tagesbericht_auto_tag_faellig_1128($1, d::date)`, [K[wer].sub, von, bis])).map((x) => x.d);
      expect(faellig, wer).toEqual(soll);
    }
    const sql = lies(MIG_PFAD).split("\n").filter((l) => !/^\s*--/.test(l)).join("\n").toLowerCase();
    for (const w of ["lohn", "urlaub_", "abwesenheit", "zeitbefund", "stundenzettel", "delete from", "krank"]) expect(sql, w).not.toContain(w);
    await spielen(INVERSE);
    expect((await eins("select to_regprocedure('public.tagesbericht_auto_erinnerung_1128(text, date)') is null x")).x).toBe(true);
    expect((await q("select tgname from pg_trigger where tgname like '%auto_erinnerung_1128'"))).toEqual([]);
    expect((await alleGlocken()).every((g) => !g.lebt)).toBe(true);
    await schreiben("qm", W[9], { status: "buero", eintraege: [{ thema_id: T.ln, erledigt: "LN" }] });   // sans la migration : l'écriture d'hier
    await spielen(MIG_PFAD);
    await spielen(MIG_PFAD);                                                       // rejouable
    expect((await q("select tgname from pg_trigger where tgname like '%auto_erinnerung_1128' order by 1")).map((x) => x.tgname))
      .toEqual(["tagesbericht_eintraege_auto_erinnerung_1128", "tagesbericht_tage_auto_erinnerung_1128"]);
  });
});
