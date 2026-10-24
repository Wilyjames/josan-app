// ============================================================
//  SIM5 · T11 · 24.10.2026 — LES DÉCISIONS DU TRAIN 11, MESURÉES.
//
//  Ce banc épingle DEUX décisions tranchées par la coordination sous mandat,
//  sur les questions Q1 et Q3 que le lot T10 (« TEAMLEITER : NUR LESEN ») a
//  laissées ouvertes dans son RENDU.md. Il ne rejoue PAS le lot T10 : le banc
//  `sim5-teamleiter-nur-lesen.test.js` tient le tableau complet des 51
//  domaines. Celui-ci tient les DEUX points qui ont bougé, et leurs bords.
//
//  Il ne touche aucune base : aucune écriture, aucun magasin, aucun DOM.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  MATERIAL_SCHREIBT, DISPO_PLAN_SCHREIBT, SCHREIB_BEREICHE, DISPO_ALLOW,
  darfSchreiben, schreibRollen, ansichtenVon, unentziehbar, schreibRechteFehler,
} from "../lib/roles.js";
import { DISPO_CHAT_BEREICHE, darfDispoChatSchreiben } from "../modules/chat/logic.js";

// ============================================================
//  ① Q1 — `material` EST RENDU AU TEAMLEITER : UN ORDRE NOMMÉ BAT LA
//     RÈGLE GÉNÉRALE.
//
//  LE MOTIF, en deux Wortlaute qui se croisent sur deux Bereiche.
//   · 19.07 (roles.js l.924-927) NOMME le Teamleiter titulaire du geste :
//     « seul le Material-Manager, avec l'Einsatzleiter, le Chef et LE
//     TEAMLEITER, peut changer le matériel ; le reste ne fait que lire ».
//   · 24.10 (hotfix) pose une RÈGLE GÉNÉRALE (« tout ce qui n'est pas de son
//     travail il doit lire uniquement ») et NOMME un seul Bereich en propre :
//     « par exemple le Einsatztabelle il peut voir sans écrire ».
//  Donc : `material` revient (ordre nommé contre règle générale — la doctrine
//  déjà appliquée le 24.10 à `durchfuehrung`/`zeitbefund` par la clause 226 et
//  à `antraege` par la décision S30), et `plan` reste retiré (là, l'ordre
//  nommé joue dans l'AUTRE sens).
// ============================================================
describe("① T11/Q1 — le Teamleiter écrit de nouveau au Material, et toujours pas au Plan", () => {
  it("la liste du domaine est EXACTEMENT celle du socle d'avant le hotfix", () => {
    // La restitution est littérale, ordre compris : ce n'est pas une liste
    // neuve, c'est celle que le 19.07 avait écrite.
    expect(MATERIAL_SCHREIBT)
      .toEqual(["master", "chefin", "teamleiter", "einsatzleiter", "material"]);
    expect(SCHREIB_BEREICHE.material.standard).toEqual(MATERIAL_SCHREIBT);
    expect(schreibRollen("material")).toEqual(MATERIAL_SCHREIBT);
  });

  it("les DEUX Bereiche ont désormais DEUX réponses — et c'est le fond de la décision", () => {
    expect(darfSchreiben("material", "teamleiter")).toBe(true);
    expect(darfSchreiben("plan", "teamleiter")).toBe(false);
    // `MATERIAL_SCHREIBT` cesse donc d'être un sur-ensemble de
    // `DISPO_PLAN_SCHREIBT` : deux ordres nommés les tranchent séparément.
    expect(DISPO_PLAN_SCHREIBT).not.toContain("teamleiter");
    expect(DISPO_PLAN_SCHREIBT.every((r) => MATERIAL_SCHREIBT.includes(r))).toBe(true);
    expect(MATERIAL_SCHREIBT.every((r) => DISPO_PLAN_SCHREIBT.includes(r))).toBe(false);
  });

  it("Q1 ne ferme aucune VUE : il voyait les deux écrans, il les voit encore", () => {
    for (const v of ["material", "matverfolgung", "plan"]) {
      expect(ansichtenVon("teamleiter"), v).toContain(v);
    }
    // 36 au moment de Q1 ; 39 depuis la re-visée Lohn du même jour (chapitre ⑤).
    // Q1 n'y est pour rien — elle ne touche que la matrice d'écriture.
    expect(DISPO_ALLOW.teamleiter).toHaveLength(39);
  });

  it("PERSONNE D'AUTRE ne gagne ni ne perd ce droit — les quatorze autres profils, domaine `material`", () => {
    const autres = [...SCHREIB_BEREICHE.material.standard]
      .filter((r) => r !== "teamleiter").sort();
    expect(autres).toEqual(["chefin", "einsatzleiter", "master", "material"]);
    // et le titulaire du métier écrit toujours chez lui
    expect(darfSchreiben("material", "material")).toBe(true);
    for (const fremd of ["lohn", "kraftstoff", "fuhrpark", "verwaltung",
      "statistiker", "lnb", "unterkunft", "projektmanager", "qm",
      "fahrgemeinschaft"]) {
      expect(darfSchreiben("material", fremd), fremd).toBe(false);
    }
  });

  it("la case reste PARAMÉTRABLE — le défaut rendu par Q1 n'est pas un plafond (③ du lot T10)", () => {
    // La décision Q1 rend un DÉFAUT, elle ne re-protège rien : l'Administrator
    // peut toujours décocher le Teamleiter de `material`, et le recocher.
    expect(unentziehbar("material")).not.toContain("teamleiter");
    const sans = schreibRollen("material").filter((r) => r !== "teamleiter");
    expect(schreibRechteFehler("material", sans)).toBeNull();
    expect(darfSchreiben("material", "teamleiter", { material: sans })).toBe(false);
    expect(darfSchreiben("material", "teamleiter", { material: MATERIAL_SCHREIBT })).toBe(true);
  });
});

// ============================================================
//  ② LA CONSÉQUENCE DÉRIVÉE DE Q1 — LE FIL DE CHANTIER SE ROUVRE, ET
//     CE BANC LE MESURE AU LIEU DE LE SUPPOSER.
//
//  LE LOT T10 L'AVAIT RAPPORTÉE DANS L'AUTRE SENS (RENDU.md § « LES
//  CONSÉQUENCES RAPPORTÉES » ①) : le fil de chantier de la Disposition s'était
//  fermé pour le Teamleiter parce que le hotfix lui retirait LES DEUX Bereiche
//  dont ce droit se déduit. Q1 lui rend `material` ; et `darfDispoChatSchreiben`
//  (modules/chat/logic.js l.419-423) est une UNION — `DISPO_CHAT_BEREICHE.some`,
//  l.417 — pas une intersection. UN des deux suffit donc, et le fil SE ROUVRE.
//
//  RIEN N'A ÉTÉ POSÉ POUR LE REFERMER, et le motif est mesuré ici :
//   · passer l'union en intersection retirerait son propre fil au profil
//     `material`, qui n'a PAS `plan` — un profil perdrait un droit ;
//   · nommer le Teamleiter en exception dans ce fichier serait la seconde
//     autorité sur la même question que logic.js l.401-407 s'interdit depuis
//     le n°319, et contre le Wortlaut qui NOMME les trois profils du fil.
// ============================================================
describe("② T11 — le fil de chantier de la Disposition, droit DÉRIVÉ et mesuré", () => {
  it("le droit se déduit de l'UNION des deux Bereiche, et `material` seul suffit", () => {
    expect(DISPO_CHAT_BEREICHE).toEqual(["plan", "material"]);
    expect(darfDispoChatSchreiben("teamleiter")).toBe(true);
    // ...et il n'a QUE `material` : la preuve que c'est bien une union
    expect(darfSchreiben("material", "teamleiter")).toBe(true);
    expect(darfSchreiben("plan", "teamleiter")).toBe(false);
  });

  it("les trois profils que le Wortlaut nomme au fil y sont, tous les trois", () => {
    for (const r of ["einsatzleiter", "material", "teamleiter"]) {
      expect(darfDispoChatSchreiben(r), r).toBe(true);
    }
    // et la Geschäftsführung, qui porte les deux Bereiche
    expect(darfDispoChatSchreiben("chefin")).toBe(true);
    expect(darfDispoChatSchreiben("master")).toBe(true);
  });

  it("l'intersection coûterait un droit au profil `material` — la mesure qui ferme la porte à ce choix", () => {
    const intersection = (drole) =>
      DISPO_CHAT_BEREICHE.every((b) => darfSchreiben(b, drole));
    expect(intersection("material")).toBe(false);   // il perdrait SON fil
    expect(intersection("teamleiter")).toBe(false); // (et le Teamleiter avec)
    expect(darfDispoChatSchreiben("material")).toBe(true);
  });

  it("le fil n'est PAS une place publique : les autres profils restent dehors", () => {
    for (const r of ["lohn", "verwaltung", "statistiker", "qm", "lnb",
      "fuhrpark", "kraftstoff", "unterkunft", "projektmanager",
      "fahrgemeinschaft", "mitarbeiter"]) {
      expect(darfDispoChatSchreiben(r), r).toBe(false);
    }
    expect(darfDispoChatSchreiben(null)).toBe(false);
  });

  it("et il se REFERME par la matrice, pas par une exception : décocher les DEUX suffit", () => {
    expect(darfDispoChatSchreiben("teamleiter",
      { plan: ["master"], material: ["master"] })).toBe(false);
    // un seul des deux recoché le rend
    expect(darfDispoChatSchreiben("teamleiter",
      { plan: ["master"], material: ["master", "teamleiter"] })).toBe(true);
  });
});

// ============================================================
//  ③ Q3 — L'EXCEPTION « ÉCART DE PAIE » : LECTURE SEULE, ET RIEN DE PLUS.
//
//  LA DÉCISION (coordination sous mandat, Q3 du RENDU du lot T10) : le
//  barrage Lohn GÉNÉRALISTE du Teamleiter TIENT — ni écrit ni lu. L'exception
//  est ÉTROITE et fondée sur le Wortlaut 222 de Wilfrid :
//
//    « quand il s'eloigne de ce que le systeme propose.. il doit pouvoir
//      s'expliquer sous l'oeil attentif du geschaftfuhrer , TEAMLEITER et
//      l'admin »
//
//  Le Teamleiter est l'un des TROIS REGARDS sur un écart de paie : il le
//  VOIT, il marque son `gesehenVon`, et la clôture liste ce que les trois
//  n'ont pas vu. RIEN D'AUTRE.
//
//  ⚠ LE BORD « LECTURE » A ÉTÉ RE-VISÉ LE MÊME JOUR, par un SECOND ordre de
//  Wilfrid (« on a changé de team leader... donc maintenant, inclut le Lohn ») :
//  le Teamleiter LIT désormais la paie. Le chapitre ⑤ tient cette mesure, et le
//  barrage d'ÉCRITURE de ce chapitre-ci, lui, n'a pas bougé d'un nom.
//
//  CE QUE CE BANC IMPLÉMENTE : rien de neuf, et c'est la mesure du lot T10
//  (§ ②) suivie à la lettre. L'exception vit DÉJÀ, par un ordre nommé, dans
//  UNE seule liste — `GESEHEN_ROLLEN` (clause 226, zeitbefund/logic.js
//  l.233), dont `BLICK_ROLLEN` est dérivée (abrechnung.js l.95). Lui écrire
//  une seconde liste « Lohn-Ausnahme » serait la faute que roles.js nomme
//  au § 14.2 — « deux listes de droits finissent toujours par diverger ».
//  Ce banc pose donc les DEUX BORDS de l'exception, pour qu'elle ne
//  s'élargisse ni ne se referme sans qu'on le voie.
// ============================================================
describe("③ T11/Q3 — l'écart de paie : le barrage généraliste tient, l'exception est étroite", () => {
  it("BORD FERMÉ — le Lohn généraliste : aucune ÉCRITURE, dans aucun des cinq domaines", async () => {
    for (const b of ["lohn", "lohn_abzuege", "lohn_export", "abschluss", "buero"]) {
      expect(darfSchreiben(b, "teamleiter"), b).toBe(false);
      expect(SCHREIB_BEREICHE[b].standard, b).not.toContain("teamleiter");
    }
  });

  it("BORD RE-VISÉ — la LECTURE du Lohn est rendue, les taux horaires non (chapitre ⑤)", async () => {
    // Clause re-visée 1:1 : elle mesurait « aucune LECTURE, ni vue ni taux
    // horaire » jusqu'au SECOND ordre du 24.10 (« inclut le Lohn »). Le barrage
    // de LECTURE tombe, et lui seul — le chapitre ⑤ tient la mesure complète.
    const { darfLohnsaetze } = await import("../lib/lohnsaetze.js");
    for (const v of ["lohnauto", "lohnmonat", "lohn"]) {
      expect(ansichtenVon("teamleiter"), v).toContain(v);
    }
    expect(ansichtenVon("teamleiter")).not.toContain("loehne");
    expect(darfLohnsaetze("teamleiter")).toBe(false);
  });

  it("BORD OUVERT — le REGARD, et il tient dans UNE seule liste nommée par la clause 226", async () => {
    const { GESEHEN_ROLLEN, gesehenFehler } = await import("../modules/zeitbefund/logic.js");
    const { BLICK_ROLLEN, blickRolleFehler } = await import("../modules/zeitbefund/abrechnung.js");
    expect(GESEHEN_ROLLEN).toEqual(["chefin", "teamleiter", "master"]);
    // `BLICK_ROLLEN` est DÉRIVÉE, pas retapée : une seule autorité
    expect(BLICK_ROLLEN).toEqual([...GESEHEN_ROLLEN]);
    expect(gesehenFehler("teamleiter")).toBe("");
    expect(blickRolleFehler("teamleiter")).toBe("");
    // et le regard n'est PAS une place publique : le Lohn-Manager lui-même
    // ne se vise pas tout seul — c'est tout le sens du Wortlaut 222.
    for (const r of ["lohn", "lnb", "einsatzleiter", "verwaltung", "qm"]) {
      expect(gesehenFehler(r), r).not.toBe("");
    }
  });

  it("BORD OUVERT — la clôture compte les TROIS, et nomme celui qui manque", async () => {
    const { blickStand } = await import("../modules/zeitbefund/abrechnung.js");
    const marke = { von: "Tobias Keller", ts: "2026-10-24T08:00:00.000Z" };
    const deuxSurTrois = blickStand({ gesehenVon: { chefin: marke, master: marke } });
    expect(deuxSurTrois.vollstaendig).toBe(false);
    expect(deuxSurTrois.offen).toEqual(["teamleiter"]);
    const troisSurTrois = blickStand({
      gesehenVon: { chefin: marke, teamleiter: marke, master: marke } });
    expect(troisSurTrois.vollstaendig).toBe(true);
    expect(troisSurTrois.offen).toEqual([]);
  });

  it("LA BORNE — regarder n'est pas abrechnen : décompter reste hors de sa main", async () => {
    const { ABRECHNUNG_ROLLEN, abrechnungRolleFehler, IST_FREIGABE_ROLLEN,
      istFreigabeRolleFehler } = await import("../modules/zeitbefund/abrechnung.js");
    expect(ABRECHNUNG_ROLLEN).toEqual(["lohn", "chefin", "master"]);
    expect(ABRECHNUNG_ROLLEN).not.toContain("teamleiter");
    expect(abrechnungRolleFehler("teamleiter")).not.toBe("");
    // ...ni libérer une Ist-Zeit (acte du Nachweis, décision du 02.10)
    expect(IST_FREIGABE_ROLLEN).not.toContain("teamleiter");
    expect(istFreigabeRolleFehler("teamleiter")).not.toBe("");
  });

  it("L'ÉCRAN DE L'EXCEPTION est une vue qu'il a, et PAS une vue de la paie", async () => {
    const { ENTSCHEIDUNG_REGELN } = await import("../lib/entscheidungen.js");
    const regel = ENTSCHEIDUNG_REGELN.find((r) => r.regel === "lohn_abrechnung_ungesehen");
    expect(regel, "la règle de la file unique existe").toBeTruthy();
    // Le `ziel` est `durchfuehrung` — la SEULE des vues où les trois regards
    // se retrouvent. Posée sur `lohn`, l'entrée aurait disparu de la file du
    // Teamleiter sans un mot (entscheidungen.js l.488-493).
    expect(regel.ziel).toBe("durchfuehrung");
    expect(ansichtenVon("teamleiter")).toContain("durchfuehrung");
    expect(ansichtenVon("teamleiter")).toContain("abweichungen");
    // ...et ce regard ne bloque pas la paie, il la rend visible : `orange`.
    expect(regel.schwere).toBe("orange");
  });
});

// ============================================================
//  ④ LA DIVERGENCE MESURÉE SUR L'EXCEPTION — DEUX LISTES RÉPONDENT À LA
//     MÊME QUESTION, ET ELLES PEUVENT SE CONTREDIRE. QUESTION OUVERTE.
//
//  CE QUE LA MESURE TROUVE, et que ce banc épingle pour qu'on ne le découvre
//  pas un vendredi soir. Le regard du Wortlaut 222 a DEUX gardes :
//   · QUI PEUT VISER : `GESEHEN_ROLLEN` (clause 226) — les trois regards,
//     en dur, et `BLICK_ROLLEN`/`blickStand` comptent la clôture dessus ;
//   · QUI PEUT POUSSER LA PORTE : `torWache("zeitbefund")`
//     (zeitbefund/repository.js l.1341), donc la MATRICE et sa surcharge.
//  Or le lot T10 (③) a rendu la case du Teamleiter DÉCOCHABLE, par ordre de
//  Wilfrid (« rends ce tableau parametrable pour le teamleiter »). Si
//  l'Administrator décoche `zeitbefund`, la porte refuse son « gesehen »
//  AVEC LE MOTIF GÉNÉRALISTE, tandis que `blickStand` continue d'exiger son
//  regard : l'entrée orange `lohn_abrechnung_ungesehen` ne peut PLUS JAMAIS
//  se fermer. C'est exactement la leçon du § 14.2 de roles.js.
//
//  RIEN N'EST CORRIGÉ ICI, ET C'EST DÉLIBÉRÉ : les deux sorties possibles
//  sont des DÉCISIONS, pas des mesures —
//   ⒜ router cette seule porte vers un domaine de Lesequittung
//      (`torWache("zeitbefund", { je: { korrekturAlsGelesen: "lesequittung" } })`,
//      un mécanisme que le balayage lit déjà), ce qui rend la marque
//      indépendante de la matrice ; ou
//   ⒝ laisser la matrice gagner, et faire que `blickStand` n'exige que les
//      regards qui peuvent encore viser.
//  La question est portée à la coordination dans RENDU.md. LE JOUR OÙ ELLE
//  EST TRANCHÉE, CETTE CLAUSE SE RE-VISE 1:1.
// ============================================================
describe("④ T11/Q3 — la divergence entre les deux gardes du regard, mesurée", () => {
  it("au STANDARD, les deux gardes disent la même chose : le regard passe", async () => {
    const { torWache } = await import("../lib/torwache.js");
    const { setVerlaufAkteur } = await import("../lib/verlauf.js");
    const { gesehenFehler } = await import("../modules/zeitbefund/logic.js");
    setVerlaufAkteur({ name: "Bence Toth", rolle: "Teamleiter", drole: "teamleiter" });
    try {
      expect(gesehenFehler("teamleiter")).toBe("");
      expect(torWache("zeitbefund")("korrekturAlsGelesen")).toBeNull();
      expect(darfSchreiben("zeitbefund", "teamleiter")).toBe(true);
    } finally { setVerlaufAkteur(null); }
  });

  it("DÉCOCHÉ, elles se contredisent — et la clôture des trois regards se bloque", async () => {
    const { torWache } = await import("../lib/torwache.js");
    const { setVerlaufAkteur } = await import("../lib/verlauf.js");
    const { setSchreibRechteAktuell } = await import("../lib/roles.js");
    const { gesehenFehler } = await import("../modules/zeitbefund/logic.js");
    const { blickStand } = await import("../modules/zeitbefund/abrechnung.js");
    const sans = schreibRollen("zeitbefund").filter((r) => r !== "teamleiter");
    // la saisie est RECEVABLE : rien dans le validateur ne la retient
    expect(schreibRechteFehler("zeitbefund", sans)).toBeNull();
    setVerlaufAkteur({ name: "Bence Toth", rolle: "Teamleiter", drole: "teamleiter" });
    setSchreibRechteAktuell({ zeitbefund: sans });
    try {
      // garde ⒜ — la clause 226 le nomme TOUJOURS : elle ne voit pas la matrice
      expect(gesehenFehler("teamleiter")).toBe("");
      // garde ⒝ — la porte, elle, refuse, et avec le motif GÉNÉRALISTE
      expect(torWache("zeitbefund")("korrekturAlsGelesen")).toBe(
        "Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich „Zeiterfassung“ nicht schreiben");
      // CONSÉQUENCE : son regard ne peut plus se poser, et la clôture
      // l'attend pour toujours.
      const marke = { von: "Tobias Keller", ts: "2026-10-24T08:00:00.000Z" };
      const stand = blickStand({ gesehenVon: { chefin: marke, master: marke } });
      expect(stand.offen).toEqual(["teamleiter"]);
      expect(stand.vollstaendig).toBe(false);
    } finally {
      setSchreibRechteAktuell(null);
      setVerlaufAkteur(null);
    }
  });

  it("LE BARRAGE D'ÉCRITURE N'EN PROFITE PAS — décocher `zeitbefund` n'ouvre aucune paie", async () => {
    // Clause re-visée 1:1 : la partie « ni aucune vue » est passée au chapitre ⑤
    // depuis le second ordre du 24.10. Ce qui reste mesuré ici, c'est que la
    // divergence de ④ n'offre AUCUNE écriture de paie, et ne touche pas non
    // plus les taux horaires.
    const { setSchreibRechteAktuell } = await import("../lib/roles.js");
    const { darfLohnsaetze } = await import("../lib/lohnsaetze.js");
    setSchreibRechteAktuell({ zeitbefund: schreibRollen("zeitbefund").filter((r) => r !== "teamleiter") });
    try {
      for (const b of ["lohn", "lohn_abzuege", "lohn_export", "abschluss", "buero"]) {
        expect(darfSchreiben(b, "teamleiter"), b).toBe(false);
      }
      expect(ansichtenVon("teamleiter")).not.toContain("loehne");
      expect(darfLohnsaetze("teamleiter")).toBe(false);
    } finally { setSchreibRechteAktuell(null); }
  });
});

// ============================================================
//  ⑤ RE-VISÉE T11 DU 24.10 — « INCLUT LE LOHN », EN LECTURE SEULE.
//
//  L'ORDRE DE WILFRID, le second du jour sur ce profil : « on a changé de team
//  leader... donc maintenant, inclut le Lohn ». Il renverse le bord LECTURE de
//  la décision Q3 du matin (« pour le Teamleiter le Lohn n'est ni écrit ni
//  lu ») — et lui seul.
//
//  L'ÉTENDUE, TRANCHÉE ET MESURÉE ICI, BORD PAR BORD :
//   · TROIS VUES ENTRENT — `lohnauto`, `lohnmonat`, `lohn` (roles.js l.269).
//     L'ordre des trois est celui du profil `lohn` lui-même (l.354) : deux
//     listes ne nomment pas les mêmes écrans dans deux ordres différents.
//   · `loehne` RESTE DEHORS. La table des Stundenlöhne vit dans les Stammdaten
//     qu'il atteint déjà (vue `stamm`, décision du 17.09) ; c'est la vue
//     `loehne` qui la garde, à l'écran ET au réseau (`darfLohnsaetze`). Il lit
//     ce que la paie DIT, pas les taux qui la font.
//   · AUCUNE ÉCRITURE. Les cinq domaines de la paie restent sans lui, et
//     `abrechnen` lui reste refusé : « voir sans écrire », la règle générale
//     du 24.10, vaut ici comme ailleurs.
//
//  LE DROIT EST AU PROFIL, PAS À LA PERSONNE. Le changement de titulaire est le
//  MOTIF de l'ordre, il n'en est pas la portée : l'app n'a aucun droit nominatif
//  à ce niveau, et ce que ce lot ouvre, il l'ouvre à tout futur Teamleiter.
//  Mesuré ci-dessous : la lecture est rendue par `DISPO_ALLOW`, qui ne connaît
//  que des profils.
// ============================================================
describe("⑤ T11 — « inclut le Lohn » : il LIT la paie, il ne l'écrit pas, les taux lui restent fermés", () => {
  it("LES TROIS VUES SONT OUVERTES, et dans l'ordre du profil `lohn`", () => {
    for (const v of ["lohnauto", "lohnmonat", "lohn"]) {
      expect(ansichtenVon("teamleiter"), v).toContain(v);
    }
    // l'ordre, pas seulement la présence : les trois sont contiguës, et juste
    // après `durchfuehrung` — l'écran où les trois regards se retrouvent déjà.
    const v = ansichtenVon("teamleiter");
    expect(v.slice(v.indexOf("durchfuehrung"), v.indexOf("durchfuehrung") + 4))
      .toEqual(["durchfuehrung", "lohnauto", "lohnmonat", "lohn"]);
  });

  it("36 + 3 = 39 : AUCUNE vue ne sort, et aucun autre profil ne bouge", () => {
    expect(DISPO_ALLOW.teamleiter).toHaveLength(39);
    // les 36 d'avant sont TOUTES encore là
    for (const v of ["unterkunft", "fahrgemeinschaft", "koord", "todosall", "ziele",
      "ueberwachung", "cockpit", "lage", "plan", "quartal", "bilanz", "monat",
      "postfach", "datencenter", "dokumentation", "abweichungen", "assistent",
      "finanzen", "fuel", "material", "matverfolgung", "ln", "wa", "unbest",
      "durchfuehrung", "msgs", "antr", "abwesenheiten", "notation", "verlauf",
      "projekte", "stamm", "rentab", "todos", "konto", "showroom"]) {
      expect(DISPO_ALLOW.teamleiter, v).toContain(v);
    }
    // et personne d'autre : le profil `lohn` garde EXACTEMENT ses vues
    expect(DISPO_ALLOW.lohn).toHaveLength(23);
    expect(DISPO_ALLOW.lohn).toContain("loehne");
    expect(DISPO_ALLOW.einsatzleiter).toHaveLength(36);
  });

  it("LES TAUX HORAIRES RESTENT FERMÉS — l'étendue exacte que l'ordre ne franchit pas", async () => {
    const { darfLohnsaetze } = await import("../lib/lohnsaetze.js");
    expect(ansichtenVon("teamleiter")).not.toContain("loehne");
    expect(darfLohnsaetze("teamleiter")).toBe(false);
    // ...et l'écran le dit par son motif, dans les Stammdaten qu'il ATTEINT
    const { readFileSync } = await import("node:fs");
    const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
    expect(ansichtenVon("teamleiter")).toContain("stamm");
    expect(APP).toContain('{ansichtenVon(drole).includes("loehne")');
    expect(APP).toContain("Diese Ansicht ist für dein Profil nicht freigegeben");
  });

  it("AUCUNE ÉCRITURE DE PAIE NE S'OUVRE — « voir sans écrire » tient mot pour mot", async () => {
    const { abrechnungRolleFehler, ABRECHNUNG_ROLLEN, IST_FREIGABE_ROLLEN } =
      await import("../modules/zeitbefund/abrechnung.js");
    for (const b of ["lohn", "lohn_abzuege", "lohn_export", "abschluss", "buero"]) {
      expect(darfSchreiben(b, "teamleiter"), b).toBe(false);
      expect(SCHREIB_BEREICHE[b].standard, b).not.toContain("teamleiter");
    }
    expect(ABRECHNUNG_ROLLEN).not.toContain("teamleiter");
    expect(abrechnungRolleFehler("teamleiter")).not.toBe("");
    expect(IST_FREIGABE_ROLLEN).not.toContain("teamleiter");
  });

  it("LE DROIT EST AU PROFIL — la lecture passe par `DISPO_ALLOW`, qui ne connaît pas les personnes", () => {
    // Deux « Teamleiter » différents reçoivent la MÊME lecture : `ansichtenVon`
    // ne prend qu'un code de profil. C'est le fait qui borne la portée de
    // l'ordre, et il est mesuré, pas supposé.
    expect(ansichtenVon("teamleiter")).toEqual(DISPO_ALLOW.teamleiter);
    expect(ansichtenVon("teamleiter")).toBe(ansichtenVon("teamleiter"));
    // et le regard du Wortlaut 222 n'est pas touché : il lit la paie ET il
    // reste l'un des trois regards sur l'écart (chapitre ③).
    expect(darfSchreiben("zeitbefund", "teamleiter")).toBe(true);
  });
});
