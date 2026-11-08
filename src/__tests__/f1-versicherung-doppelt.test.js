// AUDIT-KOSTEN F1 — la même prime d'assurance compte deux fois (contrat + Kfz-Kosten « Versicherung »).
// La déduplication de statistik/hooks.js:70 lit `kfzKosten[].versicherungId`, que
// fuhrpark/repository.js#kfzKostenSpeichern (felder l.~718) ne persiste jamais.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../lib/storage.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../modules/fuhrpark/repository.js";
import { kostenAusFuhrpark } from "../modules/statistik/hooks.js";

const RECHT = { rolle: "fuhrpark" };
beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  await sSet(FUHRPARK_KEY, { fahrzeuge: [{ id: "fz-1", kennzeichen: "XX-1", typ: "auto" }],
    zuordnungen: [], ereignisse: [], kfzKosten: [], protokolle: [], dokumente: [], fahrzeugAnfragen: [], einstellungen: {},
    versicherungen: [{ id: "v1", fahrzeugId: "fz-1", versicherungsnummer: "P-1", von: "2026-03-01", bis: "2026-03-31", beitrag: 600, status: "aktiv" }] });
});

describe("F1 Versicherung comptée deux fois", () => {
  it("la prime payée, saisie en Kfz-Kosten liée au contrat, ne doit compter qu'une fois", async () => {
    await fuhrparkRepository.kfzKostenSpeichern({ art: "versicherung", fahrzeugId: "fz-1", betrag: 600,
      datum: "2026-03-05", bezeichnung: "Prämie P-1", versicherungId: "v1", ...RECHT });
    const fp = await sGet(FUHRPARK_KEY, {});
    expect(fp.kfzKosten[0].versicherungId, "ROUGE : le lien au contrat est jeté à l'écriture").toBe("v1");
    const summe = kostenAusFuhrpark(fp).reduce((s, p) => s + p.betrag, 0);
    expect(summe, "ROUGE : 1200 € au lieu de 600 €").toBe(600);
  });
});
