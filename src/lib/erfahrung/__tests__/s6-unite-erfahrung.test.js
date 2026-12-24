// ============================================================
//  S6 · PREMIER ÉTAGE (UNITÉ) — L'ERFAHRUNGSGEDÄCHTNIS EN FONCTIONS PURES.
//  (Concept concret v1, §4 ; « entreprise vivante » v1, §11 ; Wortlaut 268
//   et Wortlaut 274 : seules les versions 1 font foi.)
//
//  LE MONDE EST INVENTÉ : le client « Musterbahn » (modèle FWD), six dossiers
//  passés à « Musterstadt », quatre retours « Unterschrift fehlt », un retour
//  « Falsches Datum », un dossier sans retour ; un second client
//  « Beispielbahn » dont les retours ne doivent RIEN compter ici. Les noms de
//  personnes (« Theo Muster », « Gerda Muster ») ne sont là que pour prouver
//  qu'ils ne ressortent jamais.
//
//  CE QU'IL MESURE.
//   ① « comparable » est défini, et sa définition se montre — y compris le
//      critère que la maison ne sait pas appliquer (Leistungsart) ;
//   ② la statistique dit 4 sur 6, AVEC son périmètre : période, Baustellen,
//      motifs, sources, limites ;
//   ③ sous trois cas : le compte, aucune conclusion ;
//   ④ une leçon réapparaît là où sa portée correspond, avec son action ; une
//      portée inconnue la met « unklar », jamais « valable » ; close, elle ne
//      réapparaît plus ;
//   ⑤ les refus nommés : sans portée, sans source, une personne, une action
//      d'un autre écran ;
//   ⑥ les garde-fous : aucune personne dans une statistique, aucune action qui
//      écrive.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  statistik, faelleAusKlassisch, faelleAusDokumenten, faelleVereinen,
  VERGLEICH, FENSTER, MINDEST_FAELLE, KEINE_AUSSAGE_TEXT, UNKATEGORISIERT,
} from "../statistik.js";
import {
  lehrePruefen, lehrenFuer, lehreId, lehreStand, LEHRE_AKTIONEN, GELTUNG_FELDER,
  LEHRE_BEREICHE, normLehre,
} from "../lehren.js";

const PERSONEN = ["Theo Muster", "Gerda Muster", "Nora Beispiel"];

/** Un dossier classique tel que `lnWarteschlange` le rend : une Baustelle,
 *  une période, ses jours. */
const dossier = (n, kunde = "Musterbahn", { von, bis } = {}) => ({
  id: `d:kw${n}:0:${von}:${bis}`, weekTag: `KW${n}-26`, bi: 0,
  titel: n % 2 ? "Musterstadt Nord" : "Musterstadt Süd", kunde,
  zeitraum: { von, bis },
  tage: [{ key: `KW${n}-26|0|0` }, { key: `KW${n}-26|0|1` }],
});
/** Une ligne de Verlauf de rejet, comme `lnManagementRepository.ablehnen`
 *  l'écrit : la personne qui rejette ET celle qui avait déposé y sont. */
const rejet = (id, ref, grundId) => ({
  id, ts: "2026-08-01T20:00:00.000Z", domaene: "app", aktion: "ln_abgelehnt",
  akteur: "Gerda Muster", ref, details: { baustelle: "Musterstadt", wer: "Theo Muster", grundId, note: "" },
});

const DOSSIERS = [
  dossier(30, "Musterbahn", { von: "2026-07-20", bis: "2026-07-24" }),
  dossier(31, "Musterbahn", { von: "2026-07-27", bis: "2026-07-31" }),
  dossier(32, "Musterbahn", { von: "2026-08-03", bis: "2026-08-07" }),
  dossier(33, "Musterbahn", { von: "2026-08-10", bis: "2026-08-14" }),
  dossier(34, "Musterbahn", { von: "2026-08-17", bis: "2026-08-21" }),
  dossier(35, "Musterbahn", { von: "2026-08-24", bis: "2026-08-28" }),
  // un septième, PLUS ANCIEN : hors de la fenêtre des six derniers.
  dossier(29, "Musterbahn", { von: "2026-07-13", bis: "2026-07-17" }),
  // l'autre client : ses retours « signature » ne comptent pas ici.
  dossier(36, "Beispielbahn", { von: "2026-08-31", bis: "2026-09-04" }),
];
const VERLAUF = [
  rejet("v1", "KW30-26|0|0", "unterschrift_fehlt"),
  rejet("v2", "KW31-26|0|1", "unterschrift_fehlt"),
  rejet("v2b", "KW31-26|0|0", "unterschrift_fehlt"),   // même dossier, deuxième retour
  rejet("v3", "KW33-26|0|0", "unterschrift_fehlt"),
  rejet("v4", "KW34-26|0|0", "unterschrift_fehlt"),
  rejet("v5", "KW35-26|0|0", "falsches_datum"),
  rejet("v6", "KW29-26|0|0", "unterschrift_fehlt"),     // hors fenêtre
  rejet("v7", "KW36-26|0|0", "unterschrift_fehlt"),     // autre client
];
const modellFuer = (k) => (k === "Musterbahn" || k === "Beispielbahn" ? "FWD" : null);
const faelle = () => faelleAusKlassisch({ dossiers: DOSSIERS, verlauf: VERLAUF, modellFuer });
const KONTEXT = { kunde: "Musterbahn", modell: "LNW-FWD", vor: "2026-09-28" };
const QUELLEN = { klassisch: true, digital: true, verlauf: true };

// ============================================================
describe("S6-U ① « comparable » est défini, et la définition se montre", () => {
  it("trois critères, dont celui que la maison n'a pas : il est NOMMÉ non appliqué", () => {
    expect(Object.keys(VERGLEICH)).toEqual(["kunde", "modell", "leistungsart"]);
    expect(VERGLEICH.kunde.angewandt).toBe(true);
    expect(VERGLEICH.modell.angewandt).toBe(true);
    expect(VERGLEICH.leistungsart.angewandt).toBe(false);
    expect(VERGLEICH.leistungsart.grund).toMatch(/nicht erfasst/);
  });
  it("la statistique porte sa définition avec les VALEURS du dossier préparé, et la limite Leistungsart", () => {
    const s = statistik({ faelle: faelle(), kontext: KONTEXT, quellen: QUELLEN });
    expect(s.definition.kriterien.map((k) => [k.schluessel, k.wert, k.angewandt])).toEqual([
      ["kunde", "Musterbahn", true], ["modell", "LNW-FWD", true], ["leistungsart", null, false]]);
    expect(s.grenzen.map((g) => g.code)).toContain("leistungsart_nicht_erfasst");
    expect(s.definition.fenster).toBe(FENSTER);
    expect(FENSTER).toBe(6);
    expect(MINDEST_FAELLE).toBe(1);   // ordre du 24.12 : plus de minimum inventé
  });
});

// ============================================================
describe("S6-U ② 4 sur 6, avec son périmètre", () => {
  const s = statistik({ faelle: faelle(), kontext: KONTEXT, quellen: QUELLEN });
  it("six dossiers comparables : les six DERNIERS, pas le septième plus ancien, pas l'autre client", () => {
    expect(s.faelle).toBe(6);
    expect(s.faelleIds).not.toContain(DOSSIERS[6].id);
    expect(s.faelleIds).not.toContain(DOSSIERS[7].id);
  });
  it("quatre DOSSIERS « Unterschrift fehlt » — un dossier rejeté deux fois compte une fois", () => {
    expect(s.aussage).toEqual({ faelle: 6, motiv: "unterschrift_fehlt",
      motivLabel: "Unterschrift fehlt", motivFaelle: 4 });
    const m = s.motive.find((x) => x.motiv === "unterschrift_fehlt");
    expect(m.faelle).toBe(4);
    expect(m.rueckgaben).toBe(5);
    expect(s.motive.find((x) => x.motiv === "falsches_datum").faelle).toBe(1);
    expect(s.mitRueckgabe).toBe(5);
  });
  it("la période et les Baustellen du périmètre sont rendues", () => {
    expect(s.zeitraum).toEqual({ von: "2026-07-20", bis: "2026-08-28" });
    expect(s.baustellen.sort()).toEqual(["Musterstadt Nord", "Musterstadt Süd"]);
  });
  it("chaque retour garde sa SOURCE : l'id de sa ligne de Verlauf", () => {
    expect(s.quellen.map((q) => q.verlaufId).sort()).toEqual(["v1", "v2", "v2b", "v3", "v4", "v5"]);
  });
  it("le dossier qu'on prépare est exclu par son Kasten", () => {
    const s2 = statistik({ faelle: faelle(), kontext: { ...KONTEXT, ausschliessen: ["KW35-26|0"] }, quellen: QUELLEN });
    expect(s2.faelleIds).not.toContain(DOSSIERS[5].id);
    expect(s2.faelleIds).toContain(DOSSIERS[6].id);      // le septième entre dans la fenêtre
  });
  it("une source non lue est une LIMITE nommée, jamais un zéro", () => {
    const s3 = statistik({ faelle: faelle(), kontext: KONTEXT, quellen: { ...QUELLEN, digital: false } });
    expect(s3.grenzen.map((g) => g.code)).toContain("quelle_digital_nicht_gelesen");
    expect(statistik({ faelle: null, kontext: KONTEXT, quellen: QUELLEN })).toBeNull();
  });
  it("sans Verlauf, les retours sont INCONNUS : aucune conclusion, et le motif le dit", () => {
    const ohne = faelleAusKlassisch({ dossiers: DOSSIERS, verlauf: null, modellFuer });
    const s4 = statistik({ faelle: ohne, kontext: KONTEXT, quellen: { ...QUELLEN, verlauf: false } });
    expect(s4.faelle).toBe(6);
    expect(s4.aussage).toBeNull();
    expect(s4.grund).toBe("rueckgaben_nicht_gelesen");
  });
  it("le modèle classique vient des Kundenstammdaten d'aujourd'hui, et la limite le dit", () => {
    expect(s.grenzen.find((g) => g.code === "modell_aus_stammdaten").anzahl).toBe(6);
  });
});

// ============================================================
describe("S6-U ③ dès le premier cas, l'app conclut et dit le compte (ordre du 24.12)", () => {
  it("deux dossiers comparables : la conclusion sur 2 ; aucun dossier : aussage = null, motif « zu_wenig_faelle »", () => {
    const deux = faelleAusKlassisch({ dossiers: DOSSIERS.slice(0, 2), verlauf: VERLAUF, modellFuer });
    const s = statistik({ faelle: deux, kontext: KONTEXT, quellen: QUELLEN });
    expect(s.faelle).toBe(2);
    expect(s.aussage).toMatchObject({ faelle: 2, motivFaelle: 2 });
    const leer = statistik({ faelle: [], kontext: KONTEXT, quellen: QUELLEN });
    expect(leer.aussage).toBeNull();
    expect(leer.grund).toBe("zu_wenig_faelle");
    expect(KEINE_AUSSAGE_TEXT).toMatch(/Noch kein vergleichbares Dossier/);
  });
  it("un modèle non réglé chez le client du dossier préparé : aucune comparaison, et le motif le dit", () => {
    const s = statistik({ faelle: faelle(), kontext: { kunde: "Musterbahn", modell: null }, quellen: QUELLEN });
    expect(s.faelle).toBe(0);
    expect(s.grund).toBe("modell_unbekannt");
  });
});

// ============================================================
describe("S6-U ④ le LN digital et la réunion des deux étages", () => {
  const dok = (id, version, wurzel, entscheidungen, extra = {}) => ({
    id, version, wurzel, vorlage: "LNW-FWD", baustelle: "KW37-26|0",
    zeitraum: { von: "2026-09-07", bis: "2026-09-11" }, entscheidungen, ...extra,
  });
  const korr = (grund, anfrageArt = "manager") => ({ art: "korrektur_angefordert", am: "2026-09-12T08:00:00.000Z",
    von: "Gerda Muster", grund, anfrageArt });
  it("une racine de versions = un cas ; le choix du papier n'est PAS un retour ; le motif libre reste « nicht kategorisiert »", () => {
    const f = faelleAusDokumenten({
      dokumente: [dok("a1", 1, "a1", [korr("Unterschrift des Kunden fehlt")]),
        dok("a2", 2, "a1", [korr("Auf Papier", "papier")])],
      verlauf: [{ id: "vd1", aktion: "ausgangsdokument_korrektur_angefordert", ref: { id: "a1" },
        details: { grund: "Unterschrift des Kunden fehlt" } }],
      kundeFuer: (k) => (k === "KW37-26|0" ? "Musterbahn" : null),
    });
    expect(f).toHaveLength(1);
    expect(f[0].kunde).toBe("Musterbahn");
    expect(f[0].kundeQuelle).toBe("plan");
    expect(f[0].rueckgaben).toHaveLength(1);
    expect(f[0].rueckgaben[0].motiv).toBe(UNKATEGORISIERT);
    expect(f[0].rueckgaben[0].verlaufId).toBe("vd1");
  });
  it("un Kasten tenu en classique ET en digital est UN cas", () => {
    const k = faelleAusKlassisch({ dossiers: [dossier(37, "Musterbahn", { von: "2026-09-07", bis: "2026-09-11" })],
      verlauf: [rejet("vk", "KW37-26|0|0", "unterschrift_fehlt")], modellFuer });
    const d = faelleAusDokumenten({ dokumente: [dok("b1", 1, "b1", [])], verlauf: [], kundeFuer: () => "Musterbahn" });
    const v = faelleVereinen(k, d);
    expect(v).toHaveLength(1);
    expect(v[0].quelle).toBe("digital");
    expect(v[0].rueckgaben.map((r) => r.verlaufId)).toEqual(["vk"]);
  });
  it("rien lu des deux côtés : `null`, pas une liste vide", () => {
    expect(faelleVereinen(null, null)).toBeNull();
    expect(faelleAusDokumenten({ dokumente: null })).toBeNull();
    expect(faelleAusKlassisch({ dossiers: null })).toBeNull();
  });
});

// ============================================================
const LEHRE = (extra = {}) => ({
  id: lehreId({ bereich: "ln", geltung: { kunde: "Musterbahn" }, text: "Vor dem Start klären, wer unterschreibt." }),
  text: "Vor dem Start klären, wer unterschreibt.", bereich: "ln",
  geltung: { kunde: "Musterbahn" }, aktion: "kontakt_unterschrift",
  quelle: { verlaufIds: ["v1", "v2"] }, autor: "Gerda Muster", autorRolle: "teamleiter",
  am: "2026-09-01T10:00:00.000Z", ereignisse: [], ...extra,
});

describe("S6-U ⑤ la leçon réapparaît là où sa portée correspond", () => {
  it("même client, même écran : `treffen`, avec son action", () => {
    const r = lehrenFuer({ lehren: [LEHRE()], bereich: "ln", kontext: { kunde: "MUSTERBAHN" } });
    expect(r.treffen).toHaveLength(1);
    expect(r.treffen[0].lehre.aktion).toBe("kontakt_unterschrift");
    expect(LEHRE_AKTIONEN[r.treffen[0].lehre.aktion].label).toBe("Kontakt für die Unterschrift bestätigen");
  });
  it("autre client : rien ; autre écran : rien", () => {
    expect(lehrenFuer({ lehren: [LEHRE()], bereich: "ln", kontext: { kunde: "Beispielbahn" } }).treffen).toHaveLength(0);
    expect(lehrenFuer({ lehren: [LEHRE()], bereich: "unterkunft", kontext: { kunde: "Musterbahn" } }).treffen).toHaveLength(0);
  });
  it("client INCONNU dans la situation : la leçon est `unklar`, avec le champ qui manque — ni valable, ni cachée", () => {
    const r = lehrenFuer({ lehren: [LEHRE()], bereich: "ln", kontext: {} });
    expect(r.treffen).toHaveLength(0);
    expect(r.unklar).toHaveLength(1);
    expect(r.unklar[0].fehlt).toEqual(["kunde"]);
  });
  it("close, elle ne réapparaît plus — elle est rangée à part ; rouverte, elle revient", () => {
    const zu = LEHRE({ ereignisse: [{ art: "geschlossen", am: "x", rang: 1, grund: "Ansprechpartner geklärt" }] });
    expect(lehreStand(zu)).toBe("geschlossen");
    const r = lehrenFuer({ lehren: [zu], bereich: "ln", kontext: { kunde: "Musterbahn" } });
    expect(r.treffen).toHaveLength(0);
    expect(r.unklar).toHaveLength(0);
    expect(r.geschlossen).toHaveLength(1);
    const auf = LEHRE({ ereignisse: [...zu.ereignisse, { art: "wiedergeoeffnet", am: "x", rang: 2, grund: "wieder aufgetreten" }] });
    expect(lehrenFuer({ lehren: [auf], bereich: "ln", kontext: { kunde: "Musterbahn" } }).treffen).toHaveLength(1);
  });
  it("l'ordre des événements se lit sur le RANG, pas sur l'horloge", () => {
    const l = LEHRE({ ereignisse: [
      { art: "wiedergeoeffnet", am: "2026-09-02T10:00:00.000Z", rang: 2, grund: "b" },
      { art: "geschlossen", am: "2026-09-02T10:00:00.000Z", rang: 1, grund: "a" }] });
    expect(lehreStand(l)).toBe("aktiv");
  });
  it("magasin non lu : `null`, pas « aucune leçon »", () => {
    expect(lehrenFuer({ lehren: null, bereich: "ln", kontext: {} })).toBeNull();
  });
  it("l'Unterkunft : « l'arrivée après 22 h » revient pour ce logement, pas pour un autre", () => {
    const u = { ...LEHRE(), id: "lehre:unterkunft:x", bereich: "unterkunft", aktion: "ankunft_pruefen",
      text: "Beim letzten Aufenthalt war die Anreise nach 22 Uhr nicht möglich.",
      geltung: { unterkunft: "Pension Muster" } };
    expect(lehrenFuer({ lehren: [u], bereich: "unterkunft", kontext: { unterkunft: "Pension Muster" } }).treffen).toHaveLength(1);
    expect(lehrenFuer({ lehren: [u], bereich: "unterkunft", kontext: { unterkunft: "Hotel Beispiel" } }).treffen).toHaveLength(0);
  });
});

// ============================================================
describe("S6-U ⑥ les refus nommés, avant toute écriture", () => {
  const ok = { text: "Ein zweites GSM-R einplanen.", bereich: "material",
    geltung: { kunde: "Musterbahn", material: "GSM-R" }, aktion: "materialbedarf_pruefen",
    quelle: { verlaufIds: ["m1"] } };
  it("une leçon complète passe", () => { expect(lehrePruefen(ok)).toBeNull(); });
  it("sans texte, sans écran connu, sans portée, sans source : quatre refus, quatre motifs", () => {
    expect(lehrePruefen({ ...ok, text: " " }).refus.code).toBe("ohne_text");
    expect(lehrePruefen({ ...ok, bereich: "lohn" }).refus.code).toBe("unbekannter_bereich");
    expect(lehrePruefen({ ...ok, geltung: {} }).refus.code).toBe("ohne_geltung");
    expect(lehrePruefen({ ...ok, quelle: { verlaufIds: [] } }).refus.code).toBe("ohne_quelle");
  });
  it("une PERSONNE dans la portée est refusée, avec le motif qui le dit", () => {
    for (const feld of ["person", "mitarbeiter", "maId", "name"]) {
      const r = lehrePruefen({ ...ok, geltung: { ...ok.geltung, [feld]: "Theo Muster" } });
      expect(r.refus.code, feld).toBe("geltung_person");
      expect(r.refus.text).toMatch(/nie für eine Person/);
    }
  });
  it("une action d'un autre écran, ou hors catalogue, est refusée", () => {
    expect(lehrePruefen({ ...ok, aktion: "kontakt_unterschrift" }).refus.code).toBe("aktion_anderer_bereich");
    expect(lehrePruefen({ ...ok, aktion: "plan_ersetzen" }).refus.code).toBe("unbekannte_aktion");
  });
  it("l'identifiant est déterministe : même écran, même portée, même texte → même id", () => {
    const a = lehreId(ok), b = lehreId({ ...ok, text: "ein zweites gsm-r einplanen" });
    expect(a).toBe(b);
    expect(lehreId({ ...ok, geltung: { kunde: "Beispielbahn", material: "GSM-R" } })).not.toBe(a);
  });
});

// ============================================================
describe("S6-U ⑦ les garde-fous du concept : la leçon propose, la porte décide", () => {
  it("AUCUNE personne dans le résultat d'une statistique — ni nom, ni clé de personne", () => {
    const s = statistik({ faelle: faelle(), kontext: KONTEXT, quellen: QUELLEN });
    const json = JSON.stringify(s);
    for (const p of PERSONEN) expect(json, p).not.toContain(p);
    expect(json).not.toMatch(/"(wer|person|maId|mitarbeiter|akteur)"/);
  });
  it("la portée n'a AUCUNE dimension de personne — cinq champs, et ce sont ceux de la mission", () => {
    expect(GELTUNG_FELDER).toEqual(["kunde", "art", "funktion", "material", "unterkunft"]);
  });
  it("chaque action du catalogue OUVRE et n'écrit pas, et appartient à un des trois écrans", () => {
    expect(Object.keys(LEHRE_AKTIONEN).sort()).toEqual(["ankunft_pruefen", "kontakt_unterschrift", "materialbedarf_pruefen"]);
    for (const [code, a] of Object.entries(LEHRE_AKTIONEN)) {
      expect(a.schreibt, code).toBe(false);
      expect(LEHRE_BEREICHE).toContain(a.bereich);
      expect(["kontakt", "angebot", "checkliste"]).toContain(a.art);
    }
  });
  it("une leçon normalisée ne garde que ses champs — un `stand` saisi à la main ne survit pas", () => {
    const n = normLehre({ ...LEHRE(), stand: "aktiv", person: "Theo Muster",
      ereignisse: [{ art: "geschlossen", rang: 1, grund: "x" }] });
    expect(n.person).toBeUndefined();
    expect(n.stand).toBeUndefined();
    expect(lehreStand(n)).toBe("geschlossen");
  });
});
