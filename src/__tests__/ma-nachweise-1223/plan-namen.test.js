// MA-2 · 23.12.2026 — ein Import, der hinter einem Kommentar stand, ließ den ganzen Plan ab 1024 px abstürzen (« ablehnGrund is not defined »).
// Jede Datei dieses Loses : kein unbekannter Name (die Regel no-undef von eslint, auf genau diesen Dateien).
import { it, expect } from "vitest"; import { ESLint } from "eslint";
it("kein unbekannter Name in den Dateien dieses Loses", async () => {
  const r = await new ESLint().lintFiles(["src/modules/maDesign2/plan/Plan.jsx", "src/modules/maDesign2/stunden/Stunden.jsx", "src/modules/maDesign2/stunden/gemeldet.js", "src/modules/ma/PsaAusgabeUnterschreiben.jsx",
    "src/modules/ma/MeineUnterschriften.jsx", "src/modules/ma-profil/ProfilMaquette.jsx", "src/modules/arbeitsunfall/components/ArbeitsunfallMelden.jsx", "src/modules/material/repository.js", "src/lib/sakra-mappe.js", "src/lib/dokument/maKatalog.js"]);
  expect(r.flatMap((f) => f.messages.filter((m) => m.ruleId === "no-undef" || m.fatal).map((m) => f.filePath + ":" + m.line + " " + m.message))).toEqual([]);
}, 60000);
