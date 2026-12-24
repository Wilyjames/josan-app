// JUMEAU-2 (24.12.2026) — dans le catalogue des Abläufe, quatre noms étaient portés par deux ou trois Abläufe (« Übung starten » trois fois) :
// à l'écran on ne savait pas lequel on ouvrait. Chaque Ablauf du catalogue a maintenant son nom à lui.
import { describe, it, expect } from "vitest";
import { katalogHeute } from "../../modules/planspiel1215/host/plan1222/ablaeufe/katalog700.js";
import { katalogLesbar, ablaufName } from "../../modules/planspielFassung/direkt/ablaufNamen.js";

describe("le catalogue des Abläufe : un nom par Ablauf", () => {
  it("aucun nom affiché n'est porté par deux Abläufe", () => {
    const je = new Map();
    for (const a of katalogLesbar(katalogHeute()).ablaeufe) je.set(a.name, [...(je.get(a.name) || []), a.id]);
    expect([...je].filter(([, ids]) => ids.length > 1).map(([n, ids]) => `${n} : ${ids.join(", ")}`)).toEqual([]);
  });
  it("les trois « Demo-Start » et les deux « Übergabe nachbearbeiten (Lager) » disent leur domaine", () => {
    expect(ablaufName("Demo-Start", "fahrgemeinschaft.ablauf.start")).toBe("Übung starten (Fahrgemeinschaften)");
    expect(ablaufName("Demo-Start", "fuhrpark.ablauf.start")).toBe("Übung starten (Fuhrpark)");
    expect(ablaufName("Demo-Start", "unterkunft.ablauf.demo")).toBe("Übung starten (Unterkunft)");
    expect(ablaufName("Übergabe nachbearbeiten (Lager) (chefin)", "material.ablauf.uebergabe_nachsorge.chefin")).toBe("Übergabe nachbearbeiten (Lager, Geschäftsführung)");
    expect(ablaufName("Übergabe nachbearbeiten (Lager)", "material.ablauf.uebergabe_nachsorge")).toBe("Übergabe nachbearbeiten (Lager)");
    expect(ablaufName("Mit der Disposition schreiben", "D1.maTeamB1.dispoFaden")).toBe("Mit der Disposition schreiben (Reiter Team)");
    expect(ablaufName("Offene Anfrage nachfassen (QM)", "D4.audit.qmNachfassen")).toBe("Überfällige Tankanfrage nachfassen (QM, Audit)");
    expect(ablaufName("Demo-Start")).toBe("Übung starten");   // sans identifiant : le mot d'hier
  });
});
