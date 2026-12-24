// A4 24.12 (Chef, 15 Belege warten) : le refus du serveur reste écrit au-dessus du bouton, avec sa vraie raison ; jamais la clé ; le pied reste visible.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { functions: { invoke: async () => antwort } } }));
let antwort = { data: null, error: null };
const L = await import("../../modules/kraftstoff/lexofficeStatus.js");
const { default: Blatt } = await import("../../modules/kraftstoff/components/LexofficeVorschauBlatt.jsx");
const nein = (status, koerper) => ({ data: null, error: { context: { status, json: async () => { if (koerper === undefined) throw new Error("leer"); return koerper; } } } });
const zeile = { beleg_id: "b", teil_id: null, status: "wartet_freigabe", betrag_aktuell: 60, datei_ids: ["d"], voucher_nummer: "TB-0000000000" };

it("die Antwort des Servers wird zum Grund, das Tor bleibt streng", async () => {
  for (const [st, b, wort] of [[502, { fehler: "lexoffice", klasse: "schluessel" }, /API-Schlüssel/], [502, { fehler: "lexoffice", klasse: "voruebergehend" }, /antwortet gerade nicht/],
    [401, { fehler: "jwt_ungueltig" }, /neu anmelden/], [500, { fehler: "lauf" }, /Fehler aufgetreten/]]) {
    antwort = nein(st, b); const r = await L.lexofficeVorabPruefen("b"); expect(r.ok).toBe(false); expect(r.text).toBe(L.STRENG_NICHT_MOEGLICH); expect(r.grund).toMatch(wort);
  }
  antwort = nein(502, { fehler: "geheim-abc123" }); expect((await L.lexofficeVorabPruefen("b")).grund).toBeUndefined();   // un mot inconnu n'est jamais recopié
  antwort = nein(500); expect((await L.lexofficeVorabPruefen("b"))).toEqual({ ok: false, text: L.STRENG_NICHT_MOEGLICH });
});
it("im Blatt : über dem Knopf, weg während des nächsten Versuchs", () => {
  const h = (p) => renderToStaticMarkup(<Blatt zeile={zeile} name="Test" person="Test" kategorien={[]} onSenden={() => {}} onAbbrechen={() => {}} {...p} />);
  const a = { text: L.STRENG_NICHT_MOEGLICH, grund: "Lexoffice antwortet gerade nicht." }, t = h({ abgelehnt: a });
  const wo = t.indexOf("kraftstoff.lexoffice-vorschau-abgelehnt"); expect(wo).toBeGreaterThan(t.indexOf("kraftstoff.lexoffice-vorschau-fuss")); expect(wo).toBeLessThan(t.indexOf("kraftstoff.lexoffice-vorschau-senden"));
  expect(t).toContain("Nicht gesendet."); expect(t).toContain("Lexoffice antwortet gerade nicht.");
  expect(h({ abgelehnt: a, busy: true })).not.toContain("vorschau-abgelehnt"); expect(h({})).not.toContain("vorschau-abgelehnt");
});
it("der Fuß bleibt beim Scrollen stehen", () => {
  expect(readFileSync(new URL("../../modules/kraftstoff/components/geld-lexoffice-vorschau-1214.css", import.meta.url), "utf8")).toMatch(/\.glv \.glv-fuss\{position:sticky;bottom:0/);
});
