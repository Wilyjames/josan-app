// ============================================================
//  10.09.2026 · UN SEUL BUILD, DEUX MONDES — l'aiguillage par nom d'hôte.
//
//  le propriétaire : « les 78 fichiers doivent être identiques ». Le build staging
//  et le build production différaient (4 fichiers sur 78) parce que le monde
//  était cuit dans le bundle. Désormais `src/lib/umgebung.js` choisit le
//  monde à l'exécution, `supabase.js` cuit les deux adresses, et le même
//  `dist` part vers les deux Workers.
//  UNIT : la règle seule. KETTE : les voisins qui la portent (supabase.js,
//  deploy-guard.mjs, package.json) — un banc n'est pas un navigateur, mais
//  la source dit si la chaîne tient.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { umgebungVonHost, HOSTS_PRODUKTION } from "../umgebung.js";

const src = (rel) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8");

describe("UNIT · umgebungVonHost — l'hôte dit le monde", () => {
  it("josan-cockpit.de et www. sont la production, casse et espaces compris", () => {
    for (const h of HOSTS_PRODUKTION) expect(umgebungVonHost(h)).toBe("produktion");
    expect(umgebungVonHost("  WWW.Josan-Cockpit.DE ")).toBe("produktion");
  });

  it("le Worker staging (*.workers.dev) et tout hôte qui dit « staging » sont le bac à sable", () => {
    expect(umgebungVonHost("josan-app-staging.josan-cockpit.workers.dev")).toBe("staging");
    expect(umgebungVonHost("staging.josan-cockpit.de")).toBe("staging");
    expect(umgebungVonHost("irgendwas.workers.dev")).toBe("staging");
  });

  it("le serveur de dev Vite suit VITE_UMGEBUNG du .env chargé, production par défaut", () => {
    expect(umgebungVonHost("localhost", { dev: true, lokal: "staging" })).toBe("staging");
    expect(umgebungVonHost("localhost", { dev: true, lokal: "produktion" })).toBe("produktion");
    expect(umgebungVonHost("localhost", { dev: true, lokal: "" })).toBe("produktion");
    expect(umgebungVonHost("127.0.0.1", { dev: true })).toBe("produktion");
  });

  it("hors dev, un hôte inconnu est la production — TWA, Capacitor, vite preview servaient déjà ce build", () => {
    expect(umgebungVonHost("localhost")).toBe("produktion");
    expect(umgebungVonHost("localhost:4173")).toBe("produktion");
    expect(umgebungVonHost("")).toBe("produktion");
    expect(umgebungVonHost(null)).toBe("produktion");
    expect(umgebungVonHost("localhost", { dev: false, lokal: "staging" })).toBe("produktion");
  });

  it("le module est une feuille : aucun import", () => {
    expect(src("../umgebung.js")).not.toMatch(/^\s*import\s/m);
  });
});

describe("KETTE · les voisins portent l'aiguillage", () => {
  const supa = src("../../supabase.js");
  const guard = src("../../../scripts/deploy-guard.mjs");
  const pkg = JSON.parse(src("../../../package.json"));

  it("supabase.js cuit les DEUX mondes et choisit par umgebungVonHost — plus de VITE_UMGEBUNG comme verdict", () => {
    expect(supa).toMatch(/import \{ umgebungVonHost \} from "\.\/lib\/umgebung\.js"/);
    expect(supa).toMatch(/VITE_SUPABASE_URL_PRODUKTION/);
    expect(supa).toMatch(/VITE_SUPABASE_URL_STAGING/);
    expect(supa).toMatch(/export const UMGEBUNG = umgebungVonHost\(/);
    expect(supa).not.toMatch(/export const UMGEBUNG = import\.meta\.env\.VITE_UMGEBUNG/);
  });

  it("la page dit son monde sans session : window.__JOSAN_WELT__ porte umgebung et projekt, jamais la clé", () => {
    expect(supa).toMatch(/window\.__JOSAN_WELT__ = Object\.freeze\(\{ umgebung: UMGEBUNG, projekt: welt\.url \}\)/);
    expect(supa).not.toMatch(/__JOSAN_WELT__[^\n]*welt\.key/);
  });

  it("un hôte staging sans adresse staging refuse de démarrer, jamais de repli sur la production", () => {
    expect(supa).toMatch(/if \(IST_STAGING && \(!welt\.url \|\| !welt\.key\)\)\s*\n\s*throw new Error/);
  });

  it("le garde-fou exige les deux mondes ET l'aiguillage, et refuse une base inconnue", () => {
    expect(guard).toMatch(/ne porte pas les DEUX mondes/);
    expect(guard).toMatch(/base INCONNUE/);
    expect(guard).toMatch(/josan-cockpit\.de.*\.workers\.dev|\.workers\.dev.*josan-cockpit\.de/);
    expect(guard).not.toMatch(/PLUSIEURS bases/);
  });

  it("package.json : un seul build pour les deux cibles, et deploy:beide les publie à la suite", () => {
    expect(pkg.scripts["build:staging"]).toBe("npm run build");
    expect(pkg.scripts["deploy:staging"]).toMatch(/^npm run build && node scripts\/deploy-guard\.mjs staging/);
    expect(pkg.scripts["deploy:beide"]).toMatch(/deploy-guard\.mjs staging.*deploy-guard\.mjs produktion/);
    expect(pkg.scripts["build:staging"]).not.toMatch(/--mode staging/);
  });
});
