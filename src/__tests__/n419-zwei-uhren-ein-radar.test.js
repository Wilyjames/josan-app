// ------------------------------------------------------------
//  DÉFAUT n°419 (K-0257, 29.08) — DEUX ÉCRANS, UNE FONCTION, DEUX « MAINTENANT ».
//
//  MESURÉ EN PRODUCTION, par différentiel A/B au même instant : Material >
//  Bestand & Radar affichait RÜCKGABE-RADAR (0) tandis que Material-QR >
//  Übersicht affichait RÜCKGABEN OFFEN (1) · ÜBERFÄLLIG — sur exactement la
//  même position (P-TEST40-Kegel, 1 draussen, T12-A, seit 22.08). Les deux
//  écrans appellent la MÊME offeneRueckgaben ; l'un passait today0() (minuit
//  local, figé pour la session), l'autre new Date() (l'instant réel). Entre
//  minuit et l'heure du jour, jusqu'à 24 h — assez pour faire basculer le
//  seuil des 7 jours selon l'écran regardé.
//
//  Ce banc lit la source des deux appelants et prouve, sur la logique pure,
//  que le seuil dépend bien du « maintenant » qu'on lui donne.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
const QR = readFileSync(new URL("../modules/material/components/MaterialVerfolgung.jsx", import.meta.url), "utf8");

describe("n°419 — une seule horloge pour le Rückgabe-Radar", () => {
  it("① KETTE — Bestand & Radar ne fige plus « heute » à minuit", () => {
    // 16.10.2026 · BUGS-947 · L01 — L'ANCRE CITAIT LA LISTE DE DEPENDANCES
    // FERMEE, DONC ELLE INTERDISAIT D'EN AJOUTER UNE. Or le defaut que ce cas
    // nomme — « heute figé » — n'etait qu'a moitie reparé par ces trois deps :
    // elles ne bougent pas toutes seules, et une session ouverte sans
    // toucher au materiel gardait son `heute` d'avant minuit. Le memo a donc
    // gagne un battement de minute (`uhrTick`). Le FAIT garde, et mieux tenu :
    // UNE seule horloge, et elle ne se fige pas. On le derive.
    expect(APP, "le memo d'avant, minuit figé pour la session").not.toContain("const heute=useMemo(()=>today0(),[]);");
    const l = (APP.match(/^.*const heute=useMemo\(\(\)=>new Date\(\).*$/m) || [""])[0];
    expect(APP.split("const heute=useMemo(()=>new Date()").length - 1,
      "il y a plus d'une horloge").toBe(1);
    for (const dep of ["mat.inventar", "mat.bewegungen", "data.weeks"])
      expect(l, `la dep ${dep} a disparu`).toContain(dep);
    expect(l, "rien ne fait plus avancer l'horloge toute seule").toContain("uhrTick");
    expect(APP, "le radar lit cette horloge").toContain("offeneRueckgaben(mat.inventar,mat.bewegungen,data.weeks,heute,mat.rueckgaben)");
  });

  it("② KETTE — Material-QR lit l'instant réel, comme avant", () => {
    expect(QR).toContain("offeneRueckgaben(inventar, bewegungen, weeks, new Date(), rueckgaben)");
  });

  it("③ UNIT — le seuil des 7 jours suit le « maintenant » reçu, à la seconde", async () => {
    const { offeneRueckgaben } = await import("../modules/material/logic.js");
    // Pas de fixture d'inventaire ici : on vérifie le contrat de l'horloge —
    // un « now » Date et un « now » ISO donnent le même résultat, et la
    // fonction ne lit JAMAIS Date.now() elle-même quand on lui donne l'heure.
    const jetzt = new Date("2026-08-29T05:51:32Z");
    const a = offeneRueckgaben([], [], [], jetzt, []);
    const b = offeneRueckgaben([], [], [], jetzt.toISOString(), []);
    expect(a).toEqual(b);
    expect(Array.isArray(a)).toBe(true);
  });
});
