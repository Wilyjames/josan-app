// ============================================================
//  Test final 11.08 · DÉFAUT n°52 — PRÉVENU, MAIS SANS PORTE.
//
//  Mesuré en production, cloche de l'Einsatzleitung :
//
//      Klärung zur Schicht FINALTEST-BAU-001
//      FINALTEST S-089 — les heures du 10.08 couvrent-elles la nuit ?
//      Jetzt                                    [⏰ Erinnerung]
//
//  Une seule action : repousser. Toutes ses voisines portaient `Öffnen`.
//  On disait à l'Einsatzleitung qu'une question l'attend, sans lui donner
//  par où y aller.
//
//  Cause : le `ziel` ne portait que des coordonnées `{weekTag, bi, tag}` et
//  aucune vue. Le repli qui promet « jamais de notif sans action tant
//  qu'elle a un ziel » exige `ziel.view` ou `ziel.tab`.
//
//  Ces tests tiennent la règle par son SENS : une notification doit offrir
//  une porte, et cette porte doit être ouvrable PAR SON DESTINATAIRE.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { klaerungRepository } from "../klaerung.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { aktionenFuer, sicheresZiel } from "../../notifications/logic.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";

const REF = { weekTag: "10.08-16.08.26", bi: 0, tag: 0 };
const EL = { art: "dispo", drole: "einsatzleiter" };
const LNB = { art: "dispo", drole: "lnb" };

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); _resetDemo(); });

const demander = () => klaerungRepository.fragen({
  ref: REF, baustelle: "FINALTEST-BAU-001",
  frage: "Les heures du 10.08 couvrent-elles la nuit entière ?",
  akteur: "LN-Management",
});
const notifsDe = async (who) => (await notificationsRepository.list(who))
  .filter((n) => n.typ === "ln_klaerung");

describe("n°52 · la question arrive à l'Einsatzleitung AVEC une porte", () => {
  it("① elle est bien notifiée", async () => {
    await demander();
    const l = await notifsDe(EL);
    expect(l).toHaveLength(1);
    expect(l[0].titel).toContain("FINALTEST-BAU-001");
  });

  it("② la cible porte une VUE — c'est ce qui manquait", async () => {
    await demander();
    const [n] = await notifsDe(EL);
    expect(n.ziel.view, "sans vue, aucun bouton Öffnen n'est rendu").toBe("durchfuehrung");
    expect(n.ziel).toMatchObject({ weekTag: REF.weekTag, bi: 0, tag: 0 });
  });

  it("③ et cette vue, l'Einsatzleitung a le DROIT de l'ouvrir", async () => {
    await demander();
    const [n] = await notifsDe(EL);
    expect(DISPO_ALLOW.einsatzleiter).toContain(n.ziel.view);
    // `sicheresZiel` ne la dévie donc pas vers un écran sans rapport.
    expect(sicheresZiel(n, EL).view).toBe(n.ziel.view);
  });

  it("④ « ln » aurait été le mauvais choix — la preuve", () => {
    expect(DISPO_ALLOW.einsatzleiter,
      "l'écran LN n'est pas à elle : le clic aurait été dévié en silence")
      .not.toContain("ln");
  });

  it("⑤ la notification offre enfin autre chose que « repousser »", async () => {
    await demander();
    const [n] = await notifsDe(EL);
    const actions = aktionenFuer(n);
    expect(actions.some((a) => a.kind === "nav"),
      "c'était le défaut : Erinnerung était la SEULE action").toBe(true);
    expect(actions.map((a) => a.key)).toContain("open");
  });
});

describe("n°52 · et la réponse revient au LN-Management, ouvrable aussi", () => {
  it("⑥ l'aller-retour complet porte une porte des deux côtés", async () => {
    const k = await demander();
    await klaerungRepository.antworten(k.id, "Oui, la nuit entière est couverte.", "Einsatzleitung");
    const [n] = await notifsDe(LNB);
    expect(n.titel).toContain("Antwort der Einsatzleitung");
    expect(n.ziel.view).toBe("ln");
    expect(DISPO_ALLOW.lnb).toContain("ln");
    expect(aktionenFuer(n).some((a) => a.kind === "nav")).toBe(true);
  });

  it("⑦ le fil se conclut, et la décision reste documentée", async () => {
    const k = await demander();
    await klaerungRepository.antworten(k.id, "Oui.", "Einsatzleitung");
    const fin = await klaerungRepository.abschliessen(k.id, "Nachweis bestätigt, Rechnung frei.", "LN-Management");
    expect(fin.status).toBe("abgeschlossen");
    expect(fin.antwort).toBe("Oui.");
    expect(fin.entscheidung).toContain("Rechnung frei");
  });
});
