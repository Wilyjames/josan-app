// ============================================================
//  GÉNÉRATEUR de ref/vergleich-tete-a5f889b827.json (banc c2-vsk-1219/inverse-sicht-1219, ①) — TRAIN-PRET-7, ordre n°106.
//  Mêmes rendus que le banc (scène ./_scene.jsx, clé fix:v2_inverse_sicht_1219 absente, 8 profils × welt/leer × echt/kopie,
//  Date figée au 2026-12-15T09:00:00Z) ; écrit les 32 empreintes sha256, dans l'ordre du banc. Le banc n'est pas touché.
//  Lancement (jamais dans la suite : ce n'est pas un *.test.*) :
//    node --import ./scripts/bank-wache.mjs node_modules/.bin/vitest run --config src/__tests__/c2-vsk-1219/ref/erzeugen.config.mjs
//  REF_HTML_DIR=<dossier> écrit aussi les 32 HTML (relecture du diff, hors dépôt). Aucun fichier de paie.
// ============================================================
import "../_ohnePaie.js";   // EN PREMIER : la paie ni lue ni chargée
import { it, expect, vi } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { zeigen, aufraeumen, karte } from "../_scene.jsx";
import { V2_INVERSE_SICHT, v2InverseSichtAn } from "../../../modules/v2/ansicht/inverse/reelSchalter.js";
import { weltA } from "../faelle-a.js";

const PROFILE = ["chefin", "einsatzleiter", "mitarbeiter", "master", "disposition", "projektmanager", "statistiker", ""];
const ZIEL = process.env.REF_ZIEL || path.join(__dirname, "vergleich-tete-a5f889b827.json");   // REF_ZIEL : écrire ailleurs (contrôle du générateur)

it("écrit les 32 empreintes (clé absente)", () => {
  const K = karte(true);
  delete K[V2_INVERSE_SICHT]; karte(true);
  expect(v2InverseSichtAn()).toBe(false);
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-15T09:00:00Z"));
  const out = {};
  try {
    for (const p of PROFILE) for (const w of ["welt", "leer"]) for (const an of [true, false]) {
      const k = `${p || "ohne"}|${w}|${an ? "echt" : "kopie"}`;
      const { html } = zeigen("vergleich", w === "welt" ? weltA() : null, { heute: "2026-12-15", profil: p, an });
      out[k] = createHash("sha256").update(html).digest("hex");
      if (process.env.REF_HTML_DIR) fs.writeFileSync(path.join(process.env.REF_HTML_DIR, `${k.replace(/\|/g, "_")}.html`), html);
      aufraeumen();
    }
  } finally { vi.useRealTimers(); }
  expect(Object.keys(out).length).toBe(32);
  fs.writeFileSync(ZIEL, `${JSON.stringify(out, null, 1)}\n`);
});
