// 24.12.2026 (Chef : « Corrige toutes les erreurs. ») — die Fehlalarme der Abläufe, Aufgaben und des Zwillings : gestern falsch, jetzt still ; der echte Fall sonnt weiter. Alles ERFUNDEN.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, KONTEN } from "../droits-fuites/_basis.js";

const N = "20261224005800_fehlalarme_ablaeufe_1224", lies = (p) => fs.readFileSync(p, "utf8");
const M = lies(`supabase/migrations/${N}.sql`), I = lies(`supabase/rollback/${N}_inverse.sql`);
const sub = (k) => KONTEN[k].sub, J = JSON.stringify;
const MI = "2026-12-16T09:00:00Z", uuid = (i) => `00000000-0000-4000-9000-${String(i).padStart(12, "0")}`;   // Mittwoch, 10 Uhr
let db;
const q = async (s, p) => (await db.query(s, p)).rows, r1 = async (s, p) => (await q(s, p))[0].r;
const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [J(o)]);
const kv = (k, v) => q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, J(v)]);
const als = (k) => q("select set_config('request.jwt.claims', $1, true)", [J({ sub: sub(k), role: "authenticated" })]);
const glocke = (typ, quelle, titel, text = "x") => q("insert into public.notifications (empfaenger_id, typ, prioritaet, titel, text, quelle_id) values ($1, $2, 'wichtig', $3, $4, $5)", [sub("chefin"), typ, titel, text, quelle]);
/** Dieselbe Szene mit dem Stand von gestern und mit dem neuen → [gestern, jetzt]. */
async function beide(szene) {
  const aus = [];
  for (const sql of [I, M]) { await db.exec("begin"); try { await db.exec("set local session_replication_role = replica"); await db.exec(sql); aus.push(await szene()); } finally { await db.exec("rollback"); } }
  return aus;
}
beforeAll(async () => { db = await basisAufbauen(); await db.exec(M); await db.exec(I); await db.exec(M); }, 600_000);
afterAll(async () => { await db?.close(); });

it("ein anderer Körper als erwartet : die Migration hält an und ändert nichts", async () => {
  await db.exec("begin");
  try { await db.exec("create or replace function public.zwilling_stau_rechnen(p_jetzt timestamptz default now()) returns jsonb language sql stable as $x$ select '[]'::jsonb $x$"); await expect(db.exec(M)).rejects.toThrow(/anderer Körper/); } finally { await db.exec("rollback"); }
});

describe("Funktion ungedeckt, Fahrer, Unterkunft (v2_befund_l2_ticken)", () => {
  const offen = async (art) => (await q("select titel, objekt_ref ref from public.zwilling_fakten where herkunft = $1 and offen order by ref", [art]));
  const ticken = async () => { await schalter({ "concept:v2_befund_l2_1218": "an", "zwilling:eine_verteilung_1213": "an" }); return r1("select public.v2_befund_l2_ticken($1::timestamptz) r", [MI]); };
  const funktion = (id, name) => q("insert into public.tagesbericht_funktionen (id, name) values ($1, $2)", [id, name]);
  it("das Profil trägt sie, wie im Motor : still ; niemand trägt sie und ein Ablauf braucht sie : Alarm mit Namen ; nichts braucht sie : still", async () => {
    const [g, j] = await beide(async () => {
      await q("update public.tagesbericht_funktionen set archiviert_am = now() where archiviert_am is null");
      await funktion("probe_profil", "Tank prüfen"); await funktion("probe_leer", "Lager zählen"); await funktion("probe_ungenutzt", "Alt");
      await q("insert into public.tagesbericht_funktion_abteilungen (funktion_id, rolle) values ('probe_profil', 'kraftstoff')");
      await q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ('probe', 'Probe', $1::jsonb)", [J([{ nr: 1, funktion_id: "probe_profil", titel: "A" }, { nr: 2, funktion_id: "probe_leer", titel: "B" }])]);
      await ticken(); return offen("verantwortlich_fehlt");
    });
    expect(g.map((x) => x.ref)).toEqual(["probe_leer", "probe_profil", "probe_ungenutzt"]);
    expect(j).toEqual([{ ref: "probe_leer", titel: "Funktion ungedeckt: Lager zählen — Vertretung oder Übergabe klären" }]);
  });
  it("Fahrer : die Fahrt von gestern ist vorbei, die von morgen nicht", async () => {
    const [g, j] = await beide(async () => { await glocke("fahrgemeinschaft_fahrer_fehlt", "fahrt-fahrer-fehlt:a:2026-12-15", "x"); await glocke("fahrgemeinschaft_fahrer_fehlt", "fahrt-fahrer-fehlt:b:2026-12-17", "x"); await ticken(); return (await offen("fahrer_fehlt")).length; });
    expect([g, j]).toEqual([1, 1]);   // P1 (005500) : schon still, bleibt still
  });
  it("Unterkunft : Zeitraum vorbei oder ein anderer Aufenthalt : still ; sonst Alarm", async () => {
    const [g, j] = await beide(async () => {
      await kv("state:unterkunft", { unterkuenfte: [{ id: "h", belegungen: [{ id: "neu", maId: "m2", von: "2026-12-14", bis: "" }, { id: "alt", maId: "m3", von: "2026-11-01", bis: "2026-11-05" }] }] });
      for (const [ma, z] of [["m1", "01.12.2026 → 10.12.2026"], ["m2", "14.12.2026 → 20.12.2026"], ["m3", "14.12.2026 → 20.12.2026"], ["m4", "14.12.2026 → offen"]]) await glocke("unterkunft_zugewiesen", `uk-belegt:${ma}:b-${ma}`, "Aufenthalt entfernt", `Haus — ${z} entfällt.`);
      await ticken(); return (await offen("unterkunft_weg")).map((x) => x.ref);
    });
    expect(g).toEqual(["b-m2", "b-m3", "b-m4"]); expect(j).toEqual(["b-m3", "b-m4"]);
  });
});

describe("Frist heute / Frist morgen", () => {
  const HEUTE = "(now() at time zone 'Europe/Berlin')::date";
  const fakt = (id, regel, plus) => q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, frist, schwere, inhaber) values ($1, 'ereignis', 'probe', $2, $1, ${HEUTE} + $3::int, 'orange', '{chefin}')`, [id, regel, plus]);
  const vor = () => q("select titel from public.zwilling_fakten where id like 'vorwarnung:%' and offen order by titel").then((x) => x.map((y) => y.titel));
  it("verschobene Frist : das Vorwarnen fällt ; ein schon geschehener Fakt wird nicht angekündigt", async () => {
    const [g, j] = await beide(async () => {
      await schalter({ "zwilling:q6_konzept_1213": "an", "zwilling:ein_zustand_1213": "an", "zwilling:leitstand_1213": "an", "zwilling:leitstand_voll_1213": "an" }); await als("chefin");
      await fakt("probe:a", "rechnung_fehlt", 1); await fakt("probe:b", "verantwortlich_fehlt", 0);
      await q("select public.zwilling_vorwarnung_melden()"); await q(`update public.zwilling_fakten set frist = ${HEUTE} + 9 where id = 'probe:a'`);
      await q("select public.zwilling_vorwarnung_melden()"); return vor();
    });
    expect(g).toEqual(["Frist heute: probe:b", "Frist morgen: probe:a"]); expect(j).toEqual([]);
  });
  it("in der Nacht wird aus « morgen » « heute », auch wenn noch niemand die App geöffnet hat", async () => {
    const [g, j] = await beide(async () => {
      await schalter({ "zwilling:selbst_aufraeumen_1223": "an" }); await fakt("probe:c", "rechnung_fehlt", 0);
      await q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, frist, schwere, daten) values ('vorwarnung:c', 'ereignis', 'vorausblick', 'frist_droht', 'Frist morgen: probe:c', ${HEUTE}, 'orange', '{"quelle_fakt": "probe:c"}')`);
      await q("select public.zwilling_tag_vorbei_schliessen(now())"); return vor();
    });
    expect(g).toEqual(["Frist morgen: probe:c"]); expect(j).toEqual(["Frist heute: probe:c"]);
  });
});

describe("Auftrag offen", () => {
  it("in der Aufgabenliste übernommen, fertig oder storniert : still ; noch offen : Alarm", async () => {
    const [g, j] = await beide(async () => {
      await schalter({ "zwilling:q2_konzept_1213": "an", "zwilling:ein_zustand_1213": "an" });
      await q("insert into public.tagesbericht_funktionen (id, name) values ('probe_f', 'Tank prüfen')");
      const [{ p }] = await q("select (public.zwilling_zeile_profile(profile))[1] p from public.zwilling_katalog where id = '7459117e5a'");
      for (const x of ["offen", "genommen", "fertig", "storno"]) await q("insert into public.tagesbericht_auftraege (id, funktion_id, rolle, frist) values ($1, 'probe_f', $2, now() + interval '3 days')", [`tba-probe-${x}`, p]);
      await kv("state:koordination", { todos: [{ id: "tba-probe-offen", status: "offen" }, { id: "tba-probe-genommen", status: "zugewiesen", besitzerId: "x" }, { id: "tba-probe-fertig", status: "erledigt" }, { id: "tba-probe-storno", status: "storniert" }] });
      await q("select public.zwilling_mz_auftraege_spiegeln()"); return q("select titel from public.zwilling_fakten where herkunft = 'tagesbericht_auftrag' and offen");
    });
    expect(g).toHaveLength(4); expect(j).toEqual([{ titel: "Auftrag an Tank prüfen: noch nicht übernommen" }]);
  });
});

describe("Warum geht es nicht weiter", () => {
  it("ein Fakt, den niemand liest und der alt ist, zählt einmal", async () => {
    const [g, j] = await beide(async () => {
      await schalter({ "zwilling:ersatz_person_1223": "aus" });
      await q("update public.profiles set aktiv = false where drole = 'material'"); await q("delete from public.zwilling_fakten");
      await q("insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, schwere, inhaber, erste_am, letzte_am) values ('probe:alt', 'ereignis', 'probe', 'probe', 'x', 'orange', '{material}', now() - interval '30 days', now() - interval '20 days')");
      return (await r1("select public.zwilling_stau_rechnen(now()) r")).filter((x) => /^(fakt_ohne_person|ereignis_offen)$/.test(x.id)).map((x) => `${x.id}:${x.anzahl}`).sort();
    });
    expect(g).toEqual(["ereignis_offen:1", "fakt_ohne_person:1"]); expect(j).toEqual(["fakt_ohne_person:1"]);
  });
});

describe("Glocken nach der Erledigung", () => {
  const lebend = (typ) => r1("select count(*)::int r from public.notifications where typ = $1 and zurueckgezogen_am is null", [typ]);
  const szene = async (sql, tun) => { await db.exec("begin"); try { await db.exec(sql); return await tun(); } finally { await db.exec("rollback"); } };
  it("Kettenwoche gesichert : die Glocke geht sofort, nicht erst am nächsten Morgen ; eine andere Woche bleibt", async () => {
    const tun = async () => {
      for (const m of ["2026-12-07", "2026-12-14"]) await glocke("zwilling_kette_woche_fehlt", `kette-woche:${m}:chefin`, "x");
      await q("insert into public.zwilling_kette_woche (montag, glied, stunden) values ('2026-12-07', 1, 5)"); return lebend("zwilling_kette_woche_fehlt");
    };
    expect([await szene(I, tun), await szene(M, tun)]).toEqual([2, 1]);
  });
  it("Sicherheitsrisiko : geschlossen = Glocke weg ; kommt es wieder, klingelt es wieder", async () => {
    const tun = async () => {
      await schalter({ "autopilot:verw_1214": "an", "zwilling:autopilot_1214": "an", "zwilling:ein_zustand_1213": "an" }); await als("einsatzleiter");
      const melde = () => q("select public.verw_sicherheitsrisiko_melden('schicht', 'probe-1')"), z = [];
      await melde(); z.push(await lebend("sicherheitsrisiko") > 0); await q("update public.zwilling_fakten set offen = false, geschlossen_am = now() where regel = 'sicherheitsrisiko'"); z.push(await lebend("sicherheitsrisiko") > 0);
      await q("update public.notifications set gelesen_am = now() where typ = 'sicherheitsrisiko'"); await melde(); z.push(await r1("select bool_and(gelesen_am is null) r from public.notifications where typ = 'sicherheitsrisiko'")); return z;
    };
    expect(await szene(I, tun)).toEqual([true, true, false]); expect(await szene(M, tun)).toEqual([true, false, true]);
  });
});

describe("die Datei", () => {
  it("zurück : jeder Körper wie vorher ; nichts gelöscht", async () => {
    const namen = [...M.matchAll(/create or replace function public\.(\w+)\(/gi)].map((m) => m[1]).filter((n) => !n.startsWith("fehlalarm_"));
    expect(namen).toHaveLength(6); const ohne = M.replace(/--.*$/gm, ""); expect(ohne).not.toMatch(/\b(delete from|truncate|drop table)\b/i);
    const k = () => q("select proname, prosrc from pg_proc where proname = any($1) order by 1", [namen]);
    await db.exec(I); for (const f of await k()) expect(I).toContain(f.prosrc); expect(await r1("select count(*)::int r from pg_proc where proname = 'fehlalarm_glocke_weg_1224'")).toBe(0);
    await db.exec(M); for (const f of await k()) expect(M).toContain(f.prosrc);
  });
});
