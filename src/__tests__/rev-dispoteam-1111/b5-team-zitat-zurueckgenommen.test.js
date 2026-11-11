// ============================================================
//  REVUE dispoteam (11.11.2026) · B5 côté écran Team (KommTeam) — la citation d'un message RETIRÉ montrait encore
//  son texte : fil 1:1 (KommTeam.jsx:641 → zitatWegMarkieren) et « Ganzes Team » (gruppe.js gruppeNormalisieren).
//  Attendu, comme Alle Mitarbeiter et les groupes Team (chat/teamZitate.js) : « Nachricht zurückgezogen », weg: true.
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { zitatWegMarkieren } from "../../modules/dispoteam/komm/kommAnsicht.js";
import { gruppeNormalisieren } from "../../modules/dispoteam/gruppe.js";
import { ZITAT_WEG } from "../../modules/chat/teamZitate.js";

describe("rev dispoteam B5 · Team : la citation d'un message retiré ne montre plus son texte", () => {
  it("① fil 1:1 : le message cité est retiré → texte remplacé, weg: true ; l'entrée n'est pas modifiée", () => {
    const l = [{ id: "z1", text: "", zurueckgezogen: true }, { id: "z2", text: "Danke", zitat: { id: "z1", name: "Ben", text: "Der Code ist 4711." } }, { id: "z3", text: "ok", zitat: { id: "zz", name: "Ben", text: "älter" } }];
    const aus = zitatWegMarkieren(l);
    expect(aus[1].zitat).toEqual({ id: "z1", name: "Ben", text: ZITAT_WEG, weg: true });
    expect(JSON.stringify(aus)).not.toContain("4711");
    expect(aus[2]).toBe(l[2]);                    // citation d'un message vivant ou absent : intacte
    expect(l[1].zitat.text).toBe("Der Code ist 4711.");
    expect(zitatWegMarkieren(null)).toEqual([]);
  });
  it("② Ganzes Team : la lecture du serveur marque la citation d'un message retiré (son texte n'arrive pas à l'écran)", () => {
    const r = gruppeNormalisieren({ mitglieder: [], nachrichten: [
      { id: "g0", von: "k-0", ts: "2026-11-11T07:00:00Z", zurueckgezogen_am: "2026-11-11T07:30:00Z", inhalt: { text: "Passwort geheim123" } },
      { id: "g1", von: "k-1", ts: "2026-11-11T07:05:00Z", inhalt: { text: "Danke", zitat: { id: "g0", name: "Ben", text: "Passwort geheim123" } } },
      { id: "g2", von: "k-1", ts: "2026-11-11T07:06:00Z", inhalt: { text: "Und?", zitat: { id: "g1", name: "Clara", text: "Danke" } } }] });
    expect(r.nachrichten.map((m) => m.id)).toEqual(["g1", "g2"]);
    expect(r.nachrichten[0].zitat).toMatchObject({ id: "g0", text: ZITAT_WEG, weg: true });
    expect(JSON.stringify(r)).not.toContain("geheim123");
    expect(r.nachrichten[1].zitat).toEqual({ id: "g1", name: "Clara", text: "Danke" });
  });
});
