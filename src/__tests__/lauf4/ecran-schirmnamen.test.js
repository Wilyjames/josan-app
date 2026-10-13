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
import { testTage } from "../../../scripts/v10/lauf4/ecran/tagesplan.mjs";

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
    const refuses = new Set();          // l'ENSEMBLE des noms refusés, pas leur compte
    for (const [s, profil] of namen) {
      if (s.startsWith("/")) { ok++; continue; }
      const f = schirmForm(s, { profil });
      if (!f.fehlt) { ok++; continue; }
      refus++;
      refuses.add(s);
      const k = /DÉBUT du titre/.test(f.fehlt) ? "debut-de-titre"
        : /SECTION du menu/.test(f.fehlt) ? "section-du-menu"
          : /titre de \d+ vues/.test(f.fehlt) ? "titre-ambigu"
            : /onglet du Mitarbeiter, et le lecteur/.test(f.fehlt) ? "onglet-sous-un-autre-profil"
              : "inconnu de l'app";
      warum.set(k, (warum.get(k) || 0) + 1);
    }
    // CE BANC NE RECOPIE PLUS DE CHIFFRES, et c'est la SECONDE fois que je le
    // pose : ma conversion du train 16 a été défaite par une fusion, parce que
    // le socle a continué de RECALIBRER ces mêmes lignes aux trains 20, 14, 11,
    // 9 et 3. Git a donc préféré le côté qui changeait, et les littéraux sont
    // revenus. C'est la preuve de la loi escaladée cette nuit : une famille
    // déclarée close se réouvre si sa règle n'est pas dans une GARDE. La garde
    // est désormais posée (`ecran-befehle` ⑮) et elle a trouvé ce retour en
    // quelques minutes.
    //
    // CE QUI EST TENU ICI, dans cet ordre :
    //   1. l'IDENTITÉ : tout nom est résolu ou refusé, jamais les deux ni
    //      aucun des deux ;
    //   2. l'ENSEMBLE des noms refusés, et il dit ce qu'aucun compte ne disait :
    //      les refus ne sont que VINGT-SEPT noms distincts, dont DEUX seuls
    //      sont de vrais identifiants (`anmeldung`, `session`, ni vue ni onglet
    //      ni écran P5) ; tout le reste est une PHRASE écrite dans le champ
    //      `schirm` pour dire qu'il n'y a pas d'écran, et l'échelle ne la
    //      résoudra jamais, parce que c'est un constat et non un écran ;
    //   3. le TAUX, en plancher, parce qu'il doit monter et jamais descendre.
    // Mesures du train 24, pour mémoire et non pour assertion : 17 634 noms,
    // 17 437 résolus, 197 refusés, soit 98,88 %.
    expect(ok + refus).toBe(namen.length);
    expect(namen.length).toBeGreaterThan(14000);              // 14 550 au 12.10, 17 634 au train 24
    expect(ok / namen.length).toBeGreaterThan(0.98);          // 98,88 % au train 24

    // L'ENSEMBLE des noms refusés, et non leur nombre (banc `liens` de K1).
    const ID = /^[a-z0-9][a-z0-9.\-/]*$/;
    const echteIds = [...refuses].filter((x) => ID.test(x)).sort();
    expect(echteIds).toEqual(["anmeldung", "session"]);
    for (const x of refuses) {
      if (echteIds.includes(x)) continue;
      expect(x, x).toMatch(/aucun|cascade|chargement|démarrage|verwaltung/i);
    }
    // Et les 724 se répartissent sur CINQ raisons seulement, toutes nommées :
    // ce qui reste à reprendre est donc une liste courte, pas un brouillard.
    // 13.10 train 8 : l'échelle éteint debut-de-titre, titre-ambigu et
    // onglet-sous-un-autre-profil ; restent 190 inconnus de l'app et 7 sections.
    expect([...warum.keys()].sort()).toEqual(["inconnu de l'app", "section-du-menu"]);
    expect(warum.get("inconnu de l'app")).toBeGreaterThan(warum.get("section-du-menu"));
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
    expect(r.tage).toHaveLength(testTage().length);   // les 21 jours ET les sept d'hiver (28 au train 24)
    const nomme = /SECTION du menu|DÉBUT du titre|titre de \d+ vues|onglet du Mitarbeiter, et le lecteur|ni un id de vue, ni un titre de vue|n'est pas un id de vue de l'app \(l'inventaire|qui n'est ni une vue ni un onglet/;
    const vague = /écran illisible|écran non nommé|onglet du Mitarbeiter sans adresse/;
    let gezaehlt = 0;
    for (const t of r.tage) for (const e of t.fehler) for (const m of e.fehler) {
      if (vague.test(m)) throw new Error(`faute d'écran sans raison nommée, ${e.id} : ${m}`);
      if (nomme.test(m)) gezaehlt++;
    }
    // CE QUI EST GARDÉ N'EST PAS LE NOMBRE, C'EST LE ZÉRO : la boucle ci-dessus
    // JETTE à la première faute d'écran sans raison nommée. Le compte des
    // causes nommées ne peut que baisser à mesure que les lots corrigent, donc
    // un plafond, jamais une égalité. 4 334 avant l'échelle, 715 le 12.10 au
    // soir, 3 aux trains 8 à 24.
    expect(gezaehlt).toBeLessThan(50);
    // et les comptes de gestes n'ont pas bougé d'un pouce : l'échelle enrichit
    // le diagnostic, elle n'a jamais empêché le joueur d'arriver quelque part.
    // 13.10 · K16 (renfort conversion) : +60. Les soixante lecteurs d'écran P5 des
    // 30.11, 01.12 et 02.12 étaient écartés au motif « P5-A-OUVRIR.json : ouverture
    // null pour les 42 écrans » ; ce motif est PÉRIMÉ (p5.mjs ouvre par la table de
    // l'app, src/diagnose/schirme-nach-abbildung.json, et les 60 y ont une porte).
    // Rouverts, ils sont jouables, et le compte monte d'exactement soixante.
    // LE THERMOMÈTRE EN PLANCHER, jamais en égalité. `spielbar` doit monter, et
    // c'est tout ce qu'un banc a à surveiller ; `nurTrocken` doit BAISSER quand
    // les recettes arrivent, donc ni plancher ni plafond ne le décrit. Ce qui
    // ne peut pas reculer est leur SOMME : ce que le joueur sait traverser,
    // pour de bon ou à blanc. Attention au cadrage : `pruefeFenster()` est
    // appelé ici SANS catalogue de gabarits, donc plus bas que le thermomètre
    // de la coordination. Train 24 sans catalogue : 3 183 + 288 = 3 471.
    expect(r.spielbar).toBeGreaterThan(3000);
    expect(r.spielbar + r.nurTrocken).toBeGreaterThan(3400);
    expect(r.spielbar + r.nurTrocken).toBeLessThanOrEqual(r.anzahl);
  });
});
