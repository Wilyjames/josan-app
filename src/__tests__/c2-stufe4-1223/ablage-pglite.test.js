// JUMEAU-2 (25.12.2026, ZWILLING-AGIT 3, suite) — deux rangements sans fenêtre ouverte (20261224022500), comparés aux déclencheurs, brouillons et règles de l'app. DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { welt, hilfen, lies } from "./_welt.js";

const M = vi.hoisted(() => ({ verw: {}, sd: {}, fp: {}, zeiger: [], aus: [] }));
vi.mock("../../modules/verwaltung/repository.js", () => ({ verwaltungRepository: { uebersicht: async () => M.verw } }));
vi.mock("../../modules/verwaltung/psaAusgabe.js", async (o) => ({ ...(await o()), ausgabenLesen: async () => M.aus }));
vi.mock("../../modules/verwaltung/psaAusgabeBestand.js", async (o) => ({ ...(await o()), psaStornoAn: () => true }));
vi.mock("../../modules/datencenter/repository.js", () => ({ datencenterRepository: { quellen: async () => ({ _stand: {}, mitarbeiter: M.sd.mitarbeiter, fuhrpark: M.fp }) } }));
vi.mock("../../modules/datencenter/registerRepository.js", () => ({ registerRepository: { zeiger: async () => M.zeiger } }));
import { VERW_VERWALTUNG_KONTEN_GESTEN, VERW_VERWALTUNG_KONTEN_AUSLOESER } from "../../lib/vernetzung/wirkung/verwVerwaltungKonten.js";
import { VERW_DATENCENTER_GESTEN, VERW_DATENCENTER_AUSLOESER } from "../../lib/vernetzung/wirkung/verwDatencenter.js";
import { ausgabeBestandBuchung } from "../../modules/verwaltung/psaAusgabeBestand.js";

const N = "20261224022500_zwilling_server_ablage_1225", PSA = "vw.psaAusgabe.psaBestandZurueckbuchen", ZEI = "dc.zeigerSchliessen", K = "vernetzung:server_rappel_1225";
const T0 = "2027-03-09T09:00:00Z", T25 = "2027-03-10T10:00:00Z", NACHT = "2027-03-09T22:00:00Z", U = (n) => `00000000-0000-4000-8000-00000000000${n}`;
const VERW = () => ({ psaArtikel: [{ id: "a1", name: "Handschuh", bestand: 5, rev: 2, ausgabeBuchungen: { [U(1)]: { menge: 3, abgebucht: 2.5, am: "2027-03-01T08:00:00Z", zurueck: null, zurueckAm: null }, [U(2)]: { menge: 1, abgebucht: 1, zurueck: 1, zurueckAm: "2027-03-02T08:00:00Z" }, [U(3)]: { menge: 1, abgebucht: 1, zurueckAm: null } } }, { id: "a2", name: "Helm", bestand: 1 }], anderes: 7 });
const ZEIGER = () => [["z1", "person", "p1"], ["z2", "person", "p9", { bestaetigt: true, rolle: "weistNach", gesetztVon: "Büro" }], ["z3", "fahrzeug", "f9"], ["z4", "fahrzeug", "f1"], ["z5", "akte", "weg"], ["z6", "person", "p8", { geschlossenAm: "2027-01-01" }]]
  .map(([id, art, ziel, x]) => ({ id, wurzel: `w-${id}`, ziel: { art, id: ziel }, rolle: "betrifft", bestaetigt: false, geschlossenAm: null, ...x }));
let db, h;
const lauf = async (t) => (await h.q("select public.zwilling_server_ablage($1::timestamptz) r", [t]))[0].r, zeilen = () => h.q("select schluessel, geste, ablauf, schritt, entwurf, stufe, status, ergebnis from public.zwilling_auftraege order by schluessel collate \"C\"");
const kv = async (k) => JSON.parse((await h.q("select value from public.app_state where key = $1", [k]))[0].value), kvSetzen = async (k, w) => { await h.server(); await h.kvSetzen(k, w); };
const stufe = async (n) => { for (const a of ["D4.verwaltung.psaAusgabe", "D4.datencenter.auffaelligkeitBehandeln"]) await h.q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, $2, 'eigen') on conflict (ablauf_id) do update set stufe = excluded.stufe", [a, n]); };
const stellen = async (n = 4) => {
  await h.server(); M.verw = VERW(); M.sd = { mitarbeiter: [{ id: "p1" }, { id: "p2" }] }; M.fp = { fahrzeuge: [{ id: "f1" }] }; M.zeiger = ZEIGER();
  await h.q("delete from public.zwilling_auftraege"); await h.q("delete from public.event_log where akteur_name = 'Zwilling'"); await h.q("delete from public.psa_ausgaben");
  await h.q("select set_config('josan.intern', 'on', false)"); await h.q("delete from public.notifications where typ like 'dokumentregister%'"); await h.q("select set_config('josan.intern', '', false)");
  for (const [i, art, st] of [[1, "a1", true], [2, "a1", true], [3, "a1", false], [4, "a2", true]]) await h.q("insert into public.psa_ausgaben (id, mitarbeiter_id, artikel_ref, artikel_name, menge, storniert_am, storno_grund) values ($1, 'p1', $2, 'X', 1, $3, $4)", [U(i), art, st ? "2027-03-05T08:00:00Z" : null, st ? "falsch erfasst" : null]);
  M.aus = await h.q("select id::text, artikel_ref, storniert_am from public.psa_ausgaben");
  await kvSetzen("state:verwaltung", M.verw); await kvSetzen("app:stammdaten", M.sd); await kvSetzen("state:fuhrpark", M.fp); await kvSetzen("state:dokumentregister_zeiger", M.zeiger); await stufe(n);
};
beforeAll(async () => {
  db = await welt(); h = hilfen(db); await h.server();
  for (const f of ["20261223147000_abwesenheit_abgleich_server_1223", N]) await db.exec(lies(`supabase/migrations/${f}.sql`));
  await h.schalter({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:wirkung_verw_1217": "an", "vernetzung:kette_1217": "an", "zwilling:plafonds_1223": "an", "psa:ausgabe_storno_bestand_1201": "an" });
}, 900000);
afterAll(async () => { await db?.close(); });

describe("20261224022500 : deux rangements au serveur", () => {
  it("clé absente ou nuit : rien", async () => {
    await stellen(); expect(await lauf(T0)).toEqual({ lauf: "aus" }); await h.schalter({ [K]: "an" }); expect(await lauf(NACHT)).toEqual({ lauf: "nacht" }); expect(await zeilen()).toEqual([]);
  }, 60000);
  it("mêmes faits, mêmes clés, mêmes brouillons que l'app", async () => {
    await stellen(); const soll = [];
    for (const [id, G, A] of [[PSA, VERW_VERWALTUNG_KONTEN_GESTEN, VERW_VERWALTUNG_KONTEN_AUSLOESER], [ZEI, VERW_DATENCENTER_GESTEN, VERW_DATENCENTER_AUSLOESER]]) for (const f of await A.find((a) => a.id === id).finden(new Map())) {
      const g = G.find((x) => x.id === id); soll.push({ schluessel: f.schluessel, geste: id, ablauf: g.ablauf, schritt: g.schritt, entwurf: g.entwurf(f.ctx) }); }
    expect(await lauf(T0)).toEqual({ lauf: "gelaufen", neu: 3, ausgefuehrt: 0, fakt_weg: 0, wartet: 0, fehler: 0 }); const ist = await zeilen();
    expect(ist.map(({ schluessel, geste, ablauf, schritt, entwurf }) => ({ schluessel, geste, ablauf, schritt, entwurf }))).toEqual(soll.sort((a, b) => (a.schluessel < b.schluessel ? -1 : 1)));
    expect(ist.map((x) => x.schluessel)).toEqual(["dc.zeigerSchliessen:z2", "dc.zeigerSchliessen:z3", `vw.psaZurueck:${U(1)}`]); expect(ist.every((x) => x.stufe === 4 && x.status === "einspruch_frist")).toBe(true);
  }, 60000);
  it("après 24 h : le stock revient comme dans l'app, une seule fois ; les liens se ferment, la cloche part pour celui qui était confirmé", async () => {
    await stellen(); await lauf(T0); expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 3, fehler: 0, neu: 0 });
    const v = await kv("state:verwaltung"), am = v.psaArtikel[0].ausgabeBuchungen[U(1)].zurueckAm, app = ausgabeBestandBuchung(VERW().psaArtikel, { ausgabeId: U(1), artikelId: "a1", richtung: "zurueck", jetzt: am });
    expect(v).toEqual({ ...VERW(), psaArtikel: app.psaArtikel }); expect(v.psaArtikel[0].bestand).toBe(7.5); expect((await zeilen()).find((x) => x.geste === PSA)).toMatchObject({ status: "ausgefuehrt", ergebnis: { stand: "zurueckgebucht", am } });
    const z = await kv("state:dokumentregister_zeiger"); expect(z.filter((x) => x.geschlossenAm).map((x) => x.id)).toEqual(["z2", "z3", "z6"]); expect(z[2].grund).toBe("Ziel (fahrzeug) gibt es nicht mehr (Vorschlag des Zwillings)"); expect(z.map((x) => x.id)).toEqual(ZEIGER().map((x) => x.id));
    const g = await h.q("select quelle_id, titel, text from public.notifications where typ = 'dokumentregister_zeiger' and zurueckgezogen_am is null");
    expect(new Set(g.map((x) => x.text))).toEqual(new Set(["Person p9 · weist nach · Büro · Ziel (person) gibt es nicht mehr (Vorschlag des Zwillings)"])); expect(g[0].quelle_id).toMatch(/^dokumentregister_zeiger:geschlossen:z2/);
    expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 0, neu: 0 }); expect((await kv("state:verwaltung")).psaArtikel[0].bestand).toBe(7.5); expect((await h.q("select count(*)::int n from public.event_log where akteur_name = 'Zwilling'"))[0].n).toBe(3);
  }, 60000);
  it("la personne revient, la remise est déjà rendue : rien n'est écrit, l'ordre le note", async () => {
    await stellen(); await lauf(T0); await kvSetzen("app:stammdaten", { mitarbeiter: [{ id: "p1" }, { id: "p9" }] }); await kvSetzen("state:fuhrpark", { fahrzeuge: [{ id: "f1" }, { id: "f9" }] });
    const v = VERW(); v.psaArtikel[0].ausgabeBuchungen[U(1)].zurueckAm = "2027-03-09T10:00:00Z"; await kvSetzen("state:verwaltung", v);
    expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 0, fakt_weg: 3, fehler: 0 }); expect((await zeilen()).every((x) => x.status === "faellig" && x.ergebnis.fakt_fehlt_seit)).toBe(true); expect(await kv("state:verwaltung")).toEqual(v);
  }, 60000);
  it("liste vide ou illisible : aucun lien ne se ferme ; niveau 3 attend un Ja ; Einspruch, appareil en cours, Stopp : rien", async () => {
    await stellen(); await kvSetzen("app:stammdaten", { mitarbeiter: [] }); await kvSetzen("state:fuhrpark", {}); expect(await lauf(T0)).toMatchObject({ neu: 1 });
    await stellen(); await kvSetzen("state:dokumentregister_zeiger", "kaputt"); const r = await lauf(T0); expect(r.neu).toBe(1);
    await stellen(3); await lauf(T0); expect((await zeilen()).every((x) => x.status === "wartet_ja" && x.stufe === 3)).toBe(true); expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 0 });
    await stellen(); await lauf(T0); await h.q("update public.zwilling_auftraege set reserviert_mal = 1"); expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 0, wartet: 3 }); await h.q("update public.zwilling_auftraege set reserviert_mal = 0, status = 'einspruch'"); expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 0, neu: 0 });
    await h.schalter({ "planspiel:pupitre_stopp_1217": "an" }); await h.q("insert into public.zwilling_bereich_stopp (domaene) values ('verw')"); expect(await lauf(T25)).toEqual({ lauf: "stopp" }); await h.q("delete from public.zwilling_bereich_stopp");
  }, 60000);
  it("aucun compte ne peut appeler ; rejouable ; l'inverse enlève tout", async () => {
    await stellen(); await h.als("master"); await expect(lauf(T0)).rejects.toThrow(/permission denied/); await h.server(); await db.exec(lies(`supabase/migrations/${N}.sql`)); await db.exec("begin"); await db.exec(lies(`supabase/rollback/${N}_inverse.sql`));
    expect((await h.q("select count(*)::int n from pg_proc where proname like 'zwilling_ablage_%' or proname = 'zwilling_server_ablage'"))[0].n).toBe(0); await db.exec("rollback");
  }, 60000);
});
