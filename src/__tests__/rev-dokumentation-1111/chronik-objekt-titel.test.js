// rev-dokumentation 5 (11.11.2026) — n°19 de l'audit, TRANCHÉ selon la
// recommandation (délégation de le propriétaire du 10.11) : la Mitarbeiter-Chronik
// recopiait les tables de chaque objet SANS son titre. Les tables de jour du
// Bautagebuch (« Montag 07.09.2026 · 1 Schicht ») ne disaient pas sur quelle
// Baustelle ; deux Baustellen le même jour se lisaient comme une seule.
// Chaque objet recopié est maintenant précédé de son titre (et de son
// sous-titre), comme dans le livre d'origine. Rien n'est retiré.
import { describe, it, expect } from "vitest";
import { mitarbeiterChronik } from "../../modules/dokumentation/buecher/mitarbeiter.js";
import { buchZuDokument } from "../../modules/dokumentation/buch.js";
import { periodeSpanne } from "../../modules/dokumentation/logic.js";

const spanne = periodeSpanne({ art: "tag", datum: "2026-09-07" });
const tag = { typ: "abschnitt", titel: "Montag 07.09.2026", untertitel: "1 Schicht", ebene: 2 };
const el = {
  kennzahlen: [{ label: "Schichten geplant", wert: 2 }],
  objekte: [
    { art: "baustelle", id: "a", titel: "Baustelle Alpha", untertitel: "Bahn Muster", bloecke: [tag] },
    { art: "baustelle", id: "b", titel: "Baustelle Beta", untertitel: "", bloecke: [tag] },
  ],
};

describe("Mitarbeiter-Chronik — chaque objet dit son nom", () => {
  it("les deux jours identiques se rangent sous Alpha puis sous Beta", () => {
    const { buch } = mitarbeiterChronik({ name: "Max Muster", buecher: { einsatzleitung: el }, labels: { einsatzleitung: "Einsatzleitung" } }, { spanne });
    const titel = buch.objekte[0].bloecke.filter((b) => b.typ === "abschnitt").map((b) => b.titel);
    expect(titel).toEqual(["Baustelle Alpha", "Montag 07.09.2026", "Baustelle Beta", "Montag 07.09.2026"]);
    expect(buch.objekte[0].bloecke.find((b) => b.titel === "Baustelle Alpha").untertitel).toBe("Bahn Muster");
  });
  it("le PDF porte les noms des Baustellen", () => {
    const { buch } = mitarbeiterChronik({ name: "Max Muster", buecher: { einsatzleitung: el }, labels: { einsatzleitung: "Einsatzleitung" } }, { spanne });
    const text = JSON.stringify(buchZuDokument(buch, { abteilung: { id: "mitarbeiter", label: "Mitarbeiter-Chronik" }, spanne }).bloecke);
    expect(text).toContain("Baustelle Alpha");
    expect(text).toContain("Baustelle Beta");
  });
  it("un objet sans titre n'ajoute pas de ligne vide", () => {
    const b = { kennzahlen: [], objekte: [{ art: "x", id: "x", titel: "", bloecke: [tag] }] };
    const { buch } = mitarbeiterChronik({ name: "Max Muster", buecher: { lohn: b } }, { spanne });
    expect(buch.objekte[0].bloecke.filter((x) => x.typ === "abschnitt").map((x) => x.titel)).toEqual(["Montag 07.09.2026"]);
  });
});
