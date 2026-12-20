// ============================================================
//  Planspiel 1215 · H2 — banc du tableau GESTEN (index.js) et des règles dures du dossier gesten/.
//   · chaque réglage : nom allemand, nom technique, fichier et fonction EXISTANTS (le fichier exporte la fonction),
//     RPC déjà présente dans une migration, droits (Leitung ; Selbstständigkeit : chefin seule) ;
//   · aucun profil hors Administrator / Geschäftsführung ne règle ;
//   · Lohn, Machbarkeit, Lexoffice : gris, sans adaptateur ;
//   · le code de gesten/ n'appelle jamais la base (ni supabase, ni .rpc, ni .from) et n'ajoute aucune migration.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const { readFileSync, readdirSync, existsSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { GESTEN, GRAU, zuordnen, geste, LEITUNG } from "../index.js";

const HIER = join(dirname(fileURLToPath(import.meta.url)), "..");
const WURZEL = join(HIER, "..", "..", "..", "..");
let SQL = null;
const rpcBekannt = (n) => {
  if (SQL === null) SQL = readdirSync(join(WURZEL, "supabase", "migrations")).filter((f) => f.endsWith(".sql")).map((f) => readFileSync(join(WURZEL, "supabase", "migrations", f), "utf8")).join("\n");
  return SQL.includes(`function public.${n}(`);
};
const ALLE = ["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"];

describe("GESTEN · le tableau", () => {
  it("sechs Gesten : Ziel, Selbstständigkeit, Fristen, Vertretung, Netz, Stufe einer Katalogzeile (REPRISE 16.12.)", () => {
    expect(GESTEN.map((g) => g.id)).toEqual(["soll", "selbst", "fristen", "vertretung", "netz", "autonomie"]);
    for (const g of GESTEN) {
      expect(g.name).toMatch(/^[A-ZÄÖÜ][\wäöüß ]+$/);
      expect(g.technisch.length).toBeGreaterThan(5);
      for (const f of ["darf", "probe", "ja", "neinText"]) expect(typeof g[f]).toBe("function");
      expect(g.rechte.profile.every((p) => LEITUNG.includes(p))).toBe(true);
      expect(typeof g.rechte.recht).toBe("string");
    }
    expect(geste("selbst").rechte.profile).toEqual(["chefin"]);
    expect(geste("autonomie").rechte.profile).toEqual(["chefin"]);
  });
  it("Datei und Funktion existieren, die RPC steht schon in einer Migration", () => {
    for (const g of GESTEN) {
      const datei = join(WURZEL, g.datei);
      expect(existsSync(datei), g.datei).toBe(true);
      const text = readFileSync(datei, "utf8");
      for (const teil of g.funktion.split(" + ")) {
        const name = teil.replace(/\(\)/g, "").split(".")[0].trim();
        expect(text, `${g.id}: ${name}`).toMatch(new RegExp(`export (async )?(function|const) ${name}\\b`));
      }
      for (const rpc of g.rpc) { expect(text, `${g.id}: ${rpc} im Front`).toContain(`"${rpc}"`); expect(rpcBekannt(rpc), rpc).toBe(true); }
    }
  });
  it("niemand außer Administrator und Geschäftsführung stellt ein, auch mit allen Rechten", () => {
    const alle = { sollRegeln: true, selbstDarf: true, reglerRegeln: true, netzLeitung: true, autonomieDarf: true };
    for (const g of GESTEN) for (const p of ALLE) expect(g.darf(p, alle), `${g.id}/${p}`).toBe(g.rechte.profile.includes(p));
    for (const g of GESTEN) for (const p of LEITUNG) expect(g.darf(p, {}), `${g.id}/${p} ohne Recht`).toBe(false);
  });
});

describe("GRAU · Lohn, Machbarkeit, Lexoffice", () => {
  it("grau, ohne Adapter", () => {
    expect(GRAU.map((x) => x.id)).toEqual(["lohn", "machbarkeit", "lexoffice"]);
    for (const x of GRAU) { expect(geste(x.id)).toBe(null); expect(x.darf).toBeUndefined(); expect(x.ja).toBeUndefined(); }
  });
  it("zuordnen : Maquette-Schlüssel → Geste oder grau", () => {
    expect(zuordnen("soll.glied.3").geste.id).toBe("soll");
    expect(zuordnen("selbst.bereich.planung").geste.id).toBe("selbst");
    expect(zuordnen("frist.geste.speichern").geste.id).toBe("fristen");
    expect(zuordnen("profil.qm.vertretung").geste.id).toBe("vertretung");
    expect(zuordnen("netz.steuerung.uebernehmen").geste.id).toBe("netz");
    expect(zuordnen("autonomie.75626bf8d8").geste.id).toBe("autonomie");
    expect(zuordnen("autonomie.lohn.75626bf8d8").grau.id).toBe("lohn");
    expect(zuordnen("profil.lohn.vertretung").grau.id).toBe("lohn");
    expect(zuordnen("selbst.lohn").grau.id).toBe("lohn");
    expect(zuordnen("soll.glied.6").grau.id).toBe("lohn");
    expect(zuordnen("soll.profilziel.lohn").grau.id).toBe("lohn");
    expect(zuordnen("machbarkeit.pruefen").grau.id).toBe("machbarkeit");
    expect(zuordnen("autopilot.domaene.geld").grau.id).toBe("lexoffice");
    expect(zuordnen("soll.glied.1")).toBe(null);
    expect(zuordnen("zeit.zoom")).toBe(null);
  });
});

describe("gesten/ · règles dures", () => {
  const dateien = readdirSync(HIER).filter((f) => f.endsWith(".js"));
  it("kein Aufruf der Datenbank im Code von gesten/", () => {
    expect(dateien.sort()).toEqual(["autonomie.js", "fristen.js", "index.js", "netzSteuerung.js", "rechte.js", "selbst.js", "soll.js", "vertretung.js"]);
    for (const f of dateien) {
      const t = readFileSync(join(HIER, f), "utf8").replace(/^\s*\/\/.*$/gm, "");
      expect(t, f).not.toMatch(/supabase/);
      expect(t, f).not.toMatch(/\.rpc\(|\.from\(|\.insert\(|\.update\(|\.upsert\(|\.delete\(|fetch\(/);
      expect(t, f).not.toMatch(/from "react"|localStorage|sessionStorage/);
    }
  });
  it("keine verbotenen Schlüssel, keine Lohn-Dateien", () => {
    const verboten = ["notifications:kv", "verlauf:kv", "tagesbericht:datenschutz", "netz:testmodus_1201", "planung:arbzg_streng", "gf:profil_v2", "kvs:lohnsaetze", "rechte:gesundheit_lesen_katalog_1122"];
    for (const f of dateien) {
      const t = readFileSync(join(HIER, f), "utf8");
      for (const k of verboten) expect(t, `${f}: ${k}`).not.toContain(k);
      expect(t, f).not.toMatch(/from "[^"]*(lohn\.js|lohnsaetze\.js|\/lohn\/|lib\/lohn|AbwesenheitenView)/);
    }
  });
});
