// Z1 25.12.2026 : die Prüfung von Z0 (Durchgang 1 und 2) und ihre Nachbarn. Was vorher still in der falschen Karte landete.
import { it, expect, beforeEach, vi } from "vitest";
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { an, sag } = await import("./_welt.js"); beforeEach(an);
const kopf = (r) => (r.frage ? (r.frage.saetze || []).map((x) => x && x.text).join(" ") : r.titel || "");
it.each([
  ["fuhrpark", "Kleinwagen 8 wird verkauft, nimm den zum Jahresende raus", /^Fahrzeug löschen.*nicht erst am 31\.12/u],
  ["fuhrpark", "erinner alle fahrer, sie sollen den Führerschein nochmal zeigen, Halbjahreskontrolle", /^An alle Fahrer/u],
  ["fuhrpark", "kleinwagn 7 tüf bis märz 29", /^TÜV eintragen/u], ["fuhrpark", "Dä Kastewage eins es widder ganz, maach dä widder frei.", /^Fahrzeug wieder verfügbar/u],
  ["kraftstoff", "beim beleg von gestern vom kasten 1 stimmt die literzahl nich, mach die richtig", /^Tankbeleg.*ändert die App nicht/u],
  ["kraftstoff", "Arvid hat bar gezahlt, 45 Euro, das muss er wiederkriegen", /^Ausgelegtes Geld erstattet die App/u], ["kraftstoff", "trag 40 liter diesel ein von vorhin", /^Getankt Welches Fahrzeug/u],
  ["einsatzleiter", "gib das gerät mal an Joris raus", /^Material ausgeben Was bekommt Joris/u], ["einsatzleiter", "scan: handlampe 12 geht an Cleo", /Nummer 12 oder 12 Stück/u],
  ["einsatzleiter", "Handlampe 5 hat Bruno verloren, Code sperren", /Nummer 5 oder 5 Stück/u], ["einsatzleiter", "die ausgabe grad war an den falschen, nich Dario, der Arvid wars", /^Ausgabe an die falsche Person Zuerst die Ausgabe an Dario/u],
  ["einsatzleiter", "der aufkleber von Warnleuchte 7 is ab, mach nen neuen, selber code", /^QR-Etiketten/u], ["einsatzleiter", "Schieb 5 Absperrgitter vom Lager nach Musterstadt", /^Material ausgeben Aus dem Lager bekommt es eine Person/u], ["einsatzleiter", "Musterstadt braucht bis 4. Januar 6 Warnleuchten", /^Bedarf anlegen$/u],
  ["einsatzleiter", "Die Meldung von Arvid, dass er nix bekommen hat, ist erledigt", /^Meldung zum Material erledigen/u], ["einsatzleiter", "Äh, für Modellingen brauch ich ne Ausgabe an den Joris, zehn Gitter.", /^Material ausgeben/u],
])("%s : %s", (drole, q, soll) => { expect(kopf(sag(q, drole))).toMatch(soll); });
it("« März 29 » beim TÜV ist das Jahr 2029, ein ganzer Tag bleibt der Tag", () => { expect(sag("kleinwagn 7 tüf bis märz 29", "fuhrpark").satz).toMatch(/31\.03\.2029/u); expect(sag("TÜV Bus 5 neu, bis 15. März 2027", "fuhrpark").satz).toMatch(/15\.03\.2027/u); });
it("Erinnern und Aufgaben lösen nie den Auftrag aus, den sie nennen", () => { for (const q of ["Erinnere mich am 31.12.2026: Kleinwagen 8 aus dem Fuhrpark nehmen", "Erstell eine Aufgabe für mich: Kleinwagen 8 löschen", "Mach mir eine Aufgabe: Kombi 4 sperren"]) expect(sag(q, "fuhrpark").id || "", q).not.toMatch(/^f[nz]_/u); });
