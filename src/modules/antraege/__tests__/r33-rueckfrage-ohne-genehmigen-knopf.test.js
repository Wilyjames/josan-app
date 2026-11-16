// R3.3 — Sonstige Anträge: auf einer Karte in „Rückfrage“ stand „✓ Genehmigen“,
// der Klick endete immer im Fehler-Toast (Rückfrage → Genehmigt ist kein
// erlaubter Übergang). Und der Wartehinweis nannte für den Vorschuss
// „Geschäftsführung / Teamleiter“ — entscheiden dürfen GF und Lohn.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { ANTRAG_UEBERGANG } from "../timeline.js";
import { zustaendigFuer } from "../logic.js";

const SRC = readFileSync(new URL("../components/SonstigeAntraegeBereich.jsx", import.meta.url), "utf8");

describe("R3.3 Entscheidungsknöpfe folgen den erlaubten Übergängen", () => {
  it("Rückfrage → Genehmigt ist nicht vorgesehen", () => {
    expect(ANTRAG_UEBERGANG.rueckfrage).not.toContain("genehmigt");
  });
  it("der Knopf „Genehmigen“ erscheint nur, wenn der Übergang erlaubt ist", () => {
    const i = SRC.indexOf('onClick={() => wrap("genehmigt")}');
    expect(i).toBeGreaterThan(0);
    const davor = SRC.slice(Math.max(0, i - 400), i);
    expect(davor).toContain('ANTRAG_UEBERGANG[a.status].includes("genehmigt") &&');
  });
  it("der Wartehinweis nennt die zuständigen Profile, nicht den Teamleiter", () => {
    expect(SRC).not.toContain("Entscheidung: Geschäftsführung / Teamleiter");
    expect(SRC).not.toContain("treffen Geschäftsführung oder Teamleiter");
    expect(SRC).toContain('{tt("Entscheidung")}: {zustaendigFuer(a.typ).map(rolleLabel).join(" / ")}');
    expect(zustaendigFuer("vorschuss")).toEqual(["chefin", "lohn"]);
  });
});
