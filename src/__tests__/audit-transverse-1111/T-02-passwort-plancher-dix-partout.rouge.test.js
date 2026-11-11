// ROUGE VOULU (audit transverse 11.11, ancien constat SICHERHEITSAUDIT-2026-09-12 §3.5) :
// le plancher du mot de passe est passé à 10 caractères (« Plancher à dix », tableau final),
// mais seulement dans AuthGate.jsx (mot de passe oublié). Les trois autres chemins qui
// appellent supabase.auth.updateUser acceptent encore 6 caractères :
//   src/legacy/App.jsx ~3602 (fenêtre « Passwort ändern » des profils Dispo),
//   src/legacy/App.jsx ~21651 (profil Mitarbeiter),
//   src/modules/ma-profil/ProfilMaquette.jsx ~228.
// À verdir : un seul plancher (10) lu par les quatre chemins.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const lire = (f) => readFileSync(path.join(racine, f), "utf8");

// Chaque fonction qui appelle updateUser({password: …}) : on prend les 600 caractères avant l'appel.
function planchers(src) {
  const out = [];
  const re = /auth\.updateUser\(\s*\{\s*password\s*:/g;
  let m;
  while ((m = re.exec(src))) {
    const avant = src.slice(Math.max(0, m.index - 600), m.index);
    const n = [...avant.matchAll(/\.length\s*<\s*(\d+)/g)].map((x) => Number(x[1]));
    out.push(n.length ? n[n.length - 1] : null);
  }
  return out;
}

describe("T-02 · le plancher de mot de passe est 10 sur chaque chemin qui change le mot de passe", () => {
  for (const f of ["src/AuthGate.jsx", "src/legacy/App.jsx", "src/modules/ma-profil/ProfilMaquette.jsx"]) {
    it(f, () => {
      const p = planchers(lire(f));
      expect(p.length).toBeGreaterThan(0);
      for (const n of p) expect(n).toBeGreaterThanOrEqual(10);
    });
  }
});
