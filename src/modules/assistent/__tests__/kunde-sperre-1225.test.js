// S2 25.12.2026 — Kunde für neue Aufträge sperren, Notfallkontakt eintragen : Karte, Ja, Wirkung nachgelesen, Rückgängig ; und die Sätze aus der Prüfung von Z0. Erfundene Personen.
import { it, expect, vi, beforeEach } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
const KARTE = {};
vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) }, from: () => ({ select: () => ({ data: [], error: null }) }) } }));
schalterLeserSetzen(() => KARTE);
const { MEM, setDemo } = await import("../../../lib/storage.js"); const { bueroBefehl, bueroLesen, mitBueroTueren } = await import("../handelnBuero.js"); const { auftragAusfuehren, rueckgaengigAusfuehren } = await import("../../../lib/assistent/auftragLauf.js");
const { kundeFuer, kundeSperreText, PERIODIZITAETEN } = await import("../../../lib/kunden.js"); const { projekteRepository } = await import("../../projekte/repository.js"); const { mundFrueh } = await import("../unterwegs.js"); const { normSd } = await import("../../../lib/lohn.js"); const { mundAmt } = await import("../voll1224/mundAmt1225.js");
const JETZT = new Date(), MA = [{ id: "m1", name: "Alba Testmann" }, { id: "m2", name: "Joris Fernbach", notfallName: "Bruder", notfallTel: "+491700000000" }], SD = () => ({ mitarbeiter: MA.map((m) => ({ ...m })), kunden: ["Kunde Eins", "Kunde Zwei"], kundenStammdaten: [{ name: "Kunde Zwei", periodizitaet: PERIODIZITAETEN[1] }] });
const welt = () => ({ file: {}, wissen: {}, data: { stammdaten: MEM["app:stammdaten"], weeks: [] } }), K = (drole) => ({ drole, person: { name: "Vera Beispiel" } });
const karte = (satz, drole) => { const w = welt(), b = bueroBefehl(satz, { welt: w, kontext: K(drole), jetzt: JETZT }); return b && b.buero ? bueroLesen(b, { welt: w, kontext: K(drole), jetzt: JETZT, lesen: {} }) : b; };
const lauf = (rolle) => ({ akteur: { name: "Vera Beispiel", rolle }, speicher: null, frage: "x", tueren: mitBueroTueren({ sende: async () => ({}), gehZu: () => {} }) }), text = (b) => JSON.stringify(b.pruefungen || []);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); setDemo(false); schalterLeserSetzen(() => KARTE); MEM["app:stammdaten"] = SD(); });
const kunde = () => kundeFuer(MEM["app:stammdaten"], "Kunde Zwei"), person = (id) => MEM["app:stammdaten"].mitarbeiter.find((m) => m.id === id);
it("Kunde sperren : Karte, Ja, kein neues Projekt mehr, die alte Regel bleibt, Rückgängig öffnet wieder", async () => {
  const b = await karte("Sperr den Kunden Zwei für neue Aufträge: Rechnungen offen", "chefin"); expect(b.buero.id).toBe("kunde_sperre"); expect(b.blockiert).toBeFalsy();
  const l = await auftragAusfuehren(b.auftrag, lauf("chefin")); expect(kunde()).toMatchObject({ sperreGrund: "Rechnungen offen", periodizitaet: PERIODIZITAETEN[1] }); expect(kunde().sperreSeit).toMatch(/^\d{4}-\d\d-\d\d$/u);
  expect(kundeSperreText(MEM["app:stammdaten"], "Kunde Zwei")).toContain("für neue Aufträge gesperrt: Rechnungen offen"); expect(kundeSperreText(MEM["app:stammdaten"], "Kunde Eins")).toBe("");
  await expect(projekteRepository.anlegen({ titel: "Gleis Probe", kunde: "Kunde Zwei" }, null)).rejects.toThrow("gesperrt"); expect(text(await karte("Sperr den Kunden Zwei für neue Aufträge", "chefin"))).toContain("schon gesperrt");
  expect(await rueckgaengigAusfuehren(l, lauf("chefin"))).toMatchObject({ ok: true }); expect(kunde().sperreSeit).toBeFalsy(); expect((await projekteRepository.anlegen({ titel: "Gleis Probe", kunde: "Kunde Zwei" }, null)).id).toBeTruthy();
});
it("Kunde wieder öffnen ; wer keine Betriebsregeln setzt, sperrt niemanden", async () => {
  await auftragAusfuehren((await karte("Sperr den Kunden Zwei für neue Aufträge", "master")).auftrag, lauf("master")); expect(kunde().sperreSeit).toBeTruthy(); const b = await karte("Gib den Kunden Zwei wieder für neue Aufträge frei", "master");
  await auftragAusfuehren(b.auftrag, lauf("master")); expect(kunde().sperreSeit).toBeFalsy();
  const n = await karte("Sperr den Kunden Zwei für neue Aufträge", "fuhrpark"); expect(!n || !n.auftrag || n.blockiert || !(n.auftrag.schritte || []).length).toBeTruthy(); expect(kunde().sperreSeit).toBeFalsy();
});
it("Notfallkontakt : steht danach in der Akte, der alte bleibt nicht als fremde Nummer hängen, Rückgängig stellt ihn her", async () => {
  const b = await karte("Trag bei Joris Fernbach den Notfallkontakt ein: Schwester", "verwaltung"); expect(b.buero.id).toBe("person_notfall"); expect(text(b)).toContain("Telefonnummer fehlt");
  const l = await auftragAusfuehren(b.auftrag, lauf("verwaltung")); expect(person("m2")).toMatchObject({ notfallName: "Schwester", notfallTel: "" });
  const b2 = await karte("Trag bei Alba Testmann den Notfallkontakt ein: Mutter, 0170 0000001", "verwaltung"); await auftragAusfuehren(b2.auftrag, lauf("verwaltung")); expect(person("m1").notfallName).toBe("Mutter"); expect(person("m1").notfallTel).toMatch(/170/u);
  expect((await rueckgaengigAusfuehren(l, lauf("verwaltung"))).ok).toBe(true); expect(person("m2")).toMatchObject({ notfallName: "Bruder", notfallTel: "+491700000000" });
});
it("Notfallkontakt : ein Profil ohne dieses Recht bekommt keinen Auftrag und sieht den alten Kontakt nicht", async () => {
  for (const r of ["fuhrpark", "material", "lohn"]) { const b = await karte("Trag bei Joris Fernbach den Notfallkontakt ein: Schwester", r); expect(JSON.stringify(b || {})).not.toContain("491700000000"); expect(!b || b.blockiert || !(b.auftrag && b.auftrag.schritte.length)).toBeTruthy(); }
});
const satz = (roh, drole) => { const r = mundAmt(roh, { welt: welt(), kontext: K(drole), jetzt: JETZT }); return typeof r === "string" ? r : r && (r.satz || r.kopf); };
it("Alltagssätze werden der richtige Auftrag", () => {
  expect(satz("sperr mir da Kunde Zwei für neie Aufträg bis der zahlt", "chefin")).toBe("Sperr den Kunden Zwei für neue Aufträge: bis die offenen Rechnungen bezahlt sind");
  expect(satz("Sperr Kunde Zwei für neue Aufträge: Rechnungen offen", "chefin")).toBeFalsy();
  expect(satz("Trag bei Alba Testmann den Notfallkontakt ein: Mia Muster, 0170 0000001", "verwaltung")).toBeFalsy();
});
it("die Regeln eines Kunden überleben jedes Speichern der Stammdaten", () => {
  const k = { name: "Kunde Zwei", lnwMitIstzeiten: true, lnwUezAb: 9, sperreSeit: "2026-12-25", sperreGrund: "offen" }, n = normSd({ ...SD(), kundenStammdaten: [k, { name: "Kunde Eins" }] }).kundenStammdaten;
  expect(n[0]).toMatchObject(k); expect(Object.keys(n[1])).not.toContain("sperreSeit"); expect(normSd(normSd({ ...SD(), kundenStammdaten: [k] })).kundenStammdaten[0]).toMatchObject(k);
});
it("ein Satz mit « und » wird ganz gelesen, bevor ihn jemand teilt ; ein Notfall geht vor", () => {
  const o = { welt: welt(), kontext: K("lohn"), jetzt: JETZT, faden: [] };
  expect((mundFrueh(["zeig mr wer no koine stonda hot ond schick dene glei a erinnerung"], o) || {}).satz).toMatch(/^Fordere die Ist-Zeiten/u);
  expect(mundFrueh(["Joris ist vom Zug erfasst und blutet"], o)).toBeNull(); expect(mundFrueh(["zeig mir wer keine stunden hat und schick denen eine erinnerung"], { ...o, kontext: K("mitarbeiter") })).toBeNull();
});
