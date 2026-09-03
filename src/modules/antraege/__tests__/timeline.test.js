// ============================================================
//  §7 ANTRÄGE — Konzept Optimierung 08.08.
//  La timeline, et les quatre interdits du Vorschuss.
//
//  Les interdits ne sont pas des recommandations : chacun touche l'argent
//  de quelqu'un. Un banc qui les prouve vaut mieux qu'un commentaire qui
//  les rappelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ANTRAG_TIMELINE_WORT, antragUebergangFehler, antragTimeline,
  vorschussAbzugFehler, vorschussRest, liegengebliebene,
} from "../timeline.js";
import { ANTRAG_STATUS } from "../logic.js";

describe("§7 — la timeline d'un Antrag", () => {
  it("les six étapes du concept existent dans LA liste du module", () => {
    // n°68 : `umgesetzt` — la fin du Schichttausch — figure enfin au catalogue.
    // 03.09.2026 : `entfallen` — la fin non decidee, voir logic.js.
    expect(ANTRAG_STATUS).toEqual(["beantragt", "kollege", "pruefung", "rueckfrage",
      "genehmigt", "abgelehnt", "abgezogen", "umgesetzt", "entfallen"]);
    expect(ANTRAG_TIMELINE_WORT.beantragt).toBe("Eingereicht");
    expect(ANTRAG_TIMELINE_WORT.abgezogen).toBe("Umgesetzt");
  });

  it("le chemin autorisé — et qui a le droit de trancher", () => {
    expect(antragUebergangFehler("beantragt", "pruefung")).toBe(null);
    expect(antragUebergangFehler("pruefung", "rueckfrage")).toBe(null);
    expect(antragUebergangFehler("rueckfrage", "pruefung"),
      "le demandeur répond : la demande repart en Prüfung").toBe(null);
    expect(antragUebergangFehler("pruefung", "genehmigt", { darfEntscheiden: true })).toBe(null);
    expect(antragUebergangFehler("pruefung", "genehmigt")).toMatch(/zuständige Stelle/);
    expect(antragUebergangFehler("genehmigt", "abgezogen")).toBe(null);
    expect(antragUebergangFehler("abgezogen", "genehmigt"),
      "ce qui est fait ne se défait pas en arrière").toMatch(/nicht vorgesehen/);
    expect(antragUebergangFehler("abgelehnt", "pruefung"),
      "un refus se rouvre, il ne s'efface pas").toBe(null);
  });

  it("un Antrag frais : la Rückfrage ne s'affiche pas si elle n'a pas eu lieu", () => {
    const t = antragTimeline({ status: "beantragt" });
    expect(t.map((x) => x.schritt)).toEqual(["beantragt", "pruefung", "genehmigt", "abgezogen"]);
    expect(t[0].zustand).toBe("aktuell");
    expect(t[1].zustand).toBe("offen");
  });
  it("une Rückfrage en cours se voit", () => {
    const t = antragTimeline({ status: "rueckfrage" });
    expect(t.find((x) => x.schritt === "rueckfrage").zustand).toBe("aktuell");
    expect(t.find((x) => x.schritt === "beantragt").zustand).toBe("erledigt");
  });
  it("un refus s'inscrit dans la ligne et éteint la suite", () => {
    const t = antragTimeline({ status: "abgelehnt" });
    expect(t.find((x) => x.schritt === "abgelehnt").zustand).toBe("aktuell");
    expect(t.find((x) => x.schritt === "abgezogen").zustand).toBe("entfaellt");
  });
  it("une demande aboutie : tout est fait", () => {
    const t = antragTimeline({ status: "abgezogen" });
    expect(t.find((x) => x.schritt === "genehmigt").zustand).toBe("erledigt");
    expect(t.find((x) => x.schritt === "abgezogen").zustand).toBe("aktuell");
  });
});

describe("§7 — les quatre interdits du Vorschuss", () => {
  const V = (o = {}) => ({ id: "v1", typ: "vorschuss", status: "genehmigt",
    betrag: 500, abzugFaellig: "2026-08-15", ...o });

  it("le cas normal passe", () => {
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-08" })).toBe(null);
  });

  it("① JAMAIS sans approbation", () => {
    expect(vorschussAbzugFehler({ antrag: V({ status: "beantragt" }), monat: "2026-08" }))
      .toMatch(/ohne Genehmigung/);
    expect(vorschussAbzugFehler({ antrag: V({ status: "pruefung" }), monat: "2026-08" }))
      .toMatch(/nicht genehmigt/);
    expect(vorschussAbzugFehler({ antrag: V({ status: "abgelehnt" }), monat: "2026-08" }))
      .toMatch(/nicht genehmigt/);
  });

  it("② JAMAIS deux fois LE MÊME MOIS", () => {
    const f = vorschussAbzugFehler({ antrag: V(), monat: "2026-08",
      schonAbgezogen: [{ antragId: "v1", monat: "2026-08", betrag: 200 }] });
    expect(f).toMatch(/bereits im Lohn 2026-08/);
  });
  // « Deux fois » ne veut pas dire « une seule fois pour toujours » : une
  // première tranche ne doit pas effacer le reste dû. Ce qui est interdit,
  // c'est de reprendre le même mois — et de prendre plus que le reste (④).
  it("② un SOLDE le mois suivant reste possible — l'engagement n'est pas éteint", () => {
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-09",
      schonAbgezogen: [{ antragId: "v1", monat: "2026-08", betrag: 200 }],
      betragJetzt: 300 })).toBe(null);
  });
  it("② mais une fois TOUT pris, il n'y a plus rien à prendre", () => {
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-09",
      schonAbgezogen: [{ antragId: "v1", monat: "2026-08", betrag: 500 }] }))
      .toMatch(/nichts mehr offen/);
  });
  it("② la coupe d'un AUTRE Vorschuss ne bloque pas celui-ci", () => {
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-08",
      schonAbgezogen: [{ antragId: "v9", monat: "2026-08", betrag: 300 }] })).toBe(null);
  });

  it("③ JAMAIS sur la mauvaise période — pas avant l'échéance", () => {
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-07" }))
      .toMatch(/fällig erst im Lohn 2026-08/);
  });
  it("③ plus tard reste possible : un retard se rattrape", () => {
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-10" })).toBe(null);
  });
  it("③ sans mois de paie, on ne coupe rien", () => {
    expect(vorschussAbzugFehler({ antrag: V(), monat: "" })).toMatch(/Lohnmonat fehlt/);
  });

  it("④ JAMAIS un montant modifié en silence", () => {
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-08", betragJetzt: 200 }))
      .toMatch(/Grund ist Pflicht/);
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-08", betragJetzt: 200,
      aenderungsGrund: "Teilzahlung vereinbart" }),
    "avec un motif, une coupe partielle est légitime").toBe(null);
  });
  it("④ et jamais PLUS que ce qui reste, motif ou pas", () => {
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-08", betragJetzt: 900,
      aenderungsGrund: "warum auch immer" })).toMatch(/mehr abziehen als offen/);
    // le reste, pas le montant accordé : 200 déjà pris → on ne peut plus
    // en prendre 400, même en le justifiant
    expect(vorschussAbzugFehler({ antrag: V(), monat: "2026-09", betragJetzt: 400,
      schonAbgezogen: [{ antragId: "v1", monat: "2026-08", betrag: 200 }],
      aenderungsGrund: "Rest" })).toMatch(/mehr abziehen als offen \(400,00 € statt 300,00 €\)/);
  });

  it("un Vorschuss coupé en plusieurs fois reste UN engagement", () => {
    const r = vorschussRest(V(), [
      { antragId: "v1", monat: "2026-08", betrag: 200 },
      { antragId: "v1", monat: "2026-09", betrag: 150 },
      { antragId: "v9", monat: "2026-09", betrag: 999 }]);
    expect(r.bereits, "les coupes d'un autre Vorschuss ne comptent pas").toBe(350);
    expect(r.rest).toBe(150);
    expect(r.vollstaendig).toBe(false);
    expect(r.text).toBe("350,00 € von 500,00 € abgezogen");
  });
  it("le reste ne devient jamais négatif", () => {
    expect(vorschussRest(V(), [{ antragId: "v1", betrag: 900 }]).rest).toBe(0);
  });
});

describe("§7 — les demandes qui dorment", () => {
  const heute = "2026-08-20";
  it("« Eingereicht depuis dix jours » n'est pas un statut, c'est un oubli", () => {
    const l = liegengebliebene([
      { id: "a", status: "beantragt", createdAt: "2026-08-10" },
      { id: "b", status: "pruefung", updatedAt: "2026-08-19" },
      { id: "z", status: "umgesetzt", createdAt: "2026-07-01" }], { heute });
    expect(l.map((x) => x.id), "une demande CLOSE ne dort pas").toEqual(["a"]);
    expect(l[0].tage).toBe(10);
    expect(l[0].text).toContain("Eingereicht seit 10 Tag(en)");
  });

  // n°69 (11.08) — CE BANC PORTAIT LA CROYANCE QUI A FAIT LE DÉFAUT.
  // Il affirmait « une demande tranchée ne dort pas » avec un `genehmigt` du
  // 1er juillet — c'est-à-dire un Schichttausch accordé, jamais inscrit au
  // plan, oublié depuis cinquante jours. C'est le cas le PLUS coûteux : la
  // date de la Schicht passe pendant ce temps.
  // `genehmigt` n'est pas la fin — le Tausch attend son inscription, le
  // Vorschuss son retrait au 15.
  it("un accord JAMAIS exécuté dort — c'est même le pire des oublis", () => {
    const l = liegengebliebene([
      { id: "t", typ: "tausch", status: "genehmigt", createdAt: "2026-07-01" },
      { id: "v", typ: "vorschuss", status: "genehmigt", createdAt: "2026-07-01" }], { heute });
    expect(l.map((x) => x.id).sort()).toEqual(["t", "v"]);
    expect(l.find((x) => x.id === "t").wartetAuf, "c'est elle qui inscrit au plan").toBe("Einsatzleitung");
    expect(l.find((x) => x.id === "v").wartetAuf, "c'est lui qui retient au 15").toBe("Lohn");
  });

  it("une demande qui attend le collègue le dit — la relance ne part pas au décideur", () => {
    const l = liegengebliebene([{ id: "k", status: "kollege", createdAt: "2026-08-01" }], { heute });
    expect(l.map((x) => x.id)).toEqual(["k"]);
    expect(l[0].wartetAuf).toBe("Kollege");
  });

  it("les trois fins ne dorment jamais", () => {
    const l = liegengebliebene([
      { id: "x", status: "abgelehnt", createdAt: "2026-06-01" },
      { id: "y", status: "abgezogen", createdAt: "2026-06-01" },
      { id: "z", status: "umgesetzt", createdAt: "2026-06-01" }], { heute });
    expect(l).toEqual([]);
  });
  it("une Rückfrage attend le MITARBEITER — ce n'est pas au décideur qu'on la reproche", () => {
    const l = liegengebliebene([{ id: "r", status: "rueckfrage", updatedAt: "2026-08-01" }], { heute });
    expect(l[0].wartetAuf).toBe("Mitarbeiter");
  });
  it("le plus vieux d'abord", () => {
    const l = liegengebliebene([
      { id: "jeune", status: "beantragt", createdAt: "2026-08-15" },
      { id: "vieux", status: "beantragt", createdAt: "2026-07-01" }], { heute });
    expect(l[0].id).toBe("vieux");
  });
  it("le seuil se règle", () => {
    expect(liegengebliebene([{ id: "a", status: "beantragt", createdAt: "2026-08-19" }],
      { heute, abTagen: 1 })).toHaveLength(1);
  });
});
