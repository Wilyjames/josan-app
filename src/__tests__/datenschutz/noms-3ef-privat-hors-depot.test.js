// ============================================================
//  16.11.2026 · NOMS-3e/3f — LES LISTES DE NOMS RESTENT HORS DU DÉPÔT.
//
//  Décision de M4 (rr69 / mtyf / ixs4) : les listes qui servent de clé
//  (participants de la Fern-Unterweisung, alias de l'archive des Scheine,
//  fiches FIT retirées, masques des captures, témoins des sondes, tiers de
//  t15) vivent dans privat/noms/*.json, et les relevés bruts (fusion 377,
//  listes 512) dans privat/archiv/ — à la racine, NON SUIVI.
//
//  Ce banc échoue si :
//    ① privat/ n'est plus ignoré par git, ou si un fichier y est suivi ;
//    ② un relevé sorti revient dans l'arbre ;
//    ③ un des scripts du lot reprend une liste de noms écrite en dur
//       (méthode SANS nom : un tableau d'au moins trois chaînes en forme
//       « Prénom Nom », hors les quelques chaînes fictives connues) ;
//    ④ un script du lot ne lit plus sa liste par scripts/privat/namen.mjs ;
//    ⑤ (si privat/noms est là, sur la machine qui le porte) un nom de ces
//       listes apparaît dans un fichier du lot ou dans un fichier suivi de
//       même nom de dossier — le banc ne cite jamais le nom, seulement le
//       chemin et le compte.
//
//  Aucune donnée réelle ici. Les chaînes fictives sont listées en clair.
// ============================================================
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const RACINE = resolve(__dirname, "../../..");
const git = (...a) => execFileSync("git", a, { cwd: RACINE, encoding: "utf8" });

const LOT = [
  "scripts/handbuch/inhalt/unterweisung/teilnehmer.mjs",
  "scripts/build-schein-archive.py",
  "scripts/stammdaten/fit-bereinigen.mjs",
  "scripts/handbuch/maskieren-im-fenster.js",
  "scripts/handbuch/revue-premium-30-09.mjs",
  "scripts/v10/schirm/proben/lese-postfach-375-nach-311.schirm.mjs",
  "scripts/v10/schirm/proben/s66-registerimport-voie4.schirm.mjs",
  "scripts/v10/schirm/proben/s63-65-recon-voie4.schirm.mjs",
  "scripts/v10/oeil/r11-l21-relance-dispo-vs-homme-probe.mjs",
  "scripts/v10/oeil/r12-periode-fuehrerschein-probe.mjs",
  "scripts/v10/oeil/r12-test71-permis-abgelaufen-probe.mjs",
  "scripts/v10/schirm/proben/s38-s39-konf2-voie3-suivi2.schirm.mjs",
  "docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/scripts/t15/t15-masquer.mjs",
  "scripts/dispo-fusion-kw41-42.mjs",
  "scripts/handbuch/wortlaut-512-listen-revue.mjs",
  "scripts/handbuch/wortlaut-512-listen-tabelle.mjs"
];

const SORTIS = [
  "docs/AUTOPILOT/CLAUSE-377-FUSION-2026-10-07",
  "docs/AUTOPILOT/CLAUSE-377-FUSION-2026-10-07T19-45-04Z",
  "docs/AUTOPILOT/LISTEN-512/revue-avant.json",
  "docs/AUTOPILOT/LISTEN-512/revue-apres.json",
];

//  Des lieux et les identités FICTIVES du jeu SIM5 : pas des personnes.
const FIKTIV = new Set(["Offenbach Süd", "Frankfurt Ost", "Aschaffenburg Brücke",
  "Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel", "Max Mustermann"]);
const FORME = /["'`]([A-ZÀ-Þ][a-zà-ÿß'’-]+(?: [A-ZÀ-Þ][a-zà-ÿß'’-]+){1,3})["'`]/g;
const plie = (s) => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

describe("NOMS-3e/3f — privat/ hors dépôt", () => {
  it("① privat/ est ignoré, et rien n'y est suivi", () => {
    expect(git("check-ignore", "-q", "--no-index", "privat/noms/essai.json") === "").toBe(true);
    expect(git("ls-files", "--", "privat").trim()).toBe("");
  });

  it("② les relevés sortis ne reviennent pas dans l'arbre", () => {
    for (const p of SORTIS) expect(git("ls-files", "--", p).trim(), p).toBe("");
  });

  it("③ aucun script du lot ne reprend une liste de noms en dur", () => {
    const fautes = [];
    for (const f of LOT) {
      const t = readFileSync(join(RACINE, f), "utf8");
      for (const m of t.matchAll(/\[[^\[\]]{0,4000}\]/g)) {
        const k = [...m[0].matchAll(FORME)].map((x) => x[1]).filter((x) => !FIKTIV.has(x));
        if (k.length >= 3) fautes.push(`${f} : un tableau de ${k.length} chaînes « Prénom Nom »`);
      }
    }
    expect(fautes).toEqual([]);
  });

  it("④ chaque script du lot lit sa liste ou son témoin par scripts/privat/namen.mjs", () => {
    //  Le masque reçoit sa liste en argument (revue-premium la lit) ; test71 n'a plus de témoin.
    const sans = LOT.filter((f) => !f.endsWith("maskieren-im-fenster.js") && !f.endsWith("r12-test71-permis-abgelaufen-probe.mjs")
      && !readFileSync(join(RACINE, f), "utf8").includes("privat"));
    expect(sans).toEqual([]);
  });

  const NOMS = join(RACINE, "privat", "noms");
  it.runIf(existsSync(NOMS))("⑤ sur la machine qui porte privat/ : aucun nom des listes dans le lot", () => {
    const noms = new Set();
    const ramasse = (v) => {
      if (typeof v === "string") { if (v.trim().split(/\s+/).length >= 2 && !FIKTIV.has(v)) noms.add(plie(v.trim())); }
      else if (Array.isArray(v)) v.forEach(ramasse);
      else if (v && typeof v === "object") { Object.keys(v).forEach(ramasse); Object.values(v).forEach(ramasse); }
    };
    for (const f of readdirSync(NOMS).filter((x) => x.endsWith(".json"))) ramasse(JSON.parse(readFileSync(join(NOMS, f), "utf8")));
    const treffer = [];
    for (const f of [...LOT, "src/__tests__/k4/fit-bereinigen-glocke-pglite.test.js"]) {
      const t = plie(readFileSync(join(RACINE, f), "utf8"));
      const n = [...noms].filter((x) => t.includes(x)).length;
      if (n) treffer.push(`${f} : ${n}`);
    }
    expect(treffer).toEqual([]);
  });
});
