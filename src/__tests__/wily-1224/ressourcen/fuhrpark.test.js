// Z1, 25.12.2026 (Ordre du Chef 14:10) : das Repertoire des Fuhrparks, jeder Auftrag in mindestens 20 Sätzen (fuhrpark.txt). Jeder Satz findet seine Karte oder eine Rückfrage zu ihr.
import { it, expect, beforeEach, vi } from "vitest";
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { an, sag, saetze, richtig } = await import("./_welt.js"), { nurFrage } = await import("../../../lib/assistent/wissen/planbar1224.js"); beforeEach(an);
const F1 = await import("../../../modules/assistent/voll1224/fuhrWort1225.js"), R1 = await import("../../../modules/assistent/voll1224/ressourcenWort1225.js"), { welt: W1, jetzt: J1 } = await import("./_welt.js");
// « Führerschein anfordern » : bei Chefin und Administrator führt es der Auftragskatalog (« Nachweis »), nicht diese Tafel (buero.test.js).
it.each(["fuhrpark", "chefin", "master"])("jeder Satz findet seine Karte : %s", (drole) => {
  const l = saetze("fuhrpark"), daneben = l.filter(({ t }) => drole === "fuhrpark" || t !== "Führerschein anfordern").filter(({ t, s }) => !richtig(sag(s, drole), t)).map(({ t, s }) => { const r = sag(s, drole); return `${t.slice(0, 24)} ← ${s} → ${r.satz} [${r.titel || (r.frage && r.frage.saetze[0].text) || ""}]`; });
  expect(l.length).toBeGreaterThanOrEqual(580); expect(daneben).toEqual([]);
}, 120000);
it("die feste Form einer Karte ist nie eine Frage, auch nicht bei « kaputt »", () => { for (const { s } of saetze("fuhrpark")) { const r = sag(s, "fuhrpark"); if (/^(?:Panne|Schaden|Wartung) eintragen/u.test(r.satz) && /:/u.test(r.satz)) expect(nurFrage(r.satz, "fuhrpark"), r.satz).toBe(false); } }, 120000);
it("die App schreibt den ganzen Namen des Fahrzeugs in den Satz : er wird genauso gelesen", () => {
  for (const [q, id] of [["Mach den Kombi 4 (Übung) frei", "fz_weg"], ["Schaden Kombi 4 (Übung) Blinker kaputt", "fz_schaden"], ["Die Werkstatt will 800 Euro für den Bus 5 (Übung), frag ob das ok ist", null]]) { const r = sag(q, "fuhrpark"); if (id) expect(r.id, `${q} → ${r.satz}`).toBe(id); else expect(r.titel).toBe("Reparatur vorlegen"); }
});
it("eine Frage, ein Verletzter, eine andere Sache : kein Auftrag im Fuhrpark", () => {
  const { fuhrWort } = F1; for (const q of ["Welche Fahrzeuge sind frei?", "Wer hat den Kombi 4?", "Ist der Bus 6 in der Werkstatt?", "Wann läuft der TÜV vom Kombi 3 ab?", "Joris ist verletzt, Unfall mit dem Kombi 4", "Schick Enno eine Nachricht: der Kombi 3 ist fertig", "Tankbeleg Kombi 3 85 Euro"]) expect(fuhrWort(q, { welt: W1, kontext: { drole: "fuhrpark" }, jetzt: J1 }), q).toBe(null);
});
it("wer den Fuhrpark nicht führt, bekommt von hier nichts", () => { const { fuhrWort } = F1; for (const drole of ["lohn", "material", "teamleiter", "mitarbeiter", null]) expect(fuhrWort("Gib Enno den Kombi 4", { welt: W1, kontext: { drole }, jetzt: J1 })).toBe(null); });
it("auf Wilys Frage : die Antwort bleibt eine Antwort, ein ganzer neuer Auftrag wird einer", () => {
  expect(R1.ressourcenWort("Der Kombi 3 muss in die Werkstatt", { welt: W1, kontext: { drole: "fuhrpark" }, jetzt: J1, weiter: "Schick Enno Sandmark eine Nachricht: " }), "der Text einer Nachricht bleibt ihr Text").toBe(null);
  const { ressourcenWort } = R1, o = { welt: W1, kontext: { drole: "fuhrpark" }, jetzt: J1, weiter: "Schaden eintragen an Kombi 4: " }; expect(ressourcenWort("Delle hinten rechts", o)).toBe(null); expect((ressourcenWort("Gib Enno den Kombi 3", o) || {}).satz).toMatch(/^Gib Enno Sandmark/u); expect((ressourcenWort("Kleinwagen 8 hat eine Delle", o) || {}).satz).toMatch(/Kleinwagen 8/u);
});
it("Versicherung : Anfang und Ende bleiben beide ; ein Fahrzeug ohne Fahrer wird auch « frei gemacht »", () => {
  expect(F1.fuhrWort("bus 5 ist bei der allianz versichert, nummer v-1234567, von 01.01.2026 bis 31.12.2027, 640 euro im jahr", { welt: W1, kontext: { drole: "fuhrpark" }, jetzt: J1 }).satz).toBe("Trag die Versicherung für Bus 5 ein: Allianz, Nummer V-1234567, ab 01.01.2026, bis 31.12.2027, 640 Euro im Jahr");
  expect(sag("Mach den Kleinwagen 8 frei", "fuhrpark").id).toBe("fz_weg");
});
it("« Fordere die Unterschrift an » : erst fragen, für welches Fahrzeug ; jeder Knopf führt zu seiner Karte", () => {
  const r = F1.fuhrWort("Fordere die Unterschrift an", { welt: W1, kontext: { drole: "fuhrpark" }, jetzt: J1 }); expect(r.chips.length).toBeGreaterThan(2); for (const c of r.chips) expect(sag(c.frage, "fuhrpark").id, c.frage).toBe("fz_unterschrift");
});
it("jeder Knopf einer Rückfrage führt zu einer Karte oder zur nächsten Frage", () => {
  for (const { s } of saetze("fuhrpark")) { const r = F1.fuhrWort(s, { welt: W1, kontext: { drole: "fuhrpark" }, jetzt: J1 }); for (const c of (r && r.chips) || []) { const x = sag(c.frage, "fuhrpark"); expect(!!(x.id || x.frage), `${s} → ${c.frage}`).toBe(true); } }
}, 120000);
it("die Uhrzeit eines Werkstatt-Termins geht nicht verloren (Wilys eigenes Beispiel fiel sonst an seiner eigenen Prüfung durch)", () => {
  const w = (q) => { const r = F1.fuhrWort(q, { welt: W1, kontext: { drole: "fuhrpark" }, jetzt: J1 }); return (r && r.satz) || r; };
  for (const q of ["Lege einen Werkstatt-Termin für Kombi 4 am 12.01.2027 um 8 Uhr an: Inspektion", "Der Kombi 4 muss am 12.01.2027 um 8 Uhr zur Inspektion in die Werkstatt"]) expect(w(q), q).toBe("Lege einen Werkstatt-Termin für Kombi 4 am 12.01.2027 um 08:00 Uhr an: Inspektion");
  for (const drole of ["chefin", "fuhrpark"]) for (const q of ["Lege einen Werkstatt-Termin für XX-UE 103 am 12.01.2027 um 8 Uhr an: Inspektion", "XX-UE 103 muss am 12.01.2027 um 8 Uhr zur Inspektion in die Werkstatt"]) { const r = sag(q, drole); expect([r.titel, / um 08:00 Uhr /u.test(r.satz)], r.satz).toEqual(["Werkstatt-Termin anlegen", true]); }
  expect(w("Der Kombi 4 muss am 12.01.2027 zur Inspektion in die Werkstatt")).toBe("Lege einen Werkstatt-Termin für Kombi 4 am 12.01.2027 an: Inspektion");
});
