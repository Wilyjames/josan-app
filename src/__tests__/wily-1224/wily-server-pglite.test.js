// S5 · 24.12.2026 — L'assistant s'appelle Wily dans les textes du serveur (20261224007200) ; l'inverse rend chaque texte d'avant, à l'octet.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { weltAufbauen } from "../team-t2k/_welt.js";

const M = "20261224007200_wily_name_1224.sql", lies = (p) => fs.readFileSync(new URL(`../../../supabase/${p}`, import.meta.url), "utf8");
const FN = ["josan_relais_stellen", "smart_dauerauftraege_vorbereiten", "josan_wachen_pruefen"], TAB = [["jumeau_katalog_1216", "ablauf_name, titel"], ["rechte_katalog", "label, erklaerung"], ["zwilling_katalog", "bildschirm, eintrag, erklaerung, ausloeser"]];
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const alles = async () => ({ fn: await q("select p.proname, pg_get_functiondef(p.oid) d, p.proacl::text a from pg_proc p where p.proname = any($1) order by 1, pg_get_function_identity_arguments(p.oid)", [FN]),
  tab: await Promise.all(TAB.map(([t, s]) => q(`select ${s} from public.${t} order by ${s}`))) });
beforeAll(async () => { db = await weltAufbauen({ ohne: [M] }); }, 900_000);
afterAll(async () => { await db?.close(); });

describe("Wily, côté serveur", () => {
  it("trois cloches et les catalogues disent Wily ; l'entreprise reste Josan ; droits inchangés ; l'inverse rend tout", async () => {
    const vor = await alles(); expect(JSON.stringify(vor)).toContain("Josan erinnert dich");
    await db.exec(lies("migrations/" + M)); await db.exec(lies("migrations/" + M));
    const neu = await alles(), text = JSON.stringify(neu);
    for (const s of ["Wily erinnert dich", "Wily hat etwas vorbereitet", "Frage von Wily, für eine andere Stelle", "Menü: Wily", "Wily-Bilanz sehen und anlegen", "Einplanung über Wily"]) expect(text, s).toContain(s);
    const rest = [...neu.tab.flat().flatMap((r) => Object.values(r)), ...neu.fn.flatMap((f) => f.d.split("\n").map((z) => z.replace(/--.*$/, "")))].filter((x) => /Josan/.test(String(x)));
    for (const x of rest) expect(x).toMatch(/Josan(?: \/ Fremdfirma|-Formular| ou d'une entreprise)/);
    expect(neu.fn.map((f) => f.a)).toEqual(vor.fn.map((f) => f.a));
    await db.exec(lies(`rollback/${M.replace(".sql", "_inverse.sql")}`)); await db.exec(lies(`rollback/${M.replace(".sql", "_inverse.sql")}`));
    expect(await alles()).toEqual(vor);
  });
});
