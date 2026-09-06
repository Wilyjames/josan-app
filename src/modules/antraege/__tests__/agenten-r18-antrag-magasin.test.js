// ============================================================
//  R18 · ANTRÄGE ET ÉCHANGES — MESURE DU 02.09.2026.
//
//  CE QUI A FAIT NAÎTRE CES TESTS : le dossier R18 nomme quatre bords que
//  la batterie du module ne joue nulle part —
//    A5  « le Tausch avec soi-même (refusé) », « la demande vide » ;
//    A6  « la double soumission (UNE demande) ; la double décision (la
//         première fait foi) » ;
//    A12 « la demande pour une date passée » et le fuseau de Berlin ;
//    A11 « le Vorschuss naît ici et sa dette vit en R3 ».
//  Les 200 tests déjà en place prouvent le circuit NOMINAL (n°68, n°69,
//  n°71, n°115, n°214, n°220, n°221, n°244). Aucun ne rejoue un geste deux
//  fois, aucun ne nomme deux fois la même personne, aucun ne fait passer
//  minuit à Berlin.
//
//  CE QUI EST MESURÉ ICI : la fonction pure exercée sur son bord, puis le
//  magasin lui-même — jamais l'écran, jamais une supposition. Chaque
//  `it.fails` PASSAIT le 02.09 parce que son assertion échouait ; il devait
//  rougir le jour où la règle serait tenue, et ce jour-là se retourner en
//  `it(...)`.
//
//  03.09.2026 — CE JOUR EST VENU. Les six bords sont tenus dans les
//  sources ; les quinze preuves sont retournées, aucune ne reste
//  `it.fails`. Les en-têtes de section ci-dessous GARDENT le récit de la
//  mesure d'origine — c'est lui qui dit pourquoi la ligne existe — et
//  portent désormais, à la fin, la ligne « TENU DEPUIS » qui nomme où la
//  règle vit. Relu ligne à ligne : les refus viennent bien de la règle
//  nommée (`antragFehler` rend le motif du Tausch avec soi-même, et
//  « Betrag angeben » pour `1e999`) et un Tausch qui nomme un AUTRE
//  collègue passe toujours — la porte s'est fermée sur le bord, pas sur le
//  cas nominal.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { antragFehler, offeneAnzahl, antragOffen, abzugFaelligkeit, abzugStand,
  ANTRAG_STATUS } from "../logic.js";
import { antragUebergangFehler } from "../timeline.js";

// Le magasin émet des cloches « best-effort » (il avale ses erreurs) : on
// observe l'ENVOI, pas le magasin des notifications — même convention que
// schichttausch.test.js, pour ne pas prouver autre chose que l'intention.
const GESENDET = [];
const ZURUECK = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; },
    zurueckziehen: async (id) => { ZURUECK.push(id); } } };
});
const { sonstigeAntraegeRepository: repo, SONSTIGE_KEY } = await import("../repository.js");

beforeEach(() => {
  setDemo(true); GESENDET.length = 0; ZURUECK.length = 0;
  for (const k of Object.keys(MEM)) delete MEM[k];
});

// ------------------------------------------------------------
//  A5 — « LE TAUSCH AVEC SOI-MÊME (REFUSÉ) », dossier R18 mot pour mot.
//
//  CE QUI ÉTAIT MESURÉ LE 02.09 : `antragFehler` ne comparait jamais
//  `mitarbeiterId` et `zielMitarbeiterId` (logic.js l.179-188), et
//  `antragStellen` ne les comparait pas davantage (repository.js l.63-...).
//  La demande naissait donc « kollege » — l'état qui attend la Zusage d'un
//  collègue — et le collègue attendu ÉTAIT le demandeur : il se répondait à
//  lui-même, puis l'Einsatzleitung inscrivait dans le plan un échange où le
//  nom ne change pas de main.
//
//  TENU DEPUIS le 02.09 : logic.js l.233-235 — `antragFehler` rend
//  « Ein Tausch mit sich selbst ist kein Tausch… », et `antragStellen`
//  ouvre sur `antragFehler` (repository.js l.~77), donc le magasin refuse
//  le dépôt sans que l'écran ait à cacher son bouton. Vérifié le 03.09 :
//  le même appel avec `zielMitarbeiterId: "m2"` rend toujours null.
// ------------------------------------------------------------
describe("R18 · A5 — l'échange avec soi-même", () => {
  it("la règle de forme refuse un Tausch dont le collègue est le demandeur", () => {
    expect(antragFehler({ typ: "tausch", grund: "Arzttermin",
      mitarbeiterId: "m1", zielMitarbeiterId: "m1" })).toBeTruthy();
  });

  it("le magasin refuse le dépôt — le bouton peut se cacher, le magasin doit refuser", async () => {
    await expect(repo.antragStellen({ mitarbeiterId: "m1", name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: "m1", grund: "Arzttermin" }))
      .rejects.toThrow();
  });

  // 02.09.2026, réparation — l'assertion suit la règle retenue : le dépôt
  // étant désormais REFUSÉ (test ci-dessus), il ne naît plus rien du tout.
  // Lire `a.status` supposait une demande née ; on mesure donc qu'aucune
  // ligne « kollege » n'entre au magasin.
  it("et il ne naît pas dans l'état qui attend UNE AUTRE personne", async () => {
    const a = await repo.antragStellen({ mitarbeiterId: "m1", name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: "m1", grund: "Arzttermin" }).catch(() => null);
    expect(a).toBe(null);
    const { antraege } = await repo.uebersicht();
    expect(antraege.filter((x) => x.status === "kollege")).toHaveLength(0);
  });

  // 03.09.2026 — LA PORTE S'EST-ELLE FERMÉE SUR LE BORD, OU SUR LE CAS ?
  //
  // Une règle qui refuse est facile à écrire trop large : la même comparaison,
  // posée sans le test d'égalité, refuserait TOUT Tausch qui nomme quelqu'un —
  // c'est-à-dire le geste normal du module, celui qui naît « kollege » et va
  // chercher la Zusage (repository.js l.~110). Rien ne mesurait ce côté-là :
  // `logic.test.js` l.88-90 et n244 n'éprouvent que des Tausch SANS collègue,
  // et une régression aurait donc laissé le banc vert. La contre-épreuve
  // s'écrit ici, à côté du refus qu'elle borne.
  // 06.09.2026 · décision 37 — la contre-épreuve garde son sens et gagne la
  // case visée : depuis « Le dépôt exige Grund ET Schicht », un Tausch complet
  // se dit avec ses trois champs, et c'est LUI qui doit toujours passer.
  const REF_DO = { weekTag: "2026-W37", block: 0, tag: 3 };
  it("un Tausch qui nomme un AUTRE collègue passe toujours, et naît « kollege »", async () => {
    expect(antragFehler({ typ: "tausch", grund: "Arzttermin",
      mitarbeiterId: "m1", zielMitarbeiterId: "m2", schichtRef: { ...REF_DO } })).toBeNull();
    const a = await repo.antragStellen({ mitarbeiterId: "m1", name: "Anna Muster",
      typ: "tausch", zielMitarbeiterId: "m2", grund: "Arzttermin",
      schichtRef: { ...REF_DO } });
    expect(a.status).toBe("kollege");
  });
});

// ------------------------------------------------------------
//  A6 — « LA DOUBLE SOUMISSION (UNE DEMANDE) ».
//
//  CE QUI ÉTAIT MESURÉ LE 02.09 : repository.js l.~66 portait
//  `id: a.id || uid()`, puis `antraege: [...S.antraege, neu]`. Rien ne
//  regardait si cet id était DÉJÀ dans la liste. Un rejeu (double clic,
//  retry réseau, file d'attente hors-ligne qui repart) porte le même id :
//  deux lignes le partageaient. Ensuite `find((x) => x.id === id)` n'en
//  voyait qu'une et `map((x) => x.id === id ? neu : x)` les écrasait TOUTES
//  LES DEUX — deux Anträge, une seule décision, deux cloches chez le
//  décideur.
//
//  TENU DEPUIS le 02.09 : repository.js l.96-99 — quand le dépôt porte un
//  id déjà présent, `antragStellen` REND la demande déjà déposée et sort.
//  Pas de seconde ligne, pas de second `melde` : les deux preuves ci-dessous
//  mesurent l'une le magasin, l'autre la cloche, parce que le silence du
//  décideur se prouve à part.
// ------------------------------------------------------------
describe("R18 · A6 — le rejeu de la même demande", () => {
  const gleich = { id: "sa-rejeu-1", mitarbeiterId: "m1", name: "Anna Muster",
    typ: "vorschuss", betrag: 200, grund: "Vorschuss nächster Lohn" };

  it("deux dépôts du MÊME id ne laissent qu'UNE demande au magasin", async () => {
    await repo.antragStellen({ ...gleich });
    await repo.antragStellen({ ...gleich });
    const { antraege } = await repo.uebersicht();
    expect(antraege.filter((a) => a.id === "sa-rejeu-1")).toHaveLength(1);
  });

  it("…et le décideur n'est pas sonné deux fois pour le même fait", async () => {
    await repo.antragStellen({ ...gleich });
    await repo.antragStellen({ ...gleich });
    expect(GESENDET.filter((n) => n.id === "antrag:sa-rejeu-1")).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  A6 — « LA DOUBLE DÉCISION : LA PREMIÈRE FAIT FOI ».
//
//  CE QUI ÉTAIT MESURÉ LE 02.09 : timeline.js l.72 portait
//  `if (von === nach) return null;` — cette ligne rendait le pas « permis »
//  AVANT d'atteindre le contrôle de droit de la l.75
//  (`(nach === "genehmigt" || nach === "abgelehnt") && !darfEntscheiden`).
//  Conséquence exacte : sur un Antrag DÉJÀ genehmigt, un appelant qui se
//  déclarait sans droit (`darfEntscheiden: false`) traversait la garde, et
//  `antragBearbeiten` réécrivait `bearbeitetVon`, `bearbeitungNotiz`, la
//  trace du Verlauf et renvoyait une seconde notification au demandeur.
//  La seconde décision ne « recevait pas son motif » : elle EFFAÇAIT la
//  première.
//
//  TENU DEPUIS le 02.09, à DEUX hauteurs, et les deux comptent :
//   · timeline.js l.80-82 — le droit d'accorder ou de refuser se demande
//     EN PREMIER ; `von === nach` ne dispense plus de l'avoir.
//   · repository.js l.212-213 — une décision déjà prise ne se reprend pas :
//     `antragBearbeiten` rend la décision qui fait foi et sort, donc ni
//     nom, ni notiz, ni échéance, ni Verlauf, ni cloche en double. Rouvrir
//     reste possible, mais par le chemin nommé (`abgelehnt → pruefung`).
// ------------------------------------------------------------
describe("R18 · A6 — la seconde décision", () => {
  it("re-signer un accord déjà pris exige toujours le droit de décider", () => {
    expect(antragUebergangFehler("genehmigt", "genehmigt", { darfEntscheiden: false }))
      .toBeTruthy();
  });

  it("la première décision fait foi : le second nom ne remplace pas le premier", async () => {
    const a = await repo.antragStellen({ mitarbeiterId: "m1", name: "Anna Muster",
      typ: "vorschuss", betrag: 200 });
    await repo.antragBearbeiten({ id: a.id, status: "genehmigt", notiz: "OK",
      bearbeitetVon: "Chefin Kara", darfEntscheiden: true });
    const zweit = await repo.antragBearbeiten({ id: a.id, status: "genehmigt",
      notiz: "auch OK", bearbeitetVon: "Praktikant Ben", darfEntscheiden: false });
    expect(zweit.bearbeitetVon).toBe("Chefin Kara");
  });

  // A11 — L'ARGENT. Le même trou touchait l'euro : `antragBearbeiten` posait
  // `neu.abzugFaellig = abzugFaelligkeit(jetztIso)` (repository.js l.~199)
  // à CHAQUE passage « genehmigt », sans regarder si une échéance existait.
  // Un Vorschuss accordé le 10 janvier (échéance 15.01), re-« genehmigt »
  // aujourd'hui, voyait sa dette repartir à l'échéance du jour : l'interdit
  // ③ du §7 (« jamais la mauvaise période ») était contourné par un second
  // clic, et le Mitarbeiter coupé un mois plus tôt ou plus tard que ce qui
  // lui avait été dit.
  //
  // TENU DEPUIS le 02.09, ceinture et bretelles — le second accord n'atteint
  // même plus la pose (repository.js l.212), et la pose elle-même ne
  // s'exécute plus que sur une échéance ABSENTE (l.245 : `!neu.abzugFaellig`).
  // La ligne écrite ci-dessous est déjà genehmigt AVEC son 15.01 : elle
  // mesure donc les deux serrures d'un coup. Une échéance fixée est un fait,
  // elle ne se rejoue pas.
  it("un second accord ne DÉPLACE pas l'échéance de la coupe déjà fixée", async () => {
    await sSet(SONSTIGE_KEY, { checkins: [], antraege: [{
      id: "sa-faellig-1", mitarbeiterId: "m1", name: "Anna Muster", typ: "vorschuss",
      betrag: 300, status: "genehmigt", bearbeitetVon: "Chefin Kara",
      bearbeitungNotiz: "OK", entschiedenAm: "2026-01-10T09:00:00.000Z",
      abzugFaellig: "2026-01-15", createdAt: "2026-01-09T09:00:00.000Z",
      updatedAt: "2026-01-10T09:00:00.000Z" }] });
    const zweit = await repo.antragBearbeiten({ id: "sa-faellig-1", status: "genehmigt",
      notiz: "nochmal bestätigt", bearbeitetVon: "Chefin Kara" });
    expect(zweit.abzugFaellig).toBe("2026-01-15");
  });
});

// ------------------------------------------------------------
//  A5 — « LA DEMANDE VIDE » ET LE BORD ÉNORME, côté argent.
//
//  CE QUI ÉTAIT MESURÉ LE 02.09 : logic.js l.182-185 portait
//  `const b = +x.betrag; if (!x.betrag || Number.isNaN(b) || b <= 0)
//  return "Betrag angeben";` — trois portes, et aucune ne demandait si le
//  nombre était FINI. `+"1e999"` vaut `Infinity` : truthy, non-NaN,
//  strictement positif. La demande entrait, `betrag: Infinity` était écrit
//  au magasin, et toute la chaîne de l'argent le reprenait :
//  `R2(Infinity)` = Infinity, `vorschussRest` rendait `rest: Infinity`,
//  `abzugKappung` comparait `platz >= soll` avec un infini, et
//  `euro(Infinity)` s'affichait au Lohn.
//
//  TENU DEPUIS le 02.09 : logic.js l.224 — `Number.isFinite(b)` remplace
//  `!Number.isNaN(b)` et couvre NaN ET l'infini d'un seul mot ; le motif
//  rendu reste « Betrag angeben » (vérifié le 03.09 sur `"1e999"`), et 200
//  passe toujours. La porte s'est fermée sur le bord, pas sur le montant
//  ordinaire.
// ------------------------------------------------------------
describe("R18 · A5/A11 — le montant qui n'est pas un nombre fini", () => {
  it("un Betrag infini est refusé par la règle de forme", () => {
    expect(antragFehler({ typ: "vorschuss", betrag: Number.POSITIVE_INFINITY }))
      .toBeTruthy();
  });

  it("« 1e999 » saisi au formulaire n'entre pas au magasin", async () => {
    await expect(repo.antragStellen({ mitarbeiterId: "m1", name: "Anna Muster",
      typ: "vorschuss", betrag: "1e999" })).rejects.toThrow();
  });

  // 02.09.2026, réparation — l'assertion suit la règle retenue : le montant
  // infini est maintenant refusé À LA PORTE, donc il n'y a plus de ligne
  // écrite à relire. Ce qui reste vrai et se mesure : aucun Betrag non fini
  // ne se trouve dans le magasin après la tentative.
  it("et si rien ne le refuse, au moins ce qui est écrit reste un nombre fini", async () => {
    await repo.antragStellen({ mitarbeiterId: "m1", name: "Anna Muster",
      typ: "vorschuss", betrag: "1e999" }).catch(() => null);
    const { antraege } = await repo.uebersicht();
    expect(antraege.every((a) => a.betrag == null || Number.isFinite(a.betrag))).toBe(true);
  });
});

// ------------------------------------------------------------
//  A9/A1 — LE BADGE DU DÉCIDEUR, ET LES DEUX DÉFINITIONS DE « OFFEN ».
//
//  CE QUI ÉTAIT MESURÉ LE 02.09 : le n°69 avait renversé la définition dans
//  CE fichier — `antragOffen` (logic.js l.67) dit qu'est ouvert tout ce qui
//  n'est pas `abgelehnt`, `abgezogen`, `umgesetzt`. Quinze lignes après le
//  commentaire qui raconte cette réparation, `offeneAnzahl` (l.199) filtrait
//  encore `a.status === "beantragt"`. Le panneau avait été réparé ; le
//  COMPTEUR affiché à côté était resté sur l'ancienne liste, en dur, réduite
//  à un seul état. Un Vorschuss genehmigt qui attend sa coupe, un Tausch qui
//  attend son collègue, un Antrag en Prüfung : le badge disait « 0 » — et le
//  n°69 avait mesuré exactement ce que coûte ce zéro-là.
//
//  TENU DEPUIS le 02.09 : logic.js l.257-258 — `offeneAnzahl` délègue à
//  `antragOffen`. Une seule définition, donc plus de rechute possible : la
//  seconde preuve ci-dessous balaie les HUIT états d'`ANTRAG_STATUS` et
//  exige l'accord état par état, ce qui tiendra aussi pour le neuvième.
// ------------------------------------------------------------
describe("R18 · A9 — le compteur du décideur", () => {
  it("le badge compte ce qui attend un geste, pas seulement « beantragt »", () => {
    const A = [
      { id: "a", typ: "tausch", status: "kollege" },
      { id: "b", typ: "vorschuss", status: "genehmigt" },
      { id: "c", typ: "vorschuss", status: "pruefung" },
    ];
    expect(offeneAnzahl(A, "lohn")).toBe(3);
  });

  it("les deux définitions de « ouvert » du module s'accordent, état par état", () => {
    const desaccord = ANTRAG_STATUS.filter((s) =>
      antragOffen(s) !== (offeneAnzahl([{ id: "x", typ: "vorschuss", status: s }], "lohn") === 1));
    expect(desaccord).toEqual([]);
  });
});

// ------------------------------------------------------------
//  A12 — LE TEMPS, ET LE FUSEAU DE BERLIN.
//
//  CE QUI ÉTAIT MESURÉ LE 02.09 : `abzugFaelligkeit` (logic.js l.71-78)
//  tranchait sur les dix premiers caractères de la chaîne qu'on lui donne.
//  Ce qu'on lui donne, c'est `jetzt()` — `new Date().toISOString()`, donc de
//  l'UTC (repository.js l.~197 : `neu.abzugFaellig = abzugFaelligkeit(jetztIso)`).
//  L'entreprise décide à Berlin. Entre minuit et 02h00 en été (CEST =
//  UTC+2), la date de Berlin a déjà changé et pas celle d'UTC : un accord
//  donné le 16 août à 00h30 à Berlin s'écrit « 2026-08-15T22:30:00Z », le
//  jour lu était 15, et la règle « accordé jusqu'au 15 inclus → le 15 de CE
//  mois » l'envoyait au 15 août — une échéance déjà passée. La coupe
//  devenait aussitôt `ueberfaellig` (`abzugStand`) et le Lohn d'août pouvait
//  prendre l'argent, un mois avant la date annoncée au Mitarbeiter.
//
//  TENU DEPUIS le 02.09 : logic.js l.88-103 — `berlinTag` lit le jour par
//  `Intl.DateTimeFormat` sur `BERLIN_TZ` (dates.js), la seule autorité de la
//  maison pour « quelle heure il est chez nous », et `abzugFaelligkeit`
//  (l.105) tranche sur CE jour-là. Vérifié le 03.09 sur les quatre bords :
//  22h30 UTC en été → 15.09 ; 12h00 le 15 → 15.08 (le cas nominal ne bouge
//  pas) ; 23h30 UTC en HIVER (CET = UTC+1) → 15.02 ; la Saint-Sylvestre
//  → 15.01.2027. Et `berlinTag` refuse d'inventer un jour : « 2026-08 » rend
//  null au lieu du 1er du mois (n°170).
// ------------------------------------------------------------
describe("R18 · A12 — minuit à Berlin", () => {
  it("un accord du 16 août 00h30 à Berlin part au 15 du mois SUIVANT", () => {
    expect(abzugFaelligkeit("2026-08-15T22:30:00.000Z")).toBe("2026-09-15");
  });

  // La conséquence, mesurée sur la fonction qui la lit : le lendemain de
  // la décision — le 16 août à Berlin — la dette est déjà « en retard »
  // alors qu'elle vient d'être accordée.
  it("…et la dette accordée cette nuit-là ne naît pas déjà en retard", () => {
    const stand = abzugStand({ typ: "vorschuss", status: "genehmigt", betrag: 300,
      entschiedenAm: "2026-08-15T22:30:00.000Z" }, "2026-08-16");
    expect(stand.stufe).toBe("offen");
  });
});
