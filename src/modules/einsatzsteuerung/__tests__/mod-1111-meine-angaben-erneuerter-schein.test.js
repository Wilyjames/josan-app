// ============================================================
//  11.11.2026 · AUDIT einsatzsteuerung — F6. « MEINE ANGABEN » REPROCHAIT UN
//  SCHEIN RENOUVELÉ. Règle du 27.10 (`expiredCerts`) : un titre renouvelé
//  s'AJOUTE, et l'ancien, échu, ne dit plus « abgelaufen » quand un titre du
//  même nom est valide. `meineAngaben` ne la connaissait pas : la fiche
//  restait « unvollständig » pour toujours.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { planungsKontext, meineAngaben, expiredCerts, HINWEIS } from "../logic.js";

const ma = { id: "m1", name: "Anna Muster", start: "10115 Berlin" };
const heute = new Date(2026, 10, 10);
const zert = (qualis) => meineAngaben(planungsKontext({ stammdaten: { mitarbeiter: [ma] }, qualis }), ma, { heute })
  .luecken.filter((l) => l.code === HINWEIS.ZERTIFIKAT).map((l) => l.text);

describe("Meine Angaben — un Schein renouvelé n'est plus une lacune", () => {
  it("ancien échu + nouveau valide du même nom : aucune lacune, comme expiredCerts", () => {
    const q = [{ maId: "m1", name: "SKT-Schein", ablauf: "2026-05-01" }, { maId: "m1", name: "skt-schein ", ablauf: "2028-05-01" }];
    expect(expiredCerts(q, ma.name, heute, "m1")).toEqual([]);
    expect(zert(q)).toEqual([]);
  });
  it("échu sans renouvellement : la lacune reste (témoin), et un autre titre valide ne la couvre pas", () => {
    expect(zert([{ maId: "m1", name: "SKT-Schein", ablauf: "2026-05-01" }])).toEqual(["SKT-Schein"]);
    expect(zert([{ maId: "m1", name: "SKT-Schein", ablauf: "2026-05-01" }, { maId: "m1", name: "Erste Hilfe", ablauf: "2028-05-01" }])).toEqual(["SKT-Schein"]);
  });
});
