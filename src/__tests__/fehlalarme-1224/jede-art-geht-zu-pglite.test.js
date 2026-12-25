// JUMEAU-2 (25.12.2026, ZWILLING-AGIT 4) — chaque sorte de constat a une fin : la liste vient du code et du serveur, une sorte neuve sans fin rend ce banc rouge. Alles ERFUNDEN.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { REGEL_ANKER, EREIGNIS_ANKER } from "../../modules/zwillingRegler/anker.js";

const J = JSON.stringify, ASSISTENT = ["ln_pruefscore", "ln_fehlt", "postfach_radar"];
// qui ferme chaque événement (fonction du serveur) ; « person » : seule une personne dit que c'est fini
const ENDE = { planaenderung: "zwilling_tag_vorbei_schliessen", neuer_auftrag: "zwilling_ereignis_ausgang_1224", baustellenende: "zwilling_ereignis_ausgang_1224", aufnahme: "zwilling_ereignis_ausgang_1224", nachweis_ablauf: "zwilling_ereignis_ausgang_1224",
  ln_abgelehnt: "zwilling_ereignis_ende_1225", sperrpause: "zwilling_ereignis_ende_1225", panne: "zwilling_ereignis_ende_1225", chat_problem: "zwilling_ereignis_ende_1225", ausfall: "zwilling_ausfall_abgleichen",
  material_defekt: "v2_ereignisse_r10_ticken", schicht_offen: "v2_ereignisse_r10_ticken", fahrer_fehlt: "v2_befund_l2_ticken", unterkunft_weg: "v2_befund_l2_ticken", lv_knapp: "v2_befund_l2_ticken", verantwortlich_fehlt: "v2_befund_l2_ticken",
  vorausblick: "zwilling_tag_vorbei_schliessen", schicht_ende: "v2_ereignisse_r10_ticken", upload_nachweis: "zwilling_uploads_nachweis", upload_tuev: "zwilling_uploads_folgen", upload_adac: "zwilling_uploads_folgen", tagesbericht_auftrag: "zwilling_mz_auftraege_spiegeln",
  krankmeldung: "nie", arbeitsunfall: "nie", sicherheitsrisiko: "person" };
let db;
const q = async (s, p) => (await db.query(s, p)).rows, id = (d) => KONTEN.find((k) => k.drole === d).id;
const melden = async (d, quelle, arten, fakten) => { await q("select set_config('request.jwt.claims', $1, false)", [J({ sub: id(d), role: "authenticated" })]); await db.exec("set role authenticated");
  try { return (await q("select public.zwilling_fakten_melden($1, $2::text[], $3::jsonb) r", [quelle, arten, J(fakten)]))[0].r; } finally { await db.exec("reset role"); } };
const offen = async (quelle) => (await q("select herkunft h from public.zwilling_fakten where offen and quelle = $1 order by 1", [quelle])).map((x) => x.h);
beforeAll(async () => { db = (await weltBauen({ log: () => {} })).db; await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [J({ "zwilling:ein_zustand_1213": "an", "concept:v2_ueberwachung_1218": "an", "zwilling:selbst_aufraeumen_1223": "an" })]); }, 900_000);
afterAll(async () => { await db?.close(); });

describe("jede Art hat ein Ende", () => {
  for (const [quelle, arten] of [["kompass", Object.keys(REGEL_ANKER)], ["assistent", ASSISTENT]]) {
    const f = (h) => ({ id: `${h}:probe`, herkunft: h, regel: h, titel: "x", schwere: "info", inhaber: ["master"] });
    it(`${quelle} : ${arten.length} règles, réglé et relu : fermé ; une autre reste ouverte`, async () => {
      for (const h of arten) { await melden("master", quelle, arten, arten.map(f)); expect(await offen(quelle), h).toEqual([...arten].sort()); await melden("master", quelle, [h], []); expect(await offen(quelle), h).toEqual(arten.filter((x) => x !== h).sort()); }
      await melden("master", quelle, arten, []); expect(await offen(quelle)).toEqual([]);
    }, 300_000);
    it(`${quelle} : plus personne ne regarde : fermé par le serveur après sept jours, pas avant`, async () => {
      await melden("master", quelle, arten, arten.map(f)); const nach = (tage) => q("select public.zwilling_stau_aufraeumen_basis(now() + make_interval(days => $1)) r", [tage]);
      await nach(6); expect(await offen(quelle)).toHaveLength(arten.length); await nach(8); expect(await offen(quelle)).toEqual([]);
    }, 300_000);
  }
  it("événements : chaque sorte que le serveur ou l'app connaît nomme sa fin, et la fonction nommée la ferme vraiment", async () => {
    const src = Object.fromEntries((await q("select p.proname n, p.prosrc s from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'")).map((x) => [x.n, x.s]));
    const arten = new Set([...src.zwilling_ereignis_profile.matchAll(/when '([a-z_]+)'\s+then/g)].map((m) => m[1]).concat(Object.keys(EREIGNIS_ANKER)));
    for (const s of Object.values(src)) if (/insert into public\.zwilling_fakten/i.test(s)) for (const m of s.matchAll(/'ereignis',\s*'([a-z_]+)'/g)) arten.add(m[1]);
    for (const a of arten) expect(ENDE[a], a).toBeTruthy();
    for (const [a, f] of Object.entries(ENDE)) if (f !== "nie" && f !== "person") { if (f !== "zwilling_uploads_folgen") expect(src[f], a).toMatch(/offen = false/); expect(src[f], `${a} in ${f}`).toContain(a === "vorausblick" ? "vorwarnung:%" : `'${a}'`); }
    expect(src.zwilling_ereignis_ende_1225).not.toContain("sicherheitsrisiko"); expect(src.zwilling_tag_vorbei_schliessen).not.toContain("sicherheitsrisiko");
  }, 60_000);
});
