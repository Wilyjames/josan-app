// Z5-SERVER · 20261223205000 (un ordre échu, une seule session) et 206000 (le Stopp arrête l'ancien Netz). Monde inventé, arbre entier.
// La course entre de vraies connexions simultanées : scripts/zwilling-neu-1223/zwei-sitzungen.mjs (PGlite n'a qu'une connexion).
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN, LESETUER_STAGING } from "../../../scripts/r33/boot-bank/welt.mjs";
import { wocheBauen } from "../../../scripts/planspiel-abnahme-1222/woche.mjs";
const J = JSON.stringify, NEU = "zwilling:nach_planspiel_1223", BUERO = KONTEN.filter((k) => !["mitarbeiter", "sakra"].includes(k.drole)).map((k) => k.drole);
const lies = (d, f) => fs.readFileSync(`supabase/${d}/${f}.sql`, "utf8"), E = "20261223205000_zwilling_auftrag_einmal", S = "20261223206000_zwilling_stopp_netz", U = "20261223211000_zwilling_auftrag_unklar", D1 = "D1.dispoteam.erinnerung";
let db, grund;
const q = async (s, p) => (await db.query(s, p)).rows;
const karte = (o) => q("update public.app_config set value = $1::jsonb where key = 'read_from'", [J({ ...grund, ...o })]);
async function ruf(drole, sql) {   // garde ce qui est écrit
  const k = KONTEN.find((x) => x.drole === drole); await db.exec("begin");
  try { if (k) await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: k.id, role: "authenticated" })]); await db.exec(`set local role ${k ? "authenticated" : "anon"}`); const r = (await q(`select public.${sql} r`))[0].r; await db.exec("commit"); return r; }
  catch (e) { await db.exec("rollback"); return { code: e.code, text: e.message }; }
}
let nr = 0; const auftrag = async (o = {}) => (await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status) values ($1, 'probe', $2, $3, $4) returning id", ["z5e-" + ++nr, o.ablauf ?? D1, o.stufe ?? 4, o.status ?? "faellig"]))[0].id;
const zeile = async (id) => (await q("select * from public.zwilling_auftraege where id = $1", [id]))[0], res = (p, id, s = "") => ruf(p, `zwilling_auftrag_einmal_reservieren('${id}'${s})`), ab = (p, id, m, ok = true, e = "null") => ruf(p, `zwilling_auftrag_einmal_abschliessen('${id}', ${m ? `'${m}'` : "null"}, ${ok}, ${e})`);

beforeAll(async () => {
  const w = await weltBauen({ lesetuer: LESETUER_STAGING }); db = w.db; await wocheBauen(db, { tags: w.tags, konten: KONTEN });
  const an = ["concept:vernetzung_1217", "vernetzung:ausfuehrer_1217", "zwilling:regler_1213", "planspiel:pupitre_stopp_1217", "netz:motor_1201", "netz:stufen_1201", "netz:echtbetrieb_freigabe"];
  grund = { ...(await q("select value from public.app_config where key = 'read_from'"))[0].value, ...Object.fromEntries(an.map((k) => [k, "an"])), "fix:selbst_stopp_deckel_1219": "aus", "netz:testmodus_1201": "aus" }; await karte({ [NEU]: "an" });
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("ein fälliger Auftrag, eine Sitzung", () => {
  it("la première gagne, la seconde est refusée ; seul le porteur conclut ; conclu, il ne se réserve plus", async () => {
    const id = await auftrag(), a = await res("chefin", id), b = await res("einsatzleiter", id);
    expect(a).toMatchObject({ reserviert: true, mal: 1, wiederholt: false, sekunden: 120 }); expect(a.auftrag.id).toBe(id); expect(b).toMatchObject({ reserviert: false, grund: "laeuft" }); expect(b.marke).toBeUndefined();
    expect((await zeile(id)).status).toBe("faellig");
    expect((await ab("einsatzleiter", id, null)).code).toBe("PT409"); expect((await ab("einsatzleiter", id, "00000000-0000-0000-0000-000000000009")).code).toBe("PT409");
    expect((await ab("chefin", id, a.marke, true, `'{"n":1}'`)).status).toBe("ausgefuehrt"); expect((await ab("chefin", id, a.marke)).ergebnis).toEqual({ n: 1 });   // rejoué : la même ligne
    expect((await ab("chefin", id, a.marke, false)).code).toBe("22023");
    expect(await res("einsatzleiter", id)).toEqual({ reserviert: false, grund: "schon", status: "ausgefuehrt" }); expect((await zeile(id)).reserviert_mal).toBe(1);
  });
  it("l'appareil meurt : après la durée un autre la reçoit, prévenu ; le revenant ne conclut plus", async () => {
    const id = await auftrag(), a = await res("chefin", id, ", 30"); expect(Date.parse(a.bis) - Date.now()).toBeLessThan(31000);
    await q("update public.zwilling_auftraege set reserviert_bis = now() - interval '1 second' where id = $1", [id]);
    const b = await res("einsatzleiter", id); expect(b).toMatchObject({ reserviert: true, wiederholt: true, mal: 2 }); expect(b.marke).not.toBe(a.marke);
    expect((await ab("chefin", id, a.marke)).code).toBe("PT409"); expect((await ab("einsatzleiter", id, b.marke, false)).status).toBe("fehler");
    const lang = await auftrag(), c = await res("chefin", lang); await q("update public.zwilling_auftraege set reserviert_bis = now() - interval '1 second' where id = $1", [lang]); expect((await ab("chefin", lang, c.marke)).status).toBe("ausgefuehrt");   // lent, mais personne d'autre ne l'a pris
  });
  it("les droits de zwilling_auftrag_erledigt, profil par profil ; les mauvais appels", async () => {
    for (const p of [...BUERO, "mitarbeiter", null]) { const a = await ruf(p, `zwilling_auftrag_erledigt('${await auftrag()}', true)`), id = await auftrag(), b = await res(p, id); expect(b.code, String(p)).toBe(a.code); if (!a.code) expect(b.reserviert, p).toBe(true); else expect((await ab(p, id, "00000000-0000-0000-0000-000000000009")).code).toBe(a.code); }
    for (const s of ["wartet_ja", "einspruch_frist", "vorschlag", "rueckgaengig", "fehler"]) expect(await res("chefin", await auftrag({ status: s }))).toEqual({ reserviert: false, grund: "schon", status: s });
    expect((await res("chefin", "00000000-0000-0000-0000-000000000009")).code).toBe("22023"); for (const s of [", 5", ", 6000", ", null"]) expect((await res("chefin", await auftrag(), s)).code).toBe("22023");
    await karte({ [NEU]: "an", "vernetzung:ausfuehrer_1217": "aus" }); expect((await res("chefin", await auftrag())).code).toBe("55000"); await karte({ [NEU]: "an" });
  });
  it("Bereich arrêté : l'ordre attend, puis part ; les autres Bereiche continuent", async () => {
    const id = await auftrag(), ja = await auftrag({ stufe: 3 }), anders = await auftrag({ ablauf: "D2.tagesbericht.ablaufFuehren" });
    expect((await ruf("chefin", "zwilling_bereich_stopp_setzen('komm')")).gestoppt).toBe(true);
    for (const x of [id, ja]) expect(await res("chefin", x)).toEqual({ reserviert: false, grund: "stopp" }); expect((await res("chefin", anders)).reserviert).toBe(true); expect((await zeile(id)).status).toBe("faellig");
    await ruf("chefin", "zwilling_bereich_stopp_aufheben('komm')"); expect((await res("chefin", id)).reserviert).toBe(true);
  });
  it("unklar : une personne dit « erledigt » ou « noch einmal », une seule fois ; mêmes droits que le Ja", async () => {
    const unklar = async () => { const id = await auftrag(); await res("chefin", id); await q("update public.zwilling_auftraege set reserviert_bis = now() - interval '1 second' where id = $1", [id]); const b = await res("chefin", id); expect(b.wiederholt).toBe(true); await ab("chefin", id, b.marke, false, `'{"fehler":"unklar"}'`); return id; }, K = (p, id, w) => ruf(p, `zwilling_auftrag_unklar_klaeren('${id}', '${w}')`);
    const x = await unklar(), y = await unklar(), echt = await auftrag(), m = await res("chefin", echt); await ab("chefin", echt, m.marke, false, `'{"fehler":"ausfuehren"}'`); await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status, ergebnis) values ('z5u-lohn', 'probe', 'DL.lohn.freigabe', 3, 'fehler', '{\"fehler\":\"unklar\"}')");
    const l = await ruf("einsatzleiter", "zwilling_auftrag_unklar_lesen()"); expect(l.anzahl).toBe(2); expect(l.zeilen.map((z) => z.id).sort()).toEqual([x, y].sort());
    expect(await K("einsatzleiter", x, "erledigt")).toMatchObject({ status: "ausgefuehrt", ergebnis: { geklaert: "erledigt" } }); expect((await K("chefin", x, "noch_einmal")).code).toBe("22023"); expect((await zeile(x)).entschieden_von).toBe(KONTEN.find((k) => k.drole === "einsatzleiter").id);
    expect(await K("chefin", y, "noch_einmal")).toMatchObject({ status: "faellig", ausgefuehrt_am: null }); const n = await res("lnb", y); expect(n).toMatchObject({ reserviert: true, wiederholt: false }); expect((await ab("lnb", y, n.marke)).status).toBe("ausgefuehrt");
    for (const w of ["erledigt", "noch_einmal"]) expect((await K("chefin", echt, w)).code).toBe("22023"); const z = await unklar(); expect((await K("chefin", z, "egal")).code).toBe("22023"); expect((await ruf("chefin", "zwilling_auftrag_unklar_lesen()")).anzahl).toBe(1);
    for (const p of [...BUERO, "mitarbeiter", null]) { const w = await auftrag({ status: "wartet_ja" }), a = await ruf(p, `zwilling_auftrag_ja('${w}')`), i = await unklar(), b = await K(p, i, "erledigt"); expect(b.code, String(p)).toBe(a.code); expect((await ruf(p, "zwilling_auftrag_unklar_lesen()")).code, String(p)).toBe(a.code); }
  });
  it("le vieux chemin (app d'hier) conclut encore un ordre réservé", async () => { const id = await auftrag(); await res("chefin", id); expect((await ruf("chefin", `zwilling_auftrag_erledigt('${id}', true)`)).status).toBe("ausgefuehrt"); });
});

describe("Stopp hält auch das alte Netz an", () => {
  const st = async (a, sim = false) => (await q("select public.netz_motor_stufe('starten', $1, 1, null, $2) r", [a, sim]))[0].r;
  it("Abläufe et Projekte, chacun son Stopp ; clé AUS, simulation et 0 : comme hier", async () => {
    const alle = (await q("select a.id, public.netz_autopilot_projekte(a.id) p from public.tagesbericht_ablaeufe a where a.archiviert_am is null")), alt = {}, sim = {};
    await q("insert into public.netz_motor_stufen (art, element, aktion, stufe, gewollt) select 'ablauf', id, 'alle', 3, 3 from public.tagesbericht_ablaeufe on conflict do nothing");
    const eins = alle.find((x) => !x.p).id; await q("update public.netz_motor_stufen set stufe = 0, gewollt = 0 where element = $1", [eins]);
    for (const a of alle) { alt[a.id] = await st(a.id); sim[a.id] = await st(a.id, true); }
    const frei = alle.filter((a) => alt[a.id].stufe > 1), n = frei.filter((a) => !a.p); expect(n.length).toBeGreaterThan(5); expect(alt[eins].stufe).toBe(0);
    await ruf("chefin", "zwilling_bereich_stopp_setzen('plan')"); for (const a of alle) expect(await st(a.id)).toEqual(alt[a.id]);
    await ruf("chefin", "zwilling_bereich_stopp_setzen('netz')");
    for (const a of alle) { const r = await st(a.id); if (n.includes(a)) expect(r, a.id).toMatchObject({ stufe: 1, darf_3: false, stopp: true }); else expect(r, a.id).toEqual(alt[a.id]); expect(await st(a.id, true)).toEqual(sim[a.id]); }
    const halt = async () => (await q("select a.id, public.zwilling_netz_stopp(a.id) h, public.netz_autopilot_projekte(a.id) p from public.tagesbericht_ablaeufe a where a.archiviert_am is null")); for (const x of await halt()) expect(x.h, x.id).toBe(!x.p); expect(alle.filter((x) => x.p).length).toBeGreaterThan(0);
    await ruf("chefin", "zwilling_bereich_stopp_setzen('projekte')"); for (const x of await halt()) expect(x.h).toBe(true); for (const a of alle) expect((await st(a.id)).stufe, a.id).toBeLessThan(2);
    await karte({ [NEU]: "aus" }); for (const a of alle) expect(await st(a.id)).toEqual(alt[a.id]); await karte({ [NEU]: "an" });
    for (const b of ["plan", "netz", "projekte"]) await ruf("chefin", `zwilling_bereich_stopp_aufheben('${b}')`); for (const a of alle) expect(await st(a.id)).toEqual(alt[a.id]);
  });
  it("une action en attente : proposée pendant le Stopp, pas perdue", async () => {
    const a = (await q("select a.id from public.tagesbericht_ablaeufe a where a.archiviert_am is null")).map((x) => x.id); let frei; for (const x of a) if ((await st(x)).stufe > 1) { frei = x; break; }
    const id = (await q("insert into public.netz_motor_aktionen (schluessel, aktion, ablauf_id, nr, stufe, zustand, anlass, gewollt) values ('z5-stopp', 'starten', $1, 1, 2, 'wartet', 'Probe', 2) returning id", [frei]))[0].id;
    await ruf("chefin", "zwilling_bereich_stopp_setzen('netz')"); await q("insert into public.netz_motor_einstellungen (id, werte) values (1, '{\"testmodus\":false}') on conflict (id) do update set werte = public.netz_motor_einstellungen.werte || '{\"testmodus\":false}'"); expect((await q("select public.netz_motor_testmodus() t"))[0].t).toBe(false);
    const r = (await q("select public.netz_motor_ausfuehren($1, 'motor') r", [id]))[0].r; expect(r).toBe("vorgeschlagen"); expect((await q("select zustand from public.netz_motor_aktionen where id = $1", [id]))[0].zustand).toBe("vorgeschlagen"); await ruf("chefin", "zwilling_bereich_stopp_aufheben('netz')");
  });
});

it("le retour rend l'état d'avant au caractère ; la pose se rejoue", async () => {
  const md5 = async () => (await q("select md5(prosrc) m from pg_proc where proname = 'netz_motor_stufe' and pronamespace = 'public'::regnamespace"))[0].m, sp = async () => (await q("select string_agg(column_name, ',' order by ordinal_position) s from information_schema.columns where table_schema = 'public' and table_name = 'zwilling_auftraege'"))[0].s, n = async () => (await q("select count(*)::int n from public.zwilling_auftraege"))[0].n, vor = await n();
  const f = await q("select proname, prosecdef, proconfig::text c, has_function_privilege('anon', oid, 'execute') anon from pg_proc where proname in ('zwilling_auftrag_einmal_reservieren','zwilling_auftrag_einmal_abschliessen','zwilling_netz_stopp','zwilling_auftrag_unklar_lesen','zwilling_auftrag_unklar_klaeren')"); expect(f).toHaveLength(5); for (const x of f) expect([x.prosecdef, x.c, x.anon], x.proname).toEqual([true, '{"search_path=\\"\\""}', false]);
  await db.exec(lies("rollback", U + "_inverse")); await db.exec(lies("rollback", S + "_inverse")); await db.exec(lies("rollback", E + "_inverse")); expect(await md5()).toBe("dc55136eb5b835ed233c55adcd90cdaa"); expect(await sp()).not.toMatch(/reserviert/); expect(await n()).toBe(vor);
  // la réservation de P3 (420000) posée à côté : les deux se respectent, et mon retour lui laisse ses deux colonnes
  await db.exec(lies("migrations", E)); await db.exec("create function public.zwilling_auftrag_reservieren(p_id uuid) returns int language sql as 'select 1'"); await db.exec(lies("rollback", E + "_inverse")); expect(await sp()).toMatch(/reserviert_von,reserviert_bis|reserviert_bis,reserviert_von/); expect(await sp()).not.toMatch(/marke|mal/); await db.exec("drop function public.zwilling_auftrag_reservieren(uuid)");
  for (const m of [E, S, U, E, S, U]) await db.exec(lies("migrations", m)); expect(await md5()).not.toBe("dc55136eb5b835ed233c55adcd90cdaa"); expect((await res("chefin", await auftrag())).reserviert).toBe(true);
});
