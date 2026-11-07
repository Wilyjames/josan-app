import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  VT-LNS · LOHN ③ — LES TROIS KLÄRUNGEN ET LA FREIGABE (cahier §10)
//
//  « NW01 : Ist-Zeit ne correspond pas à Durchführung. NW02 : Krank +
//    Arbeitsstunden le même jour. NW03 : fonction sans Satz correct. Le Lohn
//    doit : détecter → créer Klärung → recevoir correction → recalculer →
//    libérer. »
//
//  LA RÈGLE QUE CE BANC MESURE, ET QUI EST TOUT L'ENJEU : le correctif
//  s'applique dans le module d'ORIGINE — la Durchführung pour un constat, la
//  porte des absences pour une Krankmeldung, les Stammdaten pour un taux —
//  JAMAIS par une réparation silencieuse dans le Lohn. Le Lohn détecte,
//  ouvre le cas, pose la question, reçoit la réponse et TRANCHE ; il ne
//  réécrit ni une heure ni un taux. On le montre en deux temps : le cas
//  passe « geklärt » et l'argent ne bouge pas d'un centime ; la porte du
//  module d'origine s'ouvre et l'argent bouge alors exactement de ce qu'elle
//  a changé.
//
//  Puis la FREIGABE dans les deux sens : normale · refusée deux fois ·
//  refusée à un profil qui n'a pas le droit · BLOQUÉE par un Pflichtdokument
//  retiré (décision 13, `auch_fehlend`) · reprise avec motif · re-donnée.
//
//  ET UN DÉFAUT : la porte ne regarde PAS les cas de Klärung encore ouverts —
//  BEFUND LNS-L01, en bas de ce fichier.
//
//  À BLANC, et par les portes : les seules écritures sont celles des trois
//  modules d'origine et celles du Lohn, chacune sous le nom de son acteur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { sSet } from "../../../lib/storage.js";
import { rateFor, satzHerkunft } from "../../../lib/lohn.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { lohnKlaerungRepository, offeneFaelleImMonat,
  istUeberfaellig } from "../../../modules/lohn/klaerung.js";
import { lohnRepository, istFreigegeben, FREIGEGEBEN,
  ZURUECKGENOMMEN } from "../../../modules/lohn/repository.js";
import { lohnAnomalien, lohnZeilenAus, lohnBlocker } from "../../../modules/lohn/pruefassistent.js";
import { abwesenheitTor, ABWESENHEIT_KEY } from "../../../modules/abwesenheit/repository.js";
import { durchfuehrungRepository } from "../../../modules/durchfuehrung/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { stammdatenSchreiben } from "../../../lib/lohnsaetze.js";
import { AKTEURE, alsAkteur, stammdatenBauen } from "../welt/welt.js";
import { torenNeuSetzen } from "../welt/kalender.js";
import { ORAKEL_LOHN, MONATE, D, E2, DATENSATZ,
  weltAufbauen, quellenLesen, lohnMonat, zeile } from "./bank.js";

let Q = null;
let FAELLE = null;
/** La photo d'un mois de paie, telle qu'on la compare avant/après un geste. */
const foto = (res) => JSON.stringify(res.rows.map((A) => [A.maId, A.netMin, A.grund,
  A.zuschlagSum, A.katBetrag, A.brutto, A.abzuege, A.auszahlung, A.ohneSatz]));

async function neuLesen() {
  Q = await quellenLesen();
  await torenNeuSetzen();
  return Q;
}
const fallVon = (maId) => FAELLE.find((f) => f.name.startsWith(maId.toUpperCase()));

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
  await weltAufbauen("2026-10-31");
  await neuLesen();
  FAELLE = await lohnKlaerungRepository.liste();
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① LES TROIS CAS, DÉTECTÉS ET OUVERTS
// ============================================================
describe("① Klärung · trois cas, un par salarié, numérotés et en attente", () => {
  it("les numéros sont ceux de la décision 26b — K-2026-09-001 à 003", () => {
    expect(FAELLE).toHaveLength(3);
    expect(FAELLE.map((f) => f.nummer)).toEqual(ORAKEL_LOHN.klaerungen.nummern);
    for (const f of FAELLE) {
      expect(f.monat, "un cas de septembre est un cas de septembre").toBe("2026-09");
      expect(f.frist).toBe(ORAKEL_LOHN.klaerungen.frist);
      expect(f.von, "le Lohnbüro l'a ouvert").toBe(AKTEURE.lohn.name);
    }
  });

  it("chacun a reçu sa question et sa réponse — le circuit est à mi-chemin", () => {
    for (const f of FAELLE) {
      expect(f.status, `${f.nummer}`).toBe(ORAKEL_LOHN.klaerungen.status_vor);
      expect(f.frage, "la question part DEPUIS le cas").toBeTruthy();
      expect(f.antwort, "…et la réponse revient dessus").toBeTruthy();
      expect(f.antwortVon).toBe(AKTEURE.einsatzleiter.name);
      expect(f.entscheidung, "rien n'est tranché tant que le Lohn n'a pas tranché").toBeNull();
    }
    expect(offeneFaelleImMonat(FAELLE, "2026-09"), "les trois retiennent le mois")
      .toHaveLength(3);
  });

  it("l'échéance se LIT, elle n'agit pas : au 06.10 les trois sont en retard, aucun n'a bougé", () => {
    for (const f of FAELLE) {
      expect(istUeberfaellig(f, "2026-10-05"), `${f.nummer} le jour de l'échéance`).toBe(false);
      expect(istUeberfaellig(f, "2026-10-06"), `${f.nummer} le lendemain`).toBe(true);
      expect(f.status, "…et le statut n'a pas changé tout seul (S12, bord 4)")
        .toBe(ORAKEL_LOHN.klaerungen.status_vor);
    }
  });

  it("le fait de NW03 est aussi vu par le Prüfassistent : une Schicht sans taux", async () => {
    const sept = await lohnMonat(Q, "2026-09");
    expect(zeile(sept, "nw03").ohneSatz).toBe(ORAKEL_LOHN.klaerungen.NW03.ohneSatz_vor);
    const bl = lohnBlocker(sept, lohnAnomalien(lohnZeilenAus({ res: sept, sd: Q.sd }),
      null, "2026-09-30"));
    expect(bl.ohneSatz).toBe(1);
    expect(bl.namen).toContain(DATENSATZ.mitarbeiter[2].name);
    expect(rateFor(Q.sd, "nw03", "400 ATWS B"),
      "un taux explicite jamais saisi vaut 0 — et il PRIME").toBe(ORAKEL_LOHN.klaerungen.NW03.satz_vor);
    expect(satzHerkunft(Q.sd, "nw03", "400 ATWS B").art).toBe("fest");
  });
});

// ============================================================
//  ② LE CORRECTIF VIT DANS LE MODULE D'ORIGINE
// ============================================================
describe("② Klärung · trancher ne paie rien — c'est la porte d'origine qui bouge l'argent", () => {
  it("le Lohn TRANCHE les trois cas, et pas un centime ne se déplace", async () => {
    const vor = foto(await lohnMonat(Q, "2026-09"));
    vi.setSystemTime(D("2026-10-01"));
    for (const f of FAELLE) {
      const neu = await alsAkteur(AKTEURE.lohn, () => lohnKlaerungRepository.geklaert(
        f.id, `Entscheidung zu ${f.nummer} — Korrektur im Ursprungsmodul`, AKTEURE.lohn.name));
      expect(neu.status).toBe("geklärt");
      expect(neu.geklaertVon).toBe(AKTEURE.lohn.name);
    }
    await neuLesen();
    expect(foto(await lohnMonat(Q, "2026-09")),
      "le Lohn documente sa décision ; il ne répare pas les heures").toBe(vor);
  });

  it("NW01 · la DURCHFÜHRUNG reçoit le constat — et la paie lisait déjà l'Ist (n°275)", async () => {
    const e = Q.einsaetze.find((x) => x.name.startsWith("NW01") && x.id in Q.ist);
    expect(e, "la Schicht du 09.09 porte une Ist-Zeit").toBeTruthy();
    expect(e.uhrzeit, "…et le plan disait autre chose").toBe("06:00-14:00");
    const vor = foto(await lohnMonat(Q, "2026-09"));
    vi.setSystemTime(D("2026-10-01"));
    await alsAkteur(AKTEURE.einsatzleiter, () => durchfuehrungRepository.setzen({
      tag: e.weekTag, name: e.name, maId: "nw01",
      schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`, status: "durchgefuehrt",
      notiz: "Verspätete Sperrpause — Beginn 08:00, Ende 13:00 bestätigt (K-2026-09-001)",
      akteur: AKTEURE.einsatzleiter.name, rolle: "einsatzleiter", schichtDatum: "2026-09-09" }));
    await neuLesen();
    const nach = await lohnMonat(Q, "2026-09");
    expect(zeile(nach, "nw01").brutto, "l'Ist gouvernait déjà : rien à rattraper")
      .toBe(ORAKEL_LOHN.klaerungen.NW01.brutto_nach);
    expect(foto(nach)).toBe(vor);
    const spur = (await verlaufListe("durchfuehrung"))
      .filter((x) => /^durchfuehrung|^korrektur/.test(String(x.aktion || "")));
    expect(spur.length, "le constat laisse une ligne au journal (n°62)").toBeGreaterThan(0);
  });

  it("NW02 · la porte des ABSENCES retire la Krankmeldung — la paie perd 128,00 €", async () => {
    const krank = Q.antraege.find((a) => a.typ === "krank" && a.name.startsWith("NW02"));
    expect(krank.status).toBe("genehmigt");
    expect(krank.von).toBe("2026-09-17");
    const vor = zeile(await lohnMonat(Q, "2026-09"), "nw02");
    expect(vor.brutto).toBe(ORAKEL_LOHN.klaerungen.NW02.brutto_vor);
    expect(vor.katJe.krank.summe, "8 h de Krank payées au Grundlohn nu").toBe(128);
    vi.setSystemTime(D("2026-10-01"));
    const r = await alsAkteur(AKTEURE.master, () => abwesenheitTor.entscheiden({
      id: krank.id, status: "abgelehnt",
      grund: "AU beginnt am 18.09. — der 17.09. wurde gearbeitet (K-2026-09-002)",
      schreibe: async (liste) => { await sSet(ABWESENHEIT_KEY, liste); return true; } }));
    expect(r.ok, "la porte relit, juge, puis passe la plume à l'écrivain").toBe(true);
    expect(r.rueckfrage).toBe(false);
    await neuLesen();
    expect(Q.antraege.find((a) => a.id === krank.id).status).toBe("abgelehnt");
    const nach = await lohnMonat(Q, "2026-09");
    expect(zeile(nach, "nw02").brutto).toBe(ORAKEL_LOHN.klaerungen.NW02.brutto_nach);
    expect(E2(ORAKEL_LOHN.klaerungen.NW02.brutto_nach - ORAKEL_LOHN.klaerungen.NW02.brutto_vor))
      .toBe(ORAKEL_LOHN.klaerungen.NW02.wirkung_eur);
    expect(zeile(nach, "nw02").katJe.krank,
      "la journée de maladie n'est plus dans le mois").toBeUndefined();
    // Les heures TRAVAILLÉES du 17.09, elles, n'ont pas bougé d'une minute :
    // la correction retire la maladie, pas le travail.
    expect(zeile(nach, "nw02").netMin, "les minutes d'Einsatz sont intactes").toBe(vor.netMin);
    expect(zeile(nach, "nw02").grund).toBe(vor.grund);
    expect(zeile(nach, "nw02").zuschlagSum).toBe(vor.zuschlagSum);
  });

  it("NW03 · les STAMMDATEN reçoivent le taux — 0,00 € devient 16,80 €/h", async () => {
    const sd2 = stammdatenBauen();
    delete sd2.loehne.nw03["400 ATWS B"];
    vi.setSystemTime(D("2026-10-01"));
    await alsAkteur(AKTEURE.master, () => stammdatenSchreiben(sd2, {
      schreiben: async (k, v) => { await sSet(k, v); return true; }, drole: "master" }));
    await neuLesen();
    expect(rateFor(Q.sd, "nw03", "400 ATWS B"), "Grundlohn 15,20 + Funktionszusatz 1,60")
      .toBe(ORAKEL_LOHN.klaerungen.NW03.satz_nach);
    expect(satzHerkunft(Q.sd, "nw03", "400 ATWS B").art,
      "le taux se COMPOSE désormais, il n'est plus figé").not.toBe("fest");
    const sept = await lohnMonat(Q, "2026-09");
    expect(zeile(sept, "nw03").brutto).toBe(ORAKEL_LOHN.klaerungen.NW03.brutto_nach);
    expect(E2(zeile(sept, "nw03").brutto - ORAKEL_LOHN.klaerungen.NW03.brutto_vor_roh))
      .toBe(ORAKEL_LOHN.klaerungen.NW03.wirkung_eur);
    expect(zeile(sept, "nw03").ohneSatz).toBe(ORAKEL_LOHN.klaerungen.NW03.ohneSatz_nach);
    // Et octobre, qui portait trois Schichten du même code, suit tout seul.
    const okt = await lohnMonat(Q, "2026-10");
    expect(zeile(okt, "nw03").brutto).toBe(ORAKEL_LOHN.klaerungen.NW03.oktober_nach);
    expect(E2(zeile(okt, "nw03").brutto - ORAKEL_LOHN.klaerungen.NW03.oktober_vor))
      .toBe(ORAKEL_LOHN.klaerungen.NW03.oktober_wirkung_eur);
  });

  it("le RECALCUL a fermé le bloqueur du Prüfassistent — plus une seule anomalie", async () => {
    const sept = await lohnMonat(Q, "2026-09");
    const anom = lohnAnomalien(lohnZeilenAus({ res: sept, sd: Q.sd }), null, "2026-09-30");
    expect(anom || []).toHaveLength(0);
    expect(lohnBlocker(sept, anom).gesamt).toBe(0);
  });

  it("le circuit se referme : les trois cas passent « für Lohn freigegeben »", async () => {
    for (const f of FAELLE) {
      const neu = await alsAkteur(AKTEURE.lohn, () =>
        lohnKlaerungRepository.freigeben(f.id, AKTEURE.lohn.name));
      expect(neu.status).toBe(ORAKEL_LOHN.klaerungen.status_nach);
    }
    const liste = await lohnKlaerungRepository.liste();
    expect(offeneFaelleImMonat(liste, "2026-09"),
      "plus aucun cas ne retient le mois").toHaveLength(0);
    // S12 : le DERNIER cas libéré prévient la Geschäftsführung.
    const glocke = (await notificationsRepository.meldungenVomTyp(["lohn_klaerung"]))
      .find((n) => n.id === "lohnklaerung-monat-frei:2026-09");
    expect(glocke, "« Alle Lohn-Klärungen erledigt — 2026-09 »").toBeTruthy();
    expect(glocke.an).toBe("dispo:lohn");   // m8 (07.11.2026) : la Lohnbuchhaltung (+ master), plus la chefin
  });
});

// ============================================================
//  ③ LA FREIGABE, DANS LES DEUX SENS
// ============================================================
describe("③ Freigabe · accordée, refusée, reprise, re-donnée", () => {
  it("la Freigabe normale : le verrou se pose et la cloche part au Mitarbeiter", async () => {
    vi.setSystemTime(D("2026-10-01"));
    const rec = await alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: "nw01", name: DATENSATZ.mitarbeiter[0].name,
      akteur: AKTEURE.lohn.name, drole: "lohn" }));
    expect(rec.status).toBe(FREIGEGEBEN);
    expect(rec.freigegebenVon).toBe(AKTEURE.lohn.name);
    expect(istFreigegeben(await lohnRepository.freigaben(), "2026-09", "nw01")).toBe(true);
    expect(await lohnRepository.freigabeSperre({ monat: "2026-09", mitarbeiterId: "nw01" }))
      .toBe(ORAKEL_LOHN.freigabe.sperre);
    const glocke = (await notificationsRepository.meldungenVomTyp(["lohn_freigabe"]))
      .find((n) => n.id === ORAKEL_LOHN.freigabe.glocken.freigabe_id);
    expect(glocke, "c'est SON salaire qu'on arrête").toBeTruthy();
    expect(glocke.an).toBe(ORAKEL_LOHN.freigabe.glocken.an);
  });

  it("la seconde Freigabe du même mois est REFUSÉE", async () => {
    await expect(alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: "nw01", akteur: AKTEURE.lohn.name, drole: "lohn" })))
      .rejects.toThrow(ORAKEL_LOHN.freigabe.doppelt);
  });

  it("un profil sans le droit est REFUSÉ, et le refus NOMME qui l'a", async () => {
    await expect(lohnRepository.freigeben({ monat: "2026-09", mitarbeiterId: "nw02",
      akteur: "Material · Jörg Sand", drole: "material" }))
      .rejects.toThrow(ORAKEL_LOHN.freigabe.rolle);
    expect(istFreigegeben(await lohnRepository.freigaben(), "2026-09", "nw02")).toBe(false);
  });

  it("un Pflichtdokument retiré BLOQUE la Freigabe — décision 13, et le refus nomme la pièce", async () => {
    const dok = (Q.uebersicht.maDokumente || [])
      .find((d) => d.mitarbeiterId === "nw02" && !d.deletedAt);
    await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentLoeschen(dok.id, { akteur: AKTEURE.verwaltung.name, grund: "VT-LNS · Prüfung der Sperre" }));
    const sperre = await lohnRepository.dokumentSperre({ mitarbeiterId: "nw02" });
    expect(sperre, "un texte rouge n'est pas un verrou : la PORTE doit refuser")
      .toBe(ORAKEL_LOHN.freigabe.dokument);
    await expect(alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: "nw02", akteur: AKTEURE.lohn.name, drole: "lohn" })))
      .rejects.toThrow(/Lohn-Freigabe gesperrt/);
    // Le geste refusé n'a rien laissé : ni ligne, ni cloche.
    expect(istFreigegeben(await lohnRepository.freigaben(), "2026-09", "nw02")).toBe(false);
    expect((await notificationsRepository.meldungenVomTyp(["lohn_freigabe"]))
      .some((n) => n.id === "lohn-freigabe:2026-09|nw02")).toBe(false);
    // Le dossier refermé, la paie repart.
    await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentWiederherstellen({
      id: dok.id, grund: "VT-LNS · Dossier geschlossen", akteur: AKTEURE.verwaltung.name,
      drole: "verwaltung" }));
    expect(await lohnRepository.dokumentSperre({ mitarbeiterId: "nw02" })).toBeNull();
    const rec = await alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: "nw02", name: DATENSATZ.mitarbeiter[1].name,
      akteur: AKTEURE.lohn.name, drole: "lohn" }));
    expect(rec.status).toBe(FREIGEGEBEN);
    Q = await quellenLesen();
  });

  it("la reprise EXIGE un motif — et rien n'est effacé", async () => {
    await expect(alsAkteur(AKTEURE.lohn, () => lohnRepository.freigabeZuruecknehmen({
      monat: "2026-09", mitarbeiterId: "nw01", grund: "  ",
      akteur: AKTEURE.lohn.name, drole: "lohn" }))).rejects.toThrow(/Grund/);
    const rec = await alsAkteur(AKTEURE.lohn, () => lohnRepository.freigabeZuruecknehmen({
      monat: "2026-09", mitarbeiterId: "nw01",
      grund: "Nachtrag zur Ist-Zeit vom 09.09.", akteur: AKTEURE.lohn.name, drole: "lohn" }));
    expect(rec.status).toBe(ZURUECKGENOMMEN);
    expect(rec.freigabeZurueckGrund).toBe("Nachtrag zur Ist-Zeit vom 09.09.");
    expect(rec.freigegebenVon, "ce qui a eu lieu ne cesse pas d'avoir eu lieu")
      .toBe(AKTEURE.lohn.name);
    expect(rec.freigabeTs).toBeTruthy();
    expect(await lohnRepository.freigabeSperre({ monat: "2026-09", mitarbeiterId: "nw01" }),
      "le verrou tombe").toBeNull();
    const spur = (await verlaufListe("lohn"))
      .find((x) => x.aktion === "lohn_freigabe_zurueckgenommen" && x.ref === "2026-09|nw01");
    expect(spur, "une reprise motivée entre au journal (n°158)").toBeTruthy();
    expect(spur.grund).toBe("Nachtrag zur Ist-Zeit vom 09.09.");
    expect(spur.vorher).toBe(FREIGEGEBEN);
    const glocke = (await notificationsRepository.meldungenVomTyp(["lohn_freigabe"]))
      .find((n) => n.id === ORAKEL_LOHN.freigabe.glocken.zurueck_id);
    expect(glocke.text).toContain("Nachtrag zur Ist-Zeit");
  });

  it("la re-Freigabe est possible, et la reprise reste au dossier", async () => {
    const rec = await alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: "nw01", name: DATENSATZ.mitarbeiter[0].name,
      akteur: AKTEURE.lohn.name, drole: "lohn" }));
    expect(rec.status).toBe(FREIGEGEBEN);
    expect(rec.freigabeZurueckGrund, "la ligne raconte son histoire")
      .toBe("Nachtrag zur Ist-Zeit vom 09.09.");
    expect(await lohnRepository.freigabeSperre({ monat: "2026-09", mitarbeiterId: "nw01" }))
      .toBe(ORAKEL_LOHN.freigabe.sperre);
  });

  it("chaque mois est une Freigabe à lui : octobre reste ouvert", async () => {
    const alle = await lohnRepository.freigaben();
    for (const monat of MONATE) {
      expect(istFreigegeben(alle, monat, "nw01"), `nw01 · ${monat}`)
        .toBe(monat === "2026-09");
    }
    expect(await lohnRepository.freigabeSperre({ monat: "2026-10", mitarbeiterId: "nw01" }),
      "les heures d'octobre restent modifiables").toBeNull();
    expect(Object.keys(alle).sort(), "deux lignes seulement — un homme, un mois")
      .toEqual(["2026-09|nw01", "2026-09|nw02"]);
  });
});

// ============================================================
//  BEFUND LNS-L01 — RÉPARÉ le 05.09 au soir. L'assertion de l'attendu n'a pas
//  bougé d'un mot ; c'est le `.fails` qui est tombé. Les deux bancs voisins,
//  qui épinglaient l'ancien comportement, se RESSERRENT : ils mesurent
//  désormais le verrou dans les deux sens, et nomment ce qui reste ouvert.
// ============================================================
describe("BEFUNDE — ce que la Freigabe a mis au jour", () => {
  it("BEFUND LNS-L01 — RÉPARÉ · une Klärung ouverte BLOQUE la Freigabe", async () => {
    // Le cahier §10 pose l'ordre : « détecter → créer Klärung → recevoir
    // correction → recalculer → libérer ». L'écran du Lohn le dit mot pour mot
    // (« Lohn-Freigabe wartet auf Klärung … erst wenn der Fall für Lohn
    // freigegeben ist, ist dieser Punkt bezahlbar ») — et le bouton restait
    // vif. La porte ne posait que trois questions : le rôle, le mois clos, les
    // documents. C'était EXACTEMENT la faute que la décision S24 a fermée pour
    // les documents le 05.09 (« Un texte rouge n'est pas un verrou ») et
    // qu'elle avait laissée ouverte pour le cas de Klärung.
    // Attendu : la porte refuse tant qu'un cas du mois est ouvert.
    const fall = fallVon("nw03");
    await alsAkteur(AKTEURE.lohn, () => lohnKlaerungRepository.freigabeZuruecknehmen(
      fall.id, "Antwort war unvollständig", AKTEURE.lohn.name, "lohn"));
    expect(offeneFaelleImMonat(await lohnKlaerungRepository.liste(), "2026-09")).toHaveLength(1);
    await expect(alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: "nw03", name: DATENSATZ.mitarbeiter[2].name,
      akteur: AKTEURE.lohn.name, drole: "lohn" }))).rejects.toThrow(/Klärung/);
  });

  it("…et le refus NOMME le cas — puis le geste refusé ne laisse rien derrière lui", async () => {
    const offen = offeneFaelleImMonat(await lohnKlaerungRepository.liste(), "2026-09");
    expect(offen, "un cas de septembre attend de nouveau").toHaveLength(1);
    expect(offen[0].nummer).toBe("K-2026-09-003");
    expect(offen[0].status).toBe("geklärt");
    // Le motif porte le numéro de la décision 26b — celui qu'on dit au
    // téléphone — et le nom de l'homme dont le cas parle.
    const sperre = await lohnRepository.klaerungSperre({ monat: "2026-09" });
    expect(sperre).toContain("K-2026-09-003");
    expect(sperre).toContain(DATENSATZ.mitarbeiter[2].name);
    // Ni ligne de Freigabe, ni verrou, ni cloche : rien n'a eu lieu.
    expect(istFreigegeben(await lohnRepository.freigaben(), "2026-09", "nw03"),
      "l'argent n'est pas parti").toBe(false);
    expect(await lohnRepository.freigabeSperre({ monat: "2026-09", mitarbeiterId: "nw03" }))
      .toBeNull();
    expect((await notificationsRepository.meldungenVomTyp(["lohn_freigabe"]))
      .some((n) => n.id === "lohn-freigabe:2026-09|nw03"), "et aucune cloche").toBe(false);
    // Octobre, lui, n'a aucun cas : la serrure est par MOIS, elle ne déborde pas.
    expect(await lohnRepository.klaerungSperre({ monat: "2026-10" })).toBeNull();
  });

  it("…et le cas refermé LIBÈRE la paie : le §10 dans les deux sens", async () => {
    const fall = fallVon("nw03");
    await alsAkteur(AKTEURE.lohn, () =>
      lohnKlaerungRepository.freigeben(fall.id, AKTEURE.lohn.name));
    expect(offeneFaelleImMonat(await lohnKlaerungRepository.liste(), "2026-09"),
      "plus rien ne retient le mois").toHaveLength(0);
    expect(await lohnRepository.klaerungSperre({ monat: "2026-09" })).toBeNull();
    const rec = await alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: "nw03", name: DATENSATZ.mitarbeiter[2].name,
      akteur: AKTEURE.lohn.name, drole: "lohn" }));
    expect(rec.status).toBe(FREIGEGEBEN);
    expect(await lohnRepository.freigabeSperre({ monat: "2026-09", mitarbeiterId: "nw03" }))
      .toBe(ORAKEL_LOHN.freigabe.sperre);
    expect((await notificationsRepository.meldungenVomTyp(["lohn_freigabe"]))
      .some((n) => n.id === "lohn-freigabe:2026-09|nw03"), "…et la cloche part alors").toBe(true);
  });

  it("…mais le bloqueur du Prüfassistent, lui, ne passe TOUJOURS pas cette porte", async () => {
    // Le trou de la Klärung est refermé (LNS-L01). Celui-ci reste ouvert et le
    // banc le garde à vue : la règle du Prüfassistent qui compte les Schichten
    // sans taux (`lohnBlocker.ohneSatz`) est le second garde-fou du même geste ;
    // le Monatsabschluss la lit (abschluss/logic.js), la Freigabe non. On la
    // remet en évidence en reposant le taux à 0 par sa porte d'origine.
    const sd0 = stammdatenBauen();          // le monde de départ : satz 400 = 0
    await alsAkteur(AKTEURE.master, () => stammdatenSchreiben(sd0, {
      schreiben: async (k, v) => { await sSet(k, v); return true; }, drole: "master" }));
    await neuLesen();
    const sept = await lohnMonat(Q, "2026-09");
    expect(zeile(sept, "nw03").ohneSatz, "la Schicht du 02.09 ne paie de nouveau rien").toBe(1);
    const bl = lohnBlocker(sept, lohnAnomalien(lohnZeilenAus({ res: sept, sd: Q.sd }),
      null, "2026-09-30"));
    expect(bl.gesamt, "le Prüfassistent crie").toBeGreaterThan(0);
    // …et la ligne libérée plus haut l'est restée : personne n'est revenu dessus.
    expect(istFreigegeben(await lohnRepository.freigaben(), "2026-09", "nw03")).toBe(true);
    // Aucune Klärung neuve ne s'est ouverte toute seule : la porte ne rattrape
    // pas ce qu'un autre garde-fou voit — c'est mesuré, pas supposé.
    expect(await lohnRepository.klaerungSperre({ monat: "2026-09" })).toBeNull();
  });
});
