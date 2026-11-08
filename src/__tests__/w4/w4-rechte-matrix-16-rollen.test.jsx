// ============================================================
//  W4 · RECHTE-EINHEIT (27.10.2026) — LA MATRICE « ALLE RECHTE » MONTRE
//  LES 16 RÔLES. Inhaber (via coordination) : « Nachweis, dass ALLE 16 Rollen
//  … vollständig eingerichtet sind ». La liste de choix est celle du serveur
//  (enum `rolle`, einsatzplaner v1 sans profil mis à part), et l'écran rendu
//  pour chaque rôle porte un Haken pour CHAQUE droit du catalogue.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import RechteMatrix, { ROLLEN } from "../../modules/rechte/RechteMatrix.jsx";
import { ROLLE_ZU_DROLE, DROLE_ZU_ROLLE } from "../../lib/rechteSpeicher.js";
import { rechteKatalog } from "../../lib/rechteKatalog.js";
import { ROLLEN_16 } from "../../../scripts/w4/rollen-tabelle.mjs";
import ModuleJeProfil, { MODUL_ROLLEN } from "../../modules/rechte/ModuleJeProfil.jsx";
import { modulListe } from "../../lib/rechteModule.js";

describe("W4 — die Matrix „ALLE RECHTE“ zeigt alle 16 Rollen", () => {
  it("die Rollenwahl sind genau die 16 Rollen des Servers", () => {
    expect(ROLLEN.length).toBe(16);
    expect(ROLLEN.map((d) => DROLE_ZU_ROLLE[d]).sort()).toEqual(ROLLEN_16.map(([r]) => r).sort());
    expect(Object.keys(ROLLE_ZU_DROLE).sort()).toEqual(ROLLEN_16.map(([r]) => r).sort());
  });

  it("je Rolle gerendert: Kopfzeile mit der Rolle, ein Haken für jedes Katalog-Recht", () => {
    const katalog = rechteKatalog();
    for (const d of ROLLEN) {
      const h = renderToStaticMarkup(createElement(RechteMatrix, { rolleStart: d }));
      const haken = [...h.matchAll(/data-anker="recht\.([^"]+)\.([a-z]+)"/g)];
      expect(haken.every((m) => m[2] === d), d).toBe(true);
      expect(new Set(haken.map((m) => m[1])).size, d).toBe(katalog.length);
      expect(h, d).toMatch(new RegExp(`data-anker="rechte\\.vorschau">[^<]*: \\d+ / ${katalog.length} Rechte`));
    }
  });

  // Inhaber 27.10.2026 : « Zusätzliche Ansicht „Module je Profil“ (deutsch, mobil) … Administrator immer alles, nicht abwählbar ».
  it("„Module je Profil“: alle 16 Rollen, ein Modus-Feld je Modul, der Administrator gesperrt", () => {
    expect(MODUL_ROLLEN).toEqual(ROLLEN);
    const n = modulListe().length;
    for (const d of MODUL_ROLLEN) {
      const h = renderToStaticMarkup(createElement(ModuleJeProfil, { rolleStart: d }));
      const felder = [...h.matchAll(/data-anker="module\.([a-z]+)\.([a-z]+)"/g)].filter((m) => m[2] === d);
      expect(felder.length, d).toBe(n);
      expect(h.includes('data-anker="module.admin"'), d).toBe(d === "master");
    }
  });
});
