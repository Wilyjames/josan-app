// ZWILLING-SMART-1, 25.12.2026 — DIE GRUPPEN IM CHAT, gesagt und bis zum « Ja » gespielt : dieselbe Tür wie auf dem Bildschirm (chat/gruppen.js), der Speicher der Vorführung, alles erfunden.
// Die Regel, die hier zählt : eine genannte Gruppe wird nie zu « allen draußen ».
import { it, expect, vi, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
const KARTE = {}; vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" })); vi.mock("../../modules/assistent/handelnKonto.js", async (o) => ({ ...(await o()), kontoHandelnAn: () => true }));
schalterLeserSetzen(() => KARTE);
const { bueroBefehl, bueroLesen } = await import("../../modules/assistent/handelnBuero.js"), { unterwegs } = await import("../../modules/assistent/unterwegs.js"), { chatGruppenTueren, CHATGRUPPEN_GESTEN } = await import("../../modules/assistent/voll1224/chatGruppen1225.js");
const { gruppenServer, _gruppenDemo } = await import("../../modules/chat/gruppen.js"), JETZT = new Date("2026-12-24T09:00:00Z");
const MA = ["Eva Einsatz", "Tim Teamleiter", "Anna Arndt", "Ben Bauer", "Cem Cakir", "Otto Ohnekonto"].map((name, i) => ({ id: `m${i}`, name })), WELT = { file: {}, wissen: {}, data: { stammdaten: { mitarbeiter: MA, kunden: [], preis: 1.8 }, weeks: [] } }, K = (d) => ({ drole: d, person: { name: "Kim Büro" } });
const befehl = (s, d = "chefin") => bueroBefehl(s, { welt: WELT, kontext: K(d), jetzt: JETZT }), karte = async (s, d = "chefin") => bueroLesen(befehl(s, d), { welt: WELT, kontext: K(d), jetzt: JETZT });
const halt = (b) => ((b.pruefungen || []).find((p) => p.art === "halt") || {}).text, zeile = (b, k) => (b.fakten || b.zeilen || []).find((z) => z[0] === k)?.[1];
/** Der ganze Weg : der Satz, wie Wily ihn liest, dann die Karte, dann « Ja ». */
const gelesen = (s, d = "chefin") => { const r = unterwegs(s, { welt: WELT, kontext: K(d), jetzt: JETZT, faden: [], ordre: (q) => befehl(q, d) }); return (r && r.satz) || s; };
const tun = async (s, d) => { const b = await karte(gelesen(s, d), d); expect([s, halt(b)]).toEqual([s, undefined]); const x = b.auftrag.schritte.at(-1), t = chatGruppenTueren(), r = await t[x.porte](x.args); expect([s, r.ok, r.refus && r.refus.text]).toEqual([s, true, undefined]); return { ...x, zurueck: () => t[`${x.porte}Zurueck`](x.args) }; };
const g1 = async () => gruppenServer.lesen("demo-g1"), letzte = async (g) => (await gruppenServer.lesen(g)).nachrichten.at(-1);
beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); for (const k of Object.keys(KARTE)) delete KARTE[k]; Object.assign(KARTE, { "josan:zwilling_eins_1223": "an" }); });

it("Sätze, gesprochen und mit Tippfehlern : jede Gruppe kommt bei ihrem Auftrag an", () => {
  const L = {
    chatgruppe_schreiben: ["Schreib in die Gruppe Halle 3: Helme mitbringen", "schreib in die gruppe tanken dass die karte gesperrt is", "in die lagergruppe: morgen is inventur", "Schick der Gruppe „Winterdienst“: Treffpunkt ist um 6 Uhr", "poste in der Gruppe Lager: Tor ist zu", "schreib mal was in die gruppe wegen dem termin", "Sag der Lagergruppe Bescheid: heute kein Stapler"],
    chatgruppe_neu: ["Leg die Gruppe „Winterdienst“ an mit Anna Arndt und Ben Bauer", "mach mir ne neue gruppe winterdienst mit anna und ben", "Ich brauch eine neue Gruppe Notdienst mit Tim", "gründe eine gruppe Lager mit Eva"],
    chatgruppe_leute: ["Hol noch den Cem in die Gruppe Halle 3.", "Nimm Ben Bauer aus der Gruppe Halle 3 heraus", "schmeiß ben aus der gruppe halle 3", "Füg Tim zur Gruppe Halle 3 hinzu", "die Anna gehört noch in die Gruppe Brückensanierung"],
    chatgruppe_name: ["Benenn die Gruppe Halle 3 in Halle 4 um", "die gruppe tanken soll jetzt kraftstoff heißen", "Gruppe Lager umbenennen in Material"],
    chatgruppe_verlassen: ["Verlass die Gruppe Halle 3", "ich will aus der gruppe sommerfest raus", "nimm mich aus der Gruppe Lager raus"],
    chatgruppe_wer: ["wer is eigentlich alles in der lagergruppe", "Wer ist in der Gruppe Halle 3?", "Zeig mir die Mitglieder der Gruppe Tanken", "welche Leute sind in der Gruppe Lager drin?"],
    chat_stumm: ["Stell das Dispo-Team stumm", "Stell die Unterhaltung mit Eva Einsatz stumm", "mach das dispo team wieder laut"],
  }; const falsch = [];
  for (const [id, saetze] of Object.entries(L)) for (const s of saetze) { const q = gelesen(s), b = befehl(q); if (!b || !b.buero || b.buero.id !== id) falsch.push(`${s} → ${q} : ${b && b.buero && b.buero.id}`); } expect(falsch).toEqual([]);
});
it("eine genannte Gruppe wird nie zu « allen draußen » ; Leute auf einer Baustelle bleiben Leute", () => {
  for (const s of ["Schreib in die Gruppe Lager: Tor zu", "sag in der Tankgruppe: Karte gesperrt", "schreib in die gruppe: tor zu", "Nachricht in die Gruppe Sommerfest: wer bringt Salat mit"]) expect([s, /draußen|allen/iu.test(gelesen(s))]).toEqual([s, false]);
  for (const s of ["Schreib allen draußen: Morgen Jacke mitbringen", "Schreib der Gruppe der Fahrer: Bitte tanken", "Bring das Material in die Materialgruppe Zaun"]) expect([s, CHATGRUPPEN_GESTEN.some((g) => g.id === (((befehl(gelesen(s)) || {}).buero || {}).id))]).toEqual([s, false]);
});
it("die Karte bleibt dieselbe, wenn « Ja » sie noch einmal liest ; danach darf derselbe Text ein zweites Mal hinaus", async () => {
  const s = "Schreib in die Gruppe Halle 3: Bitte Westen mitbringen", nid = async () => (await karte(s)).auftrag.schritte.at(-1).args.nid, a = await nid(); expect(await nid()).toBe(a); expect(gelesen("schreib in die gruppe halle 3: Bitte Westen mitbringen")).toMatch(/: Bitte Westen mitbringen$/u); await tun(s); expect(await nid()).not.toBe(a);
});
it("verlassen : wer als einzige Person verwaltet, erfährt es vor dem « Ja »", async () => { expect(halt(await karte("Verlass die Gruppe Halle 3"))).toMatch(/Nur du verwaltest/u); });
it("schreiben, zurückziehen", async () => {
  const x = await tun("schreib in die gruppe halle 3: helme mitbringen"); expect(await letzte("demo-g1")).toMatchObject({ text: "Helme mitbringen", mein: true }); expect((await x.zurueck()).ok).toBe(true); expect((await letzte("demo-g1")).zurueckgezogen).toBe(true);
});
it("aufnehmen, herausnehmen, umbenennen, und jedes zurück", async () => {
  const drin = async () => (await g1()).mitglieder.map((m) => m.name).sort(), war = await drin(), a = await tun("Hol noch den Cem in die Gruppe Halle 3."); expect(await drin()).toContain("Cem Cakir"); await a.zurueck(); expect(await drin()).toEqual(war);
  const b = await tun("schmeiß ben aus der gruppe halle 3"); expect(await drin()).not.toContain("Ben Bauer"); await b.zurueck(); expect(await drin()).toEqual(war);
  const c = await tun("Benenn die Gruppe Halle 3 in Halle 4 um"); expect((await g1()).name).toBe("Halle 4"); await c.zurueck(); expect((await g1()).name).toBe("Sicherheitsunterweisung Halle 3");
});
it("anlegen mit Leuten ; derselbe Name geht kein zweites Mal ; ohne Leute wird gefragt", async () => {
  expect(halt(await karte("Leg die Gruppe „Notdienst“ an"))).toMatch(/Mitglied wählen.*Zum Beispiel/u); await tun("mach mir ne neue gruppe winterdienst mit anna und ben"); const g = (await gruppenServer.meine()).gruppen.find((x) => x.name === "Winterdienst"); expect(g).toMatchObject({ mitglieder: 3, verwalter: true });
  expect(halt(await karte("Nimm Otto in die Gruppe Halle 3 auf"))).toMatch(/Otto Ohnekonto hat kein Konto/u); expect(JSON.stringify(await karte("Leg die Gruppe „Lager“ an mit Anna und Otto"))).toMatch(/Nicht dabei: Otto Ohnekonto hat kein Konto/u);
  expect(halt(await karte("Leg die Gruppe „Winterdienst“ an mit Cem Cakir"))).toMatch(/gibt es schon/u);
});
it("wer ist drin ; eine Gruppe, die es nicht gibt, nennt die vorhandenen ; ohne Recht wird nichts vorbereitet", async () => {
  const b = await karte(gelesen("Wer ist in der Gruppe Halle 3?")); expect(JSON.stringify(b.antwort)).toMatch(/Anna Arndt/u); const n = await karte("Schreib in die Gruppe Sommerfest: Hallo"); expect(halt(n)).toMatch(/„Sommerfest“ finde ich bei dir nicht/u); expect(JSON.stringify(n)).toMatch(/Halle 3/u);
  const alt = _gruppenDemo.meine; const s = await gruppenServer.meine(); try { _gruppenDemo.meine = async () => ({ darf_anlegen: false, gruppen: s.gruppen.map((x) => ({ ...x, verwalter: false })) }); expect(halt(await karte("Leg die Gruppe „Neu“ an mit Anna Arndt"))).toMatch(/oder wer das Recht/u); expect(halt(await karte("Benenn die Gruppe Halle 3 in Halle 9 um"))).toMatch(/nur, wer die Gruppe verwaltet und das Recht/u); expect(halt(await karte("Nimm Ben Bauer aus der Gruppe Halle 3 heraus"))).toMatch(/nur, wer die Gruppe verwaltet und das Recht/u); _gruppenDemo.meine = async () => { throw new Error("Netz"); }; expect(halt(await karte("Schreib in die Gruppe Halle 3: Hallo"))).toMatch(/nicht gelesen/u); } finally { _gruppenDemo.meine = alt; }
});
it("eine Unterhaltung stumm und wieder laut ; eine Gruppe geht nicht, das sagt Wily", async () => {
  const { dmStumm } = await import("../../modules/dispoteam/komm/dmStumm.js"), x = await tun("Stell die Unterhaltung mit Eva Einsatz stumm"); expect(await dmStumm.lesen()).toEqual(new Set(["demo-eva"])); expect(halt(await karte("Stell die Unterhaltung mit Eva Einsatz stumm"))).toMatch(/schon stumm/u); await x.zurueck(); expect(await dmStumm.lesen()).toEqual(new Set());
  expect(halt(await karte("Stell die Gruppe Halle 3 stumm"))).toMatch(/nicht stumm stellen/u);
});
