// C2-STUFE4 lot 2 — quatre gestes de niveau 4 au serveur (20261223147100), comparés aux déclencheurs et brouillons de l'app.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { welt, hilfen, lies } from "./_welt.js";

const M = vi.hoisted(() => ({ kv: {}, report: {} }));
vi.mock("../../modules/verwaltung/repository.js", () => ({ verwaltungRepository: { uebersicht: async () => M.kv["state:verwaltung"] } }));
vi.mock("../../modules/datencenter/registerRepository.js", () => ({ registerRepository: { zeiger: async () => M.kv["state:dokumentregister_zeiger"] } }));
vi.mock("../../modules/datencenter/zurueckRepository.js", () => ({ reportLesen: async () => ({ report: M.report }) }));
vi.mock("../../lib/audit/nichtkonformitaeten.js", async (o) => ({ ...(await o()), nichtkonformitaetenRepository: { liste: async () => M.kv["state:nichtkonformitaeten"] } }));
import { VERW_GESTEN, VERW_AUSLOESER } from "../../lib/vernetzung/wirkung/verw.js";
import { VERW_REGISTER_GESTEN, VERW_REGISTER_AUSLOESER } from "../../lib/vernetzung/wirkung/verwRegister.js";
import { VERW_DATENCENTER_GESTEN, VERW_DATENCENTER_AUSLOESER } from "../../lib/vernetzung/wirkung/verwDatencenter.js";
import { VERW_VERWALTUNG_KONTEN_GESTEN, VERW_VERWALTUNG_KONTEN_AUSLOESER } from "../../lib/vernetzung/wirkung/verwVerwaltungKonten.js";

const LOT1 = "20261223147000_abwesenheit_abgleich_server_1223", NAME = "20261223147100_stufe4_server_lauf_1223";
const PSA = "vw.psaBestand.psaBestellungSpeichern", IDS = [PSA, "dc.zurueckholen", "dc.vorschlagBestaetigen", "nk.schliessen"];
const GESTEN = [...VERW_GESTEN, ...VERW_REGISTER_GESTEN, ...VERW_DATENCENTER_GESTEN, ...VERW_VERWALTUNG_KONTEN_GESTEN];
const AUSL = [...VERW_AUSLOESER, ...VERW_REGISTER_AUSLOESER, ...VERW_DATENCENTER_AUSLOESER, ...VERW_VERWALTUNG_KONTEN_AUSLOESER];
const T0 = "2027-03-09T09:00:00Z", T23 = "2027-03-10T08:45:00Z", T25 = "2027-03-10T10:00:00Z";
const nk = (id, x = {}) => ({ id, sid: `s-${id}`, titel: "Beispiel", erfasstAm: "2027-01-01T08:00:00.000Z", erfasstMaId: null, bewertung: { schwere: "gering", wesentlich: false }, sofortmassnahme: { text: "x" },
  ursache: { warum: ["1", "2", "3", "4", "5"] }, massnahmen: [{ id: `${id}-M01`, gemeldetAm: "2027-02-01T08:00:00.000Z" }], wirksamkeit: { wirksam: true, am: "2027-02-10T08:00:00.000Z" }, abschluss: null, ...x });
const zg = (id, x = {}) => ({ id, wurzel: `w-${id}`, ziel: { art: "person", id: "p-1" }, rolle: "beleg", herkunft: "vorschlag", bestaetigt: false, geschlossenAm: null, indizien: [{ art: "name" }, { art: "datum" }], ...x });
const DATEN = () => ({
  "state:verwaltung": { sonst: { bleibt: 1 }, psaArtikel: [{ id: "a1", name: "Weste Beispiel", bestand: 2, mindest: 10 }, { id: "a2", name: "Helm", bestand: "3", mindest: "4.50" }, { id: "a3", name: "voll", bestand: 9, mindest: 9 },
    { id: "a4", name: "schon", bestand: 0, mindest: 5 }, { id: "a5", name: "ohne", bestand: 0, mindest: "" }, { id: "a6", name: "wieder", mindest: 2 }],
    psaBestellungen: [{ id: "b4", artikelId: "a4", status: "bestellt", menge: 5 }, { id: "b6", artikelId: "a6", status: "geliefert", menge: 1 }] },
  "state:dokumentregister_zeiger": [zg("z1"), zg("z2", { indizien: [{ art: "name" }, { art: "name" }] }), zg("z3", { bestaetigt: true }), zg("z4", { geschlossenAm: "2027-01-01" }), zg("z5", { herkunft: "hand" })],
  "state:nichtkonformitaeten": [nk("NK-1"), nk("NK-2", { bewertung: { schwere: "hoch", wesentlich: false } }), nk("NK-3", { wirksamkeit: { wirksam: false, am: "2027-02-10T08:00:00.000Z" } }),
    nk("NK-4", { ursache: { warum: ["1"] } }), nk("NK-5", { massnahmen: [{ id: "m", gemeldetAm: "2027-02-20T08:00:00.000Z" }] }), nk("NK-6", { abschluss: { am: "x" } }), nk("NK-7", { sofortmassnahme: null }),
    nk("NK-8", { bewertung: { schwere: "gering", wesentlich: true } })],
});
let db, h;
const lauf = async (t) => (await h.q("select public.stufe4_lauf($1::timestamptz) r", [t]))[0].r;
const auftraege = () => h.q("select schluessel, geste, ablauf, schritt, entwurf, stufe, status, ergebnis, einspruch_bis from public.zwilling_auftraege order by schluessel collate \"C\"");
const stufe = async (n) => { await h.q("delete from public.zwilling_ablauf_stufe");
  for (const g of IDS) await h.q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, $2, 'eigen') on conflict (ablauf_id) do update set stufe = excluded.stufe", [GESTEN.find((x) => x.id === g).ablauf, n]); };
const stellen = async (n = 4) => {
  await h.server(); const d = DATEN(); M.kv = d; M.report = { "x:1": { bis: "2027-03-09", fakt: "f" }, "x:2": { bis: "2027-03-10", fakt: "" } };
  await h.q("delete from public.zwilling_auftraege"); await h.q("delete from public.event_log where akteur_name = 'Zwilling'"); await h.q("delete from public.datencenter_zurueckstellungen");
  for (const [k, w] of Object.entries(d)) await h.kvSetzen(k, w);
  for (const [id, z] of Object.entries(M.report)) await h.q("insert into public.datencenter_zurueckstellungen (anomalie_id, bis, fakt) values ($1, $2, $3)", [id, z.bis, z.fakt]);
  await stufe(n);
};

beforeAll(async () => {
  db = await welt(); h = hilfen(db); await h.server();
  for (const f of [LOT1, NAME]) await db.exec(lies(`supabase/migrations/${f}.sql`));
  await h.schalter({ "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an", "vernetzung:wirkung_verw_1217": "an", "vernetzung:kette_1217": "an" });
}, 900000);
afterAll(async () => { await db?.close(); });

describe("20261223147100 : quatre gestes sans fenêtre ouverte", () => {
  it("clé absente : aucun ordre", async () => {
    await stellen(); expect(await lauf(T0)).toEqual({ lauf: "aus" }); expect(await auftraege()).toEqual([]);
    await h.schalter({ "vernetzung:server_lauf_1223": "an" });
  }, 60000);

  it("mêmes faits, mêmes clés, mêmes brouillons que l'app", async () => {
    await stellen(); const soll = [];
    for (const id of IDS) for (const f of await AUSL.find((a) => a.id === id).finden(new Map(), new Date(T0))) {
      const g = GESTEN.find((x) => x.id === id);
      soll.push({ schluessel: f.schluessel, geste: id, ablauf: g.ablauf, schritt: g.schritt, entwurf: g.entwurf(f.ctx), stufe: g.deckelFuer ? g.deckelFuer(f.ctx) : 4 });
    }
    const r = await lauf(T0), ist = await auftraege();
    expect(ist.map(({ schluessel, geste, ablauf, schritt, entwurf, stufe: s }) => ({ schluessel, geste, ablauf, schritt, entwurf, stufe: s }))).toEqual(soll.sort((a, b) => (a.schluessel < b.schluessel ? -1 : 1)));
    expect(ist.map((x) => x.schluessel)).toEqual(["dc.vorschlagBestaetigen:z1", "dc.zurueckholen:x:1:2027-03-09", "nk.schliessen:NK-1:2027-02-10T08:00:00.000Z", "nk.schliessen:NK-2:2027-02-10T08:00:00.000Z",
      "nk.schliessen:NK-8:2027-02-10T08:00:00.000Z", "vw.psaBestellung:a1:0", "vw.psaBestellung:a2:0", "vw.psaBestellung:a6:1"]);
    expect(r).toEqual({ lauf: "gelaufen", neu: 8, ausgefuehrt: 0, fakt_weg: 0, wartet: 0, fehler: 0 });
    expect(ist.filter((x) => x.status === "wartet_ja").map((x) => x.entwurf.id)).toEqual(["NK-2", "NK-8"]);
  }, 60000);

  it("rien avant la fin des 24 h ; ensuite une seule écriture, avec sa trace ; le reste du magasin intact", async () => {
    await stellen(); await lauf(T0);
    expect((await lauf(T23)).ausgefuehrt).toBe(0);
    const r = await lauf(T25); expect(r).toMatchObject({ ausgefuehrt: 6, fehler: 0, fakt_weg: 0 });
    const d = DATEN(), v = await h.kv("state:verwaltung");
    expect(v.sonst).toEqual(d["state:verwaltung"].sonst); expect(v.psaArtikel).toEqual(d["state:verwaltung"].psaArtikel);
    const neu = v.psaBestellungen.slice(2);
    expect(neu.map((b) => [b.artikelId, b.artikelName, b.menge, b.status, b.betrag, b.lieferant, b.clientRequestId, b.notiz])).toContainEqual(["a1", "Weste Beispiel", 8, "offen", 0, null, "zwilling:vw.psaBestellung:a1:0", "Unter Mindestbestand (2 von 10) — Vorschlag des Zwillings"]);
    expect(neu).toHaveLength(3);
    const z = await h.kv("state:dokumentregister_zeiger"); expect(z[0]).toMatchObject({ id: "z1", bestaetigt: true }); expect(z.slice(1)).toEqual(d["state:dokumentregister_zeiger"].slice(1));
    const n = await h.kv("state:nichtkonformitaeten"); expect(n[0].abschluss).toMatchObject({ von: "Zwilling" }); expect(n.slice(1)).toEqual(d["state:nichtkonformitaeten"].slice(1));
    expect((await h.q("select anomalie_id, zustand from public.datencenter_zurueckstellungen order by 1"))).toEqual([{ anomalie_id: "x:1", zustand: "gehoben" }, { anomalie_id: "x:2", zustand: "aktiv" }]);
    expect((await h.q("select count(*)::int n from public.event_log where akteur_name = 'Zwilling' and payload ? 'auftrag'"))[0].n).toBe(6);
    const a = await auftraege(); const best = a.find((x) => x.schluessel === "vw.psaBestellung:a1:0");
    expect(best.status).toBe("ausgefuehrt"); expect(best.ergebnis).toEqual({ bestellung: neu.find((b) => b.artikelId === "a1").id });   // ce que lit le « Rückgängig » de l'app
    const vor = JSON.stringify(v); const r2 = await lauf(T25);
    expect(r2.ausgefuehrt).toBe(0); expect(JSON.stringify(await h.kv("state:verwaltung"))).toBe(vor);
  }, 60000);

  it("fait disparu : rien d'écrit ; Einspruch : rien ; l'app a déjà commandé : l'ordre reprend son numéro", async () => {
    await stellen(); await lauf(T0);
    const d = DATEN(); d["state:nichtkonformitaeten"][0].wirksamkeit = null; await h.kvSetzen("state:nichtkonformitaeten", d["state:nichtkonformitaeten"]);
    await h.q("update public.zwilling_auftraege set status = 'einspruch' where schluessel = 'dc.vorschlagBestaetigen:z1'");
    d["state:verwaltung"].psaBestellungen.push({ id: "app-1", artikelId: "a1", status: "offen", menge: 8, clientRequestId: "zwilling:vw.psaBestellung:a1:0" }); await h.kvSetzen("state:verwaltung", d["state:verwaltung"]);
    expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 4, fakt_weg: 1, fehler: 0 });
    expect(await h.kv("state:nichtkonformitaeten")).toEqual(d["state:nichtkonformitaeten"]); expect(await h.kv("state:dokumentregister_zeiger")).toEqual(d["state:dokumentregister_zeiger"]);
    expect((await auftraege()).find((x) => x.schluessel === "vw.psaBestellung:a1:0").ergebnis).toEqual({ bestellung: "app-1" });
    expect((await h.kv("state:verwaltung")).psaBestellungen.filter((b) => b.artikelId === "a1")).toHaveLength(1);
  }, 60000);

  it("niveau 3 : attend le Ja, puis s'exécute ; niveau baissé ou Stopp : attend ; niveau 1 : aucun ordre", async () => {
    await stellen(3); await lauf(T0); expect((await auftraege()).every((x) => x.status === "wartet_ja")).toBe(true);
    expect((await lauf(T25)).ausgefuehrt).toBe(0);
    await h.q("update public.zwilling_auftraege set status = 'faellig' where schluessel = 'nk.schliessen:NK-2:2027-02-10T08:00:00.000Z'");
    await stufe(2); expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 0, wartet: 1 }); await stufe(3);
    await h.schalter({ "planspiel:pupitre_stopp_1217": "an" }); await h.q("insert into public.zwilling_bereich_stopp (domaene) values ('verw')");
    expect(await lauf(T25)).toEqual({ lauf: "stopp" }); await h.q("delete from public.zwilling_bereich_stopp");
    expect((await lauf(T25)).ausgefuehrt).toBe(1); expect((await h.kv("state:nichtkonformitaeten"))[1].abschluss.von).toBe("Zwilling");
    await stellen(1); expect((await lauf(T0)).neu).toBe(0);
  }, 60000);

  it("une erreur défait l'écriture et se lit dans l'ordre ; les autres passent", async () => {
    await stellen(); await lauf(T0);
    await h.kvSetzen("state:monatsabschluss", { "2027-03": { status: "geschlossen" } });
    expect(await lauf(T25)).toMatchObject({ ausgefuehrt: 3, fehler: 3 }); await h.kvSetzen("state:monatsabschluss", {});
    expect((await h.kv("state:verwaltung")).psaBestellungen).toHaveLength(2);
    expect((await auftraege()).find((x) => x.geste === PSA)).toMatchObject({ status: "fehler", ergebnis: { fehler: "server", text: "Der Monat ist abgeschlossen" } });
  }, 60000);

  it("une source illisible se nomme ; les autres gestes passent", async () => {
    await stellen(); await h.q("update public.app_state set value = '{}' where key = 'state:nichtkonformitaeten'");
    const r = await lauf(T0); expect(r.neu).toBe(5); expect(Object.keys(r.unlesbar)).toEqual(["nk.schliessen"]);
  }, 60000);

  it("aucun compte ne peut l'appeler ; rejouable ; l'inverse enlève tout", async () => {
    await h.als("master"); await expect(lauf(T0)).rejects.toThrow(/permission denied/); await h.server();
    await db.exec(lies(`supabase/migrations/${NAME}.sql`)); await db.exec("begin");
    for (const f of [NAME, LOT1]) await db.exec(lies(`supabase/rollback/${f}_inverse.sql`));
    expect((await h.q("select count(*)::int n from pg_proc where proname like 'stufe4_%'"))[0].n).toBe(0); await db.exec("rollback");
  }, 60000);
});
