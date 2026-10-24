// ============================================================
//  03.09.2026 · R01 — LA BATTERIE JOUEE EN MACHINE.
//  RUBRIQUES A1 (les droits du lieu), A3 (le cycle de vie), A6 (la
//  repetition), A7 (la panne), A13 (la trace) — et les volets
//  « repetition », « panne » et « concurrence » du TRANSVERSAL DU LIEU.
//
//  TOUT SE JOUE PAR LES PORTES REELLES, sur le magasin en memoire
//  (storage.js MEM/DEMO) : `lohnRepository` (le reglage de paie),
//  `lohnKlaerungRepository` (le cycle de vie d'un cas), le journal
//  universel non moque (`verlaufListe`).
//
//  CE QUI RESTE A L'ECRAN, et pourquoi c'est ecrit ici : la branche
//  ANONYME et la branche RESEAU de A1 se mesurent en production (dossier
//  R01, V. VERDICT : K-0007..K-0011, n369/n370 ouverts). Ce banc joue la
//  part MACHINE : qui voit le module, qui ecrit la paie, qui voit les
//  Stundensaetze — et il joue la Lohn-Freigabe verrouillee par le seul
//  mecanisme qui la porte, `lohnKlaerungRepository` + `offeneFaelleImMonat`.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { lohnRepository, LOHN_KONFIG_KEY } from "../repository.js";
import {
  lohnKlaerungRepository, LOHN_KLAERUNG_STATUS, offeneFaelle, offeneFaelleImMonat,
} from "../klaerung.js";
import { LOHN_KONFIG_DEF, normLohnKonfig } from "../logic.js";
import { ansichtenVon, darfSchreiben, istProfil, DROLE_ORDER } from "../../../lib/roles.js";
import { darfLohnsaetze } from "../../../lib/lohnsaetze.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Wilfrid Nya", rolle: "Administrator" });
});

const lohnZeilen = async () => (await verlaufListe("lohn")).filter((e) => e && e.aktion);

// ============================================================
//  A1 · LES DROITS DU LIEU (part machine)
// ============================================================
describe("R01 · A1 — qui ouvre, qui lit, qui ecrit, qui cloture", () => {
  it("① le module Lohn ne s'ouvre pas a tout le monde — et l'Einsatzleitung n'y voit que le SUIVI", () => {
    // La porte de l'ecran : `ansichtenVon(drole)`. « lohnmonat » est le
    // Lohn-Monat, « loehne » les Stundensaetze, « lohnauto » le suivi.
    const voitLohnMonat = DROLE_ORDER.filter((d) => ansichtenVon(d).includes("lohnmonat"));
    // 24.10.2026, RE-VISEE T11 (ordre de Wilfrid : « on a change de team
    // leader... donc maintenant, inclut le Lohn ») : le TEAMLEITER entre, en
    // TOUT LE LOHN — il voit le Lohn-Monat, il ecrit les cinq domaines de la
    // paie, et `loehne` (les Stundensaetze) lui est ouverte aussi. C'est
    // l'EXCEPTION NOMMEE du 24.10 ; partout ailleurs il lit sans ecrire.
    // Clause re-visee 1:1 deux fois le meme jour.
    expect(voitLohnMonat.sort()).toEqual(["chefin", "lohn", "teamleiter"]);
    expect(darfSchreiben("lohn", "teamleiter"), "il ecrit aussi").toBe(true);
    expect(ansichtenVon("teamleiter"), "les taux horaires lui sont ouverts").toContain("loehne");
    // L'Einsatzleitung a « lohnauto » et RIEN d'autre du Lohn (Bloc 15).
    expect(ansichtenVon("einsatzleiter")).toContain("lohnauto");
    expect(ansichtenVon("einsatzleiter")).not.toContain("lohnmonat");
    expect(ansichtenVon("einsatzleiter")).not.toContain("loehne");
    // Un profil inconnu n'ouvre rien.
    expect(istProfil("inconnu")).toBe(false);
    expect(ansichtenVon("inconnu")).toEqual([]);
  });

  it("② qui ECRIT la paie et qui CLOTURE le mois — deux questions, deux reponses", () => {
    const rollen = {};
    // 24.10.2026, RE-VISEE T11 : le `teamleiter` passe de la seconde liste a la
    // PREMIERE — « acces a tout dans le lohn et ecrire » comprend la cloture du
    // mois (`abschluss`, roles.js l.1142). Clause re-visee 1:1.
    for (const d of ["master", "chefin", "lohn", "teamleiter"]) {
      expect(darfSchreiben("abschluss", d, rollen), `${d} cloture`).toBe(true);
    }
    for (const d of ["einsatzleiter", "statistiker", "verwaltung", "kraftstoff"]) {
      expect(darfSchreiben("abschluss", d, rollen), `${d} ne cloture pas`).toBe(false);
    }
    // Les Stundensaetze restent a la Lohnbuchhaltung (la porte est distincte).
    expect(darfLohnsaetze("lohn")).toBe(true);
    expect(darfLohnsaetze("einsatzleiter")).toBe(false);
    expect(darfLohnsaetze(undefined)).toBe(false);
  });

  it("③ la Lohn-Freigabe VERROUILLEE : un cas non libere retient le mois, et lui seul le leve", async () => {
    const f = await lohnKlaerungRepository.anlegen({ name: "Max Mustermann", monat: "2026-08",
      grund: "Zwei Schichten am selben Tag" }, "Lohn");
    expect(offeneFaelleImMonat(await lohnKlaerungRepository.liste(), "2026-08")).toHaveLength(1);
    // Le mois voisin n'est pas retenu par le cas d'aout.
    expect(offeneFaelleImMonat(await lohnKlaerungRepository.liste(), "2026-09")).toHaveLength(0);
    // On ne libere pas ce qui n'est pas tranche — la porte le REFUSE.
    await expect(lohnKlaerungRepository.freigeben(f.id, "Lohn"))
      .rejects.toThrow("Erst klären, dann freigeben");
    await lohnKlaerungRepository.geklaert(f.id, "Die zweite Schicht war storniert", "Lohn");
    await lohnKlaerungRepository.freigeben(f.id, "Lohn");
    expect(offeneFaelleImMonat(await lohnKlaerungRepository.liste(), "2026-08")).toHaveLength(0);
  });
});

// ============================================================
//  A3 · LE CYCLE DE VIE + A13 · LA TRACE
// ============================================================
describe("R01 · A3 — un cas de paie nait, se clarifie, se ferme ; A13 — chaque pas laisse son temoin", () => {
  it("④ les cinq statuts du circuit, dans l'ordre, et AUCUN saut possible", async () => {
    expect(LOHN_KLAERUNG_STATUS).toEqual([
      "Klärung erforderlich", "Frage gesendet", "Antwort erhalten", "geklärt", "für Lohn freigegeben",
    ]);
    const f = await lohnKlaerungRepository.anlegen({ name: "Max Mustermann", monat: "2026-08",
      schicht: "Mo 03.08.", grund: "Nachtstunden unklar" }, "Lohn");
    expect(f.status).toBe("Klärung erforderlich");

    // On ne repond pas a une question qui n'est pas partie.
    await expect(lohnKlaerungRepository.antworten(f.id, "Ja", "Einsatzleitung"))
      .rejects.toThrow("Keine offene Frage zu diesem Fall");

    const a = await lohnKlaerungRepository.fragen(f.id, "War die Schicht um 22:00 zu Ende?", "Lohn");
    expect(a.status).toBe("Frage gesendet");
    const b = await lohnKlaerungRepository.antworten(a.id, "Nein, um 02:00.", "Einsatzleitung");
    expect(b.status).toBe("Antwort erhalten");
    expect(b.antwortVon).toBe("Einsatzleitung");
    const c = await lohnKlaerungRepository.geklaert(b.id, "Nachtzuschlag wird nachgezahlt", "Lohn");
    expect(c.status).toBe("geklärt");
    const d = await lohnKlaerungRepository.freigeben(c.id, "Lohn");
    expect(d.status).toBe("für Lohn freigegeben");
    expect(offeneFaelle(await lohnKlaerungRepository.liste())).toEqual([]);

    // APRES la liberation, plus rien ne se rouvre en silence.
    await expect(lohnKlaerungRepository.fragen(d.id, "Doch nicht?", "Lohn"))
      .rejects.toThrow("Bereits für Lohn freigegeben");
    await expect(lohnKlaerungRepository.geklaert(d.id, "Anders", "Lohn"))
      .rejects.toThrow("Bereits für Lohn freigegeben");

    // A13 : les CINQ pas ont laisse leur ligne, dans l'ordre, avec leur auteur.
    const codes = (await lohnZeilen()).map((e) => e.aktion);
    for (const k of ["lohnklaerung_angelegt", "lohnklaerung_gefragt", "lohnklaerung_beantwortet",
      "lohnklaerung_geklaert", "lohnklaerung_freigegeben"]) {
      expect(codes, `n158 : ${k} doit avoir sa trace`).toContain(k);
    }
  });

  it("⑤ A13 — le reglage de paie change AVEC temoin : ancien, nouveau, regle, champ, auteur (n°226)", async () => {
    const alt = await lohnRepository.konfig();
    expect(alt).toEqual(normLohnKonfig(LOHN_KONFIG_DEF));
    await lohnRepository.konfigSetzen({ rundung: "euro" });

    const ev = (await lohnZeilen()).find((e) => e.aktion === "lohn_konfig_geaendert");
    expect(ev, "changer la regle de calcul de la paie est une decision").toBeTruthy();
    expect(ev.akteur).toBe("Wilfrid Nya");        // la PERSONNE, pas la porte (n°159)
    expect(ev.ref).toBe(LOHN_KONFIG_KEY);         // le CHAMP
    expect(JSON.parse(ev.vorher)).toEqual({ rundung: alt.rundung });   // l'ANCIEN
    expect(JSON.parse(ev.nachher)).toEqual({ rundung: "euro" });       // le NOUVEAU
    expect(ev.details.regeln).toEqual(["rundung"]);                    // la REGLE
  });

  it("⑥ A13 — un reglage qui ne CHANGE rien n'ecrit pas de ligne : le journal ne ment pas par volume", async () => {
    const alt = await lohnRepository.konfig();
    await lohnRepository.konfigSetzen({ rundung: alt.rundung });
    expect((await lohnZeilen()).filter((e) => e.aktion === "lohn_konfig_geaendert")).toHaveLength(0);
  });
});

// ============================================================
//  A6 · LA REPETITION  (et le volet « repetition » du transversal)
// ============================================================
describe("R01 · A6 — la repetition : deux fois le meme geste ne fait pas deux faits", () => {
  it("⑦ le double clic sur la liberation d'un cas : le second refuse, l'etat ne bouge pas", async () => {
    const f = await lohnKlaerungRepository.anlegen({ name: "Max Mustermann", monat: "2026-08",
      grund: "doppelt" }, "Lohn");
    await lohnKlaerungRepository.geklaert(f.id, "ok", "Lohn");
    const [un, deux] = await Promise.allSettled([
      lohnKlaerungRepository.freigeben(f.id, "Lohn"),
      lohnKlaerungRepository.freigeben(f.id, "Lohn"),
    ]);
    // Une seule des deux passe — la file d'ecriture (seriellesRepository)
    // fait relire l'etat a la seconde, qui trouve le cas deja libere.
    const ok = [un, deux].filter((r) => r.status === "fulfilled");
    expect(ok).toHaveLength(1);
    // UNE seule ligne de liberation au journal, donc un seul fait.
    const spuren = (await lohnZeilen()).filter((e) => e.aktion === "lohnklaerung_freigegeben");
    expect(spuren).toHaveLength(1);
    const liste = await lohnKlaerungRepository.liste();
    expect(liste).toHaveLength(1);
    expect(liste[0].status).toBe("für Lohn freigegeben");
  });

  it("⑧ le double enregistrement du MEME reglage : un seul temoin, une seule valeur", async () => {
    await Promise.all([
      lohnRepository.konfigSetzen({ rundung: "cent" }),
      lohnRepository.konfigSetzen({ rundung: "cent" }),
    ]);
    expect((await lohnRepository.konfig()).rundung).toBe("cent");
    expect((await lohnZeilen()).filter((e) => e.aktion === "lohn_konfig_geaendert")).toHaveLength(1);
  });
});

// ============================================================
//  TRANSVERSAL · CONCURRENCE — deux sessions sur les Konditionen
// ============================================================
describe("R01 · TRANSVERSAL/concurrence — deux sessions sur les reglages de paie", () => {
  it("⑨ le pas de deux du n°307 n'a pas lieu ici : cinq ecritures croisees, aucune perdue", async () => {
    // Cinq reglages DIFFERENTS lances ensemble, comme deux ecrans qui
    // enregistrent en meme temps. Sans la file, quatre disparaissaient.
    await Promise.all([
      lohnRepository.konfigSetzen({ rundung: "euro" }),
      lohnRepository.konfigSetzen({ nurBestaetigt: false }),
      lohnRepository.konfigSetzen({ ausfallBezahltZuschlaege: true }),
      lohnRepository.konfigSetzen({ zielStundenWoche: 38 }),
      lohnRepository.konfigSetzen({ rundung: "cent" }),
    ]);
    const k = await lohnRepository.konfig();
    expect(k.nurBestaetigt).toBe(false);
    expect(k.ausfallBezahltZuschlaege).toBe(true);
    expect(k.zielStundenWoche).toBe(38);
    // Le dernier ecrivain gagne SUR SON CHAMP, il n'ecrase pas les autres.
    expect(["euro", "cent"]).toContain(k.rundung);
    // Et chaque changement reel a laisse SA ligne : la trace dit l'ordre.
    const lignes = (await lohnZeilen()).filter((e) => e.aktion === "lohn_konfig_geaendert");
    expect(lignes.length).toBeGreaterThanOrEqual(4);
  });

  it("⑩ une session qui LIT pendant qu'une autre ECRIT ne lit jamais un etat a moitie ecrit", async () => {
    const [, k1, , k2] = await Promise.all([
      lohnRepository.konfigSetzen({ rundung: "euro", zielStundenWoche: 35 }),
      lohnRepository.konfig(),
      lohnRepository.konfigSetzen({ rundung: "cent", zielStundenWoche: 42 }),
      lohnRepository.konfig(),
    ]);
    for (const k of [k1, k2, await lohnRepository.konfig()]) {
      // Les deux champs d'un MEME patch voyagent ensemble : jamais l'arrondi
      // de l'un avec l'objectif d'heures de l'autre.
      const paires = [["euro", 35], ["cent", 42], [LOHN_KONFIG_DEF.rundung, LOHN_KONFIG_DEF.zielStundenWoche]];
      expect(paires.some(([r, z]) => k.rundung === r && k.zielStundenWoche === z),
        `etat incoherent : ${k.rundung}/${k.zielStundenWoche}`).toBe(true);
    }
  });
});

// ============================================================
//  A7 · LA PANNE  (et le volet « panne » du transversal)
// ============================================================
describe("R01 · A7 — la panne : le journal muet ne retient jamais un fait deja vrai", () => {
  it("⑪ un journal en panne (401) n'annule pas le reglage de paie deja ecrit", async () => {
    vi.resetModules();
    vi.doMock("../../../lib/verlauf.js", async () => {
      const vrai = await vi.importActual("../../../lib/verlauf.js");
      return { ...vrai, logEreignis: async () => { throw new Error("401 Unauthorized"); } };
    });
    const { lohnRepository: repo } = await import("../repository.js");
    const neu = await repo.konfigSetzen({ rundung: "euro" });
    expect(neu.rundung, "l'ecriture a eu lieu malgre le journal mort").toBe("euro");
    expect((await repo.konfig()).rundung).toBe("euro");
    vi.doUnmock("../../../lib/verlauf.js");
    vi.resetModules();
  });

  it("⑫ une notification en panne n'empeche pas la question de partir (Klaerung)", async () => {
    vi.resetModules();
    vi.doMock("../../notifications/repository.js", () => ({
      notificationsRepository: { sende: async () => { throw new Error("network down"); } },
    }));
    const { lohnKlaerungRepository: repo } = await import("../klaerung.js");
    const f = await repo.anlegen({ name: "Max Mustermann", monat: "2026-08", grund: "x" }, "Lohn");
    const a = await repo.fragen(f.id, "Wann war Schluss?", "Lohn");
    expect(a.status, "la coupure ne mange pas la question").toBe("Frage gesendet");
    expect((await repo.liste())[0].frage).toBe("Wann war Schluss?");
    vi.doUnmock("../../notifications/repository.js");
    vi.resetModules();
  });

  it("⑬ le retour de reseau ne double aucun compte : rejouer le meme pas ne cree pas un second cas", async () => {
    const f = await lohnKlaerungRepository.anlegen({ name: "Max Mustermann", monat: "2026-08", grund: "x" }, "Lohn");
    await lohnKlaerungRepository.fragen(f.id, "Frage A", "Lohn");
    await lohnKlaerungRepository.fragen(f.id, "Frage A", "Lohn");   // le renvoi apres coupure
    const liste = await lohnKlaerungRepository.liste();
    expect(liste, "un renvoi ne cree pas un second cas").toHaveLength(1);
    expect(liste[0].frage).toBe("Frage A");
    expect(liste[0].status).toBe("Frage gesendet");
  });
});
