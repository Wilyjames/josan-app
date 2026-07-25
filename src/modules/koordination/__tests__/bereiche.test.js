// ============================================================
//  LES TROIS BEREICHE D'UN PROFIL — Wortlaut 18.07
//
//  « Quand quelqun übernehmen un aufgabe ca doit se voir dans son bereich
//    "meine Aufgaben". il doit egalement avoir un bereich ou les profils
//    organisent leur journee de travail .. un autre ou il organisent et fixe
//    les frist a leur aufgabe recu et sorganise jusqua erledigen la tache. »
//
//  Trois questions différentes : ce qui m'appartient, ce que je fais
//  AUJOURD'HUI, et ce sur quoi je dois m'engager. Tout mélanger dans une
//  seule liste, c'est ce qui faisait qu'on ne répondait à aucune des trois.
// ============================================================
import { describe, it, expect } from "vitest";
import { meinArbeitstag, offeneFristen, bereichZaehler, BEREICHE } from "../logic.js";

const JETZT = new Date("2026-07-22T10:00:00.000Z");
const tag = (n) => new Date(JETZT.getTime() + n * 86400000).toISOString();

const t = (o) => ({ id: o.id, titel: o.titel || o.id, status: o.status || "offen",
  quelle: o.quelle || "selbst", deadline: o.deadline || null,
  organisationStatus: o.organisationStatus || null, prioritaet: o.prioritaet || "info",
  zugewiesenVon: o.zugewiesenVon || null });

describe("MEIN ARBEITSTAG — ce que je fais aujourd'hui", () => {
  const todos = [
    t({ id: "retard", deadline: tag(-3) }),
    t({ id: "heute", deadline: tag(0) }),
    t({ id: "morgen", deadline: tag(2) }),
    t({ id: "ohne" }),
    t({ id: "fertig", deadline: tag(0), status: "erledigt" }),
  ];

  it("le retard passe devant — il ne s'oublie pas", () => {
    const j = meinArbeitstag(todos, JETZT);
    expect(j.ueberfaellig.map((x) => x.id), "① ce qui traîne d'abord").toEqual(["retard"]);
    expect(j.heute.map((x) => x.id), "② puis ce qui échoit aujourd'hui").toEqual(["heute"]);
  });

  it("une tâche en retard n'apparaît PAS deux fois", () => {
    // Si elle comptait aussi dans « aujourd'hui », le compteur mentirait et on
    // la traiterait deux fois.
    const j = meinArbeitstag([t({ id: "retard", deadline: tag(-3) })], JETZT);
    expect(j.heute, "elle est en retard, pas d'aujourd'hui").toEqual([]);
  });

  it("ce qui est fait ne revient pas dans la journée", () => {
    const j = meinArbeitstag(todos, JETZT);
    const alle = [...j.ueberfaellig, ...j.heute, ...j.ohneFrist, ...j.spaeter].map((x) => x.id);
    expect(alle, "une tâche close ne réapparaît nulle part").not.toContain("fertig");
  });

  it("les tâches sans échéance sont à part — pas noyées dans le retard", () => {
    const j = meinArbeitstag(todos, JETZT);
    expect(j.ohneFrist.map((x) => x.id), "elles attendent qu'on leur en donne une").toEqual(["ohne"]);
    expect(j.spaeter.map((x) => x.id), "et ce qui vient plus tard reste visible").toEqual(["morgen"]);
  });

  it("aucune tâche : une journée vide, pas une exception", () => {
    const j = meinArbeitstag([], JETZT);
    expect(j.ueberfaellig).toEqual([]);
    expect(meinArbeitstag(null, JETZT).heute).toEqual([]);
  });
});

describe("FRISTEN — ce sur quoi je dois m'engager", () => {
  const todos = [
    t({ id: "neu", quelle: "zugewiesen", zugewiesenVon: "teamleiter" }),
    t({ id: "beantwortet", quelle: "zugewiesen", zugewiesenVon: "chefin",
      organisationStatus: "vorgeschlagen", deadline: tag(5) }),
    t({ id: "spaet", quelle: "zugewiesen", zugewiesenVon: "chefin",
      organisationStatus: "akzeptiert", deadline: tag(-2) }),
    t({ id: "fertig", quelle: "zugewiesen", status: "erledigt" }),
    t({ id: "meine", quelle: "selbst" }),
  ];

  it("celles qui BLOQUENT quelqu'un sont séparées — il attend ma réponse", () => {
    const f = offeneFristen(todos, JETZT);
    expect(f.zuBeantworten.map((x) => x.id), "une tâche reçue sans réponse").toEqual(["neu"]);
  });

  it("celles où je me suis engagé sont suivies jusqu'à erledigen", () => {
    const f = offeneFristen(todos, JETZT);
    expect(f.laufend.map((x) => x.id).sort(), "engagées, pas encore finies")
      .toEqual(["beantwortet", "spaet"]);
    expect(f.erledigt.map((x) => x.id), "et ce qui est fait reste consultable").toEqual(["fertig"]);
  });

  it("un engagement DÉPASSÉ est signalé — c'est là qu'on perd la confiance", () => {
    const f = offeneFristen(todos, JETZT);
    expect(f.ueberfaellig.map((x) => x.id)).toEqual(["spaet"]);
  });

  it("mes propres tâches ne sont pas des engagements envers quelqu'un", () => {
    const f = offeneFristen(todos, JETZT);
    const alle = [...f.zuBeantworten, ...f.laufend, ...f.erledigt].map((x) => x.id);
    expect(alle, "ce Bereich ne parle que des tâches REÇUES").not.toContain("meine");
  });
});

describe("Les pastilles des trois onglets", () => {
  it("chaque Bereich compte ce qui lui appartient, et rien d'autre", () => {
    const todos = [
      t({ id: "retard", deadline: tag(-1) }),
      t({ id: "heute", deadline: tag(0) }),
      t({ id: "neu", quelle: "zugewiesen", zugewiesenVon: "chefin" }),
      t({ id: "fertig", status: "erledigt" }),
    ];
    const z = bereichZaehler(todos, JETZT);
    expect(z.meine, "① trois ouvertes").toBe(3);
    expect(z.tag, "② une en retard + une aujourd'hui").toBe(2);
    expect(z.fristen, "③ une seule attend ma réponse").toBe(1);
  });

  it("les trois Bereiche sont nommés — l'écran peut les écrire", () => {
    expect(BEREICHE).toEqual(["meine", "tag", "fristen"]);
  });

  it("sans rien, tout est à zéro", () => {
    expect(bereichZaehler([], JETZT)).toEqual({ meine: 0, tag: 0, fristen: 0 });
  });
});
