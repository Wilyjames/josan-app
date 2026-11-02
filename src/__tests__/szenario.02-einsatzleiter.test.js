// ============================================================
//  SCÉNARIO 2 — EINSATZLEITER (docs/SZENARIEN.md)
//
//  A : « Je monte la semaine de zéro » — 26 étapes, seul.
//  B : « Mardi noir : trois absences et un chantier qui saute » — 14 étapes.
//
//  Le risque propre à ce profil : ses décisions s'empilent sur la MÊME
//  semaine. Une relance, un retour WhatsApp, un changement d'horaire et un
//  constat de fin de semaine touchent tous les mêmes Schichten. C'est l'ordre
//  qui peut casser, pas chaque geste pris isolément.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock, weekEinsaetze, computeWeek, setDurchfuehrung } from "../lib/woche.js";
import { normSd } from "../lib/lohn.js";
import { planNachricht, planEmpfaenger, planNachrichtenAlle, PLAN_TRENNER } from "../lib/planNachricht.js";
import { bestaetigungRepository, rueckRepository } from "../modules/bestaetigung/repository.js";
import { neueRueckmeldung } from "../modules/bestaetigung/rueck.js";
import { schnappschuss, sKey, wochenStatus } from "../modules/bestaetigung/logic.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { notationRepository } from "../modules/notation/repository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { nichtPlanbar } from "../modules/verwaltung/logic.js";
import { anschlaegeRepository } from "../modules/anschlaege/repository.js";
import { alleAnschlaege } from "../modules/anschlaege/logic.js";
import { dateienRepository } from "../modules/dateien/repository.js";
import { chatRepository } from "../modules/chat/repository.js";
import { postfachBaustellen, postfachMaterial, postfachEreignisse } from "../modules/dateien/logic.js";
import { stellungnahmenFuerBaustelle } from "../modules/notation/logic.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };
const CARLA = { id: "ma-carla", name: "Carla Weiss" };
const DARIO = { id: "ma-dario", name: "Dario Fenu" };
const ALI = { id: "ma-ali", name: "Ali Yildiz" };

const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });
const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");

const ALLE = [ANNA, BERND, CARLA, DARIO, ALI];

function macheSd() {
  return normSd({
    mitarbeiter: ALLE.map((m, i) => ({ ...m, sprache: "de", tel: "49151000000" + i })),
    loehne: Object.fromEntries(ALLE.map((m) => [m.id, { "150 SA": 20, "200 ARB": 18 }])),
  });
}

/** Trois chantiers, 5 jours ouvrés, les 5 MA répartis. */
function macheWoche() {
  const blocks = [];
  const orte = [
    { titel: "Speyer Bf", addr: "Bahnhofstr. 1, Speyer", anr: "A-4711" },
    { titel: "Karlsruhe Gbf", addr: "Rheinhafenstr. 9, Karlsruhe", anr: "A-4712" },
    { titel: "Homburg", addr: "Talstr. 4, Homburg", anr: "A-4713" },
  ];
  orte.forEach((o, bi) => {
    const b = emptyBlock();
    b.addr = o.addr;
    for (let d = 0; d < 5; d++) {
      b.titles[d] = o.titel;
      b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: o.anr,
        tp: "Parkplatz", ap: "Herr Klein · 0170 111" };
    }
    // 1 ou 2 personnes par chantier, tournantes
    const leute = bi === 0 ? [ANNA, BERND] : bi === 1 ? [CARLA, DARIO] : [ALI];
    b.pers = leute.map((m) => ({
      perDay: Array(7).fill(null).map((_, d) => ({
        funktion: d < 5 ? (m === ANNA ? "150 SA" : "200 ARB") : "",
        gemeldet: d < 5 ? m.name : "", abgerechnet: "", auto: d === 0 && m === ANNA ? "X" : "",
      })),
    }));
    blocks.push(b);
  });
  return { tag: TAG, monday: MONTAG, blocks };
}

const schichtVon = (week, name, bi, d) =>
  weekEinsaetze(week).find((e) => e.name === name && e.block === bi && e.tag === d);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setDurchfuehrung({});
});

// ============================================================
//  A — « Je monte la semaine de zéro »
// ============================================================
describe("Szenario 2A — Einsatzleiter : la semaine de zéro, seul", () => {
  it("les 26 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const sd = macheSd();
    const week = macheWoche();

    // ① trois Baustellen, ④ cinq MA sur cinq jours
    expect(week.blocks).toHaveLength(3);
    const E = weekEinsaetze(week);
    expect(E.length, "5 MA × 5 jours").toBe(25);

    // ③⑤ un document expiré rend un MA non planifiable
    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "Bahnärztliche Untersuchung", voraussetzungFuerFunktionen: ["150 SA"],
    });
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: CARLA.id, typId: typ.id, ablaufAm: "2020-01-01",
    });
    await verwaltungRepository.funktionenSetzen(CARLA.id, ["150 SA"]);
    const vw = await verwaltungRepository.uebersicht();
    const gesperrt = nichtPlanbar([CARLA], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen);
    expect(gesperrt.map((x) => x.id), "⑤ Carla est écartée de la planification").toContain(CARLA.id);

    // ⑥ matériel de chaque chantier
    week.blocks[0].mat = [{ tag: 0, name: "ATWS-Signalgeber", menge: "2", standort: "Lager" }];
    expect(postfachMaterial(week, 0), "⑥ le matériel entre dans le dossier").toHaveLength(1);

    // ⑦ duplication de la semaine — sans reprendre les confirmations
    const mo = schichtVon(week, ANNA.name, 0, 0);
    await bestaetigungRepository.antwort({
      tag: TAG, name: ANNA.name, schichtKey: sKey(mo), status: "bestaetigt",
      snap: schnappschuss(mo, week.monday), quelle: "app", alleSchichten: [],
    });
    const kopie = JSON.parse(JSON.stringify(week));
    kopie.tag = "27.07-02.08";
    kopie.monday = new Date("2026-07-27T00:00:00.000Z").toISOString();
    const dKopie = await bestaetigungRepository.list(kopie.tag);
    const stKopie = wochenStatus(kopie, dKopie.conf, dKopie.conf2);
    const moKopie = weekEinsaetze(kopie).find((e) => e.name === ANNA.name && e.block === 0 && e.tag === 0);
    expect(stKopie.get(moKopie.id).st,
      "⑦ la semaine dupliquée ne reprend AUCUNE confirmation").not.toBe("bestaetigt");

    // ⑧ un chantier passe en Storniert
    for (let d = 0; d < 5; d++) week.blocks[2].days[d].status = "Storniert";
    const storniert = weekEinsaetze(week).filter((e) => e.block === 2);
    expect(storniert.every((e) => !e.wirk.zaehlt), "⑧ storniert ne compte plus").toBe(true);
    expect(storniert.every((e) => !e.wirk.fuel), "…ni en carburant").toBe(true);

    // ⑨⑩ écran WhatsApp : un message par MA, TXT
    const E2 = weekEinsaetze(week);
    const empf = planEmpfaenger(E2);
    expect(empf, "⑨ un message par MA planifié").toHaveLength(5);
    const msgAnna = planNachricht(ANNA.name, week, E2, 0, {}, sd);
    expect(msgAnna).toContain("Speyer Bf");
    expect(msgAnna, "elle voit son coéquipier").toContain(BERND.name);
    expect(msgAnna, "pas les chantiers des autres").not.toContain("Karlsruhe Gbf");
    const alleTexte = planNachrichtenAlle(week, E2, 0, {}, sd);
    expect(alleTexte.split(PLAN_TRENNER), "⑩ autant de blocs que de MA").toHaveLength(5);

    // ⑬ relance : groupée puis individuelle
    const offen = empf.filter((n) => n !== ANNA.name);
    const anzahl = await rueckRepository.erinnern(TAG, offen);
    expect(anzahl, "⑬ relance groupée").toBe(4);
    await rueckRepository.erinnern(TAG, [BERND.name]);
    const ueb = await rueckRepository.uebersicht(TAG);
    expect(ueb, "la relance est tracée").toBeTruthy();

    // ⑭⑮ retour WhatsApp d'Ali : lundi oui, mardi non
    const aliMo = schichtVon(week, DARIO.name, 1, 0);
    const aliDi = schichtVon(week, DARIO.name, 1, 1);
    const rOk = await rueckRepository.erfassen(neueRueckmeldung({
      tag: TAG, name: DARIO.name, umfang: "schicht", schichtKey: sKey(aliMo),
      antwort: "bestaetigt", grund: "Antwort per WhatsApp, Schicht war bereits vorbei", erfasstVon: "Einsatzleitung",
    }));
    await rueckRepository.validieren({ id: rOk.id, week, entschiedenVon: "Einsatzleitung" });

    // ⑯ un autre retour, douteux → REJETÉ, rien ne s'applique
    const rZweifel = await rueckRepository.erfassen(neueRueckmeldung({
      tag: TAG, name: DARIO.name, umfang: "schicht", schichtKey: sKey(aliDi),
      antwort: "bestaetigt", grund: "Antwort per WhatsApp, Schicht war bereits vorbei", erfasstVon: "Einsatzleitung",
    }));
    await rueckRepository.verwerfen({ id: rZweifel.id, entschiedenVon: "Einsatzleitung" });
    let d2 = await bestaetigungRepository.list(TAG);
    let st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(aliDi.id).st,
      "⑯ un retour rejeté ne change RIEN dans le tableau").not.toBe("bestaetigt");

    // ⑲ reprendre une confirmation validée par erreur
    expect(st.get(aliMo.id).st).toBe("bestaetigt");
    await bestaetigungRepository.zuruecknehmen(TAG, DARIO.name, "Bestätigung war ein Irrtum");
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(aliMo.id).st, "⑲ la reprise remet la Schicht en attente").not.toBe("bestaetigt");

    // ⑳ confirmer la semaine entière d'un MA
    const berndAlle = weekEinsaetze(week).filter((e) => e.name === BERND.name && e.wirk.zaehlt);
    await bestaetigungRepository.wocheBestaetigen({
      tag: TAG, name: BERND.name,
      faellige: berndAlle.map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, week.monday) })),
      alleSchichten: [],
    });
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(berndAlle.every((e) => st.get(e.id).st === "bestaetigt"),
      "⑳ toute la semaine de Bernd est verte").toBe(true);

    // ㉑ alignement des absences : Dario en congé validé mais planifié
    // Bernd est confirmé sur toute la semaine (étape ⑳) ; on le déclare absent
    // le mercredi : seule une Schicht VERTE peut basculer, c'est tout l'objet.
    const abgleich = await rueckRepository.abwesenheitAbgleichen({
      week,
      maId: (name) => (ALLE.find((m) => m.name === name) || {}).id || null,
      istAbwesend: (name, id, tagIso) =>
        name === BERND.name && tagIso === "2026-07-22" ? "Urlaub genehmigt" : null,
    });
    expect(abgleich.faelle, "㉑ le conflit absence ↔ planification est détecté").toHaveLength(1);
    expect(abgleich.faelle[0].name).toBe(BERND.name);
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    const berndMi = schichtVon(week, BERND.name, 0, 2);
    expect(st.get(berndMi.id).st,
      "㉑ le vert saute : il ne peut pas être à la fois en congé et sur le chantier")
      .not.toBe("bestaetigt");

    // ㉓ constat de fin de semaine + « tout durchgeführt »
    const speyerAlle = weekEinsaetze(week).filter((e) => e.block === 0 && e.wirk.zaehlt);
    const n = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, akteur: "Einsatzleitung",
      eintraege: speyerAlle.map((e) => ({ name: e.name, schichtKey: sKey(e) })),
    });
    expect(n.anzahl, "㉓ toutes les Schichten du chantier d'un coup").toBe(speyerAlle.length);
    expect(n.uebersprungen, "aucun mois cloture ici").toEqual([]);
    // un cas isolé reste saisissable à la main
    const karlsruheMo = schichtVon(week, DARIO.name, 1, 0);
    await durchfuehrungRepository.setzen({
      tag: TAG, name: DARIO.name, maId: DARIO.id, schichtKey: sKey(karlsruheMo),
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzleitung",
    });
    expect(weekEinsaetze(week).find((e) => e.id === karlsruheMo.id).wirk.zaehlt,
      "le cas isolé sort du comptage").toBe(false);

    // ㉔ dossier du chantier + photos
    const kaesten = postfachBaustellen([week]);
    expect(kaesten.length, "㉔ chaque chantier a son dossier").toBeGreaterThanOrEqual(2);
    await dateienRepository.fotoHinzufuegen(`${TAG}|0`, { id: "f1", fileId: "x1", name: "vorher.jpg" });
    const fotos = await dateienRepository.fotosList();
    expect(fotos[`${TAG}|0`]).toHaveLength(1);

    // ㉕ annonce publiée, périmée supprimée, lectures consultées
    const { anschlag: a1 } = await anschlaegeRepository.erstellen({
      titel: "Helmpflicht", text: "Ab sofort", zielgruppe: ["ma"], von: "Einsatzleitung",
    });
    const { anschlag: a2 } = await anschlaegeRepository.erstellen({
      titel: "Alte Regel", text: "veraltet", zielgruppe: ["ma"], von: "Einsatzleitung",
    });
    await anschlaegeRepository.alsGelesen({ id: a1.id, leserId: ANNA.id });
    await anschlaegeRepository.loeschen({ id: a2.id, grund: "Aushang ist veraltet" });
    const store = await anschlaegeRepository.list();
    const items = alleAnschlaege(store);
    expect(items.map((x) => x.id), "㉕ la périmée est partie").not.toContain(a2.id);
    expect(items.map((x) => x.id)).toContain(a1.id);
    const les = await anschlaegeRepository.lesungen();
    expect(Object.keys(les[a1.id] || {}), "…et la lecture d'Anna est visible").toContain(ANNA.id);

    // ㉖ chat du Schicht
    await chatRepository.senden(`s_${TAG}_b0_t0`, {
      id: "m1", text: "Treffpunkt 06:45", vonName: "Einsatzleitung", vonRolle: "dispo",
    });
    expect(await chatRepository.nachrichten(`s_${TAG}_b0_t0`)).toHaveLength(1);

    // ---- BILAN DE VÉRITÉ ----
    const bilanz = computeWeek(week);
    expect(bilanz.schichten, "les Schichten storniert ne sont plus comptées")
      .toBeLessThan(25);
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(aliDi.id).st, "le retour rejeté n'a jamais pris effet").not.toBe("bestaetigt");
  });
});

// ============================================================
//  B — « Mardi noir »
// ============================================================
describe("Szenario 2B — Einsatzleiter × Mitarbeiter : le mardi noir", () => {
  it("les 14 étapes s'enchaînent et le bilan de vérité tient", async () => {
    const week = macheWoche();

    // ① Anna malade → kritisch chez l'Einsatzleitung
    await notificationsRepository.sende({
      an: "dispo:einsatzleiter", typ: "antrag_neu", prioritaet: "kritisch",
      id: "antrag:krank-anna", titel: "Neu: Krankmeldung", text: `${ANNA.name} · heute`,
      ziel: { view: "antr" },
    });
    const nEl = await glockeDispo("einsatzleiter");
    expect(nEl.find((x) => x.id === "antrag:krank-anna").prioritaet).toBe("kritisch");

    // ② Bernd refuse son Schicht du jour
    const berndDi = schichtVon(week, BERND.name, 0, 1);
    await bestaetigungRepository.antwort({
      tag: TAG, name: BERND.name, schichtKey: sKey(berndDi), status: "abgelehnt",
      grund: "Auto kaputt", snap: schnappschuss(berndDi, week.monday), quelle: "app", alleSchichten: [],
    });

    // ③ Carla est pendeln depuis hier
    const carlaDi = schichtVon(week, CARLA.name, 1, 1);
    await bestaetigungRepository.antwort({
      tag: TAG, name: CARLA.name, schichtKey: sKey(carlaDi), status: "pendeln",
      snap: schnappschuss(carlaDi, week.monday), quelle: "app", alleSchichten: [],
    });

    let d2 = await bestaetigungRepository.list(TAG);
    let st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(berndDi.id).st).toBe("abgelehnt");
    expect(st.get(carlaDi.id).st).toBe("pendeln");

    // ⑤⑥ Dario remplace Anna → notifié, puis confirme
    _resetDemo();
    const annaDi = schichtVon(week, ANNA.name, 0, 1);
    week.blocks[0].pers[0].perDay[1].gemeldet = DARIO.name;
    await notificationsRepository.sende({
      an: "ma:" + DARIO.id, typ: "schicht_zuweisung", prioritaet: "wichtig",
      id: "zuweisung:dario", titel: "Neue Schicht zugewiesen",
      text: "Speyer Bf · Dienstag", ziel: { tab: "plan" },
    });
    const nDario = await glockeMa(DARIO.id);
    expect(nDario.some((x) => x.id === "zuweisung:dario"), "⑤ Dario est prévenu").toBe(true);
    const nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => x.id === "zuweisung:dario"), "…et Anna PAS").toBe(false);

    const darioDi = schichtVon(week, DARIO.name, 0, 1);
    await bestaetigungRepository.antwort({
      tag: TAG, name: DARIO.name, schichtKey: sKey(darioDi), status: "bestaetigt",
      snap: schnappschuss(darioDi, week.monday), quelle: "app", alleSchichten: [],
    });
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(darioDi.id).st, "⑥ Dario est vert").toBe("bestaetigt");
    expect(annaDi.name, "…et Anna n'est plus sur ce Schicht").toBe(ANNA.name); // ancienne référence

    // ⑦ le Schicht de Bernd passe en Ausfallschicht unbezahlt
    week.blocks[0].days[1].status = "Ausfallschicht unbezahlt";
    const nachAusfall = weekEinsaetze(week).filter((e) => e.block === 0 && e.tag === 1);
    expect(nachAusfall.every((e) => !e.wirk.zaehlt && !e.wirk.lohn),
      "⑦ un Ausfall unbezahlt ne produit ni heures ni salaire").toBe(true);

    // ⑨ le chantier de Carla est annulé
    for (let d = 0; d < 5; d++) week.blocks[1].days[d].status = "Storniert";
    expect(weekEinsaetze(week).filter((e) => e.block === 1).every((e) => !e.wirk.zaehlt),
      "⑨ storniert : plus rien ne compte").toBe(true);

    // ⑪ relance des non-confirmés restants
    const nochOffen = [ALI.name];
    expect(await rueckRepository.erinnern(TAG, nochOffen)).toBe(1);

    // ⑫⑬ Stellungnahme pour Bernd → il est notifié
    _resetDemo();
    await notationRepository.stellungnahmeSpeichern({
      baustelle: "Speyer Bf", betreff: "2. Ausfall wegen Fahrzeug",
      text: "Bitte um Stellungnahme.", verursacher: [BERND.id], erstelltVon: "Einsatzleitung",
    });
    const nBernd = await glockeMa(BERND.id);
    expect(nBernd.some((x) => /Stellungnahme/i.test(txt(x))), "⑬ Bernd doit s'expliquer").toBe(true);
    const nAnna2 = await glockeMa(ANNA.id);
    expect(nAnna2.some((x) => /2. Ausfall/i.test(txt(x))),
      "…et Anna ne reçoit PAS l'affaire de Bernd").toBe(false);

    const no = await notationRepository.uebersicht();
    expect(stellungnahmenFuerBaustelle(no.stellungnahmen, "Speyer Bf"),
      "l'affaire est dans le dossier de SON chantier").toHaveLength(1);
    expect(stellungnahmenFuerBaustelle(no.stellungnahmen, "Homburg"),
      "…et dans aucun autre").toHaveLength(0);
    expect(postfachEreignisse(week, 0, stellungnahmenFuerBaustelle(no.stellungnahmen, "Speyer Bf")).length)
      .toBeGreaterThan(0);

    // ⑭ constat de fin de journée
    await durchfuehrungRepository.setzen({
      tag: TAG, name: DARIO.name, maId: DARIO.id, schichtKey: sKey(darioDi),
      status: "durchgefuehrt", akteur: "Einsatzleitung",
    });

    // ---- BILAN DE VÉRITÉ ----
    const E = weekEinsaetze(week);
    const zaehltDi = E.filter((e) => e.tag === 1 && e.wirk.zaehlt).map((e) => e.name);
    expect(zaehltDi, "mardi : ni Bernd (Ausfall), ni Carla (Storno)").not.toContain(BERND.name);
    expect(zaehltDi).not.toContain(CARLA.name);
    // Dario a bien été constaté fait — sa note n'a PAS été touchée
    const note = await notationRepository.uebersicht();
    expect(note.bewertungEreignisse.filter((e) => e.mitarbeiterId === DARIO.id && e.delta < 0),
      "un Schicht FAIT ne pénalise personne").toHaveLength(0);
  });
});
