// QUELLEN · AUDIT R01–R60 M13 (19.12.2026) — R35 « tous les navigateurs fermés pendant une échéance ».
// La réserve de la recette disait : le passage d'une échéance SANS AUCUN CLIENT n'est pas rejouable en banc. Ce banc le rejoue :
// arbre entier des migrations (PGlite, _welt.js), AUCUNE session (ni request.jwt.claims, ni rôle authenticated/anon/service_role) :
// les commandes des jobs pg_cron V2 sont lues TELLES QU'ÉCRITES dans les migrations (cron.schedule) et exécutées comme pg_cron
// les lance (rôle propriétaire du job, sans client). Les constats sont déjà échus (panne déclarée, cloche Fahrer d'hier, LV knapp).
// Clés AUS → indisponibilité dite ({aus:true} / 0), rien écrit. Clés AN → les contrôles continuent ; un 2ᵉ passage et la relecture
// client à la reconnexion ne créent aucun doublon. Données inventées ; aucune paie, aucun motif d'absence, aucune ville.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const lies = (f) => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", f), "utf8");

/** La commande d'un job, telle que la migration la confie à cron.schedule (le dernier appel pour ce nom). */
function befehl(datei, job) {
  const src = lies(datei);
  const re = new RegExp(`cron\\.schedule\\(\\s*'${job}'\\s*,\\s*'[^']*'\\s*,\\s*(\\$(\\w*)\\$([\\s\\S]*?)\\$\\2\\$|'([^']*)')`, "g");
  const alle = [...src.matchAll(re)];
  if (!alle.length) throw new Error(`job ${job} introuvable dans ${datei}`);
  const m = alle[alle.length - 1];
  return (m[3] ?? m[4]).trim();
}
const JOBS = {
  "v2-ereignisse-r10": befehl("20261218500000_v2_ereignisse_r10.sql", "v2-ereignisse-r10"),
  "v2-befund-l2": befehl("20261218525000_v2_befund_l2.sql", "v2-befund-l2"),
  "signale-v2-digest": befehl("20261216300000_signale_v2.sql", "signale-v2-digest"),
  "waechter-uhr": befehl("20261031122000_w1k2_waechter_uhr.sql", "waechter-uhr"),
};
// le chemin de relecture du client (zwilling_fakten_lesen) : AN en prod (ist-prod-1219-0050.json), AN ici dans tous les cas
const ZUSTAND = "zwilling:ein_zustand_1213";
const KEYS = ["concept:v2_ereignisse_r10_1218", "concept:v2_befund_l2_1218", "concept:signale_v2_1216"];

let W;
let q;
/** Un passage de pg_cron : la commande seule, sans client (aucune claim, rôle du propriétaire du job). */
async function cronLauf(job) {
  await W.exec("begin");
  try {
    const claims = (await q("select current_setting('request.jwt.claims', true) c"))[0].c;
    const rolle = (await q("select current_user u"))[0].u;
    const r = (await q(JOBS[job]))[0];
    await W.exec("commit");
    return { r: r ? Object.values(r)[0] : null, claims, rolle };
  } catch (e) { await W.exec("rollback"); throw e; }
}
/** La relecture d'un client qui se reconnecte : le chemin réel du client (zwillingZustand/laden.js → rpc zwilling_fakten_lesen). */
async function client(konto, sql, p) {
  await W.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[konto].sub, role: "authenticated" })]);
    await W.exec("set local role authenticated");
    const r = await q(sql, p);
    await W.exec("commit");
    return r;
  } catch (e) { await W.exec("rollback"); return [{ r: { fehler: `${e.code} ${e.message}` } }]; }
}
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J({ ...Object.fromEntries(KEYS.map((k) => [k, an ? "an" : "aus"])), [ZUSTAND]: "an" })]);
const UNSERE = ["panne", "fahrer_fehlt", "lv_knapp"];
const fakten = () => q(`select id, herkunft, offen from public.zwilling_fakten where quelle = 'ereignis' and herkunft = any($1) order by id`, [UNSERE]);
const zahl = async (t) => Number((await q(`select count(*) n from public.${t}`))[0].n);
const heute = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());   // 24.12 (005500) : une Fahrt d'hier est passée, elle ne manque plus de Fahrer

beforeAll(async () => {
  W = await weltAufbauen();
  q = async (sql, p) => (await W.query(sql, p)).rows;
  // constats déjà échus, posés AVANT les clés (comme en prod : la source existe, le contrôle tourne ou non)
  await q(`insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value`,
    [J({ fahrzeuge: [{ id: "fz-r35" }], ereignisse: [{ id: "p1", fahrzeugId: "fz-r35", typ: "panne", panneStatus: "gemeldet", createdAt: new Date(Date.now() - 3600e3).toISOString() }] })]);
  const an = KONTEN.fahrgemeinschaft.sub;
  await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id)
    values ($1, 'dispo:fahrgemeinschaft', 'fahrgemeinschaft_fahrer_fehlt', 'info', 'Fahrer fällt aus', 'Probe', $2),
           ($1, 'dispo:fahrgemeinschaft', 'lv_verbrauch', 'info', 'LV knapp', 'Probe', 'lv-verbrauch:prj-r35:los-1:projektmanager')`,
    [an, `fahrt-fahrer-fehlt:ma-r35:${heute()}`]);
  // une cloche « digest » non lue : ce que la Sammelmeldung doit regrouper
  await q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, daten, quelle_id)
    values ($1, 'dispo:chefin', 'r35_probe', 'info', 'Probe', 'Probe', '{"signal_kanal":"digest","signal_typ":"r35_probe"}', 'r35-digest-1')`, [KONTEN.chefin.sub]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("R35 · ① les commandes des jobs, telles que pg_cron les lance", () => {
  it("R35 : quatre jobs, une commande chacun, lue dans la migration (aucune réécrite par le banc)", () => {
    expect(JOBS).toEqual({
      "v2-ereignisse-r10": "select public.v2_ereignisse_r10_ticken(now())",
      "v2-befund-l2": "select public.v2_befund_l2_ticken(now())",
      "signale-v2-digest": "select public.signale_v2_digest_zustellen()",
      "waechter-uhr": "select public.waechter_uhr_ticken()",
    });
  });
});

describe("R35 · ② clés AUS, aucun navigateur : l'indisponibilité est dite, rien n'est écrit", () => {
  it("R35 : {aus:true} pour les deux contrôles V2, 0 Sammelmeldung ; zwilling_fakten et notifications inchangés", async () => {
    await schalter(false);
    const f0 = await zahl("zwilling_fakten");
    const n0 = await zahl("notifications");
    const r10 = await cronLauf("v2-ereignisse-r10");
    expect(r10.claims ?? "").toBe("");                          // aucun client
    expect(["anon", "authenticated", "service_role"]).not.toContain(r10.rolle);
    expect(r10.r).toEqual({ aus: true });
    expect((await cronLauf("v2-befund-l2")).r).toEqual({ aus: true });
    expect((await cronLauf("signale-v2-digest")).r).toBe(0);
    expect(await zahl("zwilling_fakten")).toBe(f0);
    expect(await zahl("notifications")).toBe(n0);
  });
});

describe("R35 · ③ clés AN, aucun navigateur, échéance du jour : les contrôles continuent", () => {
  let ERST;
  it("R35 : panne, Fahrer d'aujourd'hui, LV knapp → faits ouverts ; la Sammelmeldung part ; sans aucune session", async () => {
    await schalter(true);
    const r10 = await cronLauf("v2-ereignisse-r10");
    expect(r10.claims ?? "").toBe("");
    expect(r10.r).toMatchObject({ aus: false });
    expect((await cronLauf("v2-befund-l2")).r).toMatchObject({ aus: false, gemeldet: 2 });
    expect((await cronLauf("signale-v2-digest")).r).toBe(1);
    ERST = await fakten();
    expect(ERST.map((x) => [x.herkunft, x.offen])).toEqual(expect.arrayContaining([
      ["panne", true], ["fahrer_fehlt", true], ["lv_knapp", true]]));
    const fr = await q("select frist::text f from public.zwilling_fakten where herkunft = 'fahrer_fehlt'");
    expect(fr[0].f).toBe(heute());
    expect(JSON.stringify(ERST)).not.toMatch(/ma-r35/);         // ni maId ni nom ne sortent
  });
  it("R35 : un 2ᵉ passage (et un 3ᵉ, 15 min plus tard côté pg_cron) ne crée aucun doublon", async () => {
    const n1 = await zahl("notifications");
    for (let i = 0; i < 2; i += 1) {
      await cronLauf("v2-ereignisse-r10");
      await cronLauf("v2-befund-l2");
      expect((await cronLauf("signale-v2-digest")).r).toBe(0);
    }
    expect(await fakten()).toEqual(ERST);
    expect(await zahl("notifications")).toBe(n1);
  });
  it("R35 : la relecture du client à la reconnexion voit les mêmes faits, une fois chacun, et ne sonne qu'une fois", async () => {
    const lesen = async () => (await client("fahrgemeinschaft", "select public.zwilling_fakten_lesen() r"))[0].r.fakten
      ?.filter((x) => UNSERE.includes(x.herkunft));
    const a = await lesen();
    expect(Array.isArray(a)).toBe(true);
    expect(a.map((x) => x.herkunft).sort()).toEqual(["fahrer_fehlt", "panne"]);   // inhaber fahrgemeinschaft ; lv_knapp n'est pas à lui
    expect(a.every((x) => x.neu)).toBe(true);
    const b = await lesen();                                     // reconnexion
    expect(b.map((x) => x.id)).toEqual(a.map((x) => x.id));
    expect(b.some((x) => x.neu)).toBe(false);                   // aucune 2ᵉ sonnerie
    expect(new Set(b.map((x) => x.id)).size).toBe(b.length);
    expect(await fakten()).toEqual(ERST);                       // la relecture ne double aucun fait
  });
  it("R35 : waechter-uhr tourne aussi sans client, deux fois, sans doublon de cloche", async () => {
    const n1 = await zahl("notifications");
    const a = await cronLauf("waechter-uhr");
    expect(a.claims ?? "").toBe("");
    const n2 = await zahl("notifications");
    await cronLauf("waechter-uhr");
    expect(await zahl("notifications")).toBe(n2);
    expect(n2).toBeGreaterThanOrEqual(n1);
  });
});
