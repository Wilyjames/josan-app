// ============================================================
//  S6 · SECOND ÉTAGE (CHAÎNE) — L'ERFAHRUNGSGEDÄCHTNIS CONTRE LES VRAIES
//  PORTES DE LA MAISON : le rejet d'un LN par `lnManagementRepository`, le
//  Verlauf, la porte des leçons, la cloche, la matrice des droits — par leur
//  magasin réel (`storage.js` en mode démo).
//  (Concept concret v1, §4 ; « entreprise vivante » v1, §11 ; Wortlaut 268
//   et Wortlaut 274.)
//
//  POURQUOI UN SECOND ÉTAGE. Le premier mesure des règles sur des objets
//  fabriqués à la main. Il ne peut pas dire si la ligne de Verlauf qu'écrit
//  VRAIMENT le rejet d'un LN se laisse retrouver par la statistique — c'est
//  exactement l'endroit où une règle juste meurt faute d'appelant (la clé du
//  rejet, `KW|bloc|jour`, doit tomber dans les jours du dossier). Ici, les
//  retours sont produits par la porte du LN-Management elle-même.
//
//  LE MONDE EST INVENTÉ : client « Musterbahn » (FWD), six dossiers passés à
//  « Musterstadt » en KW30 à KW35, le dossier suivant en KW40 ; un client
//  « Beispielbahn » avec un seul dossier ; la Sakra « Theo Muster », le
//  Teamleiter « Gerda Muster ». Aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, sGet } from "../../storage.js";
import { setVerlaufAkteur, logEreignis } from "../../verlauf.js";
import { _resetDemo, notificationsRepository } from "../../../modules/notifications/repository.js";
import { lnManagementRepository } from "../../../modules/ln/managementRepository.js";
import { STATE_KEYS, erwarteteForm } from "../../backup.js";
import { SCHREIB_BEREICHE, setSchreibRechteAktuell } from "../../roles.js";
import { lehrenRepository as L, LEHREN_KEY } from "../repository.js";
import { LEHREN_BEREICH } from "../lehren.js";
import {
  erfahrungsQuellenLesen, erfahrungFuer, quelleAufloesen, kundeFuerBaustelle,
} from "../lesen.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const SRC = join(ICI, "..", "..", "..");

const STAMMDATEN = { kundenStammdaten: [
  { name: "Musterbahn", lnwTyp: "FWD" }, { name: "Beispielbahn", lnwTyp: "FWD" }] };

/** Une semaine d'un Kasten : deux jours actifs, lundi et mardi. */
const woche = (kw, monday, kunde, titel) => ({
  tag: `KW${kw}-26`, monday,
  blocks: [{
    titles: [titel, titel, "", "", "", "", ""],
    days: [{ uhrzeit: "22:00-06:00", kunde, anr: `A-${kw}` }, { uhrzeit: "22:00-06:00", kunde, anr: `A-${kw}` },
      {}, {}, {}, {}, {}],
    pers: [{ perDay: [{ gemeldet: "Theo Muster", maId: "ma-theo", funktion: "150 SA" },
      { gemeldet: "Theo Muster", maId: "ma-theo", funktion: "150 SA" }, {}, {}, {}, {}, {}] }],
  }],
});
const WEEKS = [
  woche(30, "2026-07-20", "Musterbahn", "Musterstadt Nord"),
  woche(31, "2026-07-27", "Musterbahn", "Musterstadt Süd"),
  woche(32, "2026-08-03", "Musterbahn", "Musterstadt Nord"),
  woche(33, "2026-08-10", "Musterbahn", "Musterstadt Süd"),
  woche(34, "2026-08-17", "Musterbahn", "Musterstadt Nord"),
  woche(35, "2026-08-24", "Musterbahn", "Musterstadt Süd"),
  woche(36, "2026-08-31", "Beispielbahn", "Beispielstadt"),
  woche(40, "2026-09-28", "Musterbahn", "Musterstadt Nord"),
];
const KONTEXT_LN = { kunde: "Musterbahn", kasten: "KW40-26|0", vor: "2026-09-28" };

const sitzung = (name, drole) => setVerlaufAkteur({ name, drole });
const log = async (aktion) => (await sGet("state:eventlog", [])).filter((e) => e.aktion === aktion);
/** Le rejet par SA porte, avec le motif du catalogue. Le jour est le lundi
 *  du Kasten (`KW|bloc|0`), comme l'écran du LN-Management le poserait. */
const ablehnen = (kw, grundId) => lnManagementRepository.ablehnen({
  key: `KW${kw}-26|0|0`, rec: null, grundId, note: "", akteur: "Nora Beispiel",
  baustelle: "Musterstadt", wer: "Theo Muster", maId: "ma-theo", datum: null,
});
const lesenLn = async (kontext = KONTEXT_LN) => erfahrungFuer({
  quellen: await erfahrungsQuellenLesen({ mitLn: true }), bereich: "ln", kontext,
  weeks: WEEKS, stammdaten: STAMMDATEN,
});

beforeEach(async () => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  _resetDemo();
  // Les cinq retours du monde, par la VRAIE porte du LN-Management, sous le
  // profil qui a le droit de rejeter (le LN-Manager) — le Teamleiter n'écrit
  // pas le domaine « ln », et la porte le lui refuserait (mesuré).
  sitzung("Nora Beispiel", "lnb");
  await ablehnen(30, "unterschrift_fehlt");
  await ablehnen(31, "unterschrift_fehlt");
  await ablehnen(33, "unterschrift_fehlt");
  await ablehnen(34, "unterschrift_fehlt");
  await ablehnen(35, "falsches_datum");
  await ablehnen(36, "unterschrift_fehlt");      // l'autre client
  sitzung("Gerda Muster", "teamleiter");
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

/** Écrire LA leçon du §4, sources = les retours « signature » de la statistique. */
async function lehreSignatur(extra = {}) {
  const e = await lesenLn();
  const quellen = e.statistik.quellen.filter((q) => q.motiv === "unterschrift_fehlt");
  return L.lehreSchreiben({
    text: "Für diese Schichten vor dem Start klären, wer wann unterschreibt. Der Nachtkontakt ist nicht immer der erwartete Unterzeichner.",
    bereich: "ln", geltung: { kunde: "Musterbahn" }, aktion: "kontakt_unterschrift",
    quelle: { verlaufIds: quellen.map((q) => q.verlaufId) }, ...extra,
  });
}

// ============================================================
describe("S6-K ⓿ la place du magasin, du domaine et des libellés est déclarée", () => {
  it("`state:lehren` est dans STATE_KEYS, sa forme attendue est une liste", () => {
    expect(STATE_KEYS).toContain(LEHREN_KEY);
    expect(erwarteteForm(LEHREN_KEY)).toBe("liste");
  });
  it("le domaine `erfahrung` existe, et le Teamleiter y écrit (« Le Teamleiter écrit alors une leçon »)", () => {
    expect(LEHREN_BEREICH).toBe("erfahrung");
    expect(SCHREIB_BEREICHE.erfahrung.standard).toEqual(["master", "chefin", "teamleiter"]);
  });
  });

// ============================================================
describe("S6-K ① la statistique dit 4 sur 6, avec son périmètre, sur les retours de la vraie porte", () => {
  it("six dossiers comparables, quatre « Unterschrift fehlt », la période et les Baustellen", async () => {
    const e = await lesenLn();
    const s = e.statistik;
    expect(s.faelle).toBe(6);
    expect(s.aussage).toEqual({ faelle: 6, motiv: "unterschrift_fehlt", motivLabel: "Unterschrift fehlt", motivFaelle: 4 });
    expect(s.zeitraum).toEqual({ von: "2026-07-20", bis: "2026-08-25" });
    expect(s.baustellen.sort()).toEqual(["Musterstadt Nord", "Musterstadt Süd"]);
  });
  it("les sources sont les lignes ÉCRITES par le rejet — et pas celle de l'autre client", async () => {
    const ecrites = await log("ln_abgelehnt");
    expect(ecrites).toHaveLength(6);
    const e = await lesenLn();
    const ids = e.statistik.quellen.map((q) => q.verlaufId).sort();
    const attendus = ecrites.filter((x) => !String(x.ref).startsWith("KW36")).map((x) => x.id).sort();
    expect(ids).toEqual(attendus);
  });
  it("le dossier qu'on prépare (KW40) n'est pas dans son propre passé", async () => {
    const e = await lesenLn();
    expect(e.statistik.faelleIds.some((id) => id.includes("2026-09-28"))).toBe(false);
  });
  it("aucune personne ne ressort de la statistique, alors que le Verlauf en porte deux", async () => {
    const ecrites = await log("ln_abgelehnt");
    expect(JSON.stringify(ecrites)).toContain("Theo Muster");
    const json = JSON.stringify((await lesenLn()).statistik);
    expect(json).not.toContain("Theo Muster");
    expect(json).not.toContain("Nora Beispiel");
  });
  it("un seul dossier (Beispielbahn) : la conclusion et son compte (ordre du 24.12, hier trois)", async () => {
    const e = await lesenLn({ kunde: "Beispielbahn", vor: "2026-09-28" });
    expect(e.statistik.faelle).toBe(1);
    expect(e.statistik.aussage).toMatchObject({ faelle: 1, motivFaelle: 1 });
  });
});

// ============================================================
describe("S6-K ② la leçon écrite réapparaît à la préparation du dossier suivant, avec son action", () => {
  it("le Teamleiter l'écrit : elle entre au magasin, le Verlauf porte son auteur", async () => {
    const r = await lehreSignatur();
    expect(r.neu).toBe(true);
    expect(r.lehre.autor).toBe("Gerda Muster");
    expect(r.lehre.quelle.verlaufIds).toHaveLength(4);
    const v = await log("lehre_festgehalten");
    expect(v).toHaveLength(1);
    expect(v[0].akteur).toBe("Gerda Muster");
  });
  it("KW40, même client : elle est dans `treffen`, avec « Kontakt für die Unterschrift bestätigen »", async () => {
    await lehreSignatur();
    const e = await lesenLn();
    expect(e.lehren.treffen).toHaveLength(1);
    expect(e.lehren.treffen[0].lehre.aktion).toBe("kontakt_unterschrift");
  });
  it("elle OUVRE son expérience source : les quatre rejets, retrouvés au Verlauf, avec leur motif", async () => {
    await lehreSignatur();
    const e = await lesenLn();
    const q = quelleAufloesen(e.lehren.treffen[0].lehre, e.verlauf);
    expect(q).toHaveLength(4);
    expect(q.every((x) => x.fehlt === false && x.aktion === "ln_abgelehnt")).toBe(true);
  });
  it("un autre client ne la voit pas", async () => {
    await lehreSignatur();
    const e = await lesenLn({ kunde: "Beispielbahn", vor: "2026-09-28" });
    expect(e.lehren.treffen).toHaveLength(0);
    expect(e.lehren.unklar).toHaveLength(0);
  });
  it("le double clic n'écrit rien de plus : même leçon, `unveraendert`, une seule ligne au Verlauf", async () => {
    await lehreSignatur();
    const r2 = await lehreSignatur();
    expect(r2.neu).toBe(false);
    expect(r2.unveraendert).toBe(true);
    expect(await sGet(LEHREN_KEY, null)).toHaveLength(1);
    expect(await log("lehre_festgehalten")).toHaveLength(1);
  });
});

// ============================================================
describe("S6-K ③ close, elle disparaît ; rouverte avec motif, elle revient", () => {
  it("clore SANS motif est refusé, et rien ne bouge", async () => {
    const { lehre } = await lehreSignatur();
    const r = await L.lehreSchliessen({ id: lehre.id, grund: "  " });
    expect(r.refus.code).toBe("ohne_grund");
    expect((await lesenLn()).lehren.treffen).toHaveLength(1);
  });
  it("close avec motif : absente de la préparation, rangée à part, tracée, et le profil de l'auteur est prévenu par une PHRASE", async () => {
    const { lehre } = await lehreSignatur();
    const r = await L.lehreSchliessen({ id: lehre.id, grund: "Unterzeichner ist jetzt im Auftrag benannt" });
    expect(r.art).toBe("geschlossen");
    const e = await lesenLn();
    expect(e.lehren.treffen).toHaveLength(0);
    expect(e.lehren.unklar).toHaveLength(0);
    expect(e.lehren.geschlossen).toHaveLength(1);
    expect(e.lehren.geschlossen[0].lehre.schluss.grund).toBe("Unterzeichner ist jetzt im Auftrag benannt");
    const v = await log("lehre_geschlossen");
    expect(v).toHaveLength(1);
    expect(v[0].grund).toBe("Unterzeichner ist jetzt im Auftrag benannt");
    const glocken = (await notificationsRepository.list({ art: "dispo", drole: "teamleiter" }))
      .filter((n) => n.typ === "lehre_geschlossen");
    expect(glocken).toHaveLength(1);
    expect(glocken[0].titel).toBe("Eine Lehre wurde geschlossen");
    expect(glocken[0].titel).not.toMatch(/^[a-z_.]+$/);
  });
  it("clore une seconde fois est refusé avec son motif", async () => {
    const { lehre } = await lehreSignatur();
    await L.lehreSchliessen({ id: lehre.id, grund: "erledigt" });
    expect((await L.lehreSchliessen({ id: lehre.id, grund: "nochmal" })).refus.code).toBe("schon_geschlossen");
  });
  it("« Stimmt noch » deux fois le même jour n'écrit qu'une fois ; son retour aussi ; après le retour, répondre de nouveau compte", async () => {
    const { lehre } = await lehreSignatur(), am = "2026-12-25T09:00:00.000Z";
    expect((await L.lehreBestaetigen({ id: lehre.id, jetzt: am })).am).toBe(am);
    const zwei = await L.lehreBestaetigen({ id: lehre.id, jetzt: "2026-12-25T09:00:02.000Z" });
    expect([zwei.am, zwei.unveraendert]).toEqual([am, true]); expect(await log("lehre_bestaetigt")).toHaveLength(1);
    await L.lehreBestaetigungZurueck({ id: lehre.id, zu: am }); expect((await L.lehreBestaetigungZurueck({ id: lehre.id, zu: am })).unveraendert).toBe(true);
    expect(await log("lehre_bestaetigung_zurueck")).toHaveLength(1);
    expect((await L.lehreBestaetigen({ id: lehre.id, jetzt: "2026-12-25T09:05:00.000Z" })).unveraendert).toBeUndefined();
    expect((await L.lehreBestaetigen({ id: lehre.id, jetzt: "2027-03-20T09:00:00.000Z" })).lehre.geprueftAm).toBe("2027-03-20T09:00:00.000Z");
    expect(await log("lehre_bestaetigt")).toHaveLength(3);
  });
  it("rouverte avec motif, elle réapparaît ; sans motif, non", async () => {
    const { lehre } = await lehreSignatur();
    await L.lehreSchliessen({ id: lehre.id, grund: "erledigt" });
    expect((await L.lehreWiederoeffnen({ id: lehre.id, grund: "" })).refus.code).toBe("ohne_grund");
    const r = await L.lehreWiederoeffnen({ id: lehre.id, grund: "Rückgabe wegen Unterschrift erneut in KW39" });
    expect(r.art).toBe("wiedergeoeffnet");
    expect((await lesenLn()).lehren.treffen).toHaveLength(1);
    expect(await log("lehre_wiedergeoeffnet")).toHaveLength(1);
  });
  it("une leçon ne se supprime pas : la porte n'a aucun geste qui efface", () => {
    const gestes = Object.keys(L).filter((k) => typeof L[k] === "function");
    expect(gestes.sort()).toEqual(["holen", "lehreBestaetigen", "lehreBestaetigungZurueck", "lehreSchliessen", "lehreSchreiben", "lehreWiederoeffnen", "liste"]);
  });
});

// ============================================================
describe("S6-K ④ la matrice des droits juge à la porte", () => {
  it("le LN-Manager (profil `lnb`) n'écrit pas de leçon tant que Proprietaire n'en a pas décidé — et le refus le dit", async () => {
    sitzung("Nora Beispiel", "lnb");
    await expect(lehreSignatur()).rejects.toThrow(/Keine Berechtigung/);
    expect(await sGet(LEHREN_KEY, null)).toBeNull();
  });
  it("un droit retiré en direct par la Geschäftsführung est retiré à la porte", async () => {
    setSchreibRechteAktuell({ erfahrung: ["master", "chefin"] });
    await expect(lehreSignatur()).rejects.toThrow(/Keine Berechtigung/);
  });
  it("une portée qui viserait une personne est refusée AVANT tout magasin", async () => {
    const r = await L.lehreSchreiben({ text: "x", bereich: "ln", geltung: { kunde: "Musterbahn", person: "Theo Muster" },
      quelle: { verlaufIds: ["v"] } });
    expect(r.refus.code).toBe("geltung_person");
    expect(await sGet(LEHREN_KEY, null)).toBeNull();
  });
});

// ============================================================
describe("S6-K ⑤ l'Unterkunft et le matériel relisent aussi leurs leçons", () => {
  it("Unterkunft : l'expérience citable vient du Verlauf du chantier, la leçon revient pour CE logement", async () => {
    await logEreignis({ domaene: "unterkunft", aktion: "unterkunft_rueckblick_gesetzt", akteur: "Gerda Muster",
      ref: "uk-1", nachher: "nicht_wieder", grund: "Anreise nach 22 Uhr nicht möglich",
      details: { baustelle: "Musterstadt Nord", angebot: "Pension Muster" } });
    const q0 = await erfahrungsQuellenLesen();
    const kontext = { baustelle: "Musterstadt Nord", unterkunft: "Pension Muster" };
    const vor = erfahrungFuer({ quellen: q0, bereich: "unterkunft", kontext });
    expect(vor.quellenKandidaten).toHaveLength(1);
    expect(vor.quellenKandidaten[0].text).toBe("Anreise nach 22 Uhr nicht möglich");
    await L.lehreSchreiben({ text: "Beim letzten Aufenthalt war die Anreise nach 22 Uhr nicht möglich. Anreisebedingungen vor der Wahl prüfen.",
      bereich: "unterkunft", geltung: { unterkunft: "Pension Muster" }, aktion: "ankunft_pruefen",
      quelle: { verlaufIds: [vor.quellenKandidaten[0].verlaufId] } });
    const nach = erfahrungFuer({ quellen: await erfahrungsQuellenLesen(), bereich: "unterkunft", kontext });
    expect(nach.lehren.treffen).toHaveLength(1);
    expect(nach.lehren.treffen[0].lehre.aktion).toBe("ankunft_pruefen");
    const anderes = erfahrungFuer({ quellen: await erfahrungsQuellenLesen(), bereich: "unterkunft",
      kontext: { baustelle: "Musterstadt Nord", unterkunft: "Hotel Beispiel" } });
    expect(anderes.lehren.treffen).toHaveLength(0);
  });
  it("matériel : le client se lit dans le plan, la leçon « deuxième GSM-R » revient pour ce client et ce matériel", async () => {
    expect(kundeFuerBaustelle(WEEKS, "Musterstadt Nord")).toBe("Musterbahn");
    await L.lehreSchreiben({ text: "Der letzte vergleichbare Einsatz brauchte ein zweites GSM-R. Bedarf im neuen Auftrag prüfen.",
      bereich: "material", geltung: { kunde: "Musterbahn", material: "GSM-R" }, aktion: "materialbedarf_pruefen",
      quelle: { verlaufIds: ["v-material-1"] } });
    const q = await erfahrungsQuellenLesen();
    const ja = erfahrungFuer({ quellen: q, bereich: "material",
      kontext: { baustelle: "Musterstadt Nord", material: "GSM-R", kunde: kundeFuerBaustelle(WEEKS, "Musterstadt Nord") } });
    expect(ja.lehren.treffen).toHaveLength(1);
    // client inconnu (Baustelle absente du plan) : la leçon n'est ni valable ni cachée
    const unklar = erfahrungFuer({ quellen: q, bereich: "material",
      kontext: { baustelle: "Irgendwo", material: "GSM-R", kunde: kundeFuerBaustelle(WEEKS, "Irgendwo") } });
    expect(unklar.lehren.treffen).toHaveLength(0);
    expect(unklar.lehren.unklar[0].fehlt).toEqual(["kunde"]);
  });
  it("une source qui n'est plus au Verlauf est DITE manquante, pas montrée comme lue", async () => {
    const { lehre } = await L.lehreSchreiben({ text: "Zweites GSM-R prüfen.", bereich: "material",
      geltung: { material: "GSM-R" }, quelle: { verlaufIds: ["v-weg"] } });
    const e = erfahrungFuer({ quellen: await erfahrungsQuellenLesen(), bereich: "material", kontext: { material: "GSM-R" } });
    expect(quelleAufloesen(lehre, e.verlauf)).toEqual([{ verlaufId: "v-weg", fehlt: true }]);
    expect(quelleAufloesen(lehre, null)).toEqual([{ verlaufId: "v-weg", fehlt: null }]);
  });
});

// ============================================================
//  ⑥ LA LEÇON PROPOSE, LA PORTE DÉCIDE — prouvé dans la SOURCE.
//
//  « Le droit, les qualifications exigées et les conditions financières
//  restent issus des règles écrites » (§4). La preuve la plus forte qu'aucune
//  statistique ni leçon ne les change : AUCUNE porte de planification, de paie,
//  de qualification ou de droits n'importe l'Erfahrungsgedächtnis, et
//  l'Erfahrungsgedächtnis n'importe aucune porte qui écrive ailleurs que dans
//  son propre magasin. Le banc lit les fichiers ; il rougit le jour où l'un des
//  deux sens est franchi.
// ============================================================
function jsDateien(d, aus = []) {
  for (const e of readdirSync(d)) {
    if (e === "node_modules" || e === "__tests__" || e.startsWith(".")) continue;
    const p = join(d, e);
    if (statSync(p).isDirectory()) jsDateien(p, aus);
    else if (/\.(js|jsx)$/.test(e)) aus.push(p);
  }
  return aus;
}
const rel = (p) => p.slice(SRC.length + 1).split("\\").join("/");

describe("S6-K ⑥ la leçon propose, la porte décide — prouvé dans la source", () => {
  const dateien = jsDateien(SRC);
  const importeurs = dateien.filter((p) => /from\s+["'][^"']*(lib\/erfahrung|erfahrung\/(lehren|statistik|lesen|repository))(\.js)?["']/.test(readFileSync(p, "utf8"))
    || /from\s+["'][^"']*modules\/erfahrung\//.test(readFileSync(p, "utf8")))
    .map(rel).filter((r) => !r.startsWith("lib/erfahrung/") && !r.startsWith("modules/erfahrung/"));
  it("témoin positif : la recherche TROUVE les importeurs de l'Erfahrungsgedächtnis", () => {
    expect(importeurs.length).toBeGreaterThan(0);
  });
  it("seuls les trois écrans de préparation importent l'Erfahrungsgedächtnis — aucune porte de plan, de paie ou de droits", () => {
    const erlaubt = new Set([
      "modules/ln/components/LnwTab.jsx",
      "lib/assistent/wissen/fragen/leser/smart.js",   // 24.12 (Z0, « Was lief beim letzten Mal schief? ») : Wily lit et cite les leçons, comme verbunden.js ; aucune porte, aucune écriture
      "lib/assistent/wissen/fragen/leser/neben1224.js",   // 24.12 (S1, train 38) : Wily compte et cite les leçons (`lehreStand`) ; lecture seule
      "modules/unterkunft/components/UnterkunftEntscheidung.jsx",
      "modules/material/components/MaterialVorschlaege.jsx",
      // 02.10.2026 · Wortlaut 345 : le semis de démonstration écrit des leçons
      // d exemple par la porte de la mémoire ; il ne décide de rien.
      "lib/demo/erfahrung.demodata.js",
      // ------------------------------------------------------------
      //  07.10.2026 · SMART lot E (§2.4) — LE VOLET « VERBUNDEN ».
      //
      //  CE QUE CE CAS DÉFEND, et pourquoi le volet n'y contrevient pas : la
      //  règle est qu'aucune porte qui ÉCRIT le plan, la paie, les
      //  qualifications ou les droits ne lise l'Erfahrungsgedächtnis. Une
      //  leçon est un souvenir, pas une autorisation, et le cas suivant garde
      //  la frontière dans l'autre sens.
      //
      //  `lib/smart/verbunden.js` n'écrit rien du tout. Il RASSEMBLE ce qui est
      //  relié à un objet en appelant les lectures qui servent déjà les écrans,
      //  et pour les leçons c'est `lehrenFuer` — dont il garde les TROIS
      //  sorties, `unklar` compris, avec le nom du champ qui manque. Il n'en
      //  déduit aucune décision, n'en ferme aucune, n'en écrit aucune : son
      //  seul effet est de MONTRER, avec un lien vers l'écran du domaine.
      //
      //  La frontière reste donc entière, parce que ce qui entre ici est une
      //  lecture d'AFFICHAGE. Le jour où un fichier de ce nom se mettrait à
      //  écrire, le cas suivant (`VERBOTEN`) et le Gate Sweep le diraient.
      "lib/smart/verbunden.js",
      // ------------------------------------------------------------
      //  07.10.2026 · SMART v2 lot J partie 2 — LA COQUE, POUR UN SEUL HOOK.
      //  La Lage compte l'Erfahrung : la coque (`legacy/App.jsx`) lit les
      //  leçons par `useErfahrungLageQuellen`, une LECTURE (`lehrenRepository
      //  .liste()`) rendue telle quelle à la Lage. La coque porte aussi des
      //  portes du plan et de la paie : elle n'entre donc ici qu'à la
      //  condition vérifiée juste dessous — ce hook-là, et rien d'autre.
      // ------------------------------------------------------------
      "legacy/App.jsx",
      // AUD-D18-003 (lot C, 04.11.2026) : le volet Verbunden de l'Akte lit les
      // Lektionen AU CLIC (« Weitere Quellen lesen ») par la seule LECTURE
      // `lehrenRepository.liste()` — affichage, aucune décision ; condition
      // vérifiée juste dessous comme pour la coque.
      "modules/projekte/components/AkteAnsicht.jsx",
      // 13.12.2026 (rouge-t4) · JOSAN VOLL, groupe « zwilling » : la voix du Zwilling répond « Erfahrung und
      // Lehren » avec les DEUX fonctions PURES de la Lage (`lektionenFuerLage`, `baustellenDerWoche`) sur des
      // leçons déjà lues par modules/assistent/wissen/quellen-zwilling.js (`lehrenRepository.liste()`). Lecteur
      // synchrone d'affichage, aucune écriture, aucune porte de plan, de paie ou de droits ; condition vérifiée
      // juste dessous comme pour la coque et l'Akte.
      "lib/assistent/wissen/gruppe-zwilling.js",
      // 13.12.2026 (rouge-t4, après fusion) · RACCORDEMENT 6 « une seule mémoire » (clé zwilling:raccord_36_1213) :
      // `r36/gedaechtnis.js` n'a que des fonctions PURES (juge unique `lehrenFuer`, `baustellenDerWoche`) ;
      // `r36/LehrenNebenan.jsx` affiche les leçons lues par la même requête que la Lage (`lehrenRepository.liste()`).
      // Aucune écriture, aucune porte de plan, de paie ou de droits ; conditions vérifiées juste dessous.
      "modules/zwillingRegler/r36/gedaechtnis.js",
      "modules/zwillingRegler/r36/LehrenNebenan.jsx",
      // 23.12.2026 · S1-FRAGEN (clé josan:zwilling_eins_1223) : « Was wiederholt sich auf vergleichbaren Baustellen? » montre les
      // leçons déjà lues, par la même fonction PURE que la Lage (`lektionenFuerLage`). Lecteur d'affichage ; condition vérifiée juste dessous.
      "lib/assistent/wissen/fragen/leser/qualitaet.js",
      "lib/assistent/wissen/fragen/leser/smart.js",   // 24.12.2026 : « Was lief beim letzten Mal schief? », Wily lit les leçons et répond, il n'écrit rien
      // 24.12.2026 · Z0 (même clé) : « Heute » de Josan montre le même « Dein Tag » que la Lage. Les leçons déjà lues par la coque (le cache de
      // la Lage), par les deux mêmes fonctions PURES. Affichage, aucune lecture de plus, aucune écriture ; condition vérifiée juste dessous.
      "modules/assistent/components/HeuteListe.jsx",
      // 24.12.2026 · A1 SMART (V5 §7.4.7) : « Merke dir für … » au Wochenplan monte la MÊME carte et la même porte d'écriture (domaine `erfahrung`).
      // Écran seulement : aucune porte de plan, de paie ou de droits ne lit la leçon ; condition vérifiée juste dessous.
      "modules/planenSmart/planung/LehreAntwort.jsx", "modules/planenSmart/planung/LehrenDerWoche.jsx",
      // 24.12.2026 · ZWILLING-SMART-4, T6 lot 5 (clé zwilling:ein_gedaechtnis_1224, éteinte) : « Ein Gedächtnis ». `eins.js` est PUR et ne prend que la forme
      // d'une leçon ; `lesen.js` lit par `lehrenRepository.liste()` et corrige par les DEUX portes du domaine `erfahrung` qui existent (clore, rouvrir, avec motif).
      // Aucune porte de plan, de paie ou de droits ; conditions vérifiées juste dessous.
      "lib/gedaechtnisEins1224/eins.js", "lib/gedaechtnisEins1224/lesen.js",
      // 24.12.2026 · MAQUETTE (clé josan:wily_plattform_1224, éteinte) : « Heute » de la plateforme prend les MÊMES trois noms que HeuteListe.jsx, sans le dépôt ; vérifié plus bas.
      "modules/wilyPlattform1224/daten/tag.js",
    ]);
    const einsQ = (n) => readFileSync(join(SRC, "lib", "gedaechtnisEins1224", n), "utf8");
    expect([...einsQ("eins.js").matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*erfahrung[^"']*["']/g)].flatMap((m) => m[1].split(",").map((x) => x.trim()).filter(Boolean)), "la liste unique ne prend que la forme pure d'une leçon")
      .toEqual(["normLehre", "lehreStand", "letzterSchluss", "GELTUNG_TEXT"]);
    expect(einsQ("eins.js")).not.toMatch(/lehrenRepository|import\(/);
    expect([...new Set([...einsQ("lesen.js").matchAll(/lehrenRepository\s*\.\s*(\w+)/g)].map((m) => m[1]))], "le lecteur : la lecture, clore, rouvrir — jamais écrire une leçon")
      .toEqual(["liste", "lehreSchliessen", "lehreWiederoeffnen"]);
    expect(einsQ("lesen.js") + einsQ("eins.js")).not.toMatch(/lohnRepository|abschlussRepository|setSchreibRechte|darfEingeplantWerden|writeWeek/);
    expect([...new Set([...einsQ("lesen.js").matchAll(/planungRepository\s*\.\s*(\w+)/g)].map((m) => m[1]))], "du plan, le lecteur ne fait que RELIRE une semaine (prévu → réel)").toEqual(["readWeek"]);
    const heute = readFileSync(join(SRC, "modules", "assistent", "components", "HeuteListe.jsx"), "utf8");
    expect([...heute.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*erfahrung[^"']*["']/g)].flatMap((m) => m[1].split(",").map((x) => x.trim()).filter(Boolean)), "« Heute » n'a que les fonctions pures de la Lage et le nom de son cache")
      .toEqual(["lektionenFuerLage", "baustellenDerWoche", "LEHREN_QK"]);
    expect(heute).not.toMatch(/lehrenRepository/);
    const wilyTag = readFileSync(join(SRC, "modules", "wilyPlattform1224", "daten", "tag.js"), "utf8");
    expect([...wilyTag.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*erfahrung[^"']*["']/g)].flatMap((m) => m[1].split(",").map((x) => x.trim()).filter(Boolean)).sort(), "« Heute » de Wily : les mêmes fonctions pures, rien de plus")
      .toEqual(["LEHREN_QK", "baustellenDerWoche", "lektionenFuerLage"]);
    expect(wilyTag).not.toMatch(/lehrenRepository|darfEingeplantWerden|writeWeek/);
    const lehreAntwort = readFileSync(join(SRC, "modules", "planenSmart", "planung", "LehreAntwort.jsx"), "utf8");
    expect(lehreAntwort).not.toMatch(/onUebernehmen|setP\(|darfEingeplantWerden|lehrenRepository/);
    expect(importeurs.filter((r) => !erlaubt.has(r))).toEqual([]);
    const app = readFileSync(join(SRC, "legacy", "App.jsx"), "utf8");
    const appImporte = [...app.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*erfahrung[^"']*["']/g)]
      .flatMap((m) => m[1].split(",").map((x) => x.trim()).filter(Boolean));
    expect(appImporte, "la coque ne lit l'Erfahrungsgedächtnis que par le hook de la Lage")
      .toEqual(["useErfahrungLageQuellen", "baustellenDerWoche"]);
    // LOT C 11.11 (F10a, rev-erfahrung H1) : le second nom est une fonction PURE de la semaine (chantiers + client),
    // qui ne lit aucune leçon ; elle ne sert qu'à nourrir ce hook — une seule ligne de la coque la nomme hors import.
    const nennt = app.split("\n").filter((z) => z.includes("baustellenDerWoche") && !/^import /.test(z));
    expect(nennt).toHaveLength(1);
    expect(nennt[0]).toContain("const wochenKaesten=useMemo(()=>baustellenDerWoche(week),[week]);const erfahrungLage=useErfahrungLageQuellen({baustellen:wochenKaesten});");
    expect(app.split("wochenKaesten").length - 1, "et ce qu'elle rend ne va qu'au hook").toBe(2);
    expect(app, "et rien d'autre ne l'importe en bloc ni par défaut")
      .not.toMatch(/import\s+(\*\s+as\s+\w+|\w+)\s+from\s*["'][^"']*erfahrung/);
    const akte = readFileSync(join(SRC, "modules", "projekte", "components", "AkteAnsicht.jsx"), "utf8");
    const akteImporte = [...akte.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*erfahrung[^"']*["']/g)]
      .flatMap((m) => m[1].split(",").map((x) => x.trim()).filter(Boolean));
    expect(akteImporte, "l'Akte n'importe que le dépôt des leçons").toEqual(["lehrenRepository"]);
    expect([...akte.matchAll(/lehrenRepository\s*\.\s*(\w+)/g)].map((m) => m[1]), "et n'en appelle que la lecture")
      .toEqual(["liste"]);
    const josan = readFileSync(join(SRC, "lib", "assistent", "wissen", "gruppe-zwilling.js"), "utf8");
    const josanImporte = [...josan.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*erfahrung[^"']*["']/g)]
      .flatMap((m) => m[1].split(",").map((x) => x.trim()).filter(Boolean));
    expect(josanImporte, "la voix du Zwilling n'importe que les fonctions pures de la Lage (26.12 : + le nom des chantiers, erfahrungSaetze.js)")
      .toEqual(["lektionenFuerLage", "baustellenDerWoche", "lehreOrte"]);
    expect(josan, "et rien d'autre de la mémoire : ni le dépôt des leçons, ni un import en bloc ou dynamique")
      .not.toMatch(/lehrenRepository|import\s+(\*\s+as\s+\w+|\w+)\s+from\s*["'][^"']*erfahrung|import\(\s*["'][^"']*erfahrung/);
    const katalog = readFileSync(join(SRC, "lib", "assistent", "wissen", "fragen", "leser", "qualitaet.js"), "utf8");
    expect([...katalog.matchAll(/import\s*\{([^}]*)\}\s*from\s*["'][^"']*erfahrung[^"']*["']/g)].flatMap((m) => m[1].split(",").map((x) => x.trim())), "le catalogue n'importe que la fonction pure de la Lage")
      .toEqual(["lektionenFuerLage"]);
    expect(katalog).not.toMatch(/lehrenRepository|import\s+(\*\s+as\s+\w+|\w+)\s+from\s*["'][^"']*erfahrung|import\(\s*["'][^"']*erfahrung/);
    const r36 = (n) => readFileSync(join(SRC, "modules", "zwillingRegler", "r36", n), "utf8");
    const r36Importe = (q) => [...q.matchAll(/import\s*\{([^}]*)\}\s*from\s*["']([^"']*erfahrung[^"']*)["']/g)]
      .map((m) => `${m[2].split("/").slice(-2).join("/")}:${m[1].split(",").map((x) => x.trim()).filter(Boolean).join(",")}`);
    const gedaechtnis = r36("gedaechtnis.js");
    expect(r36Importe(gedaechtnis), "la mémoire du raccordement 6 n'importe que le juge pur et la semaine pure")
      .toEqual(["erfahrung/lehren.js:lehrenFuer,LEHRE_BEREICHE", "erfahrung/lageQuellen.js:baustellenDerWoche"]);
    expect(gedaechtnis, "et ni le dépôt des leçons, ni un import en bloc ou dynamique")
      .not.toMatch(/lehrenRepository|import\s+(\*\s+as\s+\w+|\w+)\s+from\s*["'][^"']*erfahrung|import\(\s*["'][^"']*erfahrung/);
    const nebenan = r36("LehrenNebenan.jsx");
    expect(r36Importe(nebenan), "le volet des leçons n'importe que le dépôt (lecture), son QK et le résumé d'affichage")
      .toEqual(["erfahrung/repository.js:lehrenRepository,LEHREN_QK", "smart/erfahrungSaetze.js:lektionKurz"]);
    expect([...new Set([...nebenan.matchAll(/lehrenRepository\s*\.\s*(\w+)/g)].map((m) => m[1]))], "et n'en appelle que la lecture")
      .toEqual(["liste"]);
    expect(nebenan, "ni import en bloc ou dynamique de la mémoire")
      .not.toMatch(/import\s+(\*\s+as\s+\w+|\w+)\s+from\s*["'][^"']*erfahrung|import\(\s*["'][^"']*erfahrung/);
  });
  it("l'Erfahrungsgedächtnis n'importe aucune porte qui écrive le plan, la paie, les qualifications ou les droits", () => {
    const VERBOTEN = /planungRepository|lohnRepository|lohnabschluss|zeitbefundRepository|setSchreibRechte|rechteDienst|qualifikation|darfEingeplantWerden|planungsAssistent|abschlussRepository|verwaltungRepository/;
    const eigene = dateien.filter((p) => /[\\/](lib|modules)[\\/]erfahrung[\\/]/.test(p));
    expect(eigene.length).toBeGreaterThanOrEqual(5);
    for (const p of eigene) {
      const imports = readFileSync(p, "utf8").split("\n").filter((z) => /^\s*import\b|import\(/.test(z)).join("\n");
      expect(imports, rel(p)).not.toMatch(VERBOTEN);
    }
  });
});
