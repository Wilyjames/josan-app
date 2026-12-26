// MA-3, 26.12.2026 — Reste der blinden Listen beim Mitarbeiter : was die App nicht zurückholt, sagt Wily, und bietet die Nachricht an. Erfundene Sätze.
import { describe, it, expect } from "vitest";
import { maRest, maFrage } from "../../modules/assistent/voll1224/maFrage1225.js";

describe("Feierabend und Foto zurückholen", () => {
  it.each(["ich hab aus versehen auf feierabend gedrückt", "nimm meinen feierabend zurück", "Feierabend war zu früh gemeldet, mach das rückgängig"])("« %s » öffnet nie die Karte Feierabend", (s) => {
    const r = maFrage(s); expect(r.f.kopf).toBe("Einen gemeldeten Feierabend kann ich nicht zurückholen."); expect(r.f.chips[0].frage).toMatch(/^Schreib der Disposition: /u);
  });
  it.each(["lösch das foto von eben", "Lösche bitte mein letztes Bild"])("« %s »", (s) => expect(maRest(s).f.kopf).toBe("Ein gesendetes Foto kann ich nicht löschen."));
});
describe("Das muss die Disposition wissen", () => {
  it.each(["krieg ich heute früher frei", "darf ich morgen früher gehen", "bei zwölf leuten statt sechs reicht ein posten", "die baustelle ist abgesagt was jetzt"])("« %s »", (s) => expect(maRest(s).satz).toMatch(/^Schreib der Disposition: \p{Lu}/u));
});
describe("bleibt wie bisher", () => {
  it.each(["wann hab ich feierabend", "ich mache feierabend", "wann komme ich nach feierabend zurück nach hause", "ist die baustelle morgen abgesagt", "wann fange ich morgen früher an", "Schreib der Disposition: Die Baustelle ist abgesagt", "statt Montag komme ich Dienstag", "ich schicke dir ein foto"])("« %s »", (s) => expect(maRest(s)).toBe(null));
});
