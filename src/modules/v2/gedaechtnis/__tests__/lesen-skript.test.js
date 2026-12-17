// V2 · L6 · vague 2 — le lecteur scripts/v2-gedaechtnis/gedaechtnis-lesen.mjs, testé sur des données INVENTÉES de même
// forme que la prod (processus fils, aucun réseau) : agrégats seulement, aucun nom, aucun montant, aucune requête d'écriture.
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const SKRIPT = resolve(__dirname, "../../../../../scripts/v2-gedaechtnis/gedaechtnis-lesen.mjs");
const NAME = "Testperson Beta";
const lauf = (args) => execFileSync(process.execPath, [SKRIPT, ...args], { encoding: "utf8", env: { PATH: process.env.PATH } });
const MO = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-12-07"];
const B = [75, 90, 75, 90, 75, null], N = [null, 35, 60, 35, 60, 35];

describe("lecteur nurLesend (données inventées)", () => {
  const dir = mkdtempSync(join(tmpdir(), "t-d-"));
  const datei = join(dir, "fixture.json");
  writeFileSync(datei, JSON.stringify({
    tabelle: [
      { id: "00000000-0000-4000-8000-000000000001", bereich: "kraftstoff", status: "Umgesetzt", verantwortlich_profil: null, potenzial_kosten: 400, potenzial_erloes: 0, erreicht: null, wirkung: null, vertrauen: "mittel", created_at: "2026-12-01T08:00:00Z" },
      { id: "00000000-0000-4000-8000-000000000002", bereich: "sonstiges", status: "Wirkung bestätigt", verantwortlich_profil: "dispo:einsatzleiter", potenzial_kosten: 1000, potenzial_erloes: 0, erreicht: 7777, wirkung: "{\"urteil\":\"Wirkung bestätigt\",\"quote\":77}", vertrauen: "hoch", created_at: "2026-12-02T08:00:00Z" },
    ],
    tabelleVerlauf: [{ entscheidung_id: "00000000-0000-4000-8000-000000000002", status: "Wirkung bestätigt", ts: "2026-12-10T08:00:00Z", mit_grund: true }],
    tabelleLohn: 2,
    register: JSON.stringify({ entscheidungen: [{ id: "alt", verantwortlich: NAME, bereich: "sonstiges", status: "Vorgeschlagen" }] }),
    spur: [{ id: 1, am: "2026-12-14T06:00:00Z", art: "planungsfall_erinnert", profil: "dispo:einsatzleiter", anzahl: 4, objekt: null }],
    kette: MO.flatMap((montag, i) => [{ montag, glied: 1, stunden: 100, geschrieben_am: `${montag}T23:00:00Z` },
      ...(B[i] != null ? [{ montag, glied: 3, stunden: B[i], geschrieben_am: `${montag}T23:00:00Z` }] : []),
      ...(N[i] != null ? [{ montag, glied: 5, stunden: N[i], geschrieben_am: `${montag}T23:00:00Z` }] : [])]),
    verlauf: [],
  }));

  it("agrégats par profil, la table l'emporte sur l'ancienne clé, la paie seulement comptée, rejeu Q6 aligné", () => {
    const out = lauf([`--lesen-aus=${datei}`, "--zeitpunkt=2026-12-15T10:00:00Z", "--glied=3"]);
    const j = JSON.parse(out);
    expect(j.quelle).toBe("Testdaten (Datei)");
    expect(j.register).toBe("2 Entscheidungen gelesen · 2 aus dem Lohnbereich nicht gelesen (Tabelle)");
    expect(j.lohn).toBe("2 nicht gelesen (Lohn)");
    expect(Object.keys(j.profile).sort()).toEqual(["einsatzleiter", "kraftstoff"]);
    expect(j.profile.einsatzleiter).toMatchObject({ entscheidungen: 1, ergebnisGemeldet: 1, zugeschriebenerGewinn: "keiner", automatisch: { planungsfall_erinnert: { anzahl: 4, einheit: "Glocken", faelle: "nicht gemessen" } } });
    expect(j.profile.kraftstoff).toMatchObject({ entscheidungen: 1, alsUmgesetztGemeldet: 1 });
    expect(j.q6).toMatchObject({ wochen: 6, ausgerichtetMessbar: true, damalsZuPruefen: [{ glied: 5, grund: "gegenlaeufig" }] });
    // jamais un nom, un id de décision ni un montant
    for (const v of [NAME, "00000000-0000-4000-8000", "7777", "1000", "€"]) expect(out).not.toContain(v);
  });
  it("toutes les requêtes du lecteur sont de lecture seule ; une écriture est refusée ; aucune colonne nominative", () => {
    const probe = execFileSync(process.execPath, ["--input-type=module", "-e",
      `const m = await import(${JSON.stringify(SKRIPT)}); console.log(JSON.stringify({ alle: Object.values(m.ABFRAGEN).every(m.nurLesend), schreiben: ["update public.app_state set value = '1'", "select 1; delete from public.app_state", "with x as (delete from t returning *) select * from x", "insert into t values (1)"].map(m.nurLesend) }));`],
      { encoding: "utf8", env: { PATH: process.env.PATH } });
    expect(JSON.parse(probe)).toEqual({ alle: true, schreiben: [false, false, false, false] });
    const src = readFileSync(SKRIPT, "utf8");
    const abfragen = src.slice(src.indexOf("export const ABFRAGEN"), src.indexOf("});", src.indexOf("export const ABFRAGEN")));
    for (const spalte of [/baustelle_name/, /\bproblem\b/, /\bmassnahme\b/, /von_name/, /vorgeschlagen_von/, /\bgrund\b/, /\bnotiz\b(?! is not null)/, /\bvon\b(?!_)/]) expect(abfragen).not.toMatch(spalte);
    expect(src).not.toMatch(/console\.log\([^)]*process\.env/);
  });
  it("sans argument : usage, code 2 ; sans adresse de prod : « Prod nicht gelesen » (aucun contournement)", () => {
    expect(() => lauf([])).toThrow();
    const out = execFileSync(process.execPath, [SKRIPT, "--prod"], { encoding: "utf8", env: { PATH: process.env.PATH, HOME: dir }, cwd: dir });
    expect(out.trim()).toBe("Prod nicht gelesen: kein VITE_SUPABASE_URL_PRODUKTION (.env oder Umgebung) in dieser Sitzung — nicht umgangen");
  });
});
