// C2-BLOCKADEN (23.12.2026) — le bouton « Vorschläge suchen » et la recherche au serveur (clé zuordnung:suchen_server_1223).
import { it, expect, vi } from "vitest";
import { vorschlaegeSuchen } from "../vorschlagLauf.js";
import { vorschlagLaufMeldung } from "../meldungen.js";

it("clé AN : le bouton appelle le serveur, relit la liste, et dit pourquoi il n'y a pas de Treffer", async () => {
  const rufen = vi.fn(async () => ({ geprueft: 98, gesetzt: 0, offen: 0, ohne: [{ grund: "kein Fahrzeug eingetragen", anzahl: 60 }, { grund: "das Fahrzeug hatte an dem Tag keine Fahrt", anzahl: 30 }, { grund: "x", anzahl: 8 }] })), nachlesen = vi.fn();
  const r = await vorschlaegeSuchen({ an: () => true, rufen, nachlesen });
  expect(rufen).toHaveBeenCalledTimes(1); expect(nachlesen).toHaveBeenCalledTimes(1);
  expect(vorschlagLaufMeldung(r)).toEqual({ ton: "info", text: "Neue Vorschläge: 0 · geprüfte Dokumente: 98 · kein Treffer: 60 × kein Fahrzeug eingetragen, 30 × das Fahrzeug hatte an dem Tag keine Fahrt" });
});
it("rien de lu : pas un faux 0 ; éteinte au serveur : dit ; clé AUS : le serveur n'est pas appelé", async () => {
  const nachlesen = vi.fn();
  expect(vorschlagLaufMeldung(await vorschlaegeSuchen({ an: () => true, rufen: async () => ({ nicht_gelesen: true }), nachlesen })).text).toMatch(/^Nicht gesucht/);
  expect(vorschlagLaufMeldung(await vorschlaegeSuchen({ an: () => true, rufen: async () => ({ aus: true }), nachlesen })).text).toBe("Vorschläge sind ausgeschaltet.");
  expect(nachlesen).not.toHaveBeenCalled();
  const rufen = vi.fn(); const r = await vorschlaegeSuchen({ an: () => false, rufen }); expect(rufen).not.toHaveBeenCalled(); expect(vorschlagLaufMeldung(r).text).toMatch(/^Neue Vorschläge: 0/);
});
