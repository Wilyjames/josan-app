// ============================================================
//  W3 · 27.10.2026 — LE 403 PAR SESSION SUR `stammdaten_fichen_lesen`.
//
//  Smoke Staging (coordinateur) : lohn, einsatzleiter, fuhrpark et le salarié
//  prenaient chacun UN 403 par session — `fichenAbgleichen` demandait la
//  fonction serveur avant d'apprendre le refus. Garde CLIENT avant l'appel,
//  par le miroir de `mitarbeiter.write` (roles.js MITARBEITER_WRITE_SERVER) ;
//  les profils nommés par le serveur demandent EXACTEMENT comme avant, et
//  sans profil connu (banc, hors session) le serveur reste juge.
//  Montage repris de wortlaut-532-stammdaten-fichen (même faux serveur).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../storage.js";
import { stammdatenLesen, lohnsaetzeVergessen, fichenRechtVergessen,
  STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../lohnsaetze.js";
import { setVerlaufAkteur } from "../verlauf.js";
import { MITARBEITER_WRITE_SERVER, fichenServerLesbar } from "../roles.js";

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
// F22b (l-revue-c 11.11) : déclaration morte `schreiber` retirée (no-unused-vars) — aucun cas ne l'employait.
// F22b (l-revue-c 11.11) : déclaration morte `rpcs` retirée (no-unused-vars) — aucun cas ne l'employait.

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); lohnsaetzeVergessen(); fichenRechtVergessen();
  faux.zeilen = [zeileVon(ANNA), zeileVon(BERND)]; faux.aufrufe = []; faux.antwort = null; faux.fehler = null; faux.lesenFehler = null;
  MEM[STAMMDATEN_KEY] = BLOB(); MEM[LOHNSAETZE_KEY] = { loehne: {}, funktionsZusaetze: {} };
});
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; lohnsaetzeVergessen(); setVerlaufAkteur(null); });

const lesen = () => faux.aufrufe.filter((x) => x.art === "lesen").length;

describe("W3 · `stammdaten_fichen_lesen` n'est demandé que par qui peut le lire", () => {
  it("le miroir nomme les quatre rôles de `mitarbeiter.write`, et ceux-là seulement", () => {
    expect([...MITARBEITER_WRITE_SERVER].sort()).toEqual(["chefin", "master", "teamleiter", "verwaltung"]);
    const mig = (n) => readFileSync(new URL("../../../supabase/migrations/" + n, import.meta.url), "utf8");
    expect(mig("20260718990000_seed_config.sql")).toMatch(/\('administrator',\s*'mitarbeiter\.write'\)[\s\S]*\('geschaeftsfuehrung',\s*'mitarbeiter\.write'\)[\s\S]*\('verwaltung',\s*'mitarbeiter\.write'\)/);
    expect(mig("20261010130000_w532_stammdaten_fiche.sql")).toMatch(/\('teamleiter', 'mitarbeiter\.write'\)/);
  });
  for (const drole of ["lohn", "einsatzleiter", "fuhrpark", "mitarbeiter", "projektmanager"]) {
    it(`${drole} : aucune demande, donc aucun 403 ; le bloc fait foi`, async () => {
      setVerlaufAkteur({ name: "Muster", drole });
      faux.lesenFehler = { code: "42501", message: "Keine Berechtigung" };
      const sd = await stammdatenLesen();
      expect(lesen()).toBe(0);
      expect(sd.mitarbeiter[0].name).toBe("Anna Muster");
    });
  }
  for (const drole of ["master", "chefin", "verwaltung", "teamleiter"]) {
    it(`${drole} : demande comme avant`, async () => {
      setVerlaufAkteur({ name: "Muster", drole });
      await stammdatenLesen();
      expect(lesen()).toBe(1);
    });
  }
  it("sans profil connu (banc, hors session) : on demande, le serveur juge — le chemin du refus reste couvert", async () => {
    expect(fichenServerLesbar(undefined)).toBe(true);
    await stammdatenLesen();
    expect(lesen()).toBe(1);
  });
});
