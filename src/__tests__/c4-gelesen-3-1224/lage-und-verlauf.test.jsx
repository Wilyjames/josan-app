// 24.12.2026 — La Lage ne dit « rien » qu'après une vraie lecture ; le Verlauf compte par jour les cas fermés la nuit.
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { queryClient } from "../../data/queryClient.js";
import { lageEhrlich, wasFehlt } from "../../modules/smart/lageEhrlich.js";
import { _ersteDateiZuruecksetzen, ersteDateiFehlt } from "../../modules/zwillingZustand/ersteDatei1224.js";
import { zustandLesen } from "../../modules/zwillingZustand/laden.js";
import { zustandSetzen } from "../../modules/zwillingZustand/zustand.js";
import { letzterTag, tageVorbei, tagVorbeiLesen } from "../../modules/zwillingRegler/etape7/tagVorbei1224.js";
import { TagVorbeiListe } from "../../modules/zwillingRegler/etape7/TagVorbei.jsx";

const lage = (aufgaben = []) => ({ gelesen: true, kompass: { gelesen: true, aufgaben, vertagt: [], stumm: [] }, horizontZahlen: { heute: 0, woche: aufgaben.length },
  dimensionen: [{ id: "radar", zahl: 0 }, { id: "kompass", zahl: aufgaben.length }] });
const lies = (rpc) => zustandLesen({ rpc, an: () => true });
afterEach(() => { _ersteDateiZuruecksetzen(); zustandSetzen(null); queryClient.clear(); });

describe("Lage : die erste Lesung", () => {
  it("der Server schweigt : lädt ; er antwortet leer : wirklich nichts", async () => {
    let los; const p = lies(() => new Promise((ok) => { los = ok; }));
    expect(wasFehlt()).toBe("unterwegs");
    const e = lageEhrlich(lage());
    expect(e.gelesen).toBe(false); expect(e.kompass).toMatchObject({ gelesen: false, laedt: true });
    expect(e.dimensionen.map((d) => d.zahl)).toEqual([null, null]);
    los({ fakten: [], ich: ["chefin"] }); await p;
    const l = lage(); expect(lageEhrlich(l)).toBe(l);
  });
  it("die Lesung fällt : nicht gelesen, ohne « lädt » ; ein Rechte-Nein ist keine Panne", async () => {
    await lies(() => Promise.reject(new Error("503")));
    expect(lageEhrlich(lage()).kompass).toMatchObject({ gelesen: false, laedt: false });
    _ersteDateiZuruecksetzen();
    await lies(() => Promise.reject(Object.assign(new Error("x"), { code: "42501" })));
    expect(ersteDateiFehlt()).toBe(false);
  });
  it("einmal gelesen : ein gefallenes Nachlesen nimmt den Stand nicht zurück", async () => {
    await lies(async () => ({ fakten: [], ich: ["chefin"] }));
    await lies(() => Promise.reject(new Error("503")));
    expect(ersteDateiFehlt()).toBe(false);
  });
  it("eine andere erste Abfrage ist unterwegs : was da ist, bleibt ; eine 0 wird « – »", () => {
    queryClient.fetchQuery({ queryKey: ["c4-gelesen-3"], queryFn: () => new Promise(() => {}) }).catch(() => {});
    const e = lageEhrlich(lage([{ id: "a" }]));
    expect(e.kompass.aufgaben).toHaveLength(1); expect(e.kompass.gelesen).toBe(true);
    expect(e.horizontZahlen).toEqual({ heute: "–", woche: 1 }); expect(e.unvollstaendig).toBe(true);
    expect(e.dimensionen.map((d) => d.zahl)).toEqual([null, 1]);
  });
});

const zu = (id, regel, daten, mehr = {}) => ({ id, regel, titel: "Nachweis fehlt", offen: false, daten: { ...daten, abschluss: "Der Tag ist vorbei" }, ...mehr });
describe("Verlauf : der Tag ist vorbei", () => {
  it("der letzte Tag, wie am Server", () => {
    expect(letzterTag(zu("a", "pflicht_vor_einsatz", { tag: "2026-12-21" }))).toBe("2026-12-21");
    expect(letzterTag(zu("kompass:fahrzeug_bedarf:x:2026-12-14_2026-12-18", "fahrzeug_bedarf", { tag: "2026-12-14" }))).toBe("2026-12-18");
    expect(letzterTag(zu("p", "planaenderung", {}, { frist: "2026-12-14" }))).toBe("2026-12-20");
    expect(letzterTag(zu("p", "planaenderung", {}, { frist: "2026-12-20" }))).toBe("2026-12-20");
  });
  it("je Tag eine Zeile ; offene und anders geschlossene Fälle zählen nicht", () => {
    const t = tageVorbei([zu("a", "pflicht_vor_einsatz", { tag: "2026-12-20" }), zu("b", "pflicht_vor_einsatz", { tag: "2026-12-21", baustelle: "Erfunden Nord" }), zu("c", "material_nicht_bereit", { tag: "2026-12-21" }),
      { ...zu("d", "pflicht_vor_einsatz", { tag: "2026-12-21" }), offen: true }, { id: "e", regel: "x", offen: false, daten: { tag: "2026-12-21" } }]);
    expect(t.map((g) => [g.tag, g.faelle.length])).toEqual([["2026-12-21", 2], ["2026-12-20", 1]]);
    const h = renderToStaticMarkup(<TagVorbeiListe tage={t} />);
    expect(h).toContain("Montag, 21.12.26"); expect(h).toContain("2 Fälle"); expect(h).toContain("1 Fall<"); expect(h).toContain("Erfunden Nord"); expect(h).not.toContain("<details open");
    expect(renderToStaticMarkup(<TagVorbeiListe tage={[]} />)).toBe("");
  });
  it("nur die Leitung fragt ; eine gefallene Lesung heißt nicht « nichts »", async () => {
    let n = 0; const rpc = async () => { n += 1; return { data: null, error: { message: "503" } }; };
    expect(await tagVorbeiLesen("verwaltung", rpc)).toEqual({ tage: [] }); expect(n).toBe(0);
    expect(await tagVorbeiLesen("chefin", rpc)).toEqual({ fehler: true });
  });
});

describe("Leitstand : eine nicht gelesene Woche", () => {
  it("heißt nicht « niemand eingeplant »", async () => {
    const { leitstandRechnen } = await import("../../modules/zwillingRegler/leitstandPremium/modell.js");
    const P = await import("../../lib/planUngelesen.js"), { weekTagFor } = await import("../../lib/dates.js");
    const heute = "2026-12-24", daten = { weeks: [], lnState: {}, istState: {}, projekte: [], soll: null, historie: null, stand: `${heute}T10:00:00Z` };
    expect(leitstandRechnen(daten, [], heute)).not.toBeNull();
    P.wocheUngelesenMelden(weekTagFor(new Date(2026, 11, 21)));
    expect(leitstandRechnen(daten, [], heute)).toBeNull();
    P._planUngelesenVergessen();
  });
});
