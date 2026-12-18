// ============================================================
//  V2 · MODELL · banc C2-AUDIT-06 (compte 2, 19.12.2026) — concept 6.2, concept 6.3, concept 6.4 : seulement les écarts de
//  l'audit (docs/plan-1217/audit/AUDIT-06.md) corrigés dans wahrheit06.js. L'existant garde ses bancs (zeit.test.js,
//  segmente.test.js, entscheidung-1218.test.js, chiffres-1219.test.js sur sa branche). Données fictives.
//  TZ=UTC et TZ=Europe/Berlin donnent le même résultat.
// ============================================================
import { describe, it, expect } from "vitest";
import { fileURLToPath } from "node:url";
import { dirname, resolve, join, relative } from "node:path";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { messwertVoll62, gewinnMarginalVoll, bedarfsDeckungLuecke, verlustMitKorrekturen } from "../wahrheit06.js";
import { V2_WAHRHEIT06, v2Wahrheit06An } from "../wahrheit06Schalter.js";
import { messwertVoll } from "../messung.js";
import { gewinnMarginal, bedarfsDeckung } from "../../zeit/zahlen.js";
import { berlinMinuten } from "../../kern/zeit.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";

const HIER = dirname(fileURLToPath(import.meta.url));
const MODELL = resolve(HIER, ".."), V2 = resolve(MODELL, ".."), SRC = resolve(V2, "../..");

describe("concept 6.2 · A06-1 : estimation « ≈, méthode, intervalle si disponible »", () => {
  it("sans intervalle : complète, « ≈ » ; l'ancien moteur, inchangé, l'exigeait encore", () => {
    const o = { wert: 7.5, einheit: "Std.", art: "geschaetzt", methode: "Mittel der letzten 4 Wochen" };
    expect(messwertVoll(o).fehlt).toEqual(["Intervall"]);
    expect(messwertVoll62(o)).toMatchObject({ vollstaendig: true, fehlt: [], ohneIntervall: true });
  });
  it("intervalle donné : toujours contrôlé ; autres natures inchangées", () => {
    expect(messwertVoll62({ wert: 12, einheit: "Std.", art: "geschaetzt", methode: "m", intervall: { unten: 6, oben: 9 } }).fehlt).toEqual(["Wert liegt außerhalb des Intervalls"]);
    expect(messwertVoll62({ wert: 3, einheit: "Std.", art: "prognose", horizont: "7 Tage" }).fehlt).toEqual(["Berechnungsdatum", "Annahmen"]);
    expect(messwertVoll62({ wert: 3, einheit: "Std.", art: "geschaetzt" }).fehlt).toEqual(["Methode"]);
  });
});

describe("concept 6.3 · A06-2 : gain marginal avec réserves consommées et lendemain", () => {
  // Tableau du concept : transfert du matériel de B vers A → +16 sur A, −12 sur B ; ici B prend aussi un remplaçant de la
  // réserve et le lendemain perd 4 Std. sur B.
  const rechne = ({ fest = false, mitReserve = true, mitMorgen = true } = {}) => (aktionen) => {
    const t = aktionen.includes("transfer");
    const A = { bereit: t ? 16 : 0 }, B = { bereit: t ? 0 : 12, fest: fest ? 12 : 0 };
    if (mitReserve) { A.reserve = 2; B.reserve = t ? 1 : 2; }
    if (mitMorgen) { A.morgen = 8; B.morgen = t ? 4 : 8; }
    return { A, B };
  };
  it("même gain que gewinnMarginal (+4), plus réserve consommée et effet du lendemain", () => {
    const g = gewinnMarginalVoll(rechne(), [], "transfer");
    expect(g.netto).toBe(gewinnMarginal(rechne(), [], "transfer").netto);
    expect([g.netto, g.reserve.verbraucht, g.folgetag.differenz, g.nettoMitFolgetag, g.verworfen]).toEqual([4, 1, -4, 0, false]);
    expect(g.text).toBe("heute +4 Std. · Reserve verbraucht: 1 Person (B 1) · Folgetag −4 Std. · zusammen 0 Std.");
  });
  it("12 Std. fermes protégées : écartée, motif dit", () => {
    const g = gewinnMarginalVoll(rechne({ fest: true }), [], "transfer");
    expect(g.verworfen).toBe(true);
    expect(g.text).toContain("verworfen: Feste Stunden gehen verloren: B 12 Std.");
  });
  it("réserve et lendemain non lus → « nicht gelesen », jamais 0", () => {
    const g = gewinnMarginalVoll(rechne({ mitReserve: false, mitMorgen: false }), [], "transfer");
    expect([g.reserve.verbraucht, g.folgetag.differenz, g.nettoMitFolgetag]).toEqual([null, null, null]);
    expect(g.text).toBe("heute +4 Std. · Reserve: nicht gelesen · Folgetag: nicht gelesen");
  });
});

describe("concept 6.4 · A06-3 : « Basis Plan » et la couverture manquante", () => {
  it("80 von 100 Std. → 80 % · Basis Plan · fehlende Deckung 20 Std.", () => {
    const b = bedarfsDeckungLuecke({ zugeteiltZulaessig: 80, festBestellt: 100 });
    expect(b.quote.text).toBe(bedarfsDeckung({ zugeteiltZulaessig: 80, festBestellt: 100 }).quote.text);
    expect([b.fehlendStunden, b.text]).toEqual([20, "80 % · Basis Plan · fehlende Deckung: 20 Std."]);
  });
  it("source indépendante → « Auftrag » ; besoin non lu → « nicht gemessen »", () => {
    expect(bedarfsDeckungLuecke({ zugeteiltZulaessig: 100, festBestellt: 100, quelleUnabhaengig: true }).text).toBe("100 % · Auftrag · fehlende Deckung: 0 Std.");
    expect(bedarfsDeckungLuecke({ zugeteiltZulaessig: 80 }).text).toBe("nicht gemessen · Basis Plan · fehlende Deckung: nicht gemessen");
  });
});

describe("concept 6.4 · A06-4 : perte établie, corrections conservées", () => {
  const am = (uhr) => berlinMinuten("2026-12-15", uhr);
  it("l'état le plus récent compte ; la correction reste listée ; une absence de saisie n'est pas une perte", () => {
    const r = verlustMitKorrekturen([
      { id: "S1", stunden: 8, verlauf: [{ am: am("09:00"), zustand: "endgueltig_nicht_erbracht" }] },
      { id: "S2", stunden: 8, verlauf: [{ am: am("10:00"), zustand: "endgueltig_nicht_erbracht" }, { am: am("14:00"), zustand: "erbracht", durch: "LN-Management" }] },
      { id: "S3", stunden: 6, verlauf: [] },
    ]);
    expect(r.stunden).toBe(8);
    expect(r.korrekturen).toEqual([{ id: "S2", von: "endgueltig_nicht_erbracht", nach: "erbracht", am: am("14:00"), durch: "LN-Management" }]);
    expect(r.text).toBe("8 Std. endgültig verloren · 2 Fälle offen, nicht als Verlust gezählt · 1 Korrektur erhalten");
  });
});

describe("clé concept:v2_wahrheit06_1219 AUS : app identique à l'octet, module pur", () => {
  const alle = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? alle(p) : [p]; });
  it("AUS par défaut ; fiche avec « Profil », « Empfehlung: an », Lohn/Projekte manuell", () => {
    expect(V2_WAHRHEIT06).toBe("concept:v2_wahrheit06_1219");
    expect(v2Wahrheit06An()).toBe(false);
    const f = readFileSync(resolve(SRC, "../docs/schalter/concept-v2-wahrheit06-1219.md"), "utf8");
    expect(f).toMatch(/^\*\*Profil\*\* : .+$/m);
    expect(f).toContain("Empfehlung: an");
    expect(f).toContain("Lohn/Projekte : manuell, auf Wunsch des Chefs");
  });
  it("aucun fichier de l'app (hors bancs) n'importe wahrheit06", () => {
    const code = alle(SRC).filter((p) => /\.(jsx?|mjs)$/.test(p) && !/__tests__/.test(p) && !/\/modell\/wahrheit06(Schalter)?\.js$/.test(p));
    expect(code.filter((p) => readFileSync(p, "utf8").includes("wahrheit06")).map((p) => relative(SRC, p))).toEqual([]);
  });
  it("pur : aucun réseau, stockage, supabase ; aucun fichier de paie atteint", () => {
    const r = reinheit(join(MODELL, "wahrheit06.js"), { erlaubtUnter: V2 });
    expect(r.verboten).toEqual([]);
    expect(r.dateien.filter((p) => /lohn|woche\.js$|vertretungQuelle|lohnPruefung/i.test(p))).toEqual([]);
  });
});
