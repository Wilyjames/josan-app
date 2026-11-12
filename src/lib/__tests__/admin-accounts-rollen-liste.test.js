// ============================================================
//  01.10.2026 · Wortlaut 328 — LA LISTE DE RÔLES DE LA FONCTION DE BORD
//  `admin-accounts` SUIT `roles.js`.
//
//  Signalé par le propriétaire à l'écran le 01.10 à 19h13 : « Unbekannte Rolle: qm ».
//  L'écran proposait le Qualitätsmanagement, la base le connaissait (trois
//  migrations QM1), et la fonction qui enregistre les comptes le refusait :
//  sa liste `ALLOWED` est écrite à la main. C'était la troisième fois (06.08
//  projektmanager, 09.08 unterkunft et fahrgemeinschaft).
//
//  Banc de SOURCE, déclaré comme tel : la fonction tourne chez Supabase, pas
//  ici. Il prouve que la liste écrite contient chaque profil de la maison ;
//  il ne prouve PAS que la fonction est déployée.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { DROLE_ORDER, DROLE_LABEL } from "../roles.js";

const quelle = readFileSync(new URL("../../../supabase/functions/admin-accounts/index.ts", import.meta.url), "utf8");
const block = /const ALLOWED = \[([\s\S]*?)\];/.exec(quelle);
const liste = block ? (block[1].replace(/\/\/.*$/gm, "").match(/"([a-z]+)"/g) || []).map((x) => x.slice(1, -1)) : null;

describe("admin-accounts · la liste des rôles suit roles.js", () => {
  it("la liste se trouve dans la source (témoin : l'ancre existe)", () => {
    expect(liste).not.toBeNull();
    expect(liste.length).toBeGreaterThan(10);
  });
  it("chaque profil de DROLE_ORDER, et le master, y est", () => {
    const fehlt = ["master", ...DROLE_ORDER].filter((d) => !liste.includes(d));
    expect(fehlt).toEqual([]);
  });
  it("elle ne porte aucun rôle que la maison ne connaît pas", () => {
    expect(liste.filter((d) => !DROLE_LABEL[d])).toEqual([]);
  });
  it("aucun doublon", () => {
    expect(new Set(liste).size).toBe(liste.length);
  });
});

// ============================================================
//  01.10.2026 · Wortlaut 310 et Wortlaut 334, décision Q-310 — L'INVITATION
//  DE TEST SANS COURRIEL N'EXISTE QUE SOUS DEUX CONDITIONS.
//  Banc de SOURCE : il prouve la forme de la garde, pas son déploiement.
// ============================================================
describe("admin-accounts · l'invitation de test sans courriel", () => {
  const i = quelle.indexOf('if (action === "invite")');
  const bloc = quelle.slice(i, quelle.indexOf("// --- ", i + 30));
  const code = bloc.replace(/\/\/.*$/gm, "");
  it("témoin : la branche d'invitation se trouve dans la source", () => {
    expect(i).toBeGreaterThan(0);
    expect(bloc.length).toBeGreaterThan(400);
  });
  it("les DEUX conditions sont liées par un ET : le réglage du monde et le domaine de test", () => {
    expect(code).toMatch(/Deno\.env\.get\("JOSAN_EINLADUNG_OHNE_MAIL"\) === "1"\s*&&\s*email\.endsWith\("@josan-test\.invalid"\)/);
  });
  it("sans la garde, l'envoi normal reste le seul chemin", () => {
    expect(code).toMatch(/if \(ohneMail\) \{[\s\S]*generateLink[\s\S]*\} else \{[\s\S]*inviteUserByEmail/);
    // RÉÉCRITURE DÉCLARÉE (M2, 12.11, wagon zero-aus-02-edge / AUS-03) : le journal
    // serveur nomme l'appel par l'étiquette "invite/generateLink" (rohImProtokoll,
    // le texte brut ne sort plus vers le client). L'APPEL reste unique ; le mot
    // n'apparaît qu'une autre fois, dans cette étiquette.
    expect((code.match(/\.generateLink\(/g) || []).length).toBe(1);
    expect((code.match(/generateLink/g) || []).length).toBe(2);
    expect(code).toContain('rohImProtokoll("invite/generateLink"');
  });
  it("la réponse dit qu'aucun courriel n'est parti", () => {
    expect(code).toContain('"nicht_gesendet_testadresse"');
  });
  it("l'outil qui pose le réglage refuse la production et tient une liste fermée", () => {
    const outil = readFileSync(new URL("../../../scripts/v10/balayage/staging-reglage-setzen.mjs", import.meta.url), "utf8");
    expect(outil).toContain("ref === refs.production");
    expect(outil).toContain("JOSAN_EINLADUNG_OHNE_MAIL");
    expect(outil).not.toMatch(/refs\.production\}\/secrets|\$\{refs\.production\}/);
  });
});
