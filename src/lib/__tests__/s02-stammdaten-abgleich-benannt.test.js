// ============================================================
//  26.10.2026 · Audit W2, S02 — « LIRE ÉCRIT » : `stammdatenLesen` (mode
//  tables) rapproche fiches et taux, nommément, et le compte.
//
//   ① aujourd'hui (registre allumé) : une fiche dont la ligne diffère, et une
//     fiche sans ligne, repartent aux lignes ; un taux divergent aussi —
//     comptés par CAS (fiche_abweichend, fiche_ohne_zeile, satz_anders) ;
//   ② l'écran lit le bloc dans tous les cas : rien de ce qu'il voit ne change ;
//   ③ interrupteur coupé (banc) : aucune écriture, l'écart compté ;
//   ④ le bilan ne porte ni nom ni valeur.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { stammdatenLesen, lohnsaetzeVergessen, STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../lohnsaetze.js";
import { rechtGedaechtnisVergessen } from "../recht-gedaechtnis.js";
import { abgleichBilanz, abgleichBilanzZuruecksetzen } from "../../data/abgleichBilanz.js";
import { _abgleichFuerBank } from "../../data/quellenRegister.js";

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
const rpcs = (nom) => faux.aufrufe.filter((x) => x.art === "rpc" && x.nom === nom);
const b = (d) => abgleichBilanz().domaenen[d] || {};

let warn;
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); lohnsaetzeVergessen(); rechtGedaechtnisVergessen(); abgleichBilanzZuruecksetzen();
  // Anna : la ligne dit un AUTRE téléphone ; Bernd : pas de ligne du tout.
  faux.zeilen = [zeileVon({ ...ANNA, tel: "0170 ALT" })];
  faux.saetze = [lohnZeile(14)];
  faux.aufrufe = [];
  MEM[STAMMDATEN_KEY] = { mitarbeiter: [{ ...ANNA }, { ...BERND }] };
  MEM[LOHNSAETZE_KEY] = { loehne: { a1: { std: 15.5 } }, funktionsZusaetze: {}, zuschlaege: { regeln: [] } };
  warn = vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => {
  warn.mockRestore();
  _abgleichFuerBank("verwaltung", undefined); _abgleichFuerBank("lohn", undefined);
  for (const k of Object.keys(MEM)) delete MEM[k];
});

describe("S02 · stammdatenLesen — fiches et taux rapprochés nommément", () => {
  it("① + ② interrupteurs allumés : les écarts repartent aux lignes, l'écran lit le bloc, chaque cas est compté", async () => {
    // 28.10.2026 · EXT-33 S02 : « aujourd'hui » = coupé (Koordinator #20/6) ; la
    // mécanique reste éprouvée ici, interrupteur rallumé pour ce cas seulement.
    // Le défaut coupé : __tests__/ext33-s02-lesen-schreibt-nie.test.js
    _abgleichFuerBank("verwaltung", true); _abgleichFuerBank("lohn", true);
    const sd = await stammdatenLesen();
    expect(sd.mitarbeiter.find((m) => m.id === "a1").tel, "l'écran lit le bloc").toBe("0170 1");
    expect(rpcs("stammdaten_fiche_schreiben")).toHaveLength(1);
    expect(rpcs("stammdaten_fiche_schreiben")[0].args.p_liste).toHaveLength(2);
    expect(rpcs("lohnsatz_schreiben")).toHaveLength(1);
    expect(b("verwaltung")).toEqual({ fiche_abweichend: 1, fiche_ohne_zeile: 1, nachgezogen: 1 });
    expect(b("lohn")).toEqual({ satz_anders: 1, nachgezogen: 1 });
  });

  it("① bis — bloc et lignes égaux : rien n'est écrit, compté « gleich »", async () => {
    faux.zeilen = [zeileVon(ANNA), zeileVon(BERND)];
    faux.saetze = [lohnZeile(15.5)];
    await stammdatenLesen();
    expect(rpcs("stammdaten_fiche_schreiben")).toHaveLength(0);
    expect(rpcs("lohnsatz_schreiben")).toHaveLength(0);
    expect(b("verwaltung")).toEqual({ gleich: 1 });
    expect(b("lohn")).toEqual({ gleich: 1 });
  });

  it("③ interrupteurs coupés (banc) : la lecture n'écrit plus rien, l'écart est compté, l'écran inchangé", async () => {
    _abgleichFuerBank("verwaltung", false); _abgleichFuerBank("lohn", false);
    const sd = await stammdatenLesen();
    expect(sd.mitarbeiter.map((m) => m.id)).toEqual(["a1", "b1"]);
    expect(rpcs("stammdaten_fiche_schreiben")).toHaveLength(0);
    expect(rpcs("lohnsatz_schreiben")).toHaveLength(0);
    expect(b("verwaltung")).toEqual({ fiche_abweichend: 1, fiche_ohne_zeile: 1, abweichend_ungeschrieben: 1 });
    expect(b("lohn")).toEqual({ satz_anders: 1, abweichend_ungeschrieben: 1 });
  });

  it("④ le bilan ne porte ni nom, ni téléphone, ni taux", async () => {
    await stammdatenLesen();
    // Hotfix 03.11. : die Zeitstempel des Bilans (« seit ») fallen vorher weg — « …:15.544Z » ist kein Satz von 15.5
    expect(JSON.stringify(abgleichBilanz()).replace(/\d{4}-\d{2}-\d{2}T[\d:.]+Z/g, "<ts>")).not.toMatch(/Anna|Bernd|0170|15\.5|a1|b1/);
  });
});
