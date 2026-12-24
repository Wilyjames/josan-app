// ============================================================
//  FIX-SERVEUR 16.12 (audit 3, A1) — 20261216100000_zwilling_echo_still (PGlite, arbre entier).
//  Un faux realtime.send compte les signaux (PGlite n'a pas de schéma realtime).
//   ① clé AUS : chaque lecture écrit et signale (la boucle d'hier, pour mémoire) — corps d'hier
//   ② clé AN : une lecture sans changement n'écrit rien et ne signale rien ; un vrai changement = UN signal
//   ③ clé AN : letzte_am rafraîchi au plus toutes les 10 min, sans signal
//   ④ clé AN : un événement miroité inchangé reste ouvert (la liste des vus vient de q)
//   ⑤ même file servie, clé AUS ou AN ; l'inverse remet les corps d'hier
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const ZUSTAND = "zwilling:ein_zustand_1213";
const STILL = "zwilling:echo_still_1216";
const sub = (k) => KONTEN[k].sub;
let W;

const q = async (sql, p) => (await W.query(sql, p)).rows;
const als = async (k, sql, p) => {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = (await q(sql, p))[0].r;
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return `${e.code}`; }
};
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const ketten = (v) => q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value", [J(v)]);
const signale = async () => (await q("select count(*)::int n from realtime.gesendet"))[0].n;
const lesen = (k = "chefin") => als(k, "select public.zwilling_fakten_lesen() r");
const ohneNeu = (r) => (r && Array.isArray(r.fakten) ? r.fakten.map((f) => { const g = { ...f }; delete g.neu; delete g.letzte_am; return g; }) : r);   // et l'heure de la dernière redite : sans la clé, chaque lecture la redit   // « neu » = première lecture par la personne
const lesenZaehlen = async (k) => { const vor = await signale(); const r = await lesen(k); return { r, n: (await signale()) - vor }; };

const AUFNAHME = (stand2) => ({ id: "aufnahme:banc-1216", kette: "aufnahme", kontext: {}, abgebrochen: null,
  schritte: [{ code: "a", stand: "erledigt" }, { code: "b", stand: stand2 }, { code: "c", stand: "offen" }] });
const AUFTRAG = (stand) => ({ id: "neuer_auftrag:B-1216", kette: "neuer_auftrag", kontext: {}, abgebrochen: null, schritte: [{ code: "x", stand }] });

beforeAll(async () => {
  W = await weltAufbauen();
  await W.exec(`create schema if not exists realtime;
    create table realtime.gesendet (id serial primary key, thema text, am timestamptz default now());
    create or replace function realtime.send(p jsonb, e text, t text, priv boolean) returns void language sql
      as $f$ insert into realtime.gesendet (thema) values (t) $f$;
    grant usage on schema realtime to authenticated; grant insert on realtime.gesendet to authenticated;
    grant usage on sequence realtime.gesendet_id_seq to authenticated;`);
  await schalter({ [ZUSTAND]: "an" });
  await ketten([AUFNAHME("offen"), AUFTRAG("offen")]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① clé AUS : le corps d'hier", () => {
  it("chaque lecture réécrit les faits et signale, même sans changement (la boucle)", async () => {
    await ohne(STILL);
    await lesen();
    const a = await lesenZaehlen();
    const b = await lesenZaehlen();
    expect(a.n).toBeGreaterThan(1);
    expect(b.n).toBe(a.n);   // rien n'a changé, et pourtant autant de signaux
  });
});

describe("② clé AN : signal seulement après un vrai changement", () => {
  it("lecture sans changement : aucune écriture, aucun signal", async () => {
    await schalter({ [STILL]: "an" });
    await lesen();
    const vor = await q("select id, letzte_am, xmin::text x from public.zwilling_fakten where quelle in ('netz', 'ereignis') order by id");
    const { n } = await lesenZaehlen();
    expect(n).toBe(0);
    const nach = await q("select id, letzte_am, xmin::text x from public.zwilling_fakten where quelle in ('netz', 'ereignis') order by id");
    expect(nach).toEqual(vor);   // pas une ligne réécrite (xmin identique)
    expect((await lesenZaehlen("projektmanager")).n).toBe(0);
  });
  it("un vrai changement (l'étape 2 faite) : UN signal, une seule fois par transaction", async () => {
    await ketten([AUFNAHME("erledigt"), AUFTRAG("offen")]);
    const { n } = await lesenZaehlen();
    expect(n).toBe(1);
    const zu = await q("select offen from public.zwilling_fakten where quelle = 'netz' and herkunft = 'aufnahme' and id like '%#2'");
    expect(zu.every((x) => x.offen === false)).toBe(true);
    expect((await q("select count(*)::int n from public.zwilling_fakten where quelle = 'netz' and herkunft = 'aufnahme' and offen and id like '%#3'"))[0].n).toBe(1);
    expect((await lesenZaehlen()).n).toBe(0);
  });
});

describe("③ clé AN : la dernière mesure à 10 minutes près", () => {
  it("letzte_am vieux de 11 min : rafraîchi, sans signal (seul letzte_am change)", async () => {
    const vor = await signale();
    await q("update public.zwilling_fakten set letzte_am = now() - interval '11 minutes' where quelle = 'netz'");
    expect(await signale()).toBe(vor);   // une mise à jour de letzte_am seul ne signale pas
    const { n } = await lesenZaehlen();
    expect(n).toBe(0);
    const r = await q("select count(*) filter (where letzte_am > now() - interval '1 minute')::int frais, count(*)::int n from public.zwilling_fakten where quelle = 'netz' and offen");
    expect(r[0].frais).toBe(r[0].n);
  });
});

describe("④ clé AN : événements miroités", () => {
  it("un événement inchangé reste ouvert ; fermé quand la chaîne est faite (un signal)", async () => {
    const id = (await q("select id from public.zwilling_fakten where quelle = 'ereignis' and herkunft = 'neuer_auftrag'"))[0].id;
    expect((await lesenZaehlen("projektmanager")).n).toBe(0);
    expect((await q("select offen from public.zwilling_fakten where id = $1", [id]))[0].offen).toBe(true);
    await ketten([AUFNAHME("erledigt"), AUFTRAG("erledigt")]);
    expect((await lesenZaehlen("projektmanager")).n).toBe(1);
    expect((await q("select offen from public.zwilling_fakten where id = $1", [id]))[0].offen).toBe(false);
    await ketten([AUFNAHME("erledigt"), AUFTRAG("offen")]);   // rouvert par le miroir (fermé par lui)
    expect((await lesenZaehlen("projektmanager")).n).toBe(1);
    expect((await q("select offen from public.zwilling_fakten where id = $1", [id]))[0].offen).toBe(true);
  });
  it("un geste réel (zwilling_ereignis_melden) signale toujours", async () => {
    const vor = await signale();
    const r = await als("chefin", "select public.zwilling_ereignis_melden('planaenderung', 'baustelle', 'bs-1216', 'Planänderung (Banc)') r");
    expect(r.id).toBeTruthy();
    expect((await signale()) - vor).toBe(1);
  });
});

describe("⑤ même file servie ; l'inverse", () => {
  it("clé AUS ou AN : la même file (hors « neu »)", async () => {
    await schalter({ [STILL]: "an" });
    const an = ohneNeu(await lesen("projektmanager"));
    await ohne(STILL);
    const aus = ohneNeu(await lesen("projektmanager"));
    expect(an.fakten ?? an).toEqual(aus.fakten ?? aus);
  });
  it("l'inverse remet les corps d'hier et retire les déclencheurs", async () => {
    await W.exec(__anwenden(() => fs.readFileSync("supabase/rollback/20261216100000_zwilling_echo_still_inverse.sql", "utf8")));
    expect((await q("select count(*)::int n from pg_trigger where tgname like 'trg_98_zwilling_echo_%'"))[0].n).toBe(0);
    expect((await q("select count(*)::int n from pg_proc where proname in ('zwilling_echo_melden', 'zwilling_echo_still_an')"))[0].n).toBe(0);
    for (const f of ["zwilling_netz_spiegeln", "zwilling_ereignisse_spiegeln", "zwilling_mz_auftraege_spiegeln", "zwilling_echtzeit_melden"]) {
      expect((await q("select pg_get_functiondef(p.oid) d from pg_proc p where p.proname = $1", [f]))[0].d).not.toContain("echo_still");
    }
    await schalter({ [STILL]: "an" });   // clé sans effet après l'inverse : la boucle d'hier
    await lesen();
    expect((await lesenZaehlen()).n).toBeGreaterThan(1);
  });
});
