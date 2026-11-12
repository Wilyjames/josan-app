// ============================================================
//  SCÉNARIO 1 — MITARBEITER (docs/SZENARIEN.md)
//
//  A : « Ma semaine, du dimanche soir au vendredi » — 25 étapes, seule.
//  B : « La journée où tout change à la dernière minute » — 16 étapes, avec
//      l'Einsatzleitung, dont l'envoi du plan par WhatsApp.
//
//  Ce que ce fichier cherche, que les audits par maillon ne cherchaient pas :
//  la dérive au fil d'une JOURNÉE entière. Un solde juste au premier passage
//  peut être faux au troisième ; une décision tardive peut écraser une
//  décision antérieure sans que rien ne l'annonce.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock, weekEinsaetze, setDurchfuehrung } from "../lib/woche.js";
import { normSd } from "../lib/lohn.js";
import { planNachricht, planEmpfaenger, planNachrichtenAlle, PLAN_TRENNER } from "../lib/planNachricht.js";
import { bestaetigungRepository, rueckRepository } from "../modules/bestaetigung/repository.js";
import { neueRueckmeldung } from "../modules/bestaetigung/rueck.js";
import { fingerprint, schnappschuss, sKey, wochenStatus } from "../modules/bestaetigung/logic.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { lnRepository } from "../modules/ln/repository.js";
import { sonstigeAntraegeRepository } from "../modules/antraege/repository.js";
import { notationRepository } from "../modules/notation/repository.js";
import { materialRepository } from "../modules/material/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { urlaubRest } from "../modules/verwaltung/logic.js";
import { dateienRepository } from "../modules/dateien/repository.js";
import { anschlaegeRepository } from "../modules/anschlaege/repository.js";
import { hatGelesen } from "../modules/anschlaege/logic.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { schichtTeam, direktKonvId } from "../modules/chat/logic.js";
import { chatRepository } from "../modules/chat/repository.js";
import { sammleDokumente } from "../modules/datencenter/logic.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };

const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });
const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

function macheSd() {
  return normSd({
    mitarbeiter: [
      { id: ANNA.id, name: ANNA.name, sprache: "de", tel: "4915112345" },
      { id: BERND.id, name: BERND.name, sprache: "de", tel: "4915199999" },
    ],
    loehne: { [ANNA.id]: { "150 SA": 20 }, [BERND.id]: { "200 ARB": 18 } },
    verbrauch: 7.5, verbrauchBus: 12,
  });
}

/** La semaine d'Anna : lundi, mardi, mercredi, jeudi (jeudi = nuit).
 *  Bernd est avec elle le lundi — pour le chat et l'équipe du message. */
function macheWoche() {
  const b = emptyBlock();
  b.addr = "Bahnhofstr. 1, Speyer";
  b.rechnr = "";
  const tage = [0, 1, 2, 3];
  for (const d of tage) {
    b.titles[d] = "Speyer Bf";
    b.days[d] = { ...b.days[d],
      uhrzeit: d === 3 ? "22:00-06:00" : "07:00-15:00",
      kunde: "DB Netz", anr: "A-4711",
      tp: "Parkplatz Süd", ap: "Herr Klein · 0170 111" };
  }
  b.mat = [{ tag: 0, name: "ATWS-Signalgeber", menge: "2", standort: "Lager" }];
  b.pers = [
    { perDay: Array(7).fill(null).map((_, d) => ({
      funktion: tage.includes(d) ? "150 SA" : "", gemeldet: tage.includes(d) ? ANNA.name : "",
      abgerechnet: "", auto: d === 0 ? "X" : "" })) },
    { perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d === 0 ? "200 ARB" : "", gemeldet: d === 0 ? BERND.name : "",
      abgerechnet: "", auto: "" })) },
  ];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

const schichtVon = (week, d) => weekEinsaetze(week).find((e) => e.name === ANNA.name && e.tag === d);
const keyVon = (e) => sKey(e);
const snapVon = (week, e) => schnappschuss(e, week.monday);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setDurchfuehrung({});
});

// ============================================================
//  A — « Ma semaine, du dimanche soir au vendredi »
// ============================================================
describe("Szenario 1A — Mitarbeiter : sa semaine entière, seule", () => {
  it("les 25 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const week = macheWoche();
    const E = weekEinsaetze(week);
    const meine = E.filter((e) => e.name === ANNA.name);
    expect(meine, "① quatre Schichten, dont une de nuit").toHaveLength(4);
    expect(meine.find((e) => e.tag === 3).uhrzeit).toBe("22:00-06:00");

    // ② confirme lundi et mardi · ③ refuse mercredi · ④ pendeln jeudi
    for (const d of [0, 1]) {
      const e = schichtVon(week, d);
      await bestaetigungRepository.antwort({
        tag: TAG, name: ANNA.name, schichtKey: keyVon(e), status: "bestaetigt",
        snap: snapVon(week, e), quelle: "app", alleSchichten: [],
      });
    }
    const mi = schichtVon(week, 2);
    await bestaetigungRepository.antwort({
      tag: TAG, name: ANNA.name, schichtKey: keyVon(mi), status: "abgelehnt",
      grund: "Arzttermin", snap: snapVon(week, mi), quelle: "app", alleSchichten: [],
    });
    const doE = schichtVon(week, 3);
    await bestaetigungRepository.antwort({
      tag: TAG, name: ANNA.name, schichtKey: keyVon(doE), status: "pendeln",
      snap: snapVon(week, doE), quelle: "app", alleSchichten: [],
    });

    let d2 = await bestaetigungRepository.list(TAG);
    let st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(schichtVon(week, 0).id).st).toBe("bestaetigt");
    expect(st.get(mi.id).st, "③ le refus est enregistré").toBe("abgelehnt");
    expect(st.get(doE.id).st, "④ pendeln = en attente").toBe("pendeln");

    // ⑤ absence vendredi (Schulung)
    await verwaltungRepository.schulungSpeichern({
      mitarbeiterId: ANNA.id, thema: "Sicherheitsunterweisung",
      datum: "2026-07-24", ablaufAm: "2027-07-24",
    });

    // ⑥⑦ deux demandes de carburant — Auto puis Bus
    const a1 = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer Bf", km: 120,
      betragGeschaetzt: 50, fahrzeugTyp: "auto", schichtId: `${TAG}_0_0_0`,
      umwege: [{ ziel: "Lager Karlsruhe", grund: "Material abholen", km: 18 }],
    });
    const a2 = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer Bf", km: 120,
      betragGeschaetzt: 80, fahrzeugTyp: "bus", schichtId: `${TAG}_0_1_0`,
    });
    expect(a1.fahrzeugTyp).toBe("auto");
    expect(a2.fahrzeugTyp, "⑦ le Bus est une autre consommation").toBe("bus");
    expect(a1.id).not.toBe(a2.id);

    // ⑧ check-in avec 40 min de retard
    const start = new Date(Date.now() - 40 * 60000).toISOString();
    const ci = await sonstigeAntraegeRepository.checkinBuchen({
      zuweisungRef: "z1", mitarbeiterId: ANNA.id, startIso: start, baustelle: "Speyer Bf",
    });
    expect(ci.minuten).toBeGreaterThan(30);

    // ⑨⑩ Tankbeleg 38 € pour 50 € reçus → dette de 12 €
    await kraftstoffRepository.annehmen({
      anfrageId: a1.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff",
    });
    let ks = await kraftstoffRepository.uebersicht(ANNA.id);
    const tx = (ks.anfragen.find((x) => x.id === a1.id) || {}).transaktion;
    await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: tx.id, dateiId: "f-tb", belegBetrag: 38,
    });
    ks = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(ks.saldo, "⑩ dette de 12 €, pas 24").toBe(-12);

    // ⑪ elle change d'avis sur jeudi : confirme
    await bestaetigungRepository.antwort({
      tag: TAG, name: ANNA.name, schichtKey: keyVon(doE), status: "bestaetigt",
      snap: snapVon(week, doE), quelle: "app", alleSchichten: [],
    });
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(doE.id).st, "⑪ pendeln → bestätigt (dernière décision gagne)").toBe("bestaetigt");

    // ⑫⑬ chat du Schicht, puis message privé
    const team = schichtTeam(week, 0, 0).map((x) => x.name || x);
    expect(team).toContain(BERND.name);
    const konv = `s_${TAG}_b0_t0`;
    await chatRepository.senden(konv, { id: "m1", text: "Bin 06:45 da", vonId: ANNA.id, vonName: ANNA.name });
    const privat = direktKonvId(konv, ANNA.name, BERND.name);
    await chatRepository.senden(privat, { id: "m2", text: "Fährst du mit?", vonId: ANNA.id, vonName: ANNA.name });
    expect(await chatRepository.nachrichten(konv), "⑫ le message est dans le salon du Schicht").toHaveLength(1);
    expect(await chatRepository.nachrichten(privat), "⑬ et le privé est un autre fil").toHaveLength(1);

    // ⑭ dépôt du LN de lundi
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN_Speyer.jpg", wer: ANNA.name, quelle: "ma",
    });
    const lnState = await lnRepository.list();
    expect(lnState[`${TAG}|0|0`].fileId).toBe("f-ln");
    const dok = sammleDokumente({ weeks: [week], lnState });
    expect(dok.some((x) => x.dateiId === "f-ln" && x.kategorie === "ln"),
      "⑭ le LN doit aussi être au Datencenter").toBe(true);

    // ⑮⑯ Vorschuss puis Schichttausch
    const vs = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "vorschuss", betrag: 200,
      grund: "Vorschuss Juli", dateiId: "f-anhang",
    });
    // 06.09.2026 · décision 37 (S29) — LE DÉPÔT EXIGE GRUND ET SCHICHT. Anna
    // nomme la case qu'elle veut céder — son lundi de Speyer — comme le
    // formulaire l'y oblige désormais (les deux <select> refusent le vide).
    const tausch = await sonstigeAntraegeRepository.antragStellen({
      mitarbeiterId: ANNA.id, name: ANNA.name, typ: "tausch",
      grund: "Tausch mit Bernd", zielMitarbeiterId: BERND.id,
      schichtRef: { weekTag: TAG, block: 0, tag: 0 },
    });
    expect(vs.status).toBe("beantragt");
    expect(tausch.typ).toBe("tausch");
    expect(tausch.schichtRef && tausch.schichtRef.weekTag,
      "⑯ la demande nomme la case visée — sinon le plan ne saura rien écrire").toBe(TAG);

    // ⑰ photos : deux ajoutées, une supprimée
    await dateienRepository.fotoHinzufuegen(`${TAG}|0`, { id: "foto-1", fileId: "f1", name: "vorher.jpg", von: ANNA.name });
    await dateienRepository.fotoHinzufuegen(`${TAG}|0`, { id: "foto-2", fileId: "f2", name: "unscharf.jpg", von: ANNA.name });
    await dateienRepository.fotoLoeschen(`${TAG}|0`, "foto-2", "", "", "Doppelt hochgeladen");
    const fotos = await dateienRepository.fotosList();
    expect(fotos[`${TAG}|0`], "⑰ une seule photo doit rester").toHaveLength(1);
    expect(fotos[`${TAG}|0`][0].id, "…et c'est la bonne").toBe("foto-1");

    // ⑱ lecture d'une annonce
    const { anschlag: an } = await anschlaegeRepository.erstellen({
      titel: "Neue Sicherheitsregel", text: "Helmpflicht ab sofort",
      zielgruppe: ["ma"], von: "Teamleiter", vonRolle: "teamleiter",
    });
    await anschlaegeRepository.alsGelesen({ id: an.id, leserId: ANNA.id });
    const lesungen = await anschlaegeRepository.lesungen();
    expect(hatGelesen(lesungen, an.id, ANNA.id), "⑱ sa lecture doit être enregistrée").toBe(true);

    // ⑳ accusé de réception du matériel
    const art = await materialRepository.inventarSpeichern({ rolle: "material", name: "ATWS-Signalgeber", bestand: 5, kategorie: "ATWS" });
    const bew = await materialRepository.bewegungBuchen({
      artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 2,
      wer: "Material", empfaenger: ANNA.name, empfaengerId: ANNA.id,
      uebergabeArt: "depot", // seule la remise en dépôt attend un accusé du MA
    });
    expect(bew && bew.id, "la sortie doit être enregistrée").toBeTruthy();
    await materialRepository.uebergabeBestaetigen(bew.id, ANNA.name, { zustand: "einsatzbereit" });
    const mat = await materialRepository.uebersicht();
    const bestaetigt = mat.bewegungen.find((b) => b.id === bew.id);
    expect(bestaetigt.empfangBestaetigtTs, "⑳ l'accusé engage sa responsabilité").toBeTruthy();

    // ㉑㉒ panne signalée · véhicule demandé
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 42", typ: "auto", verbrauch: "7.5" });
    // P1-033 (décision le propriétaire 07.08) : la Zuordnung exige un permis
    // valable — les fixtures le posent, comme la vraie Verwaltung le ferait.
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({
      fahrzeugId: fz.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, akteur: "Fuhrpark",
    });
    await fuhrparkRepository.panneMelden({
      fahrzeugId: fz.id, mitarbeiterId: ANNA.id, melder: ANNA.name, beschreibung: "Motorkontrollleuchte",
    });
    await fuhrparkRepository.fahrzeugAnfrageStellen({
      maId: ANNA.id, maName: ANNA.name, grund: "Schicht ohne Auto",
    });
    const fp = await fuhrparkRepository.uebersicht();
    expect((fp.pannen || []).length + (fp.ereignisse || []).length,
      "㉑ la panne doit être enregistrée").toBeGreaterThan(0);
    expect((fp.fahrzeugAnfragen || []).length, "㉒ la demande de véhicule aussi").toBeGreaterThan(0);
    const nFp = await glockeDispo("fuhrpark");
    expect(nFp.some((x) => /panne|Fahrzeug|Anfrage/i.test(txt(x))),
      "㉑ la panne atteint le Fuhrpark").toBe(true);
    const nKs = await glockeDispo("kraftstoff");
    expect(nKs.some((x) => /Motorkontrollleuchte/i.test(txt(x))),
      "㉑ …et PAS le Kraftstoff").toBe(false);

    // ㉔ solde de congés tenu par la Verwaltung
    await verwaltungRepository.urlaubSpeichern(ANNA.id, {
      anspruch: 30, genommen: 12, uebertrag: 5, jahr: 2026,
    });
    const vw = await verwaltungRepository.uebersicht();
    expect(urlaubRest(vw.urlaubKonto[ANNA.id], new Date("2026-02-15")), "㉔ 30 + 5 − 12 = 23").toBe(23);

    // ---- BILAN DE VÉRITÉ ----
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    const zaehlt = (d) => st.get(schichtVon(week, d).id).st === "bestaetigt";
    expect(zaehlt(0) && zaehlt(1) && zaehlt(3), "lundi, mardi, jeudi comptent").toBe(true);
    expect(zaehlt(2), "mercredi ne compte JAMAIS").toBe(false);

    // 05.09.2026 — décision n°20 de le propriétaire (S65) : le retard mesuré au
    // check-in est PROPOSÉ, pas posé ; la note ne bouge qu'après un OK humain.
    // La clause de ce scénario — une seule fois — se mesure là où l'écriture
    // a lieu, et rien n'entre dans la note sans décision.
    const note = await notationRepository.uebersicht();
    const puenkt = note.notenVorschlaege.filter((v) => v.quelle === "puenktlichkeit");
    expect(puenkt, "le retard noté une seule fois").toHaveLength(1);
    expect(note.bewertungEreignisse.filter((e) => e.quelle === "puenktlichkeit"),
      "…et rien dans la note sans décision humaine").toHaveLength(0);

    ks = await kraftstoffRepository.uebersicht(ANNA.id);
    expect(ks.saldo, "la dette reste −12 € après toute la journée").toBe(-12);
  });
});

// ============================================================
//  B — « La journée où tout change à la dernière minute »
// ============================================================
describe("Szenario 1B — Mitarbeiter × Einsatzleitung, WhatsApp compris", () => {
  it("les 16 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const sd = macheSd();
    const week = macheWoche();
    let E = weekEinsaetze(week);

    // ② le plan part par WhatsApp — le message que le MA lit sur son téléphone
    const msgAnna = planNachricht(ANNA.name, week, E, 0, {}, sd);
    expect(msgAnna, "il porte son nom").toContain(ANNA.name);
    expect(msgAnna, "et le chantier").toContain("Speyer Bf");
    expect(msgAnna, "l'adresse").toContain("Bahnhofstr. 1, Speyer");
    expect(msgAnna, "le point de rendez-vous").toContain("Parkplatz Süd");
    expect(msgAnna, "l'interlocuteur").toContain("Herr Klein");
    expect(msgAnna, "l'itinéraire").toContain("google.com/maps/dir");
    expect(msgAnna, "le total d'heures").toMatch(/h netto/);
    expect(msgAnna, "elle est Sakra du lundi").toContain("Du bist Sakra");
    // 21.10.2026, Wortlaut 552 : le 200 s'appelle HELFER ; Anna, Sakra, lit le numéro.
    expect(msgAnna, "son coéquipier avec sa fonction et son numéro").toContain("Bernd Klein (200 HELFER · +4915199999)");
    expect(msgAnna, "le matériel du jour").toContain("ATWS-Signalgeber");
    expect(msgAnna, "et son véhicule").toContain("Du fährst");

    // le message de Bernd est un AUTRE message — aucune fuite entre collègues
    const msgBernd = planNachricht(BERND.name, week, E, 0, {}, sd);
    expect(msgBernd).toContain(BERND.name);
    expect(msgBernd, "Bernd ne voit pas les jours d'Anna").not.toContain("Dienstag");
    // Wortlaut 552 : le Helfer lit sa fonction, l'équipe, la Sakra, le Treffpunkt
    // et le matériel ; l'Ansprechpartner et les numéros restent au Sakra.
    expect(msgBernd, "l'Ansprechpartner reste au Sakra").not.toContain("Herr Klein");
    expect(msgBernd, "la Sakra est nommée, marquée").toContain("Anna");
    expect(msgBernd, "le matériel aussi").toContain("ATWS-Signalgeber");
    expect(msgAnna).not.toBe(msgBernd);

    // la liste des destinataires = ceux qui ont un Schicht
    expect(planEmpfaenger(E).sort()).toEqual([ANNA.name, BERND.name].sort());
    const alle = planNachrichtenAlle(week, E, 0, {}, sd);
    expect(alle.split(PLAN_TRENNER), "un bloc par MA planifié").toHaveLength(2);

    // ③④ retour WhatsApp saisi puis validé par l'Einsatzleitung
    const mo = schichtVon(week, 0);
    const di = schichtVon(week, 1);
    const rMo = await rueckRepository.erfassen(neueRueckmeldung({
      tag: TAG, name: ANNA.name, umfang: "schicht", schichtKey: keyVon(mo),
      // §3.4 : la Schicht est passée — inscrire à sa place exige un motif.
      antwort: "bestaetigt", grund: "Antwort per WhatsApp, Schicht war bereits vorbei", erfasstVon: "Einsatzleitung",
    }));
    const rDi = await rueckRepository.erfassen(neueRueckmeldung({
      tag: TAG, name: ANNA.name, umfang: "schicht", schichtKey: keyVon(di),
      antwort: "abgelehnt", grund: "privat", erfasstVon: "Einsatzleitung",
    }));
    let d2 = await bestaetigungRepository.list(TAG);
    let st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(mo.id).st,
      "③ saisi mais pas encore validé : le tableau ne bouge PAS").not.toBe("bestaetigt");

    await rueckRepository.validieren({ id: rMo.id, week, entschiedenVon: "Einsatzleitung" });
    await rueckRepository.validieren({ id: rDi.id, week, entschiedenVon: "Einsatzleitung" });
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(mo.id).st, "④ après validation, le tableau suit").toBe("bestaetigt");
    expect(st.get(di.id).st, "…et le refus aussi").toBe("abgelehnt");

    // ⑥⑦ l'heure change → la coche TIENT (ordre de le propriétaire du 22.10, 15 h 12,
    // famille clause 553 : l'Uhrzeit ne périme plus une Bestätigung — avant
    // cet ordre, elle sautait ici), et le message régénéré porte l'heure neuve
    const altFingerprint = fingerprint(snapVon(week, mo));
    week.blocks[0].days[0].uhrzeit = "05:30-13:30";
    E = weekEinsaetze(week);
    const moNeu = schichtVon(week, 0);
    expect(fingerprint(snapVon(week, moNeu)),
      "l'empreinte stockée garde l'heure").not.toBe(altFingerprint);
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(moNeu.id).st, "⑥ la coche verte tient (ordre du 22.10)").toBe("bestaetigt");

    const msgNeu = planNachricht(ANNA.name, week, E, 0, {}, sd);
    expect(msgNeu, "⑦ le message régénéré porte la nouvelle heure").toContain("05:30-13:30");
    // La différence doit tenir au SEUL lundi : les autres jours sont intacts.
    const montagBlock = (m) => m.split("\n\n").find((b) => b.startsWith("*Montag"));
    expect(montagBlock(msgNeu)).toContain("05:30-13:30");
    expect(montagBlock(msgNeu), "le lundi ne porte plus l'ancienne heure").not.toContain("07:00-15:00");
    expect(montagBlock(msgAnna), "…qu'il portait avant").toContain("07:00-15:00");

    // ⑧ elle re-confirme
    await bestaetigungRepository.antwort({
      tag: TAG, name: ANNA.name, schichtKey: keyVon(moNeu), status: "bestaetigt",
      snap: snapVon(week, moNeu), quelle: "app", alleSchichten: [],
    });
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(moNeu.id).st).toBe("bestaetigt");

    // ⑨ le chantier change → la coche saute de nouveau
    week.blocks[0].titles[0] = "Karlsruhe Gbf";
    const moAnders = schichtVon(week, 0);
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(moAnders.id).st,
      "⑨ après le changement de chantier, la confirmation de ⑧ ne vaut plus").not.toBe("bestaetigt");

    // ⑩ elle refuse cette fois → l'Einsatzleitung est notifiée
    _resetDemo();
    await bestaetigungRepository.antwort({
      tag: TAG, name: ANNA.name, schichtKey: keyVon(moAnders), status: "abgelehnt",
      grund: "zu weit", snap: snapVon(week, moAnders), quelle: "app", alleSchichten: [],
    });
    const nEl = await glockeDispo("einsatzleiter");
    expect(nEl.some((x) => /abgelehnt|Absage|zu weit/i.test(txt(x))),
      "⑩ le refus atteint la planification").toBe(true);

    // ⑫ Krankmeldung pour mercredi → kritisch
    _resetDemo();
    await notificationsRepository.sende({
      an: "dispo:einsatzleiter", typ: "antrag_neu", prioritaet: "kritisch",
      id: "antrag:krank-anna", titel: "Neu: Krankmeldung",
      text: `${ANNA.name} · ab 2026-07-22`, ziel: { view: "antr" },
    });
    const nKrank = await glockeDispo("einsatzleiter");
    // Cibler NOTRE notification par son id : le banc de démo en contient déjà
    // une du même intitulé, et la confondre masquerait le vrai comportement.
    const krank = nKrank.find((x) => x.id === "antrag:krank-anna");
    expect(krank, "⑫ la maladie doit arriver").toBeTruthy();
    expect(krank.prioritaet, "…et en priorité critique").toBe("kritisch");

    // ⑬ mercredi passe en Ausfallschicht bezahlt
    week.blocks[0].days[2].status = "Ausfallschicht bezahlt";
    E = weekEinsaetze(week);
    const miNeu = E.find((e) => e.name === ANNA.name && e.tag === 2);
    expect(miNeu.wirk.lohn, "⑬ payé…").toBe(true);
    expect(miNeu.wirk.zuschl, "…mais sans majoration").toBe(false);

    // ⑭⑮ « nicht durchgeführt » jeudi → notifié, note en baisse
    _resetDemo();
    await durchfuehrungRepository.setzen({
      tag: TAG, name: ANNA.name, maId: ANNA.id, schichtKey: "b0:t3:p0",
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen",
      akteur: "Einsatzplanung", baustelle: "Speyer Bf",
    });
    const nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /nicht durchgeführt/i.test(txt(x))), "⑮ Anna est prévenue").toBe(true);
    let note = await notationRepository.uebersicht();
    const negativ = note.bewertungEreignisse.filter((e) => e.refTabelle === "durchfuehrung");
    expect(negativ, "la note enregistre l'absence").toHaveLength(1);
    expect(negativ[0].delta).toBeLessThan(0);

    E = weekEinsaetze(week);
    expect(E.find((e) => e.name === ANNA.name && e.tag === 3).wirk.zaehlt,
      "⑭ jeudi ne compte plus").toBe(false);

    // ⑯ l'Einsatzleiter annule son erreur
    await durchfuehrungRepository.setzen({
      tag: TAG, name: ANNA.name, maId: ANNA.id, schichtKey: "b0:t3:p0",
      status: "offen", akteur: "Einsatzplanung",
    });
    expect(weekEinsaetze(week).find((e) => e.name === ANNA.name && e.tag === 3).wirk.zaehlt,
      "⑯ jeudi compte de nouveau").toBe(true);
    note = await notationRepository.uebersicht();
    const nachRuecknahme = note.bewertungEreignisse.filter((e) => e.refTabelle === "durchfuehrung");
    expect(nachRuecknahme.length,
      "la note doit REMONTER : l'événement négatif est retiré ou compensé").toBeLessThanOrEqual(1);
    if (nachRuecknahme.length === 1)
      expect(nachRuecknahme.reduce((s, e) => s + e.delta, 0),
        "…solde de note neutre après l'annulation").toBe(0);
  });
});
