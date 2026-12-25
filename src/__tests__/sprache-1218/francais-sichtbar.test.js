// ============================================================
//  SPRACHE 1218 (18.12.2026) — AUCUN TEXTE FRANÇAIS NE REVIENT À L'ÉCRAN.
//  Le Chef veut une interface allemande. Balayage : scripts/sprache-1218/francais-sichtbar.mjs (fichiers que
//  src/main.jsx importe, de proche en proche ; texte JSX, attributs lus, tt()/alert()…, libellés, catalogues JSON).
//   ① le détecteur : du français est vu (« puis », phrases), l'allemand ne l'est pas (« des » génitif, noms propres) ;
//   ② les sources écrites à la main : 0 texte français visible ;
//   ③ les catalogues JSON générés : aucun texte français hors de la liste datée scripts/sprache-1218/bestand.json
//      (elle ne fait que rétrécir ; un texte qui en sort est nommé, pas rouge) ;
//   ④ le balayage voit ce qu'il doit voir : un module de l'app, pas un outil.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { balayer, franzoesisch, quelleTexte, erreichbar, NOTFALL_TABELLE, signatur, istKatalog, BESTAND_REL } from "../../../scripts/sprache-1218/francais-sichtbar.mjs";
import { POSE_120600 } from "../../../scripts/vernetzung/ereignisse-bauen.mjs";

let funde;
beforeAll(() => { funde = balayer(); }, 600000);

describe("Sprache 1218 · ① le détecteur", () => {
  it("voit le français", () => {
    for (const s of ["Klick auf « Inhalt anzeigen » puis « Als PDF herunterladen »", "la piece de la semence est deja dans state:verwaltung",
      "aucune ligne en table pour cette fiche", "le geste « verwerfen » d'une variante enregistrée", "Les Mitarbeiter ne sont pas prévenus"]) {
      expect(franzoesisch(s), s).toBe(true);
    }
  });
  it("laisse l'allemand", () => {
    for (const s of ["Die Dicke des Fadens ist das Gewicht des Profils", "Genehmigte Nachträge zählen zum Erlös des Projekts",
      "Baustelle La Rochelle angelegt", "Le Mans GmbH gespeichert", "Tour 4 par excellence", "Erst einen Grund angeben", "Läuft gerade", "puis"]) {
      expect(franzoesisch(s), s).toBe(false);
    }
  });
  it("lit les contextes visibles, pas les commentaires ni les comparaisons", () => {
    const code = `// la ligne est un commentaire avec des mots français\nexport const X = () => <div title="avec une ligne pour toi">{tt("puis encore une fois")}<p>Rien n'est fait ici pour vous</p></div>;\nif (a === "avec une ligne pour toi") {}\nconst o = { label: "sans aucune valeur pour le moment" };\n`;
    const t = quelleTexte(code).filter((x) => franzoesisch(x.text)).map((x) => x.kontext).sort();
    expect(t).toEqual(["attr:title", "jsx", "prop:label", "tt()"]);
  });
  it("la réponse à un blessé reste dans la langue de la personne : cette table-là seulement, rien d'autre dans son fichier ni ailleurs", () => {
    const satz = "Quelqu'un est blessé avec une machine ?";
    const code = `const T = { fr: { frage: "${satz}" } };\nconst U = { frage: "${satz}" };\nexport function f() { const T = { frage: "${satz}" }; return T; }`;
    const zeilen = (rel) => quelleTexte(code, rel).filter((x) => franzoesisch(x.text)).map((x) => x.zeile);
    expect(zeilen(NOTFALL_TABELLE.datei)).toEqual([2, 3]);
    expect(zeilen("src/modules/assistent/notfall1225.js")).toEqual([1, 2, 3]);
  });
});

describe("Sprache 1218 · ② ③ l'écran reste allemand", () => {
  it("② sources écrites à la main : aucun texte français visible", () => {
    const quelle = funde.filter((f) => !istKatalog(f.datei)).map((f) => `${f.datei}:${f.zeile} [${f.kontext}] ${f.text.slice(0, 100)}`);
    expect(quelle, "texte français visible : l'écrire en allemand").toEqual([]);
  });
  it("③ catalogues générés : aucun texte français hors de la liste datée (elle ne fait que rétrécir)", () => {
    const bestand = JSON.parse(fs.readFileSync(path.join(process.cwd(), BESTAND_REL), "utf8"));
    const bekannt = new Set(Object.entries(bestand.dateien).flatMap(([d, s]) => s.map((x) => `${d}#${x}`)));
    const neu = funde.filter((f) => istKatalog(f.datei) && !bekannt.has(`${f.datei}#${signatur(f)}`)).map((f) => `${f.datei}:${f.zeile} [${f.kontext}] ${f.text.slice(0, 100)}`);
    expect(neu.slice(0, 20), `${neu.length} texte(s) français NEUF(S) dans un catalogue : corriger le générateur`).toEqual([]);
    const heute = new Set(funde.map((f) => `${f.datei}#${signatur(f)}`));
    const erledigt = [...bekannt].filter((s) => !heute.has(s));
    if (erledigt.length) console.log(`[sprache-1218] ${erledigt.length} texte(s) de la liste ne sont plus à l'écran : relancer node scripts/sprache-1218/francais-sichtbar.mjs --bestand`);
  });
  it("④ le balayage suit l'app : un module de l'app est lu, un outil ne l'est pas", () => {
    const app = erreichbar();
    expect(app.has("src/main.jsx")).toBe(true);
    expect(app.has("src/modules/einsatzsteuerung/saat.js")).toBe(true);
    expect(app.has("src/lib/reparatur/r2Stammdaten.js")).toBe(false);
    expect(app.size).toBeGreaterThan(500);
  });
});

describe("Sprache 1218 · ⑤ les signaux de fin posés en français (vernetzung_folgen)", () => {
  it("chaque ligne française de 20261217120600 a son UPDATE allemand dans 20261218530000, et son inverse", () => {
    const lis = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
    const posee = lis("supabase/migrations/20261217120600_vernetzung_ereignis.sql");
    const neu = lis("supabase/migrations/20261218530000_vernetzung_folgen_deutsch.sql");
    const inv = lis("supabase/rollback/20261218530000_vernetzung_folgen_deutsch_inverse.sql");
    const sql = (t) => t.replace(/'/g, "''");
    let n = 0;
    for (const [de, fr] of POSE_120600) {
      expect(franzoesisch(de), de).toBe(false);
      const k = posee.split(sql(fr)).length - 1;
      expect(k, `${fr} : porté par la migration posée`).toBeGreaterThan(0);
      expect(neu.split(`and signal = '`).length - 1).toBe(inv.split(`and signal = '`).length - 1);
      n += k;
    }
    expect((neu.match(/^update public\.vernetzung_folgen set signal = /gm) || []).length).toBe(n);
    expect((inv.match(/^update public\.vernetzung_folgen set signal = /gm) || []).length).toBe(n);
    expect(neu.split("\n").filter((l) => l && !l.startsWith("--")).join("\n")).not.toMatch(/\b(create|drop|delete|alter)\b/i);
  });
});
