// ============================================================
//  M1.ba-14 · 12.11.2026 — le VRAI module src/supabase.js refuse hors de l'hôte de production (remarque de M1 pour chef-lib-a).
//
//  Le banc voisin (kein-rueckfall-auf-prod) exécute le TEXTE des deux fonctions ; celui-ci charge le module RÉEL, une seule
//  fois, pour que le banc ne reste pas vert si le câblage dérive autrement que ce que la lecture du source voit.
//  Déterministe : le chargement se fait À LA COLLECTE (await de premier niveau), une seule fois, hors de tout délai de test ;
//  le client Supabase est un enregistreur (vi.mock) ; aucun réseau, aucune attente. Adresse FICTIVE, hôte de passage.
// ============================================================
import { describe, it, expect, vi } from "vitest";

const erstellt = vi.hoisted(() => []);
vi.mock("@supabase/supabase-js", () => ({ createClient: (url) => { erstellt.push(url); return new Proxy({}, { get: () => () => ({}) }); } }));

const FIKTIV = "https://projekt-fiktiv-ohne-daten.supabase.co";
vi.stubGlobal("location", { hostname: "example.org", protocol: "https:", search: "", href: "https://example.org/" });
vi.stubEnv("VITE_SUPABASE_URL_PRODUKTION", FIKTIV);
vi.stubEnv("VITE_SUPABASE_KEY_PRODUKTION", "sb_publishable_fiktiv");
let fehler = null, mod = null;
try { mod = await import("../../supabase.js"); } catch (e) { fehler = e; }
vi.unstubAllGlobals(); vi.unstubAllEnvs();

describe("le VRAI src/supabase.js, chargé sur un hôte de passage avec une adresse de production", () => {
  it("le module refuse de se charger, il dit pourquoi, et AUCUN client n'est créé", () => {
    expect(mod === null, "le module ne doit pas se charger").toBe(true);
    expect(String(fehler && fehler.message)).toMatch(/\[example\.org\] Die Produktionsdatenbank ist nur von josan-cockpit\.de \/ www\.josan-cockpit\.de aus erreichbar — kein Rückfall auf die Produktion\./);
    expect(erstellt, "createClient n'a pas été appelé").toEqual([]);
  });
});
