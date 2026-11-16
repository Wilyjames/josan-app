// P025-F3 (part App.jsx:13595, renvoyée par la revue components) — « Krankmeldung bestätigen? » est toujours une
// boîte de DANGER (`gefahr:true` : tuile et bouton rouges), même quand la confirmation n'a aucune conséquence.
// Attendu : rouge seulement quand la boîte nomme des conséquences (Ist déjà saisis à rouvrir, Schichten touchées) ;
// sinon une confirmation simple. (L'icône 🗑 est l'affaire de src/components/Bestaetigen.jsx — revue components.)
import { describe, it, expect } from "vitest";
import { stueckeNach, jsxAusfuehren } from "./_app.js";

const boxen = () => stueckeNach("frage({", 12, (z) => z.includes('titel:tt("Krankmeldung bestätigen?")'))
  .filter((s) => s.startsWith('{titel:tt("Krankmeldung bestätigen?")'));
const box = (kk, betroffen) => jsxAusfuehren(boxen()[0], {
  tt: (x) => x, a: { name: "Test Person", von: "2026-11-11", bis: "2026-11-11" }, berlinDatum: () => "11.11.2026",
  kk, impK: { betroffen }, krankIstDetails: (k, o) => `${k.length}/${o.auswirkungen.length}`,
});

describe("A.u-app2 · P025-F3 — « Krankmeldung bestätigen? » n'est une boîte de danger qu'avec des conséquences", () => {
  it("une seule boîte, même titre, même bouton", async () => {
    expect(boxen()).toHaveLength(1);
    expect(await box([], [])).toMatchObject({ titel: "Krankmeldung bestätigen?", okLabel: "Ja, bestätigen", text: "Test Person · 11.11.2026" });
  });
  it("aucune conséquence (ni Ist saisi, ni Schicht touchée) : gefahr === false", async () => {
    expect((await box([], [])).gefahr).toBe(false);
    expect((await box([], undefined)).gefahr).toBe(false);
  });
  it("des Ist déjà saisis repasseront à « offen » : gefahr === true", async () => {
    expect((await box([{ key: "x" }], [])).gefahr).toBe(true);
  });
  it("des Schichten sont touchées : gefahr === true", async () => {
    const o = await box([], [{ text: "Mo · Karlsruhe Gbf" }]);
    expect(o.gefahr).toBe(true);
    expect(o.details).toBe("0/1");   // les conséquences restent nommées
  });
});
