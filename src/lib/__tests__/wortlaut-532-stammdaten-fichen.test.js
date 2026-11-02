// ============================================================
//  WORTLAUT 532, DOMAINE 3 — LES FICHES D'ABORD, LE BLOC ENSUITE (CLIENT).
//
//  La règle serveur (version par ligne, transaction, droit) est tenue par le
//  banc PGlite `wortlaut-532-stammdaten-fiche-pglite`. Ici : ce que
//  `lohnsaetze.js` envoie, dans quel ordre, et ce qu'il refuse avant d'envoyer.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen, fichenRechtVergessen,
  STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../lohnsaetze.js";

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
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; lohnsaetzeVergessen(); });

describe("532 domaine 3 · l'écriture : la fiche d'abord, le bloc ensuite", () => {
  it("une fiche changée part à la fonction serveur AVANT le bloc, avec la version relue", async () => {
    await stammdatenLesen();
    const neu = { ...BLOB(), mitarbeiter: [{ ...ANNA, tel: "0170 2" }, { ...BERND }] };
    await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" });
    const r = rpcs();
    expect(r).toHaveLength(1);
    expect(r[0].nom).toBe("stammdaten_fiche_schreiben");
    expect(r[0].args.p_liste, "seulement la fiche changée").toEqual([{ fiche: { ...ANNA, tel: "0170 2" }, version: 3 }]);
    expect(r[0].blobVorher.mitarbeiter[0].tel, "le bloc n'était pas encore écrit").toBe("0170 1");
    expect(MEM[STAMMDATEN_KEY].mitarbeiter[0].tel, "le bloc suit").toBe("0170 2");
  });

  it("la ligne a bougé depuis la lecture de la page : collision, rien n'est envoyé, le bloc n'est pas écrit", async () => {
    await stammdatenLesen();
    faux.zeilen = [zeileVon({ ...ANNA, tel: "von jemand anderem" }, 4), zeileVon(BERND)];
    faux.aufrufe = [];
    const neu = { ...BLOB(), mitarbeiter: [{ ...ANNA, tel: "0170 2" }, { ...BERND }] };
    const e = await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" }).catch((x) => x);
    expect(e && e.kollision, "une collision, que la file rejoue sur le frais").toBe(true);
    expect(e.fiche).toEqual({ id: "a1", name: "Anna Muster" });
    expect(rpcs()).toHaveLength(0);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter[0].tel).toBe("0170 1");
  });

  it("le serveur refuse (version) : la même collision, et le bloc reste tel quel", async () => {
    await stammdatenLesen();
    faux.fehler = { code: "40001", message: "fiche_geaendert", details: "a1" };
    const neu = { ...BLOB(), mitarbeiter: [{ ...ANNA, tel: "0170 2" }, { ...BERND }] };
    const e = await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" }).catch((x) => x);
    expect(e && e.kollision).toBe(true);
    expect(e.fiche.id).toBe("a1");
    expect(MEM[STAMMDATEN_KEY].mitarbeiter[0].tel).toBe("0170 1");
  });

  it("un départ inscrit au registre éteint sa ligne (austritt), il n'efface rien", async () => {
    await stammdatenLesen();
    const neu = { ...BLOB(), mitarbeiter: [{ ...ANNA }], austritte: { b1: { name: "Bernd Muster", datum: "2026-10-09" } } };
    await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" });
    expect(rpcs()[0].args.p_liste).toEqual([{ ref: "b1", austritt: { name: "Bernd Muster", datum: "2026-10-09" }, version: 3 }]);
  });

  it("un geste qui ne touche aucune fiche (une règle, un client) n'appelle pas la fonction", async () => {
    await stammdatenLesen();
    await stammdatenSchreiben({ ...BLOB(), dokumentRegel: "auch_fehlend" }, { schreiben: schreiber, drole: "verwaltung" });
    expect(rpcs()).toHaveLength(0);
    expect(MEM[STAMMDATEN_KEY].dokumentRegel).toBe("auch_fehlend");
  });
});

describe("532 domaine 3 · la lecture : le bloc fait foi, la ligne en retard est rattrapée", () => {
  it("lignes égales au bloc : rien n'est envoyé", async () => {
    await stammdatenLesen();
    expect(rpcs()).toHaveLength(0);
  });

  it("une fiche sans ligne et une ligne en retard repartent, chacune sur sa version lue", async () => {
    faux.zeilen = [zeileVon({ ...ANNA, tel: "alt" }, 7)];
    const sd = await stammdatenLesen();
    expect(sd.mitarbeiter[0].tel, "l'écran lit le bloc").toBe("0170 1");
    expect(rpcs()[0].args.p_liste).toEqual([{ fiche: ANNA, version: 7 }, { fiche: BERND, version: null }]);
  });

  it("un profil sans droit d'écriture : la lecture des fiches est refusée une fois, on ne redemande pas", async () => {
    faux.lesenFehler = { code: "42501", message: "Keine Berechtigung" };
    const sd = await stammdatenLesen();
    await stammdatenLesen();
    expect(sd.mitarbeiter[0].tel, "le bloc fait foi").toBe("0170 1");
    expect(faux.aufrufe.filter((x) => x.art === "lesen")).toHaveLength(1);
    expect(rpcs()).toHaveLength(0);
  });

  it("aucune lecture directe de `mitarbeiter` : ses droits de colonne la refusent (relevé du 10.10)", async () => {
    faux.zeilen = [zeileVon({ ...ANNA, tel: "alt" }, 7)];
    await stammdatenLesen();
    await stammdatenSchreiben({ ...BLOB(), mitarbeiter: [{ ...ANNA, tel: "neu" }, { ...BERND }] },
      { schreiben: schreiber, drole: "verwaltung" }).catch(() => {});
    expect(faux.aufrufe.filter((x) => x.art === "from" && x.tabelle === "mitarbeiter")).toEqual([]);
  });
});

// ============================================================
//  13.10.2026 — LE REFUS DE DROIT, DU CÔTÉ DE L'ÉCRITURE.
//
//  Mesuré en PRODUCTION le 13.10 à 19:45, sur le compte d'un salarié : huit
//  fois « stammdaten_fichen_lesen: Keine Berechtigung — Mitarbeiter-Stammdaten ».
//  `mitarbeiter.write` est à quatre rôles ; ni l'Einsatzleiter ni le salarié
//  ne l'ont, et tous deux écrivent `app:stammdaten` (premier login,
//  Startpunkt, Telefon, PSA, Verfügbarkeit ; la fiche minimale du planning).
//  La lecture portait la règle « refusé une fois, on ne redemande pas »,
//  l'écriture ne l'avait pas : elle JETAIT, et le geste était perdu.
//
//  Ces quatre essais sont ROUGES sur la tête d'avant le correctif.
// ============================================================
describe("532 domaine 3 · un profil sans mitarbeiter.write écrit quand même son bloc", () => {
  const SANS_DROIT = { code: "42501", message: "Keine Berechtigung — Mitarbeiter-Stammdaten" };
  /** Le geste d'un salarié sur sa propre fiche : son téléphone. */
  const SEIN_GESTE = () => ({ ...BLOB(), mitarbeiter: [{ ...ANNA }, { ...BERND, tel: "0171 2" }] });

  it("le refus déjà connu : le geste passe, le bloc est écrit, la fonction n'est pas redemandée", async () => {
    faux.lesenFehler = SANS_DROIT;
    await stammdatenLesen();                       // la lecture essuie le refus
    faux.aufrufe = [];
    await expect(stammdatenSchreiben(SEIN_GESTE(), { schreiben: schreiber, drole: "mitarbeiter" }))
      .resolves.not.toBe(false);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter[1].tel, "sa saisie tient").toBe("0171 2");
    expect(faux.aufrufe.filter((x) => x.art === "lesen"), "on ne redemande pas").toHaveLength(0);
    expect(rpcs(), "rien n'est tenté sur les lignes").toHaveLength(0);
  });

  it("le refus tombe sur l'écriture elle-même : absorbé une fois, le bloc part quand même", async () => {
    await stammdatenLesen();
    fichenRechtVergessen();                        // le droit n'a pas encore été essuyé
    faux.lesenFehler = SANS_DROIT;
    faux.aufrufe = [];
    await expect(stammdatenSchreiben(SEIN_GESTE(), { schreiben: schreiber, drole: "mitarbeiter" }))
      .resolves.not.toBe(false);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter[1].tel).toBe("0171 2");
    expect(faux.aufrufe.filter((x) => x.art === "lesen"), "une seule fois").toHaveLength(1);
  });

  it("le refus tombe sur la pose des lignes : même règle, la saisie n'est pas perdue", async () => {
    await stammdatenLesen();
    faux.fehler = SANS_DROIT;                      // `stammdaten_fiche_schreiben` refuse
    await expect(stammdatenSchreiben(SEIN_GESTE(), { schreiben: schreiber, drole: "mitarbeiter" }))
      .resolves.not.toBe(false);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter[1].tel).toBe("0171 2");
  });

  it("GARDE-FOU ⑧ : une panne qui n'est PAS un refus de droit jette encore, et sans déposer le bloc", async () => {
    await stammdatenLesen();
    faux.fehler = { code: "08006", message: "Netz weg" };
    await expect(stammdatenSchreiben(SEIN_GESTE(), { schreiben: schreiber, drole: "mitarbeiter" }))
      .rejects.toThrow(/Netz weg/);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter[1].tel, "la file garde la saisie").toBe("0171 1");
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
