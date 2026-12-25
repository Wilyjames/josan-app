// FONCTIONS-1 (25.12.2026) · 20261224019100 (PGlite, arbre entier, données inventées) : clé éteinte = rien ; allumée = les mêmes préavis que la porte de l'écran, sans personne connectée ;
//  jamais deux lignes ; échéance passée ou cas réglé : fermé ; la porte de l'écran inchangée ; aucun droit pour l'app ; l'inverse garde les lignes.
import { anwendenOhneLesen } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => anwendenOhneLesen(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const NAME = "20261224019100_vorwarnung_takt_1225", MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`), T = "2026-12-28T06:00:00Z";
const AN = { "vernetzung:alle_tueren_1225": "an", "zwilling:q6_konzept_1213": "an", "zwilling:leitstand_voll_1213": "an" };
let db;
const q = async (s, p) => (await db.query(s, p)).rows, karte = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
const takt = async (t = T) => (await q("select public.zwilling_vorwarnung_takt($1::timestamptz) r", [t]))[0].r;
const warnungen = () => q("select titel, frist::text frist, inhaber, offen, melder, daten ->> 'quelle_fakt' von from public.zwilling_fakten where id like 'vorwarnung:%' order by daten ->> 'quelle_fakt'");
const fakt = (id, regel, frist, offen = true) => q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, frist, inhaber, offen) values ($1, 'kompass', 'banc', $2, 'Fall (erfunden)', $3::date, array['einsatzleiter'], $4)", [id, regel, frist, offen]);
const md5 = async () => (await q("select md5(prosrc) h from pg_proc where proname = 'zwilling_vorwarnung_melden'"))[0].h;

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await karte(AN); await q("update public.zwilling_fakten set offen = false where offen");
  await fakt("b:heute", "ln_fehlt", "2026-12-28"); await fakt("b:morgen", "aufgabe_blockiert", "2026-12-29"); await fakt("b:spaeter", "aufgabe_blockiert", "2026-12-31"); await fakt("b:zu", "ln_fehlt", "2026-12-28", false); await fakt("b:schicht", "schicht_offen", "2026-12-28");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("20261224019100 · die Vorwarnung kommt vom Server", () => {
  it("ein Schlüssel aus : nichts gelesen, nichts geschrieben", async () => { for (const k of Object.keys(AN)) { await karte({ [k]: "aus" }); expect(await takt()).toEqual({ aus: true }); await karte({ [k]: "an" }); } expect(await warnungen()).toEqual([]); });
  it("an : heute und morgen, an dieselben Zuständigen, ohne Person ; noch einmal : nichts doppelt", async () => {
    expect(await takt()).toEqual({ neu: 2, geschlossen: 0 }); expect(await takt()).toEqual({ neu: 0, geschlossen: 0 });
    expect(await warnungen()).toEqual([{ titel: "Frist heute: Fall (erfunden)", frist: "2026-12-28", inhaber: ["einsatzleiter"], offen: true, melder: [], von: "b:heute" }, { titel: "Frist morgen: Fall (erfunden)", frist: "2026-12-29", inhaber: ["einsatzleiter"], offen: true, melder: [], von: "b:morgen" }]);
  });
  it("am nächsten Tag : die von gestern zu, « morgen » wird « heute » ; geregelt : zu", async () => {
    expect(await takt("2026-12-29T06:00:00Z")).toEqual({ neu: 0, geschlossen: 1 }); expect((await warnungen()).map((w) => [w.titel, w.offen])).toEqual([["Frist heute: Fall (erfunden)", false], ["Frist heute: Fall (erfunden)", true]]);
    await q("update public.zwilling_fakten set offen = false where id = 'b:morgen'"); expect(await takt("2026-12-29T06:15:00Z")).toEqual({ neu: 0, geschlossen: 1 });
  });
  it("derselbe Satz wie die Tür des Bildschirms : gleiche Ausnahmen, gleiche Zeile", async () => {
    const [bild, server] = await Promise.all(["zwilling_vorwarnung_melden", "zwilling_vorwarnung_takt"].map(async (n) => (await q("select prosrc s from pg_proc where proname = $1", [n]))[0].s));
    const kern = (s) => s.slice(s.indexOf("select 'vorwarnung:'"), s.indexOf("on conflict (id)")).replace(/--[^\n]*/g, "").replace(/,\s*array\[ich\]/, "").replace(/\s+/g, " "); expect(kern(server)).toBe(kern(bild)); expect(kern(server).length).toBeGreaterThan(300);
  });
  it("Rechte : nur der Server ; nochmal gespielt gleich ; zurück : Zeilen bleiben, Tür des Bildschirms unberührt", async () => {
    const r = await q("select has_function_privilege('authenticated', 'public.zwilling_vorwarnung_takt(timestamptz)', 'execute') a, has_function_privilege('anon', 'public.zwilling_vorwarnung_takt(timestamptz)', 'execute') b"); expect(r[0]).toEqual({ a: false, b: false });
    const h = await md5(), n = (await warnungen()).length; await db.exec(MIG); await db.exec(INV); await db.exec(INV); expect(await q("select 1 from pg_proc where proname = 'zwilling_vorwarnung_takt'")).toEqual([]); expect(await md5()).toBe(h); expect((await warnungen()).length).toBe(n); await db.exec(MIG);
  });
});
