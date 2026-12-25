// ============================================================
//  P039-1 (part fahrgemeinschaft) — les questions qui ne suppriment rien (motif de refus, nouveau Fahrer,
//  Treffpunkt, heure, problème, « geklärt », « wieder öffnen », « wiederherstellen ») s'ouvraient avec la
//  pastille 🗑 rouge d'une suppression (FrageHost : gefahr !== false) → gefahr: false.
//  P039-7 — « + Neue Fahrt » › Fahrer : une personne sans permis est marquée dans la liste
//  (« ⛔ … — Kein Führerschein erfasst »), comme au Fuhrpark, au lieu du seul refus à « Anlegen ».
//  ROUGE avant, VERT après.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fahrerOptionLabel, fuehrerscheinStatus } from "../../modules/fuhrpark/logic.js";

const lies = (f) => readFileSync(new URL(`../../modules/fahrgemeinschaft/components/${f}`, import.meta.url), "utf8");

describe("P039-1 — pas de pastille 🗑 sur une question non destructrice", () => {
  it.each([
    ["FgVorschlaege.jsx", ["Grund der Ablehnung? (Pflicht — bleibt dokumentiert)", "Neuer Fahrer? (Name aus der Stammliste)", "Neuer Treffpunkt?", "Neue Abfahrtszeit?", "Was ist das Problem? (Pflicht)"]],
    ["FgProbleme.jsx", ["Wie wurde es gelöst? (bleibt im Verlauf)", "Warum ist der Fall wieder offen? (Pflicht)"]],
  ])("%s", (f, titel) => {
    const src = lies(f);
    for (const t of titel) expect(src.replace(/frage\(\{ folgen: folge, /g, "frage({ ")).toContain(`frage({ gefahr: false, titel: tt("${t}")`);
  });
  it("Fahrt wiederherstellen", () => {
    expect(lies("FahrgemeinschaftBereich.jsx")).toMatch(/frage\(\{ gefahr: false,\n\s+titel: tt\("Fahrt wiederherstellen — warum\?"\)/);
  });
});

describe("P039-7 — le permis se lit dans la liste des Fahrer", () => {
  it("l'option passe par fahrerOptionLabel / fuehrerscheinStatus au jour de la Fahrt", () => {
    expect(lies("FahrgemeinschaftBereich.jsx")).toContain("<option key={m.id} value={m.id}>{fahrerOptionLabel(m.name, fuehrerscheinStatus((fpk.fuehrerscheine || {})[m.id] || null, datum ? new Date(`${datum}T12:00:00`) : new Date()), tt)}</option>");
  });
  it("sans permis : « ⛔ Anna — Kein Führerschein erfasst » ; avec permis valable : le nom seul", () => {
    expect(fahrerOptionLabel("Anna", fuehrerscheinStatus(null))).toBe("⛔ Anna — Kein Führerschein erfasst");
    expect(fahrerOptionLabel("Bert", fuehrerscheinStatus({ nummer: "B-1", gueltigBis: "2031-01-01" }, new Date("2026-11-11T12:00:00")))).toBe("Bert");
  });
});
