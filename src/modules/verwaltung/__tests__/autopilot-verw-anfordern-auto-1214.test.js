// ============================================================
//  Z1 · AUTO-VERW (14.12.2026) — voie A : l'étape nachweis_ablauf#1 par le VRAI geste dokumentAnfordern (navigateur).
//   ① AUS : une clé manque, ou niveaux non lus → rien ; niveau < 4 → rien (le bouton reste la proposition / le Ja) ; ≥ 4 → oui
//   ② les candidats : pièces du dossier personnel d'une personne connue, type retrouvé par le document, une par (personne, type)
//   ③ l'exécution : le geste du bouton, akteur « automatisch », sans note ; une fois par (personne, type) ; un échec ne remonte pas
//   ④ le branchement : VerwaltungBereich appelle le crochet sur la ligne de l'émetteur, sous la garde d'écriture du bouton,
//      sans ligne ajoutée ; aucun second canal (ni team_anforderung, ni RPC propre)
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeEach } from "vitest";
import * as F from "../../../data/backendFlag.js";
import { autopilotStufenSetzen } from "../../../lib/autopilot/autopilot.js";
import { anfordernAutoAn, anfordernKandidaten, anfordernAusfuehren, _gemachtLeeren, AUTO_AKTEUR } from "../autopilot/dokumentAnfordernAuto.js";

const J = (x) => JSON.stringify(x);
const AN = { "autopilot:verw_1214": "an", "zwilling:autopilot_1214": "an" };
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");

const DOCS = [
  { id: "d1", mitarbeiterId: "ma-1", typId: "t-bahnarzt" },
  { id: "d2", mitarbeiterId: "ma-1", typId: "t-bahnarzt" },
  { id: "d3", mitarbeiterId: "ma-2", typId: "t-fs" },
  { id: "d4", mitarbeiterId: "ma-3", typId: "t-x", deletedAt: "2026-12-01" },
  { id: "d5", mitarbeiterId: "ma-9", typId: "t-y" },
];
const dossier = (maId, quelle, dokumentId) => ({ id: `${maId}|${dokumentId}`, person: { name: "MA", maId }, stueck: { quelle, dokumentId } });
const VORSCHAU = { dossiers: [
  dossier("ma-1", "maDokument", "d1"),
  dossier("ma-1", "maDokument", "d2"),          // même personne, même type : une seule demande
  dossier("ma-2", "maDokument", "d3"),
  dossier("ma-2", "qualifikation", null),       // Qualifikation sans type : jamais
  dossier("ma-3", "maDokument", "d4"),          // document effacé : jamais
  dossier("ma-4", "maDokument", "d5"),          // le document est à une autre personne : jamais
  dossier("", "maDokument", "d3"),              // personne inconnue : jamais
  dossier("ma-5", "maDokument", "d-inconnu"),   // document inconnu : jamais
] };

beforeEach(() => { _gemachtLeeren(); F._readFromFuerBank({}); autopilotStufenSetzen(null); });

describe("① quand le domaine agit seul", () => {
  it("clés et niveau ≥ 4 seulement", () => {
    for (const o of [{}, { "autopilot:verw_1214": "an" }, { "zwilling:autopilot_1214": "an" }]) {
      F._readFromFuerBank(o); autopilotStufenSetzen({ verw: 5 }); expect(anfordernAutoAn(), J(o)).toBe(false);
    }
    F._readFromFuerBank(AN);
    autopilotStufenSetzen(null); expect(anfordernAutoAn()).toBe(false);   // niveaux non lus : le comportement d'aujourd'hui
    for (const n of [1, 2, 3]) { autopilotStufenSetzen({ verw: n }); expect(anfordernAutoAn(), String(n)).toBe(false); }
    for (const n of [4, 5]) { autopilotStufenSetzen({ verw: n }); expect(anfordernAutoAn(), String(n)).toBe(true); }
    autopilotStufenSetzen({ plan: 5 }); expect(anfordernAutoAn()).toBe(false);   // le niveau d'un autre domaine ne compte pas
  });
});

describe("② les candidats", () => {
  it("pièces du dossier personnel, type retrouvé, une par (personne, type)", () => {
    expect(anfordernKandidaten(VORSCHAU, DOCS)).toEqual([
      { mitarbeiterId: "ma-1", typId: "t-bahnarzt", dokumentId: "d1" },
      { mitarbeiterId: "ma-2", typId: "t-fs", dokumentId: "d3" },
    ]);
    expect(anfordernKandidaten(null, DOCS)).toEqual([]);
    expect(anfordernKandidaten(VORSCHAU, null)).toEqual([]);
  });
});

describe("③ l'exécution", () => {
  it("le geste du bouton, akteur automatisch, sans note ; une fois par (personne, type) ; un échec ne remonte pas", async () => {
    const appels = [];
    const geste = async (a) => { appels.push(a); if (a.mitarbeiterId === "ma-2") throw new Error("Keine Berechtigung"); return { angefordert: true }; };
    const k = anfordernKandidaten(VORSCHAU, DOCS);
    expect(await anfordernAusfuehren(k, geste)).toBe(2);
    expect(appels).toEqual([
      { mitarbeiterId: "ma-1", typId: "t-bahnarzt", dokumentId: "d1", akteur: AUTO_AKTEUR, notiz: "" },
      { mitarbeiterId: "ma-2", typId: "t-fs", dokumentId: "d3", akteur: AUTO_AKTEUR, notiz: "" },
    ]);
    expect(await anfordernAusfuehren(k, geste)).toBe(0);   // second rendu : rien de plus
    expect(appels.length).toBe(2);
  });
});

describe("④ le branchement", () => {
  it("VerwaltungBereich : sur la ligne de l'émetteur, sous la garde du bouton ; le module n'a pas de second canal", () => {
    const src = lies("src/modules/verwaltung/components/VerwaltungBereich.jsx");
    const zeile = src.split("\n").find((l) => l.includes("useNachweisEreignisse(vorschau);"));
    expect(zeile).toContain('useDokumentAnfordernAuto(vorschau, vw, useSchreibWache("verwaltung", "dokumentAnfordern"));');
    expect(zeile.indexOf("useDokumentAnfordernAuto")).toBeLessThan(zeile.indexOf("//"));
    const mod = lies("src/modules/verwaltung/autopilot/dokumentAnfordernAuto.js").split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
    expect(mod).not.toMatch(/team_anforderung|\.rpc\(|supabase\.from|notification/i);
    expect(mod).toMatch(/vw\.dokumentAnfordern\(a\)/);
  });
});
