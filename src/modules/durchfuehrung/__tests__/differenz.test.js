// ============================================================
//  DURCHFÜHRUNG PAR DIFFÉRENCE — Konzept Optimierung 08.08 §5.1.
//  L'exemple du concept : prévu 8 MA 20:00–05:00, réel 7 MA
//  20:15–04:30 → « Bashar absent, Yasser remplaçant, fin anticipée ».
//  Plus les sept contradictions, qui se MONTRENT sans bloquer.
// ============================================================
import { describe, it, expect } from "vitest";
import { schichtDifferenz, widersprueche } from "../differenz.js";

const P = (name, o = {}) => ({ name, funktion: "100 SI", anwesend: true, ...o });

describe("§5.1 — le diff plan ↔ réel", () => {
  it("rien ne change : wieGeplant — le clic unique du concept", () => {
    const d = schichtDifferenz({
      plan: { von: "20:00", bis: "05:00", personen: [P("Anna"), P("Bernd")] },
      ist: { von: "20:00", bis: "05:00", personen: [P("Anna"), P("Bernd")] } });
    expect(d.wieGeplant).toBe(true);
    expect(d.unterschiede).toEqual([]);
    expect(d.zahlen).toMatchObject({ geplant: 2, anwesend: 2, fehlend: 0, ersatz: 0 });
  });

  it("l'exemple du concept : absent + remplaçant + fin anticipée", () => {
    const d = schichtDifferenz({
      plan: { von: "20:00", bis: "05:00", personen: [P("Bashar"), P("Anna")] },
      ist: { von: "20:15", bis: "04:30",
        personen: [P("Bashar", { anwesend: false, grund: "krank" }), P("Anna"), P("Yasser")] } });
    expect(d.wieGeplant).toBe(false);
    const arten = d.unterschiede.map((u) => u.art);
    expect(arten).toContain("abwesend");
    expect(arten).toContain("ersatz");
    expect(arten).toContain("zeit");
    expect(d.unterschiede.find((u) => u.art === "abwesend").text).toContain("krank");
    expect(d.unterschiede.find((u) => u.art === "ersatz").text).toContain("Yasser");
    expect(d.zahlen).toMatchObject({ geplant: 2, anwesend: 2, fehlend: 1, ersatz: 1 });
  });

  it("une fonction ou un horaire personnel changé se dit, nommément", () => {
    const d = schichtDifferenz({
      plan: { personen: [P("Anna", { funktion: "100 SI", von: "07:00", bis: "15:00" })] },
      ist: { personen: [P("Anna", { funktion: "250 BE", von: "07:00", bis: "17:00" })] } });
    expect(d.unterschiede.find((u) => u.art === "funktion").text).toContain("100 SI → 250 BE");
    expect(d.unterschiede.find((u) => u.art === "zeit_person").text).toContain("17:00");
  });

  it("le véhicule réellement pris compte comme différence", () => {
    const d = schichtDifferenz({
      plan: { fahrzeug: "DA-AB 1070", personen: [P("Anna")] },
      ist: { fahrzeug: "HP-EF 5", personen: [P("Anna")] } });
    expect(d.unterschiede.find((u) => u.art === "fahrzeug").text).toContain("DA-AB 1070 → HP-EF 5");
  });

  it("des champs réels non saisis ne fabriquent pas de fausses différences", () => {
    const d = schichtDifferenz({
      plan: { von: "07:00", bis: "15:00", fahrzeug: "DA-AB 1070", personen: [P("Anna")] },
      ist: { personen: [P("Anna")] } });
    expect(d.wieGeplant, "rien saisi = rien de différent").toBe(true);
  });
});

describe("§5.1 — les sept contradictions", () => {
  it("① absent MAIS des heures saisies", () => {
    const w = widersprueche({ plan: { personen: [P("Anna")] },
      ist: { personen: [P("Anna", { anwesend: false, von: "07:00", bis: "15:00" })] } });
    expect(w.map((x) => x.typ)).toContain("abwesend_mit_zeit");
  });
  it("② présent mais jamais planifié", () => {
    const w = widersprueche({ plan: { personen: [P("Anna")] },
      ist: { personen: [P("Anna"), P("Fremder")] } });
    expect(w.find((x) => x.typ === "nicht_geplant").wer).toBe("Fremder");
  });
  it("③ fonction sans Schein valide — signalée par l'appelant", () => {
    const w = widersprueche({ plan: { personen: [P("Anna", { funktion: "100 SI" })] },
      ist: { personen: [P("Anna", { funktion: "400 ATWS B", funktionUnmoeglich: true })] } });
    expect(w.map((x) => x.typ)).toContain("funktion_unmoeglich");
  });
  it("④ véhicule différent → Fuhrpark et Kraftstoff à vérifier", () => {
    const w = widersprueche({ plan: { fahrzeug: "A", personen: [P("Anna")] },
      ist: { fahrzeug: "B", personen: [P("Anna")] } });
    expect(w.find((x) => x.typ === "fahrzeug_abweichend").text).toContain("Kraftstoff");
  });
  it("⑤ fin avant début — sauf service de nuit déclaré", () => {
    const w = widersprueche({ ist: { von: "15:00", bis: "07:00", personen: [P("A")] } });
    expect(w.map((x) => x.typ)).toContain("ende_vor_beginn");
    const nacht = widersprueche({ ist: { von: "20:00", bis: "05:00", nachtschicht: true, personen: [P("A")] } });
    expect(nacht.map((x) => x.typ)).not.toContain("ende_vor_beginn");
  });
  it("⑥ Ausfallschicht avec activité complète", () => {
    const w = widersprueche({ status: "Ausfallschicht bezahlt",
      ist: { von: "07:00", bis: "15:00", personen: [P("Anna"), P("Bernd")] } });
    expect(w.find((x) => x.typ === "ausfall_mit_aktivitaet").text).toContain("2 Mitarbeiter");
  });
  it("⑦ Erfolgreich sans personne présente", () => {
    const w = widersprueche({ status: "Erfolgreich",
      ist: { personen: [P("Anna", { anwesend: false })] } });
    expect(w.map((x) => x.typ)).toContain("erfolg_ohne_personal");
  });
  it("une Schicht cohérente ne produit AUCUNE contradiction", () => {
    expect(widersprueche({ status: "Erfolgreich",
      plan: { von: "07:00", bis: "15:00", fahrzeug: "A", personen: [P("Anna")] },
      ist: { von: "07:00", bis: "15:00", fahrzeug: "A", personen: [P("Anna")] } })).toEqual([]);
  });
});
