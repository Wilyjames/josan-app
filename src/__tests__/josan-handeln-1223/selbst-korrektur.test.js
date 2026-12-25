// S2 25.12 (examen de Z0) — qui se corrige dans la phrase veut le second mot, et la carte ne garde pas le premier. Monde inventé.
import { it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { selbstKorrektur } = await import("../../modules/assistent/voll1224/selbstKorrektur.js"), { kartenLuecke } = await import("../../modules/assistent/voll1224/kartenWache.js");
const welt = { data: { stammdaten: { mitarbeiter: ["Enno Sandmark", "Bruno Probst-Probe"].map((name, i) => ({ id: `m${i}`, name })) }, weeks: [{ monday: "2026-12-28", blocks: [{ titles: Array(7).fill("Testdorf BÜ") }, { titles: Array(7).fill("Musterstadt Gbf") }] }] } };
it("le même par le même : nombre, jour, heure, personne, Baustelle", () => {
  for (const [s, z] of [["Gib Enno 300 Euro Vorschuss, nein 400", "Gib Enno 400 Euro Vorschuss"], ["Gib Enno 300, nein 400 Euro Vorschuss", "Gib Enno 400 Euro Vorschuss"], ["Bestell 10 Helme, ne 20", "Bestell 20 Helme"], ["Setz Enno, nein Bruno, am Montag in Testdorf ein", "Setz Bruno am Montag in Testdorf ein"],
    ["Setz Enno am Montag, nein Dienstag, in Testdorf ein", "Setz Enno am Dienstag in Testdorf ein"], ["Erinnere mich um 9 Uhr, ich meine 10 Uhr, an den Zahnarzt", "Erinnere mich um 10 Uhr an den Zahnarzt"], ["Setz Enno am 28.12. nein am 29.12. nach Testdorf", "Setz Enno am 29.12. nach Testdorf"], ["Pack Enno Montag nach Testdorf, quatsch, nach Musterstadt", "Pack Enno Montag nach Musterstadt"]]) expect(selbstKorrektur(s, welt), s).toBe(z);
});
it("un « nein » qui ne corrige rien reste dans la phrase", () => { for (const s of ["Sag Enno nein, er soll warten", "Nein, am Montag", "Nein", "Schreib Enno: Nein, das geht nicht", "Ist das falsch, oder 20?", "Bestell 10 Helme und 20 Westen", "Besser 20 Helme bestellen"]) expect(selbstKorrektur(s, welt), s).toBe(null); });
it("la garde des cartes accepte 400 et refuse encore 300", () => {
  const b = (n) => ({ titel: "Vorschuss", auftrag: { id: "x", schritte: [{ args: {}, text: "" }] }, entwurf: { zeilen: [["Person", "Enno Sandmark"], ["Betrag", `${n} €`]] } }); expect(kartenLuecke(["Gib Enno 300 Euro Vorschuss, nein 400"], b(400), { welt })).toBe(null); expect(kartenLuecke(["Gib Enno 300 Euro Vorschuss, nein 400"], b(300), { welt }).art).toBe("betrag");
  const d = { titel: "Ersatz suchen", auftrag: { id: "x", schritte: [{ args: {}, text: "Bitte prüfen: Such einen Ersatz für Enno Sandmark am 28.12" }] }, entwurf: { zeilen: [] } }; expect(kartenLuecke(["Such einen Ersatz für Enno Sandmark am 28.12."], d, { welt, jetzt: new Date("2026-12-25T10:00:00Z") })).toBe(null);
});
