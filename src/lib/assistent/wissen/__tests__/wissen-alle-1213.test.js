// JOSAN VOLL (Z1, 13.12.2026) — les quatre groupes ensemble : ids uniques, vues réelles, et chaque
// exemple mène à SON domaine (aucune collision entre groupes).
import { describe, it, expect } from "vitest";
import { ALLE_DOMAENEN, domainErkennen } from "../stellen.js";
import { DISPO_ALLOW } from "../../../roles.js";

const VUES = new Set(Object.values(DISPO_ALLOW).flat());

describe("Josan voll — tous les domaines", () => {
  it("au moins 60 domaines, ids uniques", () => {
    const ids = ALLE_DOMAENEN.map((d) => d.id);
    expect(ids.length).toBeGreaterThanOrEqual(60);
    expect(new Set(ids).size).toBe(ids.length);
  });
  it("chaque vue de droit existe dans le menu de l'app", () => {
    const faux = ALLE_DOMAENEN.flatMap((d) => [].concat(d.ansicht || []).filter((a) => !VUES.has(a)).map((a) => `${d.id}:${a}`));
    expect(faux).toEqual([]);
  });
  // Fuhrpark, Kraftstoff et Material : le grand domaine passe la phrase au lecteur du sous-sujet
  // (banc du groupe ressourcen) ; une famille de même préfixe est donc admise.
  const famille = (id) => String(id || "").split("_")[0];
  const WEITERGABE = new Set(["fuhrpark", "kraftstoff", "material"]);
  it("chaque exemple mène à son propre domaine", () => {
    const faux = ALLE_DOMAENEN.filter((d) => d.beispiel).map((d) => [d.id, (domainErkennen(d.beispiel) || {}).id, d.beispiel])
      .filter(([a, b]) => a !== b && !(WEITERGABE.has(famille(a)) && famille(a) === famille(b)));
    expect(faux).toEqual([]);
  });
});
