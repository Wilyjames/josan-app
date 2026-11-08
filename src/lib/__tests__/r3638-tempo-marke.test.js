// ============================================================
//  r3638 · K1-BAU-TEMPO (01.11.2026) — DIE RICHTIGSTELLUNGS-MARKE DES PLANS
//  BLÄTTERT DIE FENSTER-TABELLE NICHT MEHR (components/RichtigstellungMarke.jsx).
//   ① SPY : `markenHolen` beim Öffnen des Plans, Fenster-Tabelle mit 3 500 Zeilen :
//     vorher 8 Seiten verlauf_seite (p_von = Fenster), nachher 0 — in 'dual' +
//     insert seul (Prod) und in 'tables'.
//   ② dasselbe Ergebnis wie die Lesung von heute
//     (richtigstellungenZu(verlaufListe(), bezug, richtigstellungsArchivGezielt(verlaufListe())))
//     für Marken aus dem KV, Richtigstellungen in der Tabelle (ref als Text, wie
//     verlauf_seite sie liefert), Ziele in KV und Tabelle, mehrere Bezüge.
//   ③ (Folge fix/r3638-tempo-folge) die Tür verlauf_richtigstellungen fehlt :
//     volle Lesung, gleiches Ergebnis. Die alte Selbstprüfung (ref als Objekt →
//     volle Lesung) entfällt : eintragAusZeile liefert ref jetzt immer als Objekt
//     (refAusText), die Marke liest gezielt über verlauf_richtigstellungen.
//   ④ Schalter read_from.verlauf_marke = "aus" : volle Lesung.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const z = vi.hoisted(() => ({ modus: "dual", einfuegen: true, zeilen: [], aufrufe: [], karte: {}, ohneTuer: false }));

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (name, a) => {
      z.aufrufe.push({ name, fenster: !!a.p_von, archiv: !!a.p_bis && !a.p_von });
      if (name === "verlauf_richtigstellungen" && !z.ohneTuer) {
        const ziele = new Set([...(a.p_ziele || []), ...z.zeilen.filter((r) => r.aktion === "eintrag_richtiggestellt").map((r) => (/"korrigiert"\s*:\s*"([^"\\]*)"/.exec(r.ref || "") || [])[1]).filter(Boolean)]);
        const l = z.zeilen.filter((r) => r.aktion === "eintrag_richtiggestellt" || ziele.has(r.id)).sort((x, y) => (y.ts.localeCompare(x.ts)) || (y.server_id - x.server_id));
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
  return {
    ...echt,
    verlaufModus: () => z.modus,
    verlaufNurEinfuegen: () => z.modus === "dual" && z.einfuegen,
  };
});
vi.mock("../../data/backendFlag.js", async (orig) => {
  const echt = await orig();
  return { ...echt, readFromKarte: () => ({ ...z.karte }) };
});


const vorMin = (m) => new Date(Date.now() - m * 60000).toISOString();
const R = "eintrag_richtiggestellt";
const B1 = { weekTag: "45-26", bi: 2, tag: 3 };
const B2 = { weekTag: "45-26", bi: 0, tag: 1 };
const B3 = { weekTag: "44-26", bi: 1, tag: 0 };

/** Tabellenzeilen wie verlauf_seite sie liefert : ref ist TEXT (ref_text). */
function tabelle(n = 3500) {
  const zeilen = [];
  for (let i = 0; i < n; i++) zeilen.push({ server_id: i + 1, id: "t-" + i, ts: vorMin(2 + Math.floor((i / n) * 13.5 * 1440)), domaene: "plan",
    aktion: "plan_" + (i % 5), akteur: "Bank Person", rolle: "einsatzleiter", ref: JSON.stringify({ weekTag: "45-26", bi: i % 4, tag: i % 7 }), details: { text: "x".repeat(100) }, demo: false });
  // Richtigstellung IN DER TABELLE (ref als Text) auf ein Tabellenziel — vor der Folge ohne Marke.
  zeilen.push({ server_id: n + 1, id: "t-r1", ts: vorMin(1), domaene: "plan", aktion: R, akteur: "Bank Chefin", rolle: "chefin", ref: JSON.stringify({ korrigiert: "t-10" }), grund: "falsch", details: null, demo: false });
  // Tabellenkopie eines KV-Ziels (gleiche id) und eines KV-Richtigstellers.
  zeilen.push({ server_id: n + 2, id: "kv-ziel-1", ts: vorMin(30), domaene: "plan", aktion: "status", akteur: "B", rolle: "einsatzleiter", ref: JSON.stringify(B1), details: null, demo: false });
  zeilen.push({ server_id: n + 3, id: "kv-r-1", ts: vorMin(20), domaene: "plan", aktion: R, akteur: "B", rolle: "chefin", ref: JSON.stringify({ korrigiert: "kv-ziel-1" }), details: null, demo: false });
  return zeilen;
}
/** Der eingefrorene KV (verlauf:kv = aus) : Objekte. */
function kv() {
  return [
    { id: "kv-ziel-1", ts: vorMin(30), domaene: "plan", aktion: "status", vorher: "Erfolgreich", nachher: "Ausfall", ref: B1 },
    { id: "kv-r-1", ts: vorMin(20), domaene: "plan", aktion: R, akteur: "Bank Chefin", grund: "war NICHT ausgefallen", ref: { korrigiert: "kv-ziel-1" } },
    { id: "kv-ziel-2", ts: vorMin(60), domaene: "plan", aktion: "status", vorher: "A", nachher: "B", ref: B2 },
    { id: "kv-r-2", ts: vorMin(50), domaene: "plan", aktion: R, akteur: "Bank Chefin", grund: "zweite", ref: { korrigiert: "kv-ziel-2" } },
    { id: "kv-r-3", ts: vorMin(40), domaene: "plan", aktion: R, akteur: "Bank Chefin", grund: "Ziel in der Tabelle", ref: { korrigiert: "t-20" } },
    { id: "kv-x", ts: vorMin(70), domaene: "plan", aktion: "status", ref: B3 },
  ];
}

beforeEach(async () => {
  Object.assign(z, { modus: "dual", einfuegen: true, zeilen: tabelle(), aufrufe: [], karte: {}, ohneTuer: false });
  vi.resetModules();
});

async function frisch(mitKv = false) {
  const s = await import("../storage.js");
  s.setDemo(true); Object.keys(s.MEM).forEach((k) => delete s.MEM[k]);
  const v = await import("../verlauf.js");
  if (mitKv) await s.sSet(v.EVENTLOG_KEY, kv().reverse());
  const m = await import("../../components/RichtigstellungMarke.jsx");
  return { v, m };
}
const fensterSeiten = () => z.aufrufe.filter((x) => x.name === "verlauf_seite" && x.fenster).length;
async function heute(v, bezug) {
  const vive = await v.verlaufListe();
  return v.richtigstellungenZu(vive, bezug, await v.richtigstellungsArchivGezielt(vive));
}

describe("r3638 TEMPO · die Marke des Plans", () => {
  for (const modus of ["dual", "tables"]) {
    it(`① ${modus} : markenHolen blättert die Fenster-Tabelle nicht (vorher 8 Seiten)`, async () => {
      z.modus = modus;
      const { m } = await frisch(modus === "dual");
      await Promise.all([m.markenHolen(B1), m.markenHolen(B2), m.markenHolen(B3)]);
      console.log(`MESSUNG ① ${modus} : verlauf_seite im Fenster ${fensterSeiten()}, alle RPC ${z.aufrufe.length}`);
      expect(fensterSeiten(), "Fenster-Seiten beim Öffnen").toBe(0);
    });
  }

  it("② dual + insert seul : dieselben Marken wie heute", async () => {
    const { v, m } = await frisch(true);
    const ist = { b1: await m.markenHolen(B1), b2: await m.markenHolen(B2), b3: await m.markenHolen(B3), t: await m.markenHolen({ weekTag: "45-26", bi: 0 }) };
    const soll = { b1: await heute(v, B1), b2: await heute(v, B2), b3: await heute(v, B3), t: await heute(v, { weekTag: "45-26", bi: 0 }) };
    expect(ist).toEqual(soll);
    // Folge : die Richtigstellung IN DER TABELLE (t-r1 auf t-10, Koordinaten = B1) trägt jetzt ihre Marke.
    expect(ist.b1.map((r) => r.grund)).toEqual(["falsch", "war NICHT ausgefallen"]);
    expect(ist.b2.map((r) => r.grund)).toEqual(["zweite"]);
  });

  it("② tables : dieselben Marken wie heute (Tabellenzeilen tragen ref als Text)", async () => {
    z.modus = "tables";
    const { v, m } = await frisch();
    for (const b of [B1, B2, B3, { weekTag: "45-26", bi: 2 }]) expect(await m.markenHolen(b), JSON.stringify(b)).toEqual(await heute(v, b));
  });

  it("③ Tür verlauf_richtigstellungen fehlt : volle Lesung, gleiches Ergebnis", async () => {
    z.ohneTuer = true;
    const { v, m } = await frisch(true);
    z.aufrufe = [];
    const ist = await m.markenHolen({ weekTag: "45-26", bi: 2, tag: 3 });
    expect(fensterSeiten(), "volle Lesung").toBeGreaterThan(1);
    expect(ist).toEqual(await heute(v, { weekTag: "45-26", bi: 2, tag: 3 }));
  });

  it("④ Schalter verlauf_marke = aus : volle Lesung wie heute", async () => {
    z.karte = { verlauf_marke: "aus" };
    const { v, m } = await frisch();
    const ist = await m.markenHolen(B1);
    expect(fensterSeiten()).toBeGreaterThan(1);
    expect(ist).toEqual(await heute(v, B1));
  });
});
