// Z1, 25.12.2026 (Ordre du Chef 14:10) : das Repertoire des Kraftstoffs, jeder Auftrag in 20 Sätzen (kraftstoff.txt). Jeder Satz findet seine Karte oder eine Rückfrage zu ihr.
import { it, expect, beforeEach, vi } from "vitest";
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { an, sag, saetze, richtig, welt, jetzt } = await import("./_welt.js"), { kraftWort } = await import("../../../modules/assistent/voll1224/kraftWort1225.js"), { ressourcenWort } = await import("../../../modules/assistent/voll1224/ressourcenWort1225.js"); beforeEach(an); const o = { welt, jetzt, kontext: { drole: "kraftstoff" } };
it("jeder Satz findet seine Karte", () => {
  const l = saetze("kraftstoff"), daneben = l.map(({ t, s }) => ({ t, s, r: sag(s, "kraftstoff") })).filter(({ t, r }) => !richtig(r, t)).map(({ t, s, r }) => `${t.slice(0, 24)} ← ${s} → ${r.satz} [${r.titel || (r.frage && r.frage.saetze[0].text) || ""}]`);
  expect(l.length).toBeGreaterThanOrEqual(520); expect(daneben).toEqual([]);
}, 120000);
it("Fragen, Nachrichten und fremde Sachen sind hier kein Auftrag", () => { for (const q of ["Welche Tankbelege fehlen?", "Wie viel hat Sverre im Dezember getankt?", "Wer hat noch keinen Beleg geschickt?", "Schick Enno eine Nachricht: der Beleg ist da", "Alba ist krank", "Warum wurde der Beleg von Alba abgelehnt?", "Trag für Enno Urlaub ein"]) expect(kraftWort(q, o), q).toBe(null); });
it("Lexoffice : nur mit dem Wort « Lexoffice », und nur der Satz seiner Karte", () => { expect(kraftWort("belege dezember lexofice", o).satz).toBe("Schick die Belege von Dezember an Lexoffice"); for (const { t, s } of saetze("kraftstoff")) if (!/Lexoffice/.test(t)) expect((kraftWort(s, o) || {}).satz || "", s).not.toMatch(/lexoffice/iu); });
it("der genannte Tag und der Grund gehen mit", () => {
  expect(kraftWort("Beleg Alba vom 20.12.2026 freigeben", o).satz).toBe("Gib den Beleg von Alba Testmann vom 20.12.2026 frei"); expect(kraftWort("Den Beleg von Alba nicht freigeben, Betrag falsch", o).satz).toBe("Lehn den Beleg von Alba Testmann ab, Betrag falsch");
  expect(kraftWort("mach an beleg vom sverre wieda auf, da betrag stimmt ned", o).satz).toBe("Öffne den Beleg von Sverre Morgental wieder: Betrag falsch"); expect(kraftWort("Alle Belege unter 50 Euro freigeben", o)).toBe(null);
});
it("ein Nein wird nie ein Ja", () => { for (const q of ["Den Beleg von Alba nicht freigeben", "Linus bekommt kein Tankgeld", "Linus darf nicht tanken"]) expect(kraftWort(q, o).satz, q).toMatch(/^Lehn /u); expect(kraftWort("Keine Aufrechnung mehr bei Sverre", o).satz).toMatch(/ aus$/u); });
it("Chefin : nur, wenn vom Tanken die Rede ist ; andere Profile bekommen von hier nichts", () => { expect(kraftWort("Gib den Beleg von Alba frei", { ...o, kontext: { drole: "chefin" } })).toBe(null); expect(kraftWort("Tankbeleg von Alba freigeben", { ...o, kontext: { drole: "chefin" } }).satz).toBe("Gib den Tankbeleg von Alba Testmann frei"); for (const drole of ["lohn", "material", "teamleiter", null]) expect(ressourcenWort("Tankbeleg von Alba freigeben", { ...o, kontext: { drole } })).toBe(null); });
it("jeder Knopf einer Rückfrage führt weiter", () => { for (const { s } of saetze("kraftstoff")) for (const c of (kraftWort(s, o) || {}).chips || []) { const x = sag(c.frage, "kraftstoff"); expect(!!(x.id || x.frage), c.frage).toBe(true); } });
it("Chefin und Administrator : jeder Satz, in dem vom Tanken die Rede ist, findet dieselbe Karte", () => {
  const l = saetze("kraftstoff").filter(({ s }) => /tank|sprit|kraftstoff|lexoff|aufrechnung|einbehalt|fehlende[sn]? geld/iu.test(s) && !/^Schreib Bruno/u.test(s)); expect(l.length).toBeGreaterThan(300);
  for (const drole of ["chefin", "master"]) expect(l.map(({ t, s }) => ({ t, s, r: sag(s, drole) })).filter(({ t, r }) => !richtig(r, t)).map(({ t, s, r }) => `${drole} ${t.slice(0, 24)} ← ${s} → ${r.satz} [${r.titel || ""}]`)).toEqual([]);
}, 200000);
it("ein Tankbeleg mit falschem Fahrzeug tauscht nie Fahrzeuge", () => { for (const { t, s } of saetze("kraftstoff")) if (t === "Tankbeleg") expect(sag(s, "chefin").id || "", s).not.toMatch(/^fz_|^fahrzeug$/u); });
