// ============================================================
//  R354 (a') · 28.10.2026 — PARITÄT KV ↔ ZEILE FÜR DIE BÜRO-FICHES DER
//  LOHNBUCHHALTUNG (Koordinator #25 6472911533). Nach R353 fragt lohn die
//  Zeilen nicht mehr (0× 42501) ; ohne (a') stand seine Büro-Fiche nur im KV.
//  Jetzt : nach dem gehaltenen KV zieht lohn die Zeilen seiner geänderten
//  BÜRO-Fiches über `stammdaten_buero_zeilen_nachziehen` nach (der Server
//  liest den Inhalt aus dem KV) ; Baustellen-Fiches nie ; ein Profil mit
//  mitarbeiter.write geht den vollen Weg wie bisher. Rot ohne den Fix : kein
//  Aufruf. Die Parität selbst misst die PGlite-Bank r354-buero-zeilen-pglite.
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
const nachziehen = () => faux.aufrufe.filter((x) => x.art === "rpc" && x.nom === "stammdaten_buero_zeilen_nachziehen");
const FORBIDDEN = { code: "42501", message: "Keine Berechtigung — Mitarbeiter-Stammdaten" };
const OLGA = { id: "o1", name: "Olga Office", einsatzbereich: "buero", einsatzbereichAb: "2026-11-01", eintritt: "2026-11-01" };
const anlegen = (sd) => ({ ...sd, mitarbeiter: [...sd.mitarbeiter, { ...OLGA }] });
const bearbeiten = (sd) => ({ ...sd, mitarbeiter: sd.mitarbeiter.map((m) => (m.id === "o1" ? { ...m, austritt: "2026-12-31" } : m)) });

describe("R354 (a') · lohn : die Zeilen seiner Büro-Fiches folgen dem KV", () => {
  it("lohn legt an und bearbeitet : je ein Nachziehen mit der ref der Büro-Fiche, NACH dem KV ; 0× stammdaten_fichen_lesen", async () => {
    setVerlaufAkteur({ name: "Muster", drole: "lohn" });
    faux.lesenFehler = FORBIDDEN;
    const sd0 = await stammdatenLesen();
    await stammdatenSchreiben(anlegen(sd0), { schreiben: schreiber, drole: "lohn" });
    await stammdatenSchreiben(bearbeiten(MEM[STAMMDATEN_KEY]), { schreiben: schreiber, drole: "lohn" });
    expect(lesen()).toBe(0);
    const n = nachziehen();
    expect(n.map((x) => x.args.p_refs)).toEqual([["o1"], ["o1"]]);
    // der KV war schon geschrieben, als nachgezogen wurde (der Server liest ihn)
    expect(n[0].blobVorher.mitarbeiter.some((m) => m.id === "o1")).toBe(true);
    expect(n[1].blobVorher.mitarbeiter.find((m) => m.id === "o1").austritt).toBe("2026-12-31");
  });
  it("eine Baustellen-Fiche wird nie nachgezogen (lohn)", async () => {
    setVerlaufAkteur({ name: "Muster", drole: "lohn" });
    const sd0 = await stammdatenLesen();
    await stammdatenSchreiben({ ...sd0, mitarbeiter: sd0.mitarbeiter.map((m) => (m.id === "b1" ? { ...m, tel: "0171 9" } : m)) }, { schreiben: schreiber, drole: "lohn" });
    expect(nachziehen()).toEqual([]);
  });
  it("ein Fehler der Tür nimmt die Geste nicht mit : der KV gilt", async () => {
    setVerlaufAkteur({ name: "Muster", drole: "lohn" });
    faux.fehler = { code: "08006", message: "Netz weg" };
    const sd0 = await stammdatenLesen();
    await expect(stammdatenSchreiben(anlegen(sd0), { schreiben: schreiber, drole: "lohn" })).resolves.not.toBe(false);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter.some((m) => m.id === "o1")).toBe(true);
  });
  for (const drole of ["master", "chefin", "verwaltung"]) {
    it(`${drole} : der volle Weg wie bisher, kein Nachziehen`, async () => {
      setVerlaufAkteur({ name: "Muster", drole });
      const sd0 = await stammdatenLesen();
      await stammdatenSchreiben(anlegen(sd0), { schreiben: schreiber, drole });
      expect(nachziehen()).toEqual([]);
      expect(rpcs().filter((x) => x.nom === "stammdaten_fiche_schreiben").length).toBe(1);
    });
  }
  for (const drole of ["einsatzleiter", "kraftstoff", "statistiker", "mitarbeiter"]) {
    it(`${drole} (ohne lohn.write) : kein Nachziehen`, async () => {
      setVerlaufAkteur({ name: "Muster", drole });
      faux.lesenFehler = FORBIDDEN;
      const sd0 = await stammdatenLesen();
      await stammdatenSchreiben(anlegen(sd0), { schreiben: schreiber, drole });
      expect(nachziehen()).toEqual([]);
    });
  }
});
