// ============================================================
//  04.09.2026 (20 h 00), ordre de WILFRID : « Ça doit être pareil quand une
//  Aufgabe est donnée : le même cycle de suivi. Si ce n'est pas encore le cas,
//  modifie. » — extension, cinq minutes plus tard, de l'ordre de 19 h 55 sur
//  les Ziele (banc voisin : agenten-ziel-rueckmeldung-pruefung.test.js).
//
//  LE TORT MESURÉ AVANT CONSTRUCTION. Le cycle des Aufgaben avait DEUX temps
//  sur trois, et les deux qu'il avait étaient MUETS d'un côté :
//   · le porteur passait la tâche « erledigt » — et celui qui la lui avait
//     donnée ne l'apprenait PAS. Toutes les cloches de la délégation partaient
//     dans un seul sens (assigner, proposer, accepter, supprimer) ; la seule
//     qui aurait dit « c'est fait » n'existait pas. Le demandeur devait
//     rouvrir son écran au hasard.
//   · la Leitung pouvait clore (`geprueft`) ou ROUVRIR (`offen`) — jamais
//     dire « ce n'est pas suffisant, voilà ce qui reste ». « Wieder öffnen »
//     efface la Rückmeldung sans un mot de motif : le porteur retrouvait sa
//     tâche ouverte sans savoir pourquoi, ni quoi compléter.
//
//  CE QUE CE BANC ÉPINGLE, pour les QUATORZE rôles de `KOORD_ROLLEN` :
//    ① `erledigt` EST la Rückmeldung — cloche REMONTANTE vers celui qui a
//      donné la tâche (`aufgabe:<id>:rueckmeldung`), à son écran à lui ;
//    ② les REFUS : un service tiers ne rend pas compte à la place d'un autre,
//      et qui n'a pas donné la tâche ne la prüft pas ;
//    ③ `unzureichend` : neuvième statut, texte OBLIGATOIRE, cloche vers
//      l'Abteilung porteuse (`aufgabe:<id>:<rolle>:status`), verbe propre au
//      Verlauf (`aufgabe_unzureichend`) ;
//    ④ la BOUCLE : depuis `unzureichend`, la porteuse remelde, et ainsi de
//      suite jusqu'à `geprueft` — qui se dit, lui aussi, à l'Abteilung ;
//    ⑤ les COMPTEURS : `unzureichend` n'est ni fini ni abandonné — il est
//      OUVERT, il trie en tête et il redevient überfällig ;
//    ⑥ les DEUX ÉCRANS, rendus : la consigne sous les yeux du porteur
//      (`AufgabeKarte`), les deux réponses sous ceux du poseur
//      (`AufgabeZeile`).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { frageHostSetzen, _frageZuruecksetzen } from "../../../lib/frage.js";
import { DISPO_ALLOW } from "../../../lib/roles.js";
import { koordinationRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { aufgabeRueckmeldungNotif, aufgabeUrteilNotif, aufgabePruefView, ZIEL_VIEW }
  from "../../notifications/ereignisse.js";
import {
  KOORD_ROLLEN, TODO_STATUS, statusInfo, todoZusammenfassung, istUeberfaellig,
  todosSortiert, aufgabePoseur, darfAufgabeMelden, darfAufgabePruefen,
} from "../logic.js";
import { AufgabeZeile, aufgabeUnzureichendFrage } from "../components/TeamleiterBereich.jsx";
import { AufgabeKarte } from "../../todo/components/TodoEcke.jsx";

const POSEUR = "teamleiter";
const NOW = new Date("2026-09-04T09:00:00.000Z");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  _frageZuruecksetzen();
  setVerlaufAkteur({ name: "Wilfrid Nya", rolle: "Administrator" });
});
afterEach(() => { _frageZuruecksetzen(); });

const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
// 30.10.2026 · QCM K23.9 — une tâche confiée à un AUTRE service porte
// désormais un Termin (`todoFehler`). La fabrique le pose : ce banc mesure la
// Rückmeldung et la Prüfung, pas l'absence d'échéance.
const geben = (rolle, extra = {}) => koordinationRepository.todoSpeichern({
  besitzerRolle: rolle, titel: `Aufgabe für ${rolle}`, deadline: "2026-11-20T00:00:00.000Z",
  beschreibung: "Was zu tun ist.", quelle: "zugewiesen", zugewiesenVon: POSEUR, ...extra,
});
const fremd = (rolle) => (rolle === "lohn" || rolle === POSEUR ? "material" : "lohn");
const spuren = async (aktion, ref) =>
  (await verlaufListe("koordination")).filter((e) => e.aktion === aktion && e.ref === ref);
const holen = async (id) =>
  (await koordinationRepository.uebersicht()).todos.find((t) => t.id === id);

// ============================================================
//  ⓪ QUI A DONNÉ LA TÂCHE — un champ qui existait déjà, réutilisé
// ============================================================
describe("⓪ `aufgabePoseur` — on ne fabrique pas un second champ", () => {
  it("le délégant du cycle Organisation EST le poseur (champ du 18.07)", async () => {
    const t = await geben("kraftstoff");
    expect(t.zugewiesenVon).toBe(POSEUR);
    expect(aufgabePoseur(t)).toBe(POSEUR);
  });

  it("`gesetztVon`, quand un écran le nomme, passe devant", () => {
    expect(aufgabePoseur({ gesetztVon: "chefin", zugewiesenVon: "teamleiter" })).toBe("chefin");
  });

  it("une tâche DÉLÉGUÉE d'avant ce soir n'est pas orpheline", () => {
    expect(aufgabePoseur({ quelle: "zugewiesen" }), "le repli est le Teamleiter").toBe("teamleiter");
  });

  it("une tâche PRISE POUR SOI n'a pas de poseur — personne à réveiller", () => {
    expect(aufgabePoseur({ quelle: "selbst", besitzerRolle: "lohn" })).toBe(null);
    expect(aufgabePoseur({ quelle: "auto_vorschlag", besitzerRolle: "lohn" })).toBe(null);
  });

  it("une tâche « selbst » rendue erledigt ne sonne nulle part", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerRolle: "material", titel: "Eigene Aufgabe", quelle: "selbst" });
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt", rolle: "material" });
    for (const r of KOORD_ROLLEN) {
      expect((await glockeDispo(r)).filter((n) => String(n.id || "").startsWith(`aufgabe:${t.id}:`)),
        `« ${r} » reçoit l'écho d'une tâche que personne ne lui a donnée`).toEqual([]);
    }
  });
});

// ============================================================
//  ① → ④  LE CYCLE ENTIER, POUR CHAQUE ABTEILUNG
// ============================================================
describe("① Le cycle complet, Abteilung par Abteilung", () => {
  it.each(KOORD_ROLLEN)("« %s » : erledigt → refus d'un tiers → unzureichend → erledigt → geprüft",
    async (rolle) => {
      const t = await geben(rolle);
      const andere = fremd(rolle);

      // — ① LA RÜCKMELDUNG ————————————————————————————————
      const gemeldet = await koordinationRepository.todoStatus({
        id: t.id, status: "erledigt", wer: "Wilfrid Nya", rolle });
      expect(gemeldet.status).toBe("erledigt");
      expect(gemeldet.erledigtAm, "une tâche finie porte sa date").toBeTruthy();

      const auf = (await glockeDispo(POSEUR)).find((n) => n.id === `aufgabe:${t.id}:rueckmeldung`);
      expect(auf, `celui qui a donné la tâche à « ${rolle} » ne sait pas qu'elle est finie`).toBeTruthy();
      expect(auf.an).toBe("dispo:" + POSEUR);
      expect(auf.typ).toBe("aufgabe_rueckmeldung");
      expect(auf.text).toContain("Rückmeldung");
      expect(auf.text).toContain(`Aufgabe für ${rolle}`);
      expect(auf.text).toContain("bitte prüfen");
      expect(auf.text).toContain(`Abteilung ${rolle}`);
      expect(auf.ziel).toEqual({ view: "todosall" });
      expect(DISPO_ALLOW[POSEUR], "le clic mène à un écran que le poseur possède")
        .toContain("todosall");

      // — ② LES DEUX REFUS ————————————————————————————————
      await expect(koordinationRepository.todoStatus({ id: t.id, status: "erledigt",
        rolle: andere }), `« ${andere} » rend compte à la place de « ${rolle} »`)
        .rejects.toThrow(/Nur die zuständige Abteilung/);
      await expect(koordinationRepository.todoStatus({ id: t.id, status: "geprueft",
        rolle: andere }), `« ${andere} » clôt une tâche qu'il n'a pas donnée`)
        .rejects.toThrow(/Nur wer die Aufgabe gegeben hat/);
      expect((await holen(t.id)).status, "un refus ne laisse pas la moitié d'une écriture")
        .toBe("erledigt");

      // — ③ « UNZUREICHEND », AVEC CE QUI RESTE À FAIRE ————————
      await expect(koordinationRepository.todoStatus({ id: t.id, status: "unzureichend",
        wer: "Wilfrid Nya", rolle: POSEUR })).rejects.toThrow(/nachzubessern/);
      const zurueck = await koordinationRepository.todoStatus({ id: t.id, status: "unzureichend",
        wer: "Wilfrid Nya", rolle: POSEUR, nachbesserung: "Das Foto des Belegs fehlt." });
      expect(zurueck.status).toBe("unzureichend");
      expect(zurueck.nachbesserung).toBe("Das Foto des Belegs fehlt.");

      const urteil = (await glockeDispo(rolle)).find((n) => n.id === `aufgabe:${t.id}:${rolle}:status`);
      expect(urteil, `« ${rolle} » ne sait pas que sa tâche lui revient`).toBeTruthy();
      expect(urteil.typ).toBe("aufgabe_unzureichend");
      expect(urteil.text).toContain("unzureichend");
      expect(urteil.text).toContain("nachzubessern: Das Foto des Belegs fehlt.");
      expect(urteil.ziel).toEqual({ view: ZIEL_VIEW });
      expect((await glockeDispo(POSEUR)).find((n) => n.id === `aufgabe:${t.id}:rueckmeldung`),
        "la question à laquelle le poseur vient de répondre attend encore").toBeFalsy();

      const [uz] = await spuren("aufgabe_unzureichend", t.id);
      expect(uz, "un renvoi motivé sans trace").toBeTruthy();
      expect(uz.vorher).toBe("erledigt");
      expect(uz.nachher).toBe("unzureichend");
      expect(uz.grund).toBe("Das Foto des Belegs fehlt.");
      expect(uz.details.gesetztVon).toBe(POSEUR);
      // L'histoire LOCALE de la tâche la connaît aussi (Bloc 26).
      const letzte = zurueck.statusVerlauf[zurueck.statusVerlauf.length - 1];
      expect(letzte.von).toBe("erledigt");
      expect(letzte.nach).toBe("unzureichend");

      // — ④ LA BOUCLE, PUIS L'ENDABNAHME ————————————————————
      const zweite = await koordinationRepository.todoStatus({ id: t.id, status: "erledigt",
        wer: "Wilfrid Nya", rolle });
      expect(zweite.status).toBe("erledigt");
      expect(zweite.nachbesserung, "la consigne remplie ne reste pas sous les yeux").toBeNull();
      const wieder = (await glockeDispo(POSEUR)).filter((n) => n.id === `aufgabe:${t.id}:rueckmeldung`);
      expect(wieder, "deux courriers pour une seule question").toHaveLength(1);

      const fertig = await koordinationRepository.todoStatus({ id: t.id, status: "geprueft",
        wer: "Wilfrid Nya", rolle: POSEUR });
      expect(fertig.status).toBe("geprueft");
      expect(fertig.geprueftVon).toBe("Wilfrid Nya");
      const zu = (await glockeDispo(rolle)).find((n) => n.id === `aufgabe:${t.id}:${rolle}:status`);
      expect(zu.typ, "la clôture remplace le renvoi, elle ne s'empile pas").toBe("aufgabe_geprueft");
      expect(zu.text).toContain("abgeschlossen");
      expect((await glockeDispo(POSEUR)).find((n) => n.id === `aufgabe:${t.id}:rueckmeldung`),
        "la tâche est close et la question reste posée").toBeFalsy();
    });
});

// ============================================================
//  ② bis — LES PORTES, ET CE QU'ELLES REFUSENT
// ============================================================
describe("② bis · les portes", () => {
  it("`chefin` et `master` passent partout (doctrine R6 du 04.09)", async () => {
    const t = await geben("fuhrpark");
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt", rolle: "chefin" });
    const n = await koordinationRepository.todoStatus({ id: t.id, status: "geprueft", rolle: "master" });
    expect(n.status).toBe("geprueft");
  });

  it("sans `rolle` nommée, la porte ne devine pas — les appels d'hier restent valides", async () => {
    const t = await geben("lnb");
    const n = await koordinationRepository.todoStatus({ id: t.id, status: "erledigt" });
    expect(n.status, "un appelant qui ne dit pas son rôle n'est pas refusé").toBe("erledigt");
  });

  it("une tâche confiée à une PERSONNE (sans Abteilung) reste déclarable par son porteur", async () => {
    const t = await koordinationRepository.todoSpeichern({
      besitzerId: "u-anna", titel: "Nur für Anna", quelle: "zugewiesen", zugewiesenVon: POSEUR,
      deadline: "2026-11-20T00:00:00.000Z" });
    expect(t.besitzerRolle).toBe(null);
    const n = await koordinationRepository.todoStatus({ id: t.id, status: "erledigt", rolle: "lohn" });
    expect(n.status, "la garde ne ferme pas la porte au seul homme qu'elle sert").toBe("erledigt");
  });

  it("une tâche SUPPRIMÉE emporte les deux cloches du cycle", async () => {
    const t = await geben("verwaltung");
    await koordinationRepository.todoStatus({ id: t.id, status: "erledigt", rolle: "verwaltung" });
    await koordinationRepository.todoStatus({ id: t.id, status: "unzureichend", rolle: POSEUR,
      nachbesserung: "Fehlt noch." });
    await koordinationRepository.todoLoeschen(t.id, "Aufgabe erledigt sich anders");
    for (const r of [POSEUR, "verwaltung"]) {
      expect((await glockeDispo(r)).filter((n) => String(n.id || "").startsWith(`aufgabe:${t.id}:`)),
        `« ${r} » garde une cloche vers une tâche effacée`).toEqual([]);
    }
  });

  it("les payloads ne devinent rien : sans destinataire ou sans id, aucune cloche", () => {
    expect(aufgabeRueckmeldungNotif("", { aufgabeId: "a1" })).toBeNull();
    expect(aufgabeRueckmeldungNotif("teamleiter", {})).toBeNull();
    expect(aufgabeUrteilNotif("lohn", { aufgabeId: "a1", status: "offen" }),
      "seuls les DEUX verdicts parlent").toBeNull();
    expect(aufgabePruefView("teamleiter")).toBe("todosall");
    expect(aufgabePruefView("lohn"), "un poseur sans cet écran va là où tout le monde va")
      .toBe(ZIEL_VIEW);
  });
});

// ============================================================
//  ⑤ LES COMPTEURS — « unzureichend » est ouvert, jamais fini
// ============================================================
describe("⑤ `unzureichend` compte comme OUVERT", () => {
  it("le catalogue le porte, et son chip est lisible", () => {
    expect(TODO_STATUS).toContain("unzureichend");
    expect(statusInfo("unzureichend").farbe).toBe("orange");
    expect(statusInfo("unzureichend").label).toBe("unzureichend");
    expect(statusInfo("unzureichend").label.includes("_"),
      "un chip ne montre jamais la valeur brute").toBe(false);
  });

  it("le résumé le range avec les ouvertes, pas avec les faites", () => {
    const z = todoZusammenfassung([
      { status: "unzureichend" }, { status: "erledigt" }, { status: "geprueft" },
      { status: "storniert" },
    ], NOW);
    expect(z.gesamt).toBe(4);
    expect(z.offen, "rendue à compléter = encore à faire").toBe(1);
    expect(z.erledigt, "et surtout PAS comptée comme accomplie").toBe(2);
  });

  it("elle redevient überfällig, et elle trie en tête", () => {
    const spaet = { id: "spaet", status: "unzureichend", deadline: "2026-08-01T00:00:00Z",
      prioritaet: "info", createdAt: "2026-08-01" };
    expect(istUeberfaellig(spaet, NOW)).toBe(true);
    const s = todosSortiert([
      { id: "zu", status: "geprueft", prioritaet: "kritisch", createdAt: "2026-08-01" },
      spaet,
    ]);
    expect(s.map((x) => x.id)).toEqual(["spaet", "zu"]);
  });

  it("la règle pure dit la même chose que la porte (écran ET réseau)", () => {
    const t = { id: "a", besitzerRolle: "lohn", zugewiesenVon: "teamleiter", quelle: "zugewiesen" };
    expect(darfAufgabeMelden(t, "lohn")).toBe(true);
    expect(darfAufgabeMelden(t, "material")).toBe(false);
    expect(darfAufgabeMelden(t, "chefin")).toBe(true);
    expect(darfAufgabePruefen(t, "teamleiter")).toBe(true);
    expect(darfAufgabePruefen(t, "lohn"), "le porteur ne signe pas sa propre Endabnahme").toBe(false);
    expect(darfAufgabePruefen(t, "master")).toBe(true);
    expect(darfAufgabePruefen({ quelle: "selbst" }, "lohn"),
      "sans poseur, il n'y a pas de Prüfung à faire").toBe(false);
  });
});

// ============================================================
//  ⑥ LES DEUX ÉCRANS
// ============================================================
describe("⑥ Les écrans du cycle", () => {
  const basis = { id: "a1", titel: "Belege nachreichen", besitzerRolle: "kraftstoff",
    quelle: "zugewiesen", zugewiesenVon: POSEUR, prioritaet: "wichtig", status: "erledigt",
    beschreibung: null, deadline: null, unteraufgaben: [], dateien: [], mitwirkende: [] };
  const zeile = (t) => renderToStaticMarkup(createElement(AufgabeZeile,
    { t: { ...basis, ...t }, ko: {}, toast: () => {}, akteur: POSEUR }));
  const karte = (t) => renderToStaticMarkup(createElement(AufgabeKarte,
    { t: { ...basis, ...t }, td: {}, wer: { rolle: "kraftstoff", id: null }, toast: () => {} }));

  it("côté POSEUR, une tâche rendue offre DEUX réponses — clore ou rendre", () => {
    const html = zeile({ status: "erledigt" });
    expect(html).toContain("Abschließen");
    expect(html).toContain("Unzureichend");
    // « Wieder öffnen » reste : toute décision demeure révisable (04.09, R6).
    expect(html).toContain("Wieder öffnen");
  });

  it("côté POSEUR, une tâche encore ouverte n'offre pas de Prüfung", () => {
    const html = zeile({ status: "in_arbeit" });
    expect(html).not.toContain("Unzureichend");
    expect(html).not.toContain("Abschließen");
  });

  it("côté POSEUR, une tâche rendue à compléter montre la consigne écrite", () => {
    const html = zeile({ status: "unzureichend", nachbesserung: "Foto des Belegs fehlt" });
    expect(html).toContain("Nachzubessern");
    expect(html).toContain("Foto des Belegs fehlt");
    expect(html).toContain("hint orange");
  });

  it("côté PORTEUR, la consigne est SOUS LES YEUX, avec le bouton pour remelder", () => {
    const html = karte({ status: "unzureichend", nachbesserung: "Foto des Belegs fehlt" });
    expect(html).toContain("Nachzubessern");
    expect(html).toContain("Foto des Belegs fehlt");
    expect(html).toContain("hint orange");
    expect(html, "et le geste pour rendre compte à nouveau").toContain("✓ Erledigt");
  });

  it("côté PORTEUR, une tâche déjà rendue ne propose plus « Erledigt »", () => {
    const html = karte({ status: "erledigt" });
    expect(html).not.toContain("✓ Erledigt");
    expect(html, "elle se rouvre, en revanche — rien n'est sans issue").toContain("Wieder öffnen");
  });
});

// ============================================================
//  ⑦ LA BOÎTE DU RENVOI — banc n°145, et « avec les choses à compléter »
// ============================================================
describe("⑦ frage() du renvoi", () => {
  it("texte PFLICHT, okLabel « Zurückgeben », aucun danger déclaré", async () => {
    let gestellt = null;
    const ab = frageHostSetzen((e) => { gestellt = e; e.aufloesen(true, "Foto fehlt"); });
    const antwort = await aufgabeUnzureichendFrage({ titel: "Belege nachreichen" });
    ab();
    expect(gestellt.titel).toBe("Aufgabe zurückgeben?");
    expect(gestellt.text).toBe("Belege nachreichen");
    expect(gestellt.okLabel).toBe("Zurückgeben");
    expect(gestellt.gefahr).toBe(false);
    expect(gestellt.eingabe.pflicht).toBe(true);
    expect(gestellt.eingabe.label).toBe("Was ist nachzubessern?");
    expect(antwort).toEqual({ ok: true, text: "Foto fehlt" });
  });

  it("annulée, la boîte ne rend AUCUN texte — et rien ne part vers la porte", async () => {
    const ab = frageHostSetzen((e) => { e.aufloesen(false, "egal"); });
    const antwort = await aufgabeUnzureichendFrage({ titel: "T" });
    ab();
    expect(antwort).toEqual({ ok: false, text: "" });
  });
});
