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
    // 36 au moment de Q1 ; 40 depuis la re-visée Lohn du même jour (chapitre ⑤).
    // Q1 n'y est pour rien — elle ne touche que la matrice d'écriture.
    expect(DISPO_ALLOW.teamleiter).toHaveLength(40);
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
//  ⚠ CE CHAPITRE EST L'ÉTAT DU MATIN, ET IL A ÉTÉ RENVERSÉ LE MÊME JOUR.
//  Un second ordre de Wilfrid — « il doit avoir accès à TOUT dans le lohn et
//  ÉCRIRE » — lève le barrage ENTIER, dans les deux sens. Le chapitre ⑤ tient
//  la mesure définitive. Ce qui SURVIT ici, et que ⑤ ne remplace pas : le
//  REGARD du Wortlaut 222 vit toujours par `zeitbefund` et NON par la paie,
//  et c'est ce qui rend la divergence de ④ encore mesurable.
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
  it("LE BARRAGE EST LEVÉ, DES DEUX CÔTÉS — clause re-visée 1:1, mesure au chapitre ⑤", async () => {
    // Elle mesurait, le matin, « aucune ÉCRITURE dans aucun des cinq domaines »
    // et « aucune LECTURE, ni vue ni taux horaire ». Les deux sont périmées par
    // l'ordre du soir. On le dit ICI, là où le barrage était épinglé, pour que
    // personne ne lise ce chapitre comme l'état courant.
    const { darfLohnsaetze } = await import("../lib/lohnsaetze.js");
    for (const b of ["lohn", "lohn_abzuege", "lohn_export", "abschluss", "buero"]) {
      expect(darfSchreiben(b, "teamleiter"), b).toBe(true);
    }
    for (const v of ["lohnauto", "lohnmonat", "lohn", "loehne"]) {
      expect(ansichtenVon("teamleiter"), v).toContain(v);
    }
    expect(darfLohnsaetze("teamleiter")).toBe(true);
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

  it("LA SEULE BORNE QUI RESTE — `abrechnen` ne le nomme pas, et c'est la QUESTION du RENDU", async () => {
    // `abrechnen` (clause 222) et la libération d'une Ist-Zeit (02.10) ne
    // vivent PAS dans `SCHREIB_BEREICHE` : ce sont deux listes à part, et
    // l'ordre du soir parle des domaines de la paie, pas de celles-là. Le
    // Wortlaut 222 fait justement du Teamleiter l'un des TROIS REGARDS sur
    // l'écart du Lohnmanager : l'y ajouter le ferait se regarder lui-même.
    // Rien n'est donc changé ici sans un mot de Wilfrid, et c'est mesuré tel
    // quel, pas supposé.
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
    // (depuis l'ordre du soir il atteint AUSSI `lohn` et `lohnmonat` ; le `ziel`
    // de la règle reste `durchfuehrung`, qui n'a pas besoin d'être re-visé.)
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

  it("LA DIVERGENCE EST BORNÉE À `zeitbefund` — décocher ce domaine-là ne touche rien d'autre", async () => {
    // Clause re-visée 1:1 (deux fois le même jour : elle mesurait d'abord
    // « n'ouvre aucun Lohn », puis « aucune écriture de paie »). Depuis l'ordre
    // du soir le Lohn lui est ouvert en entier ; ce qui reste à mesurer, c'est
    // que la surcharge de ④ ne déborde PAS de son domaine — ni sur la paie,
    // ni sur les autres domaines qu'il garde.
    const { setSchreibRechteAktuell } = await import("../lib/roles.js");
    const { darfLohnsaetze } = await import("../lib/lohnsaetze.js");
    setSchreibRechteAktuell({ zeitbefund: schreibRollen("zeitbefund").filter((r) => r !== "teamleiter") });
    try {
      for (const b of ["lohn", "lohn_abzuege", "lohn_export", "abschluss", "buero"]) {
        expect(darfSchreiben(b, "teamleiter", { zeitbefund: [] }), b).toBe(true);
      }
      expect(darfLohnsaetze("teamleiter"), "les vues ne dépendent pas de la matrice").toBe(true);
      // et ses autres domaines ne bougent pas non plus
      for (const b of ["material", "durchfuehrung", "koordination", "ziele"]) {
        expect(darfSchreiben(b, "teamleiter", { zeitbefund: [] }), b).toBe(true);
      }
    } finally { setSchreibRechteAktuell(null); }
  });
});

// ============================================================
//  ⑤ RE-VISÉE T11 DU 24.10 — « TOUT LE LOHN, ET ÉCRIRE ». L'ÉTAT DÉFINITIF.
//
//  L'ORDRE DE WILFRID, le dernier du jour sur ce profil : « il doit avoir
//  accès à tout dans le lohn et écrire… il doit même pouvoir écrire. Mais il
//  doit seulement lire le Einsatzleitung, les statistiques, le carburant. »
//
//  IL EST ARRIVÉ EN TROIS TEMPS, ET C'EST LE TROISIÈME QUI VAUT :
//   ⒜ le matin, Q3 : « ni écrit ni lu » (barrage complet) ;
//   ⒝ puis : « inclut le Lohn » — lecture seule, taux horaires exclus ;
//   ⒞ puis celui-ci : TOUT le Lohn, lecture ET écriture.
//  Les deux premiers sont périmés. Ce banc ne garde que ⒞, et les clauses des
//  chapitres ③ et ④ disent où elles ont été re-visées.
//
//  L'ÉTENDUE, MESURÉE BORD PAR BORD :
//   · QUATRE VUES — `lohnauto`, `lohnmonat`, `lohn` et `loehne` (roles.js
//     l.269), dans l'ordre du profil `lohn` lui-même (l.354). `loehne` porte
//     les Stundenlöhne ET ouvre le réseau du même mouvement : `darfLohnsaetze`
//     est DÉRIVÉE de cette vue (lib/lohnsaetze.js l.153), donc une seule
//     autorité répond à l'écran et à la porte.
//   · CINQ DOMAINES D'ÉCRITURE — `lohn`, `lohn_abzuege`, `lohn_export`,
//     `abschluss`, `buero` : son nom y est ajouté.
//   · LE RESTE NE BOUGE PAS. L'Einsatzleitung, les statistiques et le
//     carburant restent en LECTURE SEULE — c'était déjà l'état du code après
//     le hotfix du matin, et ce banc l'épingle plutôt que de le supposer.
//
//  LE LOHN EST L'EXCEPTION NOMMÉE. Le Wortlaut du matin la posait déjà
//  (« exception faite pour le lohn ») sans dire dans quel sens elle joue ;
//  l'ordre du soir le dit. C'est donc le SEUL domaine où le Teamleiter écrit
//  ce qui n'est pas son métier, et la règle générale du 24.10 (« il lit
//  uniquement ») tient partout ailleurs.
//
//  LE DROIT EST AU PROFIL, PAS À LA PERSONNE. Le changement de titulaire est
//  le MOTIF de l'ordre, pas sa portée : `ansichtenVon` et `SCHREIB_BEREICHE`
//  ne connaissent que des profils, et ce que ce lot ouvre, il l'ouvre à tout
//  futur Teamleiter.
// ============================================================
describe("⑤ T11 — « tout le Lohn, et écrire » : l'état définitif du 24.10", () => {
  it("LES QUATRE VUES SONT OUVERTES, et dans l'ordre du profil `lohn`", () => {
    for (const v of ["lohnauto", "lohnmonat", "lohn", "loehne"]) {
      expect(ansichtenVon("teamleiter"), v).toContain(v);
    }
    // l'ordre, pas seulement la présence : les quatre sont contiguës, et juste
    // après `durchfuehrung` — l'écran où les trois regards se retrouvent déjà.
    const v = ansichtenVon("teamleiter");
    expect(v.slice(v.indexOf("durchfuehrung"), v.indexOf("durchfuehrung") + 5))
      .toEqual(["durchfuehrung", "lohnauto", "lohnmonat", "lohn", "loehne"]);
  });

  it("LES CINQ DOMAINES D'ÉCRITURE le nomment — « il doit même pouvoir écrire »", () => {
    for (const b of ["lohn", "lohn_abzuege", "lohn_export", "abschluss", "buero"]) {
      expect(darfSchreiben(b, "teamleiter"), b).toBe(true);
      expect(SCHREIB_BEREICHE[b].standard, b).toContain("teamleiter");
    }
  });

  it("LES TAUX HORAIRES : l'écran ET le réseau s'ouvrent du MÊME mouvement", async () => {
    const { darfLohnsaetze } = await import("../lib/lohnsaetze.js");
    expect(ansichtenVon("teamleiter")).toContain("loehne");
    // `darfLohnsaetze` lit `ansichtenVon(drole).includes("loehne")` : aucune
    // seconde liste à tenir à jour, et donc aucune divergence possible entre
    // ce que l'écran montre et ce que la porte accepte.
    expect(darfLohnsaetze("teamleiter")).toBe(true);
    const { readFileSync } = await import("node:fs");
    const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).toContain('{ansichtenVon(drole).includes("loehne")');
  });

  it("36 + 4 = 40 : AUCUNE vue ne sort, et aucun autre profil ne bouge", () => {
    expect(DISPO_ALLOW.teamleiter).toHaveLength(40);
    for (const v of ["unterkunft", "fahrgemeinschaft", "koord", "todosall", "ziele",
      "ueberwachung", "cockpit", "lage", "plan", "quartal", "bilanz", "monat",
      "postfach", "datencenter", "dokumentation", "abweichungen", "assistent",
      "finanzen", "fuel", "material", "matverfolgung", "ln", "wa", "unbest",
      "durchfuehrung", "msgs", "antr", "abwesenheiten", "notation", "verlauf",
      "projekte", "stamm", "rentab", "todos", "konto", "showroom"]) {
      expect(DISPO_ALLOW.teamleiter, v).toContain(v);
    }
    expect(DISPO_ALLOW.lohn).toHaveLength(23);
    expect(DISPO_ALLOW.einsatzleiter).toHaveLength(36);
    // et la Lohnbuchhaltung ne perd pas un nom dans SES cinq domaines
    for (const b of ["lohn", "lohn_abzuege", "lohn_export", "abschluss", "buero"]) {
      expect(SCHREIB_BEREICHE[b].standard, b).toContain("lohn");
      expect(SCHREIB_BEREICHE[b].standard, b).toContain("master");
    }
  });

  it("L'EINSATZLEITUNG, LES STATISTIQUES, LE CARBURANT : lecture SEULE, comme l'ordre le dit", () => {
    // « il doit seulement lire le Einsatzleitung, les statistiques, le
    // carburant » — mesuré domaine par domaine, et c'est DÉJÀ l'état du code
    // depuis le hotfix du matin : ce banc l'épingle pour qu'il le reste.
    const LESEN_NUR = {
      plan: "plan", bestaetigung: "plan", einsatz_freigabe: "plan",
      kosten: "rentab", kraftstoff: "fuel", tankbeleg_zuordnung: "fuel",
      fuhrpark: "fuel", fahrgemeinschaft: "fahrgemeinschaft",
    };
    for (const [b, vue] of Object.entries(LESEN_NUR)) {
      expect(darfSchreiben(b, "teamleiter"), `écrit ${b}`).toBe(false);
      expect(ansichtenVon("teamleiter"), `voit ${vue}`).toContain(vue);
    }
    // ...et les écrans de chiffres que la décision du 17.09 lui donne restent là
    for (const v of ["bilanz", "monat", "quartal", "finanzen", "rentab", "cockpit"]) {
      expect(ansichtenVon("teamleiter"), v).toContain(v);
    }
  });

  it("LE DROIT EST AU PROFIL — ni `ansichtenVon` ni la matrice ne connaissent les personnes", () => {
    // Le changement de titulaire est le MOTIF de l'ordre, pas sa portée : les
    // deux autorités ne prennent qu'un code de profil. C'est le fait qui borne
    // ce lot, et il est mesuré.
    expect(ansichtenVon("teamleiter")).toEqual(DISPO_ALLOW.teamleiter);
    expect(schreibRollen("lohn")).toEqual(SCHREIB_BEREICHE.lohn.standard);
    // et le regard du Wortlaut 222 vit toujours par `zeitbefund`, pas par la paie
    expect(darfSchreiben("zeitbefund", "teamleiter")).toBe(true);
  });

  // L'ordre nominatif dit « il doit avoir TOUT les acces pour l lohn ». Le
  // mesurer contre une liste ecrite a la main serait se mesurer a soi-meme :
  // on le mesure donc contre le PROFIL `lohn`, qui est la paie de la maison.
  it("« TOUT les acces pour le Lohn » — mesuré contre le PROFIL `lohn` lui-même", () => {
    const ecrit = (r) => Object.keys(SCHREIB_BEREICHE)
      .filter((b) => (SCHREIB_BEREICHE[b].standard || []).includes(r));

    // ① AUCUNE vue du profil `lohn` ne lui manque — la lecture est entiere.
    const vuesManquantes = DISPO_ALLOW.lohn.filter((v) => !ansichtenVon("teamleiter").includes(v));
    expect(vuesManquantes, "une vue de la paie qui lui manquerait").toEqual([]);

    // ② Et du cote de l'ECRITURE, un seul domaine du profil `lohn` lui reste
    //    ferme : `abwesenheit`. Ce n'est PAS la paie — c'est le metier de la
    //    verwaltung, de l'unterkunft et du lohn, et le hotfix du matin l'a
    //    retire parce qu'il n'est pas de son sort. La regle generale « voir
    //    sans ecrire » y tient donc, et c'est VOULU : l'ordre ne fait sortir
    //    que le Lohn. Si un jour ce tableau en nomme un deuxieme, ce point
    //    rougit et la question se repose a Wilfrid — c'est tout son office.
    const fermesDuLohn = ecrit("lohn").filter((b) => !ecrit("teamleiter").includes(b));
    expect(fermesDuLohn, "seul `abwesenheit` reste fermé, et il n'est pas la paie")
      .toEqual(["abwesenheit"]);
    expect(ansichtenVon("teamleiter"), "il la VOIT, il ne l'écrit pas").toContain("abwesenheiten");
  });
});

// ============================================================
//  ⑥ T11 — « IL NE PERD AUCUNE VUE, MAIS IL LIT SANS POUVOIR ÉCRIRE ·
//     IL DOIT POUVOIR VOIR POUR COORDONNER »
//
//  LA QUATRIÈME PHRASE DE L'ORDRE DU 24.10, et Wilfrid l'a tranchée lui-même
//  quand la mesure le lui a posée. Le RENDU demandait quelles vues fermer ;
//  la réponse est AUCUNE :
//
//      « il ne perd aucune vue mais il lit sans pouvoir ecrire..
//        il doit pouvoir voir pour coordonné »
//
//  Ce n'est donc PAS un retrait de lecture — c'est la doctrine de la maison
//  redite une troisième fois dans la même journée, et elle est la même que
//  celle du matin (« par exemple le Einsatztabelle il peut voir sans
//  ecrire ») : UNE LECTURE NE SE REFUSE PAS, parce que coordonner, c'est
//  justement voir ce que les autres font.
//
//  CE CHAPITRE N'OUVRE NI NE FERME RIEN. Il MESURE ce que l'ordre affirme,
//  pour qu'un lot suivant ne puisse plus le défaire en silence :
//
//    ① aucune vue ne se ferme — les quarante sont là, nommées une par une ;
//    ② hors de son sort, il LIT et il n'écrit pas — les dix-neuf domaines
//       fermés, chacun avec la vue qui reste ouverte en face ;
//    ③ et l'inverse, qui est la vraie digue : la liste de ce qu'il écrit est
//       EXACTEMENT celle des ordres qui le nomment. Aucun droit d'écriture ne
//       naît plus de « il voit l'écran, donc il écrit » — la règle de
//       construction du 17.09 (roles.js l.1510-1517), que le hotfix du matin
//       a renversée pour six domaines. Un domaine ajouté par analogie de
//       métier fait rougir ce point, et c'est tout ce qu'on lui demande.
//
//  RÈGLE MÉTIER : oui, et elle est de Wilfrid, trois fois énoncée le 24.10.
// ============================================================
describe("⑥ T11 — il ne perd aucune vue, et hors de son sort il ne fait que lire", () => {
  /** Les quarante vues, dans l'ordre de `DISPO_ALLOW.teamleiter`. */
  const VUES = [
    "unterkunft", "fahrgemeinschaft", "koord", "todosall", "ziele", "ueberwachung",
    "cockpit", "lage", "plan", "quartal", "bilanz", "monat", "postfach", "datencenter",
    "dokumentation", "abweichungen", "assistent", "finanzen", "fuel", "material",
    "matverfolgung", "ln", "wa", "unbest", "durchfuehrung",
    "lohnauto", "lohnmonat", "lohn", "loehne",
    "msgs", "antr", "abwesenheiten", "notation", "verlauf", "projekte", "stamm",
    "rentab", "todos", "konto", "showroom",
  ];

  it("① AUCUNE VUE NE SE FERME — les quarante sont là, nommée par nommée", () => {
    expect(ansichtenVon("teamleiter")).toEqual(VUES);
    expect(VUES).toHaveLength(40);
    // les six que la mesure avait proposé de fermer : elles restent TOUTES
    for (const v of ["unterkunft", "fahrgemeinschaft", "notation", "projekte", "wa", "datencenter"]) {
      expect(ansichtenVon("teamleiter"), `« ${v} » reste ouverte`).toContain(v);
    }
    // et les deux que des ordres antérieurs avaient nommées, aussi
    expect(ansichtenVon("teamleiter"), "`stamm`, nommée le 17.09").toContain("stamm");
    expect(ansichtenVon("teamleiter"), "`abwesenheiten`, qui alimente sa paie").toContain("abwesenheiten");
  });

  /** HORS DE SON SORT : il voit, il n'écrit pas. La vue en face est celle qui
   *  reste ouverte « pour coordonner » — c'est le couple que l'ordre décrit. */
  const LIT_SANS_ECRIRE = {
    plan: "plan", bestaetigung: "plan", einsatz_freigabe: "plan",   // l'Einsatzleitung
    nachtrag: "unbest", nachtrag_entscheiden: "unbest",             // les Nachträge
    ln: "ln",                                                        // la couverture
    kosten: "rentab", verwaltung: "stamm",                           // les statistiques, les Stammdaten
    kraftstoff: "fuel", tankbeleg_zuordnung: "fuel", fuhrpark: "fuel", // le carburant
    fahrgemeinschaft: "fahrgemeinschaft", unterkunft: "unterkunft",
    abwesenheit: "abwesenheiten", notation: "notation", projekte: "projekte",
    nachfassen: "postfach", dokument_archivieren: "postfach", audit_mappe: "datencenter",
  };

  it("② hors de son sort : DIX-NEUF domaines fermés, et la vue d'en face OUVERTE", () => {
    expect(Object.keys(LIT_SANS_ECRIRE)).toHaveLength(19);
    for (const [b, vue] of Object.entries(LIT_SANS_ECRIRE)) {
      expect(darfSchreiben(b, "teamleiter"), `écrit « ${b} »`).toBe(false);
      expect(ansichtenVon("teamleiter"), `mais voit « ${vue} » — pour coordonner`).toContain(vue);
    }
  });

  /** CE QU'IL ÉCRIT, et la raison écrite en face. Les vingt-sept premiers
   *  viennent du lot T10 (le hotfix du matin), les cinq derniers de l'ordre
   *  du Lohn ; `material` est la Q1 de ce lot. */
  const ECRIT_PAR_ORDRE_NOMME = [
    // ordre nommé / concept — roles.js le désigne titulaire du geste
    "entscheidung", "entscheidung_vorschlag", "ziele", "erfahrung", "verlauf",
    "sakra", "berichte_lesen", "ln_anforderung", "qm_freigabe",
    "nichtkonformitaet", "nichtkonformitaet_massnahme", "nichtkonformitaet_abschluss",
    "kette", "dateien", "anschlaege",
    // clause 226 (`durchfuehrung`, `zeitbefund`) et décision S30 (`antraege`)
    "durchfuehrung", "zeitbefund", "antraege",
    // Q1 de ce lot : le Wortlaut du 19.07 le NOMME (roles.js l.924-927)
    "material",
    // socle commun des quinze profils
    "nachrichten", "koordination", "akte", "dokument-senden", "meldungen",
    "lesequittung", "nichtkonformitaet_melden", "dokumentation",
    // l'exception du Lohn, ordre du 24.10 (« acces a tout dans le lohn et ecrire »)
    "lohn", "lohn_abzuege", "lohn_export", "abschluss", "buero",
  ];

  it("③ LA DIGUE — ce qu'il écrit est EXACTEMENT ce que des ordres nomment, rien de plus", () => {
    const ecrit = Object.keys(SCHREIB_BEREICHE)
      .filter((b) => (SCHREIB_BEREICHE[b].standard || []).includes("teamleiter")).sort();
    expect(ecrit, "un domaine de plus = un droit né d'une analogie de métier")
      .toEqual([...ECRIT_PAR_ORDRE_NOMME].sort());
    expect(ecrit).toHaveLength(32);
    // et il n'y a pas de troisième catégorie : 51 domaines, 32 écrits,
    // 19 lus-sans-écrire — la table est couverte, sans trou ni doublon.
    const tous = Object.keys(SCHREIB_BEREICHE);
    expect(tous).toHaveLength(51);
    expect(ecrit.length + Object.keys(LIT_SANS_ECRIRE).length).toBe(tous.length);
    expect(new Set([...ecrit, ...Object.keys(LIT_SANS_ECRIRE)]).size).toBe(tous.length);
  });

  it("④ et ce qui s'écrit reste RÉGLABLE — il n'est indécochable nulle part", () => {
    // `SCHREIBRECHT_UNENTZIEHBAR` tient à ["master","chefin"] depuis le hotfix
    // du matin (roles.js l.1766) : les droits neufs de la paie se décochent
    // Bereich par Bereich, comme les autres.
    for (const b of ["lohn", "lohn_abzuege", "lohn_export", "abschluss", "buero", "material"]) {
      expect(unentziehbar(b), `« ${b} » : il n'y est pas indécochable`).not.toContain("teamleiter");
    }
    // et une liste vide reste refusée : « la dernière rôle ne se décoche pas »
    expect(schreibRechteFehler("lohn", [])).toMatch(/Mindestens eine Rolle/);
  });
});
