// R3.3 · Koordination — Entscheidungsfeld: ein neuer Vorgang ergibt eine neue
// Aufgabe, ein Doppelklick weiterhin dieselbe; eine still zurückgegebene alte
// Aufgabe wird nicht mehr als "delegiert" verbucht.
import { readFileSync } from "node:fs";
import { describe, it, expect, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import Entscheidungsfeld from "../components/Entscheidungsfeld.jsx";
import * as sichten from "../sichten.js";
import { entscheidungenFuer, entscheidungId, uebernahmeAufgabe } from "../../../lib/entscheidungen.js";

const SID = "s1-r33-erfunden";
const ID = entscheidungId("einweisung_fehlt", SID);
const welt = () => ({
  jetzt: "2026-09-20T08:00:00.000Z",
  problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
  kontrolleOffen: [], abwesenheitOffen: [], materialNichtBereit: [],
  unterkunftFehlt: [], berichtKritisch: [], todosBlockiert: [],
  einweisungFehlt: [{ sid: SID, baustelle: "Flapo", titel: "AC23", tag: "2026-09-21",
    beginn: "2026-09-21T06:00:00.000Z", autor: "Dispo (erfunden)",
    zeit: "2026-09-19T17:30:00.000Z", person: "M. Ohlsen (erfunden)" }],
  akten: [],
});
const rendern = (todos) => renderToStaticMarkup(
  <Entscheidungsfeld profil="teamleiter" akteur="teamleiter" istErreichbar={() => true}
    onAufgabe={() => {}} onEntscheidungSchliessen={() => {}} welt={welt()} todos={todos} />);

/** Was das Feld beim Klick an die Tür gibt (Entwurf + Vorgangsschlüssel). */
const entwurfAus = (todos) => {
  const e = entscheidungenFuer("teamleiter", welt()).find((x) => !x.nichtGemessen);
  return { ...uebernahmeAufgabe(e, "teamleiter"), clientRequestId: sichten.vorgangsSchluessel(todos, e.id) };
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: "Sabine (erfunden)", rolle: "teamleiter" });
});

describe("R3.3 — Entscheidung: Vorgang und Doppelklick", () => {
  it("Doppelklick (gleiche Liste) ergibt eine Aufgabe; nach Erledigung ergibt ein neuer Vorgang eine neue", async () => {
    expect(typeof sichten.vorgangsSchluessel).toBe("function");
    const a = await koordinationRepository.todoSpeichern(entwurfAus([]));
    const b = await koordinationRepository.todoSpeichern(entwurfAus([]));
    expect(b.id).toBe(a.id);
    await koordinationRepository.todoStatus({ id: a.id, status: "erledigt" });
    const S1 = await sGet(KOORD_KEY, null);
    expect(sichten.offeneAufgabeZurEntscheidung(S1.todos, ID)).toBe(null);
    const c = await koordinationRepository.todoSpeichern(entwurfAus(S1.todos));
    const d = await koordinationRepository.todoSpeichern(entwurfAus(S1.todos));
    expect(c.id).not.toBe(a.id);
    expect(d.id).toBe(c.id);
    expect((await sGet(KOORD_KEY, null)).todos.length).toBe(2);
  });

  it("eine erledigte Aufgabe sperrt Übernehmen/Delegieren nicht mehr, eine offene schon", () => {
    const erledigt = [{ id: "t1", titel: "x", status: "erledigt", refTabelle: "entscheidungen", refId: ID }];
    expect(rendern(erledigt)).not.toContain("Bereits übernommen");
    const offen = [{ id: "t1", titel: "x", status: "zugewiesen", refTabelle: "entscheidungen", refId: ID }];
    expect(rendern(offen)).toContain("Bereits übernommen");
  });

  it("gibt die Tür eine alte Aufgabe zurück, wird weder Journal noch Faden geschrieben", () => {
    const src = readFileSync(new URL("../components/Entscheidungsfeld.jsx", import.meta.url), "utf8");
    const f = src.slice(src.indexOf("const aufgabeAnlegen = useCallback"), src.indexOf("const schliessen = useCallback"));
    expect(f).toMatch(/const ergebnis = await onAufgabe\(entwurf, e\)/);
    const pruef = f.indexOf("ergebnis.besitzerRolle !== entwurf.besitzerRolle");
    expect(pruef).toBeGreaterThan(0);
    expect(pruef).toBeLessThan(f.indexOf("logEreignis("));
    expect(f).toMatch(/entwurf\.clientRequestId = vorgangsSchluessel\(todos, e\.id\)/);
  });
});
