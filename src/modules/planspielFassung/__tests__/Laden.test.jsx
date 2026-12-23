// ============================================================
//  PLANSPIEL-FASSUNG 1223 — l'écran de passage (modules/planspielFassung/Laden.jsx), rendu sans navigateur.
//   ① au premier rendu : « Das Planspiel wird geladen … », aucun bouton, rien n'est encore lu ni écrit ;
//   ② « leer » : la phrase du contrat et « Zurück zur App » ; « fehler » : « Noch einmal versuchen » et « Zurück zur App » ;
//      « voll » : la phrase du stockage et « Zurück zur App » ;
//   ③ le texte du fichier : le client de l'app (src/supabase.js), jamais un client à part, ni adresse ni clé écrites ;
//      aucune écriture en base ; pas de <select>, pas de px sauf 1px ; aucune dépendance nouvelle.
//  Le parcours en vrai navigateur (aller-retour avec la page statique, CSP) : scripts/planspiel-fassung-1223/essai.mjs.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
// src/supabase.js lit `window` à l'import : le banc pose un client de remplacement (aucun réseau, aucune clé).
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { getSession: async () => ({ data: { session: null } }) }, from: () => ({}) } }));
import Laden, { FassungMeldung } from "../Laden.jsx";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const lies = (f) => fs.readFileSync(path.join(HIER, "..", f), "utf8");
const ohneKommentare = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");

describe("PLANSPIEL-FASSUNG 1223 · l'écran de passage", () => {
  it("① premier rendu : le chargement, sans bouton ; le client n'est pas encore appelé", () => {
    let rufe = 0;
    const client = { auth: { getSession: async () => { rufe++; return { data: { session: null } }; } }, from: () => { rufe++; return {}; } };
    const html = r(h(Laden, { client, fenster: null }));
    expect(html).toContain('data-anker="planspiel-fassung.laden"');
    expect(html).toContain('data-stand="laedt"');
    expect(html).toContain("Der Digitale Zwilling wird geladen …");
    expect(html).not.toContain("<button");
    expect(rufe).toBe(0);
  });
  it("② « leer » : la phrase du contrat, un seul bouton « Zurück zur App »", () => {
    const html = r(h(FassungMeldung, { stand: "leer" }));
    expect(html).toContain("Für dein Profil ist diese Ansicht nicht freigegeben, oder die Daten dieser Fassung sind noch nicht hinterlegt.");
    expect(html.match(/<button/g)).toHaveLength(1);
    expect(html).toContain('data-geste="planspiel-fassung-zurueck"');
    expect(html).toContain("Zurück zur App");
    expect(html).not.toContain("wird geladen");
  });
  it("② « fehler » : deux boutons, « Noch einmal versuchen » d'abord", () => {
    const html = r(h(FassungMeldung, { stand: "fehler" }));
    expect(html).toContain("Die Daten des Digitalen Zwillings konnten gerade nicht gelesen werden. Prüfe die Verbindung und versuche es noch einmal.");
    expect(html.match(/<button/g)).toHaveLength(2);
    expect(html.indexOf("planspiel-fassung-nochmal")).toBeLessThan(html.indexOf("planspiel-fassung-zurueck"));
  });
  it("② « voll » : le stockage refusé est dit, avec « Zurück zur App »", () => {
    const html = r(h(FassungMeldung, { stand: "voll" }));
    expect(html).toContain("Der Browser lässt die Daten dieser Ansicht nicht ablegen");
    expect(html.match(/<button/g)).toHaveLength(1);
  });
  it("③ le fichier : le client de l'app, ni adresse ni clé, aucune écriture, les règles de style", () => {
    for (const f of ["Laden.jsx", "laden.js"]) {
      const t = ohneKommentare(lies(f));
      expect(t).not.toMatch(/createClient|supabase\.co|https?:\/\/|eyJ[A-Za-z0-9_-]{10,}/);
      expect(t).not.toMatch(/\.(insert|update|upsert|delete|rpc)\(/);
      expect(t).not.toMatch(/<select\b/);
      expect((t.match(/\b\d+(\.\d+)?px\b/g) || []).filter((x) => x !== "1px")).toEqual([]);
      expect(t).not.toMatch(/localStorage|indexedDB|document\.cookie/);
    }
    const j = ohneKommentare(lies("Laden.jsx"));
    expect(j).toContain('import { supabase } from "../../supabase.js";');
    const importe = [...j.matchAll(/from "([^"]+)"/g)].map((m) => m[1]);
    expect(importe.sort()).toEqual(["../../i18n.js", "../../styles/tokens.js", "../../supabase.js", "./laden.js", "react"].sort());
    expect([...ohneKommentare(lies("laden.js")).matchAll(/\bimport\b/g)]).toHaveLength(0);
  });
});
