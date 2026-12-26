// RADAR (Z4, 26.12.2026) : was eine Prüfung finden würde steht im Radar, nur einmal, mit wahrer Folge ; was geregelt ist, geht sofort. Fakten erfunden.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const KARTE = { an: new Set() };
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));
vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => KARTE.an.has(k) }));
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LageNeu from "../components/LageNeu.jsx";
import { dimensionenVon, dimensionVon, radarFehlt, RADAR_NEU } from "../lageListe.js";
import { DIMENSION } from "../../../lib/smart/dimensionen.js";
import { wasLiegtBei } from "../../zwillingNeu/kern/liste.js";
import { folgeVon } from "../../zwillingNeu/kern/worte.js";
import { teileAusApp } from "../../zwillingNeu/kern/teile.js";
import { VORWARNUNG } from "../../zwillingNeu/kern/worte.js";
import { erledigtHier, zustandBeobachten, zustandMischen, zustandSetzen, zustandTorSetzen, _zustandZuruecksetzen } from "../../zwillingZustand/zustand.js";
import { nachMelden } from "../../zwillingZustand/laden.js";
import { _katalogVergessen } from "../../zwillingNeu/kern/katalogMerk.js";

const LIVE = "echtzeit:tabellen_1226", JETZT = Date.parse("2026-12-26T09:00:00Z");
const f = (id, mehr = {}) => ({ id, regel: id.split(":")[0], herkunft: id.split(":")[0], titel: id, text: id, frist: null, schwere: "rot", daten: {}, inhaber: ["qm"], ...mehr });
const liste = (faelle, profil = "qm") => ({ ...wasLiegtBei({ profil, jetzt: JETZT, teile: { FILES: { [profil]: { faelle, abgeglichen: true } } } }), gelesen: true });
const eins = (l, regel) => l.eintraege.find((e) => e.regel === regel);

describe("was ins Radar gehört", () => {
  beforeEach(() => { KARTE.an = new Set([RADAR_NEU]); });
  it("Unfall, Sicherheitsrisiko, Einweisung, Kontrolle : AN im Radar, AUS wie gestern", () => {
    for (const regel of ["bg_anzeige_frist", "arbeitsunfall", "sicherheitsrisiko", "einweisung_fehlt", "kontrolle_offen"]) {
      expect(dimensionVon({ regel, art: "meldung" }), regel).toBe(DIMENSION.RADAR); expect(dimensionVon({ regel, art: "meldung" }, false), regel).not.toBe(DIMENSION.RADAR);
    }
  });
  it("abgelaufen = Radar, läuft bald ab = nicht ; eine Vorwarnung gehört zu ihrer Sache", () => {
    for (const regel of ["nachweis_laeuft_ab", "fahrzeug_tuev_laeuft_ab", "fuehrerschein_laeuft_ab"]) {
      expect(dimensionVon({ regel, zustand: "ab" }), regel).toBe(DIMENSION.RADAR); expect(dimensionVon({ regel, zustand: "bald" }), regel).toBe(DIMENSION.VORSCHAU);
    }
    expect(dimensionVon({ regel: VORWARNUNG, vor: "kompass:bg_anzeige_frist:u1" })).toBe(DIMENSION.RADAR);
  });
  it("jede Sache steht in genau einer Dimension (die ganze Liste ausgenommen)", () => {
    const l = liste([f("bg_anzeige_frist:u1", { frist: "2026-12-24" }), f("fahrzeug_tuev_laeuft_ab:a", { frist: "2026-12-20" }), f("fahrzeug_tuev_laeuft_ab:b", { frist: "2027-01-04" }), f("nk_bewertung_offen:n1")], "chefin");
    const d = dimensionenVon(l, { auftraege: [], lektionen: [] }).filter((x) => x.id !== DIMENSION.KOMPASS), ids = d.flatMap((x) => x.eintraege.map((e) => e.id));
    expect(new Set(ids).size).toBe(ids.length); expect(d.find((x) => x.id === DIMENSION.RADAR).eintraege.map((e) => e.id).sort()).toEqual(["bg_anzeige_frist:u1", "fahrzeug_tuev_laeuft_ab:a", "nk_bewertung_offen:n1"]);
  });
  it("eine nicht gelesene Quelle wird genannt ; ein fremdes Wort nicht", () => {
    expect(radarFehlt({ nichtGelesen: ["Arbeitsunfälle", "Fehlende Rechnungen"] })).toEqual(["Arbeitsunfälle"]); expect(radarFehlt(null)).toEqual([]);
  });
});

describe("die Folge sagt die Wahrheit", () => {
  it("Unfallanzeige : Frist vorbei, heute, morgen", () => {
    KARTE.an = new Set([RADAR_NEU]);
    const folge = (frist) => eins(liste([f("bg_anzeige_frist:u1", { frist })], "chefin"), "bg_anzeige_frist").folge;
    expect(folge("2026-12-24")).toBe("Die gesetzliche Frist von drei Tagen ist vorbei."); expect(folge("2026-12-26")).toBe("Die gesetzliche Frist von drei Tagen läuft ab."); expect(folge("2026-12-27")).toBe("Die gesetzliche Frist von drei Tagen läuft ab.");
    expect(folgeVon("nk_bewertung_offen", "2026-12-01", "2026-12-26", "x")).toBe("x");
  });
  it("am Schirm : Frist, Folge und Knopf ; AUS nur der Titel", () => {
    const malen = () => { const h = renderToStaticMarkup(createElement(LageNeu, { liste: liste([f("bg_anzeige_frist:u1", { frist: "2026-12-24" })], "chefin"), jetzt: JETZT, name: "Erika Beispiel", auftraege: [], lektionen: [], oeffnen: () => {}, offen: true })), i = h.indexOf('data-dimension="radar"'); return h.slice(i, h.indexOf("</details>", i)); };
    KARTE.an = new Set([RADAR_NEU]); const an = malen(); expect(an).toContain("Überfällig seit:"); expect(an).toContain("ist vorbei."); expect(an).toContain("Unfall öffnen");
    KARTE.an = new Set(); expect(malen()).not.toContain("Sonst:");
  });
});

describe("wer klingelt, dessen Regel liest neu", () => {
  it("arbeitsunfaelle : auch die Lesung der Regel « Unfallanzeige », nicht nur die Verwaltung", async () => {
    const { zieleDerTabelle } = await import("../../../data/tabellenZiele1226.js"); expect(zieleDerTabelle("arbeitsunfaelle")).toContainEqual(["n3", "verbandbuch"]); expect(zieleDerTabelle("psa_ausgaben")).toEqual([["verwaltung"]]);
  });
});

describe("geregelt ist weg, ohne auf den Server zu warten", () => {
  let gemeldet, server;
  const m = (ids, gemessen = ["nk_bewertung_offen", "bg_anzeige_frist"]) => ({ gemessen, fakten: ids.map((id) => f(id)) });
  const ids = () => ((teileAusApp("qm", { jetzt: Date.now(), speicher: null, dazu: { SPAETER: [] } }).FILES.qm.faelle) || []).map((x) => x.id.replace(/^kompass:/, "")).sort();
  const lauf = (ms) => vi.advanceTimersByTimeAsync(ms);
  const start = async (an) => {
    KARTE.an = new Set(["zwilling:ein_zustand_1213", "zwilling:nach_planspiel_1223", ...(an ? [LIVE] : [])]);
    zustandTorSetzen(nachMelden({ an: () => true, rpc: async (n, a) => { if (n === "zwilling_fakten_melden") { gemeldet.push(Date.now()); server = a.p_fakten; return null; } return { fakten: server.map((x) => ({ ...x, id: `kompass:${x.id}`, quelle: "kompass" })), ich: ["qm"] }; } }));
    zustandSetzen({ fakten: [], ich: ["qm"] }); zustandBeobachten(m(["nk_bewertung_offen:a", "nk_bewertung_offen:b"])); await lauf(6000); expect(ids()).toEqual(["nk_bewertung_offen:a", "nk_bewertung_offen:b"]);
  };
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(JETZT)); _zustandZuruecksetzen(); _katalogVergessen(); gemeldet = []; server = []; });
  afterEach(() => { _zustandZuruecksetzen(); vi.useRealTimers(); });
  it("AN : sofort aus der Liste und aus dem Menü, die Schirme werden gerufen, der Server erfährt es in Sekunden, dann ist nichts mehr zu merken", async () => {
    await start(true); const n = gemeldet.length, t = Date.now(); zustandBeobachten(m(["nk_bewertung_offen:b"]));
    expect(ids()).toEqual(["nk_bewertung_offen:b"]); expect(zustandMischen("qm", [], new Set(["lage"])).map((e) => e.id)).toEqual(["nk_bewertung_offen:b"]);
    await lauf(6000); expect(gemeldet.length).toBe(n + 1); expect(gemeldet.at(-1) - t).toBeLessThanOrEqual(5000); expect(erledigtHier().size).toBe(0); expect(ids()).toEqual(["nk_bewertung_offen:b"]);
  });
  it("AUS : wie gestern, erst nach der Minute", async () => { await start(false); zustandBeobachten(m(["nk_bewertung_offen:b"])); expect(ids()).toHaveLength(2); await lauf(6000); expect(ids()).toHaveLength(2); await lauf(61000); expect(ids()).toHaveLength(1); });
  it("eine nicht gelesene Quelle schließt nichts", async () => { await start(true); zustandBeobachten(m([], ["bg_anzeige_frist"])); expect(ids()).toHaveLength(2); expect(erledigtHier().size).toBe(0); });
  it("was dieses Gerät nie gemessen hat, schließt es nicht", async () => {
    await start(true); zustandSetzen({ fakten: ["nk_bewertung_offen:a", "nk_bewertung_offen:b", "nk_bewertung_offen:fremd"].map((id) => ({ ...f(id), id: `kompass:${id}`, quelle: "kompass" })), ich: ["qm"] });
    zustandBeobachten(m(["nk_bewertung_offen:a", "nk_bewertung_offen:b"])); expect(ids()).toContain("nk_bewertung_offen:fremd");
  });
  it("kommt sie zurück, steht sie gleich wieder da", async () => { await start(true); zustandBeobachten(m(["nk_bewertung_offen:b"])); expect(ids()).toHaveLength(1); zustandBeobachten(m(["nk_bewertung_offen:a", "nk_bewertung_offen:b"])); expect(ids()).toHaveLength(2); });
});
