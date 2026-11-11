// A.l-p028 (11.11.2026) wagon 2 · R2 — un nom de clé du magasin (« state:… »)
// ou un nom de droit entre parenthèses dans une phrase allemande du serveur
// sortait tel quel (« Keine Berechtigung für state:material »). Le nom humain
// vient de la table de la maison (kollisionsText) ; une clé inconnue reste
// (« une clef vraie vaut mieux qu'un nom inventé »).
import { describe, it, expect } from "vitest";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
const still = (f) => { const w = console.warn; console.warn = () => {}; try { return f(); } finally { console.warn = w; } };
const k = (e) => still(() => fehlerKlartext(e));
const FR = /\b(est|une?|les?|pas|que|par|il|moi|ici|vide|illisible|absente?s?)\b|n.est|s.écrit|préfixe/i;
const TECH = /state:|app_state|[a-z]+_[a-z]+|PGRST|SQLSTATE|undefined|\bnull\b|Error\b|chunk|JSON|constraint|relation|schema/;

describe("R2 · une phrase allemande ne montre pas de nom de clé", () => {
  it("« Keine Berechtigung für state:material » nomme le domaine", () => {
    expect(k("Keine Berechtigung für state:material")).toBe("Keine Berechtigung für „Material“");
  });
  it("« Umbenennung abgebrochen — state:antraege ist nicht lesbar … »", () => {
    const t = k("Umbenennung abgebrochen — state:antraege ist nicht lesbar, es wird nichts geschrieben");
    expect(t).toBe("Umbenennung abgebrochen — „Anträge“ ist nicht lesbar, es wird nichts geschrieben");
  });
  it("le nom de droit en queue de phrase tombe", () => {
    expect(k("Keine Berechtigung — Aufgaben geben (sonder.aufgabe_geben)")).toBe("Keine Berechtigung — Aufgaben geben");
    expect(k("Keine Berechtigung — Nachrichten anheften (schreiben.chat_anheften)")).toBe("Keine Berechtigung — Nachrichten anheften");
    expect(k("Rolle »teamleiter« darf die Plan-Spalte »von« nicht ändern (plan_spalten_rechte)")).toBe("Rolle »teamleiter« darf die Plan-Spalte »von« nicht ändern");
  });
  it("la clé entre parenthèses en queue d'un refus : nommée si connue, retirée sinon", () => {
    expect(k("Keine Berechtigung — diesen Speicher schreibt das Mitarbeiterkonto nicht (state:lohn)")).toBe("Keine Berechtigung — diesen Speicher schreibt das Mitarbeiterkonto nicht („Lohn“)");
    expect(k("Keine Berechtigung — diesen Speicher schreibt das Mitarbeiterkonto nicht (state:zzz_unbekannt)")).toBe("Keine Berechtigung — diesen Speicher schreibt das Mitarbeiterkonto nicht");
  });
  it("témoins : heure, adresse, parenthèse ordinaire, clé inconnue en pleine phrase", () => {
    for (const s of ["Schicht 07:00–15:00 gespeichert", "Siehe https://example.org/hilfe", "Lohn ist freigegeben (2026-11) — erst Freigabe zurücknehmen (mit Grund).",
      "Der Eintrag state:zzz_unbekannt wurde nicht gelesen", "Gespeichert (3 Einträge)", "Mitarbeiter darf nicht doppelt geplant werden (Mo–Fr)"])
      expect(k(s)).toBe(s);
  });
  it("le texte d'origine reste dans la Diagnose", async () => {
    const { letzteRohfehler } = await import("../../lib/fehlerKlartext.js");
    k("Keine Berechtigung für state:fuhrpark");
    expect(letzteRohfehler().at(-1).roh).toBe("Keine Berechtigung für state:fuhrpark");
  });
});
