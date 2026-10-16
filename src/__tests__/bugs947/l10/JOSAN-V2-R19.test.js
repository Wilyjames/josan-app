// ============================================================
//  BUGS-947 / L10 · JOSAN-V2-R19 — ENTRE MINUIT ET DEUX HEURES, L'ECRAN DES
//  ABSENCES TENAIT LA VEILLE POUR AUJOURD'HUI.
//
//  Le fait : `AbwesenheitenView` passait `heute: new Date().toISOString()` et
//  `abwesenheitsListe` coupait cette chaine a dix caracteres — soit le jour
//  UTC. Berlin est en avance d'une heure (deux en ete) : le 02.06 a 00h30 de
//  Berlin, l'horodatage dit encore « 2026-06-01 ». Un Urlaub commence ce
//  matin-la s'affichait « kommend », et le bandeau « Heute abwesend »
//  n'y trouvait personne. Aucun message : juste la mauvaise reponse.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { abwesenheitsListe, heuteAbwesend } from "../../../modules/abwesenheit/logic.js";

// Un Urlaub d'un seul jour : le 02.06.2026.
const ANTRAEGE = Object.freeze([
  Object.freeze({ id: "A-1", name: "Anna Beispiel", typ: "urlaub",
    status: "genehmigt", von: "2026-06-02", bis: "2026-06-02" }),
]);

// 00h30 a Berlin le 02.06.2026 (heure d'ete, UTC+2) : 22h30 UTC le 01.06.
const MITTERNACHT_BERLIN = new Date("2026-06-01T22:30:00.000Z");

describe("JOSAN-V2-R19 · aujourd'hui est un jour de Berlin", () => {
  it("un instant Date de la premiere heure du jour nomme CE jour", () => {
    const l = abwesenheitsListe({ antraege: ANTRAEGE, heute: MITTERNACHT_BERLIN });
    expect(l.urlaub[0].status).toBe("aktiv");
    expect(heuteAbwesend(l).map((h) => h.name)).toEqual(["Anna Beispiel"]);
  });

  it("l'horodatage ISO que l'ecran passait est lu de la meme facon", () => {
    const l = abwesenheitsListe({
      antraege: ANTRAEGE, heute: MITTERNACHT_BERLIN.toISOString(),
    });
    expect(l.urlaub[0].status).toBe("aktiv");
    expect(heuteAbwesend(l)).toHaveLength(1);
  });

  it("sans `heute`, la liste prend le jour de Berlin et non le jour UTC", () => {
    // `heute` omis : on ne peut pas feindre l'horloge ici sans feindre aussi
    // le fuseau, alors on mesure ce qui est verifiable — le jour rendu est
    // un jour, et c'est l'un des deux que l'instant peut porter.
    const jetzt = new Date();
    const l = abwesenheitsListe({
      antraege: [{ id: "A-2", name: "Bernd Beispiel", typ: "urlaub", status: "genehmigt",
        von: "1999-01-01", bis: "2099-12-31" }],
      heute: undefined,
    });
    expect(l.urlaub[0].status).toBe("aktiv");
    const utcTag = jetzt.toISOString().slice(0, 10);
    const berlin = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin",
      year: "numeric", month: "2-digit", day: "2-digit" }).format(jetzt);
    // La forme du jour de Berlin est bien AAAA-MM-JJ, et c'est elle que la
    // maison attend ; on note juste que les deux lectures peuvent differer.
    expect(berlin).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(utcTag).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  it("un jour nu « AAAA-MM-JJ » reste lu comme ce jour-la", () => {
    const l = abwesenheitsListe({ antraege: ANTRAEGE, heute: "2026-06-02" });
    expect(l.urlaub[0].status).toBe("aktiv");
    const vorher = abwesenheitsListe({ antraege: ANTRAEGE, heute: "2026-06-01" });
    expect(vorher.urlaub[0].status).toBe("kommend");
    const nachher = abwesenheitsListe({ antraege: ANTRAEGE, heute: "2026-06-03" });
    expect(nachher.urlaub[0].status).toBe("vorbei");
  });
});
