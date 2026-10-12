// ============================================================
//  LAUF 4 · K9 · LES NOMS D'ÉCRAN DU DREHBUCH (Wortlaut 540, Wortlaut 541).
//
//  Mesure du 12.10, après la pose des neuf faits de K4 : sur les 13 942 noms
//  d'écran du Drehbuch, 3 554 ne se résolvaient pas, et ce n'était pas la
//  faute des lots de gestes : ils écrivent l'écran comme le menu de l'app
//  l'écrit (« Leistungsnachweise », « Lohn »), pendant que l'exécuteur ne
//  connaissait que l'id (« ln », « lohn »).
//
//  Ce banc garde les deux moitiés de la règle, et la seconde compte autant
//  que la première : chaque barreau de l'échelle est EXACT, et ce qui n'est
//  pas exact est REFUSÉ EN NOMMANT ce qu'il faut écrire. Un à-peu-près nous
//  ferait arriver sur le mauvais écran et appeler ça un vert.
// ============================================================
import { describe, it, expect } from "vitest";
import { kopfAufloesen, namenTabelle, falten, SCHALE_NAMEN } from "../../../scripts/v10/lauf4/ecran/schirmnamen.mjs";
import { schirmForm, schirmAdresse } from "../../../scripts/v10/lauf4/ecran/seite.mjs";
import { inventarLesen, istP5, p5Tuer } from "../../../scripts/v10/lauf4/ecran/p5.mjs";
import { liesDrehbuch, DREHBUCH_DIR } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const t = namenTabelle();

describe("LAUF 4 · K9 · les noms d'écran du Drehbuch", () => {
  it("① les six barreaux de l'échelle, et l'id d'une vue passe toujours en premier", () => {
    // 1. l'id : ce qui se résolvait hier se résout pareil aujourd'hui
    expect(kopfAufloesen("durchfuehrung")).toEqual({ art: "sicht", id: "durchfuehrung", quelle: "id de vue" });
    // 2. l'onglet du Mitarbeiter, y compris sous son titre (« Mitarbeiter › Profil »)
    expect(kopfAufloesen("heute", { profil: "mitarbeiter" })).toMatchObject({ art: "ma-tab", id: "heute" });
    expect(kopfAufloesen("Profil", { profil: "mitarbeiter" })).toMatchObject({ art: "ma-tab", id: "profil" });
    expect(kopfAufloesen("Chat", { profil: "mitarbeiter" })).toMatchObject({ art: "ma-tab", id: "chat" });
    // 3. le titre exact d'une vue, et une seule
    expect(kopfAufloesen("Leistungsnachweise")).toMatchObject({ art: "sicht", id: "ln" });
    expect(kopfAufloesen("Abweichungen & Maßnahmen")).toMatchObject({ art: "sicht", id: "abweichungen" });
    // 4. l'id d'une vue à la casse et aux umlauts près
    expect(kopfAufloesen("Projekte")).toMatchObject({ art: "sicht", id: "projekte", quelle: "id de vue, à la casse près" });
    expect(kopfAufloesen("Lohn")).toMatchObject({ art: "sicht", id: "lohn" });
    // 5. un écran P5, par son id ou par son titre exact : le joueur arrivera par sa porte
    expect(kopfAufloesen("Akte")).toMatchObject({ art: "p5", id: "akte" });
    expect(kopfAufloesen("Dokument-Ansicht")).toMatchObject({ art: "p5", id: "dokument-ansicht" });
    // 6. la cloche de la coque, sous ses deux noms
    expect(kopfAufloesen("glocke")).toMatchObject({ art: "schale", id: "cloche" });
    expect(kopfAufloesen("Glocke")).toMatchObject({ art: "schale", id: "cloche" });
    expect(SCHALE_NAMEN.glocke).toBe("cloche");
    expect(falten("Rentabilität")).toBe("rentabilitaet");
    // L'ID GAGNE TOUJOURS : aucune vue de l'inventaire ne se fait détourner
    // par un titre, un onglet ou un P5 qui porterait le même mot.
    for (const id of t.sichten.keys()) expect(kopfAufloesen(id), id).toEqual({ art: "sicht", id, quelle: "id de vue" });
  });

  it("② ce qui n'est pas exact est REFUSÉ, et le refus nomme ce qu'il faut écrire", () => {
    // le DÉBUT d'un titre n'est pas un titre : on nomme le titre entier et l'id
    const r = kopfAufloesen("Rentabilität");
    expect(r.art).toBe(undefined);
    expect(r.fehlt).toContain("n'est que le DÉBUT du titre d'une vue");
    expect(r.fehlt).toContain("Rentabilität je Baustelle");
    expect(r.fehlt).toContain("rentab");
    // une SECTION du menu n'est pas un écran : on nomme les vues qu'elle contient
    expect(kopfAufloesen("Statistik").fehlt).toMatch(/est une SECTION du menu, pas un écran.*rentab/s);
    expect(kopfAufloesen("Qualität").fehlt).toContain("SECTION du menu");
    // un titre que deux vues portent : on ne choisit pas
    expect(kopfAufloesen("Bestätigungen").fehlt).toMatch(/titre de 2 vues \(bestaetigungen, unbest\) : nommer l'id/);
    // un onglet du Mitarbeiter nommé par un autre profil : la forme adressable est dite
    expect(kopfAufloesen("heute", { profil: "lohn" }).fehlt).toContain("« ma/heute »");
    // et ce que l'app ne connaît pas du tout
    expect(kopfAufloesen("QR-Verfolgung").fehlt).toMatch(/ni un id de vue, ni un titre de vue, ni un onglet du Mitarbeiter, ni un écran P5/);
    expect(kopfAufloesen("").fehlt).toBe("écran non nommé");
  });

  it("③ schirmForm et schirmAdresse portent l'échelle, et la cloche n'a aucune arrivée", () => {
    const f = schirmForm("Leistungsnachweise › Klärung › Frage an die Einsatzleitung");
    expect(f.kopf).toBe("ln");
    expect(f.volet).toContain("Klärung");
    expect(f.volet).toContain("Frage an die Einsatzleitung");
    expect(f.quelle).toMatch(/titre de la vue ln/);
    expect(schirmAdresse("Leistungsnachweise", "2026-11-26").view).toBe("ln");
    expect(schirmForm("Glocke (en-tête)").kopf).toBe("cloche");
    // la cloche est un P5 présent partout : aucune vue d'arrivée, un volet à ouvrir
    const inv = inventarLesen();
    expect(istP5("cloche", inv)).toBe(true);
    expect(p5Tuer("cloche", { inventar: inv })).toMatchObject({ schirm: null, voletAnker: ["schale-glocke-knopf"] });
    // un nom refusé garde son texte brut ET la raison, pour que le juge la dise
    const x = schirmForm("Statistik");
    expect(x.kopf).toBe("Statistik");
    expect(x.fehlt).toContain("SECTION du menu");
  });

  it("④ mesuré sur le Drehbuch du socle : ce que l'échelle résout, et ce qui reste aux lots", () => {
    const { gesten } = liesDrehbuch(DREHBUCH_DIR);
    const namen = [];
    for (const g of gesten) {
      if (g.rezept && typeof g.rezept.schirm === "string") namen.push([g.rezept.schirm, g.akteur && g.akteur.profil]);
      for (const l of g.lesen || []) if (typeof l.schirm === "string") namen.push([l.schirm, l.profil]);
    }
    let ok = 0, refus = 0;
    const warum = new Map();
    for (const [s, profil] of namen) {
      if (s.startsWith("/")) { ok++; continue; }
      const f = schirmForm(s, { profil });
      if (!f.fehlt) { ok++; continue; }
      refus++;
      const k = /DÉBUT du titre/.test(f.fehlt) ? "debut-de-titre"
        : /SECTION du menu/.test(f.fehlt) ? "section-du-menu"
          : /titre de \d+ vues/.test(f.fehlt) ? "titre-ambigu"
            : /onglet du Mitarbeiter, et le lecteur/.test(f.fehlt) ? "onglet-sous-un-autre-profil"
              : "inconnu de l'app";
      warum.set(k, (warum.get(k) || 0) + 1);
    }
    // MESURÉ le 12.10 (après-midi, tête 048ddd50e, jours K5/K6A/K3 fondus) : 14 328 noms,
    // 13 619 résolus (95,1 %), 709 refusés, chacun avec sa raison nommée.
    expect(namen.length).toBe(14328);
    expect(ok).toBe(13619);
    expect(refus).toBe(709);
    expect(ok + refus).toBe(namen.length);
    // Et les 724 se répartissent sur CINQ raisons seulement, toutes nommées :
    // ce qui reste à reprendre est donc une liste courte, pas un brouillard.
    expect([...warum.keys()].sort()).toEqual(["debut-de-titre", "inconnu de l'app", "onglet-sous-un-autre-profil", "section-du-menu", "titre-ambigu"]);
    expect(warum.get("inconnu de l'app")).toBeGreaterThan(warum.get("titre-ambigu"));
  });
});
