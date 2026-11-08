// 08.11.2026 · KOMM-DESIGN-2 — le monde « komm » (seed dev de l'écran Team d'après la palette de Wilfrid)
// n'existe qu'en DEV et sous ?welt=komm ; ses personnes sont anonymes ; il ne pose que des champs du serveur.
import { describe, it, expect, vi, afterEach } from "vitest";
import { kommWeltAktiv, _kommWeltBauen, um, PERSONEN } from "../kommWelt.js";

afterEach(() => vi.unstubAllEnvs());

describe("kommWelt · le seed dev de Team", () => {
  it("① hors DEV (build de prod) : jamais actif, même avec welt=komm", () => {
    vi.stubEnv("DEV", false);
    expect(kommWeltAktiv("?dev=dispo&welt=komm")).toBe(false);
  });
  it("② en DEV : seulement sous welt=komm", () => {
    vi.stubEnv("DEV", true);
    expect(kommWeltAktiv("?dev=dispo&welt=komm")).toBe(true);
    expect(kommWeltAktiv("?dev=dispo")).toBe(false);
    expect(kommWeltAktiv("?dev=dispo&welt=ma")).toBe(false);
  });
  it("③ personnes anonymes (MA-n, Du), aucun téléphone", () => {
    const w = _kommWeltBauen(new Date(2026, 10, 12, 10).getTime());
    for (const p of Object.values(w.dispoprofiles)) { expect(p.name).toMatch(/^(MA-\d+|Du)$/); expect(p.tel).toBeUndefined(); }
    expect(PERSONEN[0][0]).toBe("me");
  });
  it("④ Ganzes Team : seulement les champs de la liste blanche de dispo_gruppe_senden", () => {
    const w = _kommWeltBauen(new Date(2026, 10, 12, 10).getTime());
    const erlaubt = ["text", "art", "titel", "verweis", "zitat", "audio"];
    for (const n of w.gruppe.nachrichten) expect(Object.keys(n.inhalt).every((k) => erlaubt.includes(k))).toBe(true);
  });
  it("⑤ les heures des images, le jour relatif au chargement", () => {
    const jetzt = new Date(2026, 10, 12, 10).getTime();
    const d = new Date(um(2, "08:02", jetzt));
    expect([d.getDate(), d.getHours(), d.getMinutes()]).toEqual([10, 8, 2]);
  });
});
