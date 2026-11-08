// ============================================================
//  SCÉNARIO 14 — ENTRE PROFILS DISPO (Wortlaut 25.07 : « et aussi entre
//  dispo »).
//
//  Chaque bureau a été éprouvé seul. Mais ils travaillent sur la MÊME
//  semaine, le MÊME chantier, le MÊME salarié. C'est là que ça casse :
//  quand deux services touchent la même donnée, l'un après l'autre, sans
//  savoir ce que l'autre vient de faire.
//
//  Ce fichier cherche trois choses que rien d'autre ne cherche :
//   · qui GAGNE quand deux décisions se contredisent ;
//   · ce qui se PROPAGE d'un bureau à l'autre sans qu'on le demande ;
//   · ce qui ne doit surtout PAS traverser (droits, confidentialité).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";
import { emptyBlock, weekEinsaetze, allEinsaetze, setDurchfuehrung } from "../lib/woche.js";
import { dayDate } from "../lib/dates.js";
import { normSd } from "../lib/lohn.js";
import { bestaetigungRepository, rueckRepository } from "../modules/bestaetigung/repository.js";
import { neueRueckmeldung } from "../modules/bestaetigung/rueck.js";
import { schnappschuss, sKey, wochenStatus } from "../modules/bestaetigung/logic.js";
import { durchfuehrungRepository } from "../modules/durchfuehrung/repository.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { lnRepository } from "../modules/ln/repository.js";
import { lnManagementRepository } from "../modules/ln/managementRepository.js";
import { rechnungRepository } from "../modules/ln/rechnungRepository.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { nichtPlanbar } from "../modules/verwaltung/logic.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { materialRepository } from "../modules/material/repository.js";
import { koordinationRepository } from "../modules/koordination/repository.js";
import { berechneLohnMonat } from "../modules/lohn/logic.js";
import { baustellenBasis, verteileKostenPositionen } from "../modules/statistik/logic.js";
import { postfachBaustellen, postfachKraftstoff, postfachLn } from "../modules/dateien/logic.js";
import { darfSchreiben, darfFuhrparkSchreiben, DARF_RECHTE_AENDERN, BETRIEBSREGELN_ROLLEN } from "../lib/roles.js";
import { sammleDokumente, nurMeineKategorien } from "../modules/datencenter/logic.js";
import { datencenterRepository } from "../modules/datencenter/repository.js";

const TAG = "20.07-26.07";
const MONTAG = new Date("2026-07-20T00:00:00.000Z").toISOString();
const MONAT = "2026-07";
const ANNA = { id: "ma-anna", name: "Anna Muster" };
const BERND = { id: "ma-bernd", name: "Bernd Klein" };

const glockeDispo = (drole) => notificationsRepository.list({ art: "dispo", drole });
const txt = (n) => (n.titel || "") + " " + (n.text || "");
const inTagen = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

const macheSd = () => normSd({
  mitarbeiter: [ANNA, BERND].map((m) => ({ ...m, sprache: "de" })),
  loehne: { [ANNA.id]: { "150 SA": 20 }, [BERND.id]: { "200 ARB": 18 } },
});

function macheWoche() {
  const b = emptyBlock();
  b.addr = "Bahnhofstr. 1, Speyer";
  for (let d = 0; d < 5; d++) {
    b.titles[d] = "Speyer Bf";
    b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "DB Netz", anr: "A-4711" };
  }
  b.pers = [
    { perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d < 5 ? "150 SA" : "", gemeldet: d < 5 ? ANNA.name : "",
      abgerechnet: "", auto: d < 5 ? "X" : "" })) },
    { perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d < 5 ? "200 ARB" : "", gemeldet: d < 5 ? BERND.name : "",
      abgerechnet: "", auto: "" })) },
  ];
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

const alsEinsaetze = (week) =>
  allEinsaetze({ weeks: [week] }).map((e) => ({ ...e, date: dayDate(week.monday, e.tag) }));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setDurchfuehrung({});
});

// ============================================================
//  A — « Deux bureaux décident le contraire : qui gagne ? »
// ============================================================
describe("Szenario 14A — entre Dispo : les décisions qui se contredisent", () => {
  it("la règle de préséance est claire, et toujours la même", async () => {
    const week = macheWoche();
    const E = weekEinsaetze(week);
    const annaMo = E.find((x) => x.name === ANNA.name && x.tag === 0);

    // ① Anna refuse dans l'app. L'Einsatzleitung saisit un « oui » WhatsApp.
    await bestaetigungRepository.antwort({
      tag: TAG, name: ANNA.name, schichtKey: sKey(annaMo), status: "abgelehnt",
      grund: "Arzttermin", snap: schnappschuss(annaMo, week.monday), quelle: "app", alleSchichten: [],
    });
    const r = await rueckRepository.erfassen(neueRueckmeldung({
      tag: TAG, name: ANNA.name, umfang: "schicht", schichtKey: sKey(annaMo),
      antwort: "bestaetigt", grund: "Antwort per WhatsApp, Schicht war bereits vorbei", erfasstVon: "Einsatzleitung",
    }));

    // ② tant que le retour n'est pas VALIDÉ, la décision de l'app tient
    let d2 = await bestaetigungRepository.list(TAG);
    let st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(annaMo.id).st, "② rien ne bouge sans validation humaine").toBe("abgelehnt");

    // ③ validé : c'est la DERNIÈRE décision qui gagne — et elle est tracée
    await rueckRepository.validieren({ id: r.id, week, entschiedenVon: "Einsatzleitung" });
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(annaMo.id).st, "③ la validation l'emporte").toBe("bestaetigt");
    const rueckStand = await rueckRepository.uebersicht(TAG);
    expect(rueckStand, "…et la décision est consignée").toBeTruthy();

    // ④ mais Anna reste maîtresse d'elle-même : elle peut re-refuser après
    await bestaetigungRepository.antwort({
      tag: TAG, name: ANNA.name, schichtKey: sKey(annaMo), status: "abgelehnt",
      grund: "bleibt dabei", snap: schnappschuss(annaMo, week.monday), quelle: "app", alleSchichten: [],
    });
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(annaMo.id).st, "④ le salarié garde le dernier mot").toBe("abgelehnt");

    // ⑤ un retour WhatsApp REJETÉ ne change jamais rien
    const rNein = await rueckRepository.erfassen(neueRueckmeldung({
      tag: TAG, name: ANNA.name, umfang: "schicht", schichtKey: sKey(annaMo),
      antwort: "bestaetigt", grund: "Antwort per WhatsApp, Schicht war bereits vorbei", erfasstVon: "Einsatzleitung",
    }));
    await rueckRepository.verwerfen({ id: rNein.id, entschiedenVon: "Einsatzleitung" });
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(annaMo.id).st, "⑤ un rejet ne s'applique pas en douce").toBe("abgelehnt");

    // ⑥ CONFLIT Verwaltung ↔ Einsatzleitung : congé validé sur un jour planifié
    const berndMi = E.find((x) => x.name === BERND.name && x.tag === 2);
    await bestaetigungRepository.antwort({
      tag: TAG, name: BERND.name, schichtKey: sKey(berndMi), status: "bestaetigt",
      snap: schnappschuss(berndMi, week.monday), quelle: "app", alleSchichten: [],
    });
    const abgleich = await rueckRepository.abwesenheitAbgleichen({
      week,
      maId: (name) => (name === BERND.name ? BERND.id : ANNA.id),
      istAbwesend: (name, id, tagIso) =>
        name === BERND.name && tagIso === "2026-07-22" ? "Urlaub genehmigt" : null,
    });
    expect(abgleich.faelle, "⑥ le conflit est DÉTECTÉ, pas ignoré").toHaveLength(1);
    d2 = await bestaetigungRepository.list(TAG);
    st = wochenStatus(week, d2.conf, d2.conf2);
    expect(st.get(berndMi.id).st,
      "…et le vert saute : on ne peut pas être en congé ET sur la voie").not.toBe("bestaetigt");

    // ⑦ CONFLIT Verwaltung ↔ planification : document expiré = non planifiable
    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "Bahnärztliche Untersuchung", voraussetzungFuerFunktionen: ["150 SA"],
    });
    await verwaltungRepository.funktionenSetzen(ANNA.id, ["150 SA"]);
    await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: "2020-01-01",
    });
    let vw = await verwaltungRepository.uebersicht();
    expect(nichtPlanbar([ANNA, BERND], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen)
      .map((x) => x.id), "⑦ la Verwaltung bloque").toContain(ANNA.id);

    // ⑧ …et le RENOUVELLEMENT débloque aussitôt, sans intervention d'un tiers
    await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: ANNA.id, typId: typ.id, ablaufAm: inTagen(365),
    });
    vw = await verwaltungRepository.uebersicht();
    expect(nichtPlanbar([ANNA, BERND], vw.maDokumente, vw.dokumentTypen, vw.maFunktionen)
      .map((x) => x.id), "⑧ le renouvellement lève le blocage").not.toContain(ANNA.id);

    // ⑨ CONFLIT Fuhrpark ↔ Einsatzleitung : TÜV expiré, pas de conducteur
    const fz = await fuhrparkRepository.speichern({
      kennzeichen: "GG-JS 9", typ: "auto", tuevBis: "2020-01-01",
    });
    const alle = await fuhrparkRepository.uebersicht();
    const { fahrzeugNutzungssperre } = await import("../modules/fuhrpark/logic.js");
    expect(fahrzeugNutzungssperre(alle.fahrzeuge.find((f) => f.id === fz.id)),
      "⑨ le Fuhrpark interdit, quoi qu'en pense la planification").toBeTruthy();
  });
});

// ============================================================
//  B — « La chaîne complète : un chantier traverse SIX bureaux »
// ============================================================
describe("Szenario 14B — entre Dispo : le chantier qui traverse six bureaux", () => {
  it("chaque bureau reçoit ce qu'il doit, et le chiffre final est juste", async () => {
    const sd = macheSd();
    const week = macheWoche();
    const E = alsEinsaetze(week);

    // ① EINSATZLEITUNG planifie · les deux MA confirment
    for (const e of E) {
      await bestaetigungRepository.antwort({
        tag: TAG, name: e.name, schichtKey: sKey(e), status: "bestaetigt",
        snap: schnappschuss(e, week.monday), quelle: "app", alleSchichten: [],
      });
    }
    let d2 = await bestaetigungRepository.list(TAG);
    const statusMap = wochenStatus(week, d2.conf, d2.conf2);
    expect([...statusMap.values()].every((s) => s.st === "bestaetigt"), "① tout est vert").toBe(true);

    // ② KRAFTSTOFF : Anna demande, on accepte, elle dépose son Beleg
    const a = await kraftstoffRepository.einreichen({
      maId: ANNA.id, name: ANNA.name, zielAdresse: "Speyer Bf", km: 120,
      betragGeschaetzt: 50, schichtId: `${TAG}_0_0_0`,
    });
    await kraftstoffRepository.annehmen({
      anfrageId: a.id, betragFreigegeben: 50, notiz: "ok", bearbeiter: "Kraftstoff",
    });
    const ks = await kraftstoffRepository.uebersicht(ANNA.id);
    const beleg = await kraftstoffRepository.belegEinreichen({
      maId: ANNA.id, transaktionId: ks.anfragen[0].transaktion.id, dateiId: "f-tb",
      belegBetrag: 44, baustellen: [{ schichtId: `${TAG}_0_0_0`, baustelle: "Speyer Bf" }],
    });
    // le rattachement automatique nourrit DÉJÀ le dossier du chantier
    const tbZ = await lnManagementRepository.tankbelegZuordnungList();
    const kaesten = postfachBaustellen([week]);
    const kasten = kaesten.find((k) => k.title === "Speyer Bf");
    const kInfo = postfachKraftstoff(MEM["state:fuelreq"], kasten, tbZ, 7.5);
    expect(kInfo.belege, "② le Beleg est au dossier du chantier").toHaveLength(1);

    // ③ MATERIAL : sortie vers ce chantier, retour partiel
    const art = await materialRepository.inventarSpeichern({ rolle: "material",
      name: "ATWS", bestand: 10, kategorie: "ATWS", minBestand: 2,
    });
    await materialRepository.bewegungBuchen({
      artikelId: art.id, typ: "ausgabe", baustelle: "Speyer Bf", menge: 3,
      wer: "Material", empfaenger: ANNA.name, empfaengerId: ANNA.id,
    });
    const rueck = await materialRepository.rueckgabeEinreichen({
      artikelId: art.id, baustelle: "Speyer Bf", menge: 2,
      maId: ANNA.id, maName: ANNA.name, fotoId: "f",
    });
    await materialRepository.rueckgabeEntscheiden({ rolle: "material", id: rueck.id, status: "akzeptiert", wer: "Material" });

    // ④ LN-MANAGEMENT : le LN arrive, il l'accepte, puis affecte la facture
    await lnRepository.einreichen({
      key: `${TAG}|0|0`, fileId: "f-ln", fname: "LN.jpg", wer: ANNA.name, quelle: "ma",
    });
    let lnState = await lnRepository.list();
    await lnManagementRepository.akzeptieren({
      key: `${TAG}|0|0`, rec: lnState[`${TAG}|0|0`], akteur: "LN-Management",
      baustelle: "Speyer Bf", wer: ANNA.name,
    });
    lnState = await lnRepository.list();
    expect(postfachLn(week, 0, lnState).tage.find((t) => t.d === 0).lnDatei,
      "④ le LN est au dossier").toBe("f-ln");
    await rechnungRepository.bestaetigen({
      key: `${TAG}|0`, nr: "RE-2026-500", betrag: 9800,
      akteur: "LN-Management", baustelle: "Speyer Bf",
    });

    // ⑤ VERWALTUNG : un coût de formation, imputé à ce chantier
    await verwaltungRepository.kostenSpeichern({
      kategorie: "ausbildung", betrag: 480, datum: "2026-07-21", baustelle: "Speyer Bf",
    });

    // ⑥ FUHRPARK : le véhicule d'Anna, et son coût
    const fz = await fuhrparkRepository.speichern({
      kennzeichen: "GG-JS 1", typ: "auto", verbrauch: "7.5", tuevBis: inTagen(300),
    });
    // P1-033 (décision Wilfrid 07.08) : la Zuordnung exige un permis
    // valable — les fixtures le posent, comme la vraie Verwaltung le ferait.
    await fuhrparkRepository.fuehrerscheinSetzen(ANNA.id, { nummer: "B-" + String(ANNA.id), klassen: "B", gueltigBis: "2030-12-31" });
    await fuhrparkRepository.zuordnen({
      fahrzeugId: fz.id, mitarbeiterId: ANNA.id, mitarbeiterName: ANNA.name, akteur: "Fuhrpark",
    });
    await fuhrparkRepository.kfzKostenSpeichern({
      fahrzeugId: fz.id, art: "leasing", betrag: 199, datum: "2026-07-01",
    });

    // ⑦ EINSATZLEITUNG constate la fin de semaine
    await durchfuehrungRepository.setzen({
      tag: TAG, name: BERND.name, maId: BERND.id, schichtKey: "b0:t4:p1",
      status: "nicht_durchgefuehrt", grundId: "nicht_erschienen", akteur: "Einsatzplanung",
    });

    // ⑧ LOHN : le mois se calcule sur ce qui reste
    const E2 = alsEinsaetze(week);
    const res = berechneLohnMonat({
      einsaetze: E2, sd, konfig: {}, monat: MONAT,
      statusMap: wochenStatus(week, (await bestaetigungRepository.list(TAG)).conf,
        (await bestaetigungRepository.list(TAG)).conf2),
    });
    const zAnna = res.rows.find((r) => r.name === ANNA.name);
    const zBernd = res.rows.find((r) => r.name === BERND.name);
    expect(zAnna.count, "⑧ Anna : cinq jours payés").toBe(5);
    expect(zBernd.count, "…Bernd : quatre, le cinquième n'a pas eu lieu").toBe(4);

    // ⑨ STATISTIKER : la rentabilité, avec TOUS les coûts remontés
    const lohnBy = {}, fuelBy = {}, erloes = {};
    for (const e of E2) {
      lohnBy[e.id] = 150; fuelBy[e.id] = 10; erloes[e.id] = 0;
    }
    erloes[E2[0].id] = 9800; // la facture affectée en ④
    const bs = baustellenBasis({ einsaetze: E2, lohnBy, fuelBy, erloes, periode: "jahr", ankerIso: new Date("2026-07-22") });
    verteileKostenPositionen({
      bs, periode: "jahr", ankerIso: new Date("2026-07-22"), einsaetze: E2,
      kostenPositionen: [{ id: "k-schulung", art: "ausbildung", betrag: 480,
        baustelle: "Speyer Bf", datum: "2026-07-21" }],
      decisions: { "k-schulung": { status: "manuell", baustelle: "Speyer Bf" } },
    });
    const speyer = bs.get("Speyer Bf");
    expect(speyer.erloesCt, "⑨ la recette de la facture est là").toBe(980000);
    expect(speyer.sonstigeCt, "…et le coût de formation aussi").toBe(48000);
    expect(speyer.lohnCt, "…et les salaires").toBeGreaterThan(0);

    // ⑩ TEAMLEITER assigne, le service répond, la boucle se referme
    _resetDemo();
    const todo = await koordinationRepository.todoSpeichern({
      besitzerRolle: "kraftstoff", titel: "Beleg Speyer prüfen",
      quelle: "zugewiesen", zugewiesenVon: "teamleiter", deadline: inTagen(2),
    });
    expect((await glockeDispo("kraftstoff")).some((x) => /Beleg Speyer/i.test(txt(x))),
      "⑩ le Kraftstoff reçoit la tâche").toBe(true);
    _resetDemo();
    await koordinationRepository.todoOrganisation({ id: todo.id, organisationDeadline: inTagen(1) });
    expect((await glockeDispo("teamleiter")).some((x) => /organisation|Beleg/i.test(txt(x))),
      "…et le Teamleiter la réponse").toBe(true);

    // ---- BILAN DE VÉRITÉ ----
    // le dossier du chantier contient TOUT ce que les six bureaux y ont mis
    const tbZ2 = await lnManagementRepository.tankbelegZuordnungList();
    const dossier = postfachKraftstoff(MEM["state:fuelreq"], kasten, tbZ2, 7.5);
    expect(dossier.belege, "le carburant y est").toHaveLength(1);
    expect(postfachLn(week, 0, await lnRepository.list()).ohneLn,
      "un jour de moins sans LN").toBeLessThan(5);
    const rz = await rechnungRepository.list();
    expect(rz[`${TAG}|0`].nr, "la facture y est").toBe("RE-2026-500");
    // le Beleg n'a été compté qu'UNE fois
    expect(MEM["state:fuelreq"].belege.filter((b) => b.id === beleg.beleg.id)).toHaveLength(1);
  });
});

// ============================================================
//  C — « Ce qu'un bureau ne doit PAS pouvoir faire chez l'autre »
// ============================================================
describe("Szenario 14C — entre Dispo : les frontières", () => {
  it("chaque service reste chez lui — sauf décision explicite de la direction", async () => {
    // ① l'Einsatztabelle : qui écrit, qui lit
    expect(darfSchreiben("plan", "einsatzleiter"), "① l'Einsatzleitung écrit").toBe(true);
    expect(darfSchreiben("plan", "kraftstoff"), "…le Kraftstoff, non").toBe(false);
    expect(darfSchreiben("plan", "lnb"), "…le LN-Management non plus").toBe(false);
    expect(darfSchreiben("plan", "lohn"), "…ni la paie").toBe(false);

    // ② le Fuhrpark : le Kraftstoff LIT tout, mais n'écrit rien
    expect(darfFuhrparkSchreiben("fuhrpark"), "② le Fuhrpark écrit").toBe(true);
    expect(darfFuhrparkSchreiben("kraftstoff"), "…le Kraftstoff lit seulement").toBe(false);

    // ③ le matériel : son service, plus ceux qui planifient
    expect(darfSchreiben("material", "material")).toBe(true);
    expect(darfSchreiben("material", "einsatzleiter")).toBe(true);
    expect(darfSchreiben("material", "lohn"), "③ la paie n'a rien à y faire").toBe(false);

    // ④ seule la direction peut déplacer ces frontières
    // 27.10.2026 · INHABER (W4) : « La modification des droits dans l'app doit être EXCLUSIVEMENT réservée à l'admin. » — remplace l'ordre du 24.10 pour CHANGER LES DROITS (DARF_RECHTE_AENDERN = master seul) ; les trois profils gardent les règles d'exploitation (BETRIEBSREGELN_ROLLEN).
    expect([...DARF_RECHTE_AENDERN].sort()).toEqual(["master"]);
    for (const d of ["kraftstoff", "lohn", "material", "lnb", "fuhrpark", "verwaltung", "statistiker"])
      expect(DARF_RECHTE_AENDERN, `${d} ne change pas les règles`).not.toContain(d);

    // ⑤ et quand elle les déplace, l'effet est immédiat — sans jamais s'exclure
    const ov = { plan: ["einsatzleiter", "kraftstoff"] };
    expect(darfSchreiben("plan", "kraftstoff", ov), "⑤ décision appliquée").toBe(true);
    expect(darfSchreiben("plan", "master", ov), "…et l'Administrator reste").toBe(true);

    // ⑥ les documents : chacun ne voit que SON domaine au Datencenter
    const typ = await verwaltungRepository.dokumentTypSpeichern({
      name: "AU", kategorie: "medizinisch",
    });
    await verwaltungRepository.dokumentSpeichern({ pruefung: { status: "geprueft", wer: "Verwaltung" }, 
      mitarbeiterId: ANNA.id, typId: typ.id, dateiId: "f-au", ablaufAm: inTagen(14),
    });
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 2", typ: "auto" });
    await fuhrparkRepository.fahrzeugDokumentAnlegen({
      fahrzeugId: fz.id, titel: "Schein", dateiId: "f-fz", dateiName: "s.pdf", wer: "Fuhrpark",
    });
    const quellen = await datencenterRepository.quellen();
    const dok = sammleDokumente(quellen);

    expect(nurMeineKategorien(dok, "fuhrpark").some((d) => d.dateiId === "f-fz"),
      "⑥ le Fuhrpark voit ses papiers véhicule").toBe(true);
    expect(nurMeineKategorien(dok, "fuhrpark").some((d) => d.dateiId === "f-au"),
      "…et PAS un arrêt maladie").toBe(false);
    for (const fremd of ["kraftstoff", "lnb", "material", "lohn", "statistiker", "einsatzleiter"])
      expect(nurMeineKategorien(dok, fremd).some((d) => d.dateiId === "f-au"),
        `${fremd} ne voit pas l'arrêt maladie`).toBe(false);
    expect(nurMeineKategorien(dok, "verwaltung").some((d) => d.dateiId === "f-au"),
      "…seule la Verwaltung, oui").toBe(true);

    // ⑦ les notifications de domaine ne débordent pas
    _resetDemo();
    await notificationsRepository.sende({
      an: "dispo:lohn", typ: "lohn", prioritaet: "info",
      id: "nur-lohn", titel: "Lohnlauf bereit", text: "Juli", ziel: { view: "lohn" },
    });
    expect((await glockeDispo("lohn")).some((x) => x.id === "nur-lohn"), "⑦ la paie reçoit").toBe(true);
    for (const fremd of ["kraftstoff", "material", "lnb", "fuhrpark", "verwaltung"])
      expect((await glockeDispo(fremd)).some((x) => x.id === "nur-lohn"),
        `${fremd} ne reçoit pas les affaires de paie`).toBe(false);

    // ⑧ …mais la direction garde son droit de regard
    for (const chef of ["master", "chefin"]) {
      const alle = nurMeineKategorien(dok, chef);
      expect(alle.length, `⑧ ${chef} voit tout`).toBe(dok.length);
    }
  });
});
