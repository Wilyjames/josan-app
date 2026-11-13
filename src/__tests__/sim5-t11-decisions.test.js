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
//  ① Q1 — LE TEAMLEITER N'ÉCRIT NI AU MATERIAL NI AU PLAN : L'ORDRE DU
//     24.10 COUVRE LES DEUX.
//
//  ┌─ RE-VISÉE DU 24.10.2026, APRÈS LE MOT DE PROPRIETAIRE ─────────────────┐
//  │ CE BANC DISAIT L'INVERSE, et c'est la décision de Proprietaire qui l'a  │
//  │ renversé, pas une mesure. La version précédente (commit 12b30f83e) │
//  │ rendait `material` au Teamleiter, au motif que l'ordre du 24.10 ne  │
//  │ nommait QUE l'Einsatztabelle et que le Wortlaut du 19.07 nommait le │
//  │ Teamleiter titulaire du geste matériel — « un ordre nommé bat la    │
//  │ règle générale ».                                                   │
//  │                                                                     │
//  │ CE RAISONNEMENT S'APPUYAIT SUR UNE SEULE DES DEUX PHRASES DU        │
//  │ HOTFIX, ET IL A SUPPRIMÉ L'AUTRE EN PASSANT. roles.js l.922 dit     │
//  │ « L'EINSATZTABELLE EST LE SEUL BEREICH QUE L'ORDRE NOMME EN PROPRE » │
//  │ — c'est la phrase citée. l.930 disait « le Material … c'est le      │
//  │ SECOND EXEMPLE que Proprietaire lit à l'écran, grisé à côté de           │
//  │ l'Einsatztabelle » — c'est la phrase que 12b30f83e a écrasée en     │
//  │ posant la sienne. Deux témoins du même ordre, à huit lignes, qui ne │
//  │ disaient pas la même chose ; et AUCUNE trace écrite de l'ordre du   │
//  │ 24.10 n'existe dans le dépôt (cherché : sa formulation, « lire      │
//  │ uniquement », dans *.md, *.json, *.txt — zéro). Aucune mesure ne    │
//  │ pouvait trancher : la question était factuelle, pas doctrinale.     │
//  │                                                                     │
//  │ PROPRIETAIRE A TRANCHÉ, EN UNE LIGNE : « LE MATERIAL AUSSI : LECTURE     │
//  │ SEULE. » Son ordre du 24.10 couvrait bien les deux Bereiche ; il a  │
//  │ lu le Material grisé à côté de l'Einsatztabelle, comme le disait la │
//  │ ligne 930 du hotfix. Le Wortlaut du 19.07 est donc un ordre         │
//  │ ANTÉRIEUR que celui du 24.10 révise, et non un ordre nommé qui le   │
//  │ contredirait. `12b30f83e` est reversé ; les cinq gardes d'invariant │
//  │ qu'il avait fait rougir (« aucun domaine préexistant n'a bougé d'un │
//  │ profil ») restent vertes sans qu'on y touche.                       │
//  │                                                                     │
//  │ RIEN N'EST RETIRÉ DE CE BANC : les dix clauses de ① et ② sont       │
//  │ toutes conservées, et chacune mesure la même mécanique qu'avant —   │
//  │ seuls les verdicts qui dépendaient de la décision ont basculé. La   │
//  │ mécanique de l'union (②) reste vraie et reste mesurée : c'est elle  │
//  │ qui explique maintenant que le fil se FERME.                        │
//  └─────────────────────────────────────────────────────────────────────┘
//
//  L'ÉTAT POSÉ, en un mot : le Teamleiter VOIT les deux écrans et n'écrit
//  dans aucun des deux. `MATERIAL_SCHREIBT` redevient ce que la ligne 930
//  du hotfix dit qu'elle est — un SUR-ENSEMBLE de `DISPO_PLAN_SCHREIBT`,
//  qui n'ajoute que le titulaire du métier (`material`), pour que le
//  Material-Manager édite SA mosaïque quand le reste du plan lui est en
//  lecture seule. Les deux Bereiche ont la MÊME réponse pour lui, parce
//  qu'un seul ordre les tranche tous les deux.
// ============================================================
describe("① T11/Q1 — le Teamleiter n'écrit ni au Material ni au Plan", () => {
  it("la liste du domaine est celle du hotfix du 24.10, sans le Teamleiter", () => {
    //  RE-VISÉE : exigeait ["master","chefin","teamleiter","einsatzleiter","material"].
    //  La liste du socle d'avant le hotfix n'est PAS restituée : l'ordre du
    //  24.10 révise celui du 19.07 au lieu de céder devant lui.
    expect(MATERIAL_SCHREIBT)
      .toEqual(["master", "chefin", "einsatzleiter", "material"]);
    expect(MATERIAL_SCHREIBT).not.toContain("teamleiter");
    expect(SCHREIB_BEREICHE.material.standard).toEqual(MATERIAL_SCHREIBT);
    expect(schreibRollen("material")).toEqual(MATERIAL_SCHREIBT);
  });

  it("les DEUX Bereiche ont la MÊME réponse — et c'est le fond de la décision", () => {
    //  RE-VISÉE : exigeait darfSchreiben("material","teamleiter") === true, et
    //  que `MATERIAL_SCHREIBT` CESSE d'être un sur-ensemble de la l.922.
    expect(darfSchreiben("material", "teamleiter")).toBe(false);
    expect(darfSchreiben("plan", "teamleiter")).toBe(false);
    //  `MATERIAL_SCHREIBT` RESTE un sur-ensemble de `DISPO_PLAN_SCHREIBT`, et
    //  le seul nom qu'elle ajoute est le titulaire du métier — pas un profil
    //  de plus sur le domaine d'un autre.
    expect(DISPO_PLAN_SCHREIBT).not.toContain("teamleiter");
    expect(DISPO_PLAN_SCHREIBT.every((r) => MATERIAL_SCHREIBT.includes(r))).toBe(true);
    expect(MATERIAL_SCHREIBT.filter((r) => !DISPO_PLAN_SCHREIBT.includes(r)))
      .toEqual(["material"]);
  });

  it("la VUE n'a pas bougé d'un octet : il voyait les deux écrans, il les voit encore", () => {
    //  INCHANGÉE PAR LA RE-VISÉE, et c'est le bord qui compte : l'ordre retire
    //  l'écriture, jamais le regard — « il peut voir sans écrire ».
    for (const v of ["material", "matverfolgung", "plan"]) {
      expect(ansichtenVon("teamleiter"), v).toContain(v);
    }
    expect(DISPO_ALLOW.teamleiter).toHaveLength(37);   // fzteam (12.11.2026, PROPRIÉTAIRE 14:18Z, DECISIONS.md:47) : 36 → 37, « Fahrzeuge meines Teams » en LECTURE, en dernier
  });

  it("PERSONNE D'AUTRE ne gagne ni ne perd ce droit — les quatorze autres profils, domaine `material`", () => {
    //  RE-VISÉE : la liste était filtrée de `teamleiter` pour l'en retirer ;
    //  elle ne le porte plus, donc on le mesure ABSENT au lieu de l'exclure.
    expect([...SCHREIB_BEREICHE.material.standard].sort())
      .toEqual(["chefin", "einsatzleiter", "master", "material"]);
    //  et le titulaire du métier écrit toujours chez lui
    expect(darfSchreiben("material", "material")).toBe(true);
    for (const fremd of ["teamleiter", "lohn", "kraftstoff", "fuhrpark", "verwaltung",
      "statistiker", "lnb", "unterkunft", "projektmanager", "qm",
      "fahrgemeinschaft"]) {
      expect(darfSchreiben("material", fremd), fremd).toBe(false);
    }
  });

  it("la case reste PARAMÉTRABLE — le retrait n'est pas un verrou (③ du lot T10)", () => {
    //  RE-VISÉE DANS L'AUTRE SENS, et la clause y gagne : avant, elle prouvait
    //  qu'un défaut OUVERT pouvait être décoché ; maintenant, qu'un défaut
    //  FERMÉ peut être recoché. L'ordre de Proprietaire pose un défaut, pas un
    //  plafond, et c'est la même mécanique qui le dit.
    expect(unentziehbar("material")).not.toContain("teamleiter");
    const avec = [...schreibRollen("material"), "teamleiter"];
    expect(schreibRechteFehler("material", avec)).toBeNull();
    expect(darfSchreiben("material", "teamleiter", { material: avec })).toBe(true);
    expect(darfSchreiben("material", "teamleiter", { material: MATERIAL_SCHREIBT })).toBe(false);
  });
});

// ============================================================
//  ② LA CONSÉQUENCE DÉRIVÉE — LE FIL DE CHANTIER SE FERME, ET CE BANC LE
//     MESURE AU LIEU DE LE SUPPOSER.
//
//  LE LOT T10 L'AVAIT RAPPORTÉE EXACTEMENT AINSI (RENDU.md § « LES
//  CONSÉQUENCES RAPPORTÉES » ①) : le fil de chantier de la Disposition se
//  ferme pour le Teamleiter parce que le hotfix lui retire LES DEUX Bereiche
//  dont ce droit se déduit. `12b30f83e` avait rouvert le fil en lui rendant
//  `material` ; la décision de Proprietaire le referme, et le rapport du lot T10
//  redevient exact mot pour mot.
//
//  LA MÉCANIQUE N'A PAS CHANGÉ ET RESTE MESURÉE ICI : `darfDispoChatSchreiben`
//  (modules/chat/logic.js l.419-423) est une UNION — `DISPO_CHAT_BEREICHE.some`,
//  l.417 — pas une intersection. C'est parce que c'est une union qu'UN seul
//  des deux suffirait ; et c'est parce qu'il n'en a AUCUN que le fil se ferme.
//
//  ⚠ CONSÉQUENCE PORTÉE À LA COORDINATION, NON TRANCHÉE ICI. Le Wortlaut du
//  fil NOMME trois profils (einsatzleiter, material, teamleiter) ; après la
//  décision du 24.10, le troisième n'y écrit plus. Ce banc le MESURE au lieu
//  de le taire (clause ② ci-dessous), pour que personne ne le découvre à
//  l'écran. Rien n'est posé pour le rouvrir : passer l'union en intersection
//  retirerait son propre fil au profil `material` (qui n'a pas `plan`), et
//  nommer le Teamleiter en exception dans ce fichier serait la seconde
//  autorité que logic.js l.401-407 s'interdit depuis le n°319. Les deux
//  mesures sont ci-dessous ; le choix appartient à Proprietaire.
// ============================================================
describe("② T11 — le fil de chantier de la Disposition, droit DÉRIVÉ et mesuré", () => {
  it("le droit se déduit de l'UNION des deux Bereiche, et le Teamleiter n'en a aucun", () => {
    //  RE-VISÉE : exigeait darfDispoChatSchreiben("teamleiter") === true, au
    //  motif que « `material` seul suffit ». L'union n'a pas changé ; ce qui a
    //  changé, c'est qu'il ne porte plus aucun des deux membres.
    expect(DISPO_CHAT_BEREICHE).toEqual(["plan", "material"]);
    expect(darfSchreiben("material", "teamleiter")).toBe(false);
    expect(darfSchreiben("plan", "teamleiter")).toBe(false);
    expect(darfDispoChatSchreiben("teamleiter")).toBe(false);
  });

  it("des trois profils que le Wortlaut nomme au fil, DEUX y sont — et le banc nomme le troisième", () => {
    //  RE-VISÉE : exigeait les trois. C'est la conséquence dérivée de la
    //  décision du 24.10, mesurée et non tue : le Wortlaut du fil nomme le
    //  Teamleiter, et son droit d'écrire au fil se déduit de deux Bereiche
    //  que l'ordre du 24.10 lui retire tous les deux.
    for (const r of ["einsatzleiter", "material"]) {
      expect(darfDispoChatSchreiben(r), r).toBe(true);
    }
    expect(darfDispoChatSchreiben("teamleiter")).toBe(false);
    //  et la Geschäftsführung, qui porte les deux Bereiche
    expect(darfDispoChatSchreiben("chefin")).toBe(true);
    expect(darfDispoChatSchreiben("master")).toBe(true);
  });

  it("l'intersection coûterait un droit au profil `material` — la mesure qui ferme la porte à ce choix", () => {
    //  INCHANGÉE PAR LA RE-VISÉE : c'est un fait sur la mécanique, pas sur la
    //  décision. Elle garde tout son sens — elle dit pourquoi on ne REFERMERA
    //  pas le fil par l'intersection si on choisit un jour de le rouvrir.
    const intersection = (drole) =>
      DISPO_CHAT_BEREICHE.every((b) => darfSchreiben(b, drole));
    expect(intersection("material")).toBe(false);   // il perdrait SON fil
    expect(intersection("teamleiter")).toBe(false);
    expect(darfDispoChatSchreiben("material")).toBe(true);
  });

  it("le fil n'est PAS une place publique : les autres profils restent dehors", () => {
    //  RE-VISÉE : `teamleiter` rejoint la liste de ceux qui restent dehors.
    for (const r of ["teamleiter", "lohn", "verwaltung", "statistiker", "qm", "lnb",
      "fuhrpark", "kraftstoff", "unterkunft", "projektmanager",
      "fahrgemeinschaft", "mitarbeiter"]) {
      expect(darfDispoChatSchreiben(r), r).toBe(false);
    }
    expect(darfDispoChatSchreiben(null)).toBe(false);
  });

  it("et il se ROUVRE par la matrice, pas par une exception : recocher UN des deux suffit", () => {
    //  RE-VISÉE DANS L'AUTRE SENS : la clause prouvait qu'on referme le fil en
    //  décochant les deux ; elle prouve maintenant qu'on le rouvre en recochant
    //  UN seul — la même propriété de l'union, lue du côté où elle sert.
    //  C'est la réponse ouverte à la conséquence dérivée : si Proprietaire veut le
    //  Teamleiter au fil, l'Administrator le rend par la matrice, SANS seconde
    //  autorité dans chat/logic.js.
    expect(darfDispoChatSchreiben("teamleiter",
      { plan: ["master"], material: ["master"] })).toBe(false);
    expect(darfDispoChatSchreiben("teamleiter",
      { plan: ["master"], material: ["master", "teamleiter"] })).toBe(true);
    expect(darfDispoChatSchreiben("teamleiter",
      { plan: ["master", "teamleiter"], material: ["master"] })).toBe(true);
  });
});

// ============================================================
//  ③ Q3 — L'EXCEPTION « ÉCART DE PAIE » : LECTURE SEULE, ET RIEN DE PLUS.
//
//  LA DÉCISION (coordination sous mandat, Q3 du RENDU du lot T10) : le
//  barrage Lohn GÉNÉRALISTE du Teamleiter TIENT — ni écrit ni lu. L'exception
//  est ÉTROITE et fondée sur le Wortlaut 222 de Proprietaire :
//
//    « quand il s'eloigne de ce que le systeme propose.. il doit pouvoir
//      s'expliquer sous l'oeil attentif du geschaftfuhrer , TEAMLEITER et
//      l'admin »
//
//  Le Teamleiter est l'un des TROIS REGARDS sur un écart de paie : il le
//  VOIT, il marque son `gesehenVon`, et la clôture liste ce que les trois
//  n'ont pas vu. RIEN D'AUTRE.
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

  it("BORD FERMÉ — le Lohn généraliste : aucune LECTURE, ni vue ni taux horaire", async () => {
    const { darfLohnsaetze } = await import("../lib/lohnsaetze.js");
    for (const v of ["lohn", "lohnauto", "lohnmonat", "loehne"]) {
      expect(ansichtenVon("teamleiter"), v).not.toContain(v);
    }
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
//  Proprietaire (« rends ce tableau parametrable pour le teamleiter »). Si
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

  it("LE BARRAGE GÉNÉRALISTE N'EN PROFITE PAS — décocher `zeitbefund` ne lui ouvre aucun Lohn", async () => {
    const { setSchreibRechteAktuell } = await import("../lib/roles.js");
    setSchreibRechteAktuell({ zeitbefund: schreibRollen("zeitbefund").filter((r) => r !== "teamleiter") });
    try {
      for (const b of ["lohn", "lohn_abzuege", "lohn_export", "abschluss", "buero"]) {
        expect(darfSchreiben(b, "teamleiter"), b).toBe(false);
      }
      for (const v of ["lohn", "lohnauto", "lohnmonat", "loehne"]) {
        expect(ansichtenVon("teamleiter"), v).not.toContain(v);
      }
    } finally { setSchreibRechteAktuell(null); }
  });
});
