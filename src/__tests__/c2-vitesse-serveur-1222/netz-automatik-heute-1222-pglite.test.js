// ============================================================
//  C2-VITESSE-SERVEUR (22.12.2026, compte 2) · 20261222121000_perf_netz_automatik_heute_1222 (PGlite, arbre entier,
//  carte de clés de la prod, monde grossi : scripts/c2-vitesse/gross.mjs).
//   ① clé perf:netz_automatik_heute_1222 AN = AUS, à l'octet : netz_automatik_heute (Chefin) sur 7 cartes de clés du juge
//      des niveaux × 4 jeux de données (monde grossi ; niveaux d'Ablauf / de pas / de signal variés, 0 à 3 ; Vorschläge
//      « melden » / « beenden » récents et horloge de l'autopilote ; aucun Vorschlag ouvert) ;
//   ② netz_autopilot_heute_1222(von, bis) = netz_autopilot_heute(von, bis), à l'octet, sur 5 fenêtres ;
//   ③ clé AN plus rapide (médiane de 5 ; chiffres dans C2_VITESSE_MESSUNG si posée) ;
//   ④ migration rejouée ; l'inverse rend netz_automatik_heute de 20261214120100 au caractère, retire les 2 fonctions neuves,
//      et netz_autopilot_heute (20261215121500) n'a jamais été touchée.
//  DONNÉES INVENTÉES (comptes de banc _welt.js ; gross.mjs). Lancer en UTC et en Europe/Berlin.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";
import { weltGross } from "../../../scripts/c2-vitesse/gross.mjs";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const PROD = { ...JSON.parse(fs.readFileSync(path.join(HIER, "../guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8")),
  "tagesbericht:ablauf": "an", "tagesbericht:modul": "an" };
const J = (x) => JSON.stringify(x);
const NEU = "perf:netz_automatik_heute_1222";
const MIG = "supabase/migrations/20261222121000_perf_netz_automatik_heute_1222.sql";
const INV = "supabase/rollback/20261222121000_perf_netz_automatik_heute_1222_inverse.sql";
const KARTEN = {
  prod: {},
  ohne_stufen: { "netz:stufen_1201": "aus" },
  echt_alles: { "netz:echt_alles_1202": "an", "netz:schutz_erweitert_1202": "an" },
  ohne_schutz_erweitert: { "netz:schutz_erweitert_1202": "aus", "netz:echt_alles_1202": "aus" },
  geld_kunde: { "netz:geld_stufe1_1204": "an", "netz:kunde_stufe3_1204": "an" },
  ohne_alle_sinne: { "zwilling:alle_sinne_1213": "aus", "hotfix:chiffres_regler_1215": "aus" },
  ohne_autopilot: { "zwilling:autopilot_1214": "aus" },
};
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const karte = (o) => q(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [J({ ...PROD, ...o })]);
const lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8"));
const automatik = async () => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const t0 = performance.now(); const r = (await q("select public.netz_automatik_heute()::text r"))[0].r; const ms = performance.now() - t0;
    await W.exec("commit"); return { r, ms };
  } catch (e) { await W.exec("rollback"); return { r: `fehler ${e.code} ${e.message}`, ms: null }; }
};
const vergleich = async (tag, erwarteAutopilot) => {
  const seen = [];
  for (const [name, o] of Object.entries(KARTEN)) {
    await karte({ ...o, [NEU]: "aus" }); const aus = (await automatik()).r;
    await karte({ ...o, [NEU]: "an" }); const an = (await automatik()).r;
    expect(aus, `${tag}/${name}`).not.toMatch(/^fehler/);
    expect(an, `${tag}/${name}`).toBe(aus);
    seen.push([name, aus]);
  }
  const prod = JSON.parse(seen[0][1]);
  if (erwarteAutopilot) { expect(prod.autopilot, tag).toBe(true); expect(Array.isArray(prod.mensch), tag).toBe(true); }
  expect(JSON.parse(seen.find(([n]) => n === "ohne_autopilot")[1]).autopilot, tag).toBeUndefined();
  return seen;
};

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [J(PROD)]);
  await weltGross(W, 1);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("perf:netz_automatik_heute_1222", () => {
  it("① AN = AUS à l'octet : 7 cartes × 4 jeux de données (netz_automatik_heute, Chefin)", async () => {
    // jeu 1 : le monde grossi tel quel
    const s1 = await vergleich("monde", true);
    const m1 = JSON.parse(s1[0][1]);
    expect(m1.mensch.length).toBeGreaterThan(50);
    expect(m1.menschlich.length).toBeGreaterThan(5);
    // jeu 2 : niveaux variés (Ablauf, pas, signal ; 0 à 3) sur les Abläufe des Vorschläges ouverts et les Abläufe du Netz
    await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe)
      select 'ablauf', z.ablauf_id, z.akt, (abs(hashtext(z.ablauf_id || z.akt)) % 4)
        from (select distinct v.ablauf_id, a.akt from public.tagesbericht_netz_vorschlaege v cross join (values ('starten'), ('schliessen'), ('alle')) a(akt) where v.stand = 'offen') z
      on conflict do nothing`);
    await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe)
      select 'schritt', v.ablauf_id || '#' || coalesce(v.nr, 1), 'starten', (abs(hashtext(v.id::text)) % 4) from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen' and abs(hashtext(v.id::text)) % 3 = 0
      on conflict do nothing`);
    await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe)
      select 'signal', v.quelle, 'alle', (abs(hashtext(v.quelle)) % 4) from public.tagesbericht_netz_vorschlaege v where v.stand = 'offen' and abs(hashtext(v.quelle)) % 5 = 0
      on conflict do nothing`);
    await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe)
      select 'ablauf', a.id, 'weitergeben', (abs(hashtext(a.id)) % 4) from public.tagesbericht_ablaeufe a on conflict do nothing`);
    const s2 = await vergleich("niveaux", true);
    expect(s2[0][1]).not.toBe(s1[0][1]);   // le jeu a bien changé la réponse
    // jeu 3 : Vorschläge « melden » / « beenden » récents (Einspruch), horloge de l'autopilote posée il y a 2 h
    const ab = (await q("select distinct ablauf_id from public.jumeau_katalog_1216 order by 1 limit 40")).map((z) => z.ablauf_id);
    for (let i = 0; i < 60; i++) await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, erstellt_am)
      values ($1, $2, $3, $4, $5, 1, 'offen', now() - make_interval(mins => $6))`, [i % 2 ? "melden" : "beenden", ab[i % ab.length], 1 + (i % 4), "bank:jeu3:" + i, "signal:jeu3_" + (i % 7), i * 37]).catch(() => null);
    await q("update public.zwilling_autopilot_uhr set an_seit = now() - interval '2 hours' where id = 1");
    await q(`insert into public.netz_motor_stufen (art, element, aktion, stufe) select 'signal', 'signal:jeu3_' || g, 'alle', 2 + (g % 2) from generate_series(0, 6) g on conflict do nothing`);
    const s3 = await vergleich("melden_einspruch", true);
    const m3 = JSON.parse(s3[0][1]);
    expect(new Set(m3.mensch.map((x) => x.grund)).size).toBeGreaterThan(1);
    // jeu 4 : aucun Vorschlag ouvert, aucune ligne du moteur (dans une transaction annulée)
    await W.exec("begin");
    try {
      await q("update public.tagesbericht_netz_vorschlaege set stand = 'verworfen' where stand = 'offen'");
      await q("delete from public.netz_motor_stufen");
      for (const [name, o] of Object.entries(KARTEN)) {
        await karte({ ...o, [NEU]: "aus" }); const aus = (await q("select public.netz_autopilot_heute(now() - interval '1 day', now())::text r"))[0].r;
        await karte({ ...o, [NEU]: "an" }); const an = (await q("select public.netz_autopilot_heute_1222(now() - interval '1 day', now())::text r"))[0].r;
        expect(an, `leer/${name}`).toBe(aus);
        expect(JSON.parse(an).mensch, name).toEqual([]);
      }
    } finally { await W.exec("rollback"); }
  }, 900000);

  it("② netz_autopilot_heute_1222 = netz_autopilot_heute à l'octet, 5 fenêtres", async () => {
    await karte({});
    for (const [von, bis] of [["now() - interval '1 day'", "now()"], ["now() - interval '60 days'", "now()"], ["now()", "now() + interval '1 day'"],
      ["date_trunc('day', now())", "date_trunc('day', now()) + interval '1 day'"], ["'2026-01-01'::timestamptz", "'2026-01-02'::timestamptz"]]) {
      const [r] = await q(`select public.netz_autopilot_heute(${von}, ${bis})::text a, public.netz_autopilot_heute_1222(${von}, ${bis})::text b`);
      expect(r.b, von).toBe(r.a);
    }
  }, 900000);

  it("③ clé AN plus rapide (netz_automatik_heute, Chefin, médiane de 5)", async () => {
    const zeit = async (o) => { await karte(o); await automatik(); const t = []; for (let i = 0; i < 5; i++) t.push((await automatik()).ms); return Math.round(t.sort((a, b) => a - b)[2]); };
    const m = { aus: await zeit({ [NEU]: "aus" }), an: await zeit({ [NEU]: "an" }), tz: process.env.TZ || "" };
    if (process.env.C2_VITESSE_MESSUNG) fs.writeFileSync(process.env.C2_VITESSE_MESSUNG, J(m));
    expect(m.an).toBeLessThan(m.aus);
  }, 900000);

  it("④ migration rejouée ; l'inverse rend netz_automatik_heute de 20261214120100 et retire les fonctions neuves", async () => {
    const corps = (f, name) => { const src = fs.readFileSync(f, "utf8"); const i = src.indexOf(`create or replace function public.${name}(`); const a = src.indexOf("$$", i) + 2; return src.slice(a, src.indexOf("$$", a)); };
    const autopilotHeute = corps("supabase/migrations/20261215121500_chiffres_regler_autopilot_einmal.sql", "netz_autopilot_heute");
    const prosrc = async (n) => (await q("select prosrc from pg_proc where proname = $1", [n]))[0]?.prosrc;
    expect(await prosrc("netz_autopilot_heute")).toBe(autopilotHeute);
    // la fonction neuve = celle d'hier + « offset 0 » (et ses deux commentaires), rien d'autre
    const neu = (await prosrc("netz_autopilot_heute_1222")).replace(/ offset 0\) j {3}-- C2-VITESSE-SERVEUR 1222 :[^\n]*/g, ") j");
    expect(neu).toBe(autopilotHeute);
    for (let i = 0; i < 2; i++) await W.exec(lies(MIG));
    await karte({ [NEU]: "an" }); expect((await automatik()).r).not.toMatch(/^fehler/);
    for (let i = 0; i < 2; i++) await W.exec(lies(INV));
    expect(await prosrc("netz_automatik_heute")).toBe(corps("supabase/migrations/20261214120100_autopilot_netz.sql", "netz_automatik_heute"));
    expect(await prosrc("netz_autopilot_heute")).toBe(autopilotHeute);
    expect((await q("select count(*)::int n from pg_proc where proname in ('perf_netz_automatik_heute_1222_an', 'netz_autopilot_heute_1222')"))[0].n).toBe(0);
    expect((await automatik()).r).not.toMatch(/^fehler/);
    await W.exec(lies(MIG));
  }, 900000);
});
