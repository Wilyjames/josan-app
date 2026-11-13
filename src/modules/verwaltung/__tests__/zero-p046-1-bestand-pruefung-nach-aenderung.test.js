// ============================================================
//  p046 ① (M2.reste-partiel, 12.11.2026) — UNE PIÈCE DE BESTAND DONT
//  L'ÉCHÉANCE BOUGE RESTAIT « GEPRÜFT ».
//  Mesuré sur la 33a (banc navigateur p046 ①, piège N = 0) : ✎ + nouvelle
//  Ablauffrist → le magasin efface bien le contrôle (repository.js S205-2),
//  mais l'écran dit « ✓ geprüft », pas « noch nicht kontrolliert ».
//  CAUSE : verwaltung/logic.js:161 `dokumentPruefung` — une pièce sans
//  contrôle créée AVANT PRUEF_STICHTAG (04.08.2026) vaut « geprueft »
//  (Bestandsschutz). Le contrôle effacé fait retomber la pièce dans ce
//  Bestandsschutz : la remise à zéro ne sert à rien pour les pièces anciennes.
//  CORRECTION, derrière read_from["verwaltung:pruefung_nach_aenderung"]="an"
//  (AUS = la prod, à l'octet) : la pièce changée porte `pruefungOffenSeit`,
//  qui annule le Bestandsschutz jusqu'au prochain contrôle.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { _resetDemo } from "../../notifications/repository.js";
import { verwaltungRepository } from "../repository.js";
import { dokumentPruefung, maPlanbar } from "../logic.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";

const SCHALTER = "verwaltung:pruefung_nach_aenderung";
const TYP = { id: "t-schein", name: "Testschein", pflicht: true, voraussetzungFuerFunktionen: [] };
const DOK = { id: "d-anna", mitarbeiterId: "m-anna", typId: "t-schein", ausgestelltAm: "2025-01-01", ablaufAm: "2027-03-31",
  pruefung: { status: "geprueft", wer: "Kurt Kontrolle", am: "2026-10-01T08:00:00.000Z" }, createdAt: "2025-01-02T08:00:00.000Z", deletedAt: null };
const schalter = (an) => _readFromFuerBank(an ? { [SCHALTER]: "an" } : {});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "P-VERWALTUNG", rolle: "verwaltung", drole: "verwaltung" });
  await sSet("state:verwaltung", { dokumentTypen: [TYP], maDokumente: [{ ...DOK }] });
  await sSet("state:personalakte", { dokumente: { "d-anna": { dateiId: null, fname: null, notiz: null } } });
});
afterEach(() => { _readFromFuerBank(null); });

// Le geste de l'écran : ✎ ouvre { ...d, pruefung: undefined } (VerwaltungBereich.jsx:1375), on change l'échéance.
const neueFrist = () => verwaltungRepository.dokumentSpeichern({ ...DOK, pruefung: undefined, ablaufAm: "2028-06-30", mitarbeiterId: "m-anna" });
const gespeichert = async () => (await sGet("state:verwaltung", null)).maDokumente.find((d) => d.id === "d-anna");

describe("p046 ① — une nouvelle échéance remet la pièce de Bestand à « noch nicht kontrolliert »", () => {
  it("EIN : la pièce changée n'est plus geprüft, et la Sperre tombe", async () => {
    schalter(true);
    await neueFrist();
    const d = await gespeichert();
    expect(d.pruefung).toBeUndefined();
    expect(dokumentPruefung(d)).toBe("ungeprueft");
    const urteil = maPlanbar([d], [TYP], ["Sipo"], new Date("2026-11-12T08:00:00Z"), { dokumentRegel: "auch_fehlend" }, { lokal: true });
    expect(urteil.planbar).toBe(false);
  });

  it("EIN : un nouveau contrôle lève l'état « noch nicht kontrolliert »", async () => {
    schalter(true);
    await neueFrist();
    const d = await gespeichert();
    expect(dokumentPruefung({ ...d, pruefung: { status: "geprueft", wer: "Kurt Kontrolle", am: "2026-11-12T09:00:00.000Z" } })).toBe("geprueft");
  });

  it("EIN : une pièce de Bestand qu'on n'a pas touchée garde son Bestandsschutz", () => {
    schalter(true);
    expect(dokumentPruefung({ ...DOK, pruefung: undefined })).toBe("geprueft");
  });

  it("AUS (prod) : rien ne change, à l'octet — pas de champ neuf, Bestandsschutz comme avant", async () => {
    schalter(false);
    await neueFrist();
    const d = await gespeichert();
    expect(d.pruefung).toBeUndefined();
    expect("pruefungOffenSeit" in d).toBe(false);
    expect(dokumentPruefung(d)).toBe("geprueft");
  });
});
