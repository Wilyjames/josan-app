// ============================================================
//  WORTLAUT 454 · 08.10.2026 — LE SYSTÈME DES DOSSIERS, LA RÈGLE PURE.
//  « Le system des dossier doit etre programmer.. »
//
//  Ce que la capture du téléphone montrait : un dossier qui se « fermait »
//  parce que son fait avait quitté la liste, et un écran vide. Ce banc
//  mesure le contraire, promesse par promesse :
//   ① un dossier naît sur un fait, une seule fois, avec une identité sans nom ;
//   ② il se garde quand le fait disparaît, et ne se ferme PAS pour autant ;
//   ③ il se ferme sur une décision nommée (qui, quand, quoi) ou sur une
//     résolution constatée PUIS confirmée ;
//   ④ une source muette, ou une autre semaine affichée, ne constate rien ;
//   ⑤ les gestes refusent ce qu'ils doivent refuser (motif, version, état) ;
//   ⑥ la liste range les dossiers en trois piles, et « non lu » n'est pas zéro.
//  Un monde INVENTÉ, et il le dit : ni personne, ni chantier réels.
// ============================================================
import { describe, it, expect } from "vitest";
import { entscheidungenFuer } from "../../entscheidungen.js";
import {
  dossierAnlegen, dossiersAbgleichen, dossierAufschieben, dossierEntscheiden,
  dossierLoesungBestaetigen, dossierWiederOeffnen, dossierWeitergeben, dossierKetteVermerken,
  dossierListe, dossierFinden, dossierGesten, dossierVerlaufFuerSchirm, ketteFuerFakt,
  istDossierId, DOSSIER_STAND, DOSSIER_AKTION, DOSSIER_REFUS, DOSSIER_AKTION_WORT,
} from "../dossierBestand.js";
import { dossierFuer } from "../dossier.js";

const JETZT = "2026-10-08T08:00:00.000Z";
const SPAETER = "2026-10-08T09:00:00.000Z";
const SCHICHT = {
  sid: "s1-dossier-erfunden", baustelle: "Flapo (erfunden)", titel: "AC23",
  tag: "2026-10-09", beginn: "2026-10-09T06:00:00.000Z",
  person: "M. Ohlsen (erfunden)",
};
const LEER = {
  problemSchichten: [], lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
  kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
  einweisungFehlt: [], kontrolleOffen: [], abwesenheitOffen: 0,
  materialNichtBereit: [], unterkunftFehlt: [], fahrtNachPlanaenderung: [],
  lohnIstAbweichung: [], fahrzeugTuevLaeuftAb: [], fuehrerscheinLaeuftAb: [],
  materialRueckgabeUeberfaellig: [], monatNichtAbschliessbar: [],
  berichtKritisch: [], todosBlockiert: [], lohnAbrechnungUngesehen: [],
};
const MIT = { ...LEER, jetzt: JETZT, materialNichtBereit: [SCHICHT] };
const OHNE = { ...LEER, jetzt: SPAETER };
const FAKT = entscheidungenFuer("master", MIT).find((e) => !e.nichtGemessen && e.sid === SCHICHT.sid);
const WOCHE = "2026-10-05";
const WER = "Disposition (erfunden)";

const angelegt = () => dossierAnlegen([], { fakt: FAKT, profil: "master", wer: WER, rolle: "master", woche: WOCHE, jetzt: JETZT });

describe("① un dossier naît sur un fait, une seule fois", () => {
  it("le fait de banc existe (sinon ce banc ne prouverait rien)", () => {
    expect(FAKT).toBeTruthy();
  });

  it("il porte une identité sans nom, un état offen, une version, sa chronique et le fait gardé", () => {
    const r = angelegt();
    expect(r.neu).toBe(true);
    const d = r.dossier;
    expect(istDossierId(d.id)).toBe(true);
    expect(d.id).not.toContain("Ohlsen");
    expect(d.faktId).toBe(FAKT.id);
    expect(d.stand).toBe(DOSSIER_STAND.OFFEN);
    expect(d.version).toBe(1);
    expect(d.fakt.text).toBe(FAKT.text);
    expect(d.verlauf.map((v) => v.aktion)).toEqual([DOSSIER_AKTION.ANGELEGT]);
    expect(d.verlauf[0].akteur).toBe(WER);
  });

  it("IDEMPOTENT : rouvrir le même fait rend le même dossier, sans second", () => {
    const r1 = angelegt();
    const r2 = dossierAnlegen(r1.liste, { fakt: FAKT, profil: "master", wer: WER, jetzt: SPAETER });
    expect(r2.neu).toBe(false);
    expect(r2.dossier.id).toBe(r1.dossier.id);
    expect(r2.liste).toHaveLength(1);
  });

  it("un fait non mesuré, ou une liste non lue, n'ouvre rien et le dit", () => {
    expect(dossierAnlegen(null, { fakt: FAKT }).refus.code).toBe("ungelesen");
    expect(dossierAnlegen([], { fakt: { ...FAKT, nichtGemessen: true } }).refus.code).toBe("nicht_gemessen");
    expect(dossierAnlegen([], { fakt: null }).refus.code).toBe("ohne_fakt");
  });
});

describe("② le fait quitte la liste : le dossier reste, et ne se ferme pas", () => {
  it("source qui a répondu : « Lösung festgestellt », le dossier reste offen avec son dernier état", () => {
    const { liste } = angelegt();
    const r = dossiersAbgleichen(liste, { welt: OHNE, profil: "master", woche: WOCHE, jetzt: SPAETER });
    expect(r.geaendert).toBe(true);
    const d = r.liste[0];
    expect(d.stand).toBe(DOSSIER_STAND.OFFEN);
    expect(d.loesung).toMatchObject({ art: "fakt_weg", festgestelltAm: SPAETER });
    expect(d.faktDa).toBe(false);
    expect(d.fakt.text, "le dernier état lu reste montrable").toBe(FAKT.text);
    expect(d.verlauf.at(-1).aktion).toBe(DOSSIER_AKTION.LOESUNG_FESTGESTELLT);
    expect(dossierGesten(d)).toContain("loesung");
  });

  it("la page du dossier se montre ENCORE, depuis le dossier gardé : jamais un écran vide", () => {
    const { liste } = angelegt();
    const d = dossiersAbgleichen(liste, { welt: OHNE, profil: "master", woche: WOCHE, jetzt: SPAETER }).liste[0];
    const seite = dossierFuer(d.faktId, { welt: OHNE, profil: "master", akte: d, verlauf: dossierVerlaufFuerSchirm(d) });
    expect(seite.gelesen).toBe(true);
    expect(seite.ausAkte).toBe(true);
    expect(seite.kopf.text).toBe(FAKT.text);
    expect(seite.verlauf.gelesen).toBe(true);
    expect(seite.verlauf.eintraege.map((v) => v.aktion))
      .toContain(DOSSIER_AKTION_WORT[DOSSIER_AKTION.LOESUNG_FESTGESTELLT]);
  });

  it("le fait revient : la résolution constatée tombe, et la chronique le dit", () => {
    const { liste } = angelegt();
    const weg = dossiersAbgleichen(liste, { welt: OHNE, profil: "master", woche: WOCHE, jetzt: SPAETER }).liste;
    const zurueck = dossiersAbgleichen(weg, { welt: MIT, profil: "master", woche: WOCHE, jetzt: SPAETER }).liste[0];
    expect(zurueck.loesung).toBeNull();
    expect(zurueck.faktDa).toBe(true);
    expect(zurueck.verlauf.at(-1).aktion).toBe(DOSSIER_AKTION.FAKT_WIEDER_DA);
  });

  it("rien n'a changé : rien n'est écrit (pas de version de plus à chaque lecture)", () => {
    const { liste } = angelegt();
    const r = dossiersAbgleichen(liste, { welt: MIT, profil: "master", woche: WOCHE, jetzt: SPAETER });
    expect(r.geaendert).toBe(false);
    expect(r.liste).toStrictEqual(liste);
  });
});

describe("③ la fermeture : une décision nommée, ou une résolution confirmée", () => {
  it("une décision au registre (welt.akten) ferme le dossier avec SES mots, sa main et son heure", () => {
    const { liste } = angelegt();
    const akten = [{ id: FAKT.id, grund: "Material kommt direkt zur Baustelle", wer: "GF (erfunden)", zeit: SPAETER }];
    const d = dossiersAbgleichen(liste, { welt: { ...MIT, akten }, profil: "master", woche: WOCHE, jetzt: SPAETER }).liste[0];
    expect(d.stand).toBe(DOSSIER_STAND.ERLEDIGT);
    expect(d.abschluss).toMatchObject({ art: "entscheidung", wer: "GF (erfunden)", am: SPAETER,
      text: "Material kommt direkt zur Baustelle" });
    expect(d.entscheidungen.at(-1)).toMatchObject({ art: "entscheidung", quelle: "register" });
  });

  it("décider dans le dossier : le wortlaut est exigé, puis le dossier est erledigt avec qui et quand", () => {
    const { liste, dossier } = angelegt();
    expect(dossierEntscheiden(liste, dossier.id, { text: " ", wer: WER, jetzt: SPAETER }).refus.code).toBe("text_fehlt");
    const r = dossierEntscheiden(liste, dossier.id, { text: "Ersatzmaterial bestellt", wer: WER, rolle: "master", jetzt: SPAETER, version: 1 });
    expect(r.dossier.stand).toBe(DOSSIER_STAND.ERLEDIGT);
    expect(r.dossier.abschluss).toMatchObject({ art: "entscheidung", wer: WER, am: SPAETER, text: "Ersatzmaterial bestellt" });
    expect(r.dossier.version).toBe(2);
  });

  it("une décision qui ne ferme pas est notée, et le dossier reste offen", () => {
    const { liste, dossier } = angelegt();
    const r = dossierEntscheiden(liste, dossier.id, { text: "Lieferant angerufen", erledigen: false, wer: WER, jetzt: SPAETER });
    expect(r.dossier.stand).toBe(DOSSIER_STAND.OFFEN);
    expect(r.dossier.entscheidungen).toHaveLength(1);
  });

  it("confirmer une résolution qui n'a pas été constatée est refusé ; constatée, elle ferme", () => {
    const { liste, dossier } = angelegt();
    expect(dossierLoesungBestaetigen(liste, dossier.id, { wer: WER, jetzt: SPAETER }).refus.code).toBe("keine_loesung");
    const weg = dossiersAbgleichen(liste, { welt: OHNE, profil: "master", woche: WOCHE, jetzt: SPAETER }).liste;
    const r = dossierLoesungBestaetigen(weg, dossier.id, { wer: WER, jetzt: SPAETER });
    expect(r.dossier.stand).toBe(DOSSIER_STAND.ERLEDIGT);
    expect(r.dossier.abschluss).toMatchObject({ art: "loesung", wer: WER, festgestelltAm: SPAETER });
  });

  it("un dossier erledigt se garde ; le même fait qui revient en ouvre un second, qui nomme le premier", () => {
    const { liste, dossier } = angelegt();
    const zu = dossierEntscheiden(liste, dossier.id, { text: "Erledigt", wer: WER, jetzt: SPAETER }).liste;
    const r = dossierAnlegen(zu, { fakt: FAKT, profil: "master", wer: WER, jetzt: SPAETER });
    expect(r.neu).toBe(true);
    expect(r.dossier.nr).toBe(2);
    expect(r.dossier.vorgaenger).toBe(dossier.id);
    expect(r.liste).toHaveLength(2);
    expect(dossierFinden(r.liste, FAKT.id).id, "le fait mène au dossier en cours").toBe(r.dossier.id);
    expect(dossierFinden(r.liste, dossier.id).stand, "l'ancien reste lisible").toBe(DOSSIER_STAND.ERLEDIGT);
  });
});

describe("④ ce qui ne constate rien", () => {
  it("une source muette (la règle rend « nicht gemessen ») : le dossier ne bouge pas", () => {
    const { liste } = angelegt();
    const stumm = { ...OHNE };
    delete stumm.materialNichtBereit;
    const r = dossiersAbgleichen(liste, { welt: stumm, profil: "master", woche: WOCHE, jetzt: SPAETER });
    expect(r.geaendert).toBe(false);
  });

  it("une AUTRE semaine affichée : le fait est hors de vue, pas résolu", () => {
    const { liste } = angelegt();
    const r = dossiersAbgleichen(liste, { welt: OHNE, profil: "master", woche: "2026-10-12", jetzt: SPAETER });
    expect(r.geaendert).toBe(false);
  });

  it("sans monde, rien", () => {
    const { liste } = angelegt();
    expect(dossiersAbgleichen(liste, { welt: null }).geaendert).toBe(false);
  });
});

describe("⑤ les gestes refusent ce qu'ils doivent refuser", () => {
  it("aufschieben : motif et date future exigés ; puis aufgeschoben, puis de retour à la date", () => {
    const { liste, dossier } = angelegt();
    expect(dossierAufschieben(liste, dossier.id, { bis: "2026-10-10T06:00:00.000Z", grund: "", wer: WER, jetzt: JETZT }).refus.code).toBe("grund_fehlt");
    expect(dossierAufschieben(liste, dossier.id, { bis: "2026-10-01T06:00:00.000Z", grund: "x", wer: WER, jetzt: JETZT }).refus.code).toBe("bis_fehlt");
    const r = dossierAufschieben(liste, dossier.id, { bis: "2026-10-08T08:30:00.000Z", grund: "Rückruf Lieferant", wer: WER, jetzt: JETZT });
    expect(r.dossier.stand).toBe(DOSSIER_STAND.AUFGESCHOBEN);
    const zurueck = dossiersAbgleichen(r.liste, { welt: MIT, profil: "master", woche: WOCHE, jetzt: SPAETER }).liste[0];
    expect(zurueck.stand).toBe(DOSSIER_STAND.OFFEN);
    expect(zurueck.aufschub.abgelaufen).toBe(true);
    expect(zurueck.verlauf.map((v) => v.aktion)).toContain(DOSSIER_AKTION.AUFSCHUB_ABGELAUFEN);
  });

  it("une version périmée est refusée : deux mains, une seule vérité", () => {
    const { liste, dossier } = angelegt();
    const r = dossierEntscheiden(liste, dossier.id, { text: "x", wer: WER, version: 7 });
    expect(r.refus).toEqual({ code: "version", text: DOSSIER_REFUS.version });
  });

  it("sans nom, personne n'agit ; un dossier inconnu se dit", () => {
    const { liste, dossier } = angelegt();
    expect(dossierEntscheiden(liste, dossier.id, { text: "x" }).refus.code).toBe("ohne_person");
    expect(dossierEntscheiden(liste, "dos-0-1", { text: "x", wer: WER }).refus.code).toBe("unbekannt");
  });

  it("rouvrir exige un motif ; ce qui a été décidé reste écrit", () => {
    const { liste, dossier } = angelegt();
    const zu = dossierEntscheiden(liste, dossier.id, { text: "Erledigt", wer: WER, jetzt: SPAETER }).liste;
    expect(dossierWiederOeffnen(zu, dossier.id, { grund: "", wer: WER }).refus.code).toBe("grund_fehlt");
    expect(dossierWiederOeffnen(liste, dossier.id, { grund: "x", wer: WER }).refus.code).toBe("nicht_wieder");
    const r = dossierWiederOeffnen(zu, dossier.id, { grund: "Material doch nicht da", wer: WER, jetzt: SPAETER });
    expect(r.dossier.stand).toBe(DOSSIER_STAND.OFFEN);
    expect(r.dossier.abschluss).toBeNull();
    expect(r.dossier.entscheidungen.map((e) => e.art)).toEqual(["entscheidung", "wieder"]);
  });

  it("le relais nomme son destinataire, qui rejoint les lecteurs du dossier", () => {
    const { liste, dossier } = angelegt();
    expect(dossierWeitergeben(liste, dossier.id, { an: "", wer: WER }).refus.code).toBe("ohne_empfaenger");
    const r = dossierWeitergeben(liste, dossier.id, { an: "material", wer: WER, jetzt: SPAETER });
    expect(r.dossier.weitergegebenAn).toEqual(["material"]);
    expect(dossierListe(r.liste, { profil: "material" }).zahlen.offen).toBe(1);
  });

  it("la chaîne ouverte est notée dans la chronique", () => {
    const { liste, dossier } = angelegt();
    const r = dossierKetteVermerken(liste, dossier.id, { ketteId: "k1", wer: WER, jetzt: SPAETER });
    expect(r.dossier.ketten).toEqual(["k1"]);
    expect(r.dossier.verlauf.at(-1).aktion).toBe(DOSSIER_AKTION.KETTE_GEOEFFNET);
  });

  it("un dossier erledigt n'offre que « wieder öffnen »", () => {
    const { liste, dossier } = angelegt();
    const d = dossierEntscheiden(liste, dossier.id, { text: "x", wer: WER }).dossier;
    expect(dossierGesten(d)).toEqual(["wieder"]);
    expect(dossierAufschieben([d], d.id, { bis: "2099-01-01", grund: "x", wer: WER }).refus.code).toBe("erledigt");
  });
});

describe("⑥ la liste en trois piles", () => {
  it("non lue n'est pas vide", () => {
    const l = dossierListe(null);
    expect(l.gelesen).toBe(false);
    expect(l.zahlen).toBeNull();
  });

  it("offen, aufgeschoben, erledigt, et la résolution à confirmer passe devant", () => {
    const a = angelegt();
    const andere = { ...FAKT, id: "anderer:fakt-erfunden", sid: "s2-erfunden" };
    const b = dossierAnlegen(a.liste, { fakt: andere, profil: "master", wer: WER, woche: WOCHE, jetzt: JETZT });
    const weg = dossiersAbgleichen(b.liste, { welt: OHNE, profil: "master", woche: WOCHE, jetzt: SPAETER }).liste;
    const l = dossierListe(weg, { profil: "master" });
    expect(l.zahlen.offen).toBe(2);
    expect(l.offen[0].loesungFestgestellt).toBe(true);
    const zu = dossierLoesungBestaetigen(weg, a.dossier.id, { wer: WER, jetzt: SPAETER }).liste;
    const l2 = dossierListe(zu, { profil: "master" });
    expect(l2.zahlen).toMatchObject({ offen: 1, erledigt: 1 });
    expect(l2.erledigt[0].abschluss.wer).toBe(WER);
  });

  it("un profil ne voit que ses dossiers ; l'Administration les voit tous", () => {
    const { liste } = angelegt();
    expect(dossierListe(liste, { profil: "kraftstoff" }).zahlen.offen).toBe(0);
    expect(dossierListe(liste, { profil: "chefin" }).zahlen.offen).toBe(1);
  });
});

describe("⑦ la chaîne d'un fait se retrouve par sa Schicht, son chantier ou sa personne", () => {
  it("par la sid, la plus récente non abandonnée", () => {
    const ketten = [
      { id: "k-alt", stand: "laeuft", kontext: { sid: SCHICHT.sid }, eroeffnetAm: "2026-10-01" },
      { id: "k-neu", stand: "laeuft", kontext: { sid: SCHICHT.sid }, eroeffnetAm: "2026-10-07" },
      { id: "k-weg", stand: "abgebrochen", kontext: { sid: SCHICHT.sid }, eroeffnetAm: "2026-10-08" },
    ];
    expect(ketteFuerFakt(ketten, { sid: SCHICHT.sid }).id).toBe("k-neu");
    expect(ketteFuerFakt(ketten, { sid: "autre" })).toBeNull();
    expect(ketteFuerFakt(null, { sid: SCHICHT.sid })).toBeNull();
  });
});
