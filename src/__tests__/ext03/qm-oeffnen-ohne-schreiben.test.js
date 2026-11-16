// ============================================================
//  EXT-03 · 28.10.2026 — KEIN SCHREIBEN BEIM ÖFFNEN EINER QM-ANSICHT.
//
//  MESURÉ au navigateur (scripts/ext03/qm-oeffnen-ohne-schreiben.mjs, vite
//  local, ?demo=dispo, profil qm) : sur les 27 vues que le QM ouvre, une seule
//  écrivait — « dokumente ». Son onglet (VerwaltungBereich › DokumenteTab)
//  lançait au montage, pour QUICONQUE l'ouvre, trois gestes de rangement :
//  personalakteTrennen (state:personalakte, state:verwaltung, une ligne
//  « personalakte_getrennt » au Verlauf), standardTypenSicherstellen et
//  dokumentTypenDublettenZusammenfuehren. Ces trois portes sont `ohneWache`
//  au magasin : rien ne retenait le QM, qui ne fait que LIRE cet écran.
//
//  LA CORRECTION : les deux effets demandent d'abord `pflegeErlaubt(rolle)` et ne
//  jouent le rangement
//  que pour un profil qui écrit `verwaltung` ; les autres ouvrent sans écrire.
//  Ligne pour ligne (fichier cité par numéro, 1:1).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { setSchreibRechteAktuell } from "../../lib/roles.js";

const QUELLE = readFileSync(new URL("../../modules/verwaltung/components/VerwaltungBereich.jsx", import.meta.url), "utf8");
const PFLEGE = ["personalakteTrennen", "standardTypenSicherstellen", "dokumentTypenDublettenZusammenfuehren"];

afterEach(() => { try { setSchreibRechteAktuell(null); } catch { /* sans surcharge */ } });

describe("EXT-03 · l'onglet Dokumente s'ouvre sans écrire pour qui ne tient pas `verwaltung`", () => {
  it("les deux effets de montage du rangement passent par pflegeErlaubt(rolle) avant toute porte", () => {
    const i = QUELLE.indexOf("function DokumenteTab(");
    const tab = QUELLE.slice(i, QUELLE.indexOf("\nfunction ", i + 10));
    for (const n of PFLEGE) {
      const pos = tab.indexOf(`vw.${n}()`);
      expect(pos, n).toBeGreaterThan(0);
      const effekt = tab.lastIndexOf("useEffect(", pos);
      expect(tab.slice(effekt, pos), n).toMatch(/!pflegeErlaubt\(rolle\)\) return;/);
    }
  });

  it("qm, teamleiter, statistiker, projektmanager, einsatzleiter, sans profil : pas de rangement", async () => {
    const { pflegeErlaubt } = await import("../../modules/verwaltung/oeffnenPflege.js");
    for (const rolle of ["qm", "teamleiter", "statistiker", "projektmanager", "einsatzleiter", "", null]) {
      expect(pflegeErlaubt(rolle, null), String(rolle)).toBe(false);
    }
  });

  it("master, chefin, verwaltung : le rangement reste joué", async () => {
    const { pflegeErlaubt } = await import("../../modules/verwaltung/oeffnenPflege.js");
    for (const rolle of ["master", "chefin", "verwaltung"]) expect(pflegeErlaubt(rolle, null), rolle).toBe(true);
  });
});
