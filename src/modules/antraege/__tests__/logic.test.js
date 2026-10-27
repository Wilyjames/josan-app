// Tests de la logique pure Antraege (sonstige) : types/statuts, routage
// (Tausch→Einsatzleiter, Vorschuss→Lohn/GF), validation, filtres, et
// check-in → Pünktlichkeit (schichtStartIso, écart, palier).
import { describe, it, expect } from "vitest";
import {
  ANTRAG_TYP, ANTRAG_STATUS, typInfo, statusInfo, abzugFaelligkeit, abzugStand,
  zustaendigFuer, kannBearbeiten, antraegeFuer, antragFehler, antraegeVon, offeneAnzahl,
  schichtStartIso, puenktlichkeit, puenktlichkeitInfo, schonEingecheckt,
} from "../logic.js";

describe("enums & infos", () => {
  it("types & statuts", () => {
    expect(ANTRAG_TYP).toEqual(["tausch", "vorschuss"]);
    // n°115 : le Vorschuss se coupe au salaire du 15 — « abgezogen » clôt le circuit.
    // §7 (08.08.2026) : « In Prüfung » et « Rückfrage » s'insèrent dans le
    // circuit — sans elles, personne ne savait si un Antrag avançait.
    // n°68 : `umgesetzt` rejoint la liste — l'échange inscrit au plan est un
    // état à part entière, pas un `default`.
    // 03.09.2026 : `entfallen` rejoint la liste — la fin que PERSONNE ne
    // decide (Schicht annulee, case deja echangee, Mitarbeiter parti).
    expect(ANTRAG_STATUS).toEqual(["beantragt", "kollege", "pruefung", "rueckfrage",
      "genehmigt", "abgelehnt", "abgezogen", "umgesetzt", "entfallen"]);
    expect(statusInfo("abgezogen").farbe).toBe("blau");
    expect(statusInfo("umgesetzt").farbe).toBe("gruen");
    expect(typInfo("vorschuss").ic).toBe("💶");
    expect(statusInfo("genehmigt").farbe).toBe("gruen");
    expect(statusInfo("x").farbe).toBe("orange");
  });
});

describe("n°115 — le Vorschuss se coupe au salaire du 15", () => {
  it("accordé JUSQU'AU 15 inclus → le 15 de CE mois ; après → le 15 du SUIVANT", () => {
    expect(abzugFaelligkeit("2026-08-03")).toBe("2026-08-15");
    expect(abzugFaelligkeit("2026-08-15")).toBe("2026-08-15");   // le 15 compte encore
    expect(abzugFaelligkeit("2026-08-16")).toBe("2026-09-15");
    expect(abzugFaelligkeit("2026-12-20")).toBe("2027-01-15");   // passage d'année
    expect(abzugFaelligkeit("2026-08-20T22:10:00.000Z")).toBe("2026-09-15");
    expect(abzugFaelligkeit("")).toBe(null);
  });

  it("l'état de la coupe : à couper, EN RETARD, déjà coupé", () => {
    const basis = { typ: "vorschuss", status: "genehmigt", entschiedenAm: "2026-08-03", abzugFaellig: "2026-08-15" };
    expect(abzugStand(basis, new Date("2026-08-10")).stufe).toBe("offen");
    expect(abzugStand(basis, new Date("2026-08-16")).stufe).toBe("ueberfaellig");
    expect(abzugStand({ ...basis, status: "abgezogen", abgezogenAm: "2026-08-15" }).stufe).toBe("abgezogen");
    // un Vorschuss non tranché, ou un autre type, n'a pas d'échéance de coupe
    expect(abzugStand({ ...basis, status: "beantragt" })).toBe(null);
    expect(abzugStand({ typ: "tausch", status: "genehmigt" })).toBe(null);
  });

  it("sans date mémorisée, l'échéance se DÉDUIT de la décision", () => {
    const s = abzugStand({ typ: "vorschuss", status: "genehmigt", updatedAt: "2026-08-20T09:00:00.000Z" },
      new Date("2026-08-25"));
    expect(s.faellig).toBe("2026-09-15");
    expect(s.stufe).toBe("offen");
  });
});

describe("routage & compétence (n°96 : GF/Teamleiter tranchent, les Abteilungen voient)", () => {
  // 27.10.2026 — Inhaber (§6.17 ①) remplace n°96 pour le Vorschuss : GF et Lohn.
  it("Tausch → Einsatzleiter ; Vorschuss → GF/Lohn (Inhaber 27.10)", () => {
    expect(zustaendigFuer("tausch")).toEqual(["einsatzleiter"]);
    expect(zustaendigFuer("vorschuss")).toEqual(["chefin", "lohn"]);
  });
  it("kannBearbeiten : le Teamleiter ne DÉCIDE plus le Vorschuss — GF/Lohn/Master oui", () => {
    expect(kannBearbeiten("einsatzleiter", "tausch")).toBe(true);
    expect(kannBearbeiten("einsatzleiter", "vorschuss")).toBe(false);
    expect(kannBearbeiten("teamleiter", "vorschuss")).toBe(false);
    expect(kannBearbeiten("lohn", "vorschuss")).toBe(true);
    expect(kannBearbeiten("chefin", "vorschuss")).toBe(true);
    expect(kannBearbeiten("teamleiter", "tausch")).toBe(true);
    expect(kannBearbeiten("master", "vorschuss")).toBe(true);
  });
  it("la VISIBILITÉ est plus large que la décision : Verwaltung/EL/Lohn voient TOUT", () => {
    const A = [{ typ: "tausch" }, { typ: "vorschuss" }];
    for (const drole of ["verwaltung", "einsatzleiter", "lohn", "chefin", "teamleiter", "master"])
      expect(antraegeFuer(A, drole), drole).toHaveLength(2);
    expect(antraegeFuer(A, "kraftstoff"), "hors Abteilungen n°96 : rien").toHaveLength(0);
  });
});

describe("validation", () => {
  it("type obligatoire", () => {
    expect(antragFehler({})).toMatch(/Art/);
  });
  it("Vorschuss exige un Betrag > 0", () => {
    expect(antragFehler({ typ: "vorschuss" })).toMatch(/Betrag/);
    expect(antragFehler({ typ: "vorschuss", betrag: 0 })).toMatch(/Betrag/);
    expect(antragFehler({ typ: "vorschuss", betrag: 200 })).toBeNull();
  });
  // 06.09.2026 · DÉCISION 37 — « Le dépôt exige Grund ET Schicht : la porte
  // `antragFehler` s'aligne sur `tauschUmsetzbarFehler` ». Le « ou » de cette
  // ligne laissait naître des demandes que l'accord ne pouvait pas exécuter.
  it("Tausch exige un motif ET une Schicht nommée (décision 37)", () => {
    expect(antragFehler({ typ: "tausch" })).toMatch(/Grund/);
    expect(antragFehler({ typ: "tausch", grund: "Familientermin" }))
      .toBe("Grund und Schicht angeben");
    expect(antragFehler({ typ: "tausch", schichtRef: "z1" }))
      .toBe("Grund und Schicht angeben");
    expect(antragFehler({ typ: "tausch", grund: "Familientermin",
      zielMitarbeiterId: "m2",
      schichtRef: { weekTag: "2026-W37", block: 0, tag: 3 } })).toBeNull();
  });
});

describe("listes & compteurs", () => {
  const A = [
    { id: "a", mitarbeiterId: "m1", typ: "tausch", status: "beantragt", createdAt: "2026-07-10" },
    { id: "b", mitarbeiterId: "m1", typ: "vorschuss", status: "genehmigt", createdAt: "2026-07-12" },
    { id: "c", mitarbeiterId: "m2", typ: "vorschuss", status: "beantragt", createdAt: "2026-07-11" },
  ];
  it("antraegeVon d'un MA, récent d'abord", () => {
    expect(antraegeVon(A, "m1").map((x) => x.id)).toEqual(["b", "a"]);
  });
  // 02.09.2026, agents (R18/A9) — ce test ÉPINGLAIT la rechute du n°69 : il
  // attendait 2 alors que le jeu porte un `genehmigt` (un Vorschuss qui
  // attend sa coupe au 15), donc TROIS demandes attendent un geste. Le
  // compteur suit désormais `antragOffen`, seule définition du module.
  it("offeneAnzahl par profil — n°96 : le badge suit la VISIBILITÉ (tout ouvert se voit)", () => {
    expect(offeneAnzahl(A, "einsatzleiter")).toBe(3); // les deux beantragt + le genehmigt qui attend sa coupe
    expect(offeneAnzahl(A, "lohn")).toBe(3);
    expect(offeneAnzahl(A, "kraftstoff")).toBe(0);    // hors Abteilungen n°96
  });
});

describe("check-in → Pünktlichkeit", () => {
  // ============================================================
  //  16.10.2026 · BUGS-947 / L12 (S091-5) — « HEURE LOCALE » ÉTAIT LA
  //  MAUVAISE QUESTION, ET LA MESURE NE POUVAIT PAS LA VOIR.
  //
  //  Ces deux clauses écrivaient par `schichtStartIso` puis relisaient par
  //  `getHours()`, donc dans LE MÊME fuseau ambiant que l'écriture : elles
  //  étaient vertes sous n'importe quel fuseau, et aveugles à celui-là même
  //  qu'elles prétendaient mesurer. C'est pour cela que le défaut a tenu : le
  //  plan écrit « 07:00-15:00 » comme heure de CHANTIER, l'heure murale
  //  allemande, et `setHours` la posait dans le fuseau de l'appareil. Sur un
  //  téléphone hors d'Allemagne le début planifié partait de une à plusieurs
  //  heures à côté — et `puenktlichkeit`, juste en dessous, en tire les
  //  MINUTES qui descendent dans la note du salarié (§2.6).
  //
  //  LA PROMESSE EST TENUE, ET POUR LA PREMIÈRE FOIS VÉRIFIABLE : le jour et
  //  l'heure se combinent toujours (c'est ce que les clauses gardaient), mais
  //  la mesure porte désormais sur l'INSTANT, qui ne dépend d'aucun fuseau de
  //  lecture. Le 20 juillet, 07:30 à Berlin est 05:30 UTC (CEST, +02:00) : le
  //  banc rend le même verdict sous TZ=Europe/Berlin et sous TZ=UTC, ce qu'il
  //  ne faisait pas avant.
  // ============================================================
  it("schichtStartIso combine jour + Uhrzeit — à l'heure murale de Berlin", () => {
    expect(schichtStartIso(new Date("2026-07-20T00:00:00"), "07:30-15:30"))
      .toBe("2026-07-20T05:30:00.000Z");
    // Et en hiver, le même 07:30 vaut une heure de plus en UTC (CET, +01:00).
    expect(schichtStartIso(new Date("2026-01-20T00:00:00"), "07:30-15:30"))
      .toBe("2026-01-20T06:30:00.000Z");
  });
  it("schichtStartIso défaut 07:00 si Uhrzeit illisible — 07:00 de Berlin", () => {
    expect(schichtStartIso(new Date("2026-07-20T00:00:00"), ""))
      .toBe("2026-07-20T05:00:00.000Z");
  });
  it("écart & palier", () => {
    const start = "2026-07-20T07:00:00";
    expect(puenktlichkeit("2026-07-20T06:57:00", start).stufe).toBe("puenktlich");
    expect(puenktlichkeit("2026-07-20T07:10:00", start)).toMatchObject({ minuten: 10, stufe: "knapp" });
    expect(puenktlichkeit("2026-07-20T07:40:00", start).stufe).toBe("spaet");
  });
  it("puenktlichkeitInfo couleurs", () => {
    expect(puenktlichkeitInfo("spaet").farbe).toBe("rot");
    expect(puenktlichkeitInfo("puenktlich").farbe).toBe("gruen");
  });
  it("schonEingecheckt détecte un pointage existant", () => {
    const ci = [{ zuweisungRef: "z1" }];
    expect(schonEingecheckt(ci, "z1")).toBe(true);
    expect(schonEingecheckt(ci, "z2")).toBe(false);
  });
});
