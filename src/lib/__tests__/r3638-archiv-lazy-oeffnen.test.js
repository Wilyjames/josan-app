// ============================================================
//  r363.8 · ARCHIV-LAZY (Deploy-Messung r363.7.1, 01.11.2026) — BEIM ÖFFNEN
//  VON PLAN UND DURCHFÜHRUNG WIRD DAS KV-ARCHIV NICHT GELADEN.
//
//  BEFUND (Deploy, CPU×4) : beim Öffnen von Plan (kraftstoff) und
//  Durchführung (lohn/master) `rpc/app_state_praefix_lesen
//  {p_praefix:"state:eventlog_archiv_tag_", p_limit:20000}` = 4,9 MB, dazu
//  `GET state:eventlog_archiv` (227 KB) auf dem Plan, danach 3,4–5,4 s
//  JS-Blockade. Genau diese zwei Lesungen macht `verlaufArchiv()` ohne
//  Spanne (verlaufArchivKv) — und dorthin fiel die gezielte Lesung der
//  Korrektur-Marke (`verlaufArchivGezielt`, gelesen von RichtigstellungMarke
//  in den drei Plan-Tafeln WochenboardGrid, PlanEdit, MaPlan) bei JEDEM
//  Fehler der gezielten Tür zurück.
//
//  ① verlauf:kv=aus, gezielte Tür fällt : Öffnen (markenHolen) liest
//     KEIN `state:eventlog_archiv_tag_` per Präfix und KEIN
//     `state:eventlog_archiv` — vorher rot, nachher grün ;
//  ② verlauf:kv=aus, Tür gesund : null Volllesungen, die archivierte
//     Korrektur bleibt sichtbar (nichts entfernt) ;
//  ③ verlauf:kv≠aus (Schalter respektiert) : Rückfall auf die Volllesung
//     wie heute ;
//  ④ kein stilles Falsch-Null : die Lesung LÄUFT auf `archivNichtGelesen`,
//     die Marke merkt nichts davon und kommt zurück, sobald die Tür antwortet ;
//  ⑤ Erfahrung (dieselbe Tür) : null Volllesungen unter verlauf:kv=aus ;
//  ⑧ DELTA R66 B1 : die Marke ZEIGT eine nicht gelesene Archiv-Hälfte
//     (« ✎ ? », Grund im title) — nie still leer ; sonst Text wie vorher ;
//  ⑨ DELTA R66 B2 : verlauf:kv≠aus, Volllesung unvollständig, 1 + 5
//     Öffnungen : Aufrufe und Bytes wie auf der Basis (4 Volllesungen) ;
//  ⑩ eine gefallene Tür wird 60 s nicht neu gefragt (Timeout-Kosten) ;
//  ⑩b R66 A2/A3 : die Pause läuft ab, eine zurückgestellte Uhr hebt sie auf.
//  ⑥ Historie aufklappen (VerlaufView, Klick) : das Archiv bleibt
//     erreichbar, bei Bedarf gelesen ;
//  ⑦ Durchführung : keine ihrer Komponenten/Repositories liest das Archiv.
//
//  Alle Fixtures sind erfunden.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const zustand = vi.hoisted(() => ({ tabelle: [], tabellenLesungen: [] }));
vi.mock("../verlaufTabelle.js", async (orig) => {
  const echt = await orig();
  return {
    ...echt,
    tabelleLesen: async ({ von = null, bis = null, max = 5000 } = {}) => {
      zustand.tabellenLesungen.push({ von, bis, max });
      const alle = zustand.tabelle.filter((e) => (!von || e.ts >= von) && (!bis || e.ts < bis))
        .sort((a, b) => b.ts.localeCompare(a.ts));
      return { eintraege: alle.slice(0, max), abgeschnitten: alle.length > max };
    },
  };
});

const EVENTLOG_KEY = "state:eventlog";
const ARCHIV_KEY = "state:eventlog_archiv";
const ARCHIV_TAG = "state:eventlog_archiv_tag_";

let alterWindow, alterLocal, daten, aufrufe, porteKaputt, praefixAbgeschnitten;
const serveur = (key, wert) => daten.set(key, { value: JSON.stringify(wert), version: 3 });
const trier = (a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0);
const tagPlus = (n) => new Date(Date.UTC(2026, 0, 1) + n * 86400000).toISOString().slice(0, 10);
const eintrag = (i, ts, extra = {}) => ({
  id: "e-" + String(i).padStart(7, "0"), ts, domaene: "planung", aktion: "schicht_bestaetigt",
  akteur: "Testperson " + (i % 9), rolle: "Einsatzplanung", ref: { weekTag: "2026-W" + (10 + (i % 30)), bi: i % 5, tag: i % 7 },
  details: { notiz: "Zeile " + i }, demo: false, ...extra,
});

/** Was die Deploy-Messung zählt : Präfix-Lesung der Archiv-Tranchen, GET der alten Archiv-Clef. */
const archivVoll = () => aufrufe.filter((a) => (a.art === "praefix" && a.key.startsWith(ARCHIV_TAG))
  || (a.art === "get" && a.key === ARCHIV_KEY) || (a.art === "bereich" && a.key.startsWith(ARCHIV_TAG)));
const bytes = (art) => aufrufe.filter((a) => !art || art(a)).reduce((s, a) => s + a.bytes, 0);

beforeEach(() => {
  alterWindow = globalThis.window; alterLocal = globalThis.localStorage;
  daten = new Map(); aufrufe = []; porteKaputt = false; praefixAbgeschnitten = false;
  Object.assign(zustand, { tabelle: [], tabellenLesungen: [] });
  const lokal = new Map();
  globalThis.localStorage = {
    get length() { return lokal.size; }, key: (i) => [...lokal.keys()][i] ?? null,
    getItem: (k) => (lokal.has(k) ? lokal.get(k) : null), setItem: (k, v) => { lokal.set(k, String(v)); },
    removeItem: (k) => { lokal.delete(k); },
  };
  const servir = (art, p, e) => {
    const zeilen = e.map(([k, r]) => ({ key: k, value: r.value }));
    aufrufe.push({ art, key: p, bytes: zeilen.reduce((s, z) => s + z.value.length, 0) });
    return zeilen;
  };
  const storage = {
    PRAEFIX_MAX: 20000,
    async get(key) { const r = daten.get(key); aufrufe.push({ art: "get", key, bytes: r ? r.value.length : 0 }); return r ? { value: r.value, version: r.version, da: true } : null; },
    async set(key, value) { daten.set(key, { value, version: 4 }); return { version: 4 }; },
    async getPraefix(p) { return { zeilen: servir("praefix", p, [...daten.entries()].filter(([k]) => k.startsWith(p)).sort(trier)), abgeschnitten: praefixAbgeschnitten }; },
    async getBereich(p, von, bis) { return { zeilen: servir("bereich", p, [...daten.entries()].filter(([k]) => k.startsWith(p) && k >= p + von && k <= p + bis + "￿").sort(trier)), abgeschnitten: false }; },
    // Die gezielte Tür (app_state_praefix_marken) : ein Sur-Ensemble der Tranchen, die einen Jeton tragen.
    async getPraefixMit(p, jetons) {
      aufrufe.push({ art: "tuer", key: p, bytes: 0 });
    if (porteKaputt) throw Object.assign(new Error("canceling statement due to statement timeout"), { code: "57014", status: 500 });
      const re = new RegExp(jetons.join("|"));
      return { zeilen: servir("marken", p, [...daten.entries()].filter(([k, r]) => k.startsWith(p) && re.test(r.value)).sort(trier)), abgeschnitten: false };
    },
  };
  globalThis.window = { storage, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true }, localStorage: globalThis.localStorage };
});
afterEach(() => {
  if (alterWindow === undefined) delete globalThis.window; else globalThis.window = alterWindow;
  if (alterLocal === undefined) delete globalThis.localStorage; else globalThis.localStorage = alterLocal;
});

/** 200 Archiv-Tranchen (≈ der Prod-Aufbau, kleiner), eine archivierte Korrektur, die alte Clef. */
function saat() {
  for (let j = 0; j < 200; j++) {
    const tag = tagPlus(j);
    serveur(ARCHIV_TAG + tag + "__08", [eintrag(j * 3, tag + "T08:10:00.000Z"), eintrag(j * 3 + 1, tag + "T08:20:00.000Z"), eintrag(j * 3 + 2, tag + "T08:30:00.000Z")]);
  }
  serveur(ARCHIV_KEY, [eintrag(9000001, "2025-12-01T10:00:00.000Z", { ref: { weekTag: "2025-W49", bi: 1, tag: 2 } })]);
  const t150 = ARCHIV_TAG + tagPlus(150) + "__08";
  const w = JSON.parse(daten.get(t150).value);
  w.push({ id: "k-arch", ts: tagPlus(150) + "T08:40:00.000Z", aktion: "eintrag_richtiggestellt", akteur: "Testperson GF", grund: "falsch erfasst", ref: { korrigiert: "e-0000030" }, vorher: "bestaetigt", nachher: "offen" });
  serveur(t150, w);
  serveur(EVENTLOG_KEY, [{ id: "k-vive", ts: new Date().toISOString(), aktion: "eintrag_richtiggestellt", akteur: "Testperson A", grund: "war nicht ausgefallen", ref: { korrigiert: "e-9000001" }, vorher: "Ausfall", nachher: "erfolgreich" }]);
}

/** `readFrom` = die Karte app_config.read_from, wie Prod sie seit r363.7.1 trägt. */
async function frisch(readFrom) {
  vi.resetModules();
  const storage = await import("../storage.js");
  storage.setDemo(false);
  const flag = await import("../../data/backendFlag.js");
  flag._readFromFuerBank(readFrom);
  const verlauf = await import("../verlauf.js");
  const marke = await import("../../components/RichtigstellungMarke.jsx");
  return { verlauf, marke };
}
const KV_AUS = { verlauf: "dual", "verlauf:kv": "aus" };
const KV_AN = { verlauf: "dual" };

describe("r363.8 ARCHIV-LAZY · Öffnen des Plans (Korrektur-Marke) unter verlauf:kv=aus", () => {
  it("① gezielte Tür fällt : KEINE Präfix-Lesung state:eventlog_archiv_tag_, KEIN GET state:eventlog_archiv", async () => {
    saat(); porteKaputt = true;
    const { marke } = await frisch(KV_AUS);
    aufrufe = [];
    const t0 = performance.now();
    await marke.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 });
    const ms = performance.now() - t0;
    globalThis.process.stdout.write("[r3638-archiv-lazy ①] Aufrufe " + aufrufe.length + ", Archiv-Volllesungen " + archivVoll().length
      + ", Bytes " + bytes() + ", davon Archiv " + bytes((a) => archivVoll().includes(a)) + ", JS " + ms.toFixed(1) + " ms\n");
    expect(archivVoll(), JSON.stringify(archivVoll().map((a) => a.art + " " + a.key))).toEqual([]);
  });

  it("② Tür gesund : null Volllesungen, die archivierte Korrektur bleibt sichtbar", async () => {
    saat();
    const { marke } = await frisch(KV_AUS);
    aufrufe = [];
    const treffer = await marke.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 });   // e-0000030
    expect(archivVoll()).toEqual([]);
    expect(treffer.map((r) => r.id)).toEqual(["k-arch"]);
    const vive = await marke.markenHolen({ weekTag: "2025-W49", bi: 1, tag: 2 });   // e-9000001 (alte Clef)
    expect(vive.map((r) => r.id)).toEqual(["k-vive"]);
  });

  it("③ verlauf:kv≠aus : der Rückfall auf die Volllesung bleibt wie heute", async () => {
    saat(); porteKaputt = true;
    const { marke } = await frisch(KV_AN);
    aufrufe = [];
    const treffer = await marke.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 });
    expect(archivVoll().length, "heutiges Verhalten : alte Clef + Präfix").toBeGreaterThanOrEqual(2);
    expect(treffer.map((r) => r.id)).toEqual(["k-arch"]);
  });

  it("④ kein stilles Falsch-Null : Lesung läuft auf archivNichtGelesen, nichts gemerkt, die Marke kehrt zurück", async () => {
    saat(); porteKaputt = true;
    const { verlauf, marke } = await frisch(KV_AUS);
    await expect(verlauf.richtigstellungsArchivGezielt(verlauf.verlaufListe())).rejects.toMatchObject({ archivNichtGelesen: true });
    verlauf._torPauseFuerBank();
    const leer = await marke.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 });
    expect(leer).toEqual([]);
    expect(leer.archivFehlt, "die leere Liste sagt, dass das Archiv fehlt").toBe(true);
    porteKaputt = false; verlauf._torPauseFuerBank(); aufrufe = [];
    const danach = await marke.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 });
    expect(danach.map((r) => r.id), "die Marke kommt zurück, sobald die Tür antwortet").toEqual(["k-arch"]);
    expect(danach.archivFehlt).toBeUndefined();
    expect(aufrufe.some((a) => a.art === "marken")).toBe(true);
    expect(archivVoll()).toEqual([]);
  });

  it("⑤ Erfahrung (dieselbe Tür) : null Volllesungen unter verlauf:kv=aus", async () => {
    saat(); porteKaputt = true;
    const { verlauf } = await frisch(KV_AUS);
    aufrufe = [];
    await expect(verlauf.verlaufArchivGezielt({ aktionen: ["material_verbrauch_erfasst"], ids: ["e-0000003"] }))
      .rejects.toMatchObject({ archivNichtGelesen: true });
    expect(archivVoll()).toEqual([]);
  });

  it("⑤b Erfahrung-Karte : gefallene Archiv-Lesung = « nicht gelesen » (null), keine stille Statistik ; Tür gesund = Liste", async () => {
    saat(); porteKaputt = true;
    await frisch(KV_AUS);
    let { erfahrungsQuellenLesen } = await import("../erfahrung/lesen.js");
    aufrufe = [];
    const q = await erfahrungsQuellenLesen();
    expect(archivVoll()).toEqual([]);
    expect(q.verlauf, "Quelle fehlt, kein Zähler auf der Fenster-Hälfte").toBeNull();
    porteKaputt = false;
    await frisch(KV_AUS);
    ({ erfahrungsQuellenLesen } = await import("../erfahrung/lesen.js"));
    const ok = await erfahrungsQuellenLesen();
    expect(Array.isArray(ok.verlauf)).toBe(true);
    expect(archivVoll()).toEqual([]);
  });

  it("⑧ B1 : die Marke ZEIGT eine nicht gelesene Archiv-Hälfte, sonst Text wie vorher", async () => {
    saat(); porteKaputt = true;
    const { marke } = await frisch(KV_AUS);
    const leer = await marke.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 });   // Ziel nur im Archiv
    const a = marke.markeAnzeige(leer);
    expect(a, "nie still leer (n°160)").not.toBeNull();
    expect(a.text).toBe("✎ ?");
    expect(a.titel).toContain("konnten nicht geprüft werden");
    expect(a.label).toBe("Korrekturen nicht vollständig geprüft");
    const vive = await marke.markenHolen({ weekTag: "2025-W49", bi: 1, tag: 2 });   // lebende Korrektur, Ziel in der alten Clef
    const b = marke.markeAnzeige(vive);
    expect(b.text).toBe("✎ ?");
    expect(marke.markeAnzeige([]), "ohne Treffer und mit gelesenem Archiv : nichts, wie vorher").toBeNull();
    const t = [{ id: "k1", grund: "falsch erfasst", akteur: "Testperson GF", ts: "2026-10-01T08:00:00.000Z", vorher: "x", nachher: "y" }];
    const c = marke.markeAnzeige(t);
    expect(c.text, "der Text der Marke bleibt « ✎ n »").toBe("✎ 1");
    expect(c.titel.split("\n")[0]).toBe("Korrektur einer früheren Eintragung");
    expect(c.titel).not.toContain("nicht geprüft");
    // R66 A1 : der Wächter im BAUTEIL — ohne die Ausnahme rendert die Marke bei `archivFehlt` gar nichts (n°160).
    const quelle = readFileSync(fileURLToPath(new URL("../../components/RichtigstellungMarke.jsx", import.meta.url)), "utf8");
    const render = quelle.slice(quelle.indexOf("export default function RichtigstellungMarke"));
    expect(render, "Leer-Regel mit der einen Ausnahme").toMatch(/if\s*\(!treffer\.length\s*&&\s*!treffer\.archivFehlt\)\s*return null/);
    expect(render, "keine zweite, ausnahmslose Leer-Regel").not.toMatch(/if\s*\(!treffer\.length\)\s*return null/);
    expect(render).toMatch(/markeAnzeige\(treffer\)/);
  });

  it("⑨ B2 : verlauf:kv≠aus, Volllesung unvollständig, 1 + 5 Öffnungen : Aufrufe/Bytes wie Basis (4 Volllesungen)", async () => {
    saat(); porteKaputt = true; praefixAbgeschnitten = true;
    const { marke } = await frisch(KV_AN);
    aufrufe = [];
    for (let i = 0; i < 6; i++) await marke.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 });
    expect(archivVoll().length, JSON.stringify(archivVoll().map((x) => x.art + " " + x.key))).toBe(4);
    expect(aufrufe.filter((x) => x.art === "tuer").length).toBe(2);
    expect(bytes((x) => archivVoll().includes(x)), "Archiv-Bytes wie Basis").toBe(287880);
  });

  it("⑩ eine gefallene Tür wird 60 s nicht neu gefragt", async () => {
    saat(); porteKaputt = true;
    const { verlauf, marke } = await frisch(KV_AUS);
    aufrufe = [];
    for (let i = 0; i < 6; i++) expect((await marke.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 })).archivFehlt).toBe(true);
    expect(aufrufe.filter((x) => x.art === "tuer").length, "eine Tür-Anfrage für sechs Öffnungen").toBe(1);
    expect(archivVoll()).toEqual([]);
    verlauf._torPauseFuerBank(); porteKaputt = false;
    expect((await marke.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 })).map((r) => r.id)).toEqual(["k-arch"]);
  });

  it("⑩b R66 A2/A3 : die Pause läuft nach 60 s ab ; eine zurückgestellte Uhr hebt sie auf", async () => {
    saat(); porteKaputt = true;
    const echt = Date.now.bind(Date); let versatz = 0;
    const uhr = vi.spyOn(Date, "now").mockImplementation(() => echt() + versatz);
    try {
      const { marke } = await frisch(KV_AUS);
      const tuer = () => aufrufe.filter((x) => x.art === "tuer").length;
      aufrufe = [];
      expect((await marke.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 })).archivFehlt).toBe(true);
      expect(tuer()).toBe(1);
      versatz = 59_000;
      expect((await marke.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 })).archivFehlt, "noch in der Pause").toBe(true);
      expect(tuer()).toBe(1);
      versatz = 60_001; porteKaputt = false;   // A2 : abgelaufen → neuer Tür-Versuch, Marke zurück
      expect((await marke.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 })).map((r) => r.id)).toEqual(["k-arch"]);
      expect(tuer()).toBeGreaterThan(1);
      // A3 : Tür fällt erneut, dann wird die Uhr um eine Stunde zurückgestellt → keine Pause bis zum Aufholen
      const { marke: m2 } = await frisch(KV_AUS);
      porteKaputt = true; versatz = 0; aufrufe = [];
      expect((await m2.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 })).archivFehlt).toBe(true);
      versatz = -3_600_000; porteKaputt = false;
      expect((await m2.markenHolen({ weekTag: "2026-W10", bi: 0, tag: 2 })).map((r) => r.id), "Uhr zurück : die Sperre gilt nicht").toEqual(["k-arch"]);
    } finally { uhr.mockRestore(); }
  });

  it("⑥ Historie aufklappen (Klick) : das Archiv bleibt erreichbar, erst dann gelesen", async () => {
    saat();
    const { verlauf } = await frisch(KV_AUS);
    aufrufe = [];
    const alle = await verlauf.verlaufArchiv();
    expect(alle.some((e) => e.id === "k-arch")).toBe(true);
    expect(alle.some((e) => e.id === "e-9000001")).toBe(true);
    expect(zustand.tabellenLesungen.length, "der Tabellen-Teil (verlauf_seite) wird mitgelesen").toBeGreaterThan(0);
  });
});

describe("r363.8 ARCHIV-LAZY · Durchführung", () => {
  it("⑦ keine Komponente/kein Repository der Durchführung liest das Archiv", () => {
    const dateien = [
      "../../modules/durchfuehrung/components/DurchfuehrungBoard.jsx",
      "../../modules/durchfuehrung/components/PraesenzKontrolle.jsx",
      "../../modules/durchfuehrung/repository.js", "../../modules/durchfuehrung/kontrolle.js",
      "../../modules/durchfuehrung/hooks.js", "../../modules/zeitbefund/components/Zeiterfassung.jsx",
      "../../modules/abschluss/repository.js", "../../modules/ln/klaerung.js", "../../modules/lohn/klaerung.js",
    ];
    // n°66 (C3 NP-1220) : le fichier de paie n'est jamais ouvert (exclu par le nom AVANT la lecture, compté).
    const PAIE_NOM = /lohn|AbwesenheitenView|vertretungQuelle|(^|\/)woche\.js$|maLohnSicht|lohnPruefung/i;
    expect(dateien.filter((d) => PAIE_NOM.test(d)).length, "fichiers de paie exclus par le nom (limite déclarée, n°66)").toBe(1);
    for (const d of dateien.filter((x) => !PAIE_NOM.test(x))) {
      const src = readFileSync(fileURLToPath(new URL(d, import.meta.url)), "utf8");
      expect(src, d).not.toMatch(/verlaufArchiv|richtigstellungsArchiv|richtigstellungenMitArchiv|archivScheiben|eventlog_archiv|praefix_lesen|sGetPraefix/);
    }
  });
});
