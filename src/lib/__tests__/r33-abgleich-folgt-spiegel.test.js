// ============================================================
//  R3.3 · PERF P2 (27.10.2026) — LE RAPPROCHEMENT À LA LECTURE SUIT LA
//  COPIE SERVEUR. Rundgang de lecture 3.1 (production, master) : regarder
//  écrit `lohnsatz_schreiben` ×4 et `stammdaten_fiche_schreiben` ×2 — le
//  rapprochement de `stammdatenLesen`, alors que la production recopie déjà
//  le KV dans ces tables au serveur (kv_spiegel lohnsaetze/stammdaten = an).
//
//   ① miroirs allumés (app_config.kv_spiegel) : regarder = 0 écriture ;
//     l'écart est compté, l'écran lit le bloc comme avant ;
//   ② miroirs coupés (Staging aujourd'hui), ou état inconnu : le
//     rapprochement d'aujourd'hui, mêmes écritures, mêmes comptes ;
//   ③ un seul miroir allumé : seul son domaine se tait ; planung (sans
//     miroir déclaré) ne bouge jamais ;
//   ④ registerPruefen : « coupé alors qu'un écrivain KV existe » n'est une
//     incohérence que si la copie serveur est coupée, elle aussi.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { stammdatenLesen, lohnsaetzeVergessen, STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../lohnsaetze.js";
import { rechtGedaechtnisVergessen } from "../recht-gedaechtnis.js";
import { abgleichBilanz, abgleichBilanzZuruecksetzen } from "../../data/abgleichBilanz.js";
import { QUELLEN_REGISTER, abgleichBeimLesen, spiegelStandSetzen, registerPruefen } from "../../data/quellenRegister.js";
import { VERDRAHTETE_DOMAENEN } from "../../data/backendFlag.js";

const faux = vi.hoisted(() => ({ zeilen: [], saetze: [], aufrufe: [] }));
vi.mock("../../data/backendFlag.js", async (echt) => ({ ...(await echt()), backendFuer: () => "tables" }));
vi.mock("../../supabase.js", () => ({
  supabase: {
    from: (t) => ({
      select: () => ({
        then: (ok, nein) => Promise.resolve({ data: t === "lohn_stundensaetze" ? faux.saetze : [], error: null }).then(ok, nein),
      }),
    }),
    rpc: async (nom, args) => {
      if (nom === "stammdaten_fichen_lesen") { faux.aufrufe.push({ art: "lesen" }); return { data: faux.zeilen, error: null }; }
      faux.aufrufe.push({ art: "rpc", nom, args });
      return { data: { ok: true, fichen: [] }, error: null };
    },
  },
}));

const ANNA = { id: "a1", name: "Anna Muster", tel: "0170 1", funktionen: ["150 SA"] };
const BERND = { id: "b1", name: "Bernd Muster", tel: "0171 1", funktionen: ["100 SI"] };
const zeileVon = (f) => ({ id: "uuid-" + f.id, source_key: f.id, fiche_version: 3, name: f.name, tel: f.tel ?? null,
  funktionen: f.funktionen || [], aktiv: true, gesperrte_funktionen: [],
  getragene_felder: Object.keys(f).filter((k) => ["name", "tel", "funktionen"].includes(k)), weitere: null });
const lohnZeile = (satz) => ({ source_key: "state:lohnsaetze|loehne|a1|grundlohn",
  mitarbeiter_ref: "a1", art: "grundlohn", funktion: null, satz, gueltig_ab: "1970-01-01" });
const schreibend = () => faux.aufrufe.filter((x) => x.art === "rpc");
const rpcs = (nom) => schreibend().filter((x) => x.nom === nom);
const b = (d) => abgleichBilanz().domaenen[d] || {};

let warn;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); lohnsaetzeVergessen(); rechtGedaechtnisVergessen(); abgleichBilanzZuruecksetzen();
  // Anna : la ligne dit un AUTRE téléphone ; Bernd : pas de ligne ; un taux diffère.
  faux.zeilen = [zeileVon({ ...ANNA, tel: "0170 ALT" })];
  faux.saetze = [lohnZeile(14)];
  faux.aufrufe = [];
  MEM[STAMMDATEN_KEY] = { mitarbeiter: [{ ...ANNA }, { ...BERND }] };
  MEM[LOHNSAETZE_KEY] = { loehne: { a1: { std: 15.5 } }, funktionsZusaetze: {}, zuschlaege: { regeln: [] } };
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  warn.mockRestore();
  spiegelStandSetzen(null);
  for (const k of Object.keys(MEM)) delete MEM[k];
});

describe("R3.3 P2 · le rapprochement à la lecture suit app_config.kv_spiegel", () => {
  it("① miroirs allumés (production) : regarder n'écrit rien, l'écart est compté, l'écran lit le bloc", async () => {
    spiegelStandSetzen({ lohnsaetze: "an", stammdaten: "an" });
    const sd = await stammdatenLesen();
    expect(sd.mitarbeiter.find((m) => m.id === "a1").tel, "l'écran lit le bloc").toBe("0170 1");
    expect(schreibend(), JSON.stringify(schreibend())).toEqual([]);
    expect(b("verwaltung")).toEqual({ fiche_abweichend: 1, fiche_ohne_zeile: 1, abweichend_ungeschrieben: 1 });
    expect(b("lohn")).toEqual({ satz_anders: 1, abweichend_ungeschrieben: 1 });
  });

  it("② miroirs coupés (Staging) ou état inconnu : la lecture n'écrit pas non plus (EXT-33 S02)", async () => {
    // 28.10.2026 · EXT-33 S02 (Koordinator #20/6) : lire n'écrit jamais — aktiv:false pour verwaltung et lohn, pas explicite stammdatenAbgleichen. Avant : ici, 1 + 1 écritures (R3.3).
    for (const stand of [{ lohnsaetze: "aus", stammdaten: "aus" }, {}, null]) {
      faux.aufrufe = []; abgleichBilanzZuruecksetzen(); lohnsaetzeVergessen();
      spiegelStandSetzen(stand);
      await stammdatenLesen();
      expect(schreibend(), JSON.stringify(stand)).toEqual([]);
      expect(b("verwaltung")).toEqual({ fiche_abweichend: 1, fiche_ohne_zeile: 1, abweichend_ungeschrieben: 1 });
      expect(b("lohn")).toEqual({ satz_anders: 1, abweichend_ungeschrieben: 1 });
    }
  });

  it("③ un miroir à la fois ; planung n'a pas de miroir déclaré et ne bouge pas", async () => {
    spiegelStandSetzen({ lohnsaetze: "an" });
    // 28.10.2026 · EXT-33 S02 (Koordinator #20/6) : lire n'écrit jamais — aktiv:false pour verwaltung et lohn, pas explicite stammdatenAbgleichen : plus aucun domaine ne rapproche à la lecture, quel que soit le miroir (avant : [false, true, false] puis [true, false, false]).
    expect([abgleichBeimLesen("lohn"), abgleichBeimLesen("verwaltung"), abgleichBeimLesen("planung")]).toEqual([false, false, false]);
    await stammdatenLesen();
    expect(rpcs("lohnsatz_schreiben")).toHaveLength(0);
    expect(rpcs("stammdaten_fiche_schreiben")).toHaveLength(0);
    spiegelStandSetzen({ stammdaten: "an", lohnsaetze: true, planung: "an" });
    expect([abgleichBeimLesen("lohn"), abgleichBeimLesen("verwaltung"), abgleichBeimLesen("planung")]).toEqual([false, false, false]);
  });

  it("④ registerPruefen : coupé avec écrivain KV = incohérent seulement si la copie serveur est coupée", () => {
    const aus = { ...QUELLEN_REGISTER, lohn: { ...QUELLEN_REGISTER.lohn,
      abgleichBeimLesen: { ...QUELLEN_REGISTER.lohn.abgleichBeimLesen, aktiv: false, explizit: undefined } } };   // 28.10 EXT-33 : la règle brute, sans pas explicite enregistré
    const arten = () => registerPruefen(aus, { verdrahtet: VERDRAHTETE_DOMAENEN }).inkonsistenzen
      .filter((i) => i.domaene === "lohn").map((i) => i.art);
    spiegelStandSetzen({ lohnsaetze: "aus" });
    expect(arten()).toContain("abgleich_aus_trotz_kv_schreiber");
    spiegelStandSetzen({ lohnsaetze: "an" });
    expect(arten()).not.toContain("abgleich_aus_trotz_kv_schreiber");
  });
});
