// ============================================================
//  WORTLAUT 532 — LES STUNDENLÖHNE D'ABORD, LE BLOC ENSUITE (CLIENT).
//
//  La règle serveur (valeur lue, transaction, droit) est tenue par le banc
//  PGlite `wortlaut-532-stammdaten-fiche-pglite` (describe « Stundenlöhne »).
//  Ici : ce que `lohnsaetze.js` envoie, dans quel ordre, et ce qu'il refuse.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen, lohnRechtVergessen,
  STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../lohnsaetze.js";

const faux = vi.hoisted(() => ({ saetze: [], zusaetze: [], aufrufe: [], fehler: null }));

vi.mock("../../data/backendFlag.js", async (echt) => {
  const m = await echt();
  return { ...m, backendFuer: (d) => (d === "lohn" ? "tables" : "kv") };
});
vi.mock("../../supabase.js", () => ({
  supabase: {
    from: (t) => ({
      select: () => ({
        then: (ok, nein) => Promise.resolve({ data: t === "lohn_stundensaetze" ? faux.saetze
          : t === "lohn_funktionszusaetze" ? faux.zusaetze : [], error: null }).then(ok, nein),
      }),
    }),
    rpc: async (nom, args) => {
      faux.aufrufe.push({ nom, args, kvVorher: JSON.parse(JSON.stringify(MEM["state:lohnsaetze"] || null)) });
      if (faux.fehler) return { data: null, error: faux.fehler };
      return { data: { ok: true }, error: null };
    },
  },
}));

const LS = () => ({ loehne: { a1: { std: 15.5, zusaetze: { 150: 1.25 } } }, funktionsZusaetze: { 150: 2 }, zuschlaege: { regeln: [] } });
const zeile = (ref, art, funktion, satz) => ({ source_key: "state:lohnsaetze|loehne|" + ref + "|" + art + (funktion ? "|" + funktion : ""),
  mitarbeiter_ref: ref, art, funktion, satz, gueltig_ab: "1970-01-01" });
const GLEICH = () => [zeile("a1", "grundlohn", null, 15.5), zeile("a1", "eigener_zusatz", "150", 1.25)];
const ZGLEICH = () => [{ source_key: "state:lohnsaetze|funktionsZusaetze|150", funktion: "150", zusatz: 2, gueltig_ab: "1970-01-01" }];
const schreiber = async (k, v) => { MEM[k] = JSON.parse(JSON.stringify(v)); return true; };
const sd = (ls) => ({ mitarbeiter: [{ id: "a1", name: "Anna Muster" }], ...ls });

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); lohnsaetzeVergessen(); lohnRechtVergessen();
  faux.saetze = GLEICH(); faux.zusaetze = ZGLEICH(); faux.aufrufe = []; faux.fehler = null;
  MEM[STAMMDATEN_KEY] = { mitarbeiter: [{ id: "a1", name: "Anna Muster" }] };
  MEM[LOHNSAETZE_KEY] = LS();
});
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; lohnsaetzeVergessen(); });

describe("532 · Stundenlöhne : l'écriture, le taux d'abord", () => {
  it("un taux changé part avec la valeur lue AVANT le bloc, et seulement lui", async () => {
    await stammdatenLesen();
    const neu = LS(); neu.loehne.a1.std = 16;
    await stammdatenSchreiben(sd(neu), { schreiben: schreiber, drole: "lohn" });
    expect(faux.aufrufe).toHaveLength(1);
    expect(faux.aufrufe[0].nom).toBe("lohnsatz_schreiben");
    expect(faux.aufrufe[0].args.p_liste).toEqual([{ ref: "a1", art: "grundlohn", funktion: null, satz: 16, alt: 15.5 }]);
    expect(faux.aufrufe[0].kvVorher.loehne.a1.std, "le bloc n'était pas encore écrit").toBe(15.5);
    expect(MEM[LOHNSAETZE_KEY].loehne.a1.std, "le bloc suit").toBe(16);
  });

  it("un supplément effacé part en satz null ; un Funktionszusatz changé part aussi", async () => {
    await stammdatenLesen();
    const neu = LS(); delete neu.loehne.a1.zusaetze; neu.funktionsZusaetze[150] = 2.5;
    await stammdatenSchreiben(sd(neu), { schreiben: schreiber, drole: "lohn" });
    expect(faux.aufrufe[0].args.p_liste).toEqual([
      { ref: "a1", art: "eigener_zusatz", funktion: "150", satz: null, alt: 1.25 },
      { zusatz_funktion: "150", zusatz: 2.5, alt: 2 }]);
  });

  it("le serveur refuse (le taux a bougé) : collision, le bloc n'est pas écrit", async () => {
    await stammdatenLesen();
    faux.fehler = { code: "40001", message: "satz_geaendert", details: "state:lohnsaetze|loehne|a1|grundlohn" };
    const neu = LS(); neu.loehne.a1.std = 16;
    const e = await stammdatenSchreiben(sd(neu), { schreiben: schreiber, drole: "lohn" }).catch((x) => x);
    expect(e && e.kollision).toBe(true);
    expect(e.satz).toBe("state:lohnsaetze|loehne|a1|grundlohn");
    expect(MEM[LOHNSAETZE_KEY].loehne.a1.std).toBe(15.5);
  });

  it("un geste qui ne change aucun taux n'appelle pas la fonction", async () => {
    await stammdatenLesen();
    await stammdatenSchreiben(sd(LS()), { schreiben: schreiber, drole: "lohn" });
    expect(faux.aufrufe).toHaveLength(0);
  });
});

describe("532 · Stundenlöhne : la lecture, le bloc fait foi", () => {
  it("lignes égales au bloc (aux quatre décimales près) : rien n'est envoyé", async () => {
    faux.saetze = [zeile("a1", "grundlohn", null, 15.50001), zeile("a1", "eigener_zusatz", "150", 1.25)];
    await stammdatenLesen();
    expect(faux.aufrufe).toHaveLength(0);
  });

  it("tables vides : tout part, chaque élément avec alt null ; l'écran lit le bloc", async () => {
    faux.saetze = []; faux.zusaetze = [];
    const r = await stammdatenLesen();
    expect(r.loehne.a1.std).toBe(15.5);
    expect(faux.aufrufe[0].args.p_liste).toEqual([
      { ref: "a1", art: "grundlohn", funktion: null, satz: 15.5, alt: null },
      { ref: "a1", art: "eigener_zusatz", funktion: "150", satz: 1.25, alt: null },
      { zusatz_funktion: "150", zusatz: 2, alt: null }]);
  });

  it("une ligne que le bloc ne porte plus est retirée (satz null)", async () => {
    faux.saetze = [...GLEICH(), zeile("a1", "funktionssatz", "100", 18)];
    await stammdatenLesen();
    expect(faux.aufrufe[0].args.p_liste).toEqual([{ ref: "a1", art: "funktionssatz", funktion: "100", satz: null, alt: 18 }]);
  });

  it("un profil sans droit sur les barèmes : refusé une fois, on ne redemande pas", async () => {
    faux.saetze = []; faux.zusaetze = [];
    faux.fehler = { code: "42501", message: "Keine Berechtigung" };
    await stammdatenLesen(); await stammdatenLesen();
    expect(faux.aufrufe).toHaveLength(1);
  });
});

// 28.10.2026 · EXT-33 · S02 (Koordinator #20, point 6) — la LECTURE n'écrit plus
// (quellenRegister.js : abgleichBeimLesen aktiv:false pour verwaltung et lohn) ;
// le rapprochement est devenu le pas explicite `stammdatenAbgleichen`, qui
// emploie les MÊMES fonctions (fichenAbgleichen / lohnAbgleichen). Ce banc en
// éprouve la mécanique par `stammdatenLesen` : il rallume donc l'interrupteur
// pour lui seul. Aucune assertion n'est changée ni affaiblie.
import { _abgleichFuerBank as _ext33Abgleich } from "../../data/quellenRegister.js";
beforeEach(() => { _ext33Abgleich("verwaltung", true); _ext33Abgleich("lohn", true); });
afterEach(() => { _ext33Abgleich("verwaltung", undefined); _ext33Abgleich("lohn", undefined); });
