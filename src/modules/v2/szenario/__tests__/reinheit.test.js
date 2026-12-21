// Pureté du lot scénario : aucun fichier n'atteint la paie, même transitivement (règle REPRISE 16.12), ni supabase,
// ni réseau. Les modules de T-C qui atteignent la paie (resilienz/index.js, resilienz/buero.js : traegerAm →
// tagesbericht/logic → feiertageLand → lohnEinstellungenWirkung) ne sont PAS importés ; seuls kosten.js et anwendung.js le sont.
import { describe, it, expect } from "vitest";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const lot = join(dirname(fileURLToPath(import.meta.url)), "..");
const quellen = readdirSync(lot).filter((f) => f.endsWith(".js")).map((f) => join(lot, f));
const PAIE = /(^|\/)lohn[^/]*$|lohnsaetze|\/src\/lib\/lohn|\/src\/modules\/lohn\/|AbwesenheitenView/i;

describe("R-B vague 2 · pureté", () => {
  it.each(quellen)("%s : aucune paie atteinte ; ni supabase, ni réseau, ni paquet", (f) => {
    const r = reinheit(f);
    expect(r.dateien.filter((d) => PAIE.test(d))).toEqual([]);
    expect(r.dateien.filter((d) => /resilienz\/(index|buero)\.js$/.test(d))).toEqual([]);
    expect(r.verboten).toEqual([]);
  });
  it("profile.js (§11) n'importe rien", () => {
    expect(reinheit(join(lot, "profile.js")).dateien.length).toBe(1);
  });
});
