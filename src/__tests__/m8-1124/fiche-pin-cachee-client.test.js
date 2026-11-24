// ============================================================
//  HOTFIX 24.11.2026 — client : une PIN que le serveur cache (stammdaten_fichen_lesen rend pin = null hors
//  config.write) n'est plus une « collision ». Mesuré en prod : le Lohnmanager changeait la DATEV-PNr d'une
//  fiche qui a une PIN, le client comparait pin:null (ligne relue) à « pas de pin » (son bloc) et refusait
//  « Ein anderes Gerät war schneller » sans rien envoyer. Le serveur garde la PIN (migration 20261124150000).
//  Harnais repris de sim5-stamm-neue-fiche-zeile-da (faux serveur). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen, fichenRechtVergessen,
  STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../../lib/lohnsaetze.js";

const faux = vi.hoisted(() => ({ zeilen: [], aufrufe: [], antwort: null, fehler: null }));

vi.mock("../../data/backendFlag.js", async (echt) => {
  const m = await echt();
  return { ...m, backendFuer: (d) => (d === "verwaltung" ? "tables" : "kv") };
});
const leereAnfrage = () => {
  const b = { select() { return b; }, in() { return b; },
    then(ok, nein) { return Promise.resolve({ data: [], error: null }).then(ok, nein); } };
  return b;
};
vi.mock("../../supabase.js", () => ({
  supabase: {
    from: () => leereAnfrage(),
    rpc: async (nom, args) => {
      if (nom === "stammdaten_fichen_lesen") {
        faux.aufrufe.push({ art: "lesen", refs: args.p_refs });
        return { data: faux.zeilen.filter((r) => !args.p_refs || args.p_refs.includes(r.source_key)), error: null };
      }
      faux.aufrufe.push({ art: "rpc", nom, args });
      if (faux.fehler) return { data: null, error: faux.fehler };
      return { data: faux.antwort || { ok: true, fichen: [] }, error: null };
    },
  },
}));

/** La ligne telle que `sd_fiche_ablegen` la pose pour une fiche du bloc. */
const zeileVon = (f, version = 3) => ({
  id: "uuid-" + f.id, source_key: f.id, fiche_version: version,
  name: f.name, tel: f.tel ?? null, email: f.email ?? null, start_adresse: f.start ?? null,
  funktionen: [], aktiv: true, gesperrte_funktionen: [], weitere: null,
  getragene_felder: ["name", "tel", "email", "start"].filter((k) => f[k] !== undefined),
});
const ANNA = { id: "a1", name: "Anna Muster", tel: "0170 1" };
/** Ce que « + Mitarbeiter » pose, mot pour mot (`neuerMitarbeiterMitSpur`). */
const NEU = { id: "x9", name: "Neuer Mitarbeiter", start: "", tel: "", email: "" };
const BLOB = () => ({ mitarbeiter: [{ ...ANNA }] });
const schreiber = async (k, v) => { MEM[k] = JSON.parse(JSON.stringify(v)); return true; };
const rpcs = () => faux.aufrufe.filter((x) => x.art === "rpc");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); lohnsaetzeVergessen(); fichenRechtVergessen();
  faux.zeilen = [zeileVon(ANNA)]; faux.aufrufe = []; faux.antwort = null; faux.fehler = null;
  MEM[STAMMDATEN_KEY] = BLOB(); MEM[LOHNSAETZE_KEY] = { loehne: {}, funktionsZusaetze: {} };
});
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; lohnsaetzeVergessen(); });

const MIT_PIN = (f) => ({ ...zeileVon(f), pin: null, getragene_felder: [...zeileVon(f).getragene_felder, "pin"] });   // la ligne relue hors config.write

describe("HOTFIX 24.11 · PIN cachée par le serveur", () => {
  it("la DATEV-PNr d'une fiche qui a une PIN part au serveur, sans « collision »", async () => {
    faux.zeilen = [MIT_PIN(ANNA)];
    await stammdatenLesen();
    faux.aufrufe = [];
    const neu = { ...BLOB(), mitarbeiter: [{ ...ANNA, datevPersonalnr: "4711" }] };
    const e = await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" }).catch((x) => x);
    expect(e instanceof Error ? e.message : null).toBeNull();
    const r = rpcs();
    expect(r.map((x) => x.nom)).toEqual(["stammdaten_fiche_schreiben"]);
    expect(r[0].args.p_liste[0].fiche).toMatchObject({ id: "a1", datevPersonalnr: "4711" });
    expect("pin" in r[0].args.p_liste[0].fiche, "le client n'envoie pas de PIN qu'il ne voit pas").toBe(false);
  });
  it("une vraie collision (le téléphone a changé sur la ligne) refuse toujours", async () => {
    faux.zeilen = [MIT_PIN(ANNA)];
    await stammdatenLesen();
    faux.zeilen = [MIT_PIN({ ...ANNA, tel: "0170 9" })];
    faux.aufrufe = [];
    const neu = { ...BLOB(), mitarbeiter: [{ ...ANNA, datevPersonalnr: "4711" }] };
    const e = await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" }).catch((x) => x);
    expect(e instanceof Error).toBe(true);
    expect(rpcs()).toHaveLength(0);
  });
});
