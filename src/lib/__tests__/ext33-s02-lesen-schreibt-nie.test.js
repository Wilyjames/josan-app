// ============================================================
//  28.10.2026 · EXT-33 · S02 (Audit 26.10) — « LIRE N'ÉCRIT JAMAIS » pour les
//  Stammdaten et les Stundenlöhne. Entscheid du Koordinator (#20, point 6) :
//  `abgleichBeimLesen.aktiv:false` pour verwaltung et lohn ; le rapprochement
//  devient un pas EXPLICITE (`stammdatenAbgleichen`, bouton du bloc
//  « Lesequelle » de la Diagnose), sans nouvel écran. Les écarts (mesure
//  26.10 : 1 fiche, 1 taux sur 1549) ne se redressent plus en silence.
//   ① la lecture, registre PAR DÉFAUT, n'écrit rien et compte l'écart ;
//   ② le pas explicite écrit fiches et taux, et rend le bilan ;
//   ③ le registre porte aktiv:false pour les deux domaines ;
//   ④ la Diagnose offre le pas, à l'endroit des sources de lecture.
// ============================================================
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { stammdatenLesen, stammdatenAbgleichen, lohnsaetzeVergessen, STAMMDATEN_KEY, LOHNSAETZE_KEY } from "../lohnsaetze.js";
import { rechtGedaechtnisVergessen } from "../recht-gedaechtnis.js";
import { abgleichBilanz, abgleichBilanzZuruecksetzen } from "../../data/abgleichBilanz.js";
import { _abgleichFuerBank, QUELLEN_REGISTER } from "../../data/quellenRegister.js";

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

describe("EXT-33 · S02 — lire n'écrit jamais (Stammdaten, Lohn)", () => {
  it("① registre par défaut : stammdatenLesen n'écrit ni fiche ni taux, l'écart est compté", async () => {
    const sd = await stammdatenLesen();
    expect(sd.mitarbeiter.find((m) => m.id === "a1").tel, "l'écran lit le bloc").toBe("0170 1");
    expect(rpcs("stammdaten_fiche_schreiben")).toHaveLength(0);
    expect(rpcs("lohnsatz_schreiben")).toHaveLength(0);
    expect(b("verwaltung").abweichend_ungeschrieben).toBe(1);
    expect(b("lohn").abweichend_ungeschrieben).toBe(1);
  });

  it("② le pas explicite rapproche fiches et taux et rend le bilan", async () => {
    const bilanz = await stammdatenAbgleichen();
    expect(rpcs("stammdaten_fiche_schreiben")).toHaveLength(1);
    expect(rpcs("stammdaten_fiche_schreiben")[0].args.p_liste).toHaveLength(2);
    expect(rpcs("lohnsatz_schreiben")).toHaveLength(1);
    expect(bilanz.verwaltung).toEqual({ fiche_abweichend: 1, fiche_ohne_zeile: 1, nachgezogen: 1 });
    expect(bilanz.lohn).toEqual({ satz_anders: 1, nachgezogen: 1 });
    expect(JSON.stringify(bilanz)).not.toMatch(/Anna|Bernd|0170|15\.5|a1|b1/);
  });

  it("③ le registre : aktiv:false pour verwaltung et lohn", () => {
    expect(QUELLEN_REGISTER.verwaltung.abgleichBeimLesen.aktiv).toBe(false);
    expect(QUELLEN_REGISTER.lohn.abgleichBeimLesen.aktiv).toBe(false);
  });

  it("④ la Diagnose offre le pas dans le bloc Lesequelle", () => {
    const quelle = readFileSync(new URL("../../modules/diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8");
    expect(quelle).toMatch(/stammdatenAbgleichen\(\)/);
    expect(quelle).toMatch(/Stammdaten und Löhne abgleichen/);
  });
});
