// ============================================================================
//  LOT F 11.11.2026 « Lesen schnell » ① — der Client (maKatalog.js +
//  maKatalogSeit.js) gegen einen Server, der die Türen von 20261111106000 trägt
//  (oder nicht). COMPORTEMENT : welche Türen gerufen werden, und dass die
//  Antwort von maDokumenteLesen in jedem Fall dieselbe ist wie über die alten.
// ============================================================================
// MOTIF ALLUMAGE 08.12.2026 (M3) : `perf:ma_katalog_marke_sofort` (A4) est AN en prod — la première lecture d'un compte
// passe d'emblée par la marque (portes *_seit), plus par les portes d'avant ; ce banc pose la clé AN et décrit cela.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { perfStartLeserSetzen } from "../../lib/imLeerlauf.js";
import { MARKE_SOFORT_SCHALTER } from "../../lib/dokument/maKatalogSeit.js";

const S = vi.hoisted(() => ({ konto: "konto-a" }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), DEMO: false, istTeamModus: () => true,
  ausstehendeSchreibungen: () => [], kontoAktuell: () => S.konto }));

const kopf = ({ id, wurzel, version, zustand, vorlage, baustelle, anr, zeitraum }) => ({ id, wurzel, version, zustand, vorlage, baustelle, anr, zeitraum });
const dok = (id, extra) => ({ id, vorlage: "ln", version: 1, zustand: "verteilt", baustelle: "KW44|0", zeitraum: { tage: [0] }, felder: { notiz: "N " + id }, ...extra });

/** Ein Server : `verborgen` = Schalter e16_01 EIN für diese Sitzung ; `neu` = trägt die Türen von Lot F. */
function server({ verborgen = false, neu = true } = {}) {
  const st = { liste: [dok("d-1"), dok("d-2", { wurzel: "d-1", version: 2 }), dok("d-3")], version: 7, plan: 1, verborgen, neu, aufrufe: [] };
  const am = () => "2026-11-11T08:00:0" + (st.version % 10) + ".000000+00:00";
  const marke = () => (st.verborgen ? "m" : "w") + "|" + st.version + "|" + st.plan;
  const eigene = () => st.liste.filter((d) => (d.wurzel || d.id) !== "d-3");   // d-3 gehört der Sitzung nicht
  const fehlt = { data: null, error: { code: "PGRST202", message: "Could not find the function" }, status: 404 };
  const seit = (liste, p) => (p && p.p_marke === marke()
    ? { data: { unveraendert: true, version: st.version, am: am(), marke: marke() }, error: null }
    : { data: { liste: liste.map(kopf), version: st.version, am: am(), marke: marke() }, error: null });
  const rpc = async (name, args) => {
    st.aufrufe.push(name);
    const w = new Set((args && (args.p_ids || args.p_wurzeln)) || []);
    switch (name) {
      case "dokumente_wahlkoepfe_lesen": return st.verborgen ? { data: null, error: null } : { data: { liste: st.liste.map(kopf), version: st.version, am: am() }, error: null };
      case "dokumente_ma_koepfe_lesen": return st.verborgen ? { data: { liste: eigene().map(kopf), version: st.version, am: am() }, error: null } : { data: null, error: null };
      case "dokumente_wahlkoepfe_seit": return !st.neu ? fehlt : st.verborgen ? { data: null, error: null } : seit(st.liste, args);
      case "dokumente_ma_koepfe_seit": return !st.neu ? fehlt : !st.verborgen ? { data: null, error: null } : seit(eigene(), args);
      case "dokumente_ketten_lesen": return st.verborgen ? { data: null, error: null } : { data: { liste: st.liste.filter((d) => w.has(d.wurzel || d.id)), version: st.version, am: am() }, error: null };
      case "dokumente_ketten_der_ids": return { data: { liste: (st.verborgen ? eigene() : st.liste).filter((d) => w.has(d.wurzel || d.id)), version: st.version, am: am() }, error: null };
      default: return fehlt;
    }
  };
  return { st, rpc, nimm: () => st.aufrufe.splice(0) };
}

const PERSON = { name: "Anna Muster", maId: "m-1" };
const zelle = ["SAKRA", "Anna Muster", "", "", "m-1"];
const DATA = { weeks: [{ tag: "KW44", monday: "2026-10-26T00:00:00.000Z", blocks: [{ a: "B", rn: "", t: [], d: [], m: [], p: [[zelle, null, null, null, null, null, null]] }] }],
  stammdaten: { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }] } };

let kat;
// die Wurzeln werden über `auch` gewählt (die offene Fiche) — die Plan-Regel selbst hält der Banc r34-ma-katalog
const lesen = (srv, auch = ["d-1"]) => kat.maDokumenteLesen({ data: DATA, person: PERSON, auch, rpc: srv.rpc });
const ids = (l) => l.map((d) => d.id + "@" + d.version).sort();

beforeEach(async () => {
  S.konto = "konto-a";
  kat = await import("../../lib/dokument/maKatalog.js");
  kat._maKatalogVergessen();
  perfStartLeserSetzen((n) => n === MARKE_SOFORT_SCHALTER);   // A4 AN, comme en prod
});
afterEach(() => { perfStartLeserSetzen(null); });

describe("lot-f ① Client — Zeile lesbar (e16_01 AUS)", () => {
  it("erste Lesung = gleich die Marke (A4) ; unverändert + gleiche Wurzeln → KEINE Ketten-Lesung, gleiche Antwort", async () => {
    const srv = server();
    const a = await lesen(srv, ["d-1", "d-3"]);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit", "dokumente_ketten_lesen"]);
    expect(ids(a)).toEqual(["d-1@1", "d-2@2", "d-3@1"]);
    const b = await lesen(srv, ["d-1", "d-3"]);   // schon mit Marke
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit"]);
    const c = await lesen(srv, ["d-1", "d-3"]);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit"]);
    expect(c).toEqual(a); expect(b).toEqual(a);
    expect(kat.maKatalogFrisch()).toBe(true);
    // andere Wurzeln bei gleicher Marke : die Ketten werden gelesen
    const d = await lesen(srv, ["d-1"]);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit", "dokumente_ketten_lesen"]);
    expect(ids(d)).toEqual(["d-1@1", "d-2@2"]);
  });
  it("eine Schreibung am Server → alles neu gelesen, die neue Fassung kommt an", async () => {
    const srv = server();
    await lesen(srv); await lesen(srv); await lesen(srv); srv.nimm();
    srv.st.liste = [...srv.st.liste, dok("d-4", { wurzel: "d-1", version: 3 })]; srv.st.version = 8;
    const n = await lesen(srv);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit", "dokumente_ketten_lesen"]);
    expect(ids(n)).toEqual(["d-1@1", "d-2@2", "d-4@3"]);
  });
  it("Server ohne die neuen Türen : ein Versuch, dann die alten, und nie wieder ein Versuch", async () => {
    const srv = server({ neu: false });
    const a = await lesen(srv);
    const b = await lesen(srv);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit", "dokumente_wahlkoepfe_lesen", "dokumente_ketten_lesen", "dokumente_wahlkoepfe_lesen", "dokumente_ketten_lesen"]);
    const c = await lesen(srv);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_lesen", "dokumente_ketten_lesen"]);
    expect(b).toEqual(a); expect(c).toEqual(a);
  });
});

describe("lot-f ① Client — Zeile verborgen (e16_01 EIN)", () => {
  it("erste Lesung über die Marken-Türen (A4) ; danach OHNE den leeren Gang ; unverändert → EIN Aufruf statt drei", async () => {
    const srv = server({ verborgen: true });
    const a = await lesen(srv, ["d-1", "d-3"]);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit", "dokumente_ma_koepfe_seit", "dokumente_ketten_der_ids"]);
    expect(ids(a)).toEqual(["d-1@1", "d-2@2"]);   // d-3 : nicht ihre Kette, auch auf Verlangen nicht
    await lesen(srv, ["d-1", "d-3"]);
    expect(srv.nimm()).toEqual(["dokumente_ma_koepfe_seit"]);
    const c = await lesen(srv, ["d-1", "d-3"]);
    expect(srv.nimm()).toEqual(["dokumente_ma_koepfe_seit"]);
    expect(c).toEqual(a);
  });
  it("der Plan ändert sich (Marke) → Köpfe und Ketten neu ; der Schalter geht AUS → von vorn, gleich mit Marke", async () => {
    const srv = server({ verborgen: true });
    await lesen(srv); await lesen(srv); await lesen(srv); srv.nimm();
    srv.st.plan = 2;
    await lesen(srv);
    expect(srv.nimm()).toEqual(["dokumente_ma_koepfe_seit", "dokumente_ketten_der_ids"]);
    srv.st.verborgen = false;
    const n = await lesen(srv, ["d-1", "d-3"]);
    expect(srv.nimm()).toEqual(["dokumente_ma_koepfe_seit", "dokumente_wahlkoepfe_seit", "dokumente_ketten_lesen"]);
    expect(ids(n)).toEqual(["d-1@1", "d-2@2", "d-3@1"]);
  });
  it("ein anderes Konto erbt nichts : seine erste Lesung geht von vorn (Marken-Türen, Ketten neu)", async () => {
    const srv = server({ verborgen: true });
    await lesen(srv); await lesen(srv); await lesen(srv); srv.nimm();
    S.konto = "konto-b";
    await lesen(srv);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit", "dokumente_ma_koepfe_seit", "dokumente_ketten_der_ids"]);
  });
  it("die Tür fällt aus (5xx) : der Katalog-Rückfall wie heute, nichts aus dem Gedächtnis", async () => {
    const srv = server({ verborgen: true });
    await lesen(srv); await lesen(srv); srv.nimm();
    const echt = srv.rpc;
    const kaputt = { ...srv, rpc: async (n, a) => (n === "dokumente_ma_koepfe_seit" ? { data: null, error: { code: "57014", message: "timeout" }, status: 500 } : echt(n, a)) };
    const r = await lesen(kaputt);
    expect(Array.isArray(r)).toBe(true);
    expect(kat.maKatalogFrisch()).toBe(false);
  });
});
