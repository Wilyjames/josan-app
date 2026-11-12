// M1.ba-01 · 12.11 · défaut 4 : la fiche docs/ops/auth-uri-allow-list.md suppose que l'app ne renvoie QU'À son origine nue
// (location.origin). Ce banc garde ce constat vrai : un redirectTo avec un chemin ou une adresse fixe rendrait la liste fausse.
// Il garde aussi que chaque route de prod (wrangler.jsonc) et le Worker staging figurent dans la fiche, en forme nue et en « /** ».
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const RACINE = path.resolve(new URL("../../..", import.meta.url).pathname);
const lis = (r) => fs.readFileSync(path.join(RACINE, r), "utf8");
const FICHE = lis("docs/ops/auth-uri-allow-list.md");
function fichiers(dir) { const out = [];
  for (const e of fs.readdirSync(path.join(RACINE, dir), { withFileTypes: true })) {
    const r = path.join(dir, e.name);
    if (e.isDirectory()) { if (!/__tests__|node_modules/.test(e.name)) out.push(...fichiers(r)); }
    else if (/\.(jsx?|tsx?)$/.test(e.name)) out.push(r);
  } return out; }

describe("défaut 4 · les adresses de retour d'Auth = l'origine nue de l'app", () => {
  const appels = fichiers("src").flatMap((f) => [...lis(f).matchAll(/\b(redirectTo|emailRedirectTo)\s*:\s*([^,}\n)]+)/g)].map((m) => ({ f, cle: m[1], val: m[2].trim() })));
  it("garde-fou : on trouve les 6 appels connus (mot de passe oublié, invite ×2, reinvite, série ×2)", () => {
    expect(appels.length).toBeGreaterThanOrEqual(6);
  });
  it("chaque redirectTo de l'app est location.origin (sans chemin) ; aucun emailRedirectTo", () => {
    for (const a of appels) {
      expect(a.cle, `${a.f} : emailRedirectTo absent de la fiche`).toBe("redirectTo");
      expect(a.val, `${a.f} : un retour autre que l'origine rend docs/ops/auth-uri-allow-list.md faux`).toMatch(/^(window\.)?location\.origin$/);
    }
  });
  it("chaque route de prod (wrangler.jsonc) est dans la fiche, nue et en /**", () => {
    const routes = [...lis("wrangler.jsonc").matchAll(/"pattern"\s*:\s*"([^"]+)"/g)].map((m) => m[1]);
    expect(routes).toEqual(expect.arrayContaining(["josan-cockpit.de", "www.josan-cockpit.de"]));
    for (const r of routes) { expect(FICHE).toContain("`https://" + r + "`"); expect(FICHE).toContain("`https://" + r + "/**`"); }
  });
  it("le Worker staging est dans la fiche, pour le projet staging seulement", () => {
    expect(lis("wrangler.staging.jsonc")).toMatch(/"name"\s*:\s*"josan-app-staging"/);
    expect(FICHE).toContain("`https://josan-app-staging.josan-cockpit.workers.dev`");
    const prodPatch = (FICHE.match(/"uri_allow_list":"([^"]+)"/) || [])[1] || "";
    expect(prodPatch).not.toMatch(/workers\.dev|localhost|capacitor/);
  });
});
