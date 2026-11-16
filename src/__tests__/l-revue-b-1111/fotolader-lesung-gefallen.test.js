// l-revue-b (11.11.2026) · revue de src/lib/fotoLader.js — UN PORTRAIT LU DANS UN
// TROU DE RÉSEAU RESTAIT « ABSENT » TOUTE LA SESSION. `sGetViele` ne lève pas
// hors ligne : il rend `null` pour la clé et note la lecture tombée. Le chargeur
// retenait ce `null` : au retour du réseau, plus aucune lecture ne repartait
// (avatars vides, bouton « Foto entfernen » disparu) jusqu'au rechargement.
import { describe, it, expect } from "vitest";
import { fotoLader } from "../../lib/fotoLader.js";

const lader = (antworten, gefallen) => {
  const cache = {};
  let n = 0;
  const holen = fotoLader(cache, {
    lesen: async (keys) => { const a = antworten[Math.min(n++, antworten.length - 1)]; return Object.fromEntries(keys.map((k) => [k, a[k] ?? null])); },
    warteMs: 0, geschrieben: () => false, lesungGefallen: (k) => gefallen.has(k),
  });
  return { cache, holen, rufe: () => n };
};

describe("fotoLader · une lecture tombée ne se retient pas", () => {
  it("tombée puis revenue : le portrait arrive", async () => {
    const gefallen = new Set(["foto:a"]);
    const l = lader([{}, { "foto:a": "data:image/png;base64,AA" }], gefallen);
    expect(await l.holen("a")).toBe(null);
    expect(l.cache.a).toBe(undefined);
    gefallen.clear();
    expect(await l.holen("a")).toBe("data:image/png;base64,AA");
    expect(l.rufe()).toBe(2);
  });
  it("témoin : un portrait VRAIMENT absent (lecture réussie) reste retenu, une seule lecture", async () => {
    const l = lader([{}], new Set());
    expect(await l.holen("b")).toBe(null);
    expect(await l.holen("b")).toBe(null);
    expect(l.cache.b).toBe(null);
    expect(l.rufe()).toBe(1);
  });
});
