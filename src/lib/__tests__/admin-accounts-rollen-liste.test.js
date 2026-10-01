// ============================================================
//  01.10.2026 · Wortlaut 328 — LA LISTE DE RÔLES DE LA FONCTION DE BORD
//  `admin-accounts` SUIT `roles.js`.
//
//  Signalé par Wilfrid à l'écran le 01.10 à 19h13 : « Unbekannte Rolle: qm ».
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
