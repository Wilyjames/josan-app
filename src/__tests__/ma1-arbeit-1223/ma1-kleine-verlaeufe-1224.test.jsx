// 24.12.2026 · MA-1 — DIE KLEINEN VERLÄUFE (Fahrzeug, LN, Zeiterfassung, Konditionen) : nicht gelesen ist nicht leer.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { readFileSync } from "node:fs";
import { verlaufTeilen, verlaufTeilenAnmelden } from "../../lib/verlaufTeilen.js";
import { dazu, istGefallen } from "../../modules/verlauf/frisch.js";
import { AkteJournal } from "../../modules/fuhrpark/components/FahrzeugAkte.jsx";
import { HistorieTafel } from "../../modules/zeitbefund/components/Zeiterfassung.jsx";

const marke = (l) => Object.defineProperty(l, "unvollstaendig", { value: true, enumerable: false });
const zeile = (id, ts = "2026-12-24T08:00:00Z") => ({ id, ts, domaene: "fuhrpark", aktion: "fahrzeug_geaendert", ref: "fz-1" });
const lies = (p) => readFileSync(new URL("../../" + p, import.meta.url), "utf8");

describe("die Marke übersteht das Neulesen", () => {
  it("gelesen, dann gefallen → gefallen ; gefallen, dann wirklich leer → leer", async () => {
    const qc = new QueryClient(), key = ["eventlog", "probe"]; verlaufTeilenAnmelden(qc);
    const holen = (l) => qc.fetchQuery({ queryKey: key, queryFn: async () => l, staleTime: 0 });
    await holen([zeile("a")]); await holen(marke([])); expect(istGefallen(qc.getQueryData(key))).toBe(true);
    await holen([]); expect(istGefallen(qc.getQueryData(key))).toBe(false);
  });
  it("ohne Marke bleibt die gleiche Liste dieselbe (kein Neuzeichnen)", () => {
    const alt = [zeile("a")]; expect(verlaufTeilen(alt, [zeile("a")])).toBe(alt);
  });
});

describe("abgeschnitten ist nicht gefallen", () => {
  it("mehr als 5000 Zeilen : keine ganze Lesung im Takt, und die Marke bleibt an der ergänzten Liste", () => {
    const lang = marke([zeile("a")]); expect(istGefallen(lang)).toBe(false);
    const r = dazu(lang, [zeile("b", "2026-12-24T09:00:00Z")]); expect(r.map((e) => e.id)).toEqual(["b", "a"]); expect(r.unvollstaendig).toBe(true);
    expect(lies("modules/verlauf/components/VerlaufView.jsx")).toContain("gefallen: unvollstaendig && !alle.length");
  });
});

describe("die Schirme", () => {
  const journal = (daten) => { const qc = new QueryClient(); qc.setQueryData(["eventlog", "fuhrpark"], daten);
    return renderToStaticMarkup(h(QueryClientProvider, { client: qc }, h(AkteJournal, { f: { id: "fz-1" } }))); };
  it("Fahrzeug : gefallen → « Erneut laden » ; leer → nichts davon", () => {
    expect(journal(marke([]))).toMatch(/konnte nicht gelesen werden[^]*Erneut laden/);
    expect(journal([])).not.toContain("Erneut laden"); expect(journal([zeile("a")])).toContain("Journal (1)");
  });
  const Z = { id: "z1", praesenz: {}, ist: null, durchfuehrung: {}, korrekturen: [], klaerung: null };
  const tafel = (p) => renderToStaticMarkup(h(HistorieTafel, { zeile: Z, onSchliessen: () => {}, onErneut: () => {}, onMehr: () => {}, ...p }));
  it("Zeiterfassung : erst « Wird geladen … », gefallen mit « Erneut laden », leer mit seinem Satz", () => {
    expect(tafel({ verlauf: null, liest: true })).toContain("Wird geladen"); expect(tafel({ verlauf: null, liest: true })).not.toContain("konnte nicht");
    expect(tafel({ verlauf: null })).toMatch(/konnte nicht gelesen werden[^]*Erneut laden/); expect(tafel({ verlauf: [] })).toContain("Keine Journalzeile zu dieser Zelle.");
  });
  it("LN und Zeiterfassung nehmen die gemeinsame Regel ; der Takt läuft nur im offenen Reiter", () => {
    const ln = lies("modules/ln/components/LnManagementView.jsx"); expect(ln).toContain('istGefallen(verlauf) ? "—" : verlauf.length'); expect(ln.split("<VerlaufFrisch ").length).toBe(2);
    expect(lies("modules/ln/hooks.js")).not.toContain("useVerlaufFrisch"); expect(lies("modules/zeitbefund/components/Zeiterfassung.jsx")).toContain("setVerlauf(istGefallen(l) ? null : l || [])");
  });
});
