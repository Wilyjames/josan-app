// Z1, 25.12.2026 · 20261224016600 : la clé d'une cloche sans identifiant suit le jour de server_heute() (Berlin), pas celui de la session. Données inventées.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const N = "20261224016600_glocke_tag_berlin_1225", lies = (p) => fs.readFileSync(`supabase/${p}/${N}${p === "rollback" ? "_inverse" : ""}.sql`, "utf8");
let W; const q = async (s, p) => (await W.query(s, p)).rows;
const def = async () => (await q("select pg_get_functiondef('public.signale_v2_vor_einfuegen()'::regprocedure) d"))[0].d;
const heute = (tag) => W.exec(`create or replace function public.server_heute() returns date language sql stable as $$ select date '${tag}' $$`);
const glocke = () => q("insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text) values ($1, 'dispo:chefin', 'ma_absage', 'wichtig', 'Absage (Übung)', 'gleicher Text') on conflict do nothing", [KONTEN.chefin.sub]);
const kopien = async () => (await q("select count(*)::int n from public.notifications where empfaenger_id = $1 and titel = 'Absage (Übung)' and quelle_id like 'sv2:%'", [KONTEN.einsatzleiter.sub]))[0].n;

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', '{"concept:signale_v2_1216":"an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe(N, () => {
  it("retour puis repose : le corps d'avant, puis le même corps ; rejouer ne change rien", async () => {
    const neu = await def(); expect(neu).toContain("20261224016600"); expect(neu).not.toContain("current_date");
    await W.exec(lies("rollback")); const alt = await def(); expect(alt).toContain("current_date::text"); expect(alt).not.toContain("20261224016600");
    await W.exec(lies("migrations")); expect(await def()).toBe(neu); await W.exec(lies("migrations")); expect(await def()).toBe(neu);
  });
  it("même texte le même jour : une cloche ; le jour suivant à Berlin : une nouvelle (avant : avalée)", async () => {
    await W.exec("begin");
    try {
      await W.exec(lies("rollback")); await heute("2026-12-24"); await glocke(); await heute("2026-12-25"); await glocke(); expect(await kopien()).toBe(1);
      await q("delete from public.notifications where titel = 'Absage (Übung)'");
      await W.exec(lies("migrations")); await heute("2026-12-24"); await glocke(); await glocke(); expect(await kopien()).toBe(1);
      await heute("2026-12-25"); await glocke(); expect(await kopien()).toBe(2);
    } finally { await W.exec("rollback"); }
  });
});
