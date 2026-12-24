// S1-FRAGEN · Kommunikation : une vraie réponse par question, les cases dites respectées, les refus dits. Noms inventés.
import { describe, it, expect } from "vitest";
import { fragenStellen, frageAntworten } from "../index.js";
import { welt } from "./welt.js";

/** La phrase entière voyage avec la question (f.text), comme l'hôte la pose. */
const frag = (t, k = chefin, w = welt()) => { const e = fragenStellen(t, k, w); return e && e.antwort && e.frageStand ? frageAntworten({ ...e.frageStand, verstanden: e.verstanden, text: t }, k, w, new Date(w.jetzt)) : e; };
const text = (e) => [e.antwort.kopf, ...e.antwort.zeilen.map((z) => z.text), e.antwort.grenze || ""].join("\n");
const mit = (name, wert) => { const w = welt(); const alt = w.fragen; w.fragen = new Proxy({}, { get: (_, k) => (String(k).split("|")[0] === name ? { wert, stand: new Date("2026-12-16T09:59:50").toISOString() } : alt[k]) }); return w; };
const chefin = { drole: "chefin", person: { name: "Muster Chefin" } };

describe("S1-FRAGEN · Kommunikation", () => {
  it("kom-f1: Anzahl, Autoren, Zeit, nie der Text; Baustelle und Tag", () => {
    const e = frag("Was ist seit gestern im Chat einer Baustelle passiert?"); expect(e.antwort.kopf).toBe("Seit 15.12.2026: 4 neue Nachrichten in 2 Chats."); expect(text(e)).not.toMatch(/GEHEIM|@/); expect(text(e)).toContain("Einsatzleitung");
    expect(frag("Was ist heute im Chat von Bahnhof Muster passiert?").antwort.kopf).toBe("Am 16.12.2026: 1 neue Nachricht im Chat Bahnhof Muster.");
    expect(frag("Was ist diese Woche im Chat Bahnhof Muster passiert?").antwort.kopf).toBe("Seit 14.12.2026: 4 neue Nachrichten im Chat Bahnhof Muster.");
  });
  it("kom-f2: nur lebende Fäden ohne Antwort; ein Profil ohne Postfach erfährt es", () => {
    const f = "Welche Frage ist seit Stunden unbeantwortet?", e = frag(f); expect(e.antwort.kopf).toBe("2 Nachrichten warten seit mehr als einer Stunde auf Antwort, die älteste seit 3 Tagen."); expect(text(e)).not.toMatch(/GEHEIM|Anna/);
    expect(frag(f, chefin, mit("chatFaeden", { abteilungen: [], faeden: [] })).antwort).toMatchObject({ gemessen: false, recht: true, kopf: "Dein Profil hat kein eigenes Postfach für Mitarbeiter." });
  });
  it("kom-f3: geändert und nicht neu bestätigt, ab heute; die Grenze sagt, was nicht messbar ist", () => {
    const e = frag("Wer hat eine Planänderung noch nicht gelesen?"); expect(e.antwort.kopf).toBe("2 Personen haben eine geänderte Schicht noch nicht neu bestätigt.");
    expect(text(e)).toContain("Beispiel Ben: Freitag, 18.12.2026, Gleis Beispiel"); expect(text(e)).not.toContain("14.12.2026"); expect(e.antwort.grenze).toContain("sehe ich nicht");
    expect(frag("Wer hat eine Planänderung nächste Woche noch nicht gelesen?").antwort.kopf).toBe("Alle geänderten Schichten sind neu bestätigt.");
    expect(frag("Wer hat eine Planänderung noch nicht gelesen?", { drole: "material", person: { name: "M" } }).refus.code).toBe("kein_recht");
  });
});
