// AU-6.18 — ce qui manque est nommé dans « Bett, Material, Fahrzeug je Schicht » (données inventées, vrai moteur).
import { describe, it, expect, afterEach } from "vitest";
import { ressourcenModell } from "../quartiereTeam1221.js";
import { RESSOURCE_GRUND_1222, mitGrund } from "../ressourceGrund1222.js";
import { gesamtPruefen } from "../../../v2/szenario/gesamt.js";
import { berlinMinuten } from "../../../v2/kern/zeit.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";

const karte = (wert) => schalterLeserSetzen(() => (wert === undefined ? {} : { [RESSOURCE_GRUND_1222]: wert }));
afterEach(() => schalterLeserSetzen(null));
const T = "2026-12-14", segment = { von: berlinMinuten(T, "08:00"), bis: berlinMinuten(T, "16:00") };
const funk = [{ name: "Funkgerät", menge: 1 }];
const e = (id) => ({ engagementId: id, baustelle: id, segment, posten: [], material: funk, fahrzeug: { personen: 2, fahrer: [{ personId: "P1", fuehrerschein: "ungueltig" }] }, bett: { naechte: [T], personen: [{ personId: "P1" }] } });
const welt = { engagements: [e("A"), e("B")], personal: { ressourcen: [], zuteilungen: [], quellen: {} },
  material: { artikel: [{ id: "a1", name: "Funkgerät", imLager: 1, jeBaustelle: {} }], reservierungen: [] },
  fahrzeug: { fahrzeuge: ["F1", "F2"].map((id) => ({ typ: "fahrzeug", id, verfuegbar: [{ von: 0, bis: 9e12 }], eigenschaften: { kennzeichen: id, status: "verfuegbar", sitze: 5 } })), belegt: [] },
  betten: { unterkuenfte: [] } };
const ja = { geprueft: true }, lauf = { a: { welt }, g: gesamtPruefen(welt), pruef: { A: { fahrzeug: ja, bett: ja, material: ja }, B: { fahrzeug: ja, bett: ja, material: ja } } };
const ALLE = ["unterkunft", "material", "fzliste"];
const feld = (m, i, k) => m.zeilen[i].felder.find((f) => f.k === k).text;

describe("ce qui manque, par son nom", () => {
  it("AN : la radio, le conducteur et le lit manquants sont nommés ; « bereit » ne change pas", () => {
    karte("an"); const m = ressourcenModell(lauf, { rechte: ALLE });
    expect(feld(m, 0, "material")).toBe("bereit");
    expect(feld(m, 1, "material")).toBe("nicht möglich (Funkgerät: 1 gebraucht, 0 frei — 1 fehlt)");
    expect(feld(m, 0, "fahrzeug")).toBe("nicht möglich (Kein zulässiger Fahrer — die ganze Gruppe kommt nicht an)");
    expect(feld(m, 0, "bett")).toContain("Kein Bett in den erfassten Unterkünften (1 Personennächte)");
  });
  it("AN : sans droit, aucun motif ne sort", () => {
    karte("an"); const m = ressourcenModell(lauf, { rechte: ["material"] });
    expect(feld(m, 0, "fahrzeug")).toBe("nicht freigegeben"); expect(feld(m, 0, "bett")).toBe("nicht freigegeben");
  });
  it("AN : trois motifs au plus, puis leur nombre ; un motif répété compte une fois", () => {
    karte("an"); const g = ["a", "b", "b", "c", "d", "e"].map((text) => ({ code: "X", text }));
    expect(mitGrund({ text: "nicht möglich" }, { zustand: "nicht_moeglich", gruende: g }).text).toBe("nicht möglich (a; b; c; und 2 weitere Gründe)");
  });
  it("AN : jamais un identifiant interne à l'écran ; les nombres entre parenthèses restent", () => {
    karte("an"); const t = (text) => mitGrund({ text: "x" }, { zustand: "nicht_moeglich", gruende: [{ code: "Y", text }] }).text;
    expect(t("Alle zulässigen Fahrzeuge sind schon vergeben (21.12-27.12.26|0|0, 21.12-27.12.26|0|1)")).toBe("x (Alle zulässigen Fahrzeuge sind schon vergeben)");
    expect(t("F1: Im selben Zeitraum schon für einen anderen Einsatz vergeben (fuhrpark-zuordnung:z1)")).toBe("x (F1: Im selben Zeitraum schon für einen anderen Einsatz vergeben)");
    expect(t("F1: Zu wenige Plätze (2 für 3)")).toBe("x (F1: Zu wenige Plätze (2 für 3))");
  });
  it("AUS : le modèle d'avant, le même pour absente, « aus » et sans carte ; le champ est le même objet", () => {
    karte(undefined); const a = JSON.stringify(ressourcenModell(lauf, { rechte: ALLE })); expect(a).not.toContain("Funkgerät");
    karte("aus"); expect(JSON.stringify(ressourcenModell(lauf, { rechte: ALLE }))).toBe(a);
    schalterLeserSetzen(null); expect(JSON.stringify(ressourcenModell(lauf, { rechte: ALLE }))).toBe(a);
    const f = {}; expect(mitGrund(f, { zustand: "nicht_moeglich", gruende: [{ text: "a" }] })).toBe(f);
  });
});
