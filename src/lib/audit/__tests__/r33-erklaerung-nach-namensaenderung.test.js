// ============================================================
//  R3.3 QM/Audit — die Erklärung eines Mitarbeiters wurde nach einer
//  Namenskorrektur mit „nicht angefragt“ abgelehnt.
//
//  Die Frage trägt `maId` und den Namen zum Zeitpunkt der Frage. Die Sicht
//  des Mitarbeiters (`erklaerungenFuer`) findet sie über die maId — er sieht
//  die Frage. `erklaerungAbgeben` verglich aber nur den NAMEN der Sitzung:
//  wurde der Name in den Stammdaten danach korrigiert („Adel Muster“ →
//  „Adel Mustermann“), konnte er nicht mehr antworten.
//
//  Jetzt (27.10.2026, Etappe 2 Punkt 6: aus der Sitzung): die maId des Mitarbeiters geht mit; trägt die Frage eine maId,
//  entscheidet sie, der Name ist nur der Rückfall. Ein anderer Mitarbeiter
//  bleibt abgewiesen, auch mit dem richtigen Namen.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";
import {
  nichtkonformitaetenRepository as NK, erklaerungenFuer,
} from "../nichtkonformitaeten.js";

const QM = { name: "Gerda Muster", drole: "qm" };

async function frage() {
  setVerlaufAkteur(QM);
  const { nichtkonformitaet: n } = await NK.erfassen({ herkunft: "kontrolle", titel: "Treffpunkt falsch",
    ziel: { art: "baustelle", id: "Musterstadt Hbf", bezeichnung: "Musterstadt Hbf" },
    jetzt: "2026-10-05T08:00:00.000Z" });
  const { erklaerung: e } = await NK.erklaerungAnfordern({ id: n.id, maId: "ma-adel",
    name: "Adel Muster", frage: "Welchen Treffpunkt hast du bekommen?" });
  return { n, e };
}

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

describe("R3.3 · Erklärung nach Namenskorrektur", () => {
  it("der Mitarbeiter sieht die Frage und kann sie beantworten", async () => {
    const { n, e } = await frage();
    const ich = { name: "Adel Mustermann", maId: "ma-adel" };
    expect(erklaerungenFuer(await NK.liste(), ich).map((x) => x.erklaerungId), "Prämisse: er sieht sie")
      .toEqual([e.id]);
    // 27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, Punkt 6) : la maId vient de la SESSION.
    setVerlaufAkteur({ name: ich.name, drole: "mitarbeiter", maId: ich.maId });
    const r = await NK.erklaerungAbgeben({ id: n.id, erklaerungId: e.id, antwort: "Süd.",
      von: ich.name });
    expect(r.refus).toBeUndefined();
  });

  it("ein anderer Mitarbeiter mit dem alten Namen bleibt abgewiesen", async () => {
    const { n, e } = await frage();
    // 27.10.2026 R3.3 Inhaber-Entscheid (Etappe 2, Punkt 6) : la maId vient de la SESSION.
    setVerlaufAkteur({ name: "Adel Muster", drole: "mitarbeiter", maId: "ma-anderer" });
    const r = await NK.erklaerungAbgeben({ id: n.id, erklaerungId: e.id, antwort: "Nicht ich.",
      von: "Adel Muster" });
    expect(r.refus.code).toBe("nicht_angefragt");
  });
});
