// ============================================================
//  LAUF 4 · K9 · LES NOMS D'ÉCRAN DU DREHBUCH (Wortlaut 540, Wortlaut 541).
//
//  Mesure du 12.10, après la pose des neuf faits de K4 : sur les 13 942 noms
//  d'écran du Drehbuch, 4 365 ne se résolvaient pas, et ce n'était pas la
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
import { pruefeGesteAmSchirm, pruefeFenster } from "../../../scripts/v10/lauf4/ecran/pruefen.mjs";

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
    // MESURÉ le 12.10 (soir, tête 04c24e2f4+, 513e porte fondue avec ses essais
    // du registre, 135 citations recalibrées) : 14 550 noms. ok et refus
    // suivent la même mesure, le garde-fou reste ok + refus = tout.
    // 13.10 · train 3 puis train 4 : recompte indépendant à chaque train — les
    // lots ne recalibrent pas ce compteur dans leurs branches, il se recalibre
    // à la pose. Le chiffre ci-dessous est celui de l'ARBRE FUSIONNÉ, mesuré.
    expect(namen.length).toBe(14625);
    expect(ok).toBe(13900);
    expect(refus).toBe(725);
    expect(ok + refus).toBe(namen.length);
    // Et les 724 se répartissent sur CINQ raisons seulement, toutes nommées :
    // ce qui reste à reprendre est donc une liste courte, pas un brouillard.
    expect([...warum.keys()].sort()).toEqual(["debut-de-titre", "inconnu de l'app", "onglet-sous-un-autre-profil", "section-du-menu", "titre-ambigu"]);
    expect(warum.get("inconnu de l'app")).toBeGreaterThan(warum.get("titre-ambigu"));
  });

  it("⑤ le refus nommé arrive jusqu'au lot de gestes : le juge le dit, et plus « écran illisible »", () => {
    // La faute du 12.10 au soir : l'échelle savait pourquoi « Statistik » n'est
    // pas un écran, et `schirmAdresse` jetait quand même « écran illisible :
    // « Statistik » ». Le lot de gestes n'apprenait donc rien, et le refus
    // nommé ne servait à personne.
    const g = (schirm) => ({
      id: "2026-11-26|g1", tag: "2026-11-26", uhr: "2026-11-26T06:00", quelle: "v3",
      akteur: { profil: "gf", konto: "p-rolle-chefin" }, tor: null, erwartet: { ergebnis: "ok" },
      deckt: ["tor:x"], text: "t", rezept: {}, lesen: [{ profil: "gf", schirm, anker: "a" }],
    });
    expect(pruefeGesteAmSchirm(g("Statistik")).join()).toMatch(/SECTION du menu, pas un écran.*statkosten/s);
    expect(pruefeGesteAmSchirm(g("Rentabilität")).join()).toMatch(/DÉBUT du titre.*Rentabilität je Baustelle.*rentab/s);
    expect(pruefeGesteAmSchirm(g("Bestätigungen")).join()).toMatch(/titre de 2 vues/);
    expect(pruefeGesteAmSchirm(g("QR-Verfolgung")).join()).toMatch(/ni un id de vue, ni un titre de vue/);
    for (const x of ["Statistik", "Rentabilität", "Bestätigungen", "QR-Verfolgung"]) {
      expect(pruefeGesteAmSchirm(g(x)).join(), x).not.toContain("écran illisible");
    }
    // ET SUR TOUTE LA FENÊTRE : plus une seule faute d'écran qui ne dise pas
    // sa raison. Mesuré le 12.10 au soir (513e porte fondue, citations
    // recalibrées) : 715 causes d'écran, toutes nommées (728 l'après-midi,
    // 4 334 avant l'échelle des noms).
    const r = pruefeFenster();
    expect(r.tage).toHaveLength(28);                 // les 21 jours ET les sept jours d'hiver
    const nomme = /SECTION du menu|DÉBUT du titre|titre de \d+ vues|onglet du Mitarbeiter, et le lecteur|ni un id de vue, ni un titre de vue|n'est pas un id de vue de l'app \(l'inventaire|qui n'est ni une vue ni un onglet/;
    const vague = /écran illisible|écran non nommé|onglet du Mitarbeiter sans adresse/;
    let gezaehlt = 0;
    for (const t of r.tage) for (const e of t.fehler) for (const m of e.fehler) {
      if (vague.test(m)) throw new Error(`faute d'écran sans raison nommée, ${e.id} : ${m}`);
      if (nomme.test(m)) gezaehlt++;
    }
    expect(gezaehlt).toBe(715);
    // et les comptes de gestes n'ont pas bougé d'un pouce : l'échelle enrichit
    // le diagnostic, elle n'a jamais empêché le joueur d'arriver quelque part.
    // CONFLIT DU COMPTEUR, RÉSOLU PAR LA MESURE ET NON PAR UN CÔTÉ, à chaque
    // train. Les deux côtés le montent depuis la même base : le socle +60
    // (K16 rouvre les soixante lecteurs d'écran P5 des 30.11, 01.12 et 02.12,
    // écartés au motif « P5-A-OUVRIR : ouverture null », périmé depuis que
    // `p5.mjs` ouvre par la table de l'app), et ce lot +7 (`data-geste` et la
    // passe DSL). Prendre un côté effacerait l'autre, donc on mesure sur
    // l'arbre fusionné et on pose la valeur mesurée.
    // Mesuré sur l'arbre fusionné, trains 3 et 4 : 2 751, soit 2 684 + 60 + 7.
    // Les deux ensembles sont donc disjoints, et c'est une mesure et non
    // l'hypothèse qu'on avait demandé de ne pas faire. Le train 4 ne les a pas
    // bougés. `nurTrocken` reste à 0 : aucun des soixante rouverts ne passe
    // seulement à blanc (la seconde vérification demandée).
    expect(r.spielbar).toBe(2751);
    expect(r.nurTrocken).toBe(0);
  });
});
