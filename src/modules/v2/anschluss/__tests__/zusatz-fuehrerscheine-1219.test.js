// C2-BESOINS 16 (compte 2) — F14 « Vom Büro zu erfassen » : zusatzLesen porte fuhrpark.fuehrerscheine (dossiers de permis
// déjà dans state:fuhrpark), seulement clé concept:v2_stammqualitaet_1219 AN. AUS : la lecture d'avant, à l'octet.
// TZ=UTC et TZ=Europe/Berlin.
import { describe, it, expect, afterEach } from "vitest";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { zusatzLesen, ZUSATZ_SCHLUESSEL } from "../zusatz.js";
import { V2_STAMMQUALITAET } from "../../stammqualitaet/schalter.js";
import { stammQualitaet } from "../../stammqualitaet/stammQualitaet.js";

afterEach(() => schalterLeserSetzen(null));
// la VRAIE forme d'un dossier de permis (fuhrpark/repository.js l.1129, lib/befaehigungen.js) : { nummer, klasse, gueltigBis, … }
// (relecture K-REVUE-2 R2) : e01 complet, e02 sans classe → 2 permis lus, 1 à compléter.
const FS = { e01: { nummer: "F-0001", klasse: "B", gueltigBis: "2027-05-01" }, e02: { nummer: "F-0002", klasse: "", gueltigBis: "2027-06-01" } };
const DATEN = { [ZUSATZ_SCHLUESSEL.fuhrpark]: { fahrzeuge: [{ id: "F1" }], zuordnungen: [], fuehrerscheine: FS, kfzKosten: [{ betrag: 1 }] } };
const lesen = async (k, d) => (k in DATEN ? DATEN[k] : d);

describe("F14 — Führerscheine dans la lecture dédiée", () => {
  it("clé AUS (absente, « aus », « AN ») : la sortie d'avant, sans fuehrerscheine", async () => {
    for (const k of [{}, { [V2_STAMMQUALITAET]: "aus" }, { [V2_STAMMQUALITAET]: "AN" }]) {
      schalterLeserSetzen(() => k);
      const t = await zusatzLesen({ lesen });
      expect(t.fuhrpark).toEqual({ fahrzeuge: [{ id: "F1" }], zuordnungen: [] });
    }
  });
  it("clé AN : les dossiers de permis passent (même référence), rien d'autre (ni coûts)", async () => {
    schalterLeserSetzen(() => ({ [V2_STAMMQUALITAET]: "an" }));
    const t = await zusatzLesen({ lesen });
    expect(Object.keys(t.fuhrpark).sort()).toEqual(["fahrzeuge", "fuehrerscheine", "zuordnungen"]);
    expect(t.fuhrpark.fuehrerscheine).toBe(FS);
  });
  it("clé AN : la famille « Führerschein-Klassen » passe de « nicht gelesen » à lue", async () => {
    const sd = { mitarbeiter: [{ id: "e01", name: "A", aktiv: true }, { id: "e02", name: "B", aktiv: true }] };
    schalterLeserSetzen(() => ({}));
    const aus = await zusatzLesen({ lesen });
    schalterLeserSetzen(() => ({ [V2_STAMMQUALITAET]: "an" }));
    const an = await zusatzLesen({ lesen });
    const fam = (fp) => stammQualitaet({ sd, qualis: {}, fuhrpark: fp, heute: "2026-12-18" }).familien.find((f) => f.art === "fuehrerschein");
    expect(fam(aus.fuhrpark).quelle).toBe("nicht gelesen");
    expect(fam(an.fuhrpark).quelle).toBe("gelesen");
    expect(fam(aus.fuhrpark).gesamt).toBeNull();
    expect([fam(an.fuhrpark).gesamt, fam(an.fuhrpark).offen]).toEqual([2, 1]);   // 2 permis lus (numéro présent), 1 sans classe : jamais 0 compté
  });
});
