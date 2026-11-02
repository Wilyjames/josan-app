// ============================================================
//  R353 · 28.10.2026 — Staging 3.5.1 (Koordinator #25 14:37Z) : als lohn im
//  Büro-Personal beim Anlegen/Bearbeiten einer Büro-Fiche 2× `403
//  rpc/stammdaten_fichen_lesen` 42501. Reines Öffnen 0× (W3 hält den Leseweg).
//
//  DER AUFRUF : `lohnsaetze.js#fichenZuerst` — jede Stammdaten-Schreibung
//  (`stammdatenSchreiben`, Weg read_from=tables) liest vorher die Lignes der
//  geänderten Fiches (Kollisionsprüfung gegen die Zeilen-Kopie, dann
//  `stammdaten_fiche_schreiben`). Der Leseweg trägt seit W3 die Garde
//  `fichenServerLesbar` (Spiegel von `mitarbeiter.write`), der Schreibweg nicht.
//  Für lohn fehlt dem Formular dadurch NICHTS : der Server verweigert die
//  Lignes ohnehin, der Refus wird absorbiert (13.10), der Block geht, und
//  `fichenAbgleichen` zieht die Zeilen beim nächsten berechtigten Profil nach.
//  Der Fix : dieselbe Garde VOR dem Aufruf. Rot ohne : lohn → 1 Lesung (403).
//  Montage aus w3-fichen-lesen-nur-mit-recht (derselbe falsche Server).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen, fichenRechtVergessen,
  STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../lohnsaetze.js";
import { setVerlaufAkteur } from "../verlauf.js";

const faux = vi.hoisted(() => ({ zeilen: [], aufrufe: [], antwort: null, fehler: null, lesenFehler: null }));

vi.mock("../../data/backendFlag.js", async (echt) => {
  const m = await echt();
  return { ...m, backendFuer: (d) => (d === "verwaltung" ? "tables" : "kv") };
});

function anfrage(tabelle) {
  const filter = [];
  const b = {
    select() { return b; },
    in(spalte, werte) { filter.push([spalte, werte]); return b; },
    then(ok, nein) {
      const rows = tabelle === "mitarbeiter"
        ? faux.zeilen.filter((r) => filter.every(([s, w]) => w.includes(String(r[s])))) : [];
      faux.aufrufe.push({ art: "from", tabelle, filter: filter.slice() });
      return Promise.resolve({ data: rows, error: null }).then(ok, nein);
    },
  };
  return b;
}
vi.mock("../../supabase.js", () => ({
  supabase: {
    from: (t) => anfrage(t),
    rpc: async (nom, args) => {
      // Comme le vrai : la fiche entière ne se lit QUE par la fonction serveur
      // (droits de colonne de `mitarbeiter`, 20260718400000).
      if (nom === "stammdaten_fichen_lesen") {
        faux.aufrufe.push({ art: "lesen", refs: args.p_refs });
        if (faux.lesenFehler) return { data: null, error: faux.lesenFehler };
        return { data: faux.zeilen.filter((r) => !args.p_refs || args.p_refs.includes(r.source_key)), error: null };
      }
      faux.aufrufe.push({ art: "rpc", nom, args, blobVorher: JSON.parse(JSON.stringify(MEM["app:stammdaten"] || null)) });
      if (faux.fehler) return { data: null, error: faux.fehler };
      return { data: faux.antwort || { ok: true, fichen: [] }, error: null };
    },
  },
}));

/** La ligne telle que la reprise la pose pour une fiche du bloc. */
const zeileVon = (f, version = 3) => ({ id: "uuid-" + f.id, source_key: f.id, fiche_version: version,
  name: f.name, tel: f.tel ?? null, funktionen: f.funktionen || [], aktiv: true, gesperrte_funktionen: [],
  getragene_felder: Object.keys(f).filter((k) => ["name", "tel", "funktionen"].includes(k)), weitere: null });
const ANNA = { id: "a1", name: "Anna Muster", tel: "0170 1", funktionen: ["150 SA"] };
const BERND = { id: "b1", name: "Bernd Muster", tel: "0171 1", funktionen: ["100 SI"] };
const BLOB = () => ({ mitarbeiter: [{ ...ANNA }, { ...BERND }], dokumentRegel: "nur_abgelaufen" });
const schreiber = async (k, v) => { MEM[k] = JSON.parse(JSON.stringify(v)); return true; };
const rpcs = () => faux.aufrufe.filter((x) => x.art === "rpc");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); lohnsaetzeVergessen(); fichenRechtVergessen();
  faux.zeilen = [zeileVon(ANNA), zeileVon(BERND)]; faux.aufrufe = []; faux.antwort = null; faux.fehler = null; faux.lesenFehler = null;
  MEM[STAMMDATEN_KEY] = BLOB(); MEM[LOHNSAETZE_KEY] = { loehne: {}, funktionsZusaetze: {} };
});
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; lohnsaetzeVergessen(); setVerlaufAkteur(null); });

const lesen = () => faux.aufrufe.filter((x) => x.art === "lesen").length;
const FORBIDDEN = { code: "42501", message: "Keine Berechtigung — Mitarbeiter-Stammdaten" };
const OLGA = { id: "o1", name: "Olga Office", einsatzbereich: "buero", einsatzbereichAb: "2026-11-01", eintritt: "2026-11-01" };
const anlegen = (sd) => ({ ...sd, mitarbeiter: [...sd.mitarbeiter, { ...OLGA }] });
const bearbeiten = (sd) => ({ ...sd, mitarbeiter: sd.mitarbeiter.map((m) => (m.id === "o1" ? { ...m, austritt: "2026-12-31" } : m)) });

describe("R353 · lohn legt eine Büro-Fiche an und bearbeitet sie : 0× stammdaten_fichen_lesen", () => {
  it("lohn : Anlegen + Bearbeiten → keine Lesung, kein Zeilen-Schreiben, der Block trägt beide Gesten", async () => {
    setVerlaufAkteur({ name: "Muster", drole: "lohn" });
    faux.lesenFehler = FORBIDDEN; faux.fehler = FORBIDDEN;   // der Server wie in Staging
    const sd0 = await stammdatenLesen();
    await stammdatenSchreiben(anlegen(sd0), { schreiben: schreiber, drole: "lohn" });
    await stammdatenSchreiben(bearbeiten(MEM[STAMMDATEN_KEY]), { schreiben: schreiber, drole: "lohn" });
    expect(lesen(), "403 rpc/stammdaten_fichen_lesen").toBe(0);
    expect(rpcs().filter((x) => x.nom === "stammdaten_fiche_schreiben")).toEqual([]);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter.find((m) => m.id === "o1")).toEqual({ ...OLGA, austritt: "2026-12-31" });
  });
  for (const drole of ["master", "chefin", "verwaltung", "teamleiter"]) {
    it(`${drole} : liest und schreibt die Lignes wie bisher`, async () => {
      setVerlaufAkteur({ name: "Muster", drole });
      const sd0 = await stammdatenLesen();
      const vorher = lesen();
      await stammdatenSchreiben(anlegen(sd0), { schreiben: schreiber, drole });
      expect(lesen() - vorher).toBe(1);
      expect(rpcs().filter((x) => x.nom === "stammdaten_fiche_schreiben").length).toBe(1);
      expect(MEM[STAMMDATEN_KEY].mitarbeiter.map((m) => m.id)).toContain("o1");
    });
  }
});
