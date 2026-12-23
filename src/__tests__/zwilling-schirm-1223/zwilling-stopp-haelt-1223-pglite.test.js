// Z5-SERVER · 20261223213000 — pendant un Stopp un ordre attend ; à la reprise son délai d'Einspruch lui est rendu, puis il part une seule fois. Monde inventé, arbre entier.
//  ① clé AUS : tick, nein et aufheben répondent comme hier ; ② Stopp du Bereich ; ③ Stopp de la Selbstständigkeit (niveau 1) ; ④ « nein » pendant le Stopp, sauf réservé ;
//  ⑤ la même règle que la réservation (205000) ; ⑥ retour au caractère, repose, corps inconnu refusé.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";
const J = JSON.stringify, NEU = "zwilling:nach_planspiel_1223", M = "20261223213000_zwilling_stopp_haelt", D1 = "D1.dispoteam.erinnerung", ANDERS = "D2.tagesbericht.ablaufFuehren", H = 3600e3;
const lies = (d, f) => fs.readFileSync(`supabase/${d}/${f}.sql`, "utf8"); let db, grund, nr = 0;
const q = async (s, p) => (await db.query(s, p)).rows, karte = (o) => q("update public.app_config set value = $1::jsonb where key = 'read_from'", [J({ ...grund, ...o })]);
async function ruf(drole, sql) {
  const k = KONTEN.find((x) => x.drole === drole); await db.exec("begin");
  try { if (k) await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: k.id, role: "authenticated" })]); await db.exec(`set local role ${k ? "authenticated" : "service_role"}`); const r = (await q(`select public.${sql} r`))[0].r; await db.exec("commit"); return r; }
  catch (e) { await db.exec("rollback"); return { code: e.code, text: e.message }; }
}
// h : heures jusqu'à la fin du délai (négatif : passé) ; alt : créé il y a tant d'heures
const auftrag = async ({ h = 2, alt = 5, ablauf = D1, stufe = 4, status = "einspruch_frist" } = {}) => (await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status, einspruch_bis, erstellt_am) values ($1, 'probe', $2, $3, $4, case when $4 = 'einspruch_frist' then now() + $5 * interval '1 hour' end, now() - $6 * interval '1 hour') returning id", ["z5h-" + ++nr, ablauf, stufe, status, h, alt]))[0].id;
const zeile = async (id) => (await q("select * from public.zwilling_auftraege where id = $1", [id]))[0], tick = () => ruf(null, "vernetzung_tick()"), rest = async (id) => (Date.parse((await zeile(id)).einspruch_bis) - Date.now()) / H, res = (id) => ruf("chefin", `zwilling_auftrag_einmal_reservieren('${id}')`), nein = (id, p = "chefin") => ruf(p, `zwilling_auftrag_nein('${id}', 'Probe')`);
const stopp = () => ruf("chefin", "zwilling_bereich_stopp_setzen('komm')"), weiter = () => ruf("chefin", "zwilling_bereich_stopp_aufheben('komm')"), vor = (h) => q("update public.zwilling_bereich_stopp set gesetzt_am = now() - $1 * interval '1 hour'", [h]);   // le Stopp dure depuis h heures

beforeAll(async () => {
  const w = await weltBauen({ lesetuer: LESETUER_STAGING }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  const an = ["concept:vernetzung_1217", "vernetzung:ausfuehrer_1217", "zwilling:regler_1213", "planspiel:pupitre_stopp_1217", "zwilling:autopilot_1214"];
  grund = { ...(await q("select value from public.app_config where key = 'read_from'"))[0].value, ...Object.fromEntries(an.map((k) => [k, "an"])), "fix:selbst_stopp_deckel_1219": "aus" }; await karte({ [NEU]: "an" });
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("Stopp hält Aufträge", () => {
  it("① clé AUS : comme hier (l'ordre arrêté passe faellig, ne se refuse plus, rien n'est noté)", async () => {
    await karte({}); await stopp(); const a = await auftrag({ h: -1 }), b = await auftrag(); expect(await tick()).toBe(1); expect((await zeile(a)).status).toBe("faellig"); expect((await nein(a)).code).toBe("22023");
    await weiter(); expect((await zeile(b)).gehalten_am).toBeNull(); expect(await rest(b)).toBeCloseTo(2, 1); expect(await tick()).toBe(0); await q("delete from public.zwilling_auftraege"); await karte({ [NEU]: "an" });
  });
  it("② Bereich arrêté cinq heures : l'ordre attend, retrouve ses deux heures, part une fois ; le reste du bureau continue", async () => {
    const lief = await auftrag({ h: -3, alt: 9 }), schon = await auftrag({ h: -6, alt: 9 }), offen = await auftrag({ h: 4 }), anders = await auftrag({ h: -3, ablauf: ANDERS }), jung = await auftrag({ h: 1, alt: 1 });
    await stopp(); await vor(5); expect(await tick()).toBe(1); expect((await zeile(anders)).status).toBe("faellig");
    for (const x of [lief, schon, offen, jung]) { const z = await zeile(x); expect(z.status).toBe("einspruch_frist"); expect(z.gehalten_am).not.toBeNull(); } expect(await tick()).toBe(0);
    await weiter(); for (const x of [lief, schon, offen, jung]) expect((await zeile(x)).gehalten_am).toBeNull();
    expect(await rest(lief)).toBeCloseTo(2, 1); expect(await rest(offen)).toBeCloseTo(9, 1); expect(await rest(schon)).toBeCloseTo(0, 1); expect(await rest(jung)).toBeCloseTo(2, 1);   // jeune : né pendant le Stopp, tout son délai
    expect(await tick()).toBe(1); expect((await zeile(schon)).status).toBe("faellig"); expect((await zeile(lief)).status).toBe("einspruch_frist");   // son délai était fini avant le Stopp ; l'autre se refuse encore
    expect((await nein(offen)).status).toBe("einspruch"); await q("update public.zwilling_auftraege set einspruch_bis = now() where id = $1", [lief]); expect(await tick()).toBe(1);
    const r = await res(lief); expect(r.reserviert).toBe(true); expect((await ruf("lnb", `zwilling_auftrag_einmal_reservieren('${lief}')`)).grund).toBe("laeuft");
  });
  it("② un Stopp posé et levé entre deux passages : le délai est rendu quand même ; deux Stopps de suite ne le comptent pas deux fois", async () => {
    const a = await auftrag({ h: 2 }); await stopp(); await vor(1); await weiter(); expect(await rest(a)).toBeCloseTo(3, 1); await stopp(); await tick(); await tick(); await weiter(); expect(await rest(a)).toBeCloseTo(3, 1);
    await weiter(); expect(await rest(a)).toBeCloseTo(3, 1); await q("delete from public.zwilling_auftraege");
  });
  it("③ Stopp de la Selbstständigkeit : le niveau 4 attend, repris au passage suivant avec son reste ; un ordre déjà accordé (niveau 3) n'est pas touché", async () => {
    await karte({ [NEU]: "an", "fix:selbst_stopp_deckel_1219": "an" }); const bereich = (await q("select public.autopilot_bereich('komm') b"))[0].b, setz = (s) => q("insert into public.zwilling_selbststaendigkeit (bereich, stufe, version, grund) select $1, $2, coalesce(max(version), 0) + 1, 'Bank' from public.zwilling_selbststaendigkeit", [bereich, s]);
    const a = await auftrag({ h: 2 }); await setz(4); await tick(); expect((await zeile(a)).gehalten_am).toBeNull(); await setz(1); expect((await q("select public.zwilling_stopp_haelt(a) h from public.zwilling_auftraege a where id = $1", [a]))[0].h).toBe(true);
    await tick(); expect((await zeile(a)).gehalten_am).not.toBeNull(); await q("update public.zwilling_auftraege set gehalten_am = gehalten_am - interval '4 hours', einspruch_bis = einspruch_bis - interval '4 hours' where id = $1", [a]);   // quatre heures passent
    expect(await tick()).toBe(0); await setz(4); expect(await tick()).toBe(0); expect(await rest(a)).toBeCloseTo(2, 1); expect((await zeile(a)).gehalten_am).toBeNull();
    // la réservation juge pareil : ce que personne n'a accordé attend, ce qui a eu son Ja part, un autre Bereich part ; clé de ce Stopp AUS : tout part
    await setz(1); const allein = await auftrag({ status: "faellig" }), ja = await auftrag({ stufe: 3, status: "faellig" }), weg = await auftrag({ status: "faellig", ablauf: ANDERS });
    expect((await nein(ja)).code).toBe("22023"); expect(await res(allein)).toEqual({ reserviert: false, grund: "stopp" }); expect((await res(ja)).reserviert).toBe(true); expect((await res(weg)).reserviert).toBe(true);
    await karte({ [NEU]: "an" }); expect((await res(allein)).reserviert).toBe(true); await karte({ [NEU]: "an", "fix:selbst_stopp_deckel_1219": "an" }); const zwei = await auftrag({ status: "faellig" }); expect((await nein(zwei)).status).toBe("einspruch"); await setz(4); await karte({ [NEU]: "an" }); await q("delete from public.zwilling_auftraege");
  });
  it("④ « nein » reprend un ordre faellig tant que le Bereich est arrêté et que personne ne l'a pris ; mêmes droits qu'hier", async () => {
    const ja = await auftrag({ stufe: 3, status: "faellig" }), allein = await auftrag({ status: "faellig" }), genommen = await auftrag({ status: "faellig" }), alt = await auftrag({ status: "faellig" }), anders = await auftrag({ status: "faellig", ablauf: ANDERS });
    expect((await res(genommen)).reserviert).toBe(true); await res(alt); await q("update public.zwilling_auftraege set reserviert_bis = now() - interval '1 minute' where id = $1", [alt]); expect((await nein(ja)).code).toBe("22023"); await stopp();
    expect(await nein(ja)).toMatchObject({ status: "abgelehnt", grund: "Probe" }); expect((await nein(allein)).status).toBe("einspruch"); for (const x of [genommen, alt, anders]) expect((await nein(x)).code).toBe("22023");   // pris, peut-être déjà écrit, ou pas arrêté
    for (const p of KONTEN.map((k) => k.drole)) { const w = await nein(await auftrag({ status: "wartet_ja", stufe: 3 }), p), f = await nein(await auftrag({ status: "faellig", stufe: 3 }), p); expect(f.code, p).toBe(w.code); if (!w.code) expect(f.status, p).toBe("abgelehnt"); }
    await weiter(); await q("delete from public.zwilling_auftraege");
  });
  it("⑤ un Bereich arrêté : ses ordres seulement, attente et réservation d'accord", async () => {
    const dom = await q("select distinct on (domaene) domaene d, ablauf_id a from public.zwilling_ablauf_domaene where domaene <> 'lohn' order by domaene, ablauf_id"); expect(dom.length).toBeGreaterThan(6); await stopp(); let halt = 0;
    for (const { a } of dom) for (const stufe of [3, 4]) { const id = await auftrag({ status: "faellig", stufe, ablauf: a }), h = (await q("select public.zwilling_stopp_haelt(x) h from public.zwilling_auftraege x where id = $1", [id]))[0].h, r = await res(id); expect(r.grund === "stopp", a).toBe(h); halt += h ? 1 : 0; }
    expect(halt).toBe(2); await weiter(); await q("delete from public.zwilling_auftraege");
  });
  it("⑥ retour au caractère, repose, corps inconnu refusé, rien d'ouvert à l'app", async () => {
    for (const r of ["661200_planspiel_stopp_saetze", "661100_planspiel_freigabe", "661000_planspiel_rechte"]) await db.exec(lies("rollback", `20261223${r}_1223_inverse`));   // les droits (h97b) sont posés PAR-DESSUS : leur retour vient d'abord, sinon l'inverse refuse, à raison
    const m = async () => (await q("select proname n, md5(prosrc) m, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and proname in ('vernetzung_tick','zwilling_auftrag_nein','zwilling_bereich_stopp_aufheben') order by 1")), neu = await m();
    for (const f of ["zwilling_stopp_haelt", "zwilling_stopp_halten"]) for (const r of ["anon", "authenticated"]) expect((await q("select has_function_privilege($1, oid, 'execute') h from pg_proc where proname = $2", [r, f]))[0].h).toBe(false);
    await db.exec(lies("rollback", M + "_inverse")); const alt = await m(); expect(alt.slice(0, 2).map((x) => x.m)).toEqual(["d28697f8b2d4f6a0126416314c3072db", "624fbd6266ac051f5fca9b65b6e49079"]);
    // zwilling_bereich_stopp_aufheben : 20261223661000 l'a complété depuis. Le retour n'enlève que les deux lignes de 213000 ; et sur le corps du 18.12., pose et retour sont au caractère.
    const auf = async () => (await q("select prosrc s, md5(prosrc) m from pg_proc where proname = 'zwilling_bereich_stopp_aufheben'"))[0], ohne = (await auf()).s; expect(ohne).not.toMatch(/zwilling_stopp_halten/); expect(ohne).toMatch(/planspiel_tief_garde/); expect(ohne).toMatch(/planspiel_tief_zu/);
    const am18 = /create or replace function public\.zwilling_bereich_stopp_aufheben[\s\S]*?\n\$\$;/i.exec(lies("migrations", "20261218450000_bereich_stopp"))[0]; await db.exec("begin");
    try { await db.exec(am18); expect((await auf()).m).toBe("a354cd3d22546fcd151f71f948f45b52"); await db.exec(lies("migrations", M)); expect((await auf()).m).toBe("6dac4ff5f8a92ccf53495c3fdd9c9df3"); await db.exec(lies("rollback", M + "_inverse")); expect((await auf()).m).toBe("a354cd3d22546fcd151f71f948f45b52"); } finally { await db.exec("rollback"); }
    expect(alt.map((x) => x.a)).toEqual(neu.map((x) => x.a));
    expect((await q("select count(*)::int n from information_schema.columns where table_name = 'zwilling_auftraege' and column_name = 'gehalten_am'"))[0].n).toBe(0); for (let i = 0; i < 2; i++) await db.exec(lies("migrations", M)); expect(await m()).toEqual(neu);
    await q("create or replace function public.vernetzung_tick() returns int language sql security definer set search_path = '' as 'select 0'"); await expect(db.exec(lies("migrations", M))).rejects.toThrow(/corps inconnu/);
  });
});
