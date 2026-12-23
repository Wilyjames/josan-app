// C2-VITESSE-SERVEUR (23.12.2026) · 20261223111000_planspiel_profile_fakten_1223, arbre entier sur PGlite. DONNÉES INVENTÉES.
//  La preuve : pour chaque profil, la même file que zwilling_fakten_lesen rend à son titulaire connecté.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, SPALTEN, KONTEN } from "../m2-s-droits/_welt.js";
import { profileFaktenLesen } from "../../modules/planspielFassung/direkt/profileFakten.js";

const NAME = "20261223111000_planspiel_profile_fakten_1223", RUF = "select public.planspiel_profile_fakten_lesen() r";
let W, KP, BUERO;
const lies = (wer) => als(W, wer, async () => (await W.query(RUF)).rows[0].r);
const karte = (o) => W.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value", [JSON.stringify(o)]);
beforeAll(async () => {
  W = await weltAufbauen(); await karte({ "zwilling:ein_zustand_1213": "an", "zwilling:eine_verteilung_1213": "an", "zwilling:ueberall_1213": "an" });
  BUERO = (await W.query("select public.zwilling_buero_profile() p")).rows[0].p;
  KP = (await W.query("select distinct on (profile) id, profile from public.zwilling_katalog where cardinality(profile) > 0 order by profile, id limit 25")).rows;
  let n = 0; const fakt = (o) => W.query("insert into public.zwilling_fakten (id, quelle, herkunft, regel, katalog_id, titel, inhaber, geschuetzt, offen, letzte_am, frist) values ($1, $2, 'bank', 'bank_regel', $3, $4, $5, $6, $7, now() - $8::interval, now() + make_interval(hours => $9))",
    [`bank:${++n}`, o.q || "kompass", o.k || null, `Fakt ${n} (erfunden)`, o.i || [], !!o.g, o.o !== false, o.vor || "1 hour", n]);
  for (const p of BUERO) { await fakt({ i: [p] }); await fakt({ i: [p], g: true }); }
  for (const k of KP) { await fakt({ k: k.id }); await fakt({ k: k.id, i: ["qm"], g: true }); }
  await fakt({ i: ["chefin", "lohn"] }); await fakt({ i: ["chefin"], o: false }); await fakt({ i: ["chefin"], vor: "30 hours" }); await fakt({ i: ["fuhrpark"], q: "netz", vor: "30 hours" }); await fakt({ i: [] });
}, 240000);
afterAll(async () => { if (W) await W.close(); });

describe("planspiel_profile_fakten_lesen", () => {
  for (const haupt of ["aus", "an"]) it(`jedes Profil: dieselbe Liste wie sein eigenes Konto (nur Hauptprofil ${haupt})`, async () => {
    await karte({ "fix:nur_hauptprofil_1213": haupt });
    await W.exec("delete from public.zwilling_vertretung");
    const sb = { rpc: (n) => als(W, "chefin", async () => ({ data: (await W.query(`select public.${n}() r`)).rows[0].r })) };
    const m = await profileFaktenLesen(sb), r = await lies("chefin"); let gleich = 0, verdeckt = 0;
    for (const p of BUERO) {
      if (!KONTEN[p]) continue;
      const e = await als(W, p, async () => (await W.query("select public.zwilling_fakten_lesen() r")).rows[0].r); expect(e.ich, p).toEqual([p]);
      const zu = new Set((await W.query("select id from public.zwilling_fakten where geschuetzt and not inhaber && array['chefin']")).rows.map((x) => x.id));
      const soll = e.fakten.filter((f) => !zu.has(f.id)), ist = r.fakten.filter((f) => f.profile.includes(p));
      const kern = (f) => Object.fromEntries(Object.entries(f).filter(([k]) => !["neu", "fuer_mich", "profile"].includes(k))), nachId = (a, b) => (a.id < b.id ? -1 : 1);
      expect(ist.map(kern).sort(nachId), p).toEqual(soll.map(kern).sort(nachId)); expect(r.verdeckt[p] || 0, p).toBe(e.fakten.length - soll.length); expect(m.get(p).fakten, p).toEqual(ist); gleich += ist.length; verdeckt += r.verdeckt[p] || 0;
    }
    expect(gleich).toBeGreaterThan(30); expect(verdeckt).toBeGreaterThan(10);
  });
  it("Geschütztes eines anderen : gezählt, nie gezeigt ; das eigene bleibt", async () => {
    const text = JSON.stringify((await lies("chefin")).fakten), g = (await W.query("select titel, 'chefin' = any (inhaber) mein from public.zwilling_fakten where geschuetzt and offen")).rows;
    expect(g.length).toBeGreaterThan(15); for (const x of g) expect(text.includes(`"${x.titel}"`), x.titel).toBe(x.mein);
  });
  it("nur die Leitung ; Schalter aus = 55000 ; keine Zeile geschrieben", async () => {
    const zahl = async () => (await W.query("select (select count(*) from public.zwilling_fakt_klingel)::int k, (select count(*) from public.zwilling_fakten)::int f, (select max(letzte_am) from public.zwilling_fakten)::text l")).rows[0];
    const vor = await zahl(), darf = []; for (const wer of SPALTEN) { const c = await code(lies(wer)); if (c === "ok") darf.push(wer); else expect(c, wer).toBe("42501"); }
    expect(darf.sort()).toEqual(["chefin", "master"]); expect(await zahl()).toEqual(vor); expect((await W.query("select provolatile v from pg_proc where proname = 'planspiel_profile_fakten_lesen'")).rows).toEqual([{ v: "s" }]);
    await karte({ "zwilling:ein_zustand_1213": "aus" }); expect(await code(lies("chefin"))).toBe("55000"); await karte({ "zwilling:ein_zustand_1213": "an" });
  });
  it("der Leser der App : je Profil die Form von zustandLesen ; ein Refus wird geworfen", async () => {
    const r = await lies("master"), m = await profileFaktenLesen({ rpc: async () => ({ data: r }) }); expect([...m.keys()]).toEqual(BUERO);
    expect(m.get("lohn")).toMatchObject({ ich: ["lohn"], gelesenAm: r.gelesen_am }); expect(m.get("lohn").verdeckt).toBeGreaterThan(0); expect(m.get("lohn").fakten.every((f) => f.profile.includes("lohn"))).toBe(true);
    await expect(profileFaktenLesen({ rpc: async () => ({ error: { code: "42501" } }) })).rejects.toThrow("42501"); await expect(profileFaktenLesen({ rpc: async () => ({ data: null }) })).rejects.toThrow(/nicht gelesen/);
  });
  it("Pose zweimal, Inverse zweimal", async () => {
    const mig = fs.readFileSync(`supabase/migrations/${NAME}.sql`, "utf8"), inv = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
    await W.exec(mig); await W.exec(mig); await W.exec(inv); await W.exec(inv); expect(await code(lies("chefin"))).toBe("42883"); await W.exec(mig); expect(await code(lies("chefin"))).toBe("ok");
  });
});
