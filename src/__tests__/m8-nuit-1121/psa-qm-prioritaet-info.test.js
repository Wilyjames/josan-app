// ============================================================
//  NUIT 21.11.2026 (M8.css-mobile, n°153, constat zjb0) — BANC D'INTERDICTION, ROUGE PUIS VERT.
//  Le vocabulaire de la cloche est « kritisch / wichtig / info » (lib/aktionen.js PRIO_KLASSEN). Les cloches de la
//  Verwaltung (PSA, Dokumente, Schulungen, Kosten, Einsatzfreigabe, Urlaubsübertrag) et du QM (Nachfassen,
//  Nichtkonformitäten) écrivaient « normal », hors vocabulaire. À l'écran (prioKlasse), au téléphone (pushUrgency)
//  et pour « offen » (istOffen), « normal » vaut déjà « info » : l'effet visible est nul, d'où l'absence de clé.
//  Interdiction : plus aucun « normal » comme priorité de cloche à ces sites, ni comme valeur par défaut.
//  TÉMOIN : « normal » et « info » ont la même classe, la même urgence push.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prioKlasse } from "../../lib/aktionen.js";
import { pushUrgency } from "../../modules/notifications/push.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const DATEIEN = ["src/modules/verwaltung/repository.js", "src/modules/audit/nachfassen.js", "src/lib/audit/nichtkonformitaeten.js"];
const lesen = (f) => fs.readFileSync(path.join(WURZEL, f), "utf8").split("\n");

describe("n°153 · PSA / QM : la priorité des cloches est dans le vocabulaire (info, jamais « normal »)", () => {
  it("aucune cloche n'écrit prioritaet « normal » (littéral ou valeur par défaut) dans ces trois fichiers", () => {
    const treffer = [];
    for (const f of DATEIEN) lesen(f).forEach((z, i) => {
      if (/prioritaet\s*:\s*"normal"/.test(z) || /prioritaet\s*:[^,\n]*\|\|\s*"normal"/.test(z)) treffer.push(`${f}:${i + 1}`);
    });
    expect(treffer, `sites « normal » : ${treffer.length}`).toEqual([]);
  });

  it("les seize sites écrivent « info »", () => {
    const n = DATEIEN.reduce((s, f) => s + lesen(f).filter((z) => /prioritaet\s*:\s*"info"/.test(z) || /prioritaet\s*:[^,\n]*\|\|\s*"info"/.test(z)).length, 0);
    expect(n).toBeGreaterThanOrEqual(16);
  });

  it("TÉMOIN : « normal » et « info » se lisent pareil (classe à l'écran, urgence push) — l'effet visible est nul", () => {
    expect(prioKlasse("normal")).toBe(prioKlasse("info"));
    expect(pushUrgency("normal")).toBe(pushUrgency("info"));
  });
});
