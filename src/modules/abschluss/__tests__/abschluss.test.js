// ============================================================
//  LA CLÔTURE DU MOIS — P8
//
//  Sans clôture, un mois n'est jamais fini : quelqu'un corrige une Schicht de
//  juin en septembre, et la paie déjà versée ne correspond plus à ce que
//  l'app affiche. Personne ne s'en aperçoit — jusqu'au contrôle.
//
//  Le cœur, ce n'est pas le drapeau « clôturé ». C'est la PHOTO : sans elle,
//  les chiffres continuent de bouger sous le drapeau et la clôture ne protège
//  rien du tout.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { abschlussRepository } from "../repository.js";
import { abschlussPruefung, schnappschuss, abweichungZumSchnappschuss } from "../logic.js";

const MONAT = "2026-07";
const lohnRes = (brutto, netMin = 12000) => ({
  rows: [{}, {}], summe: { mitarbeiter: 2, count: 20, netMin, grund: brutto - 200,
    zuschlagSum: 200, brutto, bruttoGerundet: brutto },
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("Le contrôle avant de fermer", () => {
  it("il nomme CE QUI reste ouvert, pas un score", () => {
    // Un pourcentage de complétude ne dit à personne quoi faire. Une liste, si.
    const p = abschlussPruefung({ monat: MONAT, offeneBelege: 2, offeneIstZeiten: 1 });
    expect(p.bereit, "① pas prêt").toBe(false);
    expect(p.offenGesamt, "② trois choses en tout").toBe(3);
    const belege = p.punkte.find((x) => x.id === "belege");
    expect(belege.offen, "③ deux justificatifs").toBe(2);
    expect(belege.hinweis, "④ et on dit POURQUOI ça compte").toBeTruthy();
  });

  it("tout en ordre : prêt à fermer", () => {
    const p = abschlussPruefung({ monat: MONAT });
    expect(p.bereit).toBe(true);
    expect(p.offenGesamt).toBe(0);
  });

  it("chaque point porte son explication — sinon on clique sans comprendre", () => {
    const p = abschlussPruefung({ monat: MONAT });
    for (const pt of p.punkte) {
      expect(pt.label, `${pt.id} est nommé`).toBeTruthy();
      expect(pt.hinweis, `${pt.id} explique son enjeu`).toBeTruthy();
    }
  });
});

describe("La photo — le vrai contenu d'une clôture", () => {
  it("elle garde les totaux tels qu'ils étaient", () => {
    const s = schnappschuss({ monat: MONAT, lohnRes: lohnRes(45000) });
    expect(s.monat).toBe(MONAT);
    expect(s.lohn.brutto, "le brut du mois, figé").toBe(45000);
    expect(s.lohn.mitarbeiter).toBe(2);
    expect(s.erstelltAm, "avec la date de la prise de vue").toBeTruthy();
  });

  it("une clôture FORCÉE dit ce qu'elle a laissé derrière elle", () => {
    const p = abschlussPruefung({ monat: MONAT, offeneBelege: 3 });
    const s = schnappschuss({ monat: MONAT, lohnRes: lohnRes(45000), pruefung: p });
    expect(s.offenBeimSchliessen, "trois points restés ouverts, écrits noir sur blanc").toBe(3);
  });

  it("elle révèle l'écart quand le mois clôturé BOUGE ensuite", () => {
    // C'est tout l'intérêt : sans photo, la correction de septembre passe
    // inaperçue et la paie de juin ne correspond plus à rien.
    const s = schnappschuss({ monat: MONAT, lohnRes: lohnRes(45000) });
    const ab = abweichungZumSchnappschuss(s, lohnRes(45320, 12080));
    expect(ab.damals, "① ce qu'on avait arrêté").toBe(45000);
    expect(ab.jetzt, "② ce que dit l'app aujourd'hui").toBe(45320);
    expect(ab.differenz, "③ l'écart, en euros").toBe(320);
    expect(ab.auffaellig, "④ et il mérite une explication").toBe(true);
    expect(ab.minuten, "⑤ 80 minutes de plus").toBe(80);
  });

  it("un centime d'arrondi n'alerte personne", () => {
    const s = schnappschuss({ monat: MONAT, lohnRes: lohnRes(45000) });
    expect(abweichungZumSchnappschuss(s, lohnRes(45000.4)).auffaellig,
      "on ne réveille pas la comptable pour 40 centimes").toBe(false);
  });

  it("sans photo, aucun écart à calculer — et aucune exception", () => {
    expect(abweichungZumSchnappschuss(null, lohnRes(1))).toBeNull();
    expect(abweichungZumSchnappschuss({ lohn: {} }, null)).toBeNull();
  });
});

describe("Fermer, et rouvrir", () => {
  it("fermer fige le mois, avec le nom et la date", async () => {
    const a = await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(45000) }),
      akteur: "Lohnbuchhaltung" });
    expect(a.status).toBe("geschlossen");
    expect(a.geschlossenVon).toBe("Lohnbuchhaltung");
    expect(a.schnappschuss.lohn.brutto, "la photo est attachée").toBe(45000);
    expect(await abschlussRepository.istGeschlossen(MONAT), "le mois est verrouillé").toBe(true);
  });

  it("on ne ferme pas deux fois", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Lohn" });
    await expect(abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Lohn" }))
      .rejects.toThrow(/bereits geschlossen/);
  });

  it("rouvrir EXIGE un motif — on ne rouvre pas en silence", async () => {
    // Rouvrir, c'est toucher à des chiffres sur lesquels quelqu'un s'est déjà
    // appuyé : une paie versée, une facture partie.
    await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Lohn" });
    await expect(abschlussRepository.oeffnen({ rolle: "master", monat: MONAT, akteur: "Chefin" }))
      .rejects.toThrow(/Grund/);
  });

  it("rouvrir NE DÉTRUIT PAS la photo — sinon la clôture ne servirait à rien", async () => {
    // Si rouvrir effaçait la photo, il suffirait de rouvrir pour faire
    // disparaître le passé. La photo reste : elle devient la preuve.
    await abschlussRepository.schliessen({ rolle: "master",
      monat: MONAT, schnappschuss: schnappschuss({ monat: MONAT, lohnRes: lohnRes(45000) }),
      akteur: "Lohn" });
    const a = await abschlussRepository.oeffnen({ rolle: "master",
      monat: MONAT, grund: "Krankmeldung nachgereicht", akteur: "Chefin" });
    expect(a.status).toBe("offen");
    expect(a.schnappschuss.lohn.brutto, "la photo tient").toBe(45000);
    expect(a.wiedergeoeffnetGrund).toBe("Krankmeldung nachgereicht");
  });

  it("chaque ouverture et fermeture laisse une trace", async () => {
    await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Lohn" });
    await abschlussRepository.oeffnen({ rolle: "master", monat: MONAT, grund: "Korrektur", akteur: "Chefin" });
    await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Lohn" });
    const a = await abschlussRepository.fuerMonat(MONAT);
    expect(a.verlauf.map((v) => v.aktion),
      "on peut relire toute l'histoire du mois").toEqual(["geschlossen", "geoeffnet", "geschlossen"]);
  });

  it("une clôture forcée est marquée comme telle", async () => {
    const a = await abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "Chefin", erzwungen: true,
      notiz: "Steuerberater braucht die Zahlen heute" });
    expect(a.erzwungen, "on ferme quand même — mais on l'écrit").toBe(true);
    expect(a.notiz).toContain("Steuerberater");
  });

  it("un mois mal formé est refusé", async () => {
    await expect(abschlussRepository.schliessen({ rolle: "master", monat: "juillet", akteur: "Lohn" }))
      .rejects.toThrow(/Monat/);
  });

  it("rouvrir un mois jamais fermé ne fait rien de dangereux", async () => {
    await expect(abschlussRepository.oeffnen({ rolle: "master", monat: MONAT, grund: "x", akteur: "Chefin" }))
      .rejects.toThrow(/nicht geschlossen/);
  });

  it("deux clôtures lancées EN MÊME TEMPS n'en produisent qu'une", async () => {
    const r = await Promise.allSettled([
      abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "A" }),
      abschlussRepository.schliessen({ rolle: "master", monat: MONAT, akteur: "B" }),
    ]);
    expect(r.filter((x) => x.status === "fulfilled"), "une seule passe").toHaveLength(1);
    const a = await abschlussRepository.fuerMonat(MONAT);
    expect(a.verlauf, "…et une seule trace").toHaveLength(1);
  });
});
