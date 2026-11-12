// ============================================================
//  SCÉNARIO 13 — ENTRE MITARBEITER (Wortlaut 25.07 : « refait les scenario
//  maintenant entre mitarbeiter »).
//
//  Jusqu'ici chaque scénario opposait un salarié à un bureau. Or les
//  Mitarbeiter se parlent, se remplacent, se partagent une voiture et un
//  chantier. C'est là que se joue la CONFIDENTIALITÉ : ce qu'Anna voit de
//  Bernd, et ce qu'elle ne doit jamais voir.
//
//  Trois collègues :
//    Anna — Sakra du chantier de Speyer, conduit la voiture
//    Bernd — même Schicht qu'Anna le lundi
//    Carla — un AUTRE chantier, elle ne doit rien voir de leur équipe
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock, weekEinsaetze, sakraOf } from "../lib/woche.js";
import { normSd } from "../lib/lohn.js";
import { planNachricht } from "../lib/planNachricht.js";
import {
  schichtKonvId, direktKonvId, schichtTeam, baustelleKonvId, baustelleTeam,
  maSchichten, partnerAus, chatBilanz,
} from "../modules/chat/logic.js";
import { chatRepository } from "../modules/chat/repository.js";
import { sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { materialRepository } from "../modules/material/repository.js";
import { lnRepository } from "../modules/ln/repository.js";
import { lnAnfrageRepository } from "../modules/ln/anfrageRepository.js";
import { bestaetigungRepository } from "../modules/bestaetigung/repository.js";
import { schnappschuss, sKey, wochenStatus } from "../modules/bestaetigung/logic.js";
import { anschlaegeRepository } from "../modules/anschlaege/repository.js";
import { anschlaegeFuer, leserTokens } from "../modules/anschlaege/logic.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const ANNA = { id: "ma-anna", name: "Anna Muster", tel: "4915111111" };
const BERND = { id: "ma-bernd", name: "Bernd Klein", tel: "4915122222" };
const CARLA = { id: "ma-carla", name: "Carla Weiss", tel: "4915133333" };

const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

const macheSd = () => normSd({
  mitarbeiter: [ANNA, BERND, CARLA].map((m) => ({ ...m, sprache: "de" })),
  loehne: { [ANNA.id]: { "150 SA": 20 }, [BERND.id]: { "200 ARB": 18 }, [CARLA.id]: { "200 ARB": 18 } },
});

/** Deux chantiers : Speyer (Anna Sakra + Bernd) et Homburg (Carla, seule). */
function macheWoche() {
  const speyer = emptyBlock();
  speyer.addr = "Bahnhofstr. 1, Speyer";
  for (let d = 0; d < 3; d++) {
    speyer.titles[d] = "Speyer Bf";
    speyer.days[d] = { ...speyer.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz",
      anr: "A-4711", tp: "Parkplatz Süd" };
  }
  speyer.pers = [
    { perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d < 3 ? "150 SA" : "", gemeldet: d < 3 ? ANNA.name : "",
      abgerechnet: "", auto: d < 3 ? "X" : "" })) },
    { perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d < 3 ? "200 ARB" : "", gemeldet: d < 3 ? BERND.name : "",
      abgerechnet: "", auto: "" })) },
  ];

  const homburg = emptyBlock();
  homburg.addr = "Talstr. 4, Homburg";
  for (let d = 0; d < 3; d++) {
    homburg.titles[d] = "Homburg";
    homburg.days[d] = { ...homburg.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4712" };
  }
  homburg.pers = [{ perDay: Array(7).fill(null).map((_, d) => ({
    funktion: d < 3 ? "200 ARB" : "", gemeldet: d < 3 ? CARLA.name : "",
    abgerechnet: "", auto: "" })) }];

  return { tag: TAG, monday: MONTAG, blocks: [speyer, homburg] };
}

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

// ============================================================
//  A — « Le Schicht partagé : ce que je vois de mon collègue »
// ============================================================
describe("Szenario 13A — entre Mitarbeiter : le Schicht partagé", () => {
  it("chacun voit son équipe, et rien de l'équipe d'à côté", async () => {
    const sd = macheSd();
    const week = macheWoche();
    const E = weekEinsaetze(week);

    // ① l'équipe du lundi à Speyer = Anna + Bernd. Carla n'y est pas.
    const team = schichtTeam(week, 0, 0).map((x) => x.name || x);
    expect(team).toContain(ANNA.name);
    expect(team).toContain(BERND.name);
    expect(team, "① Carla travaille ailleurs").not.toContain(CARLA.name);

    // ② Anna est Sakra — Bernd le voit dans SON message, avec son numéro
    const sak = sakraOf(week, 0, 0, sd, E);
    expect(sak.name, "② Anna est la Sakra").toBe(ANNA.name);
    const msgBernd = planNachricht(BERND.name, week, E, 0, {}, sd);
    expect(msgBernd, "Bernd sait qui est Sakra").toContain(`Sakra: ${ANNA.name}`);
    expect(msgBernd, "…et peut la joindre").toContain(ANNA.tel);
    const msgAnna = planNachricht(ANNA.name, week, E, 0, {}, sd);
    expect(msgAnna, "Anna, elle, sait que c'est ELLE").toContain("Du bist Sakra");

    // ③ le covoiturage : Anna conduit, Bernd le voit
    expect(msgAnna, "③ Anna conduit").toContain("Du fährst");
    expect(msgBernd, "…et Bernd sait avec qui monter").toContain("Fahrgemeinschaft");
    expect(msgBernd).toContain(ANNA.name);

    // ④ le message de Carla ne parle NI de Speyer NI de ses occupants
    const msgCarla = planNachricht(CARLA.name, week, E, 0, {}, sd);
    expect(msgCarla).toContain("Homburg");
    expect(msgCarla, "④ Carla ne voit pas l'autre chantier").not.toContain("Speyer Bf");
    expect(msgCarla, "…ni ses collègues").not.toContain(ANNA.name);
    expect(msgCarla, "…ni leurs numéros").not.toContain(ANNA.tel);

    // ⑤ le salon du Schicht : Anna et Bernd s'y écrivent
    const konvSpeyer = schichtKonvId(TAG, 0, 0);
    const konvHomburg = schichtKonvId(TAG, 1, 0);
    expect(konvSpeyer, "⑤ deux Schichten, deux salons").not.toBe(konvHomburg);
    await chatRepository.senden(konvSpeyer, {
      id: "m1", text: "Ich hole dich um 06:15 ab", vonId: ANNA.id, vonName: ANNA.name,
    });
    await chatRepository.senden(konvSpeyer, {
      id: "m2", text: "Passt, danke!", vonId: BERND.id, vonName: BERND.name,
    });
    expect(await chatRepository.nachrichten(konvSpeyer), "leur échange est là").toHaveLength(2);
    expect(await chatRepository.nachrichten(konvHomburg),
      "⑤ le salon de Carla reste VIDE — rien ne déborde").toHaveLength(0);

    // ⑥ le fil privé est le MÊME quel que soit celui qui l'ouvre
    const vonAnna = direktKonvId(konvSpeyer, ANNA.name, BERND.name);
    const vonBernd = direktKonvId(konvSpeyer, BERND.name, ANNA.name);
    expect(vonAnna, "⑥ un seul fil pour une conversation").toBe(vonBernd);
    await chatRepository.senden(vonAnna, {
      id: "p1", text: "Kannst du das Material mitnehmen?", vonId: ANNA.id, vonName: ANNA.name,
    });
    expect(await chatRepository.nachrichten(vonBernd), "Bernd lit ce qu'Anna a écrit").toHaveLength(1);
    // …et ce fil n'est PAS le salon d'équipe
    expect((await chatRepository.nachrichten(konvSpeyer)).length,
      "le privé ne fuit pas dans le salon").toBe(2);

    // ⑦ les non-lus : mes propres messages ne me sont jamais « non lus »
    const store = await chatRepository.nachrichten(konvSpeyer);
    const bilanzAnna = chatBilanz({ messages: store }, ANNA.id);
    expect(bilanzAnna.gesamt).toBe(2);
    expect(bilanzAnna.ungelesen, "⑦ le sien ne compte pas").toBeLessThan(2);

    // ⑧ le salon de CHANTIER couvre la semaine, pas le jour
    const bKonv = baustelleKonvId(TAG, 0);
    expect(bKonv).not.toBe(konvSpeyer);
    const bTeam = baustelleTeam(week, 0).map((x) => x.name || x);
    expect(bTeam).toContain(ANNA.name);
    expect(bTeam).toContain(BERND.name);
    expect(bTeam, "⑧ toujours pas Carla").not.toContain(CARLA.name);

    // ⑨ chacun ne voit QUE ses propres Schichten dans son app
    const meineAnna = maSchichten({ weeks: [week] }, ANNA.name, new Date("2026-07-20"));
    const meineCarla = maSchichten({ weeks: [week] }, CARLA.name, new Date("2026-07-20"));
    expect(meineAnna.every((s) => s.baustelle === "Speyer Bf"), "⑨ Anna : Speyer").toBe(true);
    expect(meineCarla.every((s) => s.baustelle === "Homburg"), "Carla : Homburg").toBe(true);

    // ⑩ le partenaire de conversation se résout par son nom
    const partner = partnerAus({ stammdaten: sd }, BERND.name);
    expect(partner && partner.name, "⑩ Anna peut écrire à Bernd nommément").toBe(BERND.name);
  });
});

// ============================================================
//  B — « L'échange de Schicht : Anna passe la main à Bernd »
// ============================================================
describe("Szenario 13B — entre Mitarbeiter : l'échange de Schicht", () => {
  it("le remplacement change tout ce qui doit changer, et rien d'autre", async () => {
    const sd = macheSd();
    const week = macheWoche();
    let E = weekEinsaetze(week);

    // ① Anna confirme lundi, Bernd aussi
    for (const m of [ANNA, BERND]) {
      const e = E.find((x) => x.name === m.name && x.tag === 0);
      await bestaetigungRepository.antwort({
        tag: TAG, name: m.name, schichtKey: sKey(e), status: "bestaetigt",
        snap: schnappschuss(e, week.monday), quelle: "app", alleSchichten: [],
      });
    }
    let d2 = await bestaetigungRepository.list(TAG);
    let st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(E.find((x) => x.name === ANNA.name && x.tag === 0).id).st).toBe("bestaetigt");

    // ② Anna demande un échange avec Bernd
    _resetDemo();
    const tausch = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "tausch",
      grund: "Arzttermin Montag", zielMitarbeiterId: BERND.id,
      // 06.09.2026 · décision 37 (S29) — LA CASE SE NOMME, ET DANS SA FORME.
      // `${TAG}|0|0` est une CLEF (ce que `schichtSchluessel` fabrique pour
      // comparer), pas une adresse : `schichtBenannt` (logic.js l. 290) lit
      // `{ weekTag, block, tag }`, la forme que l'écran du Mitarbeiter
      // construit (`MaSonstigeAntraege.jsx` l. 177) et que le plan écrit
      // (`App.jsx` l. 5152). Une chaîne passait la porte du dépôt sans nommer
      // aucune case, et le Tausch mourait plus tard à l'accord.
      schichtRef: { weekTag: TAG, block: 0, tag: 0 },
    });
    expect(tausch.zielMitarbeiterId, "② l'échange nomme le collègue visé").toBe(BERND.id);
    // le bureau est prévenu — un échange se valide, il ne se décide pas entre eux
    const nVw = await notificationsRepository.list({ art: "dispo", drole: "verwaltung" });
    expect(nVw.some((x) => /Tausch/i.test(txt(x))), "② la demande remonte au bureau").toBe(true);

    // ③ tant qu'il n'est pas validé, RIEN ne change au planning
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(E.find((x) => x.name === ANNA.name && x.tag === 0).id).st,
      "③ Anna reste confirmée tant que rien n'est décidé").toBe("bestaetigt");

    // ③ bis — DÉCISION DU 11.08 : BERND ACCEPTE D'ABORD.
    //
    // le propriétaire : « il doit accepter d'abord ». Jusqu'à ce jour, le bureau
    // accordait sans que Bernd — celui qui allait prendre la Schicht — ait
    // été consulté ni même prévenu. Le scénario le disait pourtant lui-même
    // (« un échange se valide, il ne se décide pas entre eux ») ; ce qui
    // manquait, c'est qu'on le lui demande.
    expect(tausch.status, "il attend chez Bernd").toBe("kollege");
    const nBernd = await glockeMa(BERND.id);
    expect(nBernd.some((x) => /Tausch/i.test(txt(x))), "③bis Bernd est prévenu").toBe(true);
    await sonstigeAntraegeRepository.tauschKollegeAntwort({
      id: tausch.id, mitarbeiterId: BERND.id, antwort: "ja" });

    // ④ le bureau accepte → Anna l'apprend AVEC la décision
    _resetDemo();
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: tausch.id, status: "genehmigt", notiz: "Bernd übernimmt", bearbeitetVon: "Verwaltung",
    });
    const nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /genehmigt|Tausch/i.test(txt(x))), "④ Anna est prévenue").toBe(true);

    // ⑤ le planning est modifié : Bernd prend le poste d'Anna
    week.blocks[0].pers[0].perDay[0].gemeldet = BERND.name;
    E = weekEinsaetze(week);
    const montagsleute = E.filter((x) => x.tag === 0 && x.block === 0).map((x) => x.name);
    expect(montagsleute.filter((n) => n === BERND.name).length,
      "⑤ Bernd tient les deux postes du lundi").toBe(2);
    expect(montagsleute, "…et Anna n'y est plus").not.toContain(ANNA.name);

    // ⑥ le Sakra a changé : Bernd n'a PAS la fonction Sakra
    const sakNeu = sakraOf(week, 0, 0, sd, E);
    expect(sakNeu && sakNeu.name, "⑥ Bernd reprend le poste Sakra").toBe(BERND.name);

    // ⑦ le message régénéré de Bernd porte les DEUX Schichten
    const msgBernd = planNachricht(BERND.name, week, E, 0, {}, sd);
    expect((msgBernd.match(/Montag/g) || []).length, "⑦ deux fois lundi").toBe(2);
    expect(msgBernd, "…et le second est numéroté").toContain("Einsatz 2");
    // Anna, elle, n'a plus le lundi
    const msgAnna = planNachricht(ANNA.name, week, E, 0, {}, sd);
    expect(msgAnna, "Anna n'a plus le lundi").not.toContain("*Montag");
    expect(msgAnna, "…mais garde mardi").toContain("*Dienstag");

    // ⑧ la confirmation d'Anna ne vaut plus pour un Schicht qui n'est plus le sien
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    const annaMontag = E.find((x) => x.name === ANNA.name && x.tag === 0);
    expect(annaMontag, "⑧ Anna n'a plus d'Einsatz lundi").toBeUndefined();
    // et surtout : la confirmation NE SE TRANSMET PAS avec le poste. Bernd a
    // confirmé le sien, pas celui qu'il hérite — sinon le bureau croirait
    // qu'un homme s'est engagé sur un Schicht qu'il n'a jamais vu.
    const berndsMontage = E.filter((x) => x.name === BERND.name && x.tag === 0)
      .map((x) => st.get(x.id) && st.get(x.id).st);
    expect(berndsMontage.filter((s) => s === "bestaetigt").length,
      "seul SON Schicht d'origine reste confirmé").toBe(1);
    expect(berndsMontage.filter((s) => s !== "bestaetigt").length,
      "…celui qu'il reprend d'Anna repart à confirmer").toBe(1);

    // ⑨ le carburant suit : c'est Bernd qui conduit maintenant
    const fahrer = E.filter((x) => x.tag === 0 && x.block === 0 && x.auto).map((x) => x.name);
    expect(fahrer, "⑨ le conducteur est Bernd").toContain(BERND.name);
    expect(fahrer, "…plus Anna").not.toContain(ANNA.name);
  });
});

// ============================================================
//  C — « Ce qu'un Mitarbeiter ne doit JAMAIS voir d'un autre »
// ============================================================
describe("Szenario 13C — entre Mitarbeiter : les cloisons", () => {
  it("aucune donnée personnelle ne traverse d'un collègue à l'autre", async () => {
    const week = macheWoche();

    // ① le carburant : chacun ne voit QUE ses demandes et son compte
    const aAnna = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer", km: 100, betragGeschaetzt: 50,
    });
    await kraftstoffRepository.einreichen({
      maId: BERND.id, name: BERND.name, zielAdresse: "Speyer", km: 90, betragGeschaetzt: 45,
    });
    await kraftstoffRepository.annehmen({
      anfrageId: aAnna.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff",
    });
    const uAnna = await kraftstoffRepository.uebersicht(ANNA.id);
    const uBernd = await kraftstoffRepository.uebersicht(BERND.id);
    expect(uAnna.anfragen, "① Anna : sa demande").toHaveLength(1);
    expect(uAnna.anfragen[0].maId).toBe(ANNA.id);
    expect(uBernd.anfragen.map((x) => x.maId), "Bernd ne voit pas celle d'Anna").not.toContain(ANNA.id);

    // ② la dette de l'un n'apparaît jamais chez l'autre
    await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: uAnna.anfragen[0].transaktion.id, dateiId: "f", belegBetrag: 38,
    });
    expect((await kraftstoffRepository.uebersicht(ANNA.id)).saldo, "② Anna doit 12 €").toBe(-12);
    expect((await kraftstoffRepository.uebersicht(BERND.id)).saldo, "…Bernd ne doit rien").toBe(0);

    // ③ le matériel : chacun répond du sien
    const art = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "Handlampe", bestand: 10, kategorie: "Licht",
    });
    await materialRepository.bewegungBuchen({
      artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 2,
      wer: "Material", empfaenger: ANNA.name, empfaengerId: ANNA.id,
    });
    const u = await materialRepository.uebersicht();
    const { meinMaterial } = await import("../modules/material/logic.js");
    expect(meinMaterial(u.inventar, u.bewegungen, ANNA.name).length, "③ Anna en a").toBeGreaterThan(0);
    expect(meinMaterial(u.inventar, u.bewegungen, BERND.name), "…Bernd non").toHaveLength(0);

    // ④ les notifications : celle d'Anna n'atteint jamais Bernd
    _resetDemo();
    await notificationsRepository.sende({
      an: "ma:" + ANNA.id, typ: "test", prioritaet: "info",
      id: "privat:anna", titel: "Nur für Anna", text: "Vertraulich", ziel: { tab: "profil" },
    });
    expect((await glockeMa(ANNA.id)).some((x) => x.id === "privat:anna"), "④ Anna la reçoit").toBe(true);
    expect((await glockeMa(BERND.id)).some((x) => x.id === "privat:anna"), "…Bernd non").toBe(false);
    expect((await glockeMa(CARLA.id)).some((x) => x.id === "privat:anna"), "…Carla non plus").toBe(false);

    // ⑤ une annonce à TOUS les atteint bien tous — la cloison n'est pas un mur
    _resetDemo();
    await notificationsRepository.sende({
      an: "ma:*", typ: "info", prioritaet: "info",
      id: "alle:helm", titel: "Helmpflicht", text: "Ab sofort", ziel: { tab: "plan" },
    });
    for (const m of [ANNA, BERND, CARLA]) {
      expect((await glockeMa(m.id)).some((x) => x.id === "alle:helm"),
        `⑤ ${m.name} reçoit l'annonce générale`).toBe(true);
    }

    // ⑥ les annonces ciblées suivent leur audience
    const { anschlag } = await anschlaegeRepository.erstellen({
      titel: "Nur für Sakras", text: "LN-Regel", zielgruppe: ["sakra"],
      // 05.09 (S72) : le Brett est un droit (SCHREIB_BEREICHE.anschlaege) et
      // « lnb » n'y figure pas — l'Einsatzleitung publie, le banc mesure
      // toujours la même chose : l'audience, pas l'auteur.
      von: "Einsatzleitung", vonRolle: "einsatzleiter",
    });
    const store = await anschlaegeRepository.list();
    const fuerSakra = anschlaegeFuer(store, leserTokens({ istSakra: true }));
    const fuerNormal = anschlaegeFuer(store, leserTokens({}));
    expect(fuerSakra.some((a) => a.id === anschlag.id), "⑥ le Sakra la voit").toBe(true);
    expect(fuerNormal.some((a) => a.id === anschlag.id), "…un MA ordinaire non").toBe(false);

    // ⑦ le LN d'un chantier ne se réclame qu'à SON équipe
    _resetDemo();
    await lnAnfrageRepository.anfordern({
      key: `${TAG}|0`, tag: TAG, bi: 0, titel: "Speyer Bf",
      empfaenger: [{ maId: ANNA.id, name: ANNA.name }], wer: "LN-Management",
    });
    expect(await lnAnfrageRepository.fuerMitarbeiter(ANNA.id, ANNA.name),
      "⑦ Anna est réclamée").toHaveLength(1);
    expect(await lnAnfrageRepository.fuerMitarbeiter(CARLA.id, CARLA.name),
      "…Carla, qui est ailleurs, ne l'est pas").toHaveLength(0);

    // ⑧ le LN déposé par Anna porte SON nom, pas celui d'un autre
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma",
    });
    const lnState = await lnRepository.list();
    expect(lnState[`${TAG}|0|0`].wer, "⑧ le dépôt est nominatif").toBe(ANNA.name);

    // ⑨ un salon de Schicht auquel on n'appartient pas reste inaccessible en fait :
    //    il n'existe pas de conversation commune entre Anna et Carla par le Schicht
    const konvA = schichtKonvId(TAG, 0, 0);   // Speyer
    const konvC = schichtKonvId(TAG, 1, 0);   // Homburg
    await chatRepository.senden(konvA, { id: "x", text: "intern", vonId: ANNA.id, vonName: ANNA.name });
    expect(await chatRepository.nachrichten(konvC),
      "⑨ rien n'apparaît dans le salon de Carla").toHaveLength(0);
    expect(schichtTeam(week, 1, 0).map((x) => x.name || x),
      "…et son équipe ne contient qu'elle").toEqual([CARLA.name]);
  });
});
