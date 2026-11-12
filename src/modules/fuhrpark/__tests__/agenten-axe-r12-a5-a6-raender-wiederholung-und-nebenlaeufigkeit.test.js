// ------------------------------------------------------------
//  R12 · FUHRPARK — A5 (LES BORDS), A6 (LA REPETITION) ET LE
//  TRANSVERSAL DU LIEU : concurrence, integrite, panne, repetition.
//
//  A5, mot pour mot du DOSSIER R12 §III : « Un vehicule sans aucun
//  papier ; deux Zuordnungen le meme jour ; un permis qui expire LE jour
//  de la Schicht (frontiere de la date jugee). »
//  A6 : « La double Zuordnung ; le double protocole ; F5 en plein upload. »
//  §IV : « deux Zuordnungen simultanees sur le meme vehicule (UNE gagne
//  avec motif pour l autre) ; un protocole pendant une reprise » —
//  « Integrite : la cascade l.236 ; le permis et la porte (R7 : la meme
//  mecanique de blocage, prouvee coherente) ».
//
//  LA FRONTIERE R14 SE PROUVE ICI DEPUIS LE COTE FUHRPARK : le covoiturage
//  (`fahrgemeinschaft/logic.js:605 fuehrerscheinPruefen`) et le Fuhrpark
//  refusent la MEME chose — l'entree 170, « l'absent refuse comme le
//  perime ». Deux mecaniques qui divergeraient laisseraient un homme
//  conduire d'un cote ce qu'on lui interdit de l'autre.
//
//  Toutes les dates partent de l'horloge.
// ------------------------------------------------------------
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";
import {
  zuordnungPeriodeFehler, mitarbeiterFuerFahrzeugAm, historieVon,
  fuehrerscheinSperre, fuehrerscheinStatus, fahrzeugNutzungssperre,
} from "../logic.js";
import { fuehrerscheinPruefen } from "../../fahrgemeinschaft/logic.js";
import { berlinTag, berlinTagPlus } from "../../../lib/dates.js";

// 04.09.2026, SUPERVISEUR — CE BANC ROUGISSAIT CHAQUE NUIT, DE MINUIT A 02 H.
// `toISOString()` rend la date en UTC ; l'application, elle, juge en heure
// LOCALE : `fuehrerscheinStatus` construit `new Date(gueltigBis+"T23:59:59")`
// (logic.js l.605), une date locale, et la compare a `new Date()` local. En
// CEST (UTC+2), entre 00 h et 02 h, `tag(0)` rendait donc LA VEILLE — et le
// banc accusait l'app d'avoir laisse expirer un permis encore valable, a
// l'heure meme ou les rondes tournent. Mesure du 04.09 a 00:20 : « ③ un
// permis qui expire LE JOUR de la Schicht vaut encore ce jour-la » ROUGE,
// seul rouge de 14 018 tests. La date se calcule desormais en LOCAL, comme
// l'app. Le meme motif UTC vit dans 13 autres bancs (voir le konstat
// outil|quatorze-bancs-datent-en-utc...) : ils ne rougissent pas encore.
//
// 04.09.2026, CORRECTEUR D'INSTRUMENT (K-1884) — LA REPARATION PREND
// L'AUTORITE AU LIEU DE LA RECOPIER. Le calcul local pose ci-dessus etait
// JUSTE mais il etait une SECONDE VERITE : `isoDay` (src/lib/dates.js,
// l'autorite des dates de l'app, ou vit aussi BERLIN_TZ) fait exactement
// cela — `${getFullYear()}-${getMonth()+1}-${getDate()}`, en LOCAL — et
// c'est cette fonction que l'app elle-meme emploie. Un banc qui recopie
// une regle de date finit par la voir vieillir sans lui ; celui-ci la
// LIT. Le jour ou l'autorite bougera, le banc bougera avec elle.
// BUGS-947 (16.10.2026) — LE « AUJOURD HUI » DE CE BANC EST CELUI DE
// L ENTREPRISE. Il venait d `isoDay`, qui lit l horloge du POSTE : sous
// TZ=America/Los_Angeles, `tag(0)` nommait le jour d HIER a Berlin, et la
// clause accusait le code d un verdict qui etait juste. `tuevInfo`,
// `tuevMeldungStufen` et `fuehrerscheinStatus` lisent desormais le jour de
// Berlin, nomme (etalon n°252) : la fixture le nomme aussi. La promesse
// mesuree ne bouge pas d un mot — elle vaut maintenant sous n importe quel
// fuseau. (La racine, `lib/dates.js#isoDay`, est hors du perimetre de ce
// lot et routee a la coordination.)
// 28.10.2026 · train-r355 (EXT-14) — DES JOURS DU CALENDRIER, PAS DES TRANCHES DE 24 H.
// `Date.now() + t * 86400000` franchit le 25.10 (passage CEST → CET, journee de 25 h) :
// le 28.10 entre 23 h et minuit a Berlin, `tag(-4)` et `tag(-3)` nommaient TOUS DEUX le
// 25.10, et « ⑤ avant : rien » accusait l app (rouge aussi sur 3.5.4.1, a la meme heure).
// Le jour de Berlin d aujourd hui, puis `berlinTagPlus` (l autorite de lib/dates.js) :
// la promesse mesuree ne bouge pas d un mot.
const tag = (t) => berlinTagPlus(berlinTag(new Date()), t);

const basis = () => ({
  fahrzeuge: [{ id: "F1", kennzeichen: "P-R12 20", name: "P-Bank-Auto", typ: "auto",
    status: "verfuegbar", tuevBis: tag(300), mitarbeiterId: null }],
  zuordnungen: [], ereignisse: [], kfzKosten: [], versicherungen: [],
  dokumente: [], protokolle: [], fahrzeugAnfragen: [], einstellungen: {},
  fuehrerscheine: {
    "MA-EINS": { nummer: "FS-1", klassen: ["B"], gueltigBis: tag(900) },
    "MA-ZWEI": { nummer: "FS-2", klassen: ["B"], gueltigBis: tag(900) },
    "MA-HEUTE": { nummer: "FS-3", klassen: ["B"], gueltigBis: tag(0) },
    "MA-GESTERN": { nummer: "FS-4", klassen: ["B"], gueltigBis: tag(-1) },
  },
});

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
  await sSet(FUHRPARK_KEY, basis());
});

describe("R12 · A5 — les bords du lieu", () => {
  it("① un vehicule SANS AUCUN papier : il vit, il se lit, il ne ment pas", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "P-R12 21", typ: "auto" });
    expect(f.tuevBis, "pas de TUV au dossier").toBeNull();
    expect(fahrzeugNutzungssperre(f), "sans date, on ne DECLARE pas un TUV expire").toBeNull();
    const u = await fuhrparkRepository.uebersicht();
    expect(u.fahrzeuge.some((x) => x.id === f.id), "il figure quand meme a la flotte").toBe(true);
  });

  it("② un Kennzeichen en double est refuse, quelle que soit la casse", async () => {
    await fuhrparkRepository.speichern({ kennzeichen: "p-r12 22", typ: "auto" });
    await expect(fuhrparkRepository.speichern({ kennzeichen: "P-R12 22", typ: "auto" }))
      .rejects.toThrow();
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.fahrzeuge.filter((x) => /R12 22/i.test(x.kennzeichen)).length).toBe(1);
  });

  it("③ un permis qui expire LE JOUR de la Schicht vaut encore ce jour-la", () => {
    const st = fuehrerscheinStatus({ nummer: "FS-3", gueltigBis: tag(0) });
    expect(st.fahrbereit, "le dernier jour est INCLUS").toBe(true);
    expect(fuehrerscheinSperre(st)).toBeNull();
    const gestern = fuehrerscheinStatus({ nummer: "FS-4", gueltigBis: tag(-1) });
    expect(gestern.status, "la veille est deja dehors").toBe("abgelaufen");
    expect(fuehrerscheinSperre(gestern).art).toBe("abgelaufen");
  });

  it("④ la Zuordnung du jour-frontiere passe, celle du lendemain est refusee", async () => {
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1",
      mitarbeiterId: "MA-HEUTE", mitarbeiterName: "Heute", von: tag(0), bis: tag(0),
      akteur: "Fuhrpark-Manager" });
    await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1",
      mitarbeiterId: "MA-HEUTE", mitarbeiterName: "Heute", von: tag(1), bis: tag(2),
      akteur: "Fuhrpark-Manager" })).rejects.toThrow(/Führerschein|abgelaufen/);
  });

  it("⑤ les deux jours de bord d'une periode sont INCLUS", async () => {
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1",
      mitarbeiterId: "MA-EINS", mitarbeiterName: "Anna", von: tag(-3), bis: tag(-1),
      akteur: "Fuhrpark-Manager" });
    const S = await sGet(FUHRPARK_KEY, null);
    expect(mitarbeiterFuerFahrzeugAm(S.zuordnungen, "F1", tag(-3)), "le von").toBeTruthy();
    expect(mitarbeiterFuerFahrzeugAm(S.zuordnungen, "F1", tag(-1)), "le bis").toBeTruthy();
    expect(mitarbeiterFuerFahrzeugAm(S.zuordnungen, "F1", tag(-4)), "avant : rien").toBeNull();
    expect(mitarbeiterFuerFahrzeugAm(S.zuordnungen, "F1", tag(0)), "apres : rien").toBeNull();
  });

  it("⑥ bis AVANT von est refuse a la saisie, jamais ecrit en silence", () => {
    expect(zuordnungPeriodeFehler({ mitarbeiterId: "MA-EINS", von: tag(0), bis: tag(-5) }))
      .toBeTruthy();
  });
});

describe("R12 · A6 et §IV — la repetition et la concurrence", () => {
  it("⑦ deux Zuordnungen sur le meme creneau : la seconde est REFUSEE, en nommant l'autre", async () => {
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1",
      mitarbeiterId: "MA-EINS", mitarbeiterName: "Anna", von: tag(0), bis: tag(29),
      akteur: "Fuhrpark-Manager" });
    await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1",
      mitarbeiterId: "MA-ZWEI", mitarbeiterName: "Bruno", von: tag(9), bis: tag(19),
      akteur: "Einsatzleiter" })).rejects.toThrow(/Anna/);
  });

  it("⑧ §IV — UNE gagne AVEC MOTIF, et la perdante porte ce motif", async () => {
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1",
      mitarbeiterId: "MA-EINS", mitarbeiterName: "Anna", von: tag(0), bis: tag(29),
      akteur: "Fuhrpark-Manager" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1",
      mitarbeiterId: "MA-ZWEI", mitarbeiterName: "Bruno", von: tag(9), bis: tag(19),
      akteur: "Einsatzleiter", grund: "P-Umdisponierung Baustelle" });
    const S = await sGet(FUHRPARK_KEY, null);
    const anna = S.zuordnungen.find((z) => z.mitarbeiterId === "MA-EINS");
    expect(anna.bis, "la perdante est FERMEE").toBeTruthy();
    expect(anna.beendetGrund, "et elle porte le motif du gagnant")
      .toMatch(/Umdisponierung/);
    expect(S.zuordnungen.filter((z) => z.mitarbeiterId === "MA-ZWEI").length).toBe(1);
    const l = (await verlaufListe()).filter((e) => e.aktion === "zuordnung_periode_gespeichert");
    expect(l.some((e) => /Umdisponierung/.test(String(e.grund || ""))),
      "le motif se relit au Verlauf, sinon le refus de l'autre est sans raison").toBe(true);
  });

  it("⑨ le meme homme ne porte pas DEUX periodes ouvertes sur deux voitures", async () => {
    await sSet(FUHRPARK_KEY, { ...basis(), fahrzeuge: [
      { id: "F1", kennzeichen: "P-R12 23", typ: "auto", tuevBis: tag(300) },
      { id: "F2", kennzeichen: "P-R12 24", typ: "auto", tuevBis: tag(300) }] });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1",
      mitarbeiterId: "MA-EINS", mitarbeiterName: "Anna", von: tag(0), bis: null,
      akteur: "Fuhrpark-Manager" });
    await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F2",
      mitarbeiterId: "MA-EINS", mitarbeiterName: "Anna", von: tag(0), bis: null,
      akteur: "Fuhrpark-Manager" })).rejects.toThrow(/anderes Fahrzeug|Grund/);
  });

  it("⑩ la RELEVE nominale du §126 n'est pas un chevauchement : elle passe et ferme proprement", async () => {
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1",
      mitarbeiterId: "MA-EINS", mitarbeiterName: "Anna", von: tag(-10), bis: null,
      akteur: "Fuhrpark-Manager" });
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: "F1",
      mitarbeiterId: "MA-ZWEI", mitarbeiterName: "Bruno", von: tag(0), bis: null,
      akteur: "Einsatzleiter" });
    const S = await sGet(FUHRPARK_KEY, null);
    const offene = historieVon(S.zuordnungen, "F1").filter((z) => !z.bis);
    expect(offene.length, "UNE seule periode ouverte").toBe(1);
    expect(offene[0].mitarbeiterId).toBe("MA-ZWEI");
    expect(S.fahrzeuge[0].mitarbeiterId, "le conducteur courant a change").toBe("MA-ZWEI");
  });

  it("⑪ deux ecritures LANCEES ENSEMBLE ne se recouvrent pas : la file du magasin tient", async () => {
    const r = await Promise.allSettled([
      fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: "F1", art: "leasing", betrag: 10, datum: tag(0) }),
      fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: "F1", art: "reparatur", betrag: 20, datum: tag(0) }),
      fuhrparkRepository.kfzKostenSpeichern({ fahrzeugId: "F1", art: "kfz_steuer", betrag: 30, datum: tag(0) }),
    ]);
    expect(r.every((x) => x.status === "fulfilled")).toBe(true);
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.kfzKosten.length, "les trois survivent — aucune n'ecrase l'autre").toBe(3);
  });

  it("⑫ DOUBLE PROTOCOLE — le second ne peut pas rejouer le meme compteur a la baisse", async () => {
    await fuhrparkRepository.zuordnen({ fahrzeugId: "F1", mitarbeiterId: "MA-EINS",
      mitarbeiterName: "Anna", akteur: "Fuhrpark-Manager" });
    const p = { fahrzeugId: "F1", maId: "MA-EINS", maName: "Anna", art: "uebernahme",
      km: 5000, tank: "voll", zustand: "gut", bedingungenOk: true,
      schaedenUebernahme: true, unterschriftId: "s1", wer: "Anna" };
    await fuhrparkRepository.protokollAnlegen(p);
    await fuhrparkRepository.protokollAnlegen({ ...p, km: 5000, unterschriftId: "s2" });
    await expect(fuhrparkRepository.protokollAnlegen({ ...p, km: 4999, unterschriftId: "s3" }))
      .rejects.toThrow();
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.protokolle.length, "deux acceptes, le troisieme refuse").toBe(2);
  });
});

describe("R12 · §IV — integrite : le permis et la porte, prouves des DEUX cotes (R14)", () => {
  it("⑬ un permis PERIME : le Fuhrpark refuse, le covoiturage refuse — meme fait", async () => {
    const akte = { "MA-GESTERN": { nummer: "FS-4", klassen: ["B"], gueltigBis: tag(-1) } };
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: "F1",
      mitarbeiterId: "MA-GESTERN", mitarbeiterName: "Gestern", akteur: "Fuhrpark-Manager" }))
      .rejects.toThrow(/abgelaufen/);
    expect(() => fuehrerscheinPruefen("MA-GESTERN", akte, tag(0)),
      "frontiere R14 : le covoiturage refuse le MEME permis").toThrow();
  });

  it("⑭ un permis ABSENT : les deux cotes refusent aussi (entree 170, l'absent comme le perime)", async () => {
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: "F1",
      mitarbeiterId: "MA-OHNE", mitarbeiterName: "Ohne", akteur: "Fuhrpark-Manager" }))
      .rejects.toThrow();
    expect(() => fuehrerscheinPruefen("MA-OHNE", { "MA-OHNE": null }, tag(0)),
      "frontiere R14 : l'absent refuse aussi la-bas").toThrow();
  });

  it("⑮ un permis VALABLE ouvre les deux portes — la regle n'interdit pas tout", async () => {
    const akte = { "MA-EINS": { nummer: "FS-1", klassen: ["B"], gueltigBis: tag(900) } };
    await expect(fuhrparkRepository.zuordnen({ fahrzeugId: "F1",
      mitarbeiterId: "MA-EINS", mitarbeiterName: "Anna", akteur: "Fuhrpark-Manager" }))
      .resolves.toBeTruthy();
    expect(() => fuehrerscheinPruefen("MA-EINS", akte, tag(0))).not.toThrow();
  });
});

describe("R12 · §IV — la panne : ce qu'une ecriture interrompue laisse derriere elle", () => {
  it("⑯ un protocole REFUSE n'ecrit rien : ni protocole, ni Zuordnung, ni trace", async () => {
    await fuhrparkRepository.zuordnen({ fahrzeugId: "F1", mitarbeiterId: "MA-EINS",
      mitarbeiterName: "Anna", akteur: "Fuhrpark-Manager" });
    const avant = await sGet(FUHRPARK_KEY, null);
    await expect(fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maId: "MA-EINS",
      maName: "Anna", art: "uebernahme", km: 100, tank: "voll", zustand: "gut",
      bedingungenOk: true, schaedenUebernahme: true, /* signature manquante */ wer: "Anna" }))
      .rejects.toThrow(/Unterschrift/);
    const apres = await sGet(FUHRPARK_KEY, null);
    expect(apres.protokolle).toEqual(avant.protokolle);
    expect(apres.zuordnungen.length).toBe(avant.zuordnungen.length);
  });

  it("⑰ un vehicule inconnu ne cree pas de dossier fantome", async () => {
    await expect(fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F-FANTOME",
      maId: "MA-EINS", maName: "Anna", art: "uebernahme", km: 100, tank: "voll",
      zustand: "gut", bedingungenOk: true, schaedenUebernahme: true,
      unterschriftId: "s1", wer: "Anna" })).rejects.toThrow();
    const S = await sGet(FUHRPARK_KEY, null);
    expect(S.protokolle).toEqual([]);
    expect(S.fahrzeuge.length).toBe(1);
  });

  it("⑱ un TUV EXPIRE ferme la porte de la remise des cles (289)", async () => {
    await sSet(FUHRPARK_KEY, { ...basis(), fahrzeuge: [{ id: "F1",
      kennzeichen: "P-R12 25", typ: "auto", status: "verfuegbar", tuevBis: tag(-1) }] });
    await expect(fuhrparkRepository.protokollAnlegen({ fahrzeugId: "F1", maId: "MA-EINS",
      maName: "Anna", art: "uebernahme", km: 100, tank: "voll", zustand: "gut",
      bedingungenOk: true, schaedenUebernahme: true, unterschriftId: "s1", wer: "Anna" }))
      .rejects.toThrow(/TÜV/);
  });
});
