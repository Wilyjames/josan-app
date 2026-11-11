// ROUGE VOULU : la cloche écrit « fällig in 0 Tag(en) » / « fällig in 1 Tag(en) » sous chaque avis dû aujourd'hui ou demain — à verdir par la correction dans src/lib/aktionen.js:185
// ============================================================
//  PARCOURS 097 (11.11.2026) · Administrator (master) · cloche et notifications.
//  Geste : ouvrir la cloche (?dev=dispo, 1366×768 et 390×844). Sous « ➜ Als Nächstes » et
//  sous chaque ligne de « Zu erledigen », la raison lit « fällig in 0 Tag(en) · kritisch
//  deklariert ». Ce n'est pas de l'allemand : on dit « heute fällig », « morgen fällig »,
//  « in 2 Tagen fällig ». Le « Tag(en) » est le texte de développeur que la maison a déjà
//  retiré ailleurs (unterkunft/entscheidung.js l.668, « MESURÉ À L'ÉCRAN »).
//  Banc de COMPORTEMENT : la fonction qui écrit la raison, appelée comme la cloche l'appelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { meldungPrioritaet, naechsteAktion } from "../../lib/aktionen.js";

const HEUTE = new Date("2026-11-11T10:00:00+01:00");
const avis = (faelligAm, extra = {}) => ({ id: "n-" + faelligAm, titel: "Kritische Schicht unbesetzt", typ: "schicht_kritisch",
  faelligAm, prioritaet: "kritisch", createdAt: "2026-11-11T08:00:00Z", ...extra });

describe("parcours 097 · la raison d'échéance de la cloche est de l'allemand", () => {
  it("dû aujourd'hui : « heute fällig », jamais « Tag(en) »", () => {
    const p = meldungPrioritaet(avis("2026-11-11"), { heute: HEUTE });
    expect(p.text).not.toMatch(/Tag\(en\)/);
    expect(p.gruende).toContain("heute fällig");
  });
  it("dû demain : « morgen fällig »", () => {
    const p = meldungPrioritaet(avis("2026-11-12"), { heute: HEUTE });
    expect(p.text).not.toMatch(/Tag\(en\)/);
    expect(p.gruende).toContain("morgen fällig");
  });
  it("dû dans deux jours : « in 2 Tagen fällig »", () => {
    const p = meldungPrioritaet(avis("2026-11-13"), { heute: HEUTE });
    expect(p.text).not.toMatch(/Tag\(en\)/);
    expect(p.gruende).toContain("in 2 Tagen fällig");
  });
  it("la ligne « ➜ Als Nächstes » de la cloche ne porte pas « Tag(en) »", () => {
    const n = naechsteAktion([avis("2026-11-11")], [], { heute: HEUTE });
    expect(n).not.toBe(null);
    expect(n.text).not.toMatch(/Tag\(en\)/);
  });
  it("garde : le retard reste dit comme aujourd'hui (« 1 Tag überfällig »)", () => {
    const p = meldungPrioritaet(avis("2026-11-10"), { heute: HEUTE });
    expect(p.gruende).toContain("1 Tag überfällig");
  });
});
