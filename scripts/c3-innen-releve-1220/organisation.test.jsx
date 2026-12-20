// P-INNEN-RELEVE · 20.12.2026 (ordre n°102, tâche 3) — BANC DE RELEVÉ de l'écran Organisation (V2 Digitaler Zwilling, mode
// « Organisation », OrganisationEcht.jsx), monté comme V2Zwilling.jsx le monte : SANS `daten`. Table des droits inventée (une ligne
// par profil) ou absente. Profil connecté : chefin. Écrit le relevé en JSON (RELEVE_ORG_OUT). Aucune correction.
import { it } from "vitest";
import fs from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { akteurLeserSetzen } from "../../src/lib/akteurKarte.js";
import { setRechteZeilen, ROLLE_ZU_DROLE } from "../../src/lib/rechteSpeicher.js";
import { OrganisationEcht } from "../../src/modules/v2/ansicht/zwilling/OrganisationEcht.jsx";

const zaehle = (h, attr) => { const out = {}; for (const m of h.matchAll(new RegExp(`${attr}="">([^<]*)<`, "g"))) out[m[1]] = (out[m[1]] || 0) + 1; return out; };
it("relevé Organisation", () => {
  akteurLeserSetzen(() => ({ drole: "chefin" }));
  const res = {};
  for (const [name, zeilen] of [["ohne Rechtetabelle", []], ["mit Rechtetabelle", Object.keys(ROLLE_ZU_DROLE).map((rolle) => ({ rolle, permission: "ansicht.plan" }))]]) {
    setRechteZeilen(zeilen);
    const h = renderToStaticMarkup(React.createElement(OrganisationEcht));
    const ergebnisse = [...h.matchAll(/<div class="v2z-zeile"><span>([^<]*)<\/span><span class="v2e-leise">([^<]*)<\/span><\/div>/g)].map((m) => m[2]);
    const e = {}; for (const w of ergebnisse) e[/^\d/.test(w) ? "<Zahl>" : w] = (e[/^\d/.test(w) ? "<Zahl>" : w] || 0) + 1;
    res[name] = { profile: (h.match(/data-org-zeile=""/g) || []).length, rechte: zaehle(h, "data-org-rechte"), konten: zaehle(h, "data-org-konten"),
      personen: zaehle(h, "data-org-personen"), kapazitaet: zaehle(h, "data-org-kapazitaet"), ergebnisWerte: e, text: (h.match(/data-org-text="">([^<]*)</) || [])[1] || null };
  }
  fs.writeFileSync(process.env.RELEVE_ORG_OUT, JSON.stringify(res, null, 1));
});
