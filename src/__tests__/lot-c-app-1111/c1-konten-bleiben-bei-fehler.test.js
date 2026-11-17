// C1 (audit stammdaten) — la relecture des comptes échoue (réseau) : la table gardait `[]`,
// tous les comptes disparaissaient avec leurs boutons. Attendu : la liste d'avant reste, l'erreur se dit.
import { describe, it, expect } from "vitest";
import { APP, ausfuehren, zustand } from "./_app.js";
import { klartextBreit } from "../../lib/klartextBreit.js";   // T44-I1 : setKontenFehler passe par klartextBreit (fehler:klartext_breit, AUS = identité)

const stellen = APP.map((l, i) => (l.includes("const loadKonten=async()=>{try{") ? i : -1)).filter((i) => i >= 0);

describe("LOT C · C1 — une relecture des comptes ratée ne vide pas la table", () => {
  it("les deux écrans (deux `loadKonten`) existent", () => { expect(stellen).toHaveLength(2); });
  for (const [n, i] of stellen.entries()) {
    it(`loadKonten n°${n + 1} : réseau tombé → la liste précédente reste, le message est posé`, async () => {
      const konten = zustand([{ id: "u1", name: "Testkonto Eins" }, { id: "u2", name: "Testkonto Zwei" }]);
      const fehler = zustand("");
      const toasts = [];
      const code = `${APP[i]}\n${APP[i + 1]}\nreturn loadKonten;`;
      const loadKonten = ausfuehren(code, { drole: "master", demoOn: false, kontenCacheBinden: () => {}, supabase: {},
        callAdmin: async () => { throw new Error("Failed to fetch"); }, kontenMerken: (_s, l) => l,
        setKonten: konten.setzen, setKontenFehler: fehler.setzen, klartextBreit, tt: (x) => x, toast: (t, a) => toasts.push([t, a]) });
      await loadKonten();
      expect(konten.wert.map((k) => k.id), "les comptes sont toujours là").toEqual(["u1", "u2"]);
      expect(fehler.wert).toBe("Failed to fetch");
      expect(toasts).toEqual([["Failed to fetch", "warn"]]);
    });
    it(`loadKonten n°${n + 1} : jamais lue (null) → [] avec l'erreur, pas « Lädt … » sans fin`, async () => {
      const konten = zustand(null); const fehler = zustand("");
      const loadKonten = ausfuehren(`${APP[i]}\n${APP[i + 1]}\nreturn loadKonten;`, { drole: "master", demoOn: false, kontenCacheBinden: () => {}, supabase: {},
        callAdmin: async () => { throw new Error("Failed to fetch"); }, kontenMerken: (_s, l) => l,
        setKonten: konten.setzen, setKontenFehler: fehler.setzen, klartextBreit, tt: (x) => x, toast: () => {} });
      await loadKonten();
      expect(konten.wert).toEqual([]);
      expect(fehler.wert).toBe("Failed to fetch");
    });
  }
});
