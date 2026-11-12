// ============================================================
//  BLOC 27b — AUDIT GLOBAL, PROFIL P02 : EINSATZLEITUNG
//  (Wortlaut 83 : « tu dois tester tout les profil et tout les fonctions
//   de chaque profil » — 50 scénarios clés selon le concept et les
//   Anforderungen de chaque fonction de l'Einsatzleitung.)
//
//  Fonctions couvertes : la semaine et les 8 statuts de Schicht (+ trace),
//  la porte de Bestätigung (rouge/vert, einzel/semaine, WhatsApp-Rücklauf
//  validé), Team vom Vortag, l'assistant de planification (documents,
//  absences, charge), présence/Durchführung, Stellungnahme, le matériel du
//  Baustellenkasten, le dossier du chantier, les notifications ciblées,
//  l'horizon illimité (ladeplan) et la cascade Baustelle (n°77).
// ============================================================
import { namensSchluessel } from "../lib/format.js"; // n°345
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import {
  emptyBlock, weekEinsaetze, computeWeek, setDurchfuehrung, setBestaetigungsTor,
  weekAuslastung, AUSLASTUNG_SEUIL_H, buildAbsences, isAbsent, nextShifts,
} from "../lib/woche.js";
import { normSd } from "../lib/lohn.js";
import { setVerlaufAkteur, verlaufListe } from "../lib/verlauf.js";
import { schichtStatusSpur } from "../lib/planspur.js";
import { wochenFenster, inBloecken, ordneNachIndex } from "../lib/ladeplan.js";
import { letzterTagMitTeam, teamVomVortagAnwenden } from "../lib/vortag.js";
import { baustellenLoeschplan, baustelleSidecarsLoeschen, BAUSTELLE_DELETE_AUDIT_KEY } from "../lib/baustelleCascade.js";
import { planNachricht, planEmpfaenger, planNachrichtenAlle, PLAN_TRENNER } from "../lib/planNachricht.js";
import { bestaetigungRepository, rueckRepository } from "../modules/bestaetigung/repository.js";
import { neueRueckmeldung } from "../modules/bestaetigung/rueck.js";
import { schnappschuss, sKey, wochenStatus } from "../modules/bestaetigung/logic.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { notationRepository } from "../modules/notation/repository.js";
import { stellungnahmenFuerBaustelle } from "../modules/notation/logic.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { nichtPlanbar } from "../modules/verwaltung/logic.js";
import { dateienRepository } from "../modules/dateien/repository.js";
import { postfachBaustellen, postfachMaterial, postfachEreignisse } from "../modules/dateien/logic.js";
import { chatRepository } from "../modules/chat/repository.js";
import {
  istStornoStatus, stornoNotifikationen, baustelleGeloeschtNotif,
  schichtZuweisungNotif, schichtAenderungNotif, zuweisungStatusNotif, materialGeplantNotif,
} from "../modules/notifications/ereignisse.js";

const TAG = "03.08-09.08";
const MONTAG = new Date("2026-08-03T00:00:00.000Z").toISOString();
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };
const CARLA = { id: "ma-carla", name: "Carla Weiss" };
const DARIO = { id: "ma-dario", name: "Dario Fenu" };
const ALI = { id: "ma-ali", name: "Ali Yildiz" };
const ALLE = [ANNA, BERND, CARLA, DARIO, ALI];
const maIdVon = (name) => (ALLE.find((m) => m.name === name) || {}).id || null;

const glockeMa = (id) => notificationsRepository.list({ art: "ma", id });
const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });

function macheSd() {
  return normSd({
    mitarbeiter: ALLE.map((m, i) => ({ ...m, sprache: "de", tel: "49151000000" + i })),
    loehne: Object.fromEntries(ALLE.map((m) => [m.id, { "150 SA": 20, "200 ARB": 18 }])),
  });
}

/** Trois chantiers, 5 jours ouvrés, les 5 MA répartis — la semaine type. */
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
    const leute = bi === 0 ? [ANNA, BERND] : bi === 1 ? [CARLA, DARIO] : [ALI];
    b.pers = leute.map((m) => ({
      perDay: Array(7).fill(null).map((_, d) => ({
        funktion: d < 5 ? (m === ANNA ? "150 SA" : "200 ARB") : "",
        gemeldet: d < 5 ? m.name : "", abgerechnet: "", auto: "",
      })),
    }));
    blocks.push(b);
  });
  return { tag: TAG, monday: MONTAG, blocks };
}

const schichtVon = (week, name, bi, d) =>
  weekEinsaetze(week).find((e) => e.name === name && e.block === bi && e.tag === d);
const statusKarte = async (week) => {
  const d = await bestaetigungRepository.list(TAG);
  return wochenStatus(week, d.conf, d.conf2);
};

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setDurchfuehrung({});
  // La porte de Bestätigung est un état de module armé par list() — sans ce
  // reset, la porte du test précédent jugerait la semaine du test suivant.
  setBestaetigungsTor(null);
  setVerlaufAkteur(null);
});

// ============================================================
//  A · LA SEMAINE ET LES STATUTS DE SCHICHT (8)
// ============================================================
describe("A · la semaine et les statuts de Schicht", () => {
  it("A1 · la semaine type se monte : 3 Baustellen, 5 MA, 25 Einsätze comptés", () => {
    const week = macheWoche();
    expect(week.blocks).toHaveLength(3);
    expect(weekEinsaetze(week)).toHaveLength(25);
    expect(computeWeek(week).schichten).toBe(25);
  });
  it("A2 · Storniert coupe TOUT : ni heures, ni Lohn, ni carburant", () => {
    const week = macheWoche();
    for (let d = 0; d < 5; d++) week.blocks[2].days[d].status = "Storniert";
    const st = weekEinsaetze(week).filter((e) => e.block === 2);
    expect(st.every((e) => !e.wirk.zaehlt && !e.wirk.lohn && !e.wirk.fuel)).toBe(true);
  });
  it("A3 · Ausfall bezahlt paie, Ausfall unbezahlt ne paie pas (n°55 : la nuance vit)", () => {
    const week = macheWoche();
    week.blocks[0].days[0].status = "Ausfallschicht bezahlt";
    week.blocks[0].days[1].status = "Ausfallschicht unbezahlt";
    const mo = weekEinsaetze(week).filter((e) => e.block === 0 && e.tag === 0);
    const di = weekEinsaetze(week).filter((e) => e.block === 0 && e.tag === 1);
    expect(mo.every((e) => !!e.wirk.lohn), "bezahlt → la firme paie").toBe(true);
    expect(di.every((e) => !e.wirk.lohn), "unbezahlt → pas de Lohn").toBe(true);
  });
  it("A4 · les quatre statuts d'annulation sont reconnus, les autres non", () => {
    for (const s of ["Storniert", "Ausfallschicht", "Ausfallschicht bezahlt", "Ausfallschicht unbezahlt"])
      expect(istStornoStatus(s), s).toBe(true);
    expect(istStornoStatus("geplant")).toBe(false);
    expect(istStornoStatus("Erfolgreich")).toBe(false);
  });
  it("A5 · CHAQUE changement de statut trace au Verlauf : qui, quoi, quand, pourquoi (Bloc 3)", async () => {
    setVerlaufAkteur({ name: "le propriétaire", rolle: "einsatzleiter" });
    const week = macheWoche();
    await schichtStatusSpur({ week, bi: 0, d: 2, alt: "geplant", neu: "Storniert", grund: "Kunde hat abgesagt" });
    const [ev] = await verlaufListe("planung");
    expect(ev.aktion).toBe("schicht_status_geaendert");
    expect([ev.vorher, ev.nachher]).toEqual(["geplant", "Storniert"]);
    expect(ev.akteur).toBe("le propriétaire");
    expect(ev.rolle).toBe("einsatzleiter");
    expect(ev.grund).toBe("Kunde hat abgesagt");
    expect(ev.ref.baustelle).toBe("Speyer Bf");
  });
  it("A6 · Storno d'un jour : chaque MA planifié est prévenu — sauf qui avait déjà refusé", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, BERND.name, 0, 0);
    await bestaetigungRepository.antwort({
      tag: TAG, name: BERND.name, schichtKey: sKey(mo), status: "abgelehnt",
      grund: "krank", snap: schnappschuss(mo, week.monday), quelle: "app", alleSchichten: [],
    });
    const st = await statusKarte(week);
    const betroffen = weekEinsaetze(week).filter((e) => e.block === 0 && e.tag === 0);
    const payloads = stornoNotifikationen(betroffen, "Storniert", maIdVon, st);
    expect(payloads.map((p) => p.an), "Anna oui, Bernd (déjà refusé) non")
      .toEqual(["ma:" + ANNA.id]);
    for (const p of payloads) await notificationsRepository.sende(p);
    expect((await glockeMa(ANNA.id)).some((n) => n.typ === "baustelle_storniert")).toBe(true);
    expect((await glockeMa(BERND.id)).some((n) => n.typ === "baustelle_storniert")).toBe(false);
  });
  it("A7 · la cascade Baustelle retire le chantier de TOUTES les semaines, les autres restent (n°77)", () => {
    const w1 = macheWoche();
    const w2 = { ...macheWoche(), tag: "10.08-16.08", monday: new Date("2026-08-10T00:00:00.000Z").toISOString() };
    const plan = baustellenLoeschplan([w1, w2], { weekTag: TAG, bi: 2, baustelle: "Homburg" });
    expect(plan.refs.length).toBe(2); // présent dans les deux semaines
    expect(plan.weeks[0].blocks.map((b) => b.titles[0])).toEqual(["Speyer Bf", "Karlsruhe Gbf"]);
    expect(plan.weeks[1].blocks.map((b) => b.titles[0])).toEqual(["Speyer Bf", "Karlsruhe Gbf"]);
  });
  it("A8 · la cascade purge les données annexes du chantier et documente l'acte — rien des autres", async () => {
    const week = macheWoche();
    const plan = baustellenLoeschplan([week], { weekTag: TAG, bi: 2, baustelle: "Homburg" });
    await sSet("state:material", { inventar: [{ id: "a" }], bewegungen: [
      { id: "m1", artikelId: "a", baustelle: "Homburg" }, { id: "m2", artikelId: "a", baustelle: "Speyer Bf" }],
      rueckgaben: [], vorschlagEntscheidungen: {}, audit: [] });
    await baustelleSidecarsLoeschen(plan, { wer: "Einsatzleitung", grund: "Baustelle beendet" });
    const mat = await sGet("state:material", {});
    expect(mat.bewegungen.map((b) => b.id), "Homburg purgé, Speyer conservé").toEqual(["m2"]);
    const audit = await sGet(BAUSTELLE_DELETE_AUDIT_KEY, []);
    expect(audit.length, "l'acte de suppression est documenté").toBeGreaterThan(0);
  });
});

// ============================================================
//  B · LA PORTE DE BESTÄTIGUNG (10)
// ============================================================
describe("B · la porte de Bestätigung", () => {
  it("B1 · bestätigen une Schicht → elle passe au vert", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, ANNA.name, 0, 0);
    await bestaetigungRepository.antwort({
      tag: TAG, name: ANNA.name, schichtKey: sKey(mo), status: "bestaetigt",
      snap: schnappschuss(mo, week.monday), quelle: "app", alleSchichten: [],
    });
    expect((await statusKarte(week)).get(mo.id).st).toBe("bestaetigt");
  });
  it("B2 · ablehnen avec motif → le statut ET le motif sont conservés", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, BERND.name, 0, 0);
    await bestaetigungRepository.antwort({
      tag: TAG, name: BERND.name, schichtKey: sKey(mo), status: "abgelehnt", grund: "Auto kaputt",
      snap: schnappschuss(mo, week.monday), quelle: "app", alleSchichten: [],
    });
    const st = await statusKarte(week);
    expect(st.get(mo.id).st).toBe("abgelehnt");
    const d = await bestaetigungRepository.list(TAG);
    expect(JSON.stringify(d.conf2), "le motif ne se perd pas").toContain("Auto kaputt");
  });
  it("B3 · pendeln : le troisième statut du Mitarbeiter existe et se voit", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, CARLA.name, 1, 0);
    await bestaetigungRepository.antwort({
      tag: TAG, name: CARLA.name, schichtKey: sKey(mo), status: "pendeln",
      snap: schnappschuss(mo, week.monday), quelle: "app", alleSchichten: [],
    });
    expect((await statusKarte(week)).get(mo.id).st).toBe("pendeln");
  });
  it("B4 · einzel einzel : lundi accepté, mardi refusé — indépendants (Wortlaut)", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, ANNA.name, 0, 0);
    const di = schichtVon(week, ANNA.name, 0, 1);
    await bestaetigungRepository.antwort({
      tag: TAG, name: ANNA.name, schichtKey: sKey(mo), status: "bestaetigt",
      snap: schnappschuss(mo, week.monday), quelle: "app", alleSchichten: [],
    });
    await bestaetigungRepository.antwort({
      tag: TAG, name: ANNA.name, schichtKey: sKey(di), status: "abgelehnt",
      grund: "Privater Termin",
      snap: schnappschuss(di, week.monday), quelle: "app", alleSchichten: [],
    });
    const st = await statusKarte(week);
    expect(st.get(mo.id).st).toBe("bestaetigt");
    expect(st.get(di.id).st).toBe("abgelehnt");
  });
  it("B5 · toute la semaine d'un coup : wocheBestaetigen met tout au vert", async () => {
    const week = macheWoche();
    const alle = weekEinsaetze(week).filter((e) => e.name === BERND.name && e.wirk.zaehlt);
    await bestaetigungRepository.wocheBestaetigen({
      tag: TAG, name: BERND.name,
      faellige: alle.map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, week.monday) })),
      alleSchichten: [],
    });
    const st = await statusKarte(week);
    expect(alle.every((e) => st.get(e.id).st === "bestaetigt")).toBe(true);
  });
  it("B6 · zurücknehmen : l'Einsatzleitung reprend une validation — la Schicht repasse en attente", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, DARIO.name, 1, 0);
    await bestaetigungRepository.antwort({
      tag: TAG, name: DARIO.name, schichtKey: sKey(mo), status: "bestaetigt",
      snap: schnappschuss(mo, week.monday), quelle: "app", alleSchichten: [],
    });
    await bestaetigungRepository.zuruecknehmen(TAG, DARIO.name, "Bestätigung war ein Irrtum");
    expect((await statusKarte(week)).get(mo.id).st).not.toBe("bestaetigt");
  });
  it("B7 · Bestätigung VERSIONNÉE : l'heure change après le vert → la coche TIENT (ordre de le propriétaire du 22.10, 15 h 12)", async () => {
    // Avant le 22.10 la coche sautait (« sinon Anna se présente à la
    // mauvaise heure »). L'ordre (famille clause 553, volet 5 Istzeiten) :
    // l'Uhrzeit ne périme plus — Anna voit le nouvel horaire au miroir,
    // rien à re-signer ; date/Baustelle/Treffpunkt/fonction invalident
    // toujours (témoins au banc du volet 5).
    const week = macheWoche();
    const mo = schichtVon(week, ANNA.name, 0, 0);
    await bestaetigungRepository.antwort({
      tag: TAG, name: ANNA.name, schichtKey: sKey(mo), status: "bestaetigt",
      snap: schnappschuss(mo, week.monday), quelle: "app", alleSchichten: [],
    });
    week.blocks[0].days[0].uhrzeit = "05:00-13:00"; // l'Einsatzleiter décale la Schicht
    const st = await statusKarte(week);
    expect(st.get(schichtVon(week, ANNA.name, 0, 0).id).st).toBe("bestaetigt");
  });
  it("B8 · WhatsApp-Rücklauf : saisi PUIS validé par l'Einsatzleitung — alors seulement le tableau bouge", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, DARIO.name, 1, 0);
    const r = await rueckRepository.erfassen(neueRueckmeldung({
      tag: TAG, name: DARIO.name, umfang: "schicht", schichtKey: sKey(mo),
      antwort: "bestaetigt", grund: "Antwort per WhatsApp, Schicht war bereits vorbei", erfasstVon: "Einsatzleitung",
    }));
    expect((await statusKarte(week)).get(mo.id).st, "avant validation : RIEN ne s'applique").not.toBe("bestaetigt");
    await rueckRepository.validieren({ id: r.id, week, entschiedenVon: "Einsatzleitung" });
    expect((await statusKarte(week)).get(mo.id).st).toBe("bestaetigt");
  });
  it("B9 · un Rücklauf douteux se rejette — il ne prend JAMAIS effet (pas de conflit App↔WhatsApp)", async () => {
    const week = macheWoche();
    const di = schichtVon(week, DARIO.name, 1, 1);
    const r = await rueckRepository.erfassen(neueRueckmeldung({
      tag: TAG, name: DARIO.name, umfang: "schicht", schichtKey: sKey(di),
      antwort: "bestaetigt", grund: "Antwort per WhatsApp, Schicht war bereits vorbei", erfasstVon: "Einsatzleitung",
    }));
    await rueckRepository.verwerfen({ id: r.id, entschiedenVon: "Einsatzleitung" });
    expect((await statusKarte(week)).get(di.id).st).not.toBe("bestaetigt");
  });
  it("B10 · relance groupée puis individuelle — comptée et tracée", async () => {
    const anzahl = await rueckRepository.erinnern(TAG, [BERND.name, CARLA.name, ALI.name]);
    expect(anzahl).toBe(3);
    expect(await rueckRepository.erinnern(TAG, [BERND.name])).toBe(1);
    expect(await rueckRepository.uebersicht(TAG)).toBeTruthy();
  });
});

// ============================================================
//  C · TEAM VOM VORTAG & ASSISTANT DE PLANIFICATION (8)
// ============================================================
describe("C · Team vom Vortag & assistant de planification", () => {
  it("C1 · le Vorschlag remplit les cellules VIDES : fonction + nom", () => {
    const week = macheWoche();
    const b = week.blocks[0];
    b.pers.forEach((p) => { p.perDay[5] = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }; });
    b.days[5] = { ...b.days[5], uhrzeit: "07:00-15:00" };
    b.titles[5] = "Speyer Bf";
    const { namen } = teamVomVortagAnwenden(b, 4, 5);
    expect(namen.sort()).toEqual([ANNA.name, BERND.name].sort());
    expect(b.pers[0].perDay[5].gemeldet).toBe(ANNA.name);
  });
  it("C2 · « une modification de l'utilisateur ne doit pas être écrasée » — mot à mot", () => {
    const week = macheWoche();
    const b = week.blocks[0];
    b.pers[0].perDay[1] = { funktion: "300 SAS", gemeldet: "Timon Fremd", abgerechnet: "", auto: "X" };
    teamVomVortagAnwenden(b, 0, 1);
    expect(b.pers[0].perDay[1].funktion).toBe("300 SAS");
    expect(b.pers[0].perDay[1].gemeldet).toBe("Timon Fremd");
    expect(b.pers[0].perDay[1].auto).toBe("X");
  });
  it("C3 · letzterTagMitTeam saute les jours actifs SANS équipe", () => {
    const b = emptyBlock();
    b.days[0] = { uhrzeit: "07:00-15:00" };
    b.pers = [{ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
    b.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna", abgerechnet: "", auto: "" };
    b.days[1] = { uhrzeit: "07:00-15:00" }; // actif mais vide
    expect(letzterTagMitTeam(b, 2)).toBe(0);
    expect(letzterTagMitTeam(emptyBlock(), 3)).toBe(-1);
  });
  it("C4 · un document Pflicht expiré rend le MA NON PLANIFIABLE (verrou Bloc 9)", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "Bahnärztliche Untersuchung", voraussetzungFuerFunktionen: ["150 SA"],
    });
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: CARLA.id, typId: typ.id, ablaufAm: "2020-01-01",
    });
    await verwaltungRepository.funktionenSetzen(CARLA.id, ["150 SA"]);
    const vw = await verwaltungRepository.uebersicht();
    const gesperrt = nichtPlanbar([CARLA], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen);
    expect(gesperrt.map((x) => x.id)).toContain(CARLA.id);
  });
  it("C5 · un document VALIDE ne bloque personne", async () => {
    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "Sehtest G25", voraussetzungFuerFunktionen: ["150 SA"],
    });
    await verwaltungRepository.dokumentSpeichern({
      mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: "2099-01-01",
      pruefung: { status: "geprueft", wer: "Verwaltung" },
    });
    await verwaltungRepository.funktionenSetzen(ANNA.id, ["150 SA"]);
    const vw = await verwaltungRepository.uebersicht();
    const gesperrt = nichtPlanbar([ANNA], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen);
    expect(gesperrt.map((x) => x.id)).not.toContain(ANNA.id);
  });
  it("C6 · la CHARGE compte aussi les Schichten pas encore confirmées (pas de surplanification)", () => {
    const week = macheWoche();
    const last = weekAuslastung(week);
    expect(last[namensSchluessel(ANNA.name)], "5 jours × 8h à confirmer pèsent déjà").toBeGreaterThan(0); // n°345
    expect(AUSLASTUNG_SEUIL_H).toBe(48); // référence ArbZG §3
  });
  it("C7 · absences : seul un Antrag GENEHMIGT bloque le jour", () => {
    const abs = buildAbsences([
      { typ: "urlaub", status: "genehmigt", name: ANNA.name, von: "2026-08-05", bis: "2026-08-06", art: "Urlaub" },
      { typ: "krank", status: "offen", name: BERND.name, von: "2026-08-05" },
    ]);
    expect(isAbsent(abs, ANNA.name, new Date("2026-08-05"))).toBeTruthy();
    expect(isAbsent(abs, ANNA.name, new Date("2026-08-07"))).toBeFalsy();
    expect(isAbsent(abs, BERND.name, new Date("2026-08-05")), "non approuvé = pas de blocage").toBeFalsy();
  });
  it("C8 · alignement absence↔planification : le vert d'un MA en congé validé SAUTE", async () => {
    const week = macheWoche();
    const alle = weekEinsaetze(week).filter((e) => e.name === BERND.name && e.wirk.zaehlt);
    await bestaetigungRepository.wocheBestaetigen({
      tag: TAG, name: BERND.name,
      faellige: alle.map((e) => ({ schichtKey: sKey(e), snap: schnappschuss(e, week.monday) })),
      alleSchichten: [],
    });
    const abgleich = await rueckRepository.abwesenheitAbgleichen({
      week, maId: maIdVon,
      istAbwesend: (name, id, tagIso) => (name === BERND.name && tagIso === "2026-08-05" ? "Urlaub genehmigt" : null),
    });
    expect(abgleich.faelle).toHaveLength(1);
    const mi = schichtVon(week, BERND.name, 0, 2);
    expect((await statusKarte(week)).get(mi.id).st).not.toBe("bestaetigt");
  });
});

// ============================================================
//  D · PRÉSENCE, DURCHFÜHRUNG & STELLUNGNAHME (6)
// ============================================================
describe("D · présence, Durchführung & Stellungnahme", () => {
  it("D1 · fin de semaine : tout un chantier constaté FAIT d'un coup", async () => {
    const week = macheWoche();
    const speyer = weekEinsaetze(week).filter((e) => e.block === 0 && e.wirk.zaehlt);
    const n = await durchfuehrungRepository.alleDurchgefuehrt({
      tag: TAG, akteur: "Einsatzleitung",
      eintraege: speyer.map((e) => ({ name: e.name, schichtKey: sKey(e) })),
    });
    expect(n.anzahl).toBe(speyer.length);
    expect(n.uebersprungen).toEqual([]);
  });
  it("D2 · un cas isolé « nicht durchgeführt » sort du comptage — avec motif", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, DARIO.name, 1, 0);
    await durchfuehrungRepository.setzen({
      tag: TAG, name: DARIO.name, maId: DARIO.id, schichtKey: sKey(mo),
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzleitung",
    });
    expect(weekEinsaetze(week).find((e) => e.id === mo.id).wirk.zaehlt).toBe(false);
  });
  it("D3 · un Schicht constaté FAIT ne pénalise jamais la note du MA", async () => {
    const week = macheWoche();
    const mo = schichtVon(week, DARIO.name, 1, 0);
    await durchfuehrungRepository.setzen({
      tag: TAG, name: DARIO.name, maId: DARIO.id, schichtKey: sKey(mo),
      status: "durchgefuehrt", akteur: "Einsatzleitung",
    });
    const no = await notationRepository.uebersicht();
    expect(no.bewertungEreignisse.filter((e) => e.mitarbeiterId === DARIO.id && e.delta < 0)).toHaveLength(0);
  });
  it("D4 · Stellungnahme : le FAUTIF est notifié — pas les autres", async () => {
    await notationRepository.stellungnahmeSpeichern({
      baustelle: "Speyer Bf", betreff: "2. Ausfall wegen Fahrzeug",
      text: "Bitte um Stellungnahme.", verursacher: [BERND.id], erstelltVon: "Einsatzleitung",
    });
    const nBernd = await glockeMa(BERND.id);
    expect(nBernd.some((x) => /Stellungnahme/i.test((x.titel || "") + (x.text || "")))).toBe(true);
    const nAnna = await glockeMa(ANNA.id);
    expect(nAnna.some((x) => /2. Ausfall/i.test((x.titel || "") + (x.text || "")))).toBe(false);
  });
  it("D5 · l'affaire vit dans le dossier de SON chantier — et d'aucun autre", async () => {
    await notationRepository.stellungnahmeSpeichern({
      baustelle: "Speyer Bf", betreff: "Fall X", text: "…", verursacher: [BERND.id], erstelltVon: "Einsatzleitung",
    });
    const no = await notationRepository.uebersicht();
    expect(stellungnahmenFuerBaustelle(no.stellungnahmen, "Speyer Bf")).toHaveLength(1);
    expect(stellungnahmenFuerBaustelle(no.stellungnahmen, "Homburg")).toHaveLength(0);
  });
  it("D6 · en replanifiant ce chantier, l'Einsatzleiter VOIT l'affaire dans le Kasten (rappel)", async () => {
    const week = macheWoche();
    await notationRepository.stellungnahmeSpeichern({
      baustelle: "Speyer Bf", betreff: "Fall X", text: "…", verursacher: [BERND.id], erstelltVon: "Einsatzleitung",
    });
    const no = await notationRepository.uebersicht();
    const er = postfachEreignisse(week, 0, stellungnahmenFuerBaustelle(no.stellungnahmen, "Speyer Bf"));
    expect(er.length).toBeGreaterThan(0);
  });
});

// ============================================================
//  E · MATÉRIEL DU BAUSTELLENKASTEN & DOSSIER DU CHANTIER (5)
// ============================================================
describe("E · matériel du Baustellenkasten & dossier du chantier", () => {
  it("E1 · l'Einsatzleiter écrit le matériel du chantier — il entre au dossier", () => {
    const week = macheWoche();
    week.blocks[0].mat = [{ tag: 0, name: "ATWS-Signalgeber", menge: "2", standort: "Lager" }];
    expect(postfachMaterial(week, 0)).toHaveLength(1);
  });
  it("E2 · le matériel planifié déclenche le travail du SEUL profil Materialwirtschaft", async () => {
    await notificationsRepository.sende(materialGeplantNotif("Speyer Bf"));
    expect((await glockeDispo("material")).some((n) => n.typ === "material_geplant")).toBe(true);
    expect((await glockeDispo("lohn")).some((n) => n.typ === "material_geplant")).toBe(false);
  });
  it("E3 · chaque chantier de la semaine a son dossier (Baustellen-Postfach)", () => {
    const kaesten = postfachBaustellen([macheWoche()]);
    expect(kaesten.length).toBeGreaterThanOrEqual(3);
  });
  it("E4 · les photos du chantier se rangent dans SON dossier", async () => {
    await dateienRepository.fotoHinzufuegen(`${TAG}|0`, { id: "f1", fileId: "x1", name: "vorher.jpg" });
    const fotos = await dateienRepository.fotosList();
    expect(fotos[`${TAG}|0`]).toHaveLength(1);
    expect(fotos[`${TAG}|1`]).toBeUndefined();
  });
  it("E5 · le chat du Schicht porte les consignes de l'Einsatzleitung", async () => {
    await chatRepository.senden(`s_${TAG}_b0_t0`, {
      id: "m1", text: "Treffpunkt 06:45 am Parkplatz", vonName: "Einsatzleitung", vonRolle: "dispo",
    });
    expect(await chatRepository.nachrichten(`s_${TAG}_b0_t0`)).toHaveLength(1);
    expect(await chatRepository.nachrichten(`s_${TAG}_b1_t0`), "pas dans le chat d'un autre Schicht").toHaveLength(0);
  });
});

// ============================================================
//  F · WHATSAPP & MESSAGES DE PLAN (4)
// ============================================================
describe("F · WhatsApp & messages de plan", () => {
  it("F1 · un destinataire par MA planifié", () => {
    const week = macheWoche();
    expect(planEmpfaenger(weekEinsaetze(week))).toHaveLength(5);
  });
  it("F2 · le message d'Anna : SON chantier, SON coéquipier — pas les chantiers des autres", () => {
    const week = macheWoche();
    const msg = planNachricht(ANNA.name, week, weekEinsaetze(week), 0, {}, macheSd());
    expect(msg).toContain("Speyer Bf");
    expect(msg).toContain(BERND.name);
    expect(msg).not.toContain("Karlsruhe Gbf");
  });
  it("F3 · l'envoi groupé fait un bloc par MA", () => {
    const week = macheWoche();
    const alle = planNachrichtenAlle(week, weekEinsaetze(week), 0, {}, macheSd());
    expect(alle.split(PLAN_TRENNER)).toHaveLength(5);
  });
  it("F4 · remplacement : le NOUVEAU est notifié de sa Schicht, l'ancien ne reçoit rien de neuf", async () => {
    await notificationsRepository.sende({ ...schichtZuweisungNotif(DARIO.id, "Speyer Bf"), id: "zw:dario-speyer" });
    expect((await glockeMa(DARIO.id)).some((n) => n.id === "zw:dario-speyer")).toBe(true);
    expect((await glockeMa(ANNA.id)).some((n) => n.id === "zw:dario-speyer")).toBe(false);
  });
});

// ============================================================
//  G · HORIZON ILLIMITÉ & CHARGEMENT PAR VAGUES (4)
// ============================================================
describe("G · horizon illimité & chargement (Bloc 4)", () => {
  it("G1 · la fenêtre récente charge d'abord, l'archive et le futur lointain après", () => {
    const heute = new Date(2026, 7, 4);
    const f = wochenFenster(["05.01-11.01.15", "13.07-19.07.26", "03.08-09.08.26", "06.01-12.01.81"], heute);
    expect(f.sofort).toEqual(["13.07-19.07.26", "03.08-09.08.26"]);
    expect(f.spaeter).toEqual(["05.01-11.01.15", "06.01-12.01.81"]);
  });
  it("G2 · l'hydratation se fait par vagues bornées — rien n'est perdu", () => {
    const wellen = inBloecken(Array.from({ length: 45 }, (_, i) => "kw" + i), 20);
    expect(wellen.map((w) => w.length)).toEqual([20, 20, 5]);
    expect(wellen.flat()).toHaveLength(45);
  });
  it("G3 · l'ordre de l'index fait foi, quelle que soit l'arrivée des vagues", () => {
    const w = (tag) => ({ tag });
    expect(ordneNachIndex(["a", "b", "c"], [w("c"), w("a")]).map((x) => x.tag)).toEqual(["a", "c"]);
  });
  it("G4 · le MA voit ses prochaines Schichten AVANT de confirmer — triées par départ", () => {
    const week = macheWoche();
    const shifts = nextShifts({ weeks: [week] }, ANNA.name, new Date("2026-08-02T12:00:00"));
    expect(shifts.length).toBe(5);
    for (let i = 1; i < shifts.length; i++)
      expect(shifts[i].start >= shifts[i - 1].start).toBe(true);
  });
});

// ============================================================
//  H · NOTIFICATIONS CIBLÉES & SYNCHRONISATION (5)
// ============================================================
describe("H · notifications ciblées & synchronisation (n°85)", () => {
  it("H1 · réponse d'un MA → l'EINSATZPLANUNG est prévenue (absage = wichtig, bestätigt = info)", async () => {
    const abs = zuweisungStatusNotif({ name: BERND.name, status: "abgelehnt", baustelle: "Speyer Bf", grund: "Auto kaputt" });
    expect(abs.an).toBe("dispo:einsatzleiter");
    expect(abs.prioritaet).toBe("wichtig");
    expect(zuweisungStatusNotif({ name: ANNA.name, status: "bestaetigt", baustelle: "Speyer Bf" }).prioritaet).toBe("info");
    await notificationsRepository.sende(abs);
    expect((await glockeDispo("einsatzleiter")).some((n) => n.typ === "zuweisung_status")).toBe(true);
  });
  it("H2 · Schicht geändert → le MA concerné reçoit un KRITISCH « neu bestätigen »", async () => {
    const n = { ...schichtAenderungNotif(ANNA.id, "Speyer Bf"), id: "ae:anna-speyer" };
    expect(n.prioritaet).toBe("kritisch");
    await notificationsRepository.sende(n);
    expect((await glockeMa(ANNA.id)).some((x) => x.id === "ae:anna-speyer")).toBe(true);
    expect((await glockeMa(BERND.id)).some((x) => x.id === "ae:anna-speyer")).toBe(false);
  });
  it("H3 · Baustelle supprimée → notification KRITISCH au MA planifié", async () => {
    await notificationsRepository.sende(baustelleGeloeschtNotif(ALI.id, "Homburg"));
    const n = (await glockeMa(ALI.id)).find((x) => x.typ === "baustelle_geloescht");
    expect(n).toBeTruthy();
    expect(n.prioritaet).toBe("kritisch");
  });
  it("H4 · SYNCHRONISATION : deux MA répondent au même instant — les deux réponses survivent", async () => {
    const week = macheWoche();
    const a = schichtVon(week, ANNA.name, 0, 0);
    const b = schichtVon(week, BERND.name, 0, 0);
    await Promise.all([
      bestaetigungRepository.antwort({ tag: TAG, name: ANNA.name, schichtKey: sKey(a), status: "bestaetigt",
        snap: schnappschuss(a, week.monday), quelle: "app", alleSchichten: [] }),
      bestaetigungRepository.antwort({ tag: TAG, name: BERND.name, schichtKey: sKey(b), status: "abgelehnt",
        grund: "Auto kaputt",
        snap: schnappschuss(b, week.monday), quelle: "app", alleSchichten: [] }),
    ]);
    const st = await statusKarte(week);
    expect(st.get(a.id).st).toBe("bestaetigt");
    expect(st.get(b.id).st).toBe("abgelehnt");
  });
  it("H5 · BILAN DE VÉRITÉ d'une semaine réelle : storno + Ausfall + refus — les chiffres tombent juste", async () => {
    const week = macheWoche();
    for (let d = 0; d < 5; d++) week.blocks[1].days[d].status = "Storniert";  // chantier annulé
    week.blocks[0].days[1].status = "Ausfallschicht unbezahlt";               // mardi Speyer tombe
    const E = weekEinsaetze(week);
    const zaehlt = E.filter((e) => e.wirk.zaehlt);
    // 25 − 10 (Karlsruhe storno) − 2 (Speyer mardi) = 13
    expect(zaehlt).toHaveLength(13);
    expect(computeWeek(week).schichten).toBe(13);
    expect(zaehlt.every((e) => e.block !== 1)).toBe(true);
  });
});
