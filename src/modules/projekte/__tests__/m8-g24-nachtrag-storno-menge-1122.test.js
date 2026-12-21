// ============================================================
//  M8 · NUIT 21→22.11 · G24 (n°669) — DEUX TROUS QUI RESTAIENT APRÈS AUD-D14-005.
//  ① `nachtragKandidaten` (logic.js) ne libérait que le candidat d'un Nachtrag
//    « abgelehnt » : des heures saisies par erreur puis stornées ne revenaient
//    JAMAIS parmi les candidats.
//  ② une Menge NÉGATIVE s'enregistrait (`nachtragErfassen`, `nachtragAendern`),
//    alors qu'un Betrag négatif est refusé.
//  Correctif derrière `projekte:nachtrag_g24_1122` (AUS par défaut) :
//    AUS = le comportement d'aujourd'hui, octet pour octet (instantanés pris sur 1b24a72e31) ;
//    AN  = « storniert » libère comme « abgelehnt » ; Menge < 0 refusée comme le Betrag.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import * as logic from "../logic.js";
import { projekteRepository } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";

const KEY = "projekte:nachtrag_g24_1122";
const PM = "Planerin Banc";
const projekt = { id: "P-G24", sollStunden: { 100: 1 } };
const ist = { stunden: { 100: 5 } };
const nt = (status) => ({ id: "x-" + status, projektId: "P-G24", status, ref: "st:100" });
const kand = (status) => logic.nachtragKandidaten({ projekt, ist, vorhandene: status ? [nt(status)] : [] });
const holen = async (id) => (await projekteRepository.nachtraege()).find((x) => x.id === id);
const ohneZufall = (o) => JSON.stringify(o, (k, v) => (k === "id" || k === "nachtragId" || /ts$/i.test(k) ? undefined : v));
const ereignisse = async () => (await verlaufListe("projekte")).filter((e) => /^nachtrag_/.test(e.aktion));

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; _readFromFuerBank({}); });
afterEach(() => { _readFromFuerBank({}); setDemo(false); });

describe("G24 · AUS (Standard) = heute, Byte für Byte", () => {
  it("A1 · Kandidaten : storniert sperrt weiter, abgelehnt gibt frei (Instantané 1b24)", () => {
    const aus = ["erfasst", "pruefung", "eingereicht", "genehmigt", "abgerechnet", "abgelehnt", "storniert", null]
      .map((s) => [s, kand(s)]);
    expect(JSON.stringify(aus)).toBe(A1_1B24);
  });
  it("A2 · eine negative Menge wird gespeichert, beim Erfassen wie beim Ändern (Instantané 1b24)", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "P-G24", betreff: "Mehrstunden", menge: -1, einheit: "h", betrag: 120 }, PM);
    const m = await projekteRepository.nachtragAendern(n.id, { menge: -2.5 }, PM);
    expect(ohneZufall([n, m, await holen(n.id)])).toBe(A2_1B24);
    expect((await ereignisse()).map((e) => e.aktion).sort()).toEqual(["nachtrag_erfasst", "nachtrag_geaendert"]);   // le Verlauf se lit du plus récent au plus ancien
  });
  it("A3 · jeder andere Wert als « an » ist AUS", () => {
    _readFromFuerBank({ [KEY]: "ja" });
    expect(kand("storniert")).toEqual([]);
  });
});

describe("G24 · AN (`projekte:nachtrag_g24_1122` = « an »)", () => {
  beforeEach(() => _readFromFuerBank({ [KEY]: "an" }));

  it("B0 · die Konstante trägt den Schlüssel", () => {
    expect(logic.NACHTRAG_G24_SCHALTER).toBe(KEY);
  });
  it("B1 · ein stornierter Nachtrag gibt seinen Kandidaten frei, wie ein abgelehnter", () => {
    const frei = kand(null);
    expect(frei.map((x) => x.ref)).toEqual(["st:100"]);
    expect(kand("storniert")).toEqual(frei);
    expect(kand("abgelehnt"), "Zeuge : abgelehnt bleibt ausgenommen wie heute").toEqual(frei);
    for (const s of ["erfasst", "pruefung", "eingereicht", "genehmigt", "abgerechnet"])
      expect(kand(s), s + " sperrt weiter").toEqual([]);
  });
  it("B2 · Erfassen mit negativer Menge : abgewiesen wie ein negativer Betrag, nichts geschrieben", async () => {
    const betragFehler = await projekteRepository.nachtragErfassen({ projektId: "P-G24", betreff: "X", betrag: -1 }, PM).catch((e) => e.message);
    expect(betragFehler).toBe("Betrag darf nicht negativ sein");
    await expect(projekteRepository.nachtragErfassen({ projektId: "P-G24", betreff: "Mehrstunden", menge: -1, einheit: "h", betrag: 120 }, PM))
      .rejects.toThrow("Menge darf nicht negativ sein");
    await expect(projekteRepository.nachtragErfassen({ projektId: "P-G24", betreff: "Mehrstunden", menge: "-0,5", betrag: 1 }, PM).then((n) => n.menge))
      .resolves.toBe(0);   // unlesbar bleibt 0 wie heute (`+menge || 0`) — nur die echte negative Zahl wird abgewiesen
    expect((await projekteRepository.nachtraege()).filter((x) => x.menge < 0)).toEqual([]);
  });
  it("B3 · Ändern auf negative Menge : abgewiesen, der Nachtrag bleibt unverändert, kein Verlauf", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "P-G24", betreff: "Mehrstunden", menge: 10, einheit: "h", betrag: 1200 }, PM);
    await expect(projekteRepository.nachtragAendern(n.id, { menge: -3 }, PM)).rejects.toThrow("Menge darf nicht negativ sein");
    await expect(projekteRepository.nachtragAendern(n.id, { betrag: -3 }, PM)).rejects.toThrow("Betrag darf nicht negativ sein");
    const x = await holen(n.id);
    expect(x.menge).toBe(10);
    expect(x.verlauf).toEqual([]);
    expect((await ereignisse()).map((e) => e.aktion)).toEqual(["nachtrag_erfasst"]);
  });
  it("B4 · Zeuge : eine positive Menge (und 0) wird angenommen, beim Erfassen wie beim Ändern", async () => {
    const n = await projekteRepository.nachtragErfassen({ projektId: "P-G24", betreff: "Mehrstunden", menge: 10, einheit: "h", betrag: 1200 }, PM);
    expect(n.menge).toBe(10);
    const m = await projekteRepository.nachtragAendern(n.id, { menge: 8.5 }, PM);
    expect(m.menge).toBe(8.5);
    expect(m.verlauf.at(-1).aenderungen.menge).toEqual({ vorher: 10, nachher: 8.5 });
    const o = await projekteRepository.nachtragErfassen({ projektId: "P-G24", betreff: "Pauschale", betrag: 50 }, PM);
    expect(o.menge).toBe(0);
  });
  it("B5 · der Kreislauf : erfasst → storniert → der Kandidat kommt zurück und lässt sich neu erfassen", async () => {
    const vorher = kand(null)[0];
    const n = await projekteRepository.nachtragErfassen({ projektId: "P-G24", ref: vorher.ref, typ: vorher.typ, betreff: vorher.betreff, menge: vorher.menge, einheit: vorher.einheit, betrag: vorher.betrag }, PM);
    expect(logic.nachtragKandidaten({ projekt, ist, vorhandene: await projekteRepository.nachtraege() })).toEqual([]);
    await projekteRepository.nachtragStatus(n.id, "storniert", PM, "Doppelt erfasst");
    const wieder = logic.nachtragKandidaten({ projekt, ist, vorhandene: await projekteRepository.nachtraege() });
    expect(wieder).toEqual([vorher]);
  });
});

// Instantanés pris sur 1b24a72e31 (avant le lot), recopiés tels quels.
const A1_1B24 = "[[\"erfasst\",[]],[\"pruefung\",[]],[\"eingereicht\",[]],[\"genehmigt\",[]],[\"abgerechnet\",[]],[\"abgelehnt\",[{\"ref\":\"st:100\",\"typ\":\"stunden\",\"typLabel\":\"Stunden über Soll\",\"betreff\":\"Funktion 100: 5 h geleistet, 1 h vereinbart\",\"menge\":4,\"einheit\":\"h\",\"betrag\":0,\"detail\":\"\"}]],[\"storniert\",[]],[null,[{\"ref\":\"st:100\",\"typ\":\"stunden\",\"typLabel\":\"Stunden über Soll\",\"betreff\":\"Funktion 100: 5 h geleistet, 1 h vereinbart\",\"menge\":4,\"einheit\":\"h\",\"betrag\":0,\"detail\":\"\"}]]]";
const A2_1B24 = "[{\"projektId\":\"P-G24\",\"nr\":\"N-001\",\"ref\":null,\"typ\":\"frei\",\"typLabel\":\"Frei erfasst\",\"betreff\":\"Mehrstunden\",\"menge\":-1,\"einheit\":\"h\",\"betrag\":120,\"begruendung\":\"\",\"dateien\":[],\"status\":\"erfasst\",\"erfasstVon\":\"Planerin Banc\",\"verlauf\":[]},{\"projektId\":\"P-G24\",\"nr\":\"N-001\",\"ref\":null,\"typ\":\"frei\",\"typLabel\":\"Frei erfasst\",\"betreff\":\"Mehrstunden\",\"menge\":-2.5,\"einheit\":\"h\",\"betrag\":120,\"begruendung\":\"\",\"dateien\":[],\"status\":\"erfasst\",\"erfasstVon\":\"Planerin Banc\",\"verlauf\":[{\"von\":\"erfasst\",\"nach\":\"erfasst\",\"aktion\":\"geaendert\",\"akteur\":\"Planerin Banc\",\"aenderungen\":{\"menge\":{\"vorher\":-1,\"nachher\":-2.5}}}]},{\"projektId\":\"P-G24\",\"nr\":\"N-001\",\"ref\":null,\"typ\":\"frei\",\"typLabel\":\"Frei erfasst\",\"betreff\":\"Mehrstunden\",\"menge\":-2.5,\"einheit\":\"h\",\"betrag\":120,\"begruendung\":\"\",\"dateien\":[],\"status\":\"erfasst\",\"erfasstVon\":\"Planerin Banc\",\"verlauf\":[{\"von\":\"erfasst\",\"nach\":\"erfasst\",\"aktion\":\"geaendert\",\"akteur\":\"Planerin Banc\",\"aenderungen\":{\"menge\":{\"vorher\":-1,\"nachher\":-2.5}}}]}]";
