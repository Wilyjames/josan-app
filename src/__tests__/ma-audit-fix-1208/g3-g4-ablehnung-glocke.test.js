// ============================================================
//  ma-audit-fix-1208 · G3 + G4 — LE REFUS D'UN ANTRAG (décision au bureau, App.jsx, après `abwesenheitWirkung`).
//   · G3 : un Antrag ABGELEHNT n'envoyait ni cloche ni push au Mitarbeiter (seulement le message du chat) ;
//     les autres décisions sonnent par wirkung.js (`antrag_entschieden`, ma:<id>, ziel {tab:"antr"}).
//   · G4 : le destinataire était cherché par le NOM (maByName) — deux fiches au même nom, ou une fiche
//     renommée : le refus partait chez l'autre, ou nulle part. Attendu : par maId d'abord (maVonAntrag).
//  Le bloc d'App.jsx est exécuté tel qu'il est écrit. ROUGE sur c7856fce90, VERT après correctif.
//  Données inventées.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { ausschnitt, auswerten } from "./_appQuelle.js";
import { maVonAntrag } from "../../modules/abwesenheit/wirkung.js";
import { maByName } from "../../lib/lohn.js";
import { nachrichtEinfuegen } from "../../modules/abwesenheit/wirkung.js";

const BLOCK = ausschnitt('if(status==="abgelehnt"&&a){', "\n    // CORRECTION 25.07");

function lauf({ a, mitarbeiter }) {
  const msgs = [];
  const d = {
    status: "abgelehnt", a, grund: "Zu viele im Urlaub", tor: { antraege: [{ ...a, status: "abgelehnt", entschieden: "2026-12-08T09:00:00Z" }] },
    data: { stammdaten: { mitarbeiter } }, msgs: [],
    setMsgs: vi.fn((f) => { msgs.push(...f([]).slice(-1)); return true; }),
    maByName, maVonAntrag, nachrichtEinfuegen, ttFor: (_l, x) => x,
    notificationsRepository: { sende: vi.fn(async () => true) },
  };
  auswerten("(() => { " + BLOCK + " })()", d);
  return { d, msgs };
}
const LISTE = [{ id: "ma-1", name: "Test Eins" }, { id: "ma-2", name: "Test Eins" }, { id: "ma-3", name: "Neuer Name" }];

describe("G3 — le refus sonne chez le demandeur", () => {
  it("une cloche antrag_entschieden, wichtig, vers ma:<id>, vers l'onglet Anträge", async () => {
    const { d, msgs } = lauf({ a: { id: "a1", typ: "urlaub", name: "Neuer Name", maId: "ma-3", von: "2026-12-20", bis: "2026-12-23" }, mitarbeiter: LISTE });
    await Promise.resolve();
    expect(msgs).toHaveLength(1);
    expect(d.notificationsRepository.sende).toHaveBeenCalledTimes(1);
    expect(d.notificationsRepository.sende.mock.calls[0][0]).toMatchObject({ an: "ma:ma-3", typ: "antrag_entschieden", prioritaet: "wichtig", id: msgs[0].id, ziel: { tab: "antr" } });
  });
});

describe("G4 — le destinataire se trouve par maId d'abord", () => {
  it("deux fiches au même nom : le message va à la fiche de l'Antrag (maId), pas à la première du nom", async () => {
    const { msgs, d } = lauf({ a: { id: "a2", typ: "urlaub", name: "Test Eins", maId: "ma-2", von: "2026-12-20" }, mitarbeiter: LISTE });
    expect(msgs[0].maId).toBe("ma-2");
    expect(d.notificationsRepository.sende.mock.calls[0][0].an).toBe("ma:ma-2");
  });
  it("fiche renommée (le nom de l'Antrag n'existe plus) : retrouvée par maId", () => {
    const { msgs } = lauf({ a: { id: "a3", typ: "urlaub", name: "Alter Name", maId: "ma-3", von: "2026-12-20" }, mitarbeiter: LISTE });
    expect(msgs).toHaveLength(1); expect(msgs[0].maId).toBe("ma-3");
  });
  it("Antrag sans maId : repli sur le nom, comme avant", () => {
    const { msgs } = lauf({ a: { id: "a4", typ: "urlaub", name: "Neuer Name", von: "2026-12-20" }, mitarbeiter: LISTE });
    expect(msgs[0].maId).toBe("ma-3");
  });
});
