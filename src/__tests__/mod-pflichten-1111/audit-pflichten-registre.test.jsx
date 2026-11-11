// ============================================================
//  AUDIT DU DOMAINE « pflichten » — 11.11.2026.
//
//  Chaque `describe` est UNE faute trouvée en lisant puis en faisant tourner
//  `src/lib/pflichten/` et `src/modules/pflichten/`. Ce sont des bancs de
//  COMPORTEMENT : on appelle la porte publique ou on rend l'écran, et on lit
//  ce qui sort. Les mondes sont inventés (« Anna Muster », « Schein Beispiel »).
// ============================================================
import process from "node:process";
import { describe, it, expect, vi, afterEach } from "vitest";
import { pflichtenFuer, PFLICHT_ART } from "../../lib/pflichten/index.js";

const JETZT = new Date("2026-10-01T08:00:00");
const PERSON = { art: "person", id: "ma-muster", name: "Anna Muster" };
const TYP = { id: "typ-muster", name: "Schein Beispiel", kategorie: "schein", pflicht: true };

afterEach(() => { vi.restoreAllMocks(); });

describe("A3 · la Frist d'une obligation n'est pas celle d'un vieil exemplaire", () => {
  const lire = (maDokumente) => pflichtenFuer({ objekt: PERSON, jetzt: JETZT,
    quellen: { dokumentTypen: [TYP], maDokumente, funktionen: [] } }).pflichten[0];

  it("un exemplaire périmé + un exemplaire SANS échéance : aucune Frist (le second ne s'échoit pas)", () => {
    const p = lire([
      { id: "alt", typId: TYP.id, ablaufAm: "2024-01-01", createdAt: "2020-01-01" },
      { id: "neu", typId: TYP.id, createdAt: "2020-01-01" },
    ]);
    expect(p.blockierend).toBe(false);          // le neuf couvre
    expect(p.frist).toBeNull();                 // …et l'écran ne dit plus « Frist: 2024 »
  });

  it("une pièce déclarée invalide ne date pas l'obligation", () => {
    const p = lire([
      { id: "gut", typId: TYP.id, ablaufAm: "2027-03-31", createdAt: "2020-01-01" },
      { id: "schlecht", typId: TYP.id, ablaufAm: "2030-12-31", createdAt: "2020-01-01",
        pruefung: { status: "ungueltig", grund: "Kopie unlesbar" } },
    ]);
    expect(p.frist).toEqual({ am: "2027-03-31", grund: "ablauf_am" });
  });

  it("TÉMOIN : deux exemplaires datés rendent toujours le plus lointain", () => {
    const p = lire([
      { id: "a", typId: TYP.id, ablaufAm: "2026-12-31", createdAt: "2020-01-01" },
      { id: "b", typId: TYP.id, ablaufAm: "2027-06-30", createdAt: "2020-01-01" },
    ]);
    expect(p.frist).toEqual({ am: "2027-06-30", grund: "ablauf_am" });
  });
});

describe("A6 · sans période, le jour jugé est celui de Berlin, pas celui de la machine", () => {
  // 08.10.2026 00:10 UTC = 02:10 à Berlin (le 08), 20:10 à New York (le 07).
  const jetzt = new Date("2026-10-08T00:10:00Z");
  const lire = () => pflichtenFuer({ objekt: PERSON, taetigkeit: "100", jetzt, quellen: {
    unterweisungen: [{ id: "u1", titel: "Unterweisung Beispiel", ablaufAm: "2026-10-07" }],
    qualis: [{ maId: PERSON.id, name: "SIPO Beispiel", ablauf: "2026-10-07" }],
  } }).pflichten;

  it("sur un appareil réglé ailleurs, la ligne juge au jour qu'elle ANNONCE", () => {
    const alt = process.env.TZ;
    process.env.TZ = "America/New_York";
    try {
      expect(new Date(jetzt).getDate()).toBe(7);   // la machine est bien encore la veille
      const [q, u] = lire();
      expect(q.art).toBe(PFLICHT_ART.QUALIFIKATION);
      expect(u.umfang.stichtag).toBe("2026-10-08");
      expect(u.nachweisVerlangt.stand).toBe("abgelaufen");   // échue le 07, jugée le 08
      expect(q.umfang.stichtag).toBe("2026-10-08");
      expect(q.nachweisVerlangt.stand).toBe("abgelaufen");
    } finally { process.env.TZ = alt; }
  });

  it("TÉMOIN : à Berlin le résultat est le même", () => {
    const [q, u] = lire();
    expect(u.nachweisVerlangt.stand).toBe("abgelaufen");
    expect(q.nachweisVerlangt.stand).toBe("abgelaufen");
  });
});
