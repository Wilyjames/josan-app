// ============================================================
//  K1 · 01.10.2026 — LE NACHWEIS-PAKET D'UNE AKTE, SES LACUNES, SA CHAÎNE.
//  (Concept Datencenter v3 §11 ; concept DB R16, déclaration due le
//  13.10.2026 ; accord de la fenêtre intégratrice du 01.10 : l'écran et son
//  bouton sont à la mission S5, cette couche est sans écran.)
//
//  CE QUE CE BANC TIENT, et qui ne doit jamais céder : « Il n'obtient pas un
//  dossier déclaré complet parce que l'export a réussi. » Un paquet dit son
//  périmètre, ses points non évalués et ses empreintes manquantes ; il ne dit
//  jamais « vollständig ».
//
//  DEUX ÉTAGES.
//    UNITÉ  — le périmètre (une AKTE nommée seule ne voit pas ses Kästen), les
//             points examinés (`null` n'est pas `[]`), la somme qui survit à
//             la marque de remplacement, les refus nommés de la correction, les
//             bris nommés de la chaîne.
//    CHAÎNE — d'un vrai magasin de fichiers jusqu'au fichier descendu : paquet,
//             somme vérifiée, correction reliée, chaîne saine, et la somme
//             recalculée sur le TEXTE téléchargé.
//
//  UN BANC N'EST PAS UN NAVIGATEUR : le bouton, son libellé et ses six langues
//  se voient à l'écran de S5, pas ici.
//
//  DONNÉES INVENTÉES : « Beispielstrecke Nord », « AKTE-2026-0001 ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sSet } from "../../storage.js";
import { saveFile } from "../../files.js";
import { leseDatencenter } from "../leser.js";
import {
  nachweisPaketManifest, nachweisPaketErstellen, nachweisPaketSumme, nachweisPaketPruefen,
  nachweisPaketErsetzen, nachweisPaketKette, nachweisPaketDateiname, kanonisch,
  PAKET_LUECKEN, PAKET_REFUS,
} from "../nachweisPaket.js";
import { nachweisPaketHerunterladen } from "../geraet.js";
import { weeks, quellen, K0 } from "./_k0-welt.js";

const { eintraege, stand } = leseDatencenter({ quellen, weeks });
const AKTE = { art: "akte", id: "AKTE-2026-0001", bezeichnung: "Beispielstrecke Nord" };
const KASTEN = { art: "kasten", id: K0 };
const KW40 = { von: "2026-09-28", bis: "2026-10-04" };
const JETZT = "2026-10-01T05:00:00.000Z";
const STAENDE = { "f-ln": "geprueft", "f-t1": "nachgerechnet", "f-t2": "datei_fehlt",
  "f-aus": "geprueft", "f-rueck": "geprueft", "f-aus2": "geprueft" };
const lesen = async (id) => ({ sha256: STAENDE[id] === "datei_fehlt" ? null : "a".repeat(64), stand: STAENDE[id] || "datei_fehlt" });
const codes = (m) => m.luecken.map((l) => l.code);

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

/** L'appareil, doublé : le lien de téléchargement, dont on garde la pièce. */
function geraet() {
  const heruntergeladen = [];
  const blobs = new Map();
  vi.stubGlobal("document", {
    createElement: () => {
      const a = { href: "", download: "", click() { heruntergeladen.push({ name: a.download, href: a.href }); }, remove() {} };
      return a;
    },
    body: { appendChild: () => {} },
  });
  vi.spyOn(URL, "createObjectURL").mockImplementation((blob) => { const u = `blob:banc-${blobs.size}`; blobs.set(u, blob); return u; });
  vi.spyOn(URL, "revokeObjectURL").mockImplementation(() => {});
  return { heruntergeladen, blobs };
}

// ============================================================
describe("UNITÉ · le périmètre que le paquet a lu", () => {
  it("une AKTE nommée SEULE ne voit pas les pièces pendues à ses Kästen, et le DIT", () => {
    const m = nachweisPaketManifest({ eintraege, ziel: AKTE, zeitraum: KW40, stand, erstelltAm: JETZT, befunde: [] });
    expect(codes(m)).toContain("akte_ohne_kaesten");
    expect(m.luecken.find((l) => l.code === "akte_ohne_kaesten")).toEqual({
      code: "akte_ohne_kaesten", text: PAKET_LUECKEN.akte_ohne_kaesten, akte: "AKTE-2026-0001" });
    // Les Ausgangsdokumente portent l'amarre `akte` : ils sont là.
    expect(m.stueckliste.map((p) => p.wurzel)).toEqual(["dok-1", "dok-1"]);
    // Le LN papier et le Tankbeleg ne pointent que sur leur Kasten : absents.
    expect(m.stueckliste.map((p) => p.wurzel)).not.toContain("tb:b1");
  });

  it("l'AKTE et ses Kästen nommés ensemble : la lacune tombe, les pièces entrent, et rien ne compte deux fois", () => {
    const m = nachweisPaketManifest({ eintraege, ziele: [AKTE, KASTEN], zeitraum: KW40, stand, erstelltAm: JETZT, befunde: [] });
    expect(codes(m)).not.toContain("akte_ohne_kaesten");
    expect(m.ziele).toEqual([
      { art: "akte", id: "AKTE-2026-0001", bezeichnung: "Beispielstrecke Nord" },
      { art: "kasten", id: K0, bezeichnung: null },
    ]);
    expect(m.ziel).toEqual(m.ziele[0]);
    const wurzeln = m.stueckliste.map((p) => p.wurzel);
    expect(wurzeln).toContain(`ln:${K0}|0`);
    expect(wurzeln).toContain("tb:b1");
    // dok-1 est vu par l'AKTE ET par le Kasten : une version, une ligne.
    expect(wurzeln.filter((w) => w === "dok-1").length).toBe(2); // la v1 (tirage + retour) et la v2
    expect(m.anzahl).toBe(m.stueckliste.length);
  });

  it("une pièce vue par deux objets du périmètre raconte ses DEUX liens, pas un seul", () => {
    const m = nachweisPaketManifest({ eintraege, ziele: [AKTE, KASTEN], zeitraum: KW40, stand, erstelltAm: JETZT, befunde: [] });
    const v1 = m.stueckliste.find((p) => p.wurzel === "dok-1" && p.versionId === "dok-1");
    const arten = v1.zeiger.map((z) => z.ziel.art).sort();
    expect(arten).toEqual(["akte", "kasten"]);
  });

  it("le même objet nommé deux fois ne double rien", () => {
    const m = nachweisPaketManifest({ eintraege, ziele: [KASTEN, { art: "kasten", id: K0 }], zeitraum: KW40, stand, erstelltAm: JETZT, befunde: [] });
    expect(m.ziele.length).toBe(1);
    const un = nachweisPaketManifest({ eintraege, ziel: KASTEN, zeitraum: KW40, stand, erstelltAm: JETZT, befunde: [] });
    expect(m.stueckliste.length).toBe(un.stueckliste.length);
  });

  it("sans objet visé, il n'y a pas de paquet", () => {
    expect(() => nachweisPaketManifest({ eintraege, ziele: [] })).toThrow(/Ziel/);
    expect(() => nachweisPaketManifest({ eintraege, ziele: [{ art: "akte" }] })).toThrow(/Ziel/);
  });
});

describe("UNITÉ · les points examinés : `null` n'est pas `[]`", () => {
  const base = { eintraege, ziele: [AKTE, KASTEN], zeitraum: KW40, stand, erstelltAm: JETZT };

  it("points non relevés : le paquet ne parle que de documents, et le déclare", () => {
    const m = nachweisPaketManifest({ ...base });
    expect(m.befunde).toBe(null);
    expect(codes(m)).toContain("befunde_unbekannt");
  });

  it("points relevés et rien d'ouvert : aucune lacune de point", () => {
    const m = nachweisPaketManifest({ ...base, befunde: [] });
    expect(m.befunde).toEqual([]);
    expect(codes(m)).not.toContain("befunde_unbekannt");
    expect(codes(m)).not.toContain("befund_offen");
  });

  it("un point ouvert entre comme lacune ; un point NON ÉVALUÉ n'est pas un point conforme", () => {
    const m = nachweisPaketManifest({ ...base, befunde: [
      { punkt: "Erbrachte Leistungen", gedeckt: true, ergebnis: "5 Schichten festgestellt" },
      { punkt: "Deckung Leistungsnachweis", gedeckt: false, ergebnis: "eine Schicht bleibt offen" },
      { punkt: "Qualifikationen", gedeckt: null, ergebnis: "Quelle nicht lesbar" },
    ] });
    expect(codes(m)).toContain("befund_offen");
    expect(codes(m)).toContain("befund_nicht_bewertet");
    expect(m.luecken.find((l) => l.code === "befund_offen").punkt).toBe("Deckung Leistungsnachweis");
    expect(m.luecken.find((l) => l.code === "befund_nicht_bewertet").punkt).toBe("Qualifikationen");
    // Le point conforme n'engendre aucune lacune.
    expect(m.luecken.filter((l) => l.punkt === "Erbrachte Leistungen")).toEqual([]);
  });

  it("un point sans libellé n'est pas un point : il n'entre pas", () => {
    const m = nachweisPaketManifest({ ...base, befunde: [{ gedeckt: false }, { punkt: " ", gedeckt: false }] });
    expect(m.befunde).toEqual([]);
    expect(codes(m)).not.toContain("befund_offen");
  });

  it("TOUT conforme et TOUTES les empreintes vérifiées : le paquet n'est toujours pas « vollständig »", async () => {
    const alles = async () => ({ sha256: "c".repeat(64), stand: "geprueft" });
    const m = await nachweisPaketErstellen({ eintraege, ziele: [AKTE, KASTEN], zeitraum: KW40,
      stand: { ...stand, fehlendeQuellen: [] }, empreinteLesen: alles, jetzt: JETZT,
      befunde: [{ punkt: "Erbrachte Leistungen", gedeckt: true }] });
    expect(m.vollstaendig).toBe(false);
    expect(m.bewertung).toBe("nicht_bewertet");
    // La seule lacune qui reste de la MACHINE est celle qui ne peut pas tomber
    // avant K2. Celles du MONDE (un papier dont deux Kästen disent deux états,
    // une pièce sans période connue) restent dites : elles sont vraies.
    expect(codes(m)[0]).toBe("deckung_nicht_bewertet");
    expect(codes(m).filter((c) => c.startsWith("empreinte_") || c.startsWith("quelle") || c.startsWith("befund"))).toEqual([]);
  });
});

describe("UNITÉ · la somme survit à la marque de remplacement", () => {
  it("un paquet neuf ne porte pas la marque, et sa somme est celle de son JSON canonique", async () => {
    const m = await nachweisPaketErstellen({ eintraege, ziel: KASTEN, zeitraum: KW40, stand, empreinteLesen: lesen, jetzt: JETZT });
    expect("ersetztDurch" in m).toBe(false);
    const { manifestSumme, ...ohne } = m;
    expect(await nachweisPaketSumme(m)).toBe(manifestSumme);
    expect(kanonisch(ohne)).toContain("josan-nachweis-paket");
    expect((await nachweisPaketPruefen(m)).summeStimmt).toBe(true);
  });

  it("marqué « remplacé », il se vérifie ENCORE : la marque n'entre pas dans la somme", async () => {
    const a = await nachweisPaketErstellen({ eintraege, ziel: KASTEN, zeitraum: KW40, stand, empreinteLesen: lesen, jetzt: JETZT });
    const marque = { ...a, ersetztDurch: { summe: "b".repeat(64), am: JETZT, grund: "Beleg nachgereicht" } };
    expect((await nachweisPaketPruefen(marque)).summeStimmt).toBe(true);
    expect(await nachweisPaketSumme(marque)).toBe(a.manifestSumme);
  });

  it("une pièce changée change la somme ; un paquet sans somme ne se juge NI vrai NI faux", async () => {
    const a = await nachweisPaketErstellen({ eintraege, ziel: KASTEN, zeitraum: KW40, stand, empreinteLesen: lesen, jetzt: JETZT });
    const autre = async (id) => ({ ...(await lesen(id)), sha256: "d".repeat(64) });
    const b = await nachweisPaketErstellen({ eintraege, ziel: KASTEN, zeitraum: KW40, stand, empreinteLesen: autre, jetzt: JETZT });
    expect(b.manifestSumme).not.toBe(a.manifestSumme);
    const faux = { ...a, manifestSumme: "0".repeat(64) };
    expect((await nachweisPaketPruefen(faux)).summeStimmt).toBe(false);
    const sans = { ...a, manifestSumme: null };
    expect(await nachweisPaketPruefen(sans)).toEqual({ summeStimmt: null, summe: null, erwartet: null, grund: "ohne_summe" });
  });
});

describe("UNITÉ · la correction se relie, et refuse en NOMMANT son motif", () => {
  const paket = (summe, extra = {}) => ({ art: "josan-nachweis-paket", manifestSumme: summe, erstelltAm: JETZT, ...extra });

  it("un paquet corrigé reçoit le lien en avant, l'ancien garde sa liste", () => {
    const alt = paket("a".repeat(64), { stueckliste: [{ wurzel: "x" }] });
    const neu = paket("b".repeat(64), { vorgaengerSumme: "a".repeat(64) });
    const r = nachweisPaketErsetzen(alt, neu, { grund: "Beleg nachgereicht" });
    expect(r.refus).toBe(undefined);
    expect(r.alt.ersetztDurch).toEqual({ summe: "b".repeat(64), am: JETZT, grund: "Beleg nachgereicht" });
    expect(r.alt.stueckliste).toEqual([{ wurzel: "x" }]);
    expect(r.neu).toBe(neu);
  });

  it("sans somme, déjà remplacé, ou sans prédécesseur nommé : trois refus nommés", () => {
    const neu = paket("b".repeat(64), { vorgaengerSumme: "a".repeat(64) });
    expect(nachweisPaketErsetzen(paket(null), neu).refus)
      .toEqual({ code: "ohne_summe", text: PAKET_REFUS.ohne_summe });
    expect(nachweisPaketErsetzen(paket("a".repeat(64), { ersetztDurch: { summe: "z" } }), neu).refus)
      .toEqual({ code: "schon_ersetzt", text: PAKET_REFUS.schon_ersetzt });
    expect(nachweisPaketErsetzen(paket("a".repeat(64)), paket("b".repeat(64))).refus)
      .toEqual({ code: "vorgaenger_nicht_genannt", text: PAKET_REFUS.vorgaenger_nicht_genannt });
    expect(nachweisPaketErsetzen(paket("a".repeat(64)), paket("b".repeat(64), { vorgaengerSumme: "autre" })).refus)
      .toEqual({ code: "vorgaenger_nicht_genannt", text: PAKET_REFUS.vorgaenger_nicht_genannt });
  });
});

describe("UNITÉ · la chaîne ne répare rien et ne tait rien", () => {
  const A = { manifestSumme: "a".repeat(64) };
  const B = { manifestSumme: "b".repeat(64), vorgaengerSumme: "a".repeat(64) };

  it("une chaîne saine est saine", () => {
    const r = nachweisPaketKette([{ ...A, ersetztDurch: { summe: B.manifestSumme } }, B]);
    expect(r).toEqual({ ok: true, laenge: 2, brueche: [] });
  });

  it("un prédécesseur non marqué, un prédécesseur qui ne colle pas, un premier qui en cite un : trois bris nommés", () => {
    expect(nachweisPaketKette([A, B]).brueche).toEqual([{ stelle: 0, grund: "ohne_ersetzt_durch" }]);
    const faux = { manifestSumme: "b".repeat(64), vorgaengerSumme: "z".repeat(64) };
    expect(nachweisPaketKette([{ ...A, ersetztDurch: { summe: faux.manifestSumme } }, faux]).brueche)
      .toEqual([{ stelle: 1, grund: "vorgaenger_stimmt_nicht" }]);
    expect(nachweisPaketKette([B]).brueche).toEqual([{ stelle: 0, grund: "vorgaenger_fehlt_in_der_kette" }]);
    expect(nachweisPaketKette([{ ...A, ersetztDurch: { summe: "z".repeat(64) } }, B]).brueche)
      .toEqual([{ stelle: 0, grund: "ersetzt_durch_stimmt_nicht" }]);
  });

  it("une chaîne vide n'est pas un bris", () => {
    expect(nachweisPaketKette([])).toEqual({ ok: true, laenge: 0, brueche: [] });
    expect(nachweisPaketKette(null)).toEqual({ ok: true, laenge: 0, brueche: [] });
  });
});

// ============================================================
describe("CHAÎNE · du magasin de fichiers jusqu'au fichier descendu", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

  it("paquet d'une AKTE et de son Kasten, somme vérifiée, correction reliée, chaîne saine, fichier descendu intact", async () => {
    // Le vrai magasin : une pièce déposée par la porte (empreinte posée au
    // dépôt), une pièce d'avant K0 (empreinte recalculée), une pièce absente.
    await saveFile("f-ln", { name: "LN KW40.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQ=" });
    await saveFile("f-aus", { name: "LNW.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjU=" });
    await saveFile("f-rueck", { name: "LNW signiert.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjY=" });
    await saveFile("f-aus2", { name: "LNW v2.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjc=" });
    await sSet("file:f-t1", { name: "t1.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,/9j/" });

    const befunde = [
      { punkt: "Erbrachte Leistungen", gedeckt: true, ergebnis: "3 Schichten festgestellt" },
      { punkt: "Baustellenkontrolle", gedeckt: false, ergebnis: "ein Mangel ohne Wirksamkeitsprüfung" },
    ];
    const a = await nachweisPaketErstellen({ eintraege, ziele: [AKTE, KASTEN], zeitraum: KW40,
      stand, jetzt: JETZT, erstelltVon: "Verwaltung Beispiel", befunde });

    // Ce que le paquet dit de lui-même : son périmètre, ses manques.
    expect(a.ziele.length).toBe(2);
    expect(a.vollstaendig).toBe(false);
    expect(codes(a)).toContain("quelle_nicht_lesbar");   // state:qualis
    expect(codes(a)).toContain("empreinte_nachgerechnet"); // f-t1, pièce d'avant K0
    expect(codes(a)).toContain("empreinte_datei_fehlt");   // f-t2
    expect(codes(a)).toContain("befund_offen");
    const ln = a.stueckliste.find((p) => p.wurzel === `ln:${K0}|0`);
    expect(ln.dateien[0].empreinteStand).toBe("geprueft");
    expect((await nachweisPaketPruefen(a)).summeStimmt).toBe(true);

    // La correction : le Mangel est vérifié, la pièce manquante est déposée.
    await sSet("file:f-t2", { name: "t2.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,/9j/4AA" });
    const b = await nachweisPaketErstellen({ eintraege, ziele: [AKTE, KASTEN], zeitraum: KW40,
      stand, jetzt: "2026-10-01T06:00:00.000Z", erstelltVon: "Verwaltung Beispiel",
      vorgaengerSumme: a.manifestSumme,
      befunde: befunde.map((x) => ({ ...x, gedeckt: true })) });
    expect(codes(b)).not.toContain("empreinte_datei_fehlt");
    expect(codes(b)).not.toContain("befund_offen");
    expect(b.manifestSumme).not.toBe(a.manifestSumme);

    const { alt, neu } = nachweisPaketErsetzen(a, b, { grund: "Tankbeleg nachgereicht, Mangel geprüft" });
    expect(nachweisPaketKette([alt, neu])).toEqual({ ok: true, laenge: 2, brueche: [] });
    // L'ancien reste vérifiable APRÈS la marque : c'est la preuve d'hier.
    expect((await nachweisPaketPruefen(alt)).summeStimmt).toBe(true);

    // La descente : le fichier porte le manifeste tel quel, somme comprise.
    const g = geraet();
    expect(await nachweisPaketHerunterladen(neu)).toBe(true);
    expect(g.heruntergeladen.length).toBe(1);
    expect(g.heruntergeladen[0].name).toBe(nachweisPaketDateiname(neu));
    expect(g.heruntergeladen[0].name).toBe("Nachweis-Paket_akte-AKTE-2026-0001_2026-09-28_2026-10-04.json");
    const blob = g.blobs.get(g.heruntergeladen[0].href);
    expect(blob.type).toBe("application/json");
    const gelesen = JSON.parse(await blob.text());
    expect(gelesen.manifestSumme).toBe(neu.manifestSumme);
    // LA PREUVE QUE RIEN N'EST PERDU À LA DESCENTE : la somme se recalcule sur
    // le texte téléchargé, et c'est la même.
    expect(await nachweisPaketSumme(gelesen)).toBe(neu.manifestSumme);
    expect((await nachweisPaketPruefen(gelesen)).summeStimmt).toBe(true);
  });

  it("sans paquet, la descente refuse — jamais un fichier vide", async () => {
    geraet();
    await expect(nachweisPaketHerunterladen(null)).rejects.toThrow("Kein Nachweis-Paket");
    await expect(nachweisPaketHerunterladen("x")).rejects.toThrow("Kein Nachweis-Paket");
  });
});
