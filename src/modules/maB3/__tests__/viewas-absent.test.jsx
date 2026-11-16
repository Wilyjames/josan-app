// B3 · viewAs (k4) : im Nur-Lesen-Modus ist eine unmögliche Aktion ABWESEND, nicht ausgegraut.
// Mutant : `disabled={nurLesen}` zurück in der Quelle → ROT.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

let MAT = { laedt: false, inventar: [], bewegungen: [], rueckgaben: [] };
let KF = { laedt: false, anfragen: [], saldo: 0, bewegungen: [] };
vi.mock("../../material/hooks.js", () => ({ useMaterial: () => MAT }));
vi.mock("../../material/components/MaterialMaBereich.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/hooks.js", () => ({ useKraftstoff: () => KF, useFahrzeuge: () => ({ fahrzeuge: [], gelesen: true }) }));
vi.mock("../useKaNummern.js", async (orig) => ({ ...(await orig()), default: (a) => a }));
vi.mock("../../kraftstoff/components/KraftstoffAnfrage.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/MeineAnfragen.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/VerbrauchMeineWoche.jsx", () => ({
  useMeineWoche: () => ({ weeksQ: { isLoading: false, isError: false, data: null }, wochen: null, laedt: false, fehler: false, w: null, z: null }),
}));
import MaterialMa from "../MaterialMa.jsx";
import TankMa from "../TankMa.jsx";

const MANN = "Dorian Hellmann"; const ts = new Date(Date.now() - 3 * 864e5).toISOString();
const lampe = { id: "a1", name: "Handlampe", kategorie: "beleuchtung", einheit: "Stück", bestand: 10 };
const mat = (nurLesen) => { MAT = { laedt: false, inventar: [lampe], rueckgaben: [], bewegungen: [
  { id: "b2", artikelId: "a1", typ: "ausgabe", menge: 4, baustelle: "BS-021", empfaenger: MANN, empfaengerId: "ma1", wer: "Lager", uebergabeArt: "depot", notiz: "x", zustand: "einsatzbereit", ts }] };
  return renderToStaticMarkup(<MaterialMa maName={MANN} maId="ma1" weeks={[]} toast={() => {}} nurLesen={nurLesen} />); };
const frei = { id: "a1", status: "angenommen", besonderheit: false, betragFreigegeben: 68.4, transaktion: { betrag: 68.4, gesendetAm: ts }, createdAt: ts, kmBerechnet: 352, hinRueck: true, beleg: { status: "fehlt" }, schichtInfo: { baustelle: "BS-021", uhrzeit: "07:00" } };
const tank = (nurLesen) => { KF = { laedt: false, anfragen: [frei], saldo: 0, bewegungen: [] };
  return renderToStaticMarkup(<TankMa me={{ id: "ma1" }} name="Test" nurLesen={nurLesen} />); };
const quelle = (n) => readFileSync(fileURLToPath(new URL("../" + n, import.meta.url)), "utf8");

describe("viewAs · Aktionen abwesend", () => {
  it("Material nurLesen : kein Scan-Knopf, keine Übergabe-Aktionen ; sonst da", () => {
    const aus = mat(true), an = mat(false);
    for (const t of ["QR-Code scannen", "Alles annehmen", "Nur teilweise", "Ablehnen"]) { expect(aus).not.toContain(t); expect(an).toContain(t); }
  });
  it("Tank nurLesen : keine « Neue Anfrage », kein « Senden » ; sonst da", () => {
    const aus = tank(true), an = tank(false);
    for (const t of ["Neue Anfrage", "Senden"]) { expect(aus).not.toContain(t); expect(an).toContain(t); }
  });
  it("Mutant : disabled={nurLesen} in der Quelle ROT (kein ausgegrautes nurLesen)", () => {
    for (const n of ["MaterialMa.jsx", "TankMa.jsx"]) {
      expect(/disabled=\{[^}]*nurLesen/.test(quelle(n))).toBe(false);
      expect(/disabled=\{[^}]*nurLesen/.test(quelle(n).replace("{!nurLesen && <button", "<button disabled={nurLesen}"))).toBe(true);
    }
  });
});
