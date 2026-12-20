// 18.11.2026 · LENTEUR (M3.lent) — la marque dès la première lecture (lib/dokument/maKatalogSeit.js, sofortHolen).
// Même faux serveur que lot-f-lesen-1111/ma-katalog-seit.test.js (portes de 20261111106000).
// ROUGE avant (= clé éteinte) : deux lectures de suite = DEUX lectures de chaînes (dokumente_ketten_der_ids ≈ 2 s en prod).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import fs from "node:fs";

const S = vi.hoisted(() => ({ konto: "konto-a" }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), DEMO: false, istTeamModus: () => true,
  ausstehendeSchreibungen: () => [], kontoAktuell: () => S.konto }));
import { perfStartLeserSetzen } from "../../lib/imLeerlauf.js";
import { MARKE_SOFORT_SCHALTER } from "../../lib/dokument/maKatalogSeit.js";

const kopf = ({ id, wurzel, version, zustand, vorlage, baustelle, anr, zeitraum }) => ({ id, wurzel, version, zustand, vorlage, baustelle, anr, zeitraum });
const dok = (id, extra) => ({ id, vorlage: "ln", version: 1, zustand: "verteilt", baustelle: "KW44|0", zeitraum: { tage: [0] }, felder: { notiz: "N " + id }, ...extra });
function server({ verborgen = false, neu = true, seitFehler = false } = {}) {
  const st = { liste: [dok("d-1"), dok("d-2", { wurzel: "d-1", version: 2 }), dok("d-3")], version: 7, plan: 1, verborgen, neu, aufrufe: [] };
  const am = () => "2026-11-11T08:00:0" + (st.version % 10) + ".000000+00:00";
  const marke = () => (st.verborgen ? "m" : "w") + "|" + st.version + "|" + st.plan;
  const eigene = () => st.liste.filter((d) => (d.wurzel || d.id) !== "d-3");
  const fehlt = { data: null, error: { code: "PGRST202", message: "Could not find the function" }, status: 404 };
  const kaputt = { data: null, error: { code: "57014", message: "statement timeout" }, status: 500 };
  const seit = (liste, p) => (p && p.p_marke === marke()
    ? { data: { unveraendert: true, version: st.version, am: am(), marke: marke() }, error: null }
    : { data: { liste: liste.map(kopf), version: st.version, am: am(), marke: marke() }, error: null });
  const rpc = async (name, args) => {
    st.aufrufe.push(name);
    const w = new Set((args && (args.p_ids || args.p_wurzeln)) || []);
    switch (name) {
      case "dokumente_wahlkoepfe_lesen": return st.verborgen ? { data: null, error: null } : { data: { liste: st.liste.map(kopf), version: st.version, am: am() }, error: null };
      case "dokumente_ma_koepfe_lesen": return st.verborgen ? { data: { liste: eigene().map(kopf), version: st.version, am: am() }, error: null } : { data: null, error: null };
      case "dokumente_wahlkoepfe_seit": return !st.neu ? fehlt : seitFehler && !(args && args.p_marke) ? kaputt : st.verborgen ? { data: null, error: null } : seit(st.liste, args);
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
const lesen = (srv, auch = ["d-1"]) => kat.maDokumenteLesen({ data: DATA, person: PERSON, auch, rpc: srv.rpc });
const ids = (l) => l.map((d) => d.id + "@" + d.version).sort();
const an = (v) => perfStartLeserSetzen(v ? (n) => n === MARKE_SOFORT_SCHALTER : null);

beforeEach(async () => { S.konto = "konto-a"; kat = await import("../../lib/dokument/maKatalog.js"); kat._maKatalogVergessen(); });
afterEach(() => { perfStartLeserSetzen(null); });

describe("lenteur-1118 · la marque dès la première lecture (perf:ma_katalog_marke_sofort)", () => {
  it("① éteint (Standard) : comme avant — deux lectures de suite relisent DEUX fois les chaînes", async () => {
    an(false); const srv = server({ verborgen: true });
    const a = await lesen(srv); const b = await lesen(srv);
    const rufe = srv.nimm();
    expect(rufe).toEqual(["dokumente_wahlkoepfe_lesen", "dokumente_ma_koepfe_lesen", "dokumente_ketten_der_ids", "dokumente_ma_koepfe_seit", "dokumente_ketten_der_ids"]);
    expect(b).toEqual(a);
  });
  it("② allumé, ligne cachée (le Mitarbeiter) : UNE seule lecture de chaînes pour deux lectures, même réponse", async () => {
    an(false); const ref = await lesen(server({ verborgen: true })); kat._maKatalogVergessen();
    an(true); const srv = server({ verborgen: true });
    const a = await lesen(srv);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit", "dokumente_ma_koepfe_seit", "dokumente_ketten_der_ids"]);
    const b = await lesen(srv);
    expect(srv.nimm()).toEqual(["dokumente_ma_koepfe_seit"]);
    expect(a).toEqual(ref); expect(b).toEqual(ref); expect(ids(a)).toEqual(["d-1@1", "d-2@2"]);
  });
  it("③ allumé, ligne lisible (Dispo, vue empruntée) : pareil par dokumente_ketten_lesen", async () => {
    an(true); const srv = server();
    const a = await lesen(srv, ["d-1", "d-3"]);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit", "dokumente_ketten_lesen"]);
    const b = await lesen(srv, ["d-1", "d-3"]);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit"]);
    expect(b).toEqual(a); expect(ids(a)).toEqual(["d-1@1", "d-2@2", "d-3@1"]);
  });
  it("④ allumé : une écriture au serveur → tout se relit, la nouvelle version arrive", async () => {
    an(true); const srv = server({ verborgen: true });
    await lesen(srv); srv.nimm();
    srv.st.liste.push(dok("d-4", { wurzel: "d-1", version: 3 })); srv.st.version = 8;
    const b = await lesen(srv);
    expect(srv.nimm()).toEqual(["dokumente_ma_koepfe_seit", "dokumente_ketten_der_ids"]);
    expect(ids(b)).toEqual(["d-1@1", "d-2@2", "d-4@3"]);
  });
  it("⑤ allumé : d'autres racines à marque égale → les chaînes se relisent (le droit suit le plan)", async () => {
    an(true); const srv = server();
    await lesen(srv, ["d-1", "d-3"]); srv.nimm();
    const b = await lesen(srv, ["d-1"]);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit", "dokumente_ketten_lesen"]);
    expect(ids(b)).toEqual(["d-1@1", "d-2@2"]);
  });
  it("⑥ allumé, serveur d'avant (portes absentes) : les portes d'avant, même réponse, plus jamais redemandées", async () => {
    an(true); const srv = server({ verborgen: true, neu: false });
    const a = await lesen(srv);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit", "dokumente_wahlkoepfe_lesen", "dokumente_ma_koepfe_lesen", "dokumente_ketten_der_ids"]);
    const b = await lesen(srv);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_lesen", "dokumente_ma_koepfe_lesen", "dokumente_ketten_der_ids"]);
    expect(b).toEqual(a); expect(ids(a)).toEqual(["d-1@1", "d-2@2"]);
  });
  it("⑦ allumé, la porte neuve tombe (5xx) : les portes d'avant répondent, même réponse", async () => {
    an(true); const srv = server({ seitFehler: true });
    const a = await lesen(srv, ["d-1"]);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit", "dokumente_wahlkoepfe_lesen", "dokumente_ketten_lesen"]);
    expect(ids(a)).toEqual(["d-1@1", "d-2@2"]);
  });
  it("⑧ allumé : un autre compte ne reçoit rien de la mémoire", async () => {
    an(true); const srv = server({ verborgen: true });
    await lesen(srv); srv.nimm(); S.konto = "konto-b";
    await lesen(srv);
    expect(srv.nimm()).toEqual(["dokumente_wahlkoepfe_seit", "dokumente_ma_koepfe_seit", "dokumente_ketten_der_ids"]);
  });
  it("⑨ la clé a sa fiche", () => {
    expect(MARKE_SOFORT_SCHALTER).toBe("perf:ma_katalog_marke_sofort");
    expect(fs.existsSync("docs/schalter/perf-ma-katalog-marke-sofort.md")).toBe(true);
  });
});
