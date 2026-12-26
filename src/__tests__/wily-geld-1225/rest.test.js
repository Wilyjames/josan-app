// Z2, 25.12.2026 — Kosten löschen und zurückholen, Rücklauf, Tankbeleg an der Baustelle, « was wäre wenn » : an den echten Türen (Speicher der Vorschau, erfundene Namen).
import { it, expect, beforeEach, vi } from "vitest"; import { MEM, setDemo } from "../../lib/storage.js"; import { REST5_GESTEN, REST5_TUER as T, rest5Tueren } from "../../modules/assistent/voll1224/geldRest1225.js"; import { szenario } from "../../modules/assistent/voll1224/mundKnopf1225.js"; import { WELT, JETZT } from "./_banc.js";
const P = { eingang: [], versandLn: [{ versand_id: 4, dok_id: "d1", version: 1, nummer: "LN-1001" }, { versand_id: 4, dok_id: "d2", version: 1, nummer: "LN-1002" }] }, ruf = [];
vi.mock("../../modules/projekte/lnVersand/lnVersandDaten.js", async (o) => ({ ...(await o()), lnMailAn: () => true, lnMailLaden: async () => P, eingangDatei: async () => "data:application/pdf;base64,AA==", eingangErledigen: async (...a) => { ruf.push(a); P.eingang = P.eingang.filter((e) => e.id !== a[0]); } }));
vi.mock("../../lib/dokument/ablage.js", async (o) => ({ ...(await o()), dokumentAblage: { rueckgabe: async (id, w) => { ruf.push(["rueckgabe", id, w.version]); return { dokument: { id } }; } } }));
const t = rest5Tueren(), lies = (k) => (typeof MEM[k] === "string" ? JSON.parse(MEM[k]) : MEM[k]), karte = (satz, drole = "chefin") => REST5_GESTEN.find((g) => g.re.test(satz)).lesen({ satz, welt: WELT, jetzt: JETZT, kontext: { drole } });
const ja = async (satz) => { const k = await karte(satz); expect(k.schritt, JSON.stringify(k)).toBeTruthy(); const a = { ...k.schritt.args, von: "Eva Probe" }, r = await t[k.schritt.porte](a); expect(r).toEqual({ ok: true }); return () => t[`${k.schritt.porte}Zurueck`]({ ...a, ergebnis: r }); };
const S = "state:statistik", V = "state:verwaltung", Z = "state:tankbelegzuordnung";
beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); ruf.length = 0; P.eingang = [{ id: 7, status: "vorschlag", anhang_name: "scan-a.pdf", dok_id: "d1", nummern: ["LN-1001"], versand_id: 4, empfangen_am: "2026-12-24T08:00:00Z" }];
  MEM[S] = { zuordnungen: { a: { status: "manuell", baustelle: "Testdorf BÜ" } }, eigeneKosten: [{ id: "a", kategorie: "frei", bezeichnung: "Bohrer", betrag: 90, datum: "2026-12-12", rhythmus: "einmalig" }, { id: "m", kategorie: "frei", bezeichnung: "Büromiete", betrag: 900, datum: "2026-12-01", rhythmus: "monatlich" }], papierkorb: [] };
  MEM[V] = { kostenPositionen: [{ id: "v", kategorie: "sonstiges", bezeichnung: "Schilder", betrag: 40, datum: "2026-12-10" }], kostenPapierkorb: [] };
  MEM["state:fuelreq"] = { belege: [{ id: "t1", dateiId: "f1", belegBetrag: 60, createdAt: "2026-12-12T08:00:00Z", status: "eingereicht", direkt: true, datum: "2026-12-12" }], transaktionen: [], anfragen: [] };
});
it("Kosten an beiden Orten : Grund, weg, zurück mit ihrer Zuordnung", async () => {
  expect((await karte("Lösch die einmaligen Kosten Bohrer")).halt).toMatch(/Grund/); expect((await karte("Lösch die einmaligen Kosten")).halt).toMatch(/Welche/); expect(JSON.stringify(await karte("Lösch die einmaligen Kosten"))).not.toContain("Büromiete");
  const z = await ja("Lösch die einmaligen Kosten Bohrer 90 Euro: Doppelt eingetragen"); expect(lies(S).eigeneKosten.map((k) => k.id)).toEqual(["m"]); expect(lies(S).papierkorb[0].geloeschtGrund).toBe("Doppelt eingetragen"); expect((await z()).ok).toBe(true); expect(lies(S).eigeneKosten.map((k) => k.id).sort()).toEqual(["a", "m"]); expect(lies(S).zuordnungen.a.baustelle).toBe("Testdorf BÜ");
  await ja("Lösch die einmaligen Kosten Schilder: Falsch eingetragen"); expect(lies(V).kostenPositionen).toEqual([]); const w = await ja("Hol die gelöschten Kosten Schilder zurück: Doch nötig"); expect(lies(V).kostenPositionen[0].bezeichnung).toBe("Schilder"); expect((await w()).ok).toBe(true); expect(lies(V).kostenPositionen).toEqual([]);
});
it("Rücklauf : erst ablegen, dann erledigen ; die genannte Nummer zählt ; fremde Rollen nicht", async () => {
  const k = await karte("Nimm den Rücklauf an"); expect(k.zeilen).toContainEqual(["Leistungsnachweis", "LN-1001"]); await ja("Nimm den Rücklauf LN-1001 an"); expect(ruf).toEqual([["rueckgabe", "d1", 1], [7, "bestaetigt", "d1"]]); expect((await karte("Nimm den Rücklauf an")).halt).toMatch(/kein Rücklauf/);
  P.eingang = [{ id: 8, status: "zuordnen", anhang_name: "scan-b.pdf", dok_id: null, nummern: [] }]; expect((await karte("Nimm den Rücklauf an")).halt).toMatch(/Welche Nummer/); expect((await karte("Nimm den Rücklauf LN-1002 an")).schritt.args.dok).toBe("d2"); expect((await karte("Nimm den Rücklauf an", "lager")).halt).toMatch(/LN-Management/);
  ruf.length = 0; await ja("Verwirf den Rücklauf"); expect(ruf).toEqual([[8, "verworfen"]]);
});
it("Tankbeleg : Vorschlag freigeben, lösen mit Grund, wieder zuordnen", async () => {
  MEM[Z] = { t1: { baustelleKey: "w2|0|1", baustelle: "Testdorf BÜ", automatisch: true, status: "vorgeschlagen", note: "" } }; await ja("Gib die Zuordnung vom Tankbeleg frei"); expect(lies(Z).t1.status).toBe("freigegeben"); expect((await karte("Gib die Zuordnung vom Tankbeleg frei")).halt).toMatch(/kein Vorschlag/);
  expect((await karte("Nimm den Tankbeleg von der Baustelle")).halt).toMatch(/Grund/); const z = await ja("Nimm den Tankbeleg von der Baustelle: Falsche Baustelle"); expect(lies(Z).t1).toBeUndefined(); expect((await z()).ok).toBe(true); expect(lies(Z).t1.baustelle).toBe("Testdorf BÜ");
});
it("ohne Recht schreibt keine Tür", async () => { for (const [n, f] of Object.entries(t)) expect((await f({ id: "a", wo: "s", profil: "mitarbeiter", grund: "x" })).ok, n).not.toBe(true); expect(ruf).toEqual([]); expect(Object.keys(T)).toHaveLength(6); });
it("was wäre wenn : gerechnet, nie gebucht", () => {
  const k = (s) => szenario(s).f.kopf; expect(k("Was wäre, wenn wir 5 Hotelnächte zu 80 Euro statt 10 Fahrten zu 60 Euro nehmen")).toBe("Hotel statt Fahrten: 200,00 Euro weniger Kosten."); expect(k("Was wäre, wenn wir 10 Fahrten zu 60 Euro statt 5 Nächte zu 80 Euro nehmen")).toBe("Hotel statt Fahrten: 200,00 Euro weniger Kosten.");
  expect(k("Was wäre, wenn der Stundensatz bei 100 Stunden von 20 auf 22 Euro steigt")).toBe("Stundensatz 22,00 Euro statt 20,00 Euro: 200,00 Euro mehr Kosten."); expect(k("Rechne Hotel statt Fahrten durch")).toMatch(/vier Zahlen/); expect(szenario("Lösch die Kosten")).toBeNull();
});
