// ============================================================
//  KOORDINATION · LES SIX ECRITURES QUI NE LAISSAIENT RIEN DERRIERE ELLES.
//
//  CE QUI L'A FAIT NAITRE. La garde n°158 (src/__tests__/n158-kein-akt-ohne-
//  spur.test.js) tolerait encore, sous le nom BEKANNT, HUIT methodes du
//  module qui ecrivent (`sSet`) sans appeler le journal universel. Le TEST 5
//  du 15.08 avait pourtant mesure le premier de ces silences en toutes
//  lettres, dans la colonne MUET : « Aufgaben · Aufgabe hinzugefuegt ».
//  Dix-neuf jours plus tard il etait toujours la.
//
//  Le module tracait la FIN des histoires et jamais leur DEBUT :
//    todoLoeschen  · la delegation detruite -> tracee (RENVOI #13)
//    todoStatus    · le statut qui bouge    -> trace (A13)
//    zielStatus    · atteint / manque       -> trace (A13)
//    zielLoeschen / berichtLoeschen         -> traces (A10)
//  …mais `todoSpeichern`, `todoOrganisation`, `todoOrganisationAkzeptieren`,
//  `todoNachricht`, `zielSpeichern` et `berichtSpeichern` — assigner,
//  s'engager sur une echeance, l'accepter, se parler, fixer une cible,
//  rendre un rapport — n'ecrivaient rien. Un Verlauf ou l'on lit la
//  suppression d'une delegation dont la creation n'existe pas n'explique
//  rien ; c'est le n°158 mot pour mot : « une ecriture qui ne laisse rien
//  derriere elle n'a pas eu lieu ».
//
//  03.09.2026 — LE PROPRIÉTAIRE : « corrige tout ». Les six portes ecrivent
//  desormais au journal universel, apres l'ecriture reussie, jamais avant.
//
//  Ce banc ne lit PAS le texte des sources : il joue le repository sur le
//  backend kv en memoire, puis relit par `verlaufListe`, le lecteur REEL de
//  l'ecran Verlauf.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { koordinationRepository } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});

const spuren = async (aktion, ref = null) =>
  (await verlaufListe("koordination"))
    .filter((e) => e.aktion === aktion && (ref == null || e.ref === ref));

const aufgabe = (extra = {}) => koordinationRepository.todoSpeichern({
  besitzerRolle: "fuhrpark", titel: "Sprinter aus der Werkstatt zurueckholen",
  quelle: "zugewiesen", zugewiesenVon: "teamleiter", deadline: "2026-09-18",
  prioritaet: "wichtig", ...extra,
});

// ------------------------------------------------------------
//  1) todoSpeichern — la NAISSANCE et la CORRECTION d'une tache.
// ------------------------------------------------------------
describe("KOORDINATION · todoSpeichern ecrit au Verlauf", () => {
  it("une tache assignee s'inscrit a sa creation, avec a qui / par qui / pour quand", async () => {
    const t = await aufgabe();
    const [e, ...rest] = await spuren("aufgabe_angelegt", t.id);
    expect(e, "la creation d'une Aufgabe n'atteint pas le Verlauf").toBeTruthy();
    expect(rest, "la creation est ecrite deux fois").toEqual([]);
    // Cahier §1 : QUAND, QUI (la personne de la session, n°159), et le rele.
    expect(e.ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
    expect(e.akteur).toBe("le propriétaire");
    expect(e.rolle).toBe("Administrator");
    expect(e.vorher, "rien n'existait avant une creation").toBeNull();
    expect(e.nachher).toBe("Sprinter aus der Werkstatt zurueckholen");
    expect(e.details.besitzerRolle).toBe("fuhrpark");
    expect(e.details.zugewiesenVon).toBe("teamleiter");
    expect(e.details.deadline).toBe("2026-09-18");
    expect(e.details.status).toBe("offen");
  });

  it("une correction de titre s'inscrit sous un AUTRE verbe, ancien -> nouveau", async () => {
    const t = await aufgabe();
    await koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "fuhrpark",
      titel: "Sprinter aus der Werkstatt abholen" });
    const [g] = await spuren("aufgabe_geaendert", t.id);
    expect(g, "l'edition d'une Aufgabe reste muette").toBeTruthy();
    expect(g.vorher).toBe("Sprinter aus der Werkstatt zurueckholen");
    expect(g.nachher).toBe("Sprinter aus der Werkstatt abholen");
    // Une edition n'est pas une creation : le Verlauf ne fait pas renaitre la tache.
    expect(await spuren("aufgabe_angelegt", t.id)).toHaveLength(1);
  });

  it("une edition qui RECULE le statut le dit — sans qu'on rouvre la tache", async () => {
    const t = await aufgabe();
    await koordinationRepository.todoStatus({ id: t.id, status: "in_arbeit", wer: "Anna" });
    await koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "fuhrpark",
      titel: "Sprinter aus der Werkstatt zurueckholen", status: "offen" });
    const [g] = await spuren("aufgabe_geaendert", t.id);
    expect(g.details.statusVorher, "le statut d'avant l'edition manque").toBe("in_arbeit");
    expect(g.details.status).toBe("offen");
  });
});

// ------------------------------------------------------------
//  2) todoOrganisation — le porteur ENGAGE une echeance.
// ------------------------------------------------------------
describe("KOORDINATION · todoOrganisation ecrit au Verlauf", () => {
  it("la proposition nomme la Frist promise, et le statut qui bouge dans la foulee", async () => {
    const t = await aufgabe();
    await koordinationRepository.todoOrganisation({ id: t.id,
      organisationDeadline: "2026-09-16", wer: "Anna" });
    const [e] = await spuren("aufgabe_organisation_vorgeschlagen", t.id);
    expect(e, "la proposition d'organisation reste muette").toBeTruthy();
    expect(e.akteur, "le porteur qui s'engage n'est pas nomme").toBe("Anna");
    expect(e.vorher, "aucune organisation n'existait avant").toBeNull();
    expect(e.nachher).toBe("vorgeschlagen");
    expect(e.details.organisationDeadline).toBe("2026-09-16");
    expect(e.details.zugewiesenVon).toBe("teamleiter");
    // offen -> in_arbeit : deux entrees du Verlauf ne doivent pas se contredire.
    expect(e.details.statusVorher).toBe("offen");
    expect(e.details.statusNachher).toBe("in_arbeit");
  });

  it("une re-proposition REFUSEE (Q34) n'ecrit rien : l'action n'a pas eu lieu", async () => {
    const t = await aufgabe();
    await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-09-16", wer: "Anna" });
    await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    await expect(koordinationRepository.todoOrganisation({ id: t.id,
      organisationDeadline: "2026-09-30", wer: "Anna" })).rejects.toThrow();
    expect(await spuren("aufgabe_organisation_vorgeschlagen", t.id)).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  3) todoOrganisationAkzeptieren — la Frist devient opposable.
// ------------------------------------------------------------
describe("KOORDINATION · todoOrganisationAkzeptieren ecrit au Verlauf", () => {
  it("l'acceptation nomme l'echeance qu'elle rend opposable, ancien -> nouveau", async () => {
    const t = await aufgabe();
    await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-09-16", wer: "Anna" });
    await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    const [e] = await spuren("aufgabe_organisation_akzeptiert", t.id);
    expect(e, "l'acceptation de l'organisation reste muette").toBeTruthy();
    expect(e.akteur).toBe("le propriétaire");
    expect(e.vorher).toBe("vorgeschlagen");
    expect(e.nachher).toBe("akzeptiert");
    expect(e.details.organisationDeadline).toBe("2026-09-16");
    expect(e.details.akzeptiertAm).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("A6 — le double-clic ne ré-ecrit rien : le meme fait, UNE entree", async () => {
    const t = await aufgabe();
    await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-09-16", wer: "Anna" });
    await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    expect(await spuren("aufgabe_organisation_akzeptiert", t.id)).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  4) todoNachricht — le seul canal de l'UEberwachung.
// ------------------------------------------------------------
describe("KOORDINATION · todoNachricht ecrit au Verlauf", () => {
  it("le message cite son debut et nomme son auteur ; le fil est compte", async () => {
    const t = await aufgabe();
    await koordinationRepository.todoNachricht({ id: t.id, von: "Anna",
      text: "Bitte bis Mittwoch, sonst faellt die Montage aus." });
    const [e] = await spuren("aufgabe_nachricht_gesendet", t.id);
    expect(e, "le fil de la delegation reste muet").toBeTruthy();
    expect(e.akteur).toBe("Anna");
    expect(e.vorher, "un message n'a pas d'« avant »").toBeNull();
    expect(e.nachher).toBe("Bitte bis Mittwoch, sonst faellt die Montage aus.");
    expect(e.details.von).toBe("Anna");
    expect(e.details.anzahl).toBe(1);
    expect(e.details.zeichen).toBe("Bitte bis Mittwoch, sonst faellt die Montage aus.".length);
    expect(e.details.nachrichtId).toBeTruthy();
  });

  it("n°159 — `von` est parfois un ROLE (TodoEcke envoie `wer.rolle`) : il ne prend pas la colonne « qui »", async () => {
    const t = await aufgabe();
    // Le coin todo passe `von: wer.rolle` ; le Teamleiter passe une personne.
    // Un role dans la case « qui a agi » ferait disparaitre la question meme
    // pour laquelle un journal existe (defaut n°159) : la personne de la
    // SESSION reprend la colonne, et le role reste dans `details.von`.
    await koordinationRepository.todoNachricht({ id: t.id, von: "teamleiter", text: "Bis Mittwoch." });
    const [e] = await spuren("aufgabe_nachricht_gesendet", t.id);
    expect(e.akteur, "un role a pris la place de la personne").toBe("le propriétaire");
    expect(e.details.von, "…et le role expediteur est perdu").toBe("teamleiter");
  });

  it("le journal CITE, il ne recopie pas : un long message est tronque a 120 signes", async () => {
    const t = await aufgabe();
    const lang = "A".repeat(400);
    await koordinationRepository.todoNachricht({ id: t.id, von: "teamleiter", text: lang });
    const [e] = await spuren("aufgabe_nachricht_gesendet", t.id);
    expect(e.nachher).toHaveLength(118);          // 117 signes + l'ellipse
    expect(e.nachher.endsWith("…")).toBe(true);
    expect(e.details.zeichen, "la longueur reelle est perdue").toBe(400);
    // Le texte ENTIER reste dans la tache : le journal en cite, il ne remplace pas.
    const nach = (await koordinationRepository.uebersicht()).todos.find((x) => x.id === t.id);
    expect(nach.nachrichten.at(-1).text).toBe(lang);
  });

  it("un message VIDE est refuse et n'ecrit aucune ligne", async () => {
    const t = await aufgabe();
    await expect(koordinationRepository.todoNachricht({ id: t.id, von: "teamleiter", text: "   " }))
      .rejects.toThrow();
    expect(await spuren("aufgabe_nachricht_gesendet", t.id)).toEqual([]);
  });
});

// ------------------------------------------------------------
//  5) zielSpeichern — ce qui fut VISE, avant d'etre juge.
// ------------------------------------------------------------
describe("KOORDINATION · zielSpeichern ecrit au Verlauf", () => {
  it("la POSE de l'objectif dit la periode et l'Abteilung visee", async () => {
    const z = await koordinationRepository.zielSpeichern({ periode: "woche",
      datum: "2026-09-01", rolle: "fuhrpark", titel: "TUEV-Quote 100 % in dieser Woche" });
    const [e] = await spuren("ziel_angelegt", z.id);
    expect(e, "la creation d'un Ziel n'atteint pas le Verlauf").toBeTruthy();
    expect(e.akteur).toBe("le propriétaire");
    expect(e.vorher).toBeNull();
    expect(e.nachher).toBe("TUEV-Quote 100 % in dieser Woche");
    // Le tort repare chez `zielLoeschen` ne revient pas : on nomme les champs
    // QUE le Ziel porte (periode / datum / rolle), jamais abteilung / frist.
    expect(e.details.periode).toBe("woche");
    expect(e.details.datum).toBe("2026-09-01");
    expect(e.details.rolle).toBe("fuhrpark");
    expect(e.details.status).toBe("offen");
  });

  it("une cible REECRITE apres coup se relit : ancien -> nouveau titre", async () => {
    const z = await koordinationRepository.zielSpeichern({ periode: "woche",
      datum: "2026-09-01", rolle: "fuhrpark", titel: "TUEV-Quote 100 % in dieser Woche" });
    await koordinationRepository.zielSpeichern({ id: z.id, periode: "woche",
      datum: "2026-09-01", rolle: "fuhrpark", titel: "TUEV-Quote 80 % in dieser Woche" });
    const [g] = await spuren("ziel_geaendert", z.id);
    expect(g, "la reformulation d'un objectif reste muette").toBeTruthy();
    expect(g.vorher).toBe("TUEV-Quote 100 % in dieser Woche");
    expect(g.nachher).toBe("TUEV-Quote 80 % in dieser Woche");
    expect(await spuren("ziel_angelegt", z.id)).toHaveLength(1);
  });
});

// ------------------------------------------------------------
//  6) berichtSpeichern — le rapport, et la serie statistique.
// ------------------------------------------------------------
describe("KOORDINATION · berichtSpeichern ecrit au Verlauf", () => {
  it("le depot d'un rapport nomme son autrice, son Abteilung et COMBIEN de Kennzahlen", async () => {
    const b = await koordinationRepository.berichtSpeichern({ abteilung: "fuhrpark",
      titel: "Wochenbericht Fuhrpark KW 36", text: "Zwei Pannen, eine Werkstatt.",
      kennzahlen: { pannen: 2, kosten: 480, km: 3100 },
      periode: "woche", datum: "2026-09-01", autor: "Anna" });
    const [e] = await spuren("bericht_erstellt", b.id);
    expect(e, "le depot d'un Bericht n'atteint pas le Verlauf").toBeTruthy();
    expect(e.akteur, "l'autrice du rapport n'est pas nommee").toBe("Anna");
    expect(e.vorher).toBeNull();
    expect(e.nachher).toBe("Wochenbericht Fuhrpark KW 36");
    expect(e.details.abteilung).toBe("fuhrpark");
    expect(e.details.periode).toBe("woche");
    expect(e.details.datum).toBe("2026-09-01");
    expect(e.details.kennzahlen, "le journal compte les chiffres joints").toBe(3);
  });

  it("un rapport REECRIT une fois la semaine close laisse sa propre ligne", async () => {
    const b = await koordinationRepository.berichtSpeichern({ abteilung: "fuhrpark",
      titel: "Wochenbericht Fuhrpark KW 36", kennzahlen: { pannen: 2 },
      periode: "woche", datum: "2026-09-01", autor: "Anna" });
    await koordinationRepository.berichtSpeichern({ id: b.id, abteilung: "fuhrpark",
      titel: "Wochenbericht Fuhrpark KW 36 (korrigiert)", kennzahlen: { pannen: 3, kosten: 90 },
      periode: "woche", datum: "2026-09-01", autor: "Anna" });
    const [g] = await spuren("bericht_geaendert", b.id);
    expect(g, "la correction d'un Bericht reste muette").toBeTruthy();
    expect(g.vorher).toBe("Wochenbericht Fuhrpark KW 36");
    expect(g.nachher).toBe("Wochenbericht Fuhrpark KW 36 (korrigiert)");
    expect(g.details.kennzahlen).toBe(2);
    expect(await spuren("bericht_erstellt", b.id)).toHaveLength(1);
  });

  it("un rapport sans Kennzahlen le dit par un zero, pas par un trou", async () => {
    const b = await koordinationRepository.berichtSpeichern({ abteilung: "fuhrpark",
      titel: "Wochenbericht ohne Zahlen", periode: "woche", datum: "2026-09-01" });
    const [e] = await spuren("bericht_erstellt", b.id);
    expect(e.details.kennzahlen).toBe(0);
  });
});

// ------------------------------------------------------------
//  LA REGLE, tenue sur TOUT le module : aucune des six portes ne peut
//  redevenir muette (le pendant local de la clause ⑦ du n°158).
// ------------------------------------------------------------
describe("KOORDINATION · la dette des ecritures muettes est videe", () => {
  it("les six actes traces ce 03.09 ecrivent bien, chacun UNE fois, dans une meme session", async () => {
    const t = await aufgabe();
    await koordinationRepository.todoSpeichern({ id: t.id, besitzerRolle: "fuhrpark", titel: "Sprinter abholen" });
    await koordinationRepository.todoOrganisation({ id: t.id, organisationDeadline: "2026-09-16", wer: "Anna" });
    await koordinationRepository.todoOrganisationAkzeptieren({ id: t.id });
    await koordinationRepository.todoNachricht({ id: t.id, von: "teamleiter", text: "Danke." });
    const z = await koordinationRepository.zielSpeichern({ periode: "tag", datum: "2026-09-03", titel: "Null Pannen" });
    const b = await koordinationRepository.berichtSpeichern({ abteilung: "fuhrpark", titel: "Tagesbericht" });

    const log = await verlaufListe("koordination");
    const erwartet = {
      aufgabe_angelegt: t.id, aufgabe_geaendert: t.id,
      aufgabe_organisation_vorgeschlagen: t.id, aufgabe_organisation_akzeptiert: t.id,
      aufgabe_nachricht_gesendet: t.id, ziel_angelegt: z.id, bericht_erstellt: b.id,
    };
    for (const [aktion, ref] of Object.entries(erwartet)) {
      const treffer = log.filter((e) => e.aktion === aktion && e.ref === ref);
      expect(treffer, `« ${aktion} » manque ou est ecrite ${treffer.length} fois`).toHaveLength(1);
      // Cahier §1 : chaque entree est datee, signee, et ancree sur son objet.
      expect(treffer[0].ts).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(treffer[0].akteur).toBeTruthy();
      expect(treffer[0].domaene).toBe("koordination");
      expect(treffer[0].ref).toBe(ref);
    }
  });

  it("la trace vient APRES l'ecriture : une action REFUSEE ne laisse aucune ligne", async () => {
    // Titre vide -> `todoFehler` refuse avant tout `sSet`.
    await expect(koordinationRepository.todoSpeichern({ besitzerRolle: "fuhrpark", titel: "  " }))
      .rejects.toThrow();
    // Ziel sans periode, Bericht sans Abteilung : memes portes, memes refus.
    await expect(koordinationRepository.zielSpeichern({ titel: "Ohne Periode", datum: "2026-09-03" }))
      .rejects.toThrow();
    await expect(koordinationRepository.berichtSpeichern({ titel: "Ohne Abteilung" }))
      .rejects.toThrow();
    expect(await verlaufListe("koordination"), "une action refusee a laisse une trace").toEqual([]);
  });
});
