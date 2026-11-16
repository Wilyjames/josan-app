// 09.11.2026 · FIX-TEAM — défaut trouvé par APRÈS-A (circuit Antrag MA → Dispo → MA, coord/apres-recette 64b3ad9fc9) :
//  1) le motif d'un refus n'arrivait pas dans Für dich › Gesendet pour Urlaub/Krank/Sonstige/Gespräch : entscheiden le rangeait
//     dans `grund`, Gesendet ne lisait que bearbeitungNotiz / kollegeGrund → « abgelehnt » sans pourquoi ;
//  2) Sonstige : `grund` porte au dépôt le texte du MA ; le motif l'écrasait, le texte était perdu.
//  Correctif (même décision que le lot 12 pour zurueckGrund) : le motif de décision a SON champ `entscheidGrund` ; le texte d'origine
//  passe dans `antragGrund` ; `grund` garde son sens pour ses lecteurs ; Gesendet lit entscheidGrund, jamais `grund`.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../../../lib/storage.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../abwesenheit/repository.js";
import { gesendetKarte } from "../../chat/gesendetAnsicht.js";

const schreibe = async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; };
const antrag = (id, typ, extra = {}) => ({ id, typ, name: "Adem Kılıç", status: "eingereicht", von: "2026-12-14", bis: "2026-12-15", erstellt: "2026-11-09T08:00:00.000Z", ...extra });
const zeile = async (id) => (await sGet(ABWESENHEIT_KEY, [])).find((x) => x.id === id);

beforeEach(async () => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); await sSet(ABWESENHEIT_KEY, []); });

describe("Für dich › Gesendet : le motif du refus arrive, le texte du MA reste", () => {
  for (const typ of ["urlaub", "krank", "gespraech"]) {
    it(`${typ} refusé avec motif → Gesendet le montre`, async () => {
      await sSet(ABWESENHEIT_KEY, [antrag("a1", typ)]);
      const r = await abwesenheitTor.entscheiden({ id: "a1", status: "abgelehnt", grund: "Zu viele Leute im Urlaub", schreibe, jetzt: "2026-11-09T09:00:00.000Z" });
      expect(r.ok).toBe(true);
      const z = await zeile("a1");
      expect(z.entscheidGrund).toBe("Zu viele Leute im Urlaub");
      expect(gesendetKarte(z)).toMatchObject({ abgelehnt: true, grund: "Zu viele Leute im Urlaub" });
    });
  }
  it("sonstige : le texte du MA n'est plus perdu, et ne se lit jamais comme un motif", async () => {
    await sSet(ABWESENHEIT_KEY, [antrag("s1", "sonstige", { grund: "Bitte Arbeitsbescheinigung ausstellen" }), antrag("s2", "sonstige", { grund: "Mein Anliegen" })]);
    await abwesenheitTor.entscheiden({ id: "s1", status: "abgelehnt", grund: "Nicht zuständig", schreibe, jetzt: "2026-11-09T09:00:00.000Z" });
    const z = await zeile("s1");
    expect(z).toMatchObject({ grund: "Nicht zuständig", entscheidGrund: "Nicht zuständig", antragGrund: "Bitte Arbeitsbescheinigung ausstellen" });
    expect(gesendetKarte(z).grund).toBe("Nicht zuständig");
    // refus SANS motif : Gesendet ne prend pas le texte du MA pour un motif
    await abwesenheitTor.entscheiden({ id: "s2", status: "abgelehnt", schreibe, jetzt: "2026-11-09T09:00:00.000Z" });
    expect(gesendetKarte(await zeile("s2")).grund).toBeNull();
  });
});
