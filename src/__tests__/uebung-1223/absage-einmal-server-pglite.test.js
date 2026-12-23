// C2-UEBUNG 23.12.2026 : 20261223144000, eine Absage klingelt je Person einmal (PGlite, ganzer Baum, erfundene Daten).
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const N = "20261223144000_absage_einmal_je_person_1223", lies = (p) => fs.readFileSync(`supabase/${p}/${N}${p === "rollback" ? "_inverse" : ""}.sql`, "utf8");
let W; const q = async (s, p) => (await W.query(s, p)).rows;
const rumpf = async () => (await q("select prosrc from pg_proc where proname = 'signale_v2_vor_einfuegen'"))[0].prosrc;
const glocke = (k, id, an) => q(`insert into public.notifications (empfaenger_id, an, typ, prioritaet, titel, text, quelle_id) values ($1, $2, 'ma_absage', 'wichtig', 'Absage (Übung)', 'x', $3) on conflict do nothing`, [KONTEN[k].sub, an, id]);
const absage = async (n) => { for (const k of ["chefin", "einsatzleiter", "master"]) await glocke(k, `ma-meldung:${n}:dispo:${k}`, `dispo:${k}`); };
const beiEl = async (n) => (await q("select n.quelle_id from public.notifications n where n.empfaenger_id = $1 and n.quelle_id like $2 order by 1", [KONTEN.einsatzleiter.sub, `%${n}%`])).map((x) => x.quelle_id);

beforeAll(async () => {
  W = await weltAufbauen();
  await q(`insert into public.app_config (key, value) values ('read_from', '{"concept:signale_v2_1216":"an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("20261223144000", () => {
  it("vorher (Inverse): dieselbe Absage dreimal bei derselben Person", async () => {
    await W.exec(lies("rollback")); await absage("alt"); expect(await beiEl("alt")).toHaveLength(3);
  });
  it("nachher: einmal, unter der Kennung, die der Rückzug sucht; ein zweites Anlegen ändert nichts", async () => {
    await W.exec(lies("migrations")); const r = await rumpf(); await W.exec(lies("migrations")); expect(await rumpf()).toBe(r);
    await absage("neu"); expect(await beiEl("neu")).toEqual(["ma-meldung:neu:dispo:einsatzleiter"]);
    await absage("zwei"); expect(await beiEl("zwei")).toHaveLength(1);
  });
  it("eine Kennung ohne Adresse am Ende behält ihre alte Form; die Kopie allein kommt an", async () => {
    await glocke("chefin", "frei-9", "dispo:chefin"); expect(await beiEl("frei-9")).toEqual(["frei-9:sv2:einsatzleiter"]);
    await glocke("master", "ma-meldung:allein:dispo:master", "dispo:master"); expect(await beiEl("allein")).toEqual(["ma-meldung:allein:dispo:einsatzleiter"]);
  });
  it("die Inverse gibt den alten Rumpf zurück", async () => {
    const neu = await rumpf(); await W.exec(lies("rollback")); const alt = await rumpf(); expect(alt).not.toContain("20261223144000");
    await W.exec(lies("migrations")); expect(await rumpf()).toBe(neu); await W.exec(lies("rollback")); expect(await rumpf()).toBe(alt);
  });
});
