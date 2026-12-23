// ============================================================
//  NUIT 21.11.2026 (M8.projektierung, n°211 — PARTIE LOHN, branche SÉPARÉE, « OUI M3 requis », rien posé).
//  Feiertage (toast, aria) et AZK (gültig ab) : affichage pur → anzeigeTag. Cloches Büro-Stunden (enregistrées) :
//  textTag, sous la clé AUS datum:klartext_gespeicherte_texte_1121. Aucun calcul de Lohn ne change.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
const lies = (p) => fs.readFileSync(p, "utf8");
describe("NUIT 21.11 · n°211 Lohn — dates en TT.MM.JJJJ", () => {
  it("Feiertage : toast d'ajout, toast de retrait et aria-label passent par anzeigeTag ; la clé de données reste ISO", () => {
    const s = lies("src/modules/lohn/components/FeiertageListe.jsx");
    expect(s).toContain('`${tt("Feiertag hinzugefügt")} · ${anzeigeTag(datum)}`');
    expect(s).toContain('`${tt("Feiertag entfernt")} · ${anzeigeTag(t.datum)}`');
    expect(s).toContain('aria-label={`${tt("Entfernen")} ${anzeigeTag(t.datum)}`}');
    expect(s).toContain("feiertagEntfernen(sd, t.datum)");
    expect(s).toContain("data-testid={`lohn-feiertag-${t.datum}`}");
  });
  it("AZK : « gültig ab » en TT.MM.JJJJ", () => {
    expect(lies("src/modules/lohn/components/AzkEinstellungen.jsx")).toContain('<td className="tnum">{monthLabel(e.ab) || anzeigeTag(e.ab)}</td>');
  });
  it("Büro-Stunden : les trois cloches passent le jour par textTag (clé AUS)", () => {
    const s = lies("src/modules/lohn/buero.js");
    expect(s.match(/textTag\(e\.datum\)/g)).toHaveLength(3);
    expect(s).toContain("textTag(neu.datum)");
  });
});
