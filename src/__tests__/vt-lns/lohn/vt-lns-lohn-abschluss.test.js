import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  VT-LNS · LOHN ⑤ — LE MONATSABSCHLUSS (les deux clôtures, décision 29)
//
//  « Septembre : fermer → rouvrir avec motif → corriger → recalcul →
//    refermer. Octobre : fermer avec l'horloge au 02.11.2026. Après
//    fermeture, une correction d'Ist est REFUSÉE : 0 changement, 0 faux
//    Verlauf, 0 cloche. »
//
//  LE TEMPS SE PILOTE, ET ON NE CONTOURNE RIEN. `laufenderMonat()`
//  (abschluss/repository.js) lit `new Date()` : « Ein Monat in der Zukunft
//  wird nicht geschlossen ». Fermer octobre demande donc d'y être passé —
//  l'horloge va au 02.11.2026, honnêtement. C'est la seule façon de mesurer
//  ce verrou sans le désarmer.
//
//  CE QUE LA PHOTO ARRÊTE, ET CE QU'ELLE N'ARRÊTE PAS. Un mois clos refuse
//  la Freigabe, la coupe d'un Vorschuss et la correction d'un constat qui
//  commande la paie. Il n'interrompt ni la lecture, ni la chaîne AZK qui le
//  traverse — la photo fige des chiffres, elle ne coupe pas le temps.
//
//  DÉCISION 29 — DEUX CLÔTURES, DEUX CLOCHES, AUCUN GESTE LIÉ : le mois du
//  bureau se ferme séparément, avec sa propre photo et son propre avis, et
//  fermer l'un ne ferme pas l'autre.
//
//  Deux défauts sont épinglés en bas : LNS-L02 (la cloche de la clôture ne
//  compte NI les fichiers que la maison garde NI les personnes) et le rappel
//  mesuré du chemin de retour d'une Ist-Zeit, qui vit dans l'écran.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { sGet } from "../../../lib/storage.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { abschlussRepository, exportZaehler, abschlussMeldungText,
  exportKanal } from "../../../modules/abschluss/repository.js";
import { lohnRepository } from "../../../modules/lohn/repository.js";
import { lohnKlaerungRepository, offeneFaelleImMonat } from "../../../modules/lohn/klaerung.js";
import { bueroRepository, bueroLohnMonat } from "../../../modules/lohn/buero.js";
import { durchfuehrungRepository, korrekturKontext } from "../../../modules/durchfuehrung/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { notificationsRepository } from "../../../modules/notifications/repository.js";
import { lohnExportAblegen, lohnExportRepository,
  gehalteneExporte } from "../../../modules/dateien/lohnexport.js";
import { csvDatev } from "../../../modules/lohn/logic.js";
import { AKTEURE, alsAkteur } from "../welt/welt.js";
import { torenNeuSetzen } from "../welt/kalender.js";
import { ORAKEL_LOHN, E2,
  weltAufbauen, quellenLesen, lohnMonat, zeile } from "./bank.js";

let Q = null;
/** La Schicht de NW01 du 09.09 — celle qui porte une Ist-Zeit, et donc celle
 *  que la correction d'après réouverture reprend. */
let SCHICHT = null;

const glockenVom = async (typ) => (await notificationsRepository.meldungenVomTyp([typ]));
const spurenVon = async (aktion) =>
  (await verlaufListe("lohn")).filter((e) => e.aktion === aktion);

async function neuLesen() {
  Q = await quellenLesen();
  await torenNeuSetzen();
  return Q;
}

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
  await weltAufbauen("2026-10-31");
  await neuLesen();
  SCHICHT = Q.einsaetze.find((e) => e.name.startsWith("NW01") && e.id in Q.ist);
  // La maison GARDE un fichier de paie de septembre (décision 28) : c'est ce
  // que la cloche de la clôture est censée compter.
  vi.setSystemTime(new Date("2026-10-01T09:00:00"));
  const inhalt = csvDatev(await lohnMonat(Q, "2026-09"), Q.sd, null, {});
  await alsAkteur(AKTEURE.lohn, () => lohnExportAblegen("datev",
    { modul: "Lohn-Monat", monat: "2026-09", datei: "DATEV-2026-09.csv", mitarbeiter: 3 },
    { inhalt, akteur: AKTEURE.lohn.name, drole: "lohn" }));
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① FERMER SEPTEMBRE
// ============================================================
describe("① Abschluss · septembre se ferme à l'horloge, sous un profil et avec sa photo", () => {
  it("un mois dans le FUTUR ne se ferme pas — l'horloge est au 02.10.2026", async () => {
    vi.setSystemTime(new Date("2026-10-02T08:00:00"));
    await expect(alsAkteur(AKTEURE.lohn, () => abschlussRepository.schliessen({
      monat: "2026-11", akteur: AKTEURE.lohn.name, rolle: "lohn" })))
      .rejects.toThrow(ORAKEL_LOHN.abschluss.zukunft);
    expect(await abschlussRepository.fuerMonat("2026-11"),
      "un refus ne laisse aucune ligne").toBeNull();
  });

  it("un profil sans le droit ne ferme rien, et un appelant nu non plus", async () => {
    await expect(abschlussRepository.schliessen({ monat: "2026-09", akteur: "Skript" }))
      .rejects.toThrow(/Rolle fehlt/);
    await expect(abschlussRepository.schliessen({ monat: "2026-09", akteur: "Jörg",
      rolle: "material" })).rejects.toThrow(/schliessen einen Monat/);
    expect(await abschlussRepository.istGeschlossen("2026-09")).toBe(false);
  });

  it("la Lohnbuchhaltung ferme septembre — la photo, le journal et deux cloches", async () => {
    const rec = await alsAkteur(AKTEURE.lohn, () => abschlussRepository.schliessen({
      monat: "2026-09", akteur: AKTEURE.lohn.name, rolle: "lohn",
      notiz: "Monatsabschluss September 2026" }));
    expect(rec.status).toBe("geschlossen");
    expect(rec.geschlossenVon).toBe(AKTEURE.lohn.name);
    expect(rec.geschlossenAm).toBeTruthy();
    expect(await abschlussRepository.istGeschlossen("2026-09")).toBe(true);
    const spur = (await spurenVon("lohn_monat_geschlossen")).find((e) => e.ref === "2026-09");
    expect(spur, "n°158 : lever ou poser un verrou est une décision").toBeTruthy();
    expect(spur.vorher).toBe("offen");
    expect(spur.nachher).toBe("geschlossen");
    expect(spur.grund).toBe("Monatsabschluss September 2026");
    // Décision 10 : la cloche part à la Geschäftsführung ET au Lohnbüro.
    const glocken = (await glockenVom("lohn_monat_geschlossen"))
      .filter((n) => n.id.includes("2026-09"));
    expect(glocken.map((n) => n.an).sort()).toEqual(["dispo:lohn"]);   // m8 (07.11.2026) : Lohn + master (qui voit dispo:lohn), plus la chefin
    for (const n of glocken) expect(n.titel).toContain("2026-09");
    // Décision 29 : ce sont les fichiers du CHANTIER qu'elle compte.
    expect(exportKanal({ modul: "Lohn-Monat" })).toBe("baustelle");
    expect(exportKanal({ modul: "Büro-Stunden" })).toBe("buero");
  });

  it("la seconde clôture du même mois est REFUSÉE", async () => {
    await expect(alsAkteur(AKTEURE.lohn, () => abschlussRepository.schliessen({
      monat: "2026-09", akteur: AKTEURE.lohn.name, rolle: "lohn" })))
      .rejects.toThrow(ORAKEL_LOHN.abschluss.bereits);
  });
});

// ============================================================
//  ② CE QUE LE MOIS CLOS REFUSE — 0 changement, 0 Verlauf, 0 cloche
// ============================================================
describe("② Abschluss · le mois clos refuse l'argent et la correction, sans un mot de plus", () => {
  it("la Freigabe est refusée, et le refus NOMME la sortie", async () => {
    await expect(alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: "nw01", akteur: AKTEURE.lohn.name, drole: "lohn" })))
      .rejects.toThrow(ORAKEL_LOHN.freigabe.monat_zu);
    expect(Object.keys(await lohnRepository.freigaben()),
      "aucune ligne de Freigabe n'est née").toHaveLength(0);
    expect(await glockenVom("lohn_freigabe"), "et aucune cloche").toHaveLength(0);
  });

  it("la coupe d'un Vorschuss sur un mois clos est refusée elle aussi", async () => {
    const antrag = Q.sonstige.find((a) => a.typ === "vorschuss" && a.name.startsWith("NW02"));
    await expect(alsAkteur(AKTEURE.lohn, () => sonstigeAntraegeRepository.vorschussAbziehen({
      id: antrag.id, abgezogenVon: AKTEURE.lohn.name, monat: "2026-09", betrag: 50,
      rolle: "lohn" }))).rejects.toThrow(/abgeschlossen/);
  });

  it("la correction d'un constat d'heures est REFUSÉE — 0 changement, 0 Verlauf, 0 cloche", async () => {
    const kontext = await korrekturKontext({ schichtDatum: "2026-09-09", rolle: "lohn",
      notiz: "Ist-Zeit 08:00–13:00" });
    expect(kontext.erlaubt, "§5.2 : un mois payé ne se retouche pas en passant").toBe(false);
    expect(kontext.art).toBe(ORAKEL_LOHN.abschluss.korrektur_art);
    expect(kontext.wort).toBe(ORAKEL_LOHN.abschluss.korrektur_wort);
    expect(kontext.nachMonatsabschluss).toBe(true);
    expect(kontext.wirktAuf).toEqual(ORAKEL_LOHN.abschluss.korrektur_wirktAuf);
    expect(kontext.fehler).toContain(ORAKEL_LOHN.abschluss.ist_korrektur_nach_abschluss);
    // …et sans motif, le refus en nomme DEUX raisons.
    const nu = await korrekturKontext({ schichtDatum: "2026-09-09", rolle: "lohn", notiz: "" });
    expect(nu.fehler).toContain(ORAKEL_LOHN.abschluss.korrektur_ohne_grund_zusatz);

    const vorStand = await sGet("state:durchfuehrung", {});
    const vorSpuren = (await verlaufListe("durchfuehrung")).length;
    const vorGlocken = (await notificationsRepository.meldungenVomTyp([])).length;
    const vorBrutto = zeile(await lohnMonat(Q, "2026-09"), "nw01").brutto;
    await expect(alsAkteur(AKTEURE.lohn, () => durchfuehrungRepository.setzen({
      tag: SCHICHT.weekTag, name: SCHICHT.name, maId: "nw01",
      schichtKey: `b${SCHICHT.block}:t${SCHICHT.tag}:p${SCHICHT.pi}`,
      status: "nicht_durchgefuehrt", grundId: "krank", notiz: "nachträglich",
      akteur: AKTEURE.lohn.name, rolle: "lohn", schichtDatum: "2026-09-09" })))
      .rejects.toThrow(ORAKEL_LOHN.abschluss.ist_korrektur_nach_abschluss);
    expect(await sGet("state:durchfuehrung", {}), "0 changement").toEqual(vorStand);
    expect((await verlaufListe("durchfuehrung")).length, "0 faux Verlauf").toBe(vorSpuren);
    expect((await notificationsRepository.meldungenVomTyp([])).length, "0 cloche")
      .toBe(vorGlocken);
    await neuLesen();
    expect(zeile(await lohnMonat(Q, "2026-09"), "nw01").brutto, "et pas un centime de plus")
      .toBe(vorBrutto);
  });

  it("mais la LECTURE traverse : la chaîne AZK et la paie d'octobre vivent encore", async () => {
    const okt = await lohnMonat(Q, "2026-10");
    expect(zeile(okt, "nw01").brutto).toBe(ORAKEL_LOHN.abzuege.oktober_ohne_abzug.NW01);
    expect(await abschlussRepository.istGeschlossen("2026-10"),
      "octobre n'a pas été fermé par ricochet").toBe(false);
  });
});

// ============================================================
//  ③ ROUVRIR → CORRIGER → RECALCUL → REFERMER
// ============================================================
describe("③ Abschluss · rouvrir avec motif, corriger, recalculer, refermer", () => {
  it("rouvrir SANS motif est refusé ; avec motif, un point de restauration est posé", async () => {
    await expect(alsAkteur(AKTEURE.lohn, () => abschlussRepository.oeffnen({
      monat: "2026-09", akteur: AKTEURE.lohn.name, rolle: "lohn" })))
      .rejects.toThrow(ORAKEL_LOHN.abschluss.ohne_grund);
    const rec = await alsAkteur(AKTEURE.lohn, () => abschlussRepository.oeffnen({
      monat: "2026-09", grund: "Nachtrag zur Ist-Zeit vom 09.09.",
      akteur: AKTEURE.lohn.name, rolle: "lohn" }));
    expect(rec.status).toBe("offen");
    expect(rec.wiedergeoeffnetVon).toBe(AKTEURE.lohn.name);
    expect(rec.wiedergeoeffnetGrund).toBe("Nachtrag zur Ist-Zeit vom 09.09.");
    expect(rec.geschlossenVon, "un mois ouvert n'a plus de fermeur").toBeNull();
    expect(rec.sicherungVorOeffnenVom, "S13 : le filet AVANT la porte").toBeTruthy();
    const spur = (await spurenVon("lohn_monat_wieder_geoeffnet")).find((e) => e.ref === "2026-09");
    expect(spur.grund).toBe("Nachtrag zur Ist-Zeit vom 09.09.");
    expect(spur.details.sicherungVom).toBe(rec.sicherungVorOeffnenVom);
    expect(spur.details.sicherungFehler).toBeNull();
  });

  it("le mois rouvert accepte la correction — et la paie la suit au centime", async () => {
    expect(await korrekturKontext({ schichtDatum: "2026-09-09", rolle: "lohn", notiz: "x" }),
      "la question ne se pose plus : le mois est ouvert").toBeNull();
    const vor = zeile(await lohnMonat(Q, "2026-09"), "nw01");
    expect(vor.brutto).toBe(ORAKEL_LOHN.abschluss.korrektur_nach_wiedereroeffnung.brutto_vor);
    await alsAkteur(AKTEURE.einsatzleiter, () => durchfuehrungRepository.setzen({
      tag: SCHICHT.weekTag, name: SCHICHT.name, maId: "nw01",
      schichtKey: `b${SCHICHT.block}:t${SCHICHT.tag}:p${SCHICHT.pi}`,
      status: "nicht_durchgefuehrt", grundId: "storniert",
      notiz: "Kunde hat vor Ort abgesagt — nachträglich festgestellt",
      akteur: AKTEURE.einsatzleiter.name, rolle: "einsatzleiter",
      schichtDatum: "2026-09-09" }));
    await neuLesen();
    const nach = zeile(await lohnMonat(Q, "2026-09"), "nw01");
    const o = ORAKEL_LOHN.abschluss.korrektur_nach_wiedereroeffnung;
    expect(nach.brutto).toBe(o.brutto_nach);
    expect(E2(nach.brutto - vor.brutto)).toBe(o.wirkung_eur);
    expect(nach.count, "une Schicht de moins dans le mois").toBe(vor.count - 1);
    // La retenue, elle, n'a pas bougé : elle ne dépend pas des heures.
    expect(nach.abzuege).toBe(vor.abzuege);
    expect(E2(nach.brutto - nach.abzuege)).toBe(nach.auszahlung);
  });

  it("septembre se referme, et sa photo est celle d'APRÈS la correction", async () => {
    const rec = await alsAkteur(AKTEURE.lohn, () => abschlussRepository.schliessen({
      monat: "2026-09", akteur: AKTEURE.lohn.name, rolle: "lohn",
      notiz: "Nach Nachtrag erneut geschlossen" }));
    expect(rec.status).toBe("geschlossen");
    expect(rec.wiedergeoeffnetGrund, "l'histoire du mois reste au dossier")
      .toBe("Nachtrag zur Ist-Zeit vom 09.09.");
    expect(rec.verlauf.map((v) => v.aktion))
      .toEqual(["geschlossen", "geoeffnet", "geschlossen"]);
    expect(await abschlussRepository.istGeschlossen("2026-09")).toBe(true);
    // Et le verrou mord de nouveau.
    await expect(alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
      monat: "2026-09", mitarbeiterId: "nw01", akteur: AKTEURE.lohn.name, drole: "lohn" })))
      .rejects.toThrow(ORAKEL_LOHN.freigabe.monat_zu);
  });
});

// ============================================================
//  ④ OCTOBRE, À L'HORLOGE DU 02.11.2026
// ============================================================
describe("④ Abschluss · octobre se ferme quand octobre est passé", () => {
  it("le 02.11, octobre n'est plus le futur — il se ferme", async () => {
    vi.setSystemTime(new Date("2026-11-02T08:00:00"));
    const rec = await alsAkteur(AKTEURE.lohn, () => abschlussRepository.schliessen({
      monat: "2026-10", akteur: AKTEURE.lohn.name, rolle: "lohn" }));
    expect(rec.status).toBe("geschlossen");
    expect(await abschlussRepository.istGeschlossen("2026-10")).toBe(true);
    // …et décembre reste hors de portée.
    await expect(alsAkteur(AKTEURE.lohn, () => abschlussRepository.schliessen({
      monat: "2026-12", akteur: AKTEURE.lohn.name, rolle: "lohn" })))
      .rejects.toThrow(ORAKEL_LOHN.abschluss.zukunft);
  });

  it("les deux mois sont clos, et chacun garde SON enregistrement", async () => {
    const alle = await abschlussRepository.list();
    expect(Object.keys(alle).sort()).toEqual(["2026-09", "2026-10"]);
    expect(alle["2026-09"].wiedergeoeffnetGrund).toBeTruthy();
    expect(alle["2026-10"].wiedergeoeffnetGrund,
      "octobre n'a jamais été rouvert").toBeUndefined();
  });
});

// ============================================================
//  ⑤ DÉCISION 29 — LA CLÔTURE DU BUREAU EST UNE AUTRE CLÔTURE
// ============================================================
describe("⑤ Décision 29 · deux clôtures, deux photos, aucun geste lié", () => {
  it("septembre CHANTIER clos, le mois de BUREAU est resté ouvert", async () => {
    const ab = await bueroRepository.abschluesse();
    expect(ab["2026-09"], "fermer l'un ne ferme pas l'autre").toBeUndefined();
    // La preuve par le geste : une heure de bureau s'écrit encore.
    vi.setSystemTime(new Date("2026-11-02T09:00:00"));
    const e = await alsAkteur(AKTEURE.lohn, () => bueroRepository.eintragen({
      maId: "nw01", datum: "2026-09-18", von: "08:00", bis: "10:00",
      notiz: "VT-LNS · Nachtrag Bürostunde", akteur: AKTEURE.lohn.name }));
    expect(e.stunden).toBe(2);
    await alsAkteur(AKTEURE.lohn, () => bueroRepository.loeschen(e.id, AKTEURE.lohn.name,
      "VT-LNS · Messung beendet", "lohn"));
  });

  it("le mois de bureau se ferme avec SA photo et SA cloche", async () => {
    Q = await quellenLesen();
    const rec = await alsAkteur(AKTEURE.lohn, () => bueroRepository.monatSchliessen(
      "2026-09", AKTEURE.lohn.name, "lohn"));
    expect(rec.status).toBe("geschlossen");
    const o = ORAKEL_LOHN.buero_abschluss["2026-09"];
    expect(rec.schnappschuss.lohn.mitarbeiter).toBe(o.mitarbeiter);
    expect(E2(rec.schnappschuss.lohn.stunden)).toBe(o.stunden);
    expect(E2(rec.schnappschuss.lohn.betrag)).toBe(o.betrag);
    expect(rec.schnappschuss.lohn.unlesbar).toBe(o.unlesbar);
    // La photo n'est pas un recalcul : c'est `bueroLohnMonat`, une seule fois.
    const lohn = bueroLohnMonat(Q.buero, Q.sd, "2026-09", Q.bkonfig);
    expect(E2(Object.values(lohn).reduce((s, k) => s + k.betrag, 0))).toBe(o.betrag);
    // Sa cloche porte SON identifiant — les deux avis vivent côte à côte.
    const glocke = (await glockenVom("buero_monat_geschlossen"))
      .find((n) => n.id === "buero-monat-geschlossen:2026-09:dispo:lohn");
    expect(glocke, "une cloche par clôture").toBeTruthy();
    expect(glocke.titel).toContain("2026-09");
    expect((await glockenVom("lohn_monat_geschlossen"))
      .some((n) => n.id === "lohn-monat-geschlossen:2026-09:dispo:lohn"),
    "…et celle du chantier n'a pas été écrasée").toBe(true);
    const spur = (await spurenVon("buero_monat_geschlossen")).find((e) => e.ref === "2026-09");
    expect(spur.details.personen).toBe(o.mitarbeiter);
    expect(E2(spur.details.betrag)).toBe(o.betrag);
  });

  it("le mois de bureau clos refuse à son tour toute écriture d'heures", async () => {
    await expect(alsAkteur(AKTEURE.lohn, () => bueroRepository.eintragen({
      maId: "nw01", datum: "2026-09-19", von: "08:00", bis: "10:00",
      akteur: AKTEURE.lohn.name }))).rejects.toThrow(ORAKEL_LOHN.abschluss.buero_zu);
    // Et il se rouvre comme l'autre : motif obligatoire, ligne au journal.
    await expect(alsAkteur(AKTEURE.lohn, () => bueroRepository.monatOeffnen("2026-09", "",
      AKTEURE.lohn.name, "lohn"))).rejects.toThrow(/Grund/);
    const auf = await alsAkteur(AKTEURE.lohn, () => bueroRepository.monatOeffnen("2026-09",
      "VT-LNS · Prüfung des Rückwegs", AKTEURE.lohn.name, "lohn"));
    expect(auf.status).toBe("offen");
    expect(auf.schnappschuss, "la photo RESTE — rouvrir ne l'efface pas").toBeTruthy();
  });
});

// ============================================================
//  BEFUND — l'attendu est GARDÉ. Le banc se déclarait `it.fails` tant que le
//  défaut vivait ; réparé, il perd le `.fails` et garde son assertion.
// ============================================================
describe("BEFUNDE — ce que la clôture a mis au jour", () => {
  it("BEFUND LNS-L02 — la cloche de clôture ne compte NI les fichiers gardés NI les personnes", async () => {
    // Décision 10 : « Chefin + Lohn, à la clôture du mois seulement :
    // “September : 2 Dateien, 7 Personen”. » Décision 28 : « La cloche compte
    // alors ce que la maison GARDE, plus ce que le journal a vu partir. »
    // `gehalteneExporte` a été écrit pour cela — et n'est appelé par personne :
    // `schliessen` ne lit que `exportZaehler(verlaufListe("lohn"), …)`, dont le
    // témoin (n°378, `export_datev`) est posé par l'ÉCRAN et par lui seul.
    // Attendu : l'avis nomme le fichier de paie que la maison tient pour
    // septembre — il y en a un, déposé par la porte du dépôt.
    // RÉPARÉ le 05.09 — la cloche réunit désormais les DEUX moitiés de la
    // décision 28 : les pièces gardées de son canal et les départs du journal,
    // comptés par leur clef commune pour qu'un même fichier ne compte qu'une
    // fois. Le banc a perdu son `.fails` et garde son assertion.
    const liste = await lohnExportRepository.liste();
    expect(gehalteneExporte(liste, "2026-09"), "la maison en garde un").toBe(1);
    const glocke = (await glockenVom("lohn_monat_geschlossen"))
      .find((n) => n.id === "lohn-monat-geschlossen:2026-09:dispo:lohn");
    expect(glocke.text).toContain("1 Datei");
  });

  it("…et voici la mesure, LNS-L02 refermé : « 1 Datei », la pièce que le dépôt tient", async () => {
    const liste = await lohnExportRepository.liste();
    expect(liste.filter((e) => e.monat === "2026-09" && e.status !== "archiviert"),
      "une pièce, déposée par `lohnExportAblegen`").toHaveLength(1);
    const glocke = (await glockenVom("lohn_monat_geschlossen"))
      .find((n) => n.id === "lohn-monat-geschlossen:2026-09:dispo:lohn");
    expect(glocke.text).toBe("1 Datei");
    // La cause était isolée ici : le compteur du JOURNAL ne voit que le témoin
    // du n°378 — un code `export_*` du domaine « lohn » — que seul l'écran
    // pose. Il vaut toujours 0, et il a toujours raison : rien n'est parti par
    // l'écran. Ce qui a changé, c'est que la cloche lit AUSSI le dépôt.
    expect(exportZaehler(await verlaufListe("lohn"), "2026-09", "baustelle")).toBe(0);
    expect((await verlaufListe("dateien"))
      .filter((e) => e.aktion === "lohn_export_abgelegt"),
    "le dépôt, lui, a bien laissé sa ligne — dans un autre domaine").toHaveLength(1);
    // Le compte de la cloche est celui du CANAL du chantier : la pièce
    // déposée est un « Lohn-Monat », et le bureau n'en tient aucune.
    expect(gehalteneExporte(liste, "2026-09", "baustelle")).toBe(1);
    expect(gehalteneExporte(liste, "2026-09", "buero")).toBe(0);
    // Et la moitié « Personen » ne paraît que si l'appelant apporte la photo.
    expect(abschlussMeldungText(0, null)).toBe("0 Dateien");
    expect(abschlussMeldungText(1, 3)).toBe("1 Datei · 3 Personen");
  });

  it("…et le mois s'est fermé sur trois Klärungen ouvertes sans que rien ne l'écrive", async () => {
    // Ce n'est pas un défaut d'argent : la maison PERMET de fermer un mois dont
    // des points restent ouverts (« la vie ne s'arrête pas »). Mais la porte
    // promet en toutes lettres que « c'est ÉCRIT » — et pour un appelant qui
    // n'apporte pas de photo, rien ne l'est. C'est dit en `offen`, pas épinglé
    // comme défaut : la règle de conduite appartient à Proprietaire.
    const offen = offeneFaelleImMonat(await lohnKlaerungRepository.liste(), "2026-09");
    expect(offen, "les trois cas du cahier §10 n'ont jamais été tranchés ici")
      .toHaveLength(3);
    const rec = await abschlussRepository.fuerMonat("2026-09");
    expect(rec.status).toBe("geschlossen");
    expect(rec.erzwungen, "le dossier dit « pas forcé »").toBe(false);
    const spur = (await spurenVon("lohn_monat_geschlossen")).filter((e) => e.ref === "2026-09");
    expect(spur.every((e) => e.details.offenBeimSchliessen == null),
      "…et le journal ne compte aucun point ouvert").toBe(true);
  });
});
