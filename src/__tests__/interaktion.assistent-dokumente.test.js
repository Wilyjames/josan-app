// ============================================================
//  JOSAN-P1-022 — L'ASSISTENT PROPOSAIT CE QUE L'APP REFUSAIT (06.08.2026).
//
//  n°1 : l'assistant classe et filtre par « DISPONIBILITÉ (présence, pas déjà
//  planifié, DOC VALIDE) ».
//
//  `maPlanbar` — le verrou des documents — est lue par la Verwaltung, le
//  GF-Cockpit, le Teamleiter, le Lohn et le point d'écriture `setP` : CINQ
//  endroits déclarent le Mitarbeiter « gesperrt ». `freieKandidaten`, lui, ne
//  la consultait pas. Ses exclusions dures s'arrêtaient à : déjà planifié,
//  absent, en formation, indisponible.
//
//  L'Einsatzleiter ouvrait donc « 🧠 Assistent », voyait Milan classé n° 1,
//  cliquait « 1-Klick einplanen » — et recevait « ⛔ Milan kann nicht
//  eingeplant werden — Sicherungsposten-Schein (abgelaufen) ». La machine se
//  contredisait elle-même à un clic d'intervalle : elle recommandait
//  chaudement ce qu'elle allait refuser.
//
//  Le prédicat vient de l'APPELANT, comme `darfName` pour le Team vom Vortag
//  et `gueltigeBaustellen` côté Material : la règle vit à un seul endroit et
//  les écrans la passent. Sans lui, rien n'est exclu — on n'invente pas un
//  blocage qu'on ne sait pas juger.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { freieKandidaten } from "../lib/planungsAssistent.js";

const SD = {
  mitarbeiter: [
    { id: "ma-dan", name: "Enno Sandmark" },
    { id: "ma-mes", name: "Sverre Morgental" },
    { id: "ma-ted", name: "Linus Tannreich" },
  ],
};

// U0.2 : de quoi exprimer un fait a la porte — l'identifiant et le jour.
const maIdVon = (nom) => SD.mitarbeiter.find((m) => m.name === nom).id;
const ISO_TAG0 = "2026-08-03";       // lundi de la KW32 ci-dessous

/** Une semaine vide : personne n'est encore planifié. */
const SEMAINE = {
  tag: "KW32", monday: new Date("2026-08-03T00:00:00").toISOString(),
  blocks: [{
    titles: Array.from({ length: 7 }, () => ""),
    days: Array.from({ length: 7 }, () => ({ uhrzeit: "", kunde: "", anr: "", status: "" })),
    pers: [], mat: [],
  }],
};

const CTX = { sd: SD, namen: SD.mitarbeiter.map((m) => m.name) };

describe("le verrou des documents s'applique aussi à l'Assistent", () => {
  it("sans prédicat, personne n'est exclu — on n'invente pas de blocage", () => {
    const noms = freieKandidaten(SEMAINE, 0, CTX, {});
    expect(noms).toHaveLength(3);
  });

  it("celui dont les documents sont expirés N'EST PAS proposé", () => {
    const gesperrt = (n) => n === "Sverre Morgental";
    const noms = freieKandidaten(SEMAINE, 0, { ...CTX, gesperrt }, {});
    expect(noms, "l'app allait refuser son affectation — le proposer est un piège")
      .not.toContain("Sverre Morgental");
    expect(noms).toHaveLength(2);
  });

  it("il n'est pas non plus le PREMIER de la liste — il n'y est pas du tout", () => {
    // Le défaut ne se voyait pas : Milan sortait souvent en tête (peu d'heures
    // au compteur, donc bon score). L'Einsatzleiter cliquait la meilleure
    // proposition et se faisait refuser.
    const noms = freieKandidaten(SEMAINE, 0, { ...CTX, gesperrt: (n) => n === "Sverre Morgental" }, {});
    expect(noms[0]).not.toBe("Sverre Morgental");
  });

  it("le prédicat reçoit la FONCTION visée — un blocage peut en dépendre", () => {
    // maPlanbar juge par fonction : un Schein peut manquer pour SIPO et pas
    // pour Arbeiter. L'Assistent doit donc transmettre la fonction ouverte.
    const vus = [];
    freieKandidaten(SEMAINE, 0,
      { ...CTX, gesperrt: (n, fn) => { vus.push([n, fn]); return false; } },
      { funktion: "100 SI" });
    expect(vus.length).toBe(3);
    expect(vus.every(([, fn]) => fn === "100 SI"),
      "sans la fonction, le verrou juge à côté").toBe(true);
  });

  it("les autres exclusions dures tiennent toujours", () => {
    // U0.2 : le MEME fait, exprime la ou la regle vit desormais. « Timon
    // s'est declare indisponible » et « Milan est bloque » ne sont plus deux
    // verrous ecrits a deux endroits — ils entrent par la porte unique.
    const noms = freieKandidaten(SEMAINE, 0,
      { ...CTX,
        gesperrt: (n) => n === "Sverre Morgental",
        tuerKontext: null,
        verfuegbar: (n) => (n === "Linus Tannreich" ? "nein" : "") }, {});
    // sans contexte de porte, seul le predicat injecte s'applique
    expect(noms).toContain("Enno Sandmark");
    expect(noms, "le predicat injecte tient").not.toContain("Sverre Morgental");

    const parLaPorte = freieKandidaten(SEMAINE, 0,
      { ...CTX,
        tuerKontext: {
          stammdaten: CTX.sd, maDokumente: [], dokumentTypen: [], maFunktionen: [],
          antraege: [], schulungen: [],
          verfuegbarkeit: { [maIdVon("Linus Tannreich")]: { [ISO_TAG0]: "nein" } },
        } }, {});
    expect(parLaPorte, "un homme qui s'est declare indisponible n'est pas propose")
      .not.toContain("Linus Tannreich");
  });
});

describe("l'écran passe bien le verrou à l'Assistent", () => {
  it("assistCtx transmet le contexte de LA PORTE — un seul objet pour les deux côtés", () => {
    // C'est le CÂBLAGE qui était fautif : la fonction pure ne pouvait pas
    // deviner une règle qu'on ne lui donnait pas.
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
    // La fenêtre doit couvrir tout le littéral `assistCtx`, commentaires compris —
    // sinon le test tombe pour une raison qui n'est pas la sienne. On coupe à
    // l'accolade fermante, pas à un nombre de caractères.
    const debut = src.indexOf("const assistCtx=");
    const bloc = src.slice(debut, src.indexOf("});", debut) + 3);
    // U0.2 : ce n'est plus un NOM de verrou qu'on cherche, c'est le contexte
    // de la porte — le meme objet que celui que consulte l'ecriture.
    expect(bloc, "l'assistant recoit le contexte de la porte").toContain("tuerKontext");
    // et les anciens verrous n'existent plus nulle part dans le monolithe :
    // c'est la preuve qu'ils ont ete ABSORBES, pas doubles.
    expect(src, "planbarGrund a ete absorbe par la porte").not.toContain("const planbarGrund=");
    expect(src, "absenzGrund a ete absorbe par la porte").not.toContain("const absenzGrund=");
    // l'ecriture appelle la meme porte
    expect(src, "setP passe par la porte").toContain("darfEingeplantWerden");
  });
});
