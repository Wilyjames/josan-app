// ============================================================
//  11.11.2026 · AUDIT dispoteam · D4 — im Kanal, aber (noch) nicht im Register.
//
//  Entscheidung des Inhabers (logic.js ①, dispoteam-alle « ohne Adresse sichtbar, aber
//  nicht anklickbar ») : ein Dispo-Konto, das im Präsenzkanal steht und keinem Eintrag
//  des Registers zuzuordnen ist, steht mit seinem Namen unter « Online » — ohne Adresse,
//  also nicht anschreibbar. VORHER warf der Speicher des Tabs (praesenzSetzen) jeden
//  Eintrag ohne Adresse weg : die Zeile kam auf keinem Schirm je an, die Diagnose zählte
//  ihn nicht. Der ganze Weg : Kanal → Speicher → teamListe.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { praesenzAusKanal, teamListe, praesenzDiagnose, kontoIdVon } from "../../modules/dispoteam/logic.js";
import { praesenzSetzen, praesenzJetzt, praesenzLeeren } from "../../modules/dispoteam/praesenzSpeicher.js";

const ich = { email: "ada@beispiel.test", name: "Ada Beispiel", kontoId: "k-ada" };
const register = { "bo@beispiel.test": { email: "bo@beispiel.test", name: "Bo Muster", drole: "dispo", id: "k-bo" } };
const kanal = (mit) => ({
  "k-ada": [{ name: "Ada Beispiel", ansicht: "plan", seit: "2026-11-10T07:00:00.000Z" }],
  "k-bo": [{ name: "Bo Muster", ansicht: "plan", seit: "2026-11-10T07:10:00.000Z" }],
  ...(mit ? { "k-neu": [{ name: "Cleo Neu", ansicht: "lohn", seit: "2026-11-10T07:20:00.000Z" }] } : {}),
});
const liste = () => teamListe({ dispoProfiles: register, praesenz: praesenzJetzt(), ich: ich.email });

beforeEach(() => { praesenzLeeren(); });

describe("dispoteam D4 · ein Konto ohne Register-Eintrag ist online sichtbar", () => {
  it("es steht unter « Online », mit Namen, ohne Adresse (nicht anschreibbar) — und die Diagnose zählt es", () => {
    praesenzSetzen(praesenzAusKanal(kanal(true), register, ich), 1000);
    const t = liste();
    expect(t.online.map((k) => k.email || k.kennung)).toEqual(["bo@beispiel.test", "konto:k-neu"]);
    expect(t.online[1]).toMatchObject({ email: "", name: "Cleo Neu", online: true });
    expect(praesenzDiagnose({ status: "SUBSCRIBED" }, praesenzJetzt()).online).toBe(3);
    expect(kontoIdVon(praesenzJetzt(), "bo@beispiel.test")).toBe("k-bo");
    expect(kontoIdVon(praesenzJetzt(), "")).toBe(null);   // ohne Adresse nie ein Ziel für die Glocke
  });

  it("es geht : die Zeile ist weg, und « zuletzt » bekommt keinen Eintrag ohne Adresse", () => {
    praesenzSetzen(praesenzAusKanal(kanal(true), register, ich), 1000);
    praesenzSetzen(praesenzAusKanal(kanal(false), register, ich), 2000);
    expect(liste().online.map((k) => k.email || k.kennung)).toEqual(["bo@beispiel.test"]);
    expect(Object.keys(praesenzJetzt().zuletzt)).toEqual([]);
  });

  it("wie bisher : wer MIT Adresse geht, bekommt « zuletzt » ; ein Eintrag ohne Adresse UND ohne Konto bleibt draußen", () => {
    praesenzSetzen(praesenzAusKanal(kanal(true), register, ich), 1000);
    praesenzSetzen([{ email: "", name: "Niemand", kontoId: null }, null], 3000);
    expect(praesenzJetzt().personen).toEqual([]);
    expect(praesenzJetzt().zuletzt).toEqual({ "ada@beispiel.test": 3000, "bo@beispiel.test": 3000 });
  });
});
