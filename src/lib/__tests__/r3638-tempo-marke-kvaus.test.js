// ============================================================
//  r3638 · K1-BAU-TEMPO Folge (01.11.2026) — BUG : UNTER verlauf:kv = aus
//  ERSCHEINT EINE NEUE RICHTIGSTELLUNG IM WOCHENPLAN NICHT ALS MARKE.
//
//  Ursache (belegt, ②③ rot auf der Basis) :
//   (i)  `verlauf_anhaengen` legt `ref` als TEXT ab (ref_text = e ->> 'ref') ;
//        `eintragAusZeile` gab ihn als Text zurück — `richtigstellungenZu` liest
//        `ref.korrigiert` und `passt(quelle.ref)` : beides fällt bei Text aus ;
//   (ii) die Marke merkt sich ihre Liste und wirft sie nur bei einem sSet auf
//        `state:eventlog*` weg — unter kv = aus schreibt `logEreignis` nur noch
//        die Tabelle : die Liste blieb die alte, bis zum Neuladen.
//  Der Weg ist der echte : `logEreignis` (Ziel, dann Richtigstellung wie
//  verlauf/repository.js `eintragen`) → Server-Double (verlauf_anhaengen speichert
//  ref_text wie Postgres) → `markenHolen` (components/RichtigstellungMarke.jsx).
//   ① kv = an ('dual', KV wird geschrieben) : Marke da — vorher wie nachher (Wache).
//   ② kv = aus ('dual' + insert seul, Prod) : Marke da, in DERSELBEN Sitzung
//      (Liste vorher schon gelesen) und nach einem Neuladen ; 0 Fenster-Seiten.
//   ③ 'tables' : Marke da.
//   ④ Tür verlauf_richtigstellungen fehlt : volle Lesung, Marke trotzdem da.
//   ⑤ refAusText : Objekt-Text → Objekt ; Id, Text, Array, kaputtes JSON bleiben.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const z = vi.hoisted(() => ({ modus: "dual", einfuegen: true, zeilen: [], aufrufe: [], ohneTuer: false, nr: 0 }));
const R = "eintrag_richtiggestellt";
/** Wie Postgres jsonb als Text ausgibt : `{"a": 1, "b": "x"}`. */
const pgText = (v) => (v == null ? null : typeof v === "string" ? v : JSON.stringify(v).replace(/":/g, "\": ").replace(/,"/g, ", \""));

vi.mock("../../supabase.js", () => ({
  supabase: {
    rpc: async (name, a) => {
      z.aufrufe.push({ name, fenster: !!(a && a.p_von) });
      if (name === "verlauf_anhaengen") {
        let neu = 0;
        for (const e of a.p_eintraege) {
          if (z.zeilen.some((r) => r.id === e.id)) continue;
          z.zeilen.push({ server_id: ++z.nr, id: e.id, ts: e.ts, domaene: e.domaene, aktion: e.aktion, akteur: e.akteur, rolle: e.rolle,
            ref: pgText(e.ref), vorher: e.vorher == null ? null : String(e.vorher), nachher: e.nachher == null ? null : String(e.nachher),
            grund: e.grund ?? null, details: e.details ?? null, dateien: e.dateien ?? null, demo: !!e.demo });
          neu++;
        }
        return { data: { neu, bereits: a.p_eintraege.length - neu }, error: null };
      }
      const ordnen = (l) => l.slice().sort((x, y) => (y.ts.localeCompare(x.ts)) || (y.server_id - x.server_id));
      if (name === "verlauf_seite") {
        const lim = Math.min(Math.max(a.p_limit || 200, 1), 500);
        return { data: ordnen(z.zeilen.filter((r) => (!a.p_von || r.ts >= a.p_von) && (!a.p_bis || r.ts < a.p_bis)
          && (!a.p_vor_am || r.ts < a.p_vor_am || (r.ts === a.p_vor_am && r.server_id < a.p_vor_id)))).slice(0, lim), error: null };
      }
      if (name === "verlauf_richtigstellungen") {
        if (z.ohneTuer) return { data: null, error: { code: "PGRST202", message: "fehlt" } };
        const ziele = new Set(z.zeilen.filter((r) => r.aktion === R).map((r) => (/"korrigiert"\s*:\s*"([^"\\]*)"/.exec(r.ref || "") || [])[1]).filter(Boolean));
        return { data: ordnen(z.zeilen.filter((r) => r.aktion === R || ziele.has(r.id))), error: null };
      }
      return { data: null, error: { code: "PGRST202", message: name } };
    },
  },
}));
vi.mock("../verlaufTabelle.js", async (orig) => {
  const echt = await orig();
  return { ...echt, verlaufModus: () => z.modus, verlaufNurEinfuegen: () => z.modus === "dual" && z.einfuegen };
});

const B = { weekTag: "45-26", bi: 2, tag: 3 };
const fensterSeiten = () => z.aufrufe.filter((x) => x.name === "verlauf_seite" && x.fenster).length;

beforeEach(() => {
  Object.assign(z, { modus: "dual", einfuegen: true, zeilen: [], aufrufe: [], ohneTuer: false, nr: 0 });
  vi.resetModules();
});

async function sitzung() {
  const s = await import("../storage.js");
  s.setDemo(true); Object.keys(s.MEM).forEach((k) => delete s.MEM[k]);
  const v = await import("../verlauf.js");
  const m = await import("../../components/RichtigstellungMarke.jsx");
  return { v, m };
}
/** Ziel + Richtigstellung, wie das Plan-Board und verlauf/repository.js sie schreiben. */
async function schreiben(v, { vorherLesen = null } = {}) {
  const ziel = await v.logEreignis({ domaene: "plan", aktion: "status_geaendert", akteur: "Bank Einsatzleitung", ref: { ...B, baustelle: "Bank Baustelle" },
    vorher: "Erfolgreich", nachher: "Ausfallschicht unbezahlt" });
  if (vorherLesen) expect(await vorherLesen(), "vor der Richtigstellung keine Marke").toEqual([]);
  await v.logEreignis({ domaene: "plan", aktion: R, akteur: "Bank Chefin", grund: "die Schicht war NICHT ausgefallen", ref: { korrigiert: ziel.id },
    vorher: "Ausfallschicht unbezahlt", nachher: "Erfolgreich", details: { art: "korrektur", korrigiert: ziel.id } });
  return ziel;
}

describe("r3638 TEMPO Folge · die Marke unter verlauf:kv = aus", () => {
  it("① kv = an ('dual', KV wird geschrieben) : die Marke erscheint (Wache)", async () => {
    z.einfuegen = false;
    const { v, m } = await sitzung();
    await schreiben(v, { vorherLesen: () => m.markenHolen(B) });
    const t = await m.markenHolen(B);
    expect(t.map((x) => x.grund)).toEqual(["die Schicht war NICHT ausgefallen"]);
  });

  it("② kv = aus (Prod) : die Marke erscheint in DERSELBEN Sitzung, ohne Fenster-Seiten", async () => {
    const { v, m } = await sitzung();
    await schreiben(v, { vorherLesen: () => m.markenHolen(B) });
    z.aufrufe = [];
    const t = await m.markenHolen(B);
    console.log(`MESSUNG ② kv=aus : Marken ${t.length}, Fenster-Seiten verlauf_seite ${fensterSeiten()}`);
    expect(t.map((x) => x.grund), "Marke in derselben Sitzung").toEqual(["die Schicht war NICHT ausgefallen"]);
    expect(t[0].nachher).toBe("Ausfallschicht unbezahlt");
    expect(fensterSeiten()).toBe(0);
  });

  it("② kv = aus : und nach einem Neuladen (frische Sitzung, nur die Tabelle)", async () => {
    const { v } = await sitzung();
    await schreiben(v);
    const zeilen = z.zeilen.slice();
    vi.resetModules();
    const { m } = await sitzung();
    z.zeilen = zeilen;
    const t = await m.markenHolen(B);
    expect(t.map((x) => x.grund)).toEqual(["die Schicht war NICHT ausgefallen"]);
    expect(await m.markenHolen({ ...B, tag: 4 }), "ein anderer Tag bleibt ohne Marke").toEqual([]);
  });

  it("③ 'tables' : die Marke erscheint", async () => {
    z.modus = "tables";
    const { v, m } = await sitzung();
    await schreiben(v, { vorherLesen: () => m.markenHolen(B) });
    expect((await m.markenHolen(B)).map((x) => x.grund)).toEqual(["die Schicht war NICHT ausgefallen"]);
  });

  it("④ Tür fehlt : volle Lesung, die Marke erscheint trotzdem", async () => {
    z.ohneTuer = true;
    const { v, m } = await sitzung();
    await schreiben(v, { vorherLesen: () => m.markenHolen(B) });
    z.aufrufe = [];
    expect((await m.markenHolen(B)).map((x) => x.grund)).toEqual(["die Schicht war NICHT ausgefallen"]);
    expect(fensterSeiten(), "Rückfall = volle Lesung").toBeGreaterThan(0);
  });

  it("⑤ refAusText : nur ein Objekt-Text wird Objekt", async () => {
    const { refAusText, eintragAusZeile } = await import("../verlaufTabelle.js");
    expect(refAusText('{"korrigiert": "ev-1"}')).toEqual({ korrigiert: "ev-1" });
    expect(refAusText(' {"weekTag": "45-26", "bi": 2} ')).toEqual({ weekTag: "45-26", bi: 2 });
    for (const x of ["ev-1", "ma:42", "", "[1,2]", "{kaputt}", "{", null, undefined]) expect(refAusText(x)).toBe(x ?? null);
    const o = { a: 1 }; expect(refAusText(o)).toBe(o);
    expect(eintragAusZeile({ server_id: 1, id: "x", ts: "2026-11-01T00:00:00Z", ref: '{"korrigiert": "y"}' }).ref).toEqual({ korrigiert: "y" });
    expect(eintragAusZeile({ server_id: 1, id: "x", ts: "2026-11-01T00:00:00Z", ref: "notif:ns" }).ref).toBe("notif:ns");
  });
});
