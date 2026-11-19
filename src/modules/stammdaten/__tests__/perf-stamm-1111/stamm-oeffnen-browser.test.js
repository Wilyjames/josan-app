// ============================================================
//  M3.perf-stamm (11.11.2026) — BANC : ce que Stammdaten lit à l'ouverture, Büro (verwaltung) et GF (chefin).
//  Navigateur (Chromium) + build de prod local + monde PGlite (boot-bank) ; aucun réseau hors 127.0.0.1.
//  Rouge sur la prod a8a8357607 :
//    · `state:fuelreq` (Lohnabzüge, kv_tabellen_lesen) lu à l'ouverture, Büro et GF, pour un tiroir 🔗 fermé ;
//    · EIN (read_from["stamm:faul"]) : l'interrupteur n'existe pas — Büro lit verlauf_seite + eventlog_archiv_stand,
//      GF lit state:lohnkonditionen, pour des blocs en bas de page (≥ 5 000 px sous l'écran).
//  Vert avec la FAUTE (App.jsx, 8 lignes remplacées) + src/modules/stammdaten/{VerbundenTiroir.jsx,stammVorladen.js}.
//  Les lectures en double « GET groupé puis app_state_eigen_viele_lesen » (couche src/lib) sont à M3.perf-double :
//  ce banc les compte sans les juger.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import path from "node:path";
import os from "node:os";

const DIST = path.join(process.env.BANK_TMP || os.tmpdir(), "perf-stamm-1111-dist");
const SKRIPT = path.join("src", "modules", "stammdaten", "__tests__", "perf-stamm-1111", "stamm-oeffnen.mjs");
const lauf = (args) => {
  const aus = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 900000, maxBuffer: 1 << 26 });
  return JSON.parse(aus.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
const zahl = (liste, re) => liste.filter((k) => re.test(k)).length;
let aus, ein;
beforeAll(() => { aus = lauf(["--neu-bauen"]); ein = lauf(["--ein"]); }, 1800000);

describe("Stammdaten · ouverture — Lohnabzüge (state:fuelreq) seulement au tiroir 🔗", () => {
  for (const r of ["verwaltung", "chefin"]) {
    it(`${r} : 0 lecture de state:fuelreq à l'ouverture, 1 à l'ouverture du tiroir`, () => {
      const p = aus.profile[r];
      expect(zahl(p.oeffnen, /fuelreq/), p.oeffnen.join(" | ")).toBe(0);
      expect(p.tiroir.geoeffnet).toBe(true);
      expect(zahl(p.tiroir.req, /fuelreq/), p.tiroir.req.join(" | ")).toBe(1);
    });
    it(`${r} : aucune requête hors du double`, () => { expect(aus.profile[r].fremd).toEqual([]); expect(ein.profile[r].fremd).toEqual([]); });
  }
});

describe("Stammdaten · interrupteur read_from[\"stamm:faul\"]", () => {
  it("AUS (prod) : comme avant — le Verlauf Büro et les Abweichungen GF se lisent à l'ouverture", () => {
    expect(zahl(aus.profile.verwaltung.oeffnen, /verlauf_seite/)).toBe(1);
    expect(zahl(aus.profile.chefin.oeffnen, /lohnkonditionen/)).toBe(1);
  });
  it("EIN · Büro : ni verlauf_seite ni eventlog_archiv_stand à l'ouverture ; lus quand la page approche du bas", () => {
    const p = ein.profile.verwaltung;
    expect(zahl(p.oeffnen, /verlauf_seite|eventlog_archiv_stand/), p.oeffnen.join(" | ")).toBe(0);
    expect(zahl(p.unten.req, /verlauf_seite/), p.unten.req.join(" | ")).toBe(1);
    expect(p.unten.platzhalter).toBe(0);
  });
  it("EIN · GF : state:lohnkonditionen n'est pas lu à l'ouverture ; lu quand la page approche des Stundensätze", () => {
    const p = ein.profile.chefin;
    expect(zahl(p.oeffnen, /lohnkonditionen/), p.oeffnen.join(" | ")).toBe(0);
    expect(zahl(p.unten.req, /lohnkonditionen/), p.unten.req.join(" | ")).toBe(1);
  });
  it("EIN · requêtes à l'ouverture : Büro ≤ 4 (avant 7), GF ≤ 3 (avant 5) — hors la lecture fraîche de l'écran ArbZG (hotfix 13.11, GF seule), comptée à part", () => {   // 19.11.2026 (M6.perf, ticket qepo) : l'écran « Arbeitszeitregelung » (ArbzgRegelungSchalter.jsx, ordre du propriétaire du 13.11, un jour APRÈS ce banc) lit read_from à frais au montage, en tête de page, pour qui porte sonder.arbzg_regelung (GF, Master) : voulu (« l'état affiché est celui LU »). Le seuil de 3 reste pour tout le reste ; la lecture ArbZG est exigée 1 fois pour GF, 0 pour Büro.
    const arbzg = (p) => zahl(p.oeffnen, /^GET app_config\(read_from\)$/); const rest = (p) => p.oeffnen.filter((k) => !/^GET app_config\(read_from\)$/.test(k));
    expect({ verwaltung: arbzg(ein.profile.verwaltung), chefin: arbzg(ein.profile.chefin) }, "la lecture fraîche de l'écran ArbZG : GF seule").toEqual({ verwaltung: 0, chefin: 1 });
    expect(ein.profile.verwaltung.oeffnen.length, ein.profile.verwaltung.oeffnen.join(" | ")).toBeLessThanOrEqual(4); expect(rest(ein.profile.chefin).length, ein.profile.chefin.oeffnen.join(" | ")).toBeLessThanOrEqual(3);
  });
});

describe("Stammdaten · nœuds (Büro/GF : aucune matrice de droits — réservées à rechte.write, Administrator)", () => {
  it("les matrices ne comptent pas : 0 nœud de matrice pour Büro et GF", () => {
    expect(aus.profile.verwaltung.matrizen).toBe(0);
    expect(aus.profile.chefin.matrizen).toBe(0);
  });
});
