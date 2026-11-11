// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « abwesenheit » — banc de COMPORTEMENT.
//  A3 · une Rückfrage puis un refus : le motif de la RÜCKFRAGE (écrit par la
//  Disposition) était rangé dans `antragGrund`, le champ du texte du Mitarbeiter.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../modules/abwesenheit/repository.js";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  await sSet(ABWESENHEIT_KEY, []);
});

describe("A3 · `antragGrund` ne reçoit que le texte du Mitarbeiter", () => {
  const schreibe = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
  const zeile = async (id) => (await sGet(ABWESENHEIT_KEY, [])).find((x) => x.id === id);

  it("Rückfrage puis refus : le motif de la Rückfrage n'est pas rangé comme texte du MA", async () => {
    await sSet(ABWESENHEIT_KEY, [{ id: "a1", typ: "urlaub", name: "Berta Banc", status: "eingereicht",
      von: "2026-12-01", bis: "2026-12-02" }]);
    await abwesenheitTor.entscheiden({ id: "a1", status: "rueckfrage", grund: "Welche Tage genau?", schreibe });
    await abwesenheitTor.entscheiden({ id: "a1", status: "abgelehnt", grund: "Zu viele im Urlaub", schreibe });
    const a = await zeile("a1");
    expect(a.grund).toBe("Zu viele im Urlaub");
    expect(a.entscheidGrund).toBe("Zu viele im Urlaub");
    expect("antragGrund" in a, "le MA n'a rien écrit : aucun antragGrund").toBe(false);
  });

  it("le texte du MA est toujours gardé au premier motif de décision (FIX-TEAM 09.11, inchangé)", async () => {
    await sSet(ABWESENHEIT_KEY, [{ id: "a2", typ: "sonstiges", name: "Berta Banc", status: "eingereicht",
      grund: "Ich brauche einen Spind" }]);
    await abwesenheitTor.entscheiden({ id: "a2", status: "rueckfrage", grund: "Welcher Standort?", schreibe });
    await abwesenheitTor.entscheiden({ id: "a2", status: "abgelehnt", grund: "Kein Spind frei", schreibe });
    const a = await zeile("a2");
    expect(a.antragGrund).toBe("Ich brauche einen Spind");
    expect(a.entscheidGrund).toBe("Kein Spind frei");
  });
});
