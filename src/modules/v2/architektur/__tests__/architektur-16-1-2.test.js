// V2 · C2-ARCHI (Los 11) · concept 16.1 et concept 16.2 : la chaîne fonctionnelle et la place de chaque responsabilité,
// vérifiées dans le CODE. Lit docs/v2-1216/architektur/ARCHITEKTUR-16.md : chaque `pfad#name` existe et est exporté ;
// les règles de couches (§1b) tiennent sur les imports réels. Lecture seule : aucun moteur modifié, aucun fichier de paie ouvert.
import { describe, it, expect } from "vitest";
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, resolve, relative, dirname } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const ROOT = resolve(__dirname, "../../../../..");
const V2 = join(ROOT, "src/modules/v2");
const DOC = readFileSync(join(ROOT, "docs/v2-1216/architektur/ARCHITEKTUR-16.md"), "utf8");
const PAIE = /(^|\/)lohn|AbwesenheitenView|\/woche\.js$|vertretungQuelle|lohnPruefung/;
const MOTOREN = ["kern", "zeit", "l0", "dossier", "personal", "propagation", "resilienz", "ressourcen", "ausfuehrung", "szenario", "ziel", "modell", "gedaechtnis", "autonomie"];

const abschnitt = (von, bis) => DOC.slice(DOC.indexOf(von), bis ? DOC.indexOf(bis) : undefined);
const verweise = (text) => [...text.matchAll(/`((?:src|docs|scripts)\/[^`#\s]+)(?:#(\w+))?`/g)].map((m) => ({ pfad: m[1], name: m[2] || null }));
const exportiert = (src, name) => new RegExp(`export\\s+(?:async\\s+)?(?:function\\*?|const|let|class)\\s+${name}\\b`).test(src)
  || new RegExp(`export\\s*\\{[^}]*\\b${name}\\b[^}]*\\}`).test(src);
const dateien = (d) => readdirSync(d).flatMap((n) => {
  const p = join(d, n);
  if (statSync(p).isDirectory()) return n === "__tests__" ? [] : dateien(p);
  return /\.m?jsx?$/.test(n) ? [p] : [];
});
const IMPORT = /(?:import|export)\s[^'"]*?from\s*["']([^"']+)["']|import\(\s*["']([^"']+)["']\s*\)/g;
const importe = (f) => [...readFileSync(f, "utf8").matchAll(IMPORT)].map((m) => m[1] || m[2]).filter((s) => s.startsWith("."))
  .map((s) => relative(V2, resolve(dirname(f), s)));

describe("concept 16.1 · 16.2 · chaque renvoi du document existe dans le dépôt", () => {
  const alle = verweise(DOC);
  it("le document cite au moins une brique par étape (10) et par besoin (8)", () => {
    expect(verweise(abschnitt("## 1 ·", "### 1b")).length).toBeGreaterThanOrEqual(10);
    expect(verweise(abschnitt("## 2 ·", "## 3 ·")).length).toBeGreaterThanOrEqual(16);
  });
  for (const { pfad, name } of alle) {
    it(`${pfad}${name ? `#${name}` : ""}`, () => {
      expect(PAIE.test(pfad)).toBe(false);                       // aucun renvoi vers la paie
      expect(existsSync(join(ROOT, pfad))).toBe(true);
      if (name) expect(exportiert(readFileSync(join(ROOT, pfad), "utf8"), name)).toBe(true);
    });
  }
});

describe("concept 16.1 · §1b règles de couches, sur les imports réels", () => {
  it("1 · kern n'importe rien hors de kern", () => {
    const raus = dateien(join(V2, "kern")).flatMap((f) => importe(f)).filter((z) => !z.startsWith("kern/"));
    expect(raus).toEqual([]);
  });
  for (const m of MOTOREN) {
    it(`2 · ${m} : pur transitivement (ni supabase, ni réseau, ni stockage, ni paquet), sans paie`, () => {
      const r = reinheit(join(V2, m, "index.js"));
      expect(r.verboten).toEqual([]);
      expect(r.dateien.filter((x) => PAIE.test(x))).toEqual([]);
    });
  }
  it("3 · aucun moteur n'importe un écran ; de anschluss, seulement fingerabdruck.js", () => {
    const fehler = MOTOREN.flatMap((m) => dateien(join(V2, m)).flatMap((f) => importe(f)
      .filter((z) => z.startsWith("ansicht/") || (z.startsWith("anschluss/") && z !== "anschluss/fingerabdruck.js"))
      .map((z) => `${relative(V2, f)} → ${z}`)));
    expect(fehler).toEqual([]);
  });
  it("4 · calculer n'exécute pas : seul ausfuehrung/ importe ausfuehrung/", () => {
    const fehler = MOTOREN.filter((m) => m !== "ausfuehrung").flatMap((m) => dateien(join(V2, m))
      .flatMap((f) => importe(f).filter((z) => z.startsWith("ausfuehrung/")).map((z) => `${relative(V2, f)} → ${z}`)));
    expect(fehler).toEqual([]);
  });
  it("5 · direction des dépendances = celle écrite au §1b (une nouvelle arête oblige à mettre le document à jour)", () => {
    const kanten = {};
    for (const m of MOTOREN) {
      const ziele = new Set(dateien(join(V2, m)).flatMap((f) => importe(f)).map((z) => (z === "anschluss/fingerabdruck.js" ? z : z.split("/")[0]))
        .filter((z) => z !== m && (MOTOREN.includes(z) || z === "anschluss/fingerabdruck.js")));
      kanten[m] = [...ziele].sort();
    }
    expect(kanten).toEqual({
      // DOSSIER (19.12, grappe (d)) : + dossier → autonomie, zeit et ausfuehrung → autonomie (C2-EINSTELLEN-B lot 23 a754e6b23f, fusion 69 :
      // constantes EINSPRUCH_STUNDEN, STANDARD_STUFE, HORIZONTE) ; + ressourcen → personal (F30 cc7122dbab, fusion 25 : personSchluessel).
      // QUELLEN (19.12) : + gedaechtnis → propagation (COMPTE2 I161 fea5550e9b, gedaechtnis/lesen/rechnungenEcht.js : constante GELD_PROFILE seule ;
      // propagation → kern, donc aucun cycle). anschluss/ n'est pas un moteur : vertretungSicht1219.js → propagation n'entre pas ici.
      // COMPTE2 I158g (sur I161e e810b64385) : arête gedaechtnis → propagation RETIRÉE — rechnungenEcht.js est passé sous ansicht/rechnungen/.
      // propagation → ausfuehrung N'EST PAS ajouté : règle 4 (C2-SIGNALE-CYCLE F3 63d843c1ca, fusion 25, propagation/zyklus.js) — le fichier doit changer.
      // C2-ROUGES-SUITE (21.12) : + dossier → modell (881bb3174ab) ; + dossier, gedaechtnis → ziel (ziel/geldText.js, b397da8470b) ;
      // + gedaechtnis → propagation (lernenEcran1219.js, 4972f1e03c5) ; + personal → modell (equipe.js, 7cf19d1966c) ; + propagation → ziel (unterkunftStorno1220.js → geldText.js, n°91) — §1b nachgeführt.
      kern: [], zeit: ["kern", "l0"], l0: ["kern"], dossier: ["autonomie", "kern", "modell", "zeit", "ziel"], propagation: ["kern", "ziel"], ressourcen: ["kern", "personal"],
      personal: ["kern", "modell", "ziel"], ziel: ["kern", "modell", "personal"], resilienz: ["kern", "personal", "ressourcen", "ziel"],
      szenario: ["kern", "modell", "personal", "resilienz", "ressourcen", "ziel"], ausfuehrung: ["autonomie", "dossier"],
      modell: ["anschluss/fingerabdruck.js", "dossier", "gedaechtnis", "kern", "l0", "zeit"], gedaechtnis: ["anschluss/fingerabdruck.js", "autonomie", "dossier", "kern", "l0", "propagation", "zeit", "ziel"],
      autonomie: [],
    });
  });
});
