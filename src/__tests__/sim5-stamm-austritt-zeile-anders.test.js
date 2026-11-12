// ============================================================
//  STAMM-AUSTRITT-ZEILE-ANDERS — 25.10.2026, hotfix de production
//  (le propriétaire : « ON NE PEUT PAS LÖSCHEN UN MITARBEITER »).
//
//  LE MEME DEFAUT QUE STAMM-NEUE-FICHE-ZEILE-DA, SUR LA BOUCLE DES DEPARTS.
//  Elle refusait le geste entier des que la LIGNE ne disait plus ce que le
//  BLOC de la page portait ; `mitWiederholung` rejouant dix fois sur une
//  relecture qui ne change rien, les dix essais retombaient a l'identique et
//  le retrait etait IMPOSSIBLE, pour toujours.
//
//  CETTE DERIVE EST L'ETAT NORMAL : la migration 20261010130000 la chiffre au
//  staging — « 120 fiches au bloc, 89 lignes, 15 noms DIFFERENTS sur les 16
//  qui se retrouvent ». Le garde mordait sur le cas courant.
//
//  POURQUOI il n'avait pas de sens ICI : un depart n'ecrit AUCUNE valeur de
//  fiche, il ETEINT la ligne (`sd_austritt_ablegen` : aktiv/planbar a false,
//  la date du registre). Le fait compare n'etait pas le fait ecrit.
//
//  DONNEES INVENTEES : « Anna Muster », « Bernd Klein ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../lib/storage.js";
import { stammdatenLesen, stammdatenSchreiben, lohnsaetzeVergessen, fichenRechtVergessen,
  STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../lib/lohnsaetze.js";

const faux = vi.hoisted(() => ({ zeilen: [], aufrufe: [], antwort: null, fehler: null }));
vi.mock("../data/backendFlag.js", async (echt) => {
  const m = await echt();
  return { ...m, backendFuer: (d) => (d === "verwaltung" ? "tables" : "kv") };
});
const vide = () => { const b = { select() { return b; }, in() { return b; },
  then(ok, n) { return Promise.resolve({ data: [], error: null }).then(ok, n); } }; return b; };
vi.mock("../supabase.js", () => ({
  supabase: { from: () => vide(),
    rpc: async (nom, args) => {
      if (nom === "stammdaten_fichen_lesen") {
        faux.aufrufe.push({ art: "lesen", refs: args.p_refs });
        return { data: faux.zeilen.filter((r) => !args.p_refs || args.p_refs.includes(r.source_key)), error: null };
      }
      faux.aufrufe.push({ art: "rpc", nom, args });
      if (faux.fehler) return { data: null, error: faux.fehler };
      return { data: faux.antwort || { ok: true, fichen: [] }, error: null };
    } },
}));

const zeileVon = (f, version = 3) => ({ id: "uuid-" + f.id, source_key: f.id, fiche_version: version,
  name: f.name, tel: f.tel ?? null, email: f.email ?? null, start_adresse: f.start ?? null,
  funktionen: [], aktiv: true, gesperrte_funktionen: [], weitere: null,
  getragene_felder: ["name", "tel", "email", "start"].filter((k) => f[k] !== undefined) });
const ANNA = { id: "a1", name: "Anna Muster", tel: "0170 1" };
const BERND = { id: "b1", name: "Bernd Klein", tel: "0171 1" };
const AUSTRITT = { name: "Anna Muster", datum: "2026-10-25" };
const schreiber = async (k, v) => { MEM[k] = JSON.parse(JSON.stringify(v)); return true; };
const rpcs = () => faux.aufrufe.filter((x) => x.art === "rpc");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); lohnsaetzeVergessen(); fichenRechtVergessen();
  faux.zeilen = [zeileVon(ANNA), zeileVon(BERND)]; faux.aufrufe = []; faux.antwort = null; faux.fehler = null;
  MEM[STAMMDATEN_KEY] = { mitarbeiter: [{ ...ANNA }, { ...BERND }] };
  MEM[LOHNSAETZE_KEY] = { loehne: {}, funktionsZusaetze: {} };
});
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; lohnsaetzeVergessen(); });

describe("① le retrait passe, que la ligne dise la même chose que le bloc ou non", () => {
  it("témoin — ligne identique au bloc : le départ part, sur la version relue", async () => {
    await stammdatenLesen();
    faux.aufrufe = [];
    const neu = { mitarbeiter: [{ ...BERND }], austritte: { a1: AUSTRITT } };
    await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" });
    const r = rpcs();
    expect(r).toHaveLength(1);
    expect(r[0].args.p_liste).toEqual([{ ref: "a1", austritt: AUSTRITT, version: 3 }]);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter.map((m) => m.id)).toEqual(["b1"]);
  });

  it("LE DEFAUT — ligne qui DIVERGE du bloc (l'état mesuré en production) : le départ part quand même", async () => {
    await stammdatenLesen();
    faux.zeilen = [zeileVon({ ...ANNA, tel: "0170 ANDERS" }, 7), zeileVon(BERND)];
    faux.aufrufe = [];
    const neu = { mitarbeiter: [{ ...BERND }], austritte: { a1: AUSTRITT } };
    const e = await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" }).catch((x) => x);
    expect(e instanceof Error, "plus de refus définitif").toBe(false);
    expect(rpcs()[0].args.p_liste, "sur la version RELUE, jamais à l'aveugle")
      .toEqual([{ ref: "a1", austritt: AUSTRITT, version: 7 }]);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter.map((m) => m.id), "le bloc suit").toEqual(["b1"]);
  });

  it("② le rejeu de la file n'est plus un cul-de-sac : le même geste, deux fois, passe deux fois", async () => {
    await stammdatenLesen();
    faux.zeilen = [zeileVon({ ...ANNA, tel: "0170 ANDERS" }, 7), zeileVon(BERND)];
    const neu = { mitarbeiter: [{ ...BERND }], austritte: { a1: AUSTRITT } };
    for (const essai of [1, 2]) {
      const e = await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" }).catch((x) => x);
      expect(e instanceof Error, "essai " + essai).toBe(false);
    }
  });

  it("③ une fiche SANS départ au registre n'est jamais éteinte par ce chemin", async () => {
    await stammdatenLesen();
    faux.aufrufe = [];
    // Anna disparaît du bloc mais le registre `austritte` ne la porte pas :
    // ce n'est pas un départ, et rien ne part à la ligne.
    const neu = { mitarbeiter: [{ ...BERND }] };
    await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" });
    expect(rpcs(), "aucune écriture de ligne").toHaveLength(0);
  });
});

describe("④ la boucle des fiches CHANGÉES garde son garde — là, le fait comparé EST le fait écrit", () => {
  it("une ligne qui a bougé sous une MODIFICATION refuse encore, et rien n'est écrit", async () => {
    await stammdatenLesen();
    faux.zeilen = [zeileVon({ ...ANNA, tel: "von jemand anderem" }, 4), zeileVon(BERND)];
    faux.aufrufe = [];
    const neu = { mitarbeiter: [{ ...ANNA, tel: "0170 2" }, { ...BERND }] };
    const e = await stammdatenSchreiben(neu, { schreiben: schreiber, drole: "verwaltung" }).catch((x) => x);
    expect(e && e.kollision).toBe(true);
    expect(e.fiche).toEqual({ id: "a1", name: "Anna Muster" });
    expect(rpcs()).toHaveLength(0);
    expect(MEM[STAMMDATEN_KEY].mitarbeiter[0].tel).toBe("0170 1");
  });

  it("⑤ la source le dit : UN seul garde, sur la boucle des fiches changées, et la version part toujours", () => {
    const SRC = readFileSync(new URL("../lib/lohnsaetze.js", import.meta.url), "utf8");
    const corps = SRC.slice(SRC.indexOf("async function fichenZuerst"), SRC.indexOf("/** L'ÉCRITURE des Stammdaten"));
    expect(corps, "garde-fou du banc : on lit bien le corps").toContain("kollisionWegen");
    // Deux `kollisionWegen` subsistent, et ce sont deux choses differentes :
    // le garde AVANT l'envoi (fiches changees) et la traduction du refus que
    // le SERVEUR rend (`fiche_geaendert`), qui ne bouge pas.
    expect(corps.match(/!ficheGleich\(z\.fiche, alt\)\) throw kollisionWegen\(/g) || [],
      "un seul garde avant l'envoi, celui des fiches changées").toHaveLength(1);
    expect(corps, "le refus rendu par le serveur reste traduit tel quel")
      .toContain('if (e && e.code === "fiche_geaendert") throw kollisionWegen(');
    expect(corps, "et c'est bien celui-là").toContain("if (z && alt && !ficheGleich(z.fiche, alt)) throw kollisionWegen(neu);");
    expect(corps.match(/version: z \? z\.version : null/g) || [], "les deux boucles envoient la version relue").toHaveLength(2);
  });
});
