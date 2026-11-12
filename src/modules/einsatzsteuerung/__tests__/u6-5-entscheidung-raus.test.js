// ============================================================
//  E6 · U6.5 — LA DÉCISION D'ÉCRITURE SORT D'App.jsx.
//
//  Contrat, verbatim :
//
//      « Seulement à ce moment, sortir le vrai chemin d'écriture de
//        l'Einsatzplanung du gros App.jsx vers un repository dédié. »
//
//  CE QUI SORT, ET CE QUI RESTE. La PERSISTANCE était déjà sortie :
//  `planungRepository` existe depuis longtemps. Ce qui ne l'était pas, c'est
//  la DÉCISION — `setP` résolvait l'identifiant, interrogeait la porte,
//  décidait qui prévenir, puis mutait : cinq gestes métier dans une fermeture
//  de composant React, donc **intestables**.
//
//  Ce qui reste légitimement dans App.jsx : `updateWeek`/`mut` (plomberie
//  d'état React) et l'envoi effectif des notifications (un effet). Les sortir
//  n'aurait rien gagné — on aurait déplacé du React dans un fichier qui n'en
//  fait pas.
//
//  POURQUOI « SEULEMENT À CE MOMENT ». Le contrat interdisait de toucher ce
//  chemin pendant six étapes, et la raison se voit ici : la décision
//  s'appuie sur `namensPatch` (U0.1), `darfEingeplantWerden` (U0.2) et
//  `personDerZelle` (U0.1). Extraite en E0, elle aurait dû emporter tout ça
//  — ou le dupliquer.
//
//  RIEN NE CHANGE DE COMPORTEMENT. Cette unité déplace ; elle ne corrige
//  pas. Un refactoring qui répare en même temps qu'il déplace ne se relit
//  pas (même principe qu'en U2.1).
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  la décision est PURE : aucun effet, aucune mutation de l'entrée.
//   F2  l'identifiant est résolu AVANT la porte — pas après.
//   F3  la porte refuse → rien n'est écrit, et le motif remonte.
//   F4  celui qu'on DÉPLACE est nommé, pour être prévenu (U6.4).
//   F5  …et il ne l'est pas quand c'est la même personne.
//   F6  celui qu'on affecte est rendu par son IDENTIFIANT, pas son nom.
//   F7  un champ qui n'est pas un nom ne passe pas par la porte.
//   F8  `nurLesen` n'écrit rien et ne notifie personne.
//   F9  le texte du refus est composé une seule fois, pour les six écrans.
// ============================================================
import { describe, it, expect } from "vitest";
import { zellenEntscheidung, zellenRefusText, ID_FELD } from "../logic.js";

const ANNA = { id: "ma-anna", name: "Anna Weber" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };
const SD = { mitarbeiter: [ANNA, BERND] };
const ouverte = () => ({ erlaubt: true, gruende: [] });
const fermee = (g) => () => ({ erlaubt: false, gruende: g });

describe("U6.5 — la décision sort du monolithe", () => {
  it("F1 · la décision est PURE", () => {
    const zelle = { gemeldet: "Bernd Klein", funktion: "100 SI" };
    const gele = JSON.stringify(zelle);
    const e = zellenEntscheidung({ zelle, feld: "gemeldet", wert: "Anna Weber",
      stammdaten: SD, tuer: ouverte });
    expect(e.erlaubt).toBe(true);
    expect(JSON.stringify(zelle), "l'entree n'est pas mutee").toBe(gele);
    // le patch est un AJOUT, pas un remplacement de cellule
    // 09.10.2026 · le propriétaire : « abgerechnet als » ne reste jamais vide derrière un
    // nom — vide ici, il reçoit le même nom que « gemeldet als ».
    expect(Object.keys(e.patch).sort()).toEqual(["abMaId", "abgerechnet", "gemeldet", "maId"]);
  });

  it("F2 · l'identifiant est résolu AVANT la porte", () => {
    // La liste peut rendre « Anna Weber · Rodgau » — qui designe quelqu'un
    // sans ambiguite mais n'est PAS un nom. La porte doit recevoir la
    // personne RESOLUE, pas une chaine relue.
    const vus = [];
    const espion = (ma) => { vus.push(ma && ma.id); return { erlaubt: true }; };
    zellenEntscheidung({ zelle: {}, feld: "gemeldet", wert: "Anna Weber",
      stammdaten: SD, tuer: espion });
    expect(vus, "la porte a recu la PERSONNE").toEqual([ANNA.id]);
    expect(ID_FELD.gemeldet, "et le champ porte bien un identifiant").toBe("maId");
  });

  it("F3 · la porte refuse → rien n'est écrit, et le motif remonte", () => {
    const e = zellenEntscheidung({ zelle: {}, feld: "gemeldet", wert: "Anna Weber",
      stammdaten: SD, tuer: fermee(["dokument", "abwesend"]) });
    expect(e.erlaubt).toBe(false);
    expect(e.patch, "surtout pas un patch partiel").toBe(null);
    expect(e.gruende).toEqual(["dokument", "abwesend"]);
    expect(e.entfernt, "et personne n'est prevenu d'un rien").toBe("");
    expect(e.zugewiesen).toBe("");
  });

  it("F4 · celui qu'on DÉPLACE est nommé, pour être prévenu", () => {
    // C'est le lien avec U6.4 : le remplace doit savoir. L'oublier ici, et
    // aucune notification ne partira jamais pour lui.
    const e = zellenEntscheidung({ zelle: { gemeldet: "Bernd Klein" },
      feld: "gemeldet", wert: "Anna Weber", stammdaten: SD, tuer: ouverte });
    expect(e.entfernt).toBe("Bernd Klein");
    expect(e.zugewiesen).toBe(ANNA.id);
  });

  it("F5 · la même personne remise à sa place ne déplace personne", () => {
    const e = zellenEntscheidung({ zelle: { gemeldet: "Anna Weber" },
      feld: "gemeldet", wert: "anna weber", stammdaten: SD, tuer: ouverte });
    expect(e.entfernt, "la casse ne fait pas un deplacement").toBe("");
  });

  it("F6 · celui qu'on affecte est rendu par son IDENTIFIANT", () => {
    // Leçon n152 : notifier « Muller » notifie peut-etre deux personnes.
    const e = zellenEntscheidung({ zelle: {}, feld: "gemeldet", wert: "Bernd Klein",
      stammdaten: SD, tuer: ouverte });
    expect(e.zugewiesen).toBe(BERND.id);
    expect(e.zugewiesen).not.toBe("Bernd Klein");
  });

  it("F7 · un champ qui n'est pas un nom ne passe pas par la porte", () => {
    const vus = [];
    const espion = () => { vus.push(1); return { erlaubt: false, gruende: ["x"] }; };
    const e = zellenEntscheidung({ zelle: {}, feld: "funktion", wert: "100 SI",
      stammdaten: SD, tuer: espion });
    expect(vus, "changer une fonction n'est pas planifier quelqu'un").toHaveLength(0);
    expect(e.erlaubt).toBe(true);
    expect(e.patch).toEqual({ funktion: "100 SI" });
  });

  it("F8 · `nurLesen` n'écrit rien et ne notifie personne", () => {
    const e = zellenEntscheidung({ zelle: { gemeldet: "Bernd Klein" },
      feld: "gemeldet", wert: "Anna Weber", stammdaten: SD, tuer: fermee(["x"]),
      nurLesen: true });
    expect(e.erlaubt, "la porte n'est meme pas consultee").toBe(true);
    expect(e.entfernt, "et personne n'est prevenu").toBe("");
    expect(e.zugewiesen).toBe("");
  });

  it("F9 · le texte du refus est composé une seule fois", () => {
    // Six ecrans ecrivent dans le plan. S'ils composent chacun leur phrase,
    // ils finissent par ne plus dire la meme chose.
    const e = zellenEntscheidung({ zelle: {}, feld: "gemeldet", wert: "Anna Weber",
      stammdaten: SD, tuer: fermee(["dokument"]) });
    const txt = zellenRefusText(e, (x) => x, "10.08.");
    expect(txt).toMatch(/^⛔ Anna Weber/);
    expect(txt).toContain("kann nicht eingeplant werden");
    // une decision acceptee ne produit AUCUN texte de refus
    expect(zellenRefusText(zellenEntscheidung({ zelle: {}, feld: "gemeldet",
      wert: "Anna Weber", stammdaten: SD, tuer: ouverte }))).toBe("");
  });
});
