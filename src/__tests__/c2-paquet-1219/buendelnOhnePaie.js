// ============================================================
//  C2-PAQUET-SANS-PAIE (I164d, compte 2, 19.12.2026) — assembler une scène Chromium SANS lire la paie.
//  Le bundler (rolldown) lit ses modules en NATIF : paie-garde.wache.mjs ne le voit pas. Ici, le greffon `paieHorsScene`
//  passe AVANT toute lecture : un module dont le NOM (relatif au dépôt) répond à PAIE_NAME est remplacé par un module vide
//  — son contenu n'est jamais lu — et noté ; `shimMissingExports` couvre les exports nommés qu'attend l'importeur.
//  Le paquet garde la région du bouchon (`//#region src/lib/lohn.js`) : paquetOhnePaie la voit et la compte.
//  → { code, bouchons: [chemins de paie remplacés, triés] }. Sert au banc paquet-ohne-paie-1219 et de remède proposé
//  (docs/plan-1217/compte2/audit/PAQUETS-CHROMIUM.md). Mêmes conventions d'entrée que `buendeln` (imports "src/…").
// ============================================================
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { PAIE_NAME, modulName } from "./paquetOhnePaie.js";

/** Le greffon : `bouchons` reçoit chaque chemin de paie remplacé. */
export const paieHorsScene = (bouchons) => ({
  name: "paie-hors-scene",
  load(id) {
    const n = modulName(id);
    if (!PAIE_NAME.test(n)) return null;
    bouchons.add(n);
    return { code: "export default {};", moduleType: "js" };
  },
});

export async function buendelnOhnePaie(quelle) {
  const { rolldown } = await import("rolldown");
  const dir = mkdtempSync(path.join(process.cwd(), "node_modules", ".c2-paquet-"));
  const eingang = path.join(dir, "eingang.jsx");
  writeFileSync(eingang, quelle.replace(/from "src\//g, `from "${process.cwd().split("\\").join("/")}/src/`));
  const bouchons = new Set();
  try {
    const b = await rolldown({
      input: eingang, shimMissingExports: true, logLevel: "silent",
      transform: { jsx: "react-jsx", define: { "process.env.NODE_ENV": '"production"', "import.meta.env.DEV": "false", "import.meta.env.PROD": "true", "import.meta.env.MODE": '"production"' } },
      plugins: [paieHorsScene(bouchons), { name: "leer", load(id) { return /\.css$/.test(id) || id.startsWith("\0leer:") ? { code: "export default ''", moduleType: "js" } : null; },
        resolveId: (src) => (/\?(url|raw|worker|inline)(&|$)/.test(src) ? "\0leer:" + src : null) }],
    });
    const out = await b.generate({ format: "esm", codeSplitting: false });
    const code = out.output.filter((o) => o.type === "chunk").map((o) => o.code).join("\n");
    return { code, bouchons: [...bouchons].sort() };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
