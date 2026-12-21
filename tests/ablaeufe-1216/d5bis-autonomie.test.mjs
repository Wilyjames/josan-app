// DISSECTION-5bis (16.12.2026) — banc docs-only du périmètre central de l'autonomie (jumeau, autopilot, chaînes, crons).
// Exige : la lecture intégrale prouvée (registre d5bis/registre-lecture.json), D5.json à jour de sa fusion, et pour chaque
// Ablauf l'événement, la détection, le signal, l'endSignal, les 5 niveaux de chaque pas avec le code qui les exécute
// (sinon « Regler ohne Wirkung »), des lignes citées qui existent, un profil du format par pas, aucune ligne de paie.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import { execFileSync } from "node:child_process";

const DISS = "docs/ablaeufe-1216/dissection";
const d5 = JSON.parse(fs.readFileSync(`${DISS}/D5.json`, "utf8"));
const listen = fs.readdirSync(`${DISS}/d5bis`).filter((f) => /^lot-\d\d\.liste$/.test(f))
  .flatMap((f) => fs.readFileSync(`${DISS}/d5bis/${f}`, "utf8").split("\n").filter(Boolean));
const PROFILE = new Set(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn",
  "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm", "mitarbeiter", "jedes", "system"]);
const LOHN = /(^|\/)lohn[^/]*$|lohnsaetze|src\/lib\/lohn|src\/modules\/lohn\/|AbwesenheitenView\.jsx|(^|\/)woche\.js$|vertretungQuelle\.js|lohnPruefung\.js/;
const BELEG = /((?:src|supabase|scripts)\/[\w./\-[\]]+\.(?:jsx?|mjs|cjs|ts|tsx|sql|json)):(\d+)/g;
const zeilen = new Map();
const zeilenVon = (f) => { if (!zeilen.has(f)) zeilen.set(f, fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n").length : 0); return zeilen.get(f); };
const belege = (o) => [...JSON.stringify(o).matchAll(BELEG)].map((m) => [m[1], Number(m[2])]);

describe("DISSECTION-5bis", () => {
  it("LECTURE INTÉGRALE PROUVÉE sur les 620 fichiers des 12 lots", () => {   // 18.12 (B) : 621 − planspiel1215/lesen/verantwortung.js, effacé le 16.12 par 4541958b58
    expect(listen.length).toBe(620);
    const aus = execFileSync("node", ["scripts/lecture/registre-pruefen.mjs", `${DISS}/d5bis/registre-lecture.json`, ...listen], { encoding: "utf8" });
    expect(aus).toContain("LECTURE INTÉGRALE PROUVÉE");
  });
  it("aucun fichier de paie dans le périmètre lu", () => {
    expect(listen.filter((f) => LOHN.test(f))).toEqual([]);
  });
  it("D5.json et D5.md sont la sortie exacte de la fusion", () => {
    expect(() => execFileSync("node", [`${DISS}/d5bis/zusammenfuehren.mjs`, "--check"], { encoding: "utf8" })).not.toThrow();
  });
  it("chaque Ablauf porte événement, détection, signal et endSignal", () => {
    const faux = d5.ablaeufe.filter((a) => !["db_schreiben", "frist_cron", "signal", "app_eingabe"].includes(a.ereignis?.art)
      || !a.erkennung || !a.signal || !a.endSignal || !a.schritte.length).map((a) => a.id);
    expect(faux).toEqual([]);
  });
  it("chaque pas : un profil du format, les 5 niveaux, et pour chaque niveau le code qui l'exécute ou « Regler ohne Wirkung »", () => {
    const faux = [];
    for (const a of d5.ablaeufe) for (const s of a.schritte) {
      if (!PROFILE.has(s.profil)) faux.push(`${a.id}#${s.nr} profil ${s.profil}`);
      for (const n of ["1", "2", "3", "4", "5"]) {
        if (typeof s.stufen?.[n] !== "string") faux.push(`${a.id}#${s.nr} Stufe ${n} fehlt`);
        else if (!s.ausfuehrung?.[n] && !s.stufen[n].startsWith("Regler ohne Wirkung")) faux.push(`${a.id}#${s.nr} Stufe ${n}`);
      }
    }
    expect(faux).toEqual([]);
  });
  it("chaque ligne citée existe (Abläufe, Regler ohne Wirkung, Schutz, Altkatalog, paie)", () => {
    const faux = belege({ a: d5.ablaeufe, r: d5.regler_ohne_wirkung, s: d5.schutz, k: d5.katalog_alt, l: d5.lohn_einstiege, y: d5.synthese,
      g: d5.gestes.filter((g) => String(g.notiz || "").startsWith("D5bis")) })
      .filter(([f, n]) => zeilenVon(f) < n || n < 1).map(([f, n]) => `${f}:${n}`);
    expect([...new Set(faux)]).toEqual([]);
  });
  it("aucune ligne de paie citée dans les Abläufe ; les entrées vers la paie portent « Lohn — D-LOHN »", () => {
    expect(belege(d5.ablaeufe).filter(([f]) => LOHN.test(f)).map(([f, n]) => `${f}:${n}`)).toEqual([]);
    expect(d5.lohn_einstiege.filter((x) => x.marke !== "Lohn — D-LOHN")).toEqual([]);
  });
  it("les `weiter` pointent sur des Abläufe du catalogue ; chaque Ablauf isolé a un branchement proposé", () => {
    const ids = new Set(d5.ablaeufe.map((a) => a.id));
    expect(d5.ablaeufe.flatMap((a) => a.weiter.filter((w) => !ids.has(w)).map((w) => `${a.id}>${w}`))).toEqual([]);
    expect(d5.isoliert.filter((x) => !x.anschluss_de || x.anschluss_de.length < 12).map((x) => x.ablauf)).toEqual([]);
  });
  it("l'ancien catalogue : un jugement par modèle touché, parmi ersetzt / identisch / veraltet", () => {
    const modelle = new Set(JSON.parse(fs.readFileSync("src/lib/zwilling/katalogModelle-1204.gen.json", "utf8")).modelle.map((m) => m.id));
    expect(d5.katalog_alt.filter((k) => !modelle.has(k.id) || !["ersetzt", "identisch", "veraltet"].includes(k.urteil)).map((k) => k.id)).toEqual([]);
    expect(d5.katalog_alt.length + d5.katalog_alt_nicht_beruehrt.length).toBe(modelle.size);
  });
  it("les 5 niveaux sont ceux de STUFEN (zwillingRegler/etape7/stand.js)", () => {
    const code = fs.readFileSync("src/modules/zwillingRegler/etape7/stand.js", "utf8");
    for (const s of d5.stufen) expect(code).toContain(`{ n: ${s.n}, name: "${s.name}"`);
  });
  it("aucune adresse mail dans les textes", () => {
    const t = JSON.stringify({ a: d5.ablaeufe, r: d5.regler_ohne_wirkung, s: d5.schutz, z: d5.zweifel });
    expect(t.match(/[\w.+-]+@[\w-]+\.[a-z]{2,}/gi) || []).toEqual([]);
  });
});
