// ============================================================
//  V10 · PIECE A6 — LE ROUTEUR DE MODELES, SOUS BANC (concept 4.4).
//
//  Deux lois, deux etages. UNIT : chaque art connu recoit sa route et
//  son motif ; l'inconnu MONTE (modele lourd), jamais ne descend —
//  sous-payer un jugement coute un defaut, c'est le seul interdit.
//  KETTE : la carte des outils locaux fait foi — le routeur ne route
//  jamais vers un programme qui n'existe pas sur le disque.
// ============================================================
import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { klassifiziere, WERKZEUGE, ROUTEN } from "../../scripts/v10/routeur/routeur.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

describe("v10 · routeur UNIT — chaque art a son prix, le doute monte", () => {
  it("① le mecanique outille va au local, avec son outil", () => {
    const r = klassifiziere({ art: "matrice_oeil" });
    expect(r.route).toBe("lokal");
    expect(r.werkzeug).toBe("scripts/v10/oeil/oeil.mjs");
  });

  it("② le mecanique sans outil dedie reste local — zero token", () => {
    for (const art of ["rejeu_suite", "registre", "capture", "semis_vorbereitung"])
      expect(klassifiziere({ art }).route, art).toBe("lokal");
  });

  it("③ le jugement mince va au leger, le jugement plein au lourd", () => {
    expect(klassifiziere({ art: "triage_kandidaten" }).route).toBe("leicht");
    for (const art of ["diagnostic", "frontiere_de_regle", "redaction_verdict",
      "dossier_revier", "adoption_code", "question"])
      expect(klassifiziere({ art }).route, art).toBe("schwer");
  });

  it("④ l'inconnu et le vide MONTENT — jamais une descente silencieuse", () => {
    expect(klassifiziere({ art: "art_jamais_vu" }).route).toBe("schwer");
    expect(klassifiziere({}).route).toBe("schwer");
    expect(klassifiziere().route).toBe("schwer");
  });

  it("⑤ chaque classement porte son motif en clair — une route muette ne se conteste pas", () => {
    for (const art of ["matrice_oeil", "registre", "triage_kandidaten", "diagnostic", "xyz"])
      expect(String(klassifiziere({ art }).grund).length, art).toBeGreaterThan(10);
  });

  it("⑥ le routeur ne connait que trois routes, et chaque reponse en porte une", () => {
    for (const art of [...Object.keys(WERKZEUGE), "registre", "triage_kandidaten", "diagnostic", "inconnu"])
      expect(ROUTEN, art).toContain(klassifiziere({ art }).route);
  });
});

describe("v10 · routeur KETTE — la carte des outils fait foi", () => {
  it("⑦ chaque outil de la carte existe sur le disque — jamais une route vers le vide", () => {
    for (const [art, chemin] of Object.entries(WERKZEUGE))
      expect(existsSync(join(RACINE, chemin)), `${art} → ${chemin}`).toBe(true);
  });
});
