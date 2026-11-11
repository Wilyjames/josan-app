// P100-03 — repris par rev-verlauf, vert (sans .rouge).
// ROUGE VOULU : le CSV du Verlauf part SANS BOM UTF-8 — Excel (Windows, allemand) lit « übernommen » comme « Ã¼bernommen » — à verdir par la correction dans src/modules/verlauf/csv.js (+ l'appel dans src/modules/verlauf/components/VerlaufView.jsx:394)
//
// PARCOURS 100 (11.11.2026, Administrator, Protokoll & Archiv › Verlauf ›
// « ⬇ CSV »). Mesuré au navigateur local : le fichier `Verlauf_2026-11-11.csv`
// commence par les octets `"Zeitpunkt";…` — aucun BOM. La règle de la maison
// (Koordinator 27.10, lib/export/brand.js#csvMitBom) : « Excel lit l'UTF-8
// seulement avec BOM — jamais pour un fichier DATEV ; seul le TÉLÉCHARGEMENT
// le porte ». Les exports Lohn et Rentabilität la suivent ; le Verlauf
// appelle `downloadText(nom, verlaufCsvText(...))` sans elle, et en
// `text/plain`.
//
// Le dépôt n'a pas de moteur DOM pour cliquer le bouton : le banc fixe donc
// le CONTRAT de la pièce téléchargée — une fonction pure
// `verlaufCsvDatei(name, text)` dans csv.js, que le bouton de VerlaufView appelle — et vérifie que le
// TEXTE d'archive (`verlaufCsvText`, banc KONF2 « sans filtre, rien ne
// bouge d'un octet ») reste, lui, sans BOM.
import { describe, it, expect } from "vitest";
import * as csv from "../../modules/verlauf/csv.js";

const EINTRAEGE = [
  { ts: "2026-11-11T00:35:00.000Z", domaene: "brett", aktion: "altdaten", akteur: "P-Rolle-Master", rolle: "master", ref: "state:brett" },
];
const spalten = (e) => ["11.11.2026, 01:35", "Schwarzes Brett", "Altdaten übernommen", e.akteur, "Administrator", "0", "1", "", "state:brett"];

describe("P100-03 · le CSV du Verlauf s'ouvre dans Excel avec ses umlauts", () => {
  it("la pièce TÉLÉCHARGÉE commence par le BOM UTF-8 et se déclare text/csv;charset=utf-8", () => {
    expect(typeof csv.verlaufCsvDatei).toBe("function");
    const name = csv.verlaufCsvDateiname("2026-11-11", EINTRAEGE.length, EINTRAEGE.length);
    const d = csv.verlaufCsvDatei(name, csv.verlaufCsvText(EINTRAEGE, spalten, EINTRAEGE.length));
    expect(d.name).toBe("Verlauf_2026-11-11.csv");
    expect(d.inhalt.charCodeAt(0)).toBe(0xfeff);
    expect(d.inhalt.slice(1)).toBe(csv.verlaufCsvText(EINTRAEGE, spalten, EINTRAEGE.length));
    expect(d.typ).toMatch(/^text\/csv;\s*charset=utf-8$/i);
  });
  it("un extrait garde son nom « teilweise » et porte aussi le BOM", () => {
    const d = csv.verlaufCsvDatei(csv.verlaufCsvDateiname("2026-11-11", EINTRAEGE.length, 120), csv.verlaufCsvText(EINTRAEGE, spalten, 120));
    expect(d.name).toBe("Verlauf_2026-11-11_teilweise-1-von-120.csv");
    expect(d.inhalt.charCodeAt(0)).toBe(0xfeff);
  });
  it("le TEXTE d'archive reste sans BOM (inchangé, banc KONF2)", () => {
    expect(csv.verlaufCsvText(EINTRAEGE, spalten).charCodeAt(0)).not.toBe(0xfeff);
  });
});
