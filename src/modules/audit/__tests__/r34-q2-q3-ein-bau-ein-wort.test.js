// ============================================================
//  R34 · Q2′ / Q3′ (Retest 3.4, Audit-Mappe).
//   Q2′ — « A999001 · ECRAN-TEST Mannheim » ET « ECRAN-TEST Mannheim ·
//         ECRAN-TEST Mannheim » : le même chantier, une fois par le projet,
//         une fois par le plan sans A-Nummer. Une seule ligne.
//   Q3′ — « Abweichungen, Maßnahmen und Wirksamkeit: fehlt » alors que la NK
//         a sa mesure : il ne manque que l'efficacité, le mot doit le dire.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { baustellenAusWochen, mappeBaustellen, mappeZusammenfuehren, wochenBefunde } from "../mappeQuellen.js";

const NAME = "ECRAN-TEST Mannheim";
function woche() {
  const b = emptyBlock();
  b.titles[0] = NAME;
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "DB InfraGO" };   // pas d'ANR au plan
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[0] = { funktion: "100", gemeldet: "M01 Jonas Weber", abgerechnet: "", auto: "" };
  return { tag: "2026-10-26", monday: new Date("2026-10-26T12:00:00.000Z"), blocks: [b] };
}
const PROJEKTE = [{ aNummer: "A999001", name: NAME, kunde: "DB InfraGO", von: null, bis: null }];

describe("R34 · Q2′ — un chantier, une ligne", () => {
  it("le plan sans A-Nummer rejoint le projet du même nom", () => {
    const liste = mappeBaustellen(PROJEKTE, baustellenAusWochen([woche()]));
    expect(liste.map((b) => b.aNummer)).toEqual(["A999001"]);
    expect(liste[0].planSchluessel).toEqual([NAME]);
  });

  it("une Mappe déjà enregistrée avec les deux lignes n'en montre plus qu'une", () => {
    const baustellen = mappeBaustellen(PROJEKTE, baustellenAusWochen([woche()]));
    const gewaehlt = [{ aNummer: "A999001", name: NAME }, { aNummer: NAME, name: NAME }];
    const z = mappeZusammenfuehren(gewaehlt, baustellen);
    expect(z.map((b) => b.aNummer)).toEqual(["A999001"]);
    expect(z[0].planSchluessel).toEqual([NAME]);
  });

  it("les jours du plan se mesurent sous le projet", () => {
    const w = wochenBefunde({ aNummer: "A999001", planSchluessel: [NAME], weeks: [woche()], lnState: {}, stichtag: "2026-11-30" });
    expect(w.leistungsnachweis_hinweis).toMatch(/1 von 1/);
  });
});

describe("R34 · Q3′ — le mot dit ce qui manque", () => {
  const nk = (extra) => ({ id: "nk-1", titel: "Absperrung", ziel: { art: "baustelle", id: NAME },
    sofortmassnahme: "abgesperrt", ...extra });
  const mess = (nks) => wochenBefunde({ aNummer: NAME, weeks: [woche()], nks, stichtag: "2026-11-30" });

  it("mesure posée et déclarée faite, efficacité non vérifiée → « Wirksamkeit nicht geprüft »", () => {
    const w = mess([nk({ massnahmen: [{ id: "m1", text: "Bake", gemeldetAm: "2026-10-27T10:00:00Z" }] })]);
    expect(w.abweichungen).toBe("fehlt");
    expect(w.abweichungen_kurz).toBe("Wirksamkeit nicht geprüft");
    expect(w.abweichungen_hinweis).toMatch(/^Wirksamkeit nicht geprüft/);
  });

  it("sans mesure → « Maßnahme fehlt » ; rien d'ouvert → aucun mot imposé", () => {
    expect(mess([nk({})]).abweichungen_kurz).toBe("Maßnahme fehlt");
    expect(mess([]).abweichungen_kurz).toBeNull();
  });
});

import fs from "node:fs";
import path from "node:path";
describe("R34 · Q3′ — l'écran porte le mot mesuré", () => {
  it("la pastille du maillon reçoit `kurz`, et la Mappe passe par la fusion", () => {
    const src = fs.readFileSync(path.resolve("src/modules/audit/components/AuditMappe.jsx"), "utf8");
    expect(src).toContain("<Stand stand={g.stand} kurz={g.kurz}");
    expect(src).toContain("mappeZusammenfuehren(mappe.baustellen, baustellen)");
  });
});
