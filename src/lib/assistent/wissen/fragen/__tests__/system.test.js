// S1-FRAGEN · System : une vraie réponse par question, les cases dites respectées, les refus dits. Noms inventés.
import { describe, it, expect } from "vitest";
import { fragenStellen, frageAntworten } from "../index.js";
import { welt } from "./welt.js";

/** La phrase entière voyage avec la question (f.text), comme l'hôte la pose. */
const frag = (t, k = master, w = welt()) => { const e = fragenStellen(t, k, w); return e && e.antwort && e.frageStand ? frageAntworten({ ...e.frageStand, verstanden: e.verstanden, text: t }, k, w, new Date(w.jetzt)) : e; };
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const mit = (name, wert) => { const w = welt(); const alt = w.fragen; w.fragen = new Proxy({}, { get: (_, k) => (String(k).split("|")[0] === name ? { wert, stand: new Date("2026-12-16T09:59:50").toISOString() } : alt[k]) }); return w; };
const master = { drole: "master", person: { name: "Muster Admin" } };

describe("S1-FRAGEN · System", () => {
  it("sys-f1: der Stand der Diagnose; ohne Serverzähler gesagt; nur mit Recht", () => {
    const f = "Wie geht es dem System?"; expect(frag(f).antwort.kopf).toBe("Das System läuft, es gibt Hinweise."); expect(text(frag(f))).toContain("4 gemeldete Fehler");
    const s = { stufe: "ok", fehler: { fehler: 0, warnungen: 0 }, schlange: { wartend: 0, verworfen: 0 }, sync: { kanalLabel: "" }, server: null }, e = frag(f, master, mit("sysStand", s)); expect(e.antwort.kopf).toBe("Dem System geht es gut."); expect(e.antwort.grenze).toContain("nicht lesbar");
    expect(frag(f, { drole: "chefin", person: { name: "C" } }).refus.code).toBe("kein_recht");
  });
  it("sys-f2: seit gestern, je Bereich", () => { const e = frag("Was hat sich seit gestern geändert?"); expect(e.antwort.kopf).toBe("Seit 15.12.2026: 2 Änderungen von 2 Personen."); expect(text(e)).toContain("Fuhrpark: 1 Änderung"); });
  it("sys-f3: eine Rolle, oder alle", () => {
    const e = frag("Welche Rechte hat die Rolle Fuhrpark?"); expect(e.antwort.kopf).toMatch(/^Fuhrpark sieht \d+ Bereiche und schreibt in \d+\.$/); expect(text(e)).toContain("Schreibt in: Fuhrpark");
    expect(frag("Welche Rechte hat eine Rolle?").antwort.kopf).toMatch(/^Es gibt \d+ Rollen/); expect(frag("Welche Rechte hat der Teamleiter?").antwort.kopf).toMatch(/^Teamleiter/);
  });
  it("sys-f4: heute und gestern, nie eine Adresse; ohne Angabe des Servers nicht gelesen", () => {
    const e = frag("Wer war heute angemeldet?"); expect(e.antwort.kopf).toBe("Mittwoch, 16.12.2026: 2 Personen haben sich angemeldet."); expect(text(e)).not.toMatch(/@|GEHEIM/); expect(text(e)).toContain("Max Muster (Mitarbeiter)");
    expect(frag("Wer war gestern angemeldet?").antwort.grenze).toContain("eine spätere ersetzt sie");
    expect(frag("Wer war heute angemeldet?", master, mit("sysKonten", [{ id: "k1", role: "mitarbeiter" }])).antwort.gemessen).toBe(false);
  });
  it("sys-f5: Konten, Akten, Personalnummern, Schichten; was nicht gelesen ist, steht da", () => {
    const f = "Welche Daten sind doppelt oder widersprüchlich?"; expect(text(frag(f))).toContain("Max Muster: 2 Konten für dieselbe Akte"); expect(text(frag(f))).not.toMatch(/@|GEHEIM/);
    const w = mit("sysKonten", null); w.data.stammdaten.mitarbeiter = [...w.data.stammdaten.mitarbeiter, { id: "m9", name: "Max Muster", personalnummer: "7" }, { id: "m8", name: "Neu Muster", personalnummer: "7" }];
    const e = frag(f, master, w); expect(text(e)).toContain("Max Muster: 2 Akten mit demselben Namen"); expect(text(e)).toContain("Gleiche Personalnummer: Max Muster, Neu Muster"); expect(e.antwort.grenze).toContain("Nicht gelesen: die Konten");
  });
});
