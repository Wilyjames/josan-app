// 09.10.2026 · la cloche gardait l'ancienne date d'un document prolongé.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { veralteteAblaufMeldungen } from "../logic.js";

const DOCS = [
  { id: "d1", mitarbeiterId: "saad", ablaufAm: "2026-12-31" },          // prolongé ce soir (était 2026-11-07)
  { id: "d2", mitarbeiterId: "yasar", ablaufAm: "2026-11-03" },         // inchangé
  { id: "d3", mitarbeiterId: "x", ablaufAm: "2026-10-20", deletedAt: "2026-10-09T18:00:00Z" },
];

describe("un avis « Dokument läuft ab » suit la date de son document", () => {
  it("retire l'avis dont la date a changé, ou dont le document a disparu, au bureau et chez le porteur", () => {
    const ids = ["dok-ablauf:d1:2026-11-07:30", "dok-ablauf:d2:2026-11-03:30", "dok-ablauf:d3:2026-10-20:14",
      "dok-ablauf:d9:2026-10-01:abgelaufen", "tuev:abc", "dok-ablauf-ma:d2:2026-11-03:30"];
    const weg = veralteteAblaufMeldungen(ids, DOCS);
    expect(weg.map((w) => w.id)).toEqual(["dok-ablauf:d1:2026-11-07:30", "dok-ablauf:d3:2026-10-20:14", "dok-ablauf:d9:2026-10-01:abgelaufen"]);
    expect(weg[0]).toEqual({ id: "dok-ablauf:d1:2026-11-07:30", maId: "dok-ablauf-ma:d1:2026-11-07:30", mitarbeiterId: "saad" });
  });
  it("la porte qui pose les avis retire d'abord les avis périmés", () => {
    const repo = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
    const i = repo.indexOf("async dokumentAblaufMelden(");
    const body = repo.slice(i, repo.indexOf("async einsatzFreigaben(", i));
    // droits-fuites B2 tour 2 : 3e argument { unbekanntBleibt } — une pièce invisible au profil ne retire pas sa cloche
    expect(body).toMatch(/veralteteAblaufMeldungen\(schonDa, S\.maDokumente(, \{ unbekanntBleibt: medizinVerdeckt\(\) \})?\)/);
    expect(body).toMatch(/inPaketen\(veraltet\.map\(\(v\) => v\.maId\), "Mitarbeiter"\)/);
    expect(body).toMatch(/ids\.slice\(i, i \+ 50\)/);
  });
});
