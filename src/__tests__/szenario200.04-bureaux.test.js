// 27.10.2026 · R3.2 F3 — décision du propriétaire : le report vaut jusqu'au 31.03 inclus, il tombe le 01.04 (dates de ce banc décalées d'autant).
// ============================================================
//  LES 200 SCÉNARIOS — ④ LES BUREAUX (96 à 135)
//
//  Pendant que le chantier tourne, quatre bureaux travaillent : la
//  Verwaltung (dossiers, documents, congés), le LN-Management (preuves de
//  prestation), le Kraftstoff (carburant et argent), le Fuhrpark (parc).
//
//  Ce sont eux qui produisent — ou perdent — la traçabilité. Chaque
//  scénario ici vérifie qu'un acte de bureau laisse une trace exploitable.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";
import { maPlanbar, nichtPlanbar, laeuftAbListe, dokumentStatus, istVoraussetzung,
  urlaubRest, urlaubstage, uebertragGueltig, dokumenteVon } from "../modules/verwaltung/logic.js";
import { kraftstoffRepository } from "../modules/kraftstoff/repository.js";
import { fuhrparkRepository } from "../modules/fuhrpark/repository.js";
import { tuevInfo, tuevMeldungStufen, fahrzeugNutzungssperre, panneStatusInfo, PANNE_STATUS } from "../modules/fuhrpark/logic.js";
import { lnFehltGesamt, lnFehltFuerMa } from "../modules/ln/logic.js";
import { notificationsRepository } from "../modules/notifications/repository.js";
import { emptyBlock } from "../lib/woche.js";

const HIER = "2026-08-05";
const LUNDI = new Date("2026-08-03T00:00:00").toISOString();
const AUJ = new Date("2026-08-07T08:00:00");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

/** Une semaine dont le mercredi est passé et n'a PAS de LN. */
function wocheOhneLn() {
  const b = emptyBlock();
  b.titles[2] = "Kaiserslautern Hbf";
  b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "A-2291", status: "" };
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 2
    ? { gemeldet: "Dorian Hellmann", abgerechnet: "", funktion: "150 SA" }
    : { gemeldet: "", abgerechnet: "", funktion: "" })) }];
  return [{ tag: "KW32", monday: LUNDI, blocks: [b] }];
}

// ============================================================
describe("④ la Verwaltung — les dossiers qui autorisent le travail", () => {
  const typPflicht = { id: "t-buep", name: "BÜP-Schein", kategorie: "sicherheit", pflicht: true, warnungTage: [30, 7] };

  it("096 · un type de document coché « Pflicht » est une Voraussetzung, même sans liste de fonctions", () => {
    expect(istVoraussetzung(typPflicht)).toBe(true);
    expect(istVoraussetzung({ id: "x", name: "Info", pflicht: false })).toBe(false);
  });

  it("097 · un document valable ne bloque personne", () => {
    const p = maPlanbar([{ id: "d1", typId: "t-buep", ablaufAm: "2027-01-01",
      pruefung: { status: "geprueft" } }], [typPflicht], [], AUJ);
    expect(p.planbar).toBe(true);
  });

  it("098 · un document EXPIRÉ rend le Mitarbeiter non planifiable, avec le motif", () => {
    const p = maPlanbar([{ id: "d1", typId: "t-buep", ablaufAm: "2026-06-01",
      pruefung: { status: "geprueft" } }], [typPflicht], [], AUJ);
    expect(p.planbar).toBe(false);
    expect(p.gruende[0].typName).toBe("BÜP-Schein");
  });

  it("099 · un RENOUVELLEMENT débloque — l'ancien exemplaire périmé ne punit plus", () => {
    const p = maPlanbar([
      { id: "vieux", typId: "t-buep", ablaufAm: "2026-06-01", pruefung: { status: "geprueft" } },
      { id: "neuf", typId: "t-buep", ablaufAm: "2028-06-01", pruefung: { status: "geprueft" } },
    ], [typPflicht], [], AUJ);
    expect(p.planbar, "on juge PAR TYPE : posséder un exemplaire valable suffit").toBe(true);
  });

  it("100 · un document DÉPOSÉ DEPUIS le 04.08 et jamais contrôlé bloque — la Verwaltung doit trancher", () => {
    const p = maPlanbar([{ id: "d1", typId: "t-buep", ablaufAm: "2028-01-01",
      createdAt: "2026-08-06T10:00:00Z" }], [typPflicht], [], AUJ);
    expect(p.planbar).toBe(false);
  });

  it("100b · mais l'ANCIEN STOCK (avant le 04.08) passe pour contrôlé — c'est voulu", () => {
    // `PRUEF_STICHTAG` : le jour où le contrôle est devenu obligatoire. Sans
    // cette clémence, toute la base historique aurait bloqué du jour au
    // lendemain. À connaître : un document importé SANS date de création
    // hérite de la même clémence.
    const p = maPlanbar([{ id: "d1", typId: "t-buep", ablaufAm: "2028-01-01",
      createdAt: "2026-01-15T10:00:00Z" }], [typPflicht], [], AUJ);
    expect(p.planbar).toBe(true);
  });

  it("101 · le statut d'un document se lit en quatre valeurs, jamais « warnung »", () => {
    expect(dokumentStatus("2026-06-01", [30, 7], AUJ)).toBe("abgelaufen");
    expect(dokumentStatus("2026-08-20", [30, 7], AUJ)).toBe("laeuft_ab");
    expect(dokumentStatus("2028-01-01", [30, 7], AUJ)).toBe("gueltig");
    expect(dokumentStatus(null, [30, 7], AUJ)).toBe("unbefristet");
  });

  it("102 · la liste d'alerte contient CE qu'il faut notifier : bientôt expiré et déjà expiré", () => {
    const docs = [
      { id: "a", typId: "t-buep", mitarbeiterId: "m1", ablaufAm: "2026-08-20" },
      { id: "b", typId: "t-buep", mitarbeiterId: "m2", ablaufAm: "2026-06-01" },
      { id: "c", typId: "t-buep", mitarbeiterId: "m3", ablaufAm: "2029-01-01" },
    ];
    const l = laeuftAbListe(docs, [typPflicht], [{ id: "m1", name: "A" }, { id: "m2", name: "B" }, { id: "m3", name: "C" }], AUJ);
    expect(l.map((x) => x.id).sort(), "le valable n'y est pas — les deux autres si").toEqual(["a", "b"]);
  });

  it("103 · le dossier d'un Mitarbeiter marque ses documents Voraussetzung comme tels", () => {
    const d = dokumenteVon([{ id: "d1", typId: "t-buep", mitarbeiterId: "m1", ablaufAm: "2028-01-01" }],
      [typPflicht], "m1", AUJ);
    expect(d[0].istVoraussetzung, "l'écran ne doit pas dire « facultatif » là où l'app bloque").toBe(true);
  });

  it("104 · la liste des non-planifiables nomme les gens ET les raisons", () => {
    const l = nichtPlanbar([{ id: "m1", name: "Milan Alder" }],
      [{ id: "d1", typId: "t-buep", mitarbeiterId: "m1", ablaufAm: "2026-06-01", pruefung: { status: "geprueft" } }],
      [typPflicht], {}, AUJ);
    expect(l[0].planbar).toBe(false);
    expect(l[0].name).toBe("Milan Alder");
  });

  it("105 · ré-enregistrer un document ne réécrit PAS sa date de contrôle", async () => {
    const d1 = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: "t-buep",
      ablaufAm: "2027-01-01", pruefung: { status: "geprueft", wer: "Anna" } });
    const am1 = d1.pruefung.am;
    const d2 = await verwaltungRepository.dokumentSpeichern({ ...d1, ablaufAm: "2029-01-01",
      pruefung: { status: "geprueft", wer: "Anna" } });
    expect(d2.pruefung.am, "renouveler l'échéance n'est pas re-contrôler").toBe(am1);
  });

  it("106 · changer le VÉRIFICATEUR, en revanche, réhorodate — c'est un vrai contrôle", async () => {
    const d1 = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "m1", typId: "t-buep",
      ablaufAm: "2027-01-01", pruefung: { status: "geprueft", wer: "Anna" } });
    // On vieillit la date en base : sans cela les deux écritures tombent dans
    // la MÊME milliseconde et le test ne prouverait rien.
    const S = MEM["state:verwaltung"];
    S.maDokumente = S.maDokumente.map((d) => (d.id === d1.id
      ? { ...d, pruefung: { ...d.pruefung, am: "2026-07-10T09:00:00.000Z" } } : d));
    const d2 = await verwaltungRepository.dokumentSpeichern({ ...d1,
      pruefung: { status: "geprueft", wer: "Romuald" } });
    expect(d2.pruefung.wer).toBe("Romuald");
    expect(d2.pruefung.am, "un nouveau contrôleur = un nouveau contrôle").not.toBe("2026-07-10T09:00:00.000Z");
  });
});

// ============================================================
describe("④ la Verwaltung — les congés d'Anna", () => {
  it("107 · les jours de congé se comptent en jours OUVRÉS, pas en jours calendaires", () => {
    // Lundi 10.08 au dimanche 16.08 : cinq jours ouvrés, pas sept.
    expect(urlaubstage("2026-08-10", "2026-08-16")).toBe(5);
  });

  it("108 · le solde part du droit du CONTRAT tant que rien n'est saisi", () => {
    expect(urlaubRest({}, AUJ, 24), "Vollzeit").toBe(24);
    expect(urlaubRest({ genommen: 5 }, AUJ, 24)).toBe(19);
  });

  it("109 · sans le droit du contrat, le solde tomberait à zéro — c'était le bug", () => {
    expect(urlaubRest({ genommen: 5 }, AUJ), "un écran qui oublie le standard affiche −5").toBe(-5);
  });

  it("110 · le report de l'an dernier vaut jusqu'au 31.03 et expire le 01.04 (décision du 27.10)", () => {
    expect(uebertragGueltig({ uebertrag: 4, jahr: 2026 }, new Date("2026-03-31T12:00:00"))).toBe(true);
    expect(uebertragGueltig({ uebertrag: 4, jahr: 2026 }, new Date("2026-04-01T12:00:00"))).toBe(false);
  });

  it("111 · un congé approuvé décompte les jours et laisse une trace au registre", async () => {
    await verwaltungRepository.urlaubSpeichern("ma-anna", { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 });
    await verwaltungRepository.urlaubVerbuchen({ maId: "ma-anna", antragId: "a-1",
      von: "2026-08-10", bis: "2026-08-14" });
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto["ma-anna"];
    expect(k.genommen).toBe(5);
    expect(k.gebuchteAntraege["a-1"]).toBeTruthy();
  });

  it("112 · le même congé décompté DEUX fois ne double pas le compteur", async () => {
    await verwaltungRepository.urlaubSpeichern("ma-anna", { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 });
    await verwaltungRepository.urlaubVerbuchen({ maId: "ma-anna", antragId: "a-1", von: "2026-08-10", bis: "2026-08-14" });
    await verwaltungRepository.urlaubVerbuchen({ maId: "ma-anna", antragId: "a-1", von: "2026-08-10", bis: "2026-08-14" });
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto["ma-anna"];
    expect(k.genommen, "l'idempotence protège du double clic").toBe(5);
  });

  it("113 · annuler un congé approuvé REND ses jours", async () => {
    await verwaltungRepository.urlaubSpeichern("ma-anna", { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 });
    await verwaltungRepository.urlaubVerbuchen({ maId: "ma-anna", antragId: "a-1", von: "2026-08-10", bis: "2026-08-14" });
    const r = await verwaltungRepository.urlaubStornieren({ maId: "ma-anna", antragId: "a-1", grund: "Banc: geprüfte Löschung" });
    expect(r.tage).toBe(5);
    expect((await verwaltungRepository.uebersicht()).urlaubKonto["ma-anna"].genommen).toBe(0);
  });

  it("114 · ajuster l'Anspruch à la main n'efface PAS le registre — sinon le storno rend 0", async () => {
    await verwaltungRepository.urlaubSpeichern("ma-anna", { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 });
    await verwaltungRepository.urlaubVerbuchen({ maId: "ma-anna", antragId: "a-1", von: "2026-08-10", bis: "2026-08-14" });
    await verwaltungRepository.urlaubSpeichern("ma-anna", { anspruch: 26, genommen: 5, uebertrag: 0, jahr: 2026 });
    const r = await verwaltungRepository.urlaubStornieren({ maId: "ma-anna", antragId: "a-1", grund: "Banc: geprüfte Löschung" });
    expect(r.tage, "le geste que le n°64.2 invite ne doit pas coûter ses congés").toBe(5);
  });
});

// ============================================================
describe("④ le LN-Management — la preuve de ce qui a été fait", () => {
  it("115 · une Schicht passée sans LN est signalée au Mitarbeiter concerné (n°110)", () => {
    const l = lnFehltFuerMa({ weeks: wocheOhneLn(), name: "Dorian Hellmann", heute: AUJ });
    expect(l).toHaveLength(1);
    expect(l[0].datum).toBe(HIER);
  });

  it("116 · elle est AUSSI visible côté LN-Manager, toutes semaines confondues", () => {
    const g = lnFehltGesamt({ weeks: wocheOhneLn(), heute: AUJ });
    expect(g, "il était aveugle aux autres semaines").toHaveLength(1);
    expect(g[0].baustelle).toBe("Kaiserslautern Hbf");
  });

  it("117 · une Schicht ENCORE À VENIR n'alarme personne", () => {
    const g = lnFehltGesamt({ weeks: wocheOhneLn(), heute: new Date("2026-08-04T08:00:00") });
    expect(g, "seul le passé mérite un rappel").toHaveLength(0);
  });

  it("118 · une Schicht STORNIERT ne réclame aucun LN", () => {
    const w = wocheOhneLn();
    w[0].blocks[0].days[2].status = "Storniert";
    expect(lnFehltGesamt({ weeks: w, heute: AUJ })).toHaveLength(0);
  });

  it("119 · le porteur du LN est celui dont la fonction l'exige (SAKRA)", () => {
    const g = lnFehltGesamt({ weeks: wocheOhneLn(), heute: AUJ });
    expect(g[0].verantwortlich).toContain("Dorian Hellmann");
  });
});

// ============================================================
describe("④ le Kraftstoff — l'argent du carburant", () => {
  it("120 · Dorian demande du carburant pour son trajet", async () => {
    const a = await kraftstoffRepository.einreichen({
      maId: "ma-dorian", maName: "Dorian Hellmann", datum: "2026-08-03",
      startAdresse: "Kaiserslautern", endAdresse: "Speyer Bf", km: 120, betrag: 42,
      fahrzeugTyp: "auto" });
    expect(a.status).toBe("eingereicht");
  });

  it("121 · le gestionnaire accepte — et DOIT écrire une note (documentation)", async () => {
    const a = await kraftstoffRepository.einreichen({ maId: "ma-dorian", maName: "Dorian Hellmann",
      datum: "2026-08-03", km: 120, betrag: 42, fahrzeugTyp: "auto" });
    await expect(kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 42,
      bearbeiter: "Kraftstoff" })).rejects.toThrow(/Notiz ist Pflicht/);
  });

  it("122 · avec la note, l'acceptation passe et libère le montant", async () => {
    const a = await kraftstoffRepository.einreichen({ maId: "ma-dorian", maName: "Dorian Hellmann",
      datum: "2026-08-03", km: 120, betrag: 42, fahrzeugTyp: "auto" });
    const r = await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 42,
      notiz: "Fahrt bestätigt", bearbeiter: "Kraftstoff" });
    expect(r.betragFreigegeben).toBe(42);
  });

  it("123 · l'acceptation entre au Verlauf — qui a payé quoi, et quand", async () => {
    const a = await kraftstoffRepository.einreichen({ maId: "ma-dorian", maName: "Dorian Hellmann",
      datum: "2026-08-03", km: 120, betrag: 42, fahrzeugTyp: "auto" });
    await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: 42,
      notiz: "OK", bearbeiter: "Kraftstoff" });
    const ev = await MEM["state:eventlog"];
    const journal = Array.isArray(ev) ? ev : [];
    expect(journal.some((e) => e.aktion === "anfrage_angenommen"),
      "une décision qui déplace l'argent doit être datée").toBe(true);
  });

  it("124 · un refus SANS motif est impossible", async () => {
    const a = await kraftstoffRepository.einreichen({ maId: "ma-dorian", maName: "Dorian Hellmann",
      datum: "2026-08-03", km: 120, betrag: 42, fahrzeugTyp: "auto" });
    await expect(kraftstoffRepository.ablehnen({ anfrageId: a.id, bearbeiter: "Kraftstoff" }))
      .rejects.toThrow(/Pflicht/);
  });

  it("125 · un refus motivé est tracé ET notifié au Mitarbeiter", async () => {
    const a = await kraftstoffRepository.einreichen({ maId: "ma-dorian", maName: "Dorian Hellmann",
      datum: "2026-08-03", km: 120, betrag: 42, fahrzeugTyp: "auto" });
    await kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "Privatfahrt", bearbeiter: "Kraftstoff" });
    const ev = Array.isArray(MEM["state:eventlog"]) ? MEM["state:eventlog"] : [];
    expect(ev.some((e) => e.aktion === "anfrage_abgelehnt")).toBe(true);
    const n = await notificationsRepository.list({ art: "ma", id: "ma-dorian" });
    expect(n.some((x) => /abgelehnt/i.test(x.titel || ""))).toBe(true);
  });

  it("126 · une demande déjà traitée ne se retraite pas", async () => {
    const a = await kraftstoffRepository.einreichen({ maId: "ma-dorian", maName: "Dorian Hellmann",
      datum: "2026-08-03", km: 120, betrag: 42, fahrzeugTyp: "auto" });
    await kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "Privatfahrt", bearbeiter: "K" });
    await expect(kraftstoffRepository.ablehnen({ anfrageId: a.id, grund: "encore", bearbeiter: "K" }))
      .rejects.toThrow(/bereits bearbeitet/);
  });
});

// ============================================================
describe("④ le Fuhrpark — le parc et ses échéances", () => {
  it("127 · le feu du TÜV passe au rouge quand la date est dépassée", () => {
    expect(tuevInfo("2026-06-01", AUJ).stufe).toBe("abgelaufen");
    expect(tuevInfo("2026-08-10", AUJ).stufe).toBe("dringend");
    expect(tuevInfo("2026-09-01", AUJ).stufe).toBe("bald");
    expect(tuevInfo("2028-01-01", AUJ).stufe).toBe("ok");
  });

  it("128 · les rappels TÜV sont étagés à 2 mois, 1 mois et 1 semaine (Wortlaut 23.07)", () => {
    const s = tuevMeldungStufen({ tuevBis: "2026-08-10" }, AUJ);
    expect(s.map((x) => x.stufe)).toEqual([60, 30, 7]);
  });

  it("129 · un TÜV expiré interdit d'utiliser le véhicule — c'est la loi, pas un réglage", () => {
    expect(fahrzeugNutzungssperre({ tuevBis: "2026-06-01" }, AUJ)).toMatch(/TÜV abgelaufen/);
    expect(fahrzeugNutzungssperre({ tuevBis: "2028-01-01" }, AUJ)).toBeNull();
  });

  it("130 · un Mitarbeiter signale une panne — le Fuhrpark est prévenu", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 88", typ: "bus" });
    const e = await fuhrparkRepository.panneMelden({ fahrzeugId: fz.id, maId: "ma-dorian",
      maName: "Dorian Hellmann", beschreibung: "Getriebeschaden" });
    expect(e.panneStatus).toBe("gemeldet");
    // Les cloches du Fuhrpark partent en « best effort » : l'appel métier ne
    // les attend pas, pour qu'un incident de notification ne fasse jamais
    // échouer l'enregistrement d'une panne. On laisse donc le tour de boucle.
    await new Promise((r) => setTimeout(r, 0));
    const n = await notificationsRepository.list({ art: "dispo", drole: "fuhrpark" });
    expect(n.some((x) => /Panne|panne/i.test((x.titel || "") + (x.text || "")))).toBe(true);
  });

  it("131 · le cycle de la panne suit quatre états nommés", () => {
    expect(PANNE_STATUS).toEqual(["gemeldet", "geschaetzt", "an_leitung", "freigegeben", "abgelehnt", "erledigt"]);   // 30.10.2026 · 09-H2 : Freigabe der GF vor „erledigt“ (Koordinator #20 6523956998 §3)
    expect(panneStatusInfo("an_leitung").label).toMatch(/Leitung/);
  });

  it("132 · un chiffrage VIDE n'est pas « 0 € » — il est refusé", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 88", typ: "bus" });
    const e = await fuhrparkRepository.panneMelden({ fahrzeugId: fz.id, maId: "ma-dorian",
      maName: "Dorian", beschreibung: "Getriebe" });
    await expect(fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "geschaetzt", kosten: "" }))
      .rejects.toThrow(/Kostenschätzung ist Pflicht/);
  });

  it("133 · chiffrée, la panne peut monter à la Leitung — qui est notifiée", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 88", typ: "bus" });
    const e = await fuhrparkRepository.panneMelden({ fahrzeugId: fz.id, maId: "ma-dorian",
      maName: "Dorian", beschreibung: "Getriebe" });
    await fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "geschaetzt", kosten: 2450 });
    await fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "an_leitung" });
    const n = await notificationsRepository.list({ art: "dispo", drole: "chefin" });
    expect(n.some((x) => /Rechnung/i.test(x.titel || ""))).toBe(true);
  });

  it("134 · on ne monte PAS une panne non chiffrée à la direction", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 88", typ: "bus" });
    const e = await fuhrparkRepository.panneMelden({ fahrzeugId: fz.id, maId: "ma-dorian",
      maName: "Dorian", beschreibung: "Getriebe" });
    await expect(fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "an_leitung" }))
      .rejects.toThrow(/Zuerst die Kosten/);
  });

  it("135 · celui qui a signalé la panne apprend que sa voiture est réparée", async () => {
    const fz = await fuhrparkRepository.speichern({ kennzeichen: "GG-JS 88", typ: "bus" });
    const e = await fuhrparkRepository.panneMelden({ fahrzeugId: fz.id, maId: "ma-dorian",
      maName: "Dorian", beschreibung: "Getriebe" });
    await fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "geschaetzt", kosten: 2450 });
    await fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "an_leitung" });
    await fuhrparkRepository.panneStatusSetzen(e.id, { panneStatus: "erledigt" });
    const n = await notificationsRepository.list({ art: "ma", id: "ma-dorian" });
    expect(n.length, "sinon il continue de prendre le bus sans savoir").toBeGreaterThan(0);
  });
});
