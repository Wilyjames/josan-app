// ============================================================
//  Bloc 3 (mission 48) — la trace du changement de statut d'une Schicht :
//  « Le Verlauf doit enregistrer : ancien statut ; nouveau statut ;
//    personne responsable ; date ; heure ; motif. »
//  (Les statuts eux-mêmes restent intacts — Wortlaut 53/54.)
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../storage.js";
import { verlaufListe, setVerlaufAkteur } from "../verlauf.js";
import { schichtStatusSpur } from "../planspur.js";
import { emptyBlock } from "../woche.js";

function mkWeek() {
  const b = emptyBlock();
  b.titles[2] = "Mannheim Rbf";
  b.days[2] = { ...b.days[2], uhrzeit: "06:00-16:00", kunde: "InfraGo" };
  return { tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b] };
}

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); setVerlaufAkteur(null); });

describe("schichtStatusSpur", () => {
  it("ancien→nouveau, responsable+rôle de session, date du jour, motif", async () => {
    setVerlaufAkteur({ name: "le propriétaire", rolle: "einsatzleiter" });
    await schichtStatusSpur({ week: mkWeek(), bi: 0, d: 2,
      alt: "geplant", neu: "Storniert", grund: "Kunde hat abgesagt" });
    const [ev] = await verlaufListe("planung");
    expect(ev.aktion).toBe("schicht_status_geaendert");
    expect([ev.vorher, ev.nachher], "ancien → nouveau").toEqual(["geplant", "Storniert"]);
    expect(ev.akteur, "personne responsable (session)").toBe("le propriétaire");
    expect(ev.rolle).toBe("einsatzleiter");
    expect(ev.ts, "date + heure").toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/);
    expect(ev.grund, "motif").toBe("Kunde hat abgesagt");
    expect(ev.ref.baustelle).toBe("Mannheim Rbf");
    expect(ev.ref.datum, "la date DU JOUR concerné (mercredi)").toBe("2026-07-15");
  });

  it("sans motif ni acteur : la trace vit quand même (System, grund null)", async () => {
    await schichtStatusSpur({ week: mkWeek(), bi: 0, d: 2, alt: "", neu: "Erfolgreich" });
    const [ev] = await verlaufListe("planung");
    expect([ev.vorher, ev.nachher]).toEqual(["geplant", "Erfolgreich"]);
    expect(ev.akteur).toBe("System");
    expect(ev.grund == null).toBe(true);
  });
});
