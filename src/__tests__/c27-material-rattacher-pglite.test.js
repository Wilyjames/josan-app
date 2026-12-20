// ============================================================
//  C27 (18.12.2026, PRIORITÉ 1 de la Chefin) — scripts/dispo/material-rattacher.mjs ENTIER sur PGlite, toutes
//  migrations : « GSM-R » / « Gsmr » / « GMSR » rattachés à l'article std-gmsr (« Orange-GSMR »), la ligne retirée du
//  bloc 4 remise les 7 jours ; sans --anwenden rien ne s'écrit ; photo relue ; compare-and-swap ; trace au Verlauf ;
//  retour depuis la photo. Plus la clé client fix:material_gsmr_1218 (AUS = clé d'hier). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { mkdtempSync, rmSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { packWeek, unpackWeek } from "../lib/woche.js";
import { planTabellenSchreiben } from "../../scripts/dispo/plan-tabellen.mjs";
import { main, PHOTO_PREFIX, tageLesen, istVon } from "../../scripts/dispo/material-rattacher.mjs";
import { materialSchluessel, artikelZuName } from "../modules/material/materialName.js";
import { schalterLeserSetzen } from "../lib/schalterKarte.js";
import { MATERIAL_GSMR_SCHALTER } from "../lib/materialGsmr1218.js";

const MASTER = "00000000-0000-4000-8000-00000000c271";
const W = "21.12-27.12.26";
const ART = { id: "std-gmsr", name: "Orange-GSMR", kategorie: "signalmittel", bestand: 6 };
const INVENTAR = [ART, { id: "probe-bake", name: "Bake", bestand: 10 }];
let db, dir;
//  Une requête de l'outil peut porter deux instructions (claims puis appel) : exec, lignes de la dernière.
const sql = async (_w, q) => { const r = await db.exec(q); return (r[r.length - 1] || { rows: [] }).rows; };
const roh = async (q, p) => (await db.query(q, p)).rows;

const leer = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "", status: "", kritisch: "", tp: "", ap: "", pnr: "", shareId: "", sap: "", sid: "" });
const kasten = (titel, mat, uhr = "07:00-15:00") => ({ addr: "", rechnr: "", titles: [titel, "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, (_, d) => ({ ...leer(), uhrzeit: uhr, kunde: `Kunde ${titel}`, sid: `${titel}-${d}` })),
  pers: [], mat });
const WOCHE = packWeek({ tag: W, monday: "2026-12-21", blocks: [
  kasten("Probe Nord", [{ tag: 0, name: "GSM-R", menge: 2 }, { tag: 1, name: "Gsmr (Koffer)", menge: 1 }, { tag: 2, name: "Bake", menge: 4 }]),
  kasten("Probe Sued", [{ tag: 3, name: "GMSR", menge: 1, artikelId: "probe-bake" }]),
  kasten("Probe West", []), kasten("Probe Ost", []),
  kasten("Kasten Probeberg", [], "22:00-06:00"),
] });

async function jouer(argv, opts = {}) {
  const out = [];
  const log = vi.spyOn(console, "log").mockImplementation((...a) => out.push(a.join(" ")));
  const err = vi.spyOn(console, "error").mockImplementation((...a) => out.push(`ERR ${a.join(" ")}`));
  let code;
  try { code = await main(argv, { sql, ...opts }); } finally { log.mockRestore(); err.mockRestore(); }
  return { code, text: out.join("\n") };
}
const lesenTab = async () => {
  await roh("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ user_role: "administrator", user_roles: ["administrator"] })]);
  const r = (await roh("select public.plan_woche_lesen($1)::text as r", [W]))[0].r;
  return unpackWeek(JSON.parse(r).woche);
};
const kv = async (k) => { const r = (await roh("select value, version from public.app_state where key = $1", [k]))[0]; return r ? { value: JSON.parse(r.value), version: r.version } : null; };
const ARGS = [`--welt=staging`, `--woche=${W}`, "--von=GSM-R|Gsmr|GMSR", "--artikel=std-gmsr", "--ergaenzen=4:0-6:1", "--kasten=Probeberg"];

beforeAll(async () => {
  dir = mkdtempSync(join(tmpdir(), "c27-material-"));
  process.env.JOSAN_SICHERUNG_DIR = dir;
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await roh("insert into auth.users (id, email) values ($1, 'master@c27.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'master@c27.test', 'disposition', 'master', true)", [MASTER]);
  await roh("insert into public.app_state (key, value, version) values ('state:material', $1, 4) on conflict (key) do update set value = excluded.value, version = 4", [JSON.stringify({ inventar: INVENTAR })]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [`plan:week:${W}`, JSON.stringify(WOCHE)]);
  expect((await planTabellenSchreiben(sql, null, W, WOCHE, MASTER)).ok).toBe(true);
}, 1800000);
afterAll(async () => { await db?.close(); if (dir) rmSync(dir, { recursive: true, force: true }); });
afterEach(() => schalterLeserSetzen(null));

describe("C27 · material-rattacher : GSM-R → std-gmsr, ligne remise, sûreté de woche-ersetzen", { timeout: 600000 }, () => {
  it("pur : jours, noms, clé client AUS = hier, AN = « Orange-GSMR » range sous gsmr", () => {
    expect(tageLesen("0-6")).toEqual([0, 1, 2, 3, 4, 5, 6]);
    expect(tageLesen("0,2,4")).toEqual([0, 2, 4]);
    expect(tageLesen("7")).toBeNull();
    expect(istVon("Gsmr (Koffer)", ["GSM-R"])).toBe(true);
    expect(istVon("Bake", ["GSM-R"])).toBe(false);
    schalterLeserSetzen(() => ({}));
    expect(materialSchluessel("Orange-GSMR")).toBe("orang gsmr");
    expect(artikelZuName("GSM-R", INVENTAR).artikel).toBeNull();
    schalterLeserSetzen(() => ({ [MATERIAL_GSMR_SCHALTER]: "an" }));
    expect(materialSchluessel("Orange-GSMR")).toBe("gsmr");
    expect(artikelZuName("GSM-R", INVENTAR).artikel.id).toBe("std-gmsr");
    expect(artikelZuName("Gsmr", INVENTAR).artikel.id).toBe("std-gmsr");
    expect(artikelZuName("GMSR", INVENTAR).artikel.id).toBe("std-gmsr");
    schalterLeserSetzen(() => ({ [MATERIAL_GSMR_SCHALTER]: "aus" }));
    expect(materialSchluessel("Orange-GSMR")).toBe("orang gsmr");
  });

  it("refus : article absent, bloc qui n'est pas le Kasten nommé, --anwenden sans --akteur — rien n'est écrit", async () => {
    const avant = await kv(`plan:week:${W}`);
    expect((await jouer(ARGS.map((a) => (a === "--artikel=std-gmsr" ? "--artikel=absent" : a)))).code).toBe(2);
    const r = await jouer(ARGS.map((a) => (a === "--kasten=Probeberg" ? "--kasten=Nirgendwo" : a)));
    expect(r.code).toBe(2); expect(r.text).toMatch(/ne contient pas « Nirgendwo »/);
    expect((await jouer([...ARGS, "--anwenden"])).code).toBe(2);
    expect((await kv(`plan:week:${W}`)).version).toBe(avant.version);
  });

  it("sans --anwenden : chaque ligne avant → après, sauvegarde relue, RIEN d'écrit", async () => {
    const avant = await kv(`plan:week:${W}`);
    const r = await jouer(ARGS);
    expect(r.code).toBe(0);
    expect(r.text).toMatch(/« GSM-R » \[sans article\] → « Orange-GSMR » \[std-gmsr\]/);
    expect(r.text).toMatch(/« Gsmr \(Koffer\) » \[sans article\] → « Orange-GSMR \(Koffer\) » \[std-gmsr\]/);
    expect(r.text).toMatch(/« GMSR » porte déjà l'article probe-bake — laissé/);
    expect((r.text.match(/^ {2}\+ bloc 4/gm) || []).length).toBe(7);
    expect(r.text).toMatch(/Rien n'a été écrit/);
    expect((await kv(`plan:week:${W}`)).version).toBe(avant.version);
    expect((await roh("select count(*)::int as n from public.app_state where key like $1", [`${PHOTO_PREFIX}%`]))[0].n).toBe(0);
    expect(readdirSync(dir).some((f) => f.startsWith("MATERIAL-SAUVEGARDE-staging-"))).toBe(true);
  });

  let ts;
  it("--anwenden : photo relue, tables (CAS) + copie KV, trace au Verlauf, relecture ; second passage : rien à faire", async () => {
    const kvAvant = await kv(`plan:week:${W}`);
    const evAvant = (await roh("select count(*)::int as n from public.event_log where aktion = 'plan_material_zugeordnet'"))[0].n;
    const r = await jouer([...ARGS, "--anwenden", `--akteur=${MASTER}`]);
    expect(r.code, r.text).toBe(0);
    ts = /--wiederherstellen=(\S+)/.exec(r.text)[1];
    const photo = await kv(`${PHOTO_PREFIX}${ts}`);
    expect(photo.value.tabellen.tag).toBe(W);
    const nach = await lesenTab();
    const m0 = nach.blocks[0].mat;
    expect(m0.find((z) => z.tag == 0).name).toBe("Orange-GSMR");
    expect(m0.find((z) => z.tag == 0).artikelId).toBe("std-gmsr");
    expect(m0.find((z) => z.tag == 0).menge).toBe(2);
    expect(m0.find((z) => z.tag == 1).name).toBe("Orange-GSMR (Koffer)");
    expect(m0.find((z) => z.tag == 2).name).toBe("Bake");
    expect(m0.find((z) => z.tag == 2).artikelId || "").toBe("");
    expect(nach.blocks[1].mat[0]).toMatchObject({ name: "GMSR", artikelId: "probe-bake" });
    const m4 = nach.blocks[4].mat;
    expect(m4.map((z) => Number(z.tag)).sort()).toEqual([0, 1, 2, 3, 4, 5, 6]);
    for (const z of m4) expect(z).toMatchObject({ name: "Orange-GSMR", artikelId: "std-gmsr", menge: 1 });
    const kvNach = await kv(`plan:week:${W}`);
    expect(kvNach.version).toBe(kvAvant.version + 1);
    expect(unpackWeek(kvNach.value).blocks[4].mat.length).toBe(7);
    expect((await roh("select count(*)::int as n from public.event_log where aktion = 'plan_material_zugeordnet'"))[0].n).toBe(evAvant + 1);
    const nochmal = await jouer([...ARGS, "--anwenden", `--akteur=${MASTER}`]);
    expect(nochmal.code).toBe(0); expect(nochmal.text).toMatch(/Rien à faire/);
  });

  it("course : un Kasten change entre lecture et écriture → le serveur (empreintes par Kasten) garde le sien, l'outil le dit à la relecture, rc  1", async () => {
    const basis = await lesenTab();
    //  Une ligne à rattacher (bloc 3), sinon l'outil n'a rien à écrire.
    const mitArbeit = packWeek({ ...basis, blocks: basis.blocks.map((b, i) => (i === 3 ? { ...b, mat: [{ tag: 1, name: "Gsmr", menge: 1 }] } : b)) });
    expect((await planTabellenSchreiben(sql, null, W, mitArbeit, MASTER)).ok).toBe(true);
    const vorher = await lesenTab();
    const r = await jouer([...ARGS, "--anwenden", `--akteur=${MASTER}`], {
      sql: async (w, q) => {
        if (/plan_woche_schreiben/.test(q) && !globalThis.__c27_einmal) {
          globalThis.__c27_einmal = true;
          const bouge = packWeek({ ...vorher, blocks: vorher.blocks.map((b, i) => (i === 2 ? { ...b, mat: [{ tag: 0, name: "GSM-R", menge: 5 }] } : b)) });
          expect((await planTabellenSchreiben(sql, null, W, bouge, MASTER)).ok).toBe(true);
        }
        return sql(w, q);
      },
    });
    delete globalThis.__c27_einmal;
    expect(r.code, r.text).toBe(1);
    expect(r.text).toMatch(/1 ligne\(s\) restent sans article/);
    const nach = await lesenTab();
    //  Le Kasten de l'autre : son écriture gardée, jamais écrasée par notre lecture d'avant.
    expect(nach.blocks[2].mat[0]).toMatchObject({ name: "GSM-R", menge: 5 });
    expect(nach.blocks[2].mat[0].artikelId || "").toBe("");
    //  Les Kästen que personne n'a touchés : rattachés.
    expect(nach.blocks[3].mat[0]).toMatchObject({ name: "Orange-GSMR", artikelId: "std-gmsr" });
    //  Relancer l'outil finit le travail.
    const encore = await jouer([...ARGS, "--anwenden", `--akteur=${MASTER}`]);
    expect(encore.code, encore.text).toBe(0);
    expect((await lesenTab()).blocks[2].mat[0]).toMatchObject({ name: "Orange-GSMR", artikelId: "std-gmsr", menge: 5 });
  });

  it("retour : --wiederherstellen sans --anwenden ne touche rien ; avec, la semaine photographiée revient (tables + KV)", async () => {
    const essai = await jouer(["--welt=staging", `--wiederherstellen=${ts}`]);
    expect(essai.code).toBe(0); expect(essai.text).toMatch(/PLAN DE RETOUR/);
    const r = await jouer(["--welt=staging", `--wiederherstellen=${ts}`, "--anwenden"]);
    expect(r.code, r.text).toBe(0);
    const nach = await lesenTab();
    expect(nach.blocks[0].mat.find((z) => z.tag == 0)).toMatchObject({ name: "GSM-R" });
    expect(nach.blocks[4].mat.length).toBe(0);
    expect(unpackWeek((await kv(`plan:week:${W}`)).value).blocks[4].mat.length).toBe(0);
  });
});
