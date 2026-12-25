// FONCTIONS-1 (25.12.2026) · 20261224019700 (PGlite, arbre entier, données inventées) : clé éteinte = refus ; le premier regard d'un compte note tout ce qui est déjà là, sauf ce qui a déjà
//  son ordre ; ensuite rien ne s'ajoute ; vieux pour l'un, vieux pour tous ; Mitarbeiter et anon refusés ; l'inverse enlève tout, deux fois.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code } from "../m2-s-droits/_welt.js";

const F = "20261224019700_tueren_nur_neues_1225", lies = (p) => fs.readFileSync(path.join(process.cwd(), "supabase", p), "utf8"), HIN = lies(`migrations/${F}.sql`), ZURUECK = lies(`rollback/${F}_inverse.sql`), G = "pl.koordination.anfrageAlsAufgabe";
let W; const q = async (s, p) => (await W.query(s, p)).rows;
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const ruf = (wer, l, g = G) => als(W, wer, () => W.query("select public.zwilling_tueren_anfang($1, $2::text[]) r", [g, l])), alt = async (...a) => (await ruf(...a)).rows[0].r.sort();
beforeAll(async () => {
  W = await weltAufbauen(); await schalter({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "zwilling:regler_1213": "an", "vernetzung:alle_tueren_1225": "aus" });
  await q("insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status) values ('p:laeuft', $1, 'D5.koordination.anfrageAlsAufgabe', null, '{}'::jsonb, 4, 'einspruch_frist')", [G]);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("20261224019700 · der Zwilling nimmt nur, was nach dem Einschalten entsteht", () => {
  it("Schlüssel aus : 55000, nichts notiert", async () => { expect(await code(ruf("chefin", ["p:1"]))).toBe("55000"); expect(await q("select 1 from public.zwilling_tueren_anfang")).toEqual([]); });
  it("erster Blick : alles alt, außer was schon einen Auftrag hat ; danach ist Neues neu", async () => {
    await schalter({ "vernetzung:alle_tueren_1225": "an" }); expect(await alt("chefin", ["p:1", "p:2", "p:2", "p:laeuft"])).toEqual(["p:1", "p:2"]); expect(await alt("chefin", ["p:1", "p:2", "p:3"])).toEqual(["p:1", "p:2"]); expect(await alt("chefin", ["p:3"])).toEqual([]);
  });
  it("jede Tür für sich ; ein leerer erster Blick zählt", async () => { expect(await alt("chefin", [], "x.andere")).toEqual([]); expect(await alt("chefin", ["p:1"], "x.andere")).toEqual([]); });
  it("Mitarbeiter und anon : nein ; Angaben ungültig : 22023 ; kein Zugriff auf die Tabellen", async () => {
    expect(await code(ruf("ma", ["p:1"]))).toBe("42501"); expect(await code(ruf("anon", ["p:1"]))).toBe("42501"); expect(await code(ruf("chefin", ["p:1"], " "))).toBe("22023");
    for (const t of ["zwilling_tueren_anfang", "zwilling_tueren_alt"]) expect(await code(als(W, "chefin", () => W.query(`select * from public.${t}`))), t).toBe("42501");
  });
  it("noch einmal gespielt : nichts verloren ; zurück, zweimal, und wieder hin", async () => { await W.exec(HIN); expect(await alt("chefin", ["p:1", "p:3"])).toEqual(["p:1"]); await W.exec(ZURUECK); await W.exec(ZURUECK); expect(await code(ruf("chefin", ["p:1"]))).toBe("42883"); await W.exec(HIN); expect(await alt("chefin", ["p:9"])).toEqual(["p:9"]); });
});
