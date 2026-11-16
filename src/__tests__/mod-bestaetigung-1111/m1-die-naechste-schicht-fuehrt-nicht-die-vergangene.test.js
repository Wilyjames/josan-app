// ============================================================
//  AUDIT MODUL bestaetigung · 11.11.2026 · M1 — UNE SCHICHT PASSÉE MASQUAIT
//  LE DÉPART IMMINENT.
//
//  `stundenBisNaechste` prenait le MINIMUM des heures restantes, passé compris.
//  Jeudi 02:00, un homme n'a confirmé ni son lundi (fini) ni son jeudi 07:00 :
//  le minimum est le lundi (−67 h) et `relanceStufe` rend « Schicht liegt in
//  der Vergangenheit » — pastille grise — au lieu de « noch 5 h bis zum Start —
//  ohne Bestätigung » (rouge, Ersatz). L'alerte se taisait exactement pour
//  ceux qui traînent depuis le début de la semaine.
//  Règle (commentaire de la fonction, §3.4) : « la Schicht non confirmée la
//  PLUS PROCHE commande » — la plus proche À VENIR ; le passé ne commande que
//  s'il ne reste rien devant.
// ============================================================
import { describe, it, expect } from "vitest";
import { stundenBisNaechste, relanceStufe } from "../../modules/bestaetigung/versionierung.js";

const LUNDI = new Date(2026, 9, 12);                    // lundi 12.10.2026, local
const JEUDI_2H = new Date(2026, 9, 15, 2, 0, 0);

describe("M1 · l'escalade suit la prochaine Schicht à venir", () => {
  it("lundi passé + jeudi 07:00 dans 5 h → 5 h, niveau « ersatz »", () => {
    const z = { offen: [{ tag: 0, uhrzeit: "07:00-15:00" }, { tag: 3, uhrzeit: "07:00-15:00" }] };
    const h = stundenBisNaechste(z, LUNDI, JEUDI_2H);
    expect(h).toBe(5);
    const rel = relanceStufe({ stundenBisStart: h });
    expect(rel.stufe).toBe("ersatz");
    expect(rel.text).toBe("noch 5 h bis zum Start — ohne Bestätigung");
  });

  it("le passé peut être dans une autre liste (pendeln) : le futur commande toujours", () => {
    const z = { pendeln: [{ tag: 1, uhrzeit: "06:00-14:00" }], geaendert: [{ tag: 4, uhrzeit: "07:00" }] };
    expect(stundenBisNaechste(z, LUNDI, JEUDI_2H)).toBe(29);          // vendredi 07:00
  });

  it("GARDE · rien devant : le passé reste dit (« nur der Einsatzleiter kann noch nachtragen »)", () => {
    const z = { offen: [{ tag: 0, uhrzeit: "07:00-15:00" }, { tag: 1, uhrzeit: "07:00-15:00" }] };
    const h = stundenBisNaechste(z, LUNDI, JEUDI_2H);
    expect(h).toBeLessThan(0);
    expect(relanceStufe({ stundenBisStart: h }).text).toMatch(/Vergangenheit/);
  });

  it("GARDE · que du futur : le plus proche, comme hier", () => {
    const z = { offen: [{ tag: 4, uhrzeit: "07:00" }], pendeln: [{ tag: 3, uhrzeit: "07:00" }] };
    expect(stundenBisNaechste(z, LUNDI, JEUDI_2H)).toBe(5);
  });
});
