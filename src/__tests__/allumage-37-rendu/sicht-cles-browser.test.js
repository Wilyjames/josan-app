// ============================================================
//  M1.allumage (13.11.2026) — CONTRÔLE VISUEL des clés C, D3, D5 (ordre propriétaire 17:14Z, M4 …s7ip ; nav37 …nf28).
//  Arbre = prod 1e9ec7af02 + bancs. Monde : boot-bank + --welt-cles (1 projet + Los + Nachtrag, 2 leçons de client,
//  1 véhicule, 1 dossier, 1 document de Personal ; TOUT INVENTÉ ; mêmes données sous AUS et sous EIN).
//  EIN = projekte:nachtrag_tracker=an, smart.erfahrung_verbunden=ein, smart.verbunden_alle=ein, smart.band_sieben=ein.
//  CE QUI N'EST PAS BRANCHÉ EN PROD (donc pas jugé) : W1 de nachtrag_tracker (pastille du Kasten, facette : FAUTE App.jsx
//  T51-W1 non fusionnée) ; CH10 Akte (étape « Lektion der Baustelle », section « Erfahrung » : patchs Akte non appliqués).
//  Matrice EIN : 390 et 1440 × clair et sombre (jugé ABSOLU) ; AUS 390 clair (témoin : l'élément de la clé est absent).
//  Captures pleine page : $BANK_TMP/sicht-cles-bilder/<ein|aus>-<nr>-<B>-<hell|dunkel>.png — à REGARDER.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const TMP = process.env.BANK_TMP || os.tmpdir();
const DIST = path.join(TMP, "sicht-cles-dist");
const BILDER = path.join(TMP, "sicht-cles-bilder");
const SKRIPT = path.join("src", "__tests__", "allumage-37-rendu", "rendu-37.mjs");
const SCHL = "projekte:nachtrag_tracker=an,smart.erfahrung_verbunden=ein,smart.verbunden_alle=ein,smart.band_sieben=ein";
const NR = ["C-register", "C-alarm", "C-erfassen", "D3-akte", "D5-ln", "D5-fahrzeug", "D5-monat", "D5-dossier", "D5-dokument"];
const MATRIX = [[390, false], [390, true], [1440, false], [1440, true]];
const lauf = (args) => {
  const a = execFileSync(process.execPath, [SKRIPT, "--dist", DIST, "--bilder", BILDER, "--welt-cles", "--nur", NR.join(","), "--schluessel", SCHL, ...args],
    { env: { ...Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(VITEST|VITE_TEST|TEST$|NODE_ENV$|MODE$)/.test(k))), TZ: "Europe/Berlin" },
      encoding: "utf8", timeout: 1700000, maxBuffer: 1 << 26 });
  return JSON.parse(a.split("\n").find((z) => z.startsWith("ERGEBNIS ")).slice("ERGEBNIS ".length));
};
const R = {};
beforeAll(() => {
  R.aus = lauf(["--neu-bauen", "--breite", "390"]);
  for (const [b, d] of MATRIX) R[`${b}-${d}`] = lauf(["--ein", "--breite", String(b), ...(d ? ["--dunkel"] : [])]);
  try { fs.writeFileSync(path.join(TMP, "sicht-cles-ergebnis.json"), JSON.stringify(R, null, 1)); } catch { /* rapport seul */ }
}, 7200000);
const finde = (r, nr) => (r.schirme || []).find((s) => s.nr === nr) || { nr, fehler: "absent du rapport" };
const maengel = (x) => ({ kahl: (x.mass && x.mass.kahl) || [], kleber: (x.mass && x.mass.kleber) || [], fokus: x.fokus || [],
  ueberlauf: x.breite && x.breite.scroll > x.breite.sicht ? [`${x.breite.scroll}>${x.breite.sicht}`] : [],
  zeichenKahl: (x.zeichenMass && x.zeichenMass.kahl) || [], zeichenKleber: (x.zeichenMass && x.zeichenMass.kleber) || [] });

describe("témoin AUS (390, clair) : l'élément de chaque clé est ABSENT", () => {
  for (const nr of NR.filter((n) => n !== "D3-akte")) {
    it(`${nr} : élément absent sous AUS`, () => {
      const a = finde(R.aus, nr);
      expect(a.fehler, `AUS ${nr} : ${JSON.stringify(a.schritte)}`).toBeUndefined();
      expect(a.zeichen, `AUS ${nr}`).toBe(0);
    });
  }
  it("D3-akte : sous AUS, la leçon de l'AUTRE client est encore proposée (« vielleicht »)", () => {
    expect(finde(R.aus, "D3-akte").text || "", JSON.stringify(finde(R.aus, "D3-akte").schritte)).toMatch(/Anderer Kunde/);
  });
});

for (const [b, d] of MATRIX) {
  describe(`EIN · ${b} px · ${d ? "sombre" : "clair"}`, () => {
    for (const nr of NR) {
      it(`${nr} : ouvert, élément présent, thème, rien de collé, aucun bouton natif, focus visible, aucun débordement, 0 sortie`, () => {
        const e = finde(R[`${b}-${d}`], nr);
        console.log("SICHT-CLES-SCHRITTE", b, d ? "dunkel" : "hell", nr, JSON.stringify(e.schritte));
        expect(e.fehler, `EIN ${nr}`).toBeUndefined();
        expect(e.wurzel, `racine ${nr}`).toBe(true);
        expect(e.thema, "thème").toBe(d ? "dark" : "light");
        expect(e.fremd, "sorties").toEqual([]);
        expect(e.zeichen, `élément de la clé (${nr})`).toBeGreaterThan(0);
        expect(maengel(e), `défauts vus (${nr}, ${b}, ${d ? "sombre" : "clair"})`).toEqual({ kahl: [], kleber: [], fokus: [], ueberlauf: [], zeichenKahl: [], zeichenKleber: [] });
      });
    }
    it("D3-akte : la leçon du client « gilt hier », celle de l'autre client sort", () => {
      const t = finde(R[`${b}-${d}`], "D3-akte").text || "";
      expect(t).toMatch(/gilt hier/i);
      expect(t).not.toMatch(/Anderer Kunde/);
    });
  });
}
