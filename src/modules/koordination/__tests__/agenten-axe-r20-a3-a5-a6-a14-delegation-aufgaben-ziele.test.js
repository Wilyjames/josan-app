// ============================================================
//  03.09.2026 — R20 · BATTERIE DES QUINZE AXES, JOUEE EN MACHINE.
//  Le cote KOORDINATION du dossier : A3 (le cycle de vie d'une Aufgabe),
//  A5 (les bords), A6 (la repetition, la double delegation), A12 (le temps),
//  A13 (la trace), A14 (le poids), A10 (la delegation d'un parti) et le
//  TRANSVERSAL (concurrence, integrite et cascades, panne, repetition).
//
//  TEST 79 (coordination et delegation), TEST 80 (Aufgaben), TEST 81 (Ziele
//  et Ueberwachung) du ledger A. Toutes les portes sont jouees sur le
//  magasin en memoire (backend kv, le meme code que la production) — jamais
//  par lecture du texte source.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { koordinationRepository, KOORD_KEY } from "../repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import {
  ueberwachung, todoZusammenfassung, zielFortschritt, istUeberfaellig,
  todosSortiert, offeneFristen, meinArbeitstag, TODO_STATUS, ZIEL_URTEIL,
} from "../logic.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const laden = () => (MEM[KOORD_KEY] || {});
const todos = () => laden().todos || [];
const ziele = () => laden().ziele || [];
const aktionen = async () => (await verlaufListe("koordination")).map((e) => e.aktion);

// 30.10.2026 · QCM K23.9 — le Termin est Pflicht dès que la tâche part vers
// un autre service. La fabrique le pose ; les cas qui le remplacent le disent.
const zugewiesen = (extra = {}) => koordinationRepository.todoSpeichern({
  besitzerRolle: "lohn", titel: "DATEV-Export Vormonat", quelle: "zugewiesen",
  zugewiesenVon: "P-teamleiter", prioritaet: "wichtig",
  deadline: "2026-06-20T00:00:00.000Z", ...extra,
});

describe("R20 · A3 — LE CYCLE DE VIE D'UNE AUFGABE (creee, assignee, faite, verifiee)", () => {
  it("le cycle entier tient, et chaque pas laisse sa ligne au Verlauf (A13)", async () => {
    const t = await zugewiesen({ deadline: "2026-06-20T00:00:00.000Z" });
    expect(t.quelle).toBe("zugewiesen");
    expect(t.zugewiesenVon).toBe("P-teamleiter");
    expect(t.status, "une tache assignee part ouverte").toBe("offen");

    // Le porteur propose son organisation ; le demandeur l'accepte.
    await koordinationRepository.todoOrganisation({ id: t.id,
      organisationDeadline: "2026-06-18T00:00:00.000Z" });
    expect(todos()[0].organisationStatus).toBe("vorgeschlagen");
    await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    expect(todos()[0].organisationStatus).toBe("akzeptiert");

    // Faite, puis VERIFIEE — le dernier pas du Bloc 26.
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt", wer: "P-lohn" });
    await koordinationRepository.todoStatus({ id: t.id, status: "geprueft", wer: "P-teamleiter" });
    const fertig = todos()[0];
    expect(fertig.status).toBe("geprueft");
    expect(fertig.erledigtAm, "la date de fin est ecrite").toBeTruthy();
    // A13 : l'histoire de la tache est chainee, pas une photo.
    const verlauf = fertig.statusVerlauf || [];
    expect(verlauf.map((v) => v.von + "->" + v.nach))
      .toEqual(["offen->in_arbeit", "in_arbeit->erledigt", "erledigt->geprueft"]);
    for (const v of verlauf) expect(v.ts, "chaque pas est date").toBeTruthy();
    // Une tache VERIFIEE se compte quelque part : le cycle ne finit pas par un trou.
    const z = todoZusammenfassung(todos());
    expect(z.gesamt).toBe(1);
    expect(z.offen).toBe(0);
    expect(z.erledigt, "geprueft compte comme faite").toBe(1);
    expect(await aktionen(), "et le journal universel l'a vue naitre")
      .toContain("aufgabe_angelegt");
  });

  it("une correction de titre ne revoque PAS la delegation — corriger n'est pas defaire (A3, TEST 79)", async () => {
    const t = await zugewiesen({ deadline: "2026-06-20T00:00:00.000Z", status: "in_arbeit",
      organisationStatus: "akzeptiert", organisationDeadline: "2026-06-18T00:00:00.000Z" });
    const nach = await koordinationRepository.todoSpeichern({
      id: t.id, besitzerRolle: "lohn", titel: "DATEV-Export Vormonat (korrigiert)" });
    expect(nach.titel).toContain("korrigiert");
    expect(nach.quelle).toBe("zugewiesen");
    expect(nach.zugewiesenVon).toBe("P-teamleiter");
    expect(nach.status).toBe("in_arbeit");
    expect(nach.deadline).toBe("2026-06-20T00:00:00.000Z");
    expect(nach.organisationStatus).toBe("akzeptiert");
    // La tache est toujours sous l'oeil du delegant.
    expect(ueberwachung(todos()).length, "elle n'a pas quitte l'Ueberwachung").toBe(1);
  });
});

describe("R20 · A5 — LES BORDS", () => {
  it("UN OBJECTIF DEJA ATTEINT A LA CREATION : la porte l'accepte et le compte comme atteint", async () => {
    const z = await koordinationRepository.zielSpeichern({
      periode: "tag", datum: "2026-06-15", titel: "Bereits erledigt bei Anlage",
      rolle: "einsatzleiter", status: "erreicht" });
    expect(z.status, "l'etat declare a la creation est retenu").toBe("erreicht");
    const f = zielFortschritt(ziele());
    expect(f.erreicht).toBe(1);
    expect(f.offen, "il ne compte pas AUSSI comme ouvert").toBe(0);
    expect(f.quote, "et le taux d'atteinte le sait").toBe(100);
  });

  it("un statut de Ziel INCONNU est refuse aux DEUX portes — celle du jugement et celle de l'ecriture", async () => {
    await expect(koordinationRepository.zielSpeichern({
      periode: "tag", datum: "2026-06-15", titel: "Ziel", status: "bananen",
    })).rejects.toThrow(/Unbekannter Status/);
    expect(ziele().length, "et rien n'a ete ecrit au passage").toBe(0);

    const z = await koordinationRepository.zielSpeichern({
      periode: "tag", datum: "2026-06-15", titel: "Ziel" });
    await expect(koordinationRepository.zielStatus({ id: z.id, status: "bananen" }))
      .rejects.toThrow(/Unbekannter Status/);
    expect(ziele()[0].status, "l'objectif garde son etat").toBe("offen");
    // 04.09.2026 (19 h 55), WILFRID — le catalogue a grandi de deux etats, et
    // la porte du JUGEMENT n'en accepte pas trois d'entre eux de la meme
    // facon. `ZIEL_URTEIL` est ce que cette porte-ci accepte ; `gemeldet` a la
    // sienne (`zielRueckmelden`, l'Abteilung), et `unzureichend` exige de dire
    // ce qu'il faut completer. Le banc suit le catalogue du module, jamais une
    // liste privee — c'est la lecon d'origine de ce test.
    for (const s of ZIEL_URTEIL)
      await expect(koordinationRepository.zielStatus({ id: z.id, status: s,
        ...(s === "unzureichend" ? { nachbesserung: "Beleg fehlt" } : {}) })).resolves.toBeTruthy();
    await expect(koordinationRepository.zielStatus({ id: z.id, status: "gemeldet" }),
      "un poseur ne signe pas la Ruckmeldung a la place du service")
      .rejects.toThrow(/Rückmeldung/);
    await expect(koordinationRepository.zielStatus({ id: z.id, status: "unzureichend" }),
      "rendre un objectif sans dire quoi completer, c'est renvoyer a la devinette")
      .rejects.toThrow(/nachzubessern/);
  });

  it("le taux d'atteinte d'un lot VIDE ou entierement ouvert se DIT null — il ne s'invente pas a 0 %", () => {
    expect(zielFortschritt([]).quote).toBe(null);
    expect(zielFortschritt([{ status: "offen" }, { status: "offen" }]).quote,
      "rien de juge, donc aucun taux").toBe(null);
    expect(zielFortschritt(null).gesamt).toBe(0);
  });

  it("une Aufgabe SANS ECHEANCE n'est jamais en retard, et ne disparait pas pour autant", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "lohn", titel: "Ohne Frist" });
    expect(istUeberfaellig(todos()[0], new Date("2099-01-01")), "pas d'echeance, pas de retard").toBe(false);
    expect(todoZusammenfassung(todos()).offen, "mais elle reste ouverte et visible").toBe(1);
    expect(t.deadline).toBe(null);
  });

  it("supprimer une Aufgabe qui n'existe pas SE DIT — un succes annonce pour rien est un mensonge", async () => {
    await expect(koordinationRepository.todoLoeschen("P-unbekannt", "Aufgabe erledigt sich anders")).rejects.toThrow();
  });
});

describe("R20 · A6 — LA REPETITION : la double delegation", () => {
  it("assigner deux fois la MEME tache au meme service ne cree qu'une ligne d'Ueberwachung par tache", async () => {
    const t = await zugewiesen();
    // Le meme geste rejoue sur le MEME id : une mise a jour, pas une seconde tache.
    await koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "lohn",
      titel: "DATEV-Export Vormonat", quelle: "zugewiesen", zugewiesenVon: "P-teamleiter" });
    expect(todos().length, "UNE tache").toBe(1);
    expect(ueberwachung(todos()).length, "UNE ligne d'Ueberwachung").toBe(1);
  });

  it("proposer DEUX FOIS la meme organisation reste UN etat — et le journal ne double pas le fait", async () => {
    const t = await zugewiesen({ deadline: "2026-06-20T00:00:00.000Z" });
    await koordinationRepository.todoOrganisation({ id: t.id,
      organisationDeadline: "2026-06-18T00:00:00.000Z" });
    await koordinationRepository.todoOrganisation({ id: t.id,
      organisationDeadline: "2026-06-18T00:00:00.000Z" });
    const nach = todos()[0];
    expect(nach.organisationStatus).toBe("vorgeschlagen");
    expect(nach.organisationDeadline).toBe("2026-06-18T00:00:00.000Z");
    // Le statut ne monte qu'UNE fois : offen -> in_arbeit, pas deux.
    const spruenge = (nach.statusVerlauf || []).filter((v) => v.nach === "in_arbeit");
    expect(spruenge.length, "un seul saut de statut pour un seul fait").toBe(1);
  });

  it("re-declarer le MEME statut ne rallonge pas l'histoire de la tache", async () => {
    const t = await zugewiesen();
    await koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit", wer: "P-lohn" });
    await koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit", wer: "P-lohn" });
    const verlauf = todos()[0].statusVerlauf || [];
    const echte = verlauf.filter((v) => v.von !== v.nach);
    expect(echte.length, "un seul VRAI changement").toBe(1);
  });
});

describe("R20 · A12 — LE TEMPS : la tache en retard, l'objectif date", () => {
  it("le bord EXACT de l'echeance : a la seconde pile, pas encore en retard ; une seconde apres, oui", async () => {
    const frist = "2026-06-20T10:00:00.000Z";
    await zugewiesen({ deadline: frist });
    const t = todos()[0];
    expect(istUeberfaellig(t, new Date(frist)), "a la seconde pile : pas en retard").toBe(false);
    expect(istUeberfaellig(t, new Date(Date.parse(frist) + 1000)), "une seconde apres : en retard").toBe(true);
  });

  it("une tache FERMEE n'est plus jamais en retard — le retard est un etat des vivantes", async () => {
    const t = await zugewiesen({ deadline: "2020-01-01T00:00:00.000Z" });
    expect(istUeberfaellig(todos()[0], new Date()), "ouverte et depassee : en retard").toBe(true);
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt", wer: "P-lohn" });
    expect(istUeberfaellig(todos()[0], new Date()), "faite : plus en retard").toBe(false);
    expect(todoZusammenfassung(todos()).ueberfaellig).toBe(0);
  });

  it("un objectif porte SA periode et SA date — et un objectif sans date est refuse", async () => {
    await expect(koordinationRepository.zielSpeichern({ periode: "tag", titel: "Ohne Datum" }))
      .rejects.toThrow(/Datum/);
    await expect(koordinationRepository.zielSpeichern({ datum: "2026-06-15", titel: "Ohne Periode" }))
      .rejects.toThrow(/Periode/);
    const z = await koordinationRepository.zielSpeichern({
      periode: "woche", datum: "2026-06-15", titel: "Mit Datum" });
    expect(z.periode).toBe("woche");
    expect(z.datum).toBe("2026-06-15");
    expect(z.createdAt, "et sa naissance est datee").toBeTruthy();
  });
});

describe("R20 · A10 — LA DELEGATION D'UN PARTI", () => {
  it("supprimer une tache DELEGUEE previent le delegant et laisse une trace lisible — jamais un blanc", async () => {
    const t = await zugewiesen({ deadline: "2026-06-20T00:00:00.000Z" });
    await koordinationRepository.todoLoeschen(t.id, "Aufgabe erledigt sich anders");
    expect(todos().length).toBe(0);
    const weg = (await verlaufListe("koordination")).find((e) => e.aktion === "aufgabe_geloescht");
    expect(weg, "la suppression est nommee").toBeTruthy();
    expect(weg.details.zugewiesenVon, "et elle dit QUI perd sa ligne d'Ueberwachung").toBe("P-teamleiter");
    expect(weg.details.titel).toContain("DATEV");
    const { notificationsRepository } = await import("../../notifications/repository.js");
    const alle = JSON.stringify(await notificationsRepository.meldungenVomTyp(null));
    expect(alle, "le delegant est prevenu").toContain("P-teamleiter");
  });

  it("une tache prise POUR SOI-MEME n'a pas de delegant : sa suppression ne reveille personne", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "lohn", titel: "Fuer mich selbst", quelle: "selbst" });
    await koordinationRepository.todoLoeschen(t.id, "Aufgabe erledigt sich anders");
    const weg = (await verlaufListe("koordination")).find((e) => e.aktion === "aufgabe_geloescht");
    expect(weg.details.zugewiesenVon, "personne a prevenir, et c'est dit").toBe(null);
  });
});

describe("R20 · A14 — LE POIDS : une saison d'Aufgaben et d'objectifs", () => {
  it("cent-vingt Aufgaben et soixante objectifs : les tableaux restent vifs et JUSTES", async () => {
    const t0 = Date.now();
    const rollen = ["lohn", "einsatzleiter", "fuhrpark", "teamleiter"];
    for (let i = 0; i < 120; i++)
      await koordinationRepository.todoSpeichern({
        besitzerRolle: rollen[i % 4], titel: "Aufgabe " + i,
        quelle: i % 3 === 0 ? "zugewiesen" : "selbst",
        zugewiesenVon: i % 3 === 0 ? "P-teamleiter" : null,
        prioritaet: i % 7 === 0 ? "kritisch" : "wichtig",
        deadline: new Date(Date.UTC(2026, 5, 1 + (i % 28))).toISOString(),
        status: i % 5 === 0 ? "erledigt" : "offen",
      });
    for (let i = 0; i < 60; i++)
      await koordinationRepository.zielSpeichern({
        periode: i % 2 ? "tag" : "woche", datum: "2026-06-" + String(1 + (i % 28)).padStart(2, "0"),
        titel: "Ziel " + i, rolle: rollen[i % 4],
        status: i % 3 === 0 ? "erreicht" : (i % 3 === 1 ? "verfehlt" : "offen"),
      });
    const geschrieben = Date.now() - t0;

    expect(todos().length).toBe(120);
    expect(ziele().length).toBe(60);

    const t1 = Date.now();
    const z = todoZusammenfassung(todos(), new Date("2026-06-15T00:00:00.000Z"));
    const sortiert = todosSortiert(todos());
    const ue = ueberwachung(todos());
    const fristen = offeneFristen(todos());
    const tag = meinArbeitstag(todos(), new Date("2026-06-15T00:00:00.000Z"));
    const f = zielFortschritt(ziele());
    const gelesen = Date.now() - t1;

    // JUSTESSE d'abord — un tableau rapide et faux ne vaut rien.
    expect(z.gesamt).toBe(120);
    expect(z.erledigt, "24 taches sur 120 sont faites (i%5===0)").toBe(24);
    expect(z.offen + z.erledigt, "aucune tache ne tombe entre deux colonnes").toBe(120);
    expect(sortiert.length).toBe(120);
    expect(ue.length, "40 taches assignees (i%3===0)").toBe(40);
    // Chaque bac de « Fristen » porte le nom de ce qu'il contient, et les
    // quatre bacs se partagent EXACTEMENT les 40 taches assignees : aucune
    // ne se lit dans deux bacs, aucune ne tombe entre eux.
    const bacs = [fristen.zuBeantworten, fristen.laufend, fristen.erledigt, fristen.abgebrochen];
    expect(bacs.reduce((s, b) => s + b.length, 0)).toBe(40);
    expect(new Set(bacs.flat().map((t) => t.id)).size, "aucune tache dans deux bacs").toBe(40);
    expect(Array.isArray(tag.heute)).toBe(true);
    expect(f.gesamt).toBe(60);
    expect(f.erreicht + f.verfehlt + f.offen, "aucun objectif perdu").toBe(60);
    expect(f.quote).toBe(50);
    // Puis la vivacite : les tableaux sont des fonctions pures et lineaires.
    expect(gelesen, `lecture des six tableaux en ${gelesen} ms`).toBeLessThan(1500);
    expect(geschrieben, `180 ecritures serialisees en ${geschrieben} ms`).toBeLessThan(20000);
  }, 40000);
});

describe("R20 · TRANSVERSAL koordination — concurrence, integrite, panne, repetition", () => {
  it("CONCURRENCE — cinq ecritures lancees ensemble atterrissent toutes les cinq", async () => {
    await Promise.all(Array.from({ length: 5 }, (_, i) =>
      koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "Parallel " + i })));
    expect(todos().length).toBe(5);
    expect(new Set(todos().map((t) => t.id)).size, "cinq identites distinctes").toBe(5);
  });

  it("CONCURRENCE — deux mains changent le statut de la MEME tache ensemble : UN etat, une histoire coherente", async () => {
    const t = await zugewiesen();
    await Promise.all([
      koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit", wer: "P-lohn" }),
      // 29.09.2026 — D2 : un blocage porte son motif (concept update 8).
      koordinationRepository.todoStatus({ id: t.id, status: "blockiert", wer: "P-teamleiter",
        blockGrund: "Wartet auf die Freigabe." }),
    ]);
    const nach = todos()[0];
    expect(["in_arbeit", "blockiert"], "un etat REEL, pas un melange").toContain(nach.status);
    const verlauf = nach.statusVerlauf || [];
    expect(verlauf.length, "deux gestes, deux lignes").toBe(2);
    expect(verlauf[verlauf.length - 1].nach, "la derniere ligne dit l'etat courant").toBe(nach.status);
    // La chaine se tient bout a bout : le `nach` de l'une est le `von` de la suivante.
    for (let i = 1; i < verlauf.length; i++)
      expect(verlauf[i].von, "l'histoire est chainee, pas empilee").toBe(verlauf[i - 1].nach);
  });

  it("INTEGRITE — un statut hors catalogue est refuse aux deux portes, naissance comprise", async () => {
    await expect(koordinationRepository.todoSpeichern({
      besitzerRolle: "lohn", titel: "Mit Quatsch-Status", status: "quatsch",
    })).rejects.toThrow();
    expect(todos().length, "elle n'existe pas — donc elle n'est nulle part, et c'est juste").toBe(0);
    const t = await zugewiesen();
    await expect(koordinationRepository.todoStatus({ id: t.id, status: "quatsch" })).rejects.toThrow();
    expect(todos()[0].status).toBe("offen");
    // Le catalogue est celui du module, pas une liste privee du banc.
    // 04.09.2026 (20 h 00), WILFRID — « le meme cycle de suivi » : le neuvieme
    // statut, `unzureichend`, ne s'ecrit pas sans ce qu'il y a a completer.
    // La porte l'accepte comme les huit autres, mais motive.
    // 29.09.2026 — D2 : `blockiert` rejoint `unzureichend` du côté des pas
    // qui EXIGENT leur motif (concept update 8). Le catalogue reste celui du
    // module ; ce banc nomme simplement ce que la porte demande.
    // 27.10.2026 R3.3 Inhaber-Entscheid : geprüft, storniert et verworfen
    // sont des états FINAUX — on n'en sort que par le Wiederöffnen (motif,
    // GF/Administrator). La boucle passe donc chaque état final, puis rouvre
    // la tâche comme GF avec motif avant le suivant : la porte accepte
    // toujours les neuf statuts du catalogue, aucun n'est retiré.
    const ENDE = ["geprueft", "storniert", "verworfen"];
    for (const s of TODO_STATUS) {
      await expect(koordinationRepository.todoStatus({ id: t.id, status: s,
        ...(s === "unzureichend" ? { nachbesserung: "Foto fehlt" } : {}),
        ...(s === "blockiert" ? { blockGrund: "Material fehlt" } : {}) })).resolves.toBeTruthy();
      if (ENDE.includes(s))
        await expect(koordinationRepository.todoStatus({ id: t.id, status: "offen",
          rolle: "chefin", grund: "Banc : wieder öffnen" })).resolves.toBeTruthy();
    }
    await expect(koordinationRepository.todoStatus({ id: t.id, status: "unzureichend" }))
      .rejects.toThrow(/nachzubessern/);
  });

  it("PANNE — une Aufgabe refusee a la validation ne laisse RIEN derriere elle", async () => {
    await expect(koordinationRepository.todoSpeichern({ besitzerRolle: "lohn", titel: "   " }))
      .rejects.toThrow(/Titel/);
    await expect(koordinationRepository.todoSpeichern({ titel: "Ohne Empfaenger" })).rejects.toThrow();
    expect(todos().length, "aucune tache a moitie nee").toBe(0);
    expect(await aktionen(), "et le journal ne raconte pas un acte qui n'a pas eu lieu")
      .not.toContain("aufgabe_angelegt");
  });

  it("PANNE — un geste sur une tache disparue se DIT, il ne fait pas semblant", async () => {
    for (const g of [
      () => koordinationRepository.todoStatus({ id: "P-weg", status: "erledigt" }),
      () => koordinationRepository.todoOrganisation({ id: "P-weg" }),
      () => koordinationRepository.todoOrganisationAkzeptieren({ id: "P-weg" }),
      () => koordinationRepository.todoLoeschen("P-weg", "Aufgabe erledigt sich anders"),
    ]) await expect(g()).rejects.toThrow();
    await expect(koordinationRepository.zielStatus({ id: "P-weg", status: "erreicht" }))
      .rejects.toThrow(/nicht gefunden/);
  });

  it("REPETITION — le meme objectif reformule reste UN objectif, et sa reformulation se relit", async () => {
    const z = await koordinationRepository.zielSpeichern({
      periode: "woche", datum: "2026-06-15", titel: "Umsatz 120k", rolle: "gf" });
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht", wer: "P-gf" });
    await koordinationRepository.zielSpeichern({
      id: z.id, periode: "woche", datum: "2026-06-15", titel: "Umsatz 125k" });
    expect(ziele().length, "UN objectif").toBe(1);
    expect(ziele()[0].status, "et le jugement porte tient").toBe("erreicht");
    const log = (await verlaufListe("koordination")).find((e) => e.aktion === "ziel_geaendert");
    expect(log.vorher, "ancien titre").toBe("Umsatz 120k");
    expect(log.nachher, "nouveau titre").toBe("Umsatz 125k");
    expect(log.details.status, "et l'etat qu'il porte apres coup").toBe("erreicht");
  });
});
