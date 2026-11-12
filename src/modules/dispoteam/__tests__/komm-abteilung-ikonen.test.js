// 09.11.2026 · KOMM-11 — FIX-TEAM (ordre de le propriétaire relayé par A) : côté Dispo, un service = son rond de couleur et son pictogramme
// (src/lib/abteilungIkonen.js, table partagée, jamais recopiée) — plus d'initiales. Le rendu est mesuré par
// scripts/maquette/komm-abteilung-ikonen.mjs ; ici, les lignes de données qui le portent.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { postZeile, aufgabeZeile, dienstIkone } from "../komm/kommRubriken.js";
import { ABTEILUNG_IKONEN, ABTEILUNG_IKONE_LEER } from "../../../lib/abteilungIkonen.js";

describe("KOMM-11 · icônes de service côté Dispo", () => {
  it("Postfach : chaque service porte l'icône de la table partagée", () => {
    for (const id of ["kraftstoff", "ln", "einsatzleitung", "material", "verwaltung"]) {
      expect(postZeile({ konvId: id, abteilungId: id, abteilung: { label: ABTEILUNG_IKONEN[id].label } }).abt).toBe(ABTEILUNG_IKONEN[id]);
    }
  });
  it("par libellé quand l'id n'est pas une clé (rôle « fuel » → Kraftstoff) ; inconnu → le rond neutre", () => {
    expect(dienstIkone("fuel", "Kraftstoff")).toBe(ABTEILUNG_IKONEN.kraftstoff);
    expect(dienstIkone("xyz", "")).toBe(ABTEILUNG_IKONE_LEER);
  });
  it("Aufgaben : une tâche d'Abteilung porte l'icône du service, la mienne non", () => {
    const z = { id: "t1", titel: "Tankbeleg", abteilung: true, status: "offen" };
    expect(aufgabeZeile(z, { besitzerRolle: "fuel" }, { kontoId: "k1" }, { label: () => "Kraftstoff" }).abtIk).toBe(ABTEILUNG_IKONEN.kraftstoff);
    expect(aufgabeZeile(z, { besitzerRolle: "fuel", besitzerId: "k1" }, { kontoId: "k1" }, { label: () => "Kraftstoff" }).abtIk).toBe(null);
  });
  it("le rendu : AbtAv (rond + path) au Postfach et aux Aufgaben, en-tête du fil (portail, DispoChatFaeden intact) ; aucune copie de couleur", () => {
    const r = readFileSync("src/modules/dispoteam/komm/KommRubriken.jsx", "utf8");
    expect(r).toContain('<AbtAv ik={z.abt} cls="sm" />');
    expect(r).toContain('<AbtAv ik={z.abtIk} cls="sm" />');
    expect(r).not.toContain(": z.kuerzel}");
    const t = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    // 09.11 (le propriétaire : « même le Postfach doit être mieux intégré ») : l'icône du service est dans l'en-tête de TEAM (TeamFadenKopf), plus en portail
    expect(t).toMatch(/<TeamFadenKopf anker="team\.postfach\.kopf" av=\{<AbtAv ik=\{dienstIkone\(postFaden\.abteilungId/);
    for (const src of [r, t, readFileSync("src/modules/dispoteam/komm/kommTeile.jsx", "utf8")]) expect(src).not.toMatch(/#B91C1C|#1D4ED8|#C2410C/i);
  });
});
