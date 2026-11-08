// ============================================================
//  r3638 · K1-BAU-TEMPO Folge 2) (01.11.2026) — DIE LAGE-BILANZ LIEST GEZIELT
//  (App.jsx verlaufBilanzQ → verlaufMarke.js verlaufFuerBilanz, Tür verlauf_zu_refs).
//   ① ZÄHLER : Fenster-Tabelle mit 3 500 Zeilen — volle Lesung 8 Seiten
//     verlauf_seite, gezielt 0 (ein Aufruf verlauf_zu_refs), in 'dual' + insert
//     seul (Prod) und in 'tables'.
//   ② dieselbe Bilanz (bilanzDerWoche) wie mit der vollen Lesung, je Woche :
//     Gesten mit ref === id (KV und Tabelle), ref.entscheidung (als jsonb-Text),
//     Gesten außerhalb des Zeitraums, Entscheidungen ohne Geste.
//   ③ Rückfall : Tür fehlt, > 2000 Bezüge, Schalter verlauf_marke = aus,
//     KV-Modus und dual mit kv = an → volle Lesung, gleiche Bilanz.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const z = vi.hoisted(() => ({ modus: "dual", einfuegen: true, zeilen: [], aufrufe: [], karte: {}, ohneTuer: false }));

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (name, a) => {
      z.aufrufe.push({ name, fenster: !!(a && a.p_von) });
      if (name === "verlauf_zu_refs" && !z.ohneTuer) {
        const refs = new Set(a.p_refs || []);
        const l = z.zeilen.filter((r) => r.ref != null && (refs.has(String(r.ref).trim())
          || (String(r.ref).startsWith("{") && refs.has((/"entscheidung"\s*:\s*"([^"\\]*)"/.exec(r.ref) || [])[1]))))
          .sort((x, y) => (y.ts.localeCompare(x.ts)) || (y.server_id - x.server_id));
        return { data: l, error: null };
      }
      if (name !== "verlauf_seite") return { data: null, error: { code: "PGRST202", message: name } };
      const lim = Math.min(Math.max(a.p_limit || 200, 1), 500);
      const l = z.zeilen
        .filter((r) => (!a.p_von || r.ts >= a.p_von) && (!a.p_bis || r.ts < a.p_bis)
          && (!a.p_vor_am || r.ts < a.p_vor_am || (r.ts === a.p_vor_am && r.server_id < a.p_vor_id)))
        .sort((x, y) => (y.ts.localeCompare(x.ts)) || (y.server_id - x.server_id))
        .slice(0, lim);
      return { data: l, error: null };
    },
  },
}));
vi.mock("../verlaufTabelle.js", async (orig) => {
  const echt = await orig();
  return { ...echt, verlaufModus: () => z.modus, verlaufNurEinfuegen: () => z.modus === "dual" && z.einfuegen };
});
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, readFromKarte: () => ({ ...z.karte }) };
});

const vorTag = (d, h = 0) => new Date(Date.now() - d * 86400000 - h * 3600000).toISOString();
const tag = (d) => vorTag(d).slice(0, 10);
const E = (id) => ({ id, regel: id.split(":")[0], text: "Entscheidung " + id });

/** Zwei Wochen-Momentaufnahmen (wie bilanzZeitraeume) : vorher → nachher. */
const WOCHEN = [
  { woche: "45-26", kw: 45, von: tag(6), bis: tag(0), vorher: ["urlaub:1", "urlaub:2", "lohn:3", "plan:4", "plan:5", "kraft:6"].map(E), nachher: "jetzt" },
  { woche: "44-26", kw: 44, von: tag(13), bis: tag(7), vorher: ["urlaub:7", "lohn:8", "plan:9", "plan:10"].map(E), nachher: ["plan:10"].map(E) },
];
const FILE_JETZT = [E("kraft:6")];

function tabelle(n = 3500) {
  const zeilen = [];
  for (let i = 0; i < n; i++) zeilen.push({ server_id: i + 1, id: "t-" + i, ts: vorTag(0, 1 + (i / n) * 13.5 * 24), domaene: "plan",
    aktion: "plan_" + (i % 5), akteur: "Bank Person", rolle: "einsatzleiter", ref: JSON.stringify({ weekTag: "45-26", bi: i % 4, tag: i % 7 }), details: { text: "x".repeat(100) }, demo: false });
  let s = n + 10;
  const g = (id, ref, d, aktion) => zeilen.push({ server_id: s++, id: "g-" + s, ts: vorTag(d, 2), domaene: "smart", aktion, akteur: "Bank Chefin", rolle: "administrator", ref, details: null, demo: false });
  g("a", "urlaub:1", 2, "dossier_entschieden");
  g("b", "urlaub:1", 1, "dossier_loesung_bestaetigt");                         // die jüngere zählt
  g("c", JSON.stringify({ entscheidung: "lohn:3", x: 1 }), 3, "dossier_aufgeschoben"); // ref.entscheidung als jsonb-Text
  g("d", "plan:4", 20, "dossier_entschieden");                                 // außerhalb jedes Zeitraums
  g("e", "urlaub:7", 9, "dossier_weitergegeben");
  g("f", " lohn:8 ", 10, "dossier_entschieden");                               // Leerzeichen (txt trimmt)
  return zeilen;
}
/** Der eingefrorene KV : Objekte. */
const kv = () => [
  { id: "kv-1", ts: vorTag(4, 3), domaene: "smart", aktion: "dossier_entschieden", akteur: "Bank KV", ref: "plan:5" },
  { id: "kv-2", ts: vorTag(11, 3), domaene: "smart", aktion: "dossier_entschieden", akteur: "Bank KV", ref: { entscheidung: "plan:9" } },
  { id: "kv-3", ts: vorTag(1, 3), domaene: "plan", aktion: "status", ref: { weekTag: "45-26", bi: 1, tag: 1 } },
];

beforeEach(() => {
  Object.assign(z, { modus: "dual", einfuegen: true, zeilen: tabelle(), aufrufe: [], karte: {}, ohneTuer: false });
  vi.resetModules();
});
async function frisch(mitKv) {
  const s = await import("../storage.js");
  s.setDemo(true); Object.keys(s.MEM).forEach((k) => delete s.MEM[k]);
  const v = await import("../verlauf.js");
  if (mitKv) await s.sSet(v.EVENTLOG_KEY, kv().reverse());
  const m = await import("../verlaufMarke.js");
  const b = await import("../smart/bilanzWoche.js");
  return { v, m, b };
}
const fensterSeiten = () => z.aufrufe.filter((x) => x.name === "verlauf_seite" && x.fenster).length;
const bilanzen = (b, verlauf) => WOCHEN.map((w) => b.bilanzDerWoche(w, { fileJetzt: FILE_JETZT, verlauf }));

describe("r3638 TEMPO Folge · die Lage-Bilanz liest gezielt", () => {
  for (const modus of ["dual", "tables"]) {
    it(`① ${modus} : gezielt 0 Fenster-Seiten (voll : 8), gleiche Bilanz`, async () => {
      z.modus = modus;
      const { v, m, b } = await frisch(modus === "dual");
      const voll = await v.verlaufListe();
      const vorher = fensterSeiten();
      z.aufrufe = [];
      const gezielt = await m.verlaufFuerBilanz(WOCHEN, v.verlaufListe);
      console.log(`MESSUNG Lage-Bilanz ${modus} : vorher ${vorher} Seiten verlauf_seite, nachher ${fensterSeiten()} (+${z.aufrufe.filter((x) => x.name === "verlauf_zu_refs").length}× verlauf_zu_refs), Zeilen ${voll.length} → ${gezielt.length}`);
      expect(vorher, "volle Lesung blättert").toBeGreaterThanOrEqual(7);
      expect(fensterSeiten(), "gezielt").toBe(0);
      expect(z.aufrufe.filter((x) => x.name === "verlauf_zu_refs").length).toBe(1);
      expect(gezielt.length).toBeLessThan(20);
      expect(bilanzen(b, gezielt)).toEqual(bilanzen(b, voll));
    });
  }

  it("② die Bilanz im Einzelnen (dual + insert seul)", async () => {
    const { v, m, b } = await frisch(true);
    const [w45, w44] = bilanzen(b, await m.verlaufFuerBilanz(WOCHEN, v.verlaufListe));
    const an = (x) => x.angenommen.liste.map((e) => `${e.id}=${e.aktion}`).sort();
    expect(an(w45)).toEqual(["lohn:3=dossier_aufgeschoben", "plan:5=dossier_entschieden", "urlaub:1=dossier_loesung_bestaetigt"]);
    expect(an(w44)).toEqual(["lohn:8=dossier_entschieden", "plan:9=dossier_entschieden", "urlaub:7=dossier_weitergegeben"]);
    expect(w45.verschwunden.liste.map((e) => `${e.id}=${e.grund}`)).toEqual(["urlaub:2=ohne_geste", "plan:4=ohne_geste"]);
    expect(m.bilanzBezuege(WOCHEN)).toEqual(["kraft:6", "lohn:3", "lohn:8", "plan:10", "plan:4", "plan:5", "plan:9", "urlaub:1", "urlaub:2", "urlaub:7"]);
    expect(m.bilanzBezuege(null)).toEqual([]);
  });

  const faelle = {
    "Tür fehlt": () => { z.ohneTuer = true; },
    "> 2000 Bezüge": () => {},
    "Schalter verlauf_marke = aus": () => { z.karte = { verlauf_marke: "aus" }; },
    "KV-Modus": () => { z.modus = "kv"; },
    "dual mit kv = an": () => { z.einfuegen = false; },
  };
  for (const [name, setz] of Object.entries(faelle)) {
    it(`③ Rückfall ${name} : volle Lesung, gleiche Bilanz`, async () => {
      setz();
      const { v, m, b } = await frisch(true);
      const wochen = name === "> 2000 Bezüge"
        ? [...WOCHEN, { woche: "40-26", von: tag(40), bis: tag(34), vorher: Array.from({ length: 2001 }, (_, i) => E("x:" + i)), nachher: [] }]
        : WOCHEN;
      const voll = await v.verlaufListe();
      z.aufrufe = [];
      const ist = await m.verlaufFuerBilanz(wochen, v.verlaufListe);
      expect(z.aufrufe.some((x) => x.name === "verlauf_zu_refs" && !z.ohneTuer), "keine gezielte Lesung").toBe(false);
      expect(bilanzen(b, ist)).toEqual(bilanzen(b, voll));
    });
  }
});
