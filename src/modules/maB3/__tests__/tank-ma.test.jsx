// B3 · TankMa : l'écran converti lit les données réelles (useKraftstoff), pas la démo de la maquette.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

let KF = { laedt: false, anfragen: [], saldo: 0, bewegungen: [] };
vi.mock("../../kraftstoff/hooks.js", () => ({ useKraftstoff: () => KF, useFahrzeuge: () => ({ fahrzeuge: [], gelesen: true }) }));
vi.mock("../useKaNummern.js", async (orig) => ({ ...(await orig()), default: (a) => a }));   // KA-Nummer : eigener Banc ka-nummer.test.js (kein QueryClient hier)
vi.mock("../../kraftstoff/components/KraftstoffAnfrage.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/MeineAnfragen.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/VerbrauchMeineWoche.jsx", () => ({
  useMeineWoche: () => ({ weeksQ: { isLoading: false, isError: false, data: null }, wochen: null, laedt: false, fehler: false, w: null, z: null }),
}));

const ALT = () => <i>ALTER-BEREICH</i>;
import TankMa from "../TankMa.jsx";
import KraftstoffEinstieg from "../KraftstoffEinstieg.jsx";

const alt = (tage) => new Date(Date.now() - tage * 864e5).toISOString();
const frei = (id, tage, extra = {}) => ({
  id, status: "angenommen", besonderheit: false, schichtInfo: { baustelle: "BS-021 · Hafenblock", uhrzeit: "07:00 – 15:30" },
  betragFreigegeben: 68.4, transaktion: { betrag: 68.4, gesendetAm: alt(tage) }, createdAt: alt(tage), kmBerechnet: 352, hinRueck: true, beleg: { status: "fehlt" }, ...extra,
});
const html = () => renderToStaticMarkup(<TankMa me={{ id: "ma1" }} name="Test" />);

describe("TankMa", () => {
  it("Ende von Tank = palette : « Mein Kraftstoff-Konto » mit echtem Minuszeichen, danach nichts (kein Beleg-Formular, kein km-Stand)", () => {
    KF = { laedt: false, anfragen: [frei("a1", 8, { besonderheit: true, besonderheitGrund: "Materialabholung" })], saldo: -3.2, bewegungen: [{ id: "x" }] };
    const h = html();
    const ende = h.slice(h.lastIndexOf("Mein Kraftstoff-Konto"));
    expect(ende).toContain("\u22123,20");           // U+2212, nicht « - »
    expect(ende).not.toMatch(/>-3,20/);
    expect(ende).toContain("Verlauf ansehen (1)");
    expect(ende).not.toMatch(/km-Stand|Kilometerstand|Beleg hochladen|type="file"/i);
    // Die Karte nennt den Grund nicht ein zweites Mal (er steht im Titel) ; Unterzeile wie die Palette « KA-… · Datum »
    expect(h).not.toMatch(/<small>[^<]*Materialabholung/);   // der Grund steht nur im Titel, nicht in der Unterzeile
  });
  it("MUTANT (Quelle) : U+2212 im Code von TankMa.jsx durch « - » ersetzt, die Minus-Prüfung wird ROT", () => {
    const quelle = readFileSync(fileURLToPath(new URL("../TankMa.jsx", import.meta.url)), "utf8");
    const minusAus = (q) => new Function("t", "return " + /const minus = (\(t\) => [^;\n]*);/.exec(q)[1] + ";")(); // die Funktion aus der QUELLE
    const gruen = (q) => minusAus(q)("-3,20") === "\u22123,20";
    expect(gruen(quelle)).toBe(true);
    const mutiert = quelle.replace('.replace(/^-/, "\\u2212")', '.replace(/^-/, "-")');
    expect(mutiert).not.toBe(quelle);
    expect(gruen(mutiert)).toBe(false);
  });

  it("sans donnée : aucun texte de démo de la maquette", () => {
    KF = { laedt: false, anfragen: [], saldo: 0, bewegungen: [] };
    const h = html();
    expect(h).not.toContain("KA-118");
    expect(h).not.toContain("Hafenblock");
    expect(h).not.toContain("28,05");
    expect(h).not.toContain("Tankbeleg fehlt (");
    expect(h).toContain("Erst anfragen,");
    expect(h).toContain("Keine Woche im Plan.");
  });
  it("un Beleg manquant depuis 8 jours : carte « Tankbeleg fehlt (1) », relance d'une semaine, compteur 1", () => {
    KF = { laedt: false, anfragen: [frei("a1", 8)], saldo: -3.2, bewegungen: [] };
    const h = html();
    expect(h).toContain("Tankbeleg fehlt (1)");
    expect(h).toContain("seit einer Woche offen");
    expect(h).toContain("BS-021");
    expect(h).toContain("Beleg offen");
    expect(h).toContain("neg");
  });
  it("une Anfrage en Prüfung est comptée « in Prüfung »", () => {
    KF = { laedt: false, anfragen: [{ id: "a2", status: "eingereicht", besonderheit: true, besonderheitGrund: "Werkstatt", createdAt: alt(1), betragVorschlag: 14.77 }], saldo: 0, bewegungen: [] };
    const h = html();
    expect(h).toContain("Besonderheit");
    expect(h).toContain("Vorschlag");
  });
  // Contre-preuve du banc ④ (C.rel-cets) : le montage Tank rend TankMa, et aucun bouton « Zurück » sans action n'y paraît.
  // Un TankMa muté avec « ← Zurück » sans gestionnaire fait ROUGIR ce test ; le « ‹ Tank » de la vue neuve/liste (setAnsicht) n'est pas dans la vue principale.
  it("④ KraftstoffEinstieg ohneZurueck : l'écran palette, pas l'ancien, et pas de « Zurück » inerte", () => {
    KF = { laedt: false, anfragen: [frei("a1", 8)], saldo: 0, bewegungen: [] };
    const tank = renderToStaticMarkup(<KraftstoffEinstieg Alt={ALT} ohneZurueck me={{ id: "ma1" }} name="Test" sd={{}} toast={() => {}} />);
    expect(tank).toContain("Erst anfragen,");
    expect(tank).not.toContain("ALTER-BEREICH");
    expect(tank).not.toMatch(/Zurück/);
    const antr = renderToStaticMarkup(<KraftstoffEinstieg Alt={ALT} me={{ id: "ma1" }} name="Test" sd={{}} toast={() => {}} onZurueck={() => {}} />);
    expect(antr).toContain("ALTER-BEREICH");
  });
});
