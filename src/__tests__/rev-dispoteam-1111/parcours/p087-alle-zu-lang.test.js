// ROUGE VOULU : « Alle Mitarbeiter » — un message de plus de 2000 signes : « Senden » ne fait RIEN (aucun envoi, aucun
// mot), parce que le trop-long et le vide rendent la même chose — à verdir par la correction dans
// src/modules/chat/alleKanal.js (alleSendenSchritt, ligne 64) et src/modules/dispoteam/komm/KommTeam.jsx (ligne 827).
//
// PARCOURS 087 (11.11.2026) — Material / Lager, monde de banc (build de prod, PGlite, p-rolle-material, 1366 × 768) :
// Team › Alle Mitarbeiter, 2100 × « B », Senden → 0 requête, 0 toast, le bouton reste actif, le texte reste.
// Les messages directs disent « Nachricht zu lang » (dispoteam/logic.js:386) ; ici, le silence.
// Le geste sans écran (alleSendenSchritt) est la porte commune : il doit nommer la raison, et l'écran l'afficher.
import { describe, it, expect, vi } from "vitest";
import { alleSendenSchritt } from "../../../modules/chat/alleKanal.js";

const zustand = { darfSchreiben: true, mitglied: true };

describe("PARCOURS 087 · Alle Mitarbeiter — trop long n'est pas vide", () => {
  it("2100 signes : rien ne part, et la raison dit « trop long » (pas la même que le vide)", async () => {
    const server = { alleSenden: vi.fn(async () => ({})) };
    const lang = await alleSendenSchritt({ server, zustand, text: "B".repeat(2100), id: "alle_x" });
    const leer = await alleSendenSchritt({ server, zustand, text: "   ", id: "alle_y" });
    expect(server.alleSenden).not.toHaveBeenCalled();
    expect(lang.gesendet).toBe(false);
    expect(leer.grund).toBe("text");
    expect(lang.grund, "trop long et vide ne se distinguent pas : l'écran ne peut rien dire").not.toBe(leer.grund);
    expect(lang.grund).toBe("zu_lang");
  });
  it("Kontrolle : 2000 signes partent (la limite reste la même)", async () => {
    const server = { alleSenden: vi.fn(async () => ({ ok: true })) };
    const r = await alleSendenSchritt({ server, zustand, text: "B".repeat(2000), id: "alle_z" });
    expect(r.gesendet).toBe(true);
    expect(server.alleSenden).toHaveBeenCalledTimes(1);
  });
});
