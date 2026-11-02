// ============================================================
//  LE DEMARRAGE PART EN UNE VAGUE, ET LE FILET NE RECHARGE PLUS TOUT LE
//  MAGASIN TOUTES LES QUINZE SECONDES (03.09.2026, session, mesure en production).
//
//  LE FAIT. Avec le profil V10 (jeton valide), l'app en production faisait
//  261 requetes Supabase en 60 s, recevait 6,4 Mo, relisait CHAQUE semaine du
//  plan six fois et la configuration huit fois — et la barre laterale
//  n'apparaissait pas en 60 s, contre 8,1 s la veille au soir (commit
//  ba52ea6c). Aucune erreur console, aucune requete en echec : rien ne
//  cassait, tout attendait. Deux causes, toutes deux dans App.jsx :
//   · le chargement initial lisait la fenetre de semaines puis vingt-cinq
//     clefs d'etat UNE PAR UNE (`await sGet(...)` en serie) — 150 a 400 ms
//     l'aller-retour depuis ici, soit 8 a 12 s a lui seul ;
//   · un « filet de securite » de juillet (cfe92246) rechargeait TOUT le
//     magasin toutes les 15 s, dans chaque onglet, visible ou non — la
//     tempete de requetes qui derriere faisait patienter le chargement, et
//     un tiers du quota de sortie qui a coupe le projet le matin meme.
//
//  CE QUE CE BANC TIENT (par le texte, comme les gardes KETTE de la maison) :
//   ① la fenetre de semaines et les clefs d'etat partent en Promise.all ;
//   ② plus aucune chaine de `await sGet(` en serie dans le chargement initial ;
//   ③ le filet attend au moins 60 s et ne tourne pas dans un onglet cache ;
//   ④ le retour au premier plan declenche une relecture, pour ne rien perdre.
// ============================================================
import { readFileSync } from "node:fs";
import process from "node:process";
import { describe, it, expect } from "vitest";

const APP = readFileSync(`${process.cwd()}/src/legacy/App.jsx`, "utf8");
// le chargement initial : du drapeau de la demo globale jusqu'a setLoaded(true)
// 28.10.2026 · R3.5.5 EXT-27 H3 — Anker angepasst : Flagge und Index lesen jetzt in EINER Welle
// (lib/ladeplan.js#flaggeUndIndex, Banc r355-flagge-index-parallel). Der Boot beginnt weiter mit der Flagge.
const deb = APP.indexOf("const idxVorab=flaggeUndIndex({flagge:globalDemoStatus,");
const fin = APP.indexOf("setLoaded(true);", deb);
const BOOT = APP.slice(deb, fin);

describe("le demarrage part en une vague (03.09.2026)", () => {
  it("① la fenetre de semaines et les clefs d'etat se lisent en Promise.all", () => {
    expect(deb).toBeGreaterThan(0); expect(fin).toBeGreaterThan(deb);
    // 27.10.2026 · R3.3 perf P1 : plus groupé encore — la fenêtre en DEUX lectures
    // (`wochenLesen` : plan_wochen_lesen + copies KV groupées) et les clefs
    // d'état en UNE lecture groupée, partie AVEC les semaines (`bootVorab`,
    // `bootZustandLesen(sGetViele)`, liste BOOT_ZUSTAND) puis attendue à sa place.
    expect(BOOT).toMatch(/weeks\.push\(\.\.\.\(await wochenLesen\(fenster\.sofort\)\)/);
    expect(BOOT).toMatch(/const vorab=bootVorab\(\{[^\n]*zust:\(\)=>bootZustandLesen\(sGetViele\)/);
    expect(BOOT).toMatch(/const \[vAntraege,[^\]]*\]=await vorab\.zust\(\);/);
    expect(BOOT.indexOf("const vorab=bootVorab("), "la vague part AVANT les semaines")
      .toBeLessThan(BOOT.indexOf("await wochenLesen(fenster.sofort)"));
  });

  it("② plus une seule lecture d'etat en serie dans le chargement initial", () => {
    // avant : 25 lignes `setX(await sGet("state:…"))` — chacune un aller-retour
    const enSerie = BOOT.match(/set\w+\(await sGet\(/g) || [];
    expect(enSerie, `lectures en serie : ${enSerie.join(", ")}`).toEqual([]);
    // la seule attente qui reste seule est celle qui doit suivre les autres :
    // la configuration de paie et l'interface, deux clefs, apres la vague.
    const restantes = (BOOT.match(/await sGet\(/g) || []).length;
    expect(restantes, "au plus deux allers-retours isoles apres la vague").toBeLessThanOrEqual(2);
  });

  it("③ le filet de securite attend au moins 60 s et se tait dans un onglet cache", () => {
    // 29.10.2026 · EGRESS-TOUT (#36 6498385156 ①) — Anker angepasst : le filet passe par `toutTick`
    // (lib/versionsTout.js, banc egress-tout-version) ; il se tait toujours dans un onglet cache (`versteckt`).
    const m = APP.match(/const toutTick=versionsTout\(\{[^}]*versteckt:\(\)=>typeof document!=="undefined"&&document\.hidden[,}][^;]*\);const t=setInterval\(toutTick,(\d+)\);/);
    expect(m, "le filet garde sa forme : versteckt = document.hidden, puis toutTick").toBeTruthy();
    expect(Number(m[1])).toBeGreaterThanOrEqual(60000);
    expect(APP).not.toMatch(/setInterval\(\(\)=>refresh\(\{\}\),15000\)/);
  });

  it("④ le retour au premier plan relit, et le listener se retire avec l'effet", () => {
    expect(APP).toMatch(/document\.addEventListener\("visibilitychange",sichtbar\)/);
    expect(APP).toMatch(/document\.removeEventListener\("visibilitychange",sichtbar\)/);
  });
});
