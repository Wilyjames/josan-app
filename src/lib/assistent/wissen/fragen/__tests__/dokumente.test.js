// S1-FRAGEN · Dokumente : une vraie réponse par question, les cases dites respectées, les refus dits. Noms inventés.
import { describe, it, expect } from "vitest";
import { fragenStellen, frageAntworten } from "../index.js";
import { welt } from "./welt.js";

/** La phrase entière voyage avec la question (f.text), comme l'hôte la pose. */
const frag = (t, k = chefin, w = welt()) => { const e = fragenStellen(t, k, w); return e && e.antwort && e.frageStand ? frageAntworten({ ...e.frageStand, verstanden: e.verstanden, text: t }, k, w, new Date(w.jetzt)) : e; };
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const chefin = { drole: "chefin", person: { name: "Muster Chefin" } };

describe("S1-FRAGEN · Dokumente", () => {
  it("dok-f1: je Baustelle fehlend und nicht gemessen getrennt; ohne Baustelle die Woche", () => {
    const e = frag("Welche Dokumente fehlen für Bahnhof Muster?"); expect(e.antwort.kopf).toBe("Bahnhof Muster: 3 Nachweise fehlen oder sind unvollständig."); expect(e.antwort.grenze).toContain("Nicht gemessen: Auftrag und A-Nummer"); expect(text(e)).not.toMatch(/\d{4}-\d{2}-\d{2}/);
    expect(frag("Welche Dokumente fehlen für eine Baustelle?").antwort.kopf).toContain("KW 51");
    expect(frag("Welche Dokumente fehlen für Bahnhof Muster?", { drole: "material", person: { name: "M" } }).refus.code).toBe("kein_recht");
  });
  it("dok-f2: findet am Namen, fragt ohne Namen, sagt was nicht lesbar war", () => {
    const e = frag("Wo liegt der Mietvertrag?"); expect(e.antwort.kopf).toBe("Mietvertrag Transporter.pdf liegt im Datencenter unter « Fahrzeug-Dokumente »."); expect(e.antwort.grenze).toContain("1 Ablage war gerade nicht lesbar");
    expect(frag("Wo liegt ein bestimmtes Dokument?").antwort.rueckfrage).toBe(true);
  });
  it("dok-f3: gestern, und von wem", () => {
    const e = frag("Was wurde gestern geändert, und von wem?"); expect(e.antwort.kopf).toBe("Dienstag, 15.12.2026: 2 Änderungen von Muster Planerin, Muster Fuhrpark."); expect(text(e)).not.toContain("13.12.2026");
  });
  it("dok-f4: nur eine bestätigte Zuordnung beweist", () => {
    expect(frag("Was beweist der Sipo-Schein?").antwort.kopf).toBe("Sipo-Schein.pdf weist nach Person Max Muster, 01.01.2026 bis 20.12.2026.");
    const e = frag("Was beweist der Mietvertrag Transporter?"); expect(e.antwort.kopf).toContain("kein Beweis"); expect(e.antwort.grenze).toContain("nur vorgeschlagen");
    expect(frag("Was beweist der LN Bahnhof Muster?").antwort).toMatchObject({ rueckfrage: true, kopf: "Das passt auf 2 Dokumente. Welches meinst du?" });
  });
  it("dok-f5: eine Abteilung, alle, und nie eine fremde", () => {
    const f = "Welche Dokumentation hat der Fuhrpark?"; expect(frag(f).antwort.kopf).toBe("Fuhrpark hat 2 abgelegte Bücher, das neueste vom 01.12.2026.");
    expect(frag("Welche Dokumentation hat eine Abteilung?").antwort.kopf).toMatch(/^2 von \d+ Abteilungen haben/);
    const e = frag(f, { drole: "material", person: { name: "M" } }); expect(e.antwort.gemessen).toBe(false); expect(text(e)).not.toContain("DOK-2026");
  });
});
