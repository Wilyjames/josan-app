// A.l-p028 (11.11.2026) wagon 2 · R3 — codes et textes Postgres / PostgREST
// qui passaient nus : contrainte CHECK (23514), valeur trop longue (22001),
// verrou mortel / sérialisation (40P01, 40001), PGRST116 (0 ligne),
// PGRST202/204/205 et 42883/42P01/42703 (serveur plus ancien que l'app).
import { describe, it, expect } from "vitest";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
const still = (f) => { const w = console.warn; console.warn = () => {}; try { return f(); } finally { console.warn = w; } };
const k = (e) => still(() => fehlerKlartext(e));
const FR = /\b(est|une?|les?|pas|que|par|il|moi|ici|vide|illisible|absente?s?)\b|n.est|s.écrit|préfixe/i;
const TECH = /state:|app_state|[a-z]+_[a-z]+|PGRST|SQLSTATE|undefined|\bnull\b|Error\b|chunk|JSON|constraint|relation|schema/;

describe("R3 · Postgres et PostgREST se disent en allemand", () => {
  const faelle = [
    ['new row for relation "ma_konto" violates check constraint "ma_konto_betrag_check"', /ungültig/],
    ["23514", /ungültig/],
    ["value too long for type character varying(50)", /zu lang/],
    ["ln_einreichen: SQLSTATE 22001", /zu lang/],
    ["deadlock detected", /beschäftigt.*erneut versuchen/],
    ["could not serialize access due to concurrent update", /beschäftigt.*erneut versuchen/],
    ["code 40001", /beschäftigt/],
    ["JSON object requested, multiple (or no) rows returned", /nicht gefunden/],
    ["PGRST116", /nicht gefunden/],
    ["The result contains 0 rows", /nicht gefunden/],
    ["Could not find the function public.glocke_senden(p_id) in the schema cache", /Seite neu laden/],
    ["PGRST202", /Seite neu laden/],
    ["Could not find the 'geloescht_am' column of 'dokumente' in the schema cache", /Seite neu laden/],
    ['relation "public.ma_chat_termine" does not exist', /Seite neu laden/],
    ["function public.team_gruppe_dringend_senden(uuid, text) does not exist", /Seite neu laden/],
    ['column "woche_tag" does not exist', /Seite neu laden/],
    ["code 42883", /Seite neu laden/],
  ];
  for (const [roh, soll] of faelle) it(`« ${roh} »`, () => {
    const t = k(roh);
    expect(t).not.toBe(roh);
    expect(t).toMatch(soll);
    expect(t).not.toMatch(TECH);
  });
  it("avec Kopf : « Senden fehlgeschlagen: deadlock detected »", () => {
    expect(k("Senden fehlgeschlagen: deadlock detected")).toMatch(/^Senden fehlgeschlagen — Der Server war gerade beschäftigt/);
  });
  it("témoins : un nombre nu de métier n'est pas un code", () => {
    for (const s of ["40001 Einträge importiert", "PLZ 23514 Lübeck gespeichert", "Rechnung 22001 gebucht"]) expect(k(s)).toBe(s);
  });
});
