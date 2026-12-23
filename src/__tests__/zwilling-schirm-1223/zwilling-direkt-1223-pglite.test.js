// Z5-SERVER · 20261223207000 (« für dich », le dernier résultat du direct par compte) et 208000 (« pult », la partie de Z2). Monde inventé, arbre entier, clés de prod ouvertes au besoin.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";
import { grossMachen } from "../../../scripts/zwilling-neu-1223/gross.mjs";
const J = JSON.stringify, NEU = "zwilling:nach_planspiel_1223", BUERO = KONTEN.filter((k) => !["mitarbeiter", "sakra"].includes(k.drole)).map((k) => k.drole), id = (p) => KONTEN.find((k) => k.drole === p).id;
let db, grund;
const q = async (s, p) => (await db.query(s, p)).rows, karte = (o) => q("update public.app_config set value = $1::jsonb where key = 'read_from'", [J({ ...grund, ...o })]);
async function ruf(drole, sql, werte = []) {
  await db.exec("begin");
  try { if (drole) await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: id(drole), role: "authenticated" })]); await db.exec(`set local role ${drole ? "authenticated" : "anon"}`); const r = (await q(`select ${sql.startsWith("(") ? sql : "public." + sql} r`, werte))[0].r; await db.exec("commit"); return r; }
  catch (e) { await db.exec("rollback"); return { code: e.code, text: e.message }; }
}
const vor = (min) => new Date(Date.now() - min * 60000).toISOString(), T = (n) => J({ FAELLE: { faelle: [{ id: n }], nichtGelesen: [] }, DRAN: { vorgaenge: [], vertretung: {} } }), ablegen = (p, t, am = vor(1)) => ruf(p, "zwilling_neu_berechnet_ablegen($1, $2::jsonb)", [am, t]), holen = (p) => ruf(p, "zwilling_neu_berechnet_lesen()");

beforeAll(async () => {
  const w = await weltBauen({ lesetuer: LESETUER_STAGING }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN }); await grossMachen(db, 0.5);
  const an = ["concept:vernetzung_1217", "vernetzung:ausfuehrer_1217", "vernetzung:kette_1217", "zwilling:regler_1213", "planspiel:pupitre_stopp_1217", "zwilling:autopilot_1214", "netz:motor_1201", "netz:stufen_1201", "netz:zwilling_verlauf_1201", "tagesbericht:modul", "tagesbericht:ablauf"];
  grund = { ...(await q("select value from public.app_config where key = 'read_from'"))[0].value, ...Object.fromEntries(an.map((k) => [k, "an"])), [NEU]: "an" }; await karte({});
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("das letzte Ergebnis der direkten Rechnung, je Konto", () => {
  it("chacun range et lit le sien, avec son heure ; l'écran le reçoit dans sa lecture unique", async () => {
    for (const p of BUERO) { expect(await holen(p), p).toBeNull(); expect((await ruf(p, "zwilling_schirm_mein_lesen()")).teile.direkt).toEqual({ inhalt: null, gelesen: null }); expect((await ablegen(p, T(p))).ok, p).toBe(true); }
    for (const p of BUERO) { const r = await holen(p); expect(r.inhalt.FAELLE.faelle, p).toEqual([{ id: p }]); expect(Math.abs(Date.parse(r.gelesen) - Date.now() + 60000)).toBeLessThan(20000); }
    const m = await ruf("fuhrpark", "zwilling_schirm_mein_lesen()"); expect(m.teile.direkt.inhalt.FAELLE.faelle).toEqual([{ id: "fuhrpark" }]); expect(m.nicht_gelesen.some((x) => x.teil === "direkt")).toBe(false);
    for (const p of ["chefin", "master", null]) for (const s of ["(select count(*) from public.zwilling_schirm_ablage)", "(select public.zwilling_schirm_rechte_stand(null))"]) expect((await ruf(p, s)).code, p + s).toBe("42501");
    for (const p of ["mitarbeiter", null]) { expect((await ablegen(p, T("x"))).code).toBe("42501"); expect((await holen(p)).code).toBe("42501"); }
  });
  it("un droit changé (matrice, profil actif, second profil, droit du compte) : l'ancien résultat n'est plus lisible", async () => {
    const faelle = [["matrice", "delete from public.role_permissions where ctid = (select rp.ctid from public.role_permissions rp where rp.rolle::text = any (public.rollen_von($1)) limit 1) or $1::uuid is null"], ["profil actif", "update public.profiles set drole = 'einsatzleiter' where id = $1"], ["second profil", "update public.profiles set droles = array['qm','material'] where id = $1"], ["droit du compte", "insert into public.rechte_je_konto (konto, recht, gegeben_von, grund) values ($1, 'baustellen.adresse_bearbeiten', $1, 'Bank')"]];
    for (const [name, sql] of faelle) { const p = "qm"; await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: id(p), role: "authenticated" })]); const l = async () => (await q("select public.zwilling_neu_berechnet_lesen() r"))[0].r; expect((await l()).inhalt.FAELLE, name).toBeTruthy(); await db.exec("set local session_replication_role = replica"); await q(sql, [id(p)]); expect(await l(), name).toBeNull(); } finally { await db.exec("rollback"); } }
    expect((await holen("qm")).inhalt.FAELLE).toBeTruthy();
  });
  it("jamais en arrière, tout ou rien, bornes ; clé AUS : fermé", async () => {
    expect(await ablegen("lnb", T("alt"), vor(30))).toEqual({ ok: false, grund: "aelter" }); expect((await ablegen("lnb", T("neu"), vor(0))).ok).toBe(true); expect((await holen("lnb")).inhalt.FAELLE.faelle[0].id).toBe("neu");
    const f = await ablegen("material", T("z"), new Date(Date.now() + 3600000).toISOString()); expect(Date.parse(f.gelesen)).toBeLessThan(Date.now() + 5000);   // horloge en avance
    for (const t of ['{"FAELLE":{}}', '{"FAELLE":{},"DRAN":null}', '{"FAELLE":{},"DRAN":{},"LOHN":{}}', "[]", J({ FAELLE: { x: "a".repeat(2200000) }, DRAN: {} })]) expect((await ablegen("lnb", t)).code).toBe("22023"); expect((await ablegen("lnb", T("x"), vor(3000))).code).toBe("22023");
    await karte({ [NEU]: "aus" }); expect((await holen("lnb")).code).toBe("55000"); expect((await ablegen("lnb", T("x"))).code).toBe("55000"); expect((await ruf("lnb", "zwilling_schirm_steuerung_lesen(array['stopp','stufen','pult'])")).code).toBe("55000"); await karte({});
  });
});

it("« heute für dich getan » : mes Abläufe d'abord, le bureau compté entier ; profil actif seul ou tous mes profils", async () => {
  await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status, ausgefuehrt_am) select 'z5f-' || i, 'aufgabe.anlegen', case when i <= 60 then 'D1.app.wocheAnlegen' else 'z5_unbekannt' end, 4, 'ausgefuehrt', now() - i * interval '1 millisecond' from generate_series(1, 120) i");
  const kat = (await q("select array_agg(distinct profil) p from public.jumeau_katalog_1216 where ablauf_id = 'd1_app_woche_anlegen' and profil not in ('jedes', 'mitarbeiter', 'system')"))[0].p, alle = (await q("select count(*)::int n from public.zwilling_auftraege where status = 'ausgefuehrt' and ausgefuehrt_am >= (now() at time zone 'Europe/Berlin')::date::timestamp at time zone 'Europe/Berlin' and ablauf !~* '(^|[._])lohn'"))[0].n;
  let ja = 0, nein = 0; for (const p of BUERO) { const g = (await ruf(p, "zwilling_schirm_mein_lesen()")).teile.getan; expect(g.anzahl, p).toBe(alle); expect(g.zeilen).toHaveLength(50); if (kat.includes(p)) { ja++; expect(g.fuer_dich, p).toBeGreaterThanOrEqual(60); expect(g.zeilen.every((z) => z.fuer_dich), p).toBe(true); } else { nein++; expect(g.fuer_dich, p).toBeLessThan(60); } }
  expect(ja).toBeGreaterThan(0); expect(nein).toBeGreaterThan(0); const p = BUERO.find((x) => !kat.includes(x) && x !== "master"); const droles = (await q("select droles from public.profiles where id = $1", [id(p)]))[0].droles; await q("update public.profiles set droles = array[drole, $2] where id = $1", [id(p), kat[0]]);
  await karte({ "zwilling:mein_fokus_1208": "an" }); const a = (await ruf(p, "zwilling_schirm_getan_heute()")).fuer_dich; await karte({ "zwilling:mein_fokus_1208": "aus" }); const b = (await ruf(p, "zwilling_schirm_getan_heute()")).fuer_dich; expect(a).toBeLessThan(60); expect(b).toBeGreaterThanOrEqual(60); await karte({}); await q("update public.profiles set droles = $2 where id = $1", [id(p), droles]);
});

it("« Heute passiert » dit sur quoi : chantier, véhicule, maison, personne ; jamais un identifiant, un nom de personne seulement chez les siens et à la direction", async () => {
  const lies = async (k) => JSON.parse((await q("select value from public.app_state where key = $1", [k]))[0].value), m = (await lies("app:stammdaten")).mitarbeiter[0], f = (await lies("state:fuhrpark")).fahrzeuge[0], u = (await lies("state:unterkunft")).unterkuenfte[0];
  const F = [["mensch", "D4.verwaltung.schulung", { ma: m.id }], ["beide", "D1.app.wocheAnlegen", { maId: m.id, baustelle: "Testdorf BÜ" }], ["auto", "fuhrpark.ablauf.flotte", { id: f.id }], ["haus", "unterkunft.ablauf.haus", { id: u.id }], ["nichts", "D4.phasec.lnBuero", { id: "x-1", baustelle: "00000000-0000-4000-8000-000000000001" }], ["paie", "DL.netz.vorschuss", { maId: m.id }]];
  await db.exec("begin");
  try {
    for (const [s, a, e] of F) await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status, ausgefuehrt_am, entwurf) values ($1, 'aufgabe.anlegen', $2, 4, 'ausgefuehrt', now() + interval '1 minute', $3::jsonb)", ["z5o-" + s, a, J(e)]);
    const T = (await q("select ablauf a, profile p from public.zwilling_schirm_traeger($1::text[])", [F.map((x) => x[1])])).reduce((o, x) => ({ ...o, [x.a]: x.p || [] }), {}); let mit = 0, ohne = 0;
    for (const p of BUERO) {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: id(p), role: "authenticated" })]); const meine = (await q("select public.zwilling_konto_profile($1) p, public.zwilling_regler_leitung($1) is not null l, public.app_state_lesbar('app:stammdaten') s, public.app_state_lesbar('state:fuhrpark') f, public.app_state_lesbar('state:unterkunft') u", [id(p)]))[0];
      const r = (await q("select public.zwilling_schirm_auftraege_steuerung('heute') r"))[0].r.liste, von = (s) => (r.find((x) => x.schluessel === "z5o-" + s) || {}).objekt, darf = (a) => meine.s && (meine.l || T[a].some((x) => meine.p.includes(x)));
      expect(von("mensch"), p).toBe(darf("D4.verwaltung.schulung") ? m.name : null); expect(von("beide"), p).toBe(darf("D1.app.wocheAnlegen") ? `${m.name}, Testdorf BÜ` : "Testdorf BÜ"); expect(von("auto"), p).toBe(meine.f ? `${f.name}, ${f.kennzeichen}` : null);
      expect(von("haus"), p).toBe(meine.u ? u.name : null); expect(von("nichts"), p).toBeNull(); expect(r.some((x) => x.schluessel === "z5o-paie"), p).toBe(false); if (darf("D4.verwaltung.schulung")) mit++; else ohne++;
    }
    expect(mit).toBeGreaterThan(0); expect(ohne).toBeGreaterThan(0);
  } finally { await db.exec("rollback"); }
});

it("pult : la forme de Z2, égale aux fonctions d'aujourd'hui, profil par profil ; les vrais comptes", async () => {
  await ruf("chefin", "zwilling_bereich_stopp_setzen('komm', 'Probe')"); await q("insert into public.netz_motor_stufen (art, element, aktion, stufe, gewollt, schutz) values ('ablauf', 'z5_probe', 'alle', 2, 2, null), ('ablauf', 'monatsabschluss_lohn', 'alle', 0, 0, null), ('ablauf', 'vorschuss', 'alle', 0, 0, null), ('signal', 'z5_signal', 'alle', 2, 2, null), ('ablauf', 'z5_probe', 'starten', 1, 1, null) on conflict do nothing");
  let refus = 0;
  for (const p of BUERO) {
    const g = await ruf(p, "zwilling_schirm_steuerung_lesen(array['stopp','stufen','pult'])"), r = g.teile.pult; expect(Object.keys(g.teile).sort(), p).toEqual(["pult", "stopp", "stufen"]); expect(Object.keys(r).sort(), p).toEqual(["bereiche", "heute", "netz", "nicht_gelesen", "verlauf", "woche"]);
    expect(g.teile.stufen).toEqual(await ruf(p, "zwilling_ablauf_stufen_lesen()")); expect(r.bereiche).toEqual(await ruf(p, "autopilot_stufen_lesen()")); expect(g.teile.stopp).toEqual(await ruf(p, "zwilling_bereich_stopp_lesen()"));
    const n = await ruf(p, "netz_zwilling_verlauf(1)"); if (n.code) { refus++; expect(r.netz, p).toBeNull(); expect(r.nicht_gelesen.find((x) => x.teil === "netz").weil).toBe("kein_recht"); } else { expect(r.netz.map((x) => x.element)).toContain("z5_probe"); expect(J(r.netz)).not.toMatch(/lohn|vorschuss|z5_signal/); expect(r.netz.every((x) => x.aktion === "alle")).toBe(true); }
    expect(r.verlauf[0], p).toMatchObject({ art: "autonomie", ziel: "stopp:komm", von_profil: "chefin" }); const alt = (await ruf(p, "zwilling_regler_lesen()")).verlauf.filter((x) => x.art === "autonomie").slice(0, 20); const ord = (l) => [...l].sort((u, w) => (u.am === w.am ? (u.ziel < w.ziel ? -1 : 1) : u.am < w.am ? 1 : -1)); expect(ord(r.verlauf.slice(0, alt.length)), p).toEqual(ord(alt));   // 20261223305000 écrit deux lignes au même instant : entre elles, aucun ordre n'est promis
  }
  expect(refus).toBeGreaterThan(5); expect(refus).toBeLessThan(BUERO.length);
  const r = (await ruf("chefin", "zwilling_schirm_steuerung_lesen(array['pult'])")).teile.pult, mo = "date_trunc('week', now() at time zone 'Europe/Berlin') at time zone 'Europe/Berlin'", tag = "(now() at time zone 'Europe/Berlin')::date::timestamp at time zone 'Europe/Berlin'", oL = "coalesce(ablauf,'') !~* '(^|[._])lohn'";
  expect(r.woche.faelle.reduce((n, x) => n + x.n, 0)).toBe((await q(`select count(*)::int n from public.zwilling_auftraege where erstellt_am >= ${mo} and ${oL}`))[0].n);
  const h = (await q(`select status, count(*)::int n from public.zwilling_auftraege where (ausgefuehrt_am >= ${tag} or rueckgaengig_am >= ${tag}) and ${oL} group by 1`)); expect(r.heute.zahl).toEqual(Object.fromEntries(h.map((x) => [x.status, x.n]))); expect(r.heute.liste).toHaveLength(30); expect(r.heute.wartet_ja).toBe((await q(`select count(*)::int n from public.zwilling_auftraege where status = 'wartet_ja' and ${oL}`))[0].n);
  await karte({ "vernetzung:ausfuehrer_1217": "aus", "vernetzung:kette_1217": "aus" }); const y = await ruf("chefin", "zwilling_schirm_steuerung_lesen(array['stopp','stufen','pult'])"), z = y.teile.pult; expect([z.woche, z.heute, y.teile.stufen]).toEqual([null, null, null]); expect(z.nicht_gelesen.map((x) => x.teil + x.weil)).toEqual(["wocheaus", "heuteaus"]); expect(y.nicht_gelesen.map((x) => x.teil + x.weil)).toEqual(["stufenaus"]); await karte({});
  for (const p of ["mitarbeiter", null]) expect((await ruf(p, "zwilling_schirm_steuerung_lesen(array['stopp','stufen','pult'])")).code).toBe("42501");
}, 300000);

it("un réglage ou un ordre changé sonne une fois sur « zwilling » ; une réservation, un passage à vide et la clé AUS se taisent", async () => {
  await db.exec("create schema if not exists realtime; create table public.z5_klingel (n serial, thema text, inhalt jsonb, privat boolean); create or replace function realtime.send(payload jsonb, event text, topic text, private boolean) returns void language sql as $f$ insert into public.z5_klingel (thema, inhalt, privat) values (topic, payload, private) $f$");
  const zahl = async (f) => { await db.exec("truncate public.z5_klingel"); await f(); const l = await q("select thema, inhalt, privat from public.z5_klingel"); expect(l.every((x) => x.thema === "zwilling" && J(x.inhalt) === "{}" && x.privat)).toBe(true); return l.length; };
  const neu = (s) => q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status) select $1 || i, 'probe', 'probe', 4, 'faellig' from generate_series(1, 5) i", [s]);
  expect(await zahl(() => neu("z5k-"))).toBe(1); const a = (await q("select id from public.zwilling_auftraege where schluessel = 'z5k-1'"))[0].id; let r;
  expect(await zahl(async () => { r = await ruf("chefin", `zwilling_auftrag_einmal_reservieren('${a}')`); })).toBe(0); expect(r.reserviert).toBe(true); expect(await zahl(() => ruf("chefin", `zwilling_auftrag_einmal_abschliessen('${a}', '${r.marke}', true)`))).toBe(1);
  await q("update public.zwilling_auftraege set einspruch_bis = null where status = 'einspruch_frist'"); expect(await zahl(() => q("select public.vernetzung_tick()"))).toBe(0);
  expect(await zahl(() => ruf("chefin", "zwilling_bereich_stopp_setzen('ln')"))).toBe(1); expect(await zahl(() => ruf("chefin", "zwilling_bereich_stopp_setzen('ln')"))).toBe(0); expect(await zahl(() => ruf("chefin", "zwilling_bereich_stopp_aufheben('ln')"))).toBe(1);
  expect(await zahl(() => q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) select 'planung', 3, coalesce(max(version), 0) + 1, 'Bank' from public.zwilling_selbststaendigkeit"))).toBe(1); expect(await zahl(() => q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) select ablauf_id, 2, 'eigen' from public.zwilling_ablauf_domaene order by ablauf_id limit 1 on conflict (ablauf_id) do update set stufe = 2"))).toBe(1);
  await karte({ [NEU]: "aus" }); expect(await zahl(() => neu("z5l-"))).toBe(0); await karte({}); await db.exec("drop function realtime.send(jsonb, text, text, boolean)"); expect((await neu("z5m-")).length).toBe(0);
});

it("le retour rend les corps de 201000 et retire la table ; la pose se rejoue", async () => {
  const lies = (d, f) => fs.readFileSync(`supabase/${d}/${f}.sql`, "utf8"), A = "20261223207000_zwilling_schirm_fuer_dich", B = "20261223208000_zwilling_schirm_pult", M = "20261223201000_zwilling_schirm_mein", md5 = async () => (await q("select string_agg(md5(prosrc), ',' order by proname) m from pg_proc where proname in ('zwilling_schirm_getan_heute','zwilling_schirm_mein_lesen')"))[0].m;
  const f = await q("select proname, prosecdef, proconfig::text c, has_function_privilege('anon', oid, 'execute') anon from pg_proc where pronamespace = 'public'::regnamespace and proname in ('zwilling_neu_berechnet_ablegen','zwilling_neu_berechnet_lesen','zwilling_schirm_rechte_stand','zwilling_schirm_pult','zwilling_schirm_netz_stufen','zwilling_schirm_auftraege_steuerung','zwilling_schirm_getan_heute')"); expect(f).toHaveLength(7); for (const x of f) expect([x.prosecdef, x.c, x.anon], x.proname).toEqual([true, '{"search_path=\\"\\""}', false]);
  const C = "20261223209000_zwilling_schirm_echtzeit"; await db.exec(lies("rollback", C + "_inverse")); expect((await q("select count(*)::int n from pg_trigger where tgname ~ '^trg_97_zwilling_schirm'"))[0].n).toBe(0);
  const st = async () => (await q("select md5(prosrc) m from pg_proc where proname = 'zwilling_schirm_steuerung_lesen'"))[0].m; await db.exec(lies("rollback", B + "_inverse")); const s0 = await st(); await db.exec(lies("migrations", "20261223202000_zwilling_schirm_steuerung")); expect(await st()).toBe(s0); await db.exec(lies("rollback", A + "_inverse")); const zurueck = await md5(); await db.exec(lies("migrations", M)); expect(await md5()).toBe(zurueck); expect((await q("select to_regclass('public.zwilling_schirm_ablage') t"))[0].t).toBeNull();
  for (const m of [A, B, C, A, B, C]) await db.exec(lies("migrations", m)); expect((await ablegen("qm", T("neu"))).ok).toBe(true);
});
