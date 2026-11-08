// B3 · MaterialMa : l'écran converti lit les données réelles (useMaterial), pas la démo de la maquette.
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

let MAT = { laedt: false, inventar: [], bewegungen: [], rueckgaben: [] };
vi.mock("../../material/hooks.js", () => ({ useMaterial: () => MAT }));
vi.mock("../../material/components/MaterialMaBereich.jsx", () => ({ default: () => null }));

import MaterialMa from "../MaterialMa.jsx";

const MANN = "Dorian Hellmann";
const ts = new Date(Date.now() - 3 * 864e5).toISOString();
const lampe = { id: "a1", name: "Handlampe", kategorie: "beleuchtung", einheit: "Stück", bestand: 10 };
const html = () => renderToStaticMarkup(<MaterialMa maName={MANN} maId="ma1" weeks={[]} toast={() => {}} />);

describe("MaterialMa", () => {
  it("sans donnée : aucun texte de démo de la maquette, compteurs à 0", () => {
    MAT = { laedt: false, inventar: [], bewegungen: [], rueckgaben: [] };
    const h = html();
    for (const demo of ["Absperrbake", "Handlampe", "M-4F7K2Q", "Kabeltrommel", "Lager Süd"]) expect(h).not.toContain(demo);
    expect(h).toContain("Mein Material");
    expect(h).toContain("Teile bei dir");
  });
  it("2 Handlampen mitgenommen : carte « Noch bei mir (1) », 2 Teile, 1 Baustelle, une ligne de Verlauf", () => {
    MAT = { laedt: false, inventar: [lampe], rueckgaben: [],
      bewegungen: [{ id: "b1", artikelId: "a1", typ: "ausgabe", menge: 2, baustelle: "BS-014", empfaenger: MANN, empfaengerId: "ma1", wer: MANN, ts }] };
    const h = html();
    expect(h).toContain("Noch bei mir (1)");
    expect(h).toContain("Handlampe");
    expect(h).toContain("2 Stück");
    expect(h).toContain("BS-014");
    expect(h).toContain("Mein Verlauf (1)");
    expect(h).toContain("mitgenommen");
    expect(h).not.toContain("Übergabe am Einsatzort");
  });
  it("une remise au dépôt non confirmée : carte « Übergabe am Einsatzort bestätigen (1) » avec la note du Lager", () => {
    MAT = { laedt: false, inventar: [lampe], rueckgaben: [],
      bewegungen: [{ id: "b2", artikelId: "a1", typ: "ausgabe", menge: 4, baustelle: "BS-021", empfaenger: MANN, empfaengerId: "ma1", wer: "Lager", uebergabeArt: "depot", notiz: "Liegt am Tor", zustand: "einsatzbereit", ts }] };
    const h = html();
    expect(h).toContain("Übergabe am Einsatzort bestätigen (1)");
    expect(h).toContain("Liegt am Tor");
    expect(h).toContain("Handlampe · 4 Stück");
    expect(h).not.toContain("Liegen auf LKW 7");
  });
  it("MT-04 côté MA : date de retour et enlèvement demandé posés sur la sortie → puces « zurück bis » et « Abholung angefragt »", () => {
    MAT = { laedt: false, inventar: [lampe], rueckgaben: [],
      bewegungen: [{ id: "b3", artikelId: "a1", typ: "ausgabe", menge: 2, baustelle: "BS-014", empfaenger: MANN, empfaengerId: "ma1", wer: MANN, ts,
        rueckgabeBis: "2026-11-13T12:00:00Z", abholungAngefragt: true }] };
    const h = html();
    expect(h).toContain("zurück bis Fr., 13.11.");
    expect(h).toContain("Abholung angefragt");
  });
  it("n°310 ⑨ : avec photo, « Alles annehmen » est grisé tant que la photo n'a pas été ouverte ; sans photo, pas de bouton photo", () => {
    const b = (fotoId) => ({ id: "b9", artikelId: "a1", typ: "ausgabe", menge: 4, baustelle: "BS-021", empfaenger: MANN, empfaengerId: "ma1", wer: "Lager", uebergabeArt: "depot", zustand: "einsatzbereit", ts, ...(fotoId ? { fotoId } : {}) });
    MAT = { laedt: false, inventar: [lampe], rueckgaben: [], bewegungen: [b("f1")] };
    const mit = html();
    expect(mit).toContain("Foto des Ablageorts ansehen (zuerst öffnen)");
    expect(mit).toMatch(/<button[^>]*disabled=""[^>]*data-v="b9\|all"|<button[^>]*data-v="b9\|all"[^>]*disabled=""/);
    MAT = { laedt: false, inventar: [lampe], rueckgaben: [], bewegungen: [b(null)] };
    const ohne = html();
    expect(ohne).not.toContain("zuerst öffnen");
    expect(ohne).toContain("Bestätige den Empfang erst danach.");
    expect(ohne).not.toMatch(/data-v="b9\|all"[^>]*disabled=""/);
  });
  it("M12 · « Noch bei mir » suit material.png : Handlampe, Signalhorn, Funkgerät, Absperrgitter ; Beleuchtung / Warnmittel / Kommunikation ; BS ; zurück bis", () => {
    const inv = [
      { id: "x1", name: "Handlampe", kategorie: "werkzeug", gruppe: "Beleuchtung", einheit: "Stück", bestand: 9 },
      { id: "x2", name: "Signalhorn", kategorie: "signalmittel", gruppe: "Warnmittel", einheit: "Stück", bestand: 9 },
      { id: "x3", name: "Funkgerät", kategorie: "sonstiges", gruppe: "Kommunikation", einheit: "Stück", bestand: 9 },
      { id: "x4", name: "Absperrgitter", kategorie: "absperrung", gruppe: "Absperrung", einheit: "Stück", bestand: 9 }];
    const aus = (id, menge, bs, extra = {}) => ({ id: "m" + id, artikelId: id, typ: "ausgabe", menge, baustelle: bs, empfaenger: MANN, empfaengerId: "ma1", wer: MANN, ts, ...extra });
    const folge = [aus("x1", 2, "BS-014"), aus("x2", 1, "BS-014"), aus("x3", 1, "BS-014"), aus("x4", 4, "BS-007", { rueckgabeBis: "2026-11-13T12:00:00Z" })];
    MAT = { laedt: false, inventar: inv, rueckgaben: [], bewegungen: folge };
    const h = html(); const pos = (t) => h.indexOf(t);
    expect(pos("Handlampe")).toBeGreaterThan(-1);
    expect(pos("Handlampe")).toBeLessThan(pos("Signalhorn"));
    expect(pos("Signalhorn")).toBeLessThan(pos("Funkgerät"));
    expect(pos("Funkgerät")).toBeLessThan(pos("Absperrgitter"));
    for (const t of ["Beleuchtung · 2 Stück", "Warnmittel · 1 Stück", "Kommunikation · 1 Stück", "Absperrung · 4 Stück", "BS-007", "zurück bis Fr., 13.11."]) expect(h, t).toContain(t);
    // Gegenprobe 1 : die Reihenfolge folgt der Zuordnung — umgekehrte Ausgaben, umgekehrte Karten
    MAT = { ...MAT, bewegungen: [...folge].reverse() };
    const r = html();
    expect(r.indexOf("Absperrgitter")).toBeLessThan(r.indexOf("Handlampe"));
    // Gegenprobe 2 : ohne gruppe fehlt die Bildzeile « Beleuchtung · 2 Stück » (ROT, wenn die Karte die Gruppe nicht läse)
    MAT = { laedt: false, inventar: inv.map((a) => { const k = { ...a }; delete k.gruppe; return k; }), rueckgaben: [], bewegungen: folge };
    expect(html()).not.toContain("Beleuchtung · 2 Stück");
  });
});
