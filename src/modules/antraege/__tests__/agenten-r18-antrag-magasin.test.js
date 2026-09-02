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
//  `it.fails` PASSE aujourd'hui parce que son assertion échoue ; il
//  rougira le jour où la règle sera tenue, et ce jour-là il se retourne
//  en `it(...)`.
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
//  `antragFehler` ne compare jamais `mitarbeiterId` et `zielMitarbeiterId`
//  (logic.js l.179-188), et `antragStellen` ne les compare pas davantage
//  (repository.js l.63-...). La demande naît donc « kollege » — l'état qui
//  attend la Zusage d'un collègue — et le collègue attendu EST le
//  demandeur : il se répond à lui-même, puis l'Einsatzleitung inscrit dans
//  le plan un échange où le nom ne change pas de main.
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
});

// ------------------------------------------------------------
//  A6 — « LA DOUBLE SOUMISSION (UNE DEMANDE) ».
//
//  repository.js l.~66 : `id: a.id || uid()`, puis
//  `antraege: [...S.antraege, neu]`. Rien ne regarde si cet id est DÉJÀ
//  dans la liste. Un rejeu (double clic, retry réseau, file d'attente
//  hors-ligne qui repart) porte le même id : deux lignes le partagent.
//  Ensuite `find((x) => x.id === id)` n'en voit qu'une et
//  `map((x) => x.id === id ? neu : x)` les écrase TOUTES LES DEUX — deux
//  Anträge, une seule décision, et deux cloches chez le décideur.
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
//  timeline.js l.72 : `if (von === nach) return null;` — cette ligne rend
//  le pas « permis » AVANT d'atteindre le contrôle de droit de la l.75
//  (`(nach === "genehmigt" || nach === "abgelehnt") && !darfEntscheiden`).
//  Conséquence exacte : sur un Antrag DÉJÀ genehmigt, un appelant qui se
//  déclare sans droit (`darfEntscheiden: false`) traverse la garde, et
//  `antragBearbeiten` réécrit `bearbeitetVon`, `bearbeitungNotiz`, la
//  trace du Verlauf et renvoie une seconde notification au demandeur.
//  La seconde décision ne « reçoit pas son motif » : elle EFFACE la
//  première.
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

  // A11 — L'ARGENT. Le même trou touche l'euro : `antragBearbeiten` pose
  // `neu.abzugFaellig = abzugFaelligkeit(jetztIso)` (repository.js l.~199)
  // à CHAQUE passage « genehmigt », sans regarder si une échéance existait.
  // Un Vorschuss accordé le 10 janvier (échéance 15.01), re-« genehmigt »
  // aujourd'hui, voit sa dette repartir à l'échéance du jour : l'interdit
  // ③ du §7 (« jamais la mauvaise période ») est contourné par un second
  // clic, et le Mitarbeiter est coupé un mois plus tôt ou plus tard que ce
  // qui lui a été dit.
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
//  logic.js l.182-185 : `const b = +x.betrag; if (!x.betrag ||
//  Number.isNaN(b) || b <= 0) return "Betrag angeben";`
//  Trois portes, et aucune ne demande si le nombre est FINI. `+"1e999"`
//  vaut `Infinity` : truthy, non-NaN, strictement positif. La demande
//  entre, `betrag: Infinity` est écrit au magasin, et toute la chaîne de
//  l'argent le reprend : `R2(Infinity)` = Infinity, `vorschussRest` rend
//  `rest: Infinity`, `abzugKappung` compare `platz >= soll` avec un
//  infini, et `euro(Infinity)` s'affiche au Lohn.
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
//  Le n°69 a renversé la définition dans CE fichier : `antragOffen`
//  (logic.js l.67) dit qu'est ouvert tout ce qui n'est pas `abgelehnt`,
//  `abgezogen`, `umgesetzt`. Quinze lignes après le commentaire qui
//  raconte la réparation, `offeneAnzahl` (l.199) filtre encore
//  `a.status === "beantragt"`. Le panneau a été réparé ; le COMPTEUR qui
//  s'affiche à côté est resté sur l'ancienne liste, en dur, réduite à un
//  seul état. Un Vorschuss genehmigt qui attend sa coupe, un Tausch qui
//  attend son collègue, un Antrag en Prüfung : le badge dit « 0 » — et le
//  n°69 avait mesuré exactement ce que coûte ce zéro-là.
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
//  `abzugFaelligkeit` (logic.js l.71-78) tranche sur les dix premiers
//  caractères de la chaîne qu'on lui donne. Ce qu'on lui donne, c'est
//  `jetzt()` — `new Date().toISOString()`, donc de l'UTC (repository.js
//  l.~197 : `neu.abzugFaellig = abzugFaelligkeit(jetztIso)`).
//  L'entreprise décide à Berlin. Entre minuit et 02h00 en été (CEST =
//  UTC+2), la date de Berlin a déjà changé et pas celle d'UTC : un accord
//  donné le 16 août à 00h30 à Berlin s'écrit « 2026-08-15T22:30:00Z », le
//  jour lu est 15, et la règle « accordé jusqu'au 15 inclus → le 15 de CE
//  mois » l'envoie au 15 août — une échéance déjà passée. La coupe devient
//  aussitôt `ueberfaellig` (`abzugStand`) et le Lohn d'août peut prendre
//  l'argent, un mois avant la date annoncée au Mitarbeiter.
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
