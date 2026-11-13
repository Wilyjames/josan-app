// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : avec un Fokus, le Personalbuch annonce encore toute la maison (« Mitarbeiter im Buch », « Eröffnung und Schluss ») — à verdir par la correction dans src/modules/dokumentation/buecher/verwaltung.js
// ============================================================
//  PARCOURS 048 (11.11.2026) · Verwaltung · Dokumentation, Buch « Verwaltung ».
//
//  Joué au navigateur (monde de banc local) : Zeitraum « Tag », Fokus
//  « Fabian » → « Inhalt anzeigen ». La feuille ne contient qu'UNE personne
//  (Pflichtdokumente fehlend 3 = les trois types de cette personne), mais la
//  première Kennzahl dit « MITARBEITER IM BUCH 3 ». Avec un Fokus qui ne
//  touche personne (« 😀🚆 ») : 0 Auffälligkeit, aucun objet — et toujours
//  « Mitarbeiter im Buch 3 ».
//
//  Cause : verwaltung.js l.153 compte `namen.size` (tous les noms de la
//  période) alors que la boucle l.90 ne garde que `fokusPasst(fokus, n)`.
//  Même famille que S114-8 (« AU fehlend », « Anträge offen »), corrigée le
//  16.10 dans ce même fichier, mais pas pour ce compteur ni pour le poste
//  d'ouverture (`abgelaufenAm`, `antragOffenAm`, l.157-176), qui balaient
//  toutes les pièces et toutes les demandes de la maison.
//  Données inventées et anonymes.
// ============================================================
import { describe, it, expect } from "vitest";
import { personalbuch } from "../../modules/dokumentation/buecher/verwaltung.js";

const LEUTE = [{ id: "m1", name: "Mia Muster" }, { id: "m2", name: "Ben Beispiel" }, { id: "m3", name: "Ida Irgendwer" }];
const NOV = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const JETZT = new Date("2026-11-11T10:00:00");
const kz = (buch) => Object.fromEntries(buch.kennzahlen.map((k) => [k.label, k.wert]));

const welt = {
  verwaltung: {
    // une pièce périmée AVANT la période pour chacun des trois
    maDokumente: LEUTE.map((m, i) => ({ id: "d" + i, mitarbeiterId: m.id, typ: "Erste-Hilfe-Schein", ablaufAm: "2026-10-0" + (i + 1), createdAt: "2024-10-01" })),
    dokumentTypen: [{ id: "t1", name: "Erste-Hilfe-Schein", pflicht: true }],
    schulungen: [], kostenPositionen: [], psaBestellungen: [], medizinischZugriffe: [],
  },
  antraege: [],
  // une demande ouverte par personne, déposée avant la période
  sonstige: LEUTE.map((m, i) => ({ id: "a" + i, name: m.name, typ: "Vorschuss", status: "beantragt", createdAt: "2026-10-2" + i })),
  verf: {}, mitarbeiter: LEUTE,
};

describe("parcours 048 · le Personalbuch tiré sur UN Fokus ne compte que ce Fokus", () => {
  it("sans Fokus : les trois personnes (contrôle)", () => {
    const { buch } = personalbuch(welt, { spanne: NOV, jetzt: JETZT });
    expect(buch.objekte.filter((o) => o.art === "mitarbeiter")).toHaveLength(3);
    expect(kz(buch)["Mitarbeiter im Buch"]).toBe(3);
  });

  it("Fokus « Mia » : « Mitarbeiter im Buch » = les personnes que la feuille montre (1)", () => {
    const { buch } = personalbuch(welt, { spanne: NOV, jetzt: JETZT, fokus: "Mia" });
    const gezeigt = buch.objekte.filter((o) => o.art === "mitarbeiter").length;
    expect(gezeigt).toBe(1);
    expect(kz(buch)["Mitarbeiter im Buch"], "la Kennzahl doit dire ce que la feuille montre").toBe(gezeigt);
  });

  it("Fokus qui ne touche personne : 0 personne annoncée", () => {
    const { buch } = personalbuch(welt, { spanne: NOV, jetzt: JETZT, fokus: "😀🚆" });
    expect(buch.objekte.filter((o) => o.art === "mitarbeiter")).toHaveLength(0);
    expect(kz(buch)["Mitarbeiter im Buch"]).toBe(0);
  });

  it("Fokus « Mia » : « Eröffnung und Schluss » ne compte que les pièces et demandes de Mia", () => {
    const { buch } = personalbuch(welt, { spanne: NOV, jetzt: JETZT, fokus: "Mia" });
    const posten = Object.fromEntries(buch.eroeffnung.map((p) => [p.posten, p]));
    expect(posten["Dokumente abgelaufen"].anfang, "une seule pièce périmée est celle de Mia").toBe(1);
    expect(posten["Dokumente abgelaufen"].ende).toBe(1);
    expect(posten["Anträge ohne Entscheidung"].anfang, "une seule demande ouverte est celle de Mia").toBe(1);
    expect(posten["Anträge ohne Entscheidung"].ende).toBe(1);
  });
});
