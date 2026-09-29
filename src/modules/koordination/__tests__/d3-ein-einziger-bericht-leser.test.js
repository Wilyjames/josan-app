// ============================================================
//  D3 (update 6) — ÉTAGE UNITÉ : CE QUE LE LECTEUR DOIT POUVOIR MONTRER,
//  ET CE QUE LES PORTES DOIVENT AVOIR ÉCRIT POUR QU'IL LE PUISSE.
//
//  LE MONDE EST INVENTÉ DE BOUT EN BOUT. Aucun nom, aucun identifiant,
//  aucune date ne vient de l'entreprise : une Abteilung de démonstration
//  (« kraftstoff »), un chantier « Baustelle Erfunden-Süd », une Schicht
//  « 2026-W40!ZZ99 » qui n'existe nulle part ailleurs.
//
//  CE QU'IL MESURE, ET DANS QUEL ORDRE :
//   ① les deux champs neufs (Baustelle, Schicht) — et le fait qu'une
//     correction de titre ne les emporte pas ;
//   ② le texte entier, en paragraphes, jamais tronqué ;
//   ③ LU N'EST PAS TRAITÉ — deux prédicats, deux histoires ;
//   ④ les deux historiques, et ce qu'ils NE SAVENT PAS (`null` n'est pas
//     `[]`, et un trou se nomme au lieu de se taire) ;
//   ⑤ la pièce refusée qui dit POURQUOI, et celle qu'on ne juge pas faute
//     d'un chiffre ;
//   ⑥ le complément daté après dépôt, par la VRAIE porte : son droit, sa
//     trace, sa cloche, son double clic, et le fait qu'il ne touche à
//     aucune des pièces déjà là ;
//   ⑦ la marque de lecture — une ligne par PERSONNE, jamais par clic ;
//   ⑧ la tâche liée qui ne recopie pas le texte ;
//   ⑨ la largeur du lecteur, qui vit sur l'appareil et survit à un magasin
//     qui jette.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { koordinationRepository } from "../repository.js";
import {
  BERICHT_FELDER_NEU, berichtOrt, berichtAbsaetze, berichtKennzahlen,
  istBerichtGelesen, istBerichtBearbeitet,
  berichtLeseHistorie, berichtBearbeitungsHistorie,
  BERICHT_ANLAGE_MAX, BERICHT_ANLAGE_TYPEN, anlageFehler, darfAnlageNachreichen,
  berichtAufgabeVorlage, berichtAufgabeVerweis,
  berichtAnlageNachgereichtNotifs,
  LESER_BREITE_KEY, LESER_BREITE_MIN, LESER_BREITE_MAX, LESER_BREITE_STANDARD,
  leserBreiteKlemmen, leserBreiteLesen, leserBreiteSchreiben,
} from "../logic.js";

const ABT = "kraftstoff";
const CHEF = { name: "C. Erfunden", rolle: "Geschäftsführung", drole: "chefin" };
const TL = { name: "T. Erfunden", rolle: "Teamleiter", drole: "teamleiter" };

const LANGER_TEXT = [
  "Die Lage der Woche ist ruhig geblieben.",
  "Am Dienstag fehlte an der Baustelle Erfunden-Süd ein Schlüssel für den Schaltschrank; der Ersatz kam am Mittwoch.",
  "Für die kommende Woche sind zwei Nachtschichten angemeldet, beide mit derselben Besetzung.",
].join("\n\n");

const holen = async (id) =>
  (await koordinationRepository.uebersicht()).berichte.find((x) => x.id === id);
const spuren = async (aktion, ref) =>
  (await verlaufListe("koordination")).filter((e) => e.aktion === aktion && e.ref === ref);

/** Le rapport de la recette. Deux pièces au dépôt, un texte long, et les
 *  deux champs neufs remplis. */
const anlegen = (mehr = {}) => koordinationRepository.berichtSpeichern({
  abteilung: ABT, titel: "Wochenbericht Erfunden", text: LANGER_TEXT,
  periode: "woche", datum: "2026-09-28", autor: "K. Erfunden",
  kennzahlen: { anfragen: 34, betrag: 1280 },
  baustelle: "Baustelle Erfunden-Süd", sid: "2026-W40!ZZ99",
  anlagen: [
    { dateiId: "f-erfunden-1", dateiName: "lage.pdf", typ: "application/pdf", groesse: 2048 },
    { dateiId: "f-erfunden-2", dateiName: "foto.jpg", typ: "image/jpeg", groesse: 4096 },
  ],
  ...mehr,
});

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur(CHEF);
});
afterEach(() => { setVerlaufAkteur(null); });

// ============================================================
//  ① LES DEUX CHAMPS NEUFS
// ============================================================
describe("① D'où parle ce rapport — Baustelle et Schicht", () => {
  it("la porte les garde, et le journal les nomme", async () => {
    expect(BERICHT_FELDER_NEU).toEqual(["baustelle", "sid"]);
    const b = await anlegen();
    expect(b.baustelle).toBe("Baustelle Erfunden-Süd");
    expect(b.sid).toBe("2026-W40!ZZ99");
    const [s] = await spuren("bericht_erstellt", b.id);
    expect(s.details.baustelle).toBe("Baustelle Erfunden-Süd");
    expect(s.details.sid).toBe("2026-W40!ZZ99");
  });

  it("une correction de titre NE LES EMPORTE PAS", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtSpeichern({
      id: b.id, abteilung: ABT, titel: "Wochenbericht Erfunden (korrigiert)",
      periode: "woche", datum: "2026-09-28",
    });
    const nach = await holen(b.id);
    expect(nach.titel).toBe("Wochenbericht Erfunden (korrigiert)");
    expect(nach.baustelle, "le chantier est tombé avec la faute de frappe")
      .toBe("Baustelle Erfunden-Süd");
    expect(nach.sid).toBe("2026-W40!ZZ99");
  });

  it("mais un effacement EXPLICITE efface bien", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtSpeichern({
      id: b.id, abteilung: ABT, titel: b.titel, periode: "woche",
      datum: "2026-09-28", baustelle: "", sid: "",
    });
    const nach = await holen(b.id);
    expect(nach.baustelle).toBe(null);
    expect(nach.sid).toBe(null);
  });

  it("`berichtOrt` rend `null` quand rien n'est dit — JAMAIS un objet vide", () => {
    expect(berichtOrt({})).toBe(null);
    expect(berichtOrt(null)).toBe(null);
    expect(berichtOrt({ baustelle: "   " })).toBe(null);
    expect(berichtOrt({ sid: "2026-W40!ZZ99" }))
      .toEqual({ baustelle: null, sid: "2026-W40!ZZ99" });
  });
});

// ============================================================
//  ② LE TEXTE ENTIER, EN PARAGRAPHES
// ============================================================
describe("② Le texte entier, jamais tronqué", () => {
  it("il se découpe sur la ligne vide et ne perd pas un signe", () => {
    const abs = berichtAbsaetze({ text: LANGER_TEXT });
    expect(abs).toHaveLength(3);
    expect(abs.join("")).toHaveLength(LANGER_TEXT.replace(/\n/g, "").length);
    expect(abs[1]).toContain("Schaltschrank");
  });

  it("les retours SIMPLES restent dans leur paragraphe (l'auteur les a voulus)", () => {
    expect(berichtAbsaetze({ text: "eins\nzwei\n\ndrei" })).toEqual(["eins\nzwei", "drei"]);
  });

  it("pas de texte rend `[]` — l'écran le DIT, il n'invente pas un paragraphe", () => {
    expect(berichtAbsaetze({ text: null })).toEqual([]);
    expect(berichtAbsaetze({ text: "   " })).toEqual([]);
    expect(berichtAbsaetze(null)).toEqual([]);
  });

  it("les Kennzahlen sortent en lignes, et une clé sans valeur ne devient pas zéro", () => {
    expect(berichtKennzahlen({ kennzahlen: { a: 3, b: null } }))
      .toEqual([{ schluessel: "a", wert: 3 }, { schluessel: "b", wert: null }]);
    expect(berichtKennzahlen({})).toEqual([]);
  });
});

// ============================================================
//  ③ LU N'EST PAS TRAITÉ
// ============================================================
describe("③ Lire n'est pas traiter", () => {
  it("les deux prédicats ne disent pas la même chose", () => {
    expect(istBerichtGelesen({ status: "neu" })).toBe(false);
    expect(istBerichtBearbeitet({ status: "neu" })).toBe(false);
    expect(istBerichtGelesen({ status: "gelesen" })).toBe(true);
    expect(istBerichtBearbeitet({ status: "gelesen" }),
      "un rapport LU passerait pour TRAITÉ").toBe(false);
    expect(istBerichtGelesen({ status: "in_bearbeitung" })).toBe(true);
    expect(istBerichtBearbeitet({ status: "in_bearbeitung" })).toBe(true);
    expect(istBerichtBearbeitet({ status: "erledigt" })).toBe(true);
  });

  it("un rapport d'AVANT le champ `status` se lit « lu », pas « neuf »", () => {
    expect(istBerichtGelesen({ titel: "alt" })).toBe(true);
    expect(istBerichtBearbeitet({ titel: "alt" })).toBe(false);
  });

  it("ouvrir un rapport le marque LU et ne le déclare pas TRAITÉ", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtAlsGelesen({ id: b.id, akteur: CHEF.name, rolle: "chefin" });
    const nach = await holen(b.id);
    expect(istBerichtGelesen(nach)).toBe(true);
    expect(istBerichtBearbeitet(nach), "un regard a valu un travail").toBe(false);
  });
});

// ============================================================
//  ④ LES DEUX HISTOIRES, ET CE QU'ELLES IGNORENT
// ============================================================
describe("④ Les deux historiques — `null` n'est pas `[]`", () => {
  it("un rapport lu AVANT que la liste existe dit que sa liste est incomplète", () => {
    const alt = { id: "x", gelesenAm: "2026-09-01T08:00:00.000Z", gelesenVon: "C. Erfunden" };
    const h = berichtLeseHistorie(alt);
    expect(h.eintraege).toEqual([]);
    expect(h.vollstaendig, "une liste jamais tenue se donnait pour entière").toBe(false);
  });

  it("une liste TENUE et VIDE est complète — personne n'a encore ouvert", () => {
    const h = berichtLeseHistorie({ id: "x", leseHistorie: [] });
    expect(h.eintraege).toEqual([]);
    expect(h.vollstaendig).toBe(true);
  });

  it("un rapport déjà « erledigt » sans liste de traitement le DIT", () => {
    const h = berichtBearbeitungsHistorie({ id: "x", status: "erledigt" });
    expect(h.vollstaendig).toBe(false);
    // Et un rapport qui n'a jamais été traité n'a rien à cacher.
    expect(berichtBearbeitungsHistorie({ id: "x", status: "neu" }).vollstaendig).toBe(true);
  });

  it("la porte REPREND la seule lecture que le magasin ait jamais gardée", async () => {
    const b = await anlegen();
    // Un rapport d'hier : `gelesenAm` posé, aucune liste. On le fabrique par
    // la porte de statut d'avant D3 — puis on lui retire sa liste, comme le
    // magasin de production la lui aurait laissée manquante.
    await koordinationRepository.berichtStatusSetzen({
      id: b.id, status: "gelesen", akteur: "A. Erfunden", rolle: "chefin" });
    const zwischen = await holen(b.id);
    const ohneListe = { ...zwischen };
    delete ohneListe.leseHistorie;
    expect(berichtLeseHistorie(ohneListe).vollstaendig).toBe(false);
    // Le lecteur suivant écrit SA ligne, et la première n'est pas perdue.
    setVerlaufAkteur(TL);
    await koordinationRepository.berichtAlsGelesen({ id: b.id, akteur: TL.name, rolle: "teamleiter" });
    const h = berichtLeseHistorie(await holen(b.id));
    expect(h.vollstaendig).toBe(true);
    expect(h.eintraege.map((e) => e.wer)).toEqual(["A. Erfunden", "T. Erfunden"]);
  });

  it("le traitement s'écrit avec SON passage d'état, daté et signé", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtStatusSetzen({
      id: b.id, status: "in_bearbeitung", akteur: CHEF.name, rolle: "chefin" });
    await koordinationRepository.berichtStatusSetzen({
      id: b.id, status: "erledigt", akteur: CHEF.name, rolle: "chefin" });
    const h = berichtBearbeitungsHistorie(await holen(b.id));
    expect(h.vollstaendig).toBe(true);
    expect(h.eintraege.map((e) => `${e.von}→${e.nach}`))
      .toEqual(["neu→in_bearbeitung", "in_bearbeitung→erledigt"]);
    expect(h.eintraege[0].wer).toBe(CHEF.name);
    expect(h.eintraege[0].ts, "un fait sans date n'est pas un fait daté").toBeTruthy();
  });

  it("une liste qui NAÎT sur un rapport déjà traité naît avec son trou, et le nomme", async () => {
    const b = await anlegen();
    // Le rapport d'hier : un statut posé à la main, aucune histoire.
    const S = JSON.parse(JSON.stringify(MEM["state:koordination"]));
    S.berichte = S.berichte.map((x) => (x.id === b.id ? { ...x, status: "in_bearbeitung" } : x));
    MEM["state:koordination"] = S;
    await koordinationRepository.berichtStatusSetzen({
      id: b.id, status: "erledigt", akteur: CHEF.name, rolle: "chefin" });
    const nach = await holen(b.id);
    expect(nach.bearbeitungLueckenhaft).toBe(true);
    const h = berichtBearbeitungsHistorie(nach);
    expect(h.eintraege).toHaveLength(1);
    expect(h.vollstaendig, "une liste née tard se donnait pour entière").toBe(false);
  });
});

// ============================================================
//  ⑤ LA PIÈCE REFUSÉE DIT POURQUOI
// ============================================================
describe("⑤ Le refus d'une pièce jointe", () => {
  it("le type, la taille, le vide et le nom — chacun sa phrase", () => {
    expect(anlageFehler({ name: "lage.pdf", type: "application/pdf", size: 2048 })).toBe(null);
    expect(anlageFehler({ type: "application/pdf", size: 10 })).toBe("Datei ohne Namen");
    expect(anlageFehler({ name: "x.pdf", type: "application/pdf", size: 0 })).toBe("Datei ist leer");
    expect(anlageFehler({ name: "x.pdf", type: "application/pdf", size: BERICHT_ANLAGE_MAX + 1 }))
      .toBe("Datei zu groß");
    expect(anlageFehler({ name: "x.exe", type: "application/x-msdownload", size: 10 }))
      .toBe("Dateityp nicht erlaubt");
  });

  it("UNE TAILLE QU'ON N'A PAS NE SE JUGE PAS — `null` n'est pas `0`", () => {
    expect(anlageFehler({ name: "x.pdf", type: "application/pdf" }),
      "une taille absente faisait refuser la pièce comme vide").toBe(null);
    expect(anlageFehler({ name: "x.pdf", type: "application/pdf", size: null })).toBe(null);
  });

  it("un type INCONNU de la source ne fait pas refuser — on ne devine pas", () => {
    expect(anlageFehler({ name: "x.pdf", size: 10 })).toBe(null);
    expect(BERICHT_ANLAGE_TYPEN).toContain("application/pdf");
    expect(BERICHT_ANLAGE_TYPEN).toContain("image/jpeg");
  });

  it("le plafond est celui de la PORTE DE FICHIERS, pas un plafond neuf", () => {
    // `lib/files.js#prepFile` refuse au-delà de 3 400 000 signes de data-URL,
    // soit environ 2,55 Mo de binaire. Annoncer plus serait un refus muet.
    expect(BERICHT_ANLAGE_MAX).toBeLessThanOrEqual(Math.round(3400000 * 0.75));
    expect(BERICHT_ANLAGE_MAX).toBeGreaterThan(1024 * 1024);
  });
});

// ============================================================
//  ⑥ LE COMPLÉMENT DATÉ APRÈS DÉPÔT, PAR LA VRAIE PORTE
// ============================================================
describe("⑥ La pièce qui arrive après le dépôt", () => {
  it("le droit : l'auteur, son Abteilung, et ceux qui lisent la boîte", async () => {
    const b = await anlegen();
    expect(darfAnlageNachreichen(b, "K. Erfunden", "")).toBe(true);
    expect(darfAnlageNachreichen(b, "", ABT)).toBe(true);
    expect(darfAnlageNachreichen(b, "", "chefin")).toBe(true);
    expect(darfAnlageNachreichen(b, "", "material"),
      "une Abteilung étrangère complétait le rapport d'une autre").toBe(false);
    expect(darfAnlageNachreichen({ ...b, archiviert: true }, "", "chefin"),
      "un rapport rangé date un état : on ne le réécrit pas").toBe(false);
    expect(darfAnlageNachreichen({}, "", "chefin")).toBe(false);
  });

  it("elle entre DATÉE et SIGNÉE, sans toucher aux pièces déjà là", async () => {
    const b = await anlegen();
    const nach = await koordinationRepository.berichtAnlageNachreichen({
      id: b.id, akteur: CHEF.name, rolle: "chefin",
      anlage: { dateiId: "f-erfunden-3", dateiName: "tabelle.csv", typ: "text/csv", groesse: 512 },
    });
    expect(nach.anlagen).toHaveLength(3);
    const neu = nach.anlagen.find((a) => a.dateiId === "f-erfunden-3");
    expect(neu.nachgereicht).toBe(true);
    expect(neu.ts).toBeTruthy();
    expect(neu.von).toBe(CHEF.name);
    // « fermeture ou correction ne supprime pas ses preuves » :
    expect(nach.anlagen.map((a) => a.dateiId))
      .toEqual(["f-erfunden-1", "f-erfunden-2", "f-erfunden-3"]);
  });

  it("elle TRACE, et elle SONNE chez les trois lecteurs", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtAnlageNachreichen({
      id: b.id, akteur: CHEF.name, rolle: "chefin",
      anlage: { dateiId: "f-erfunden-3", dateiName: "tabelle.csv", typ: "text/csv", groesse: 512 },
    });
    const [s] = await spuren("bericht_anlage_nachgereicht", b.id);
    expect(s.details.dateiName).toBe("tabelle.csv");
    expect(s.nachher).toBe("tabelle.csv");
    const glocken = (await notificationsRepository.list({ art: "dispo", drole: "teamleiter" }))
      .filter((n) => n.typ === "bericht_anlage_nachgereicht");
    expect(glocken).toHaveLength(1);
    expect(glocken[0].text).toContain("tabelle.csv");
  });

  it("l'identifiant de la cloche porte la PIÈCE : deux compléments, deux cloches", () => {
    const b = { id: "B1", abteilung: ABT, titel: "x", periode: "woche", datum: "2026-09-28" };
    const un = berichtAnlageNachgereichtNotifs(b, { dateiId: "f1", dateiName: "a.pdf" });
    const deux = berichtAnlageNachgereichtNotifs(b, { dateiId: "f2", dateiName: "b.pdf" });
    expect(un[0].id).not.toBe(deux[0].id);
    expect(un[0].id).toContain("f1");
    expect(berichtAnlageNachgereichtNotifs(b, {}), "une pièce sans fichier sonnait").toEqual([]);
  });

  it("DOUBLE CLIC : le même fichier n'entre pas deux fois", async () => {
    const b = await anlegen();
    const a = { dateiId: "f-erfunden-3", dateiName: "tabelle.csv", typ: "text/csv", groesse: 512 };
    await koordinationRepository.berichtAnlageNachreichen({ id: b.id, akteur: CHEF.name, rolle: "chefin", anlage: a });
    await koordinationRepository.berichtAnlageNachreichen({ id: b.id, akteur: CHEF.name, rolle: "chefin", anlage: a });
    expect((await holen(b.id)).anlagen).toHaveLength(3);
    expect(await spuren("bericht_anlage_nachgereicht", b.id)).toHaveLength(1);
  });

  it("elle REFUSE avec le motif exact, et n'écrit rien", async () => {
    const b = await anlegen();
    await expect(koordinationRepository.berichtAnlageNachreichen({
      id: b.id, akteur: CHEF.name, rolle: "chefin",
      anlage: { dateiId: "f-x", dateiName: "böse.exe", typ: "application/x-msdownload", groesse: 10 },
    })).rejects.toThrow("Dateityp nicht erlaubt");
    await expect(koordinationRepository.berichtAnlageNachreichen({
      id: b.id, akteur: CHEF.name, rolle: "chefin", anlage: { dateiName: "ohne.pdf" },
    })).rejects.toThrow("Datei fehlt");
    expect((await holen(b.id)).anlagen, "un refus laissait la moitié d'une écriture")
      .toHaveLength(2);
  });

  it("FERMER OU CORRIGER NE SUPPRIME PAS SES PREUVES", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtAnlageNachreichen({
      id: b.id, akteur: CHEF.name, rolle: "chefin",
      anlage: { dateiId: "f-erfunden-3", dateiName: "tabelle.csv", typ: "text/csv", groesse: 512 },
    });
    // On CLÔT le rapport : les trois pièces restent.
    await koordinationRepository.berichtStatusSetzen({
      id: b.id, status: "erledigt", akteur: CHEF.name, rolle: "chefin" });
    expect((await holen(b.id)).anlagen, "clore un rapport emportait ses pièces")
      .toHaveLength(3);
    // On CORRIGE son titre sans nommer les pièces : elles restent aussi.
    await koordinationRepository.berichtSpeichern({
      id: b.id, abteilung: ABT, titel: "Wochenbericht Erfunden (korrigiert)",
      periode: "woche", datum: "2026-09-28" });
    const nach = await holen(b.id);
    expect(nach.anlagen, "corriger un titre emportait les pièces").toHaveLength(3);
    // … et l'histoire de lecture n'est pas rejouée par la correction.
    expect(nach.status, "une correction renvoyait le rapport dans la pile du lundi")
      .toBe("erledigt");
  });

  it("une Abteilung étrangère est refusée à la porte, pas seulement à l'écran", async () => {
    const b = await anlegen();
    await expect(koordinationRepository.berichtAnlageNachreichen({
      id: b.id, akteur: "M. Erfunden", rolle: "material",
      anlage: { dateiId: "f-y", dateiName: "x.pdf", typ: "application/pdf", groesse: 10 },
    })).rejects.toThrow("Keine Berechtigung");
  });
});

// ============================================================
//  ⑦ LA MARQUE DE LECTURE — UNE LIGNE PAR PERSONNE
// ============================================================
describe("⑦ La marque de lecture", () => {
  it("deux ouvertures du MÊME lecteur ne font qu'une ligne et qu'une trace", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtAlsGelesen({ id: b.id, akteur: CHEF.name, rolle: "chefin" });
    await koordinationRepository.berichtAlsGelesen({ id: b.id, akteur: CHEF.name, rolle: "chefin" });
    const h = berichtLeseHistorie(await holen(b.id));
    expect(h.eintraege, "la liste grandissait d'une ligne par clic").toHaveLength(1);
    expect(await spuren("bericht_gelesen_markiert", b.id)).toHaveLength(1);
  });

  it("deux LECTEURS font deux lignes, et l'accusé ne part qu'une fois", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtAlsGelesen({ id: b.id, akteur: CHEF.name, rolle: "chefin" });
    setVerlaufAkteur(TL);
    await koordinationRepository.berichtAlsGelesen({ id: b.id, akteur: TL.name, rolle: "teamleiter" });
    const h = berichtLeseHistorie(await holen(b.id));
    expect(h.eintraege).toHaveLength(2);
    const accuse = (await notificationsRepository.list({ art: "dispo", drole: ABT }))
      .filter((n) => n.typ === "bericht_gelesen");
    expect(accuse, "l'auteur recevait un compteur de lecteurs").toHaveLength(1);
  });

  it("un regard NE DÉFAIT PAS le travail de quelqu'un d'autre", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtStatusSetzen({
      id: b.id, status: "in_bearbeitung", akteur: CHEF.name, rolle: "chefin" });
    setVerlaufAkteur(TL);
    await koordinationRepository.berichtAlsGelesen({ id: b.id, akteur: TL.name, rolle: "teamleiter" });
    expect((await holen(b.id)).status, "ouvrir reculait le rapport à « gelesen »")
      .toBe("in_bearbeitung");
  });

  it("`berichtGelesen` reste le nom d'hier, et mène au même chemin", async () => {
    const b = await anlegen();
    await koordinationRepository.berichtGelesen({ id: b.id, akteur: CHEF.name, rolle: "chefin" });
    const nach = await holen(b.id);
    expect(nach.status).toBe("gelesen");
    expect(berichtLeseHistorie(nach).eintraege).toHaveLength(1);
  });

  it("un profil sans le droit de lire la boîte est refusé", async () => {
    const b = await anlegen();
    await expect(koordinationRepository.berichtAlsGelesen({
      id: b.id, akteur: "M. Erfunden", rolle: "material" })).rejects.toThrow("Keine Berechtigung");
    await expect(koordinationRepository.berichtAlsGelesen({
      id: "gibt-es-nicht", akteur: CHEF.name, rolle: "chefin" }))
      .rejects.toThrow("Bericht nicht gefunden");
  });
});

// ============================================================
//  ⑧ LA TÂCHE LIÉE NE RECOPIE PAS LE TEXTE
// ============================================================
describe("⑧ La tâche née d'un rapport", () => {
  it("elle RÉFÉRENCE, et sa description reste nulle", async () => {
    const b = await anlegen();
    const v = berichtAufgabeVorlage(b);
    expect(v.refTabelle).toBe("berichte");
    expect(v.refId).toBe(b.id);
    expect(v.beschreibung, "le texte du rapport était recopié dans la tâche").toBe(null);
    expect(JSON.stringify(v)).not.toContain("Schaltschrank");
    expect(v.baustelle).toBe("Baustelle Erfunden-Süd");
    expect(v.sid).toBe("2026-W40!ZZ99");
    expect(berichtAufgabeVorlage({}), "une référence se fabriquait sans identité").toBe(null);
  });

  it("la porte des tâches accepte la charge utile telle quelle", async () => {
    const b = await anlegen();
    const t = await koordinationRepository.todoSpeichern({
      ...berichtAufgabeVorlage(b), besitzerRolle: "material" });
    expect(t.refTabelle).toBe("berichte");
    expect(t.refId).toBe(b.id);
    expect(t.baustelle).toBe("Baustelle Erfunden-Süd");
    expect(t.beschreibung).toBe(null);
  });

  it("le rattachement ne change QUE le renvoi — ni le titre, ni l'état", async () => {
    const b = await anlegen();
    const t = await koordinationRepository.todoSpeichern({
      titel: "Schon vorhandene Aufgabe", besitzerRolle: "material", quelle: "selbst" });
    await koordinationRepository.todoSpeichern(berichtAufgabeVerweis(b, t));
    const nach = (await koordinationRepository.uebersicht()).todos.find((x) => x.id === t.id);
    expect(nach.titel, "un rattachement réécrivait le titre").toBe("Schon vorhandene Aufgabe");
    expect(nach.status).toBe("offen");
    expect(nach.refTabelle).toBe("berichte");
    expect(nach.refId).toBe(b.id);
    expect(nach.besitzerRolle, "le porteur a changé sans que personne le demande")
      .toBe("material");
    expect(berichtAufgabeVerweis(b, ""), "un renvoi vers rien").toBe(null);
    expect(berichtAufgabeVerweis(b, { id: "x" }),
      "une tache sans titre : la porte la refuserait, le renvoi ne se fabrique pas")
      .toBe(null);
    expect(berichtAufgabeVerweis(b, { id: "x", titel: "T" }),
      "une tache sans destinataire : meme refus").toBe(null);
  });
});

// ============================================================
//  ⑨ LA LARGEUR DU LECTEUR VIT SUR L'APPAREIL
// ============================================================
describe("⑨ La largeur du panneau", () => {
  it("elle est BORNÉE, et une valeur illisible retombe sur le standard", () => {
    expect(leserBreiteKlemmen(10)).toBe(LESER_BREITE_MIN);
    expect(leserBreiteKlemmen(99999)).toBe(LESER_BREITE_MAX);
    expect(leserBreiteKlemmen("nicht eine Zahl")).toBe(LESER_BREITE_STANDARD);
    expect(LESER_BREITE_KEY.startsWith("app:"),
      "une largeur d'écran doit partir avec le cache, pas avec les décisions").toBe(true);
  });

  it("elle survit à un magasin qui JETTE — l'écran rend sans cette clé", () => {
    const echt = globalThis.localStorage;
    try {
      Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        get() { throw new Error("SecurityError"); },
      });
      expect(leserBreiteLesen()).toBe(LESER_BREITE_STANDARD);
      expect(leserBreiteSchreiben(900)).toBe(false);
    } finally {
      if (echt === undefined) delete globalThis.localStorage;
      else Object.defineProperty(globalThis, "localStorage", { configurable: true, value: echt });
    }
  });

  it("écrite, elle se relit bornée", () => {
    const magasin = new Map();
    const echt = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
    try {
      Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        value: {
          getItem: (k) => (magasin.has(k) ? magasin.get(k) : null),
          setItem: (k, v) => magasin.set(k, String(v)),
        },
      });
      expect(leserBreiteSchreiben(99999)).toBe(true);
      expect(magasin.get(LESER_BREITE_KEY)).toBe(String(LESER_BREITE_MAX));
      expect(leserBreiteLesen()).toBe(LESER_BREITE_MAX);
      magasin.set(LESER_BREITE_KEY, "Unsinn");
      expect(leserBreiteLesen()).toBe(LESER_BREITE_STANDARD);
    } finally {
      if (echt) Object.defineProperty(globalThis, "localStorage", echt);
      else delete globalThis.localStorage;
    }
  });
});
