// S2 25.12 (trouvé par FONCTIONS-2) — une Funktion n'est jamais prise pour un nom de personne, et chaque Funktion du catalogue se dit avec ses mots.
import { it, expect, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }), auth: { getSession: async () => ({ data: { session: null } }) } } }));
const { mitKuerzel, ohneFunktionen, alsFunktion } = await import("../../modules/assistent/voll1224/funktionsWorte.js"), { fremdesWort } = await import("../../modules/assistent/voll1224/haus-hilfe.js"), { funktionen } = await import("../../modules/assistent/voll1224/planWorte.js"), { planFrei } = await import("../../modules/assistent/voll1224/planFrei.js"), { FUNKTIONS_KATALOG } = await import("../../lib/funktionen.js");
const WORTE = { Sicherungsposten: "SI", Sipo: "SI", Sakra: "SA", Sicherungsaufsicht: "SA", "Sakra Weiche": "SA W", Helfer: "HELFER", Bahnerder: "BAE", BE: "BAE", Lokführer: "MO LF", Schaltantragsteller: "SAS", SAS: "SAS", Bahnübergangsposten: "BÜP", "Hilfs-Bahnübergangsposten": "HBÜP", Hilfsbediener: "HIB", "ATWS-Bediener": "ATWS BED", Weichenschließer: "WS HFE", "Arbeiter Weiche": "ARB W" };
it("chaque mot rend sa Funktion, et ne passe jamais pour un nom", () => {
  for (const [w, k] of Object.entries(WORTE)) { const s = `Setz Enno Sandmark am Dienstag als ${w} in Testdorf ein`; expect(alsFunktion(s), w).toEqual({ funktion: k }); expect(fremdesWort(s, [{ name: "Enno Sandmark" }], { bekannt: ["Testdorf"] }), w).toBe(null); const f = funktionen(s); expect(f.map((x) => x.funktion.replace(/^\d+ /, "")), w).toEqual([k]); }
  for (const f of FUNKTIONS_KATALOG) expect(alsFunktion(`als ${f.name}`), f.name).toEqual({ funktion: f.kuerzel });
  expect(ohneFunktionen("zwei Sicherungsposten und Mara")).toContain("Mara"); expect(mitKuerzel("Pack Enno auf Sakrament")).toBe("Pack Enno auf Sakrament"); expect(fremdesWort("Setz Xaver als Sakra ein", [])).toBe("Xaver");
});
it("un métier que l'app n'a pas : Wily le dit et propose les siennes", () => {
  const welt = { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Enno Sandmark" }] }, weeks: [{ monday: "2026-12-28", blocks: [{ titles: Array(7).fill("Testdorf BÜ") }] }] } }, r = planFrei("Setz Enno am Dienstag als Bauüberwacher in Testdorf ein", { welt, jetzt: new Date("2026-12-25T10:00:00Z") });
  expect(r.frage).toBe("„Bauüberwacher“ gibt es in der App nicht als Funktion. Als was soll Enno Sandmark arbeiten?"); expect(r.wahl[1][1]).toContain("als SA in Testdorf");
});
