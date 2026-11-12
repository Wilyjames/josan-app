// ============================================================
//  K3 · 07.10.2026 — LE NACHWEIS-PAKET SE LIT.
//
//  Concept DB, phase G, avant le 13.10 : « R16 (le Nachweis-Paket **PDF** par
//  Baustelle, première forme) ».
//
//  CE QUI MANQUAIT. K0, K1 et K2 ont construit le manifeste : les pièces,
//  leurs empreintes, le périmètre lu, les points examinés, la couverture des
//  exigences, les lacunes déclarées. Le bouton existait. Ce qui tombait sur le
//  disque était un JSON de plusieurs centaines de lignes — et l'auditeur ou le
//  donneur d'ordre à qui le paquet est destiné ne peut ni le parcourir, ni le
//  classer, ni l'annexer, ni en citer une ligne dans un courrier.
//
//  CE QUE CE BANC DÉFEND, et ce n'est pas la mise en page : le PDF ne doit
//  RIEN TAIRE de ce que le manifeste déclare, et ne rien affirmer qu'il ne
//  porte pas. Un document qui perdrait une lacune en chemin serait un faux —
//  plus dangereux que le JSON illisible qu'il remplace.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  nachweisPaketDokument, paketDateiname, paketDatum, summeKurz, zielText, zeitraumText,
} from "../nachweisPaketDokument.js";
import { nachweisPaketManifest, nachweisPaketDateiname, PAKET_AUSSAGE } from "../nachweisPaket.js";

const GERAET = readFileSync(new URL("../geraet.js", import.meta.url), "utf8");
const SCHIRM = readFileSync(
  new URL("../../../modules/projekte/components/AkteAnsicht.jsx", import.meta.url), "utf8");

/** Tout le texte du document, blocs compris — c'est ce que l'œil lira. */
const worte = (dok) => JSON.stringify(dok);

const ZIEL = { art: "akte", id: "akte-kl-01", bezeichnung: "Kaiserslautern Hbf" };
const KASTEN = { art: "kasten", id: "k-11", bezeichnung: "KW 41 · Kaiserslautern" };

const EINTRAG = {
  wurzel: "dok-1", wurzelArt: "dokument", versionId: "v1", version: 1,
  kategorie: "leistungsnachweis", typ: "LN", name: "LN KW 41",
  richtung: "ausgang", leistung: { von: "2026-10-05", bis: "2026-10-11" },
  eingangAm: "2026-10-12T08:00:00.000Z", gueltig: true, zeitraumBekannt: true,
  zustand: { bearbeitung: "einheitlich" },
  herkunft: { modul: "ln", quelleIds: ["ln"] },
  // `zeiger`, pas `treffer` : c'est le nom que `fuerObjekt` (leser.js) LIT sur
  // l'entrée, et c'est lui qui rend `treffer` une fois le filtrage fait. Un
  // fixture qui invente le nom d'aval produit un manifeste VIDE — et un
  // document vide aurait passé des cas écrits à la légère.
  zeiger: [{ id: "z-1", ziel: KASTEN, rolle: "nachweis", sids: ["s1"], zeitraum: null, stand: "geprueft" }],
  dateien: [{ dateiId: "f-1", rolle: "original" }],
};

const manifestVon = (extra = {}) => nachweisPaketManifest({
  eintraege: [EINTRAG], ziel: ZIEL, ziele: [ZIEL, KASTEN],
  zeitraum: { von: "2026-10-05", bis: "2026-10-11" },
  erstelltAm: "2026-10-07T01:30:00.000Z", erstelltVon: "Romuald le propriétaire",
  empreinten: { "f-1": { sha256: "a".repeat(64), stand: "geprueft" } },
  stand: { quelle: "datencenter", leserVersion: 3, gelesenAm: "2026-10-07T01:29:00.000Z", fehlendeQuellen: [] },
  ...extra,
});

describe("n°K3 · le document porte le manifeste, sans rien perdre", () => {
  it("①  il se compose, et son en-tête nomme l'objet, la période et la somme", () => {
    const m = { ...manifestVon(), manifestSumme: "b".repeat(64) };
    const dok = nachweisPaketDokument(m);
    expect(dok.titel).toBe("Nachweis-Paket");
    expect(dok.untertitel).toContain("Kaiserslautern Hbf");
    expect(dok.untertitel).toContain("05.10.2026"); // R34 : la période se rend lisible, comme « Erstellt am »
    const meta = Object.fromEntries(dok.meta);
    expect(meta["Prüfsumme des Manifests"]).toBe("b".repeat(64));
    expect(meta["Erstellt von"]).toBe("Romuald le propriétaire");
    expect(meta["Erstellt am"], "une date ISO se rend lisible").toBe("07.10.2026 03:30");
  });

  it("②  CHAQUE lacune déclarée est imprimée, avec sa phrase", () => {
    const m = manifestVon();
    expect(m.luecken.length, "ce manifeste en déclare au moins une").toBeGreaterThan(0);
    const t = worte(nachweisPaketDokument(m));
    for (const l of m.luecken) {
      expect(t, `le code « ${l.code} » manque au document`).toContain(l.code);
      expect(t, `la phrase de « ${l.code} » manque au document`).toContain(l.text);
    }
  });

  it("③  il ne se laisse pas lire comme un certificat", () => {
    const t = worte(nachweisPaketDokument(manifestVon()));
    expect(t).toMatch(/NICHT vollständig/);
    expect(t, "la phrase cardinale de K0 est là")
      .toMatch(/nicht, weil die Ausgabe gelungen ist/);
    // Et ce qu'il ne prouve pas est écrit, mot pour mot, depuis le manifeste.
    for (const s of PAKET_AUSSAGE.nichtBelegt) expect(t).toContain(s);
  });

  it("④  un paquet SANS lacune le dit autrement, et ne promet pas davantage", () => {
    const m = { ...manifestVon(), luecken: [], vollstaendig: true };
    const t = worte(nachweisPaketDokument(m));
    expect(t).toMatch(/keine offene Lücke/);
    expect(t, "la complétude ne s'étend jamais au contenu")
      .toMatch(/nicht, dass der Inhalt der Dokumente richtig ist/);
  });

  it("⑤  « pas relevé » et « rien d'ouvert » ne se confondent pas", () => {
    const sans = worte(nachweisPaketDokument({ ...manifestVon(), befunde: null }));
    expect(sans).toMatch(/Nicht erhoben/);
    const vide = worte(nachweisPaketDokument({ ...manifestVon(), befunde: [] }));
    expect(vide).toMatch(/kein Punkt offen/);
    expect(vide, "un relevé vide n'est pas un relevé absent").not.toMatch(/Nicht erhoben/);
  });

  it("⑥  le périmètre lu est écrit : un verdict sans périmètre est une opinion", () => {
    const t = worte(nachweisPaketDokument(manifestVon()));
    expect(t).toContain("akte-kl-01");
    expect(t).toContain("k-11");
    expect(t, "…et la période aussi").toContain("2026-10-11");
  });

  it("⑦  chaque fichier donne sa ligne, avec son empreinte et l'état de celle-ci", () => {
    const t = worte(nachweisPaketDokument(manifestVon()));
    expect(t, "la somme est abrégée des DEUX bouts").toContain(summeKurz("a".repeat(64)));
    expect(t).toContain("geprüft");
    // Une pièce sans fichier ne disparaît pas de la liste : elle s'y montre.
    const sansDatei = nachweisPaketManifest({
      eintraege: [{ ...EINTRAG, dateien: [] }], ziel: ZIEL, ziele: [ZIEL, KASTEN],
      erstelltAm: "2026-10-07T01:30:00.000Z",
    });
    expect(worte(nachweisPaketDokument(sansDatei))).toContain("ohne Datei");
  });

  it("⑧  il dit COMMENT se vérifier — sans quoi l'empreinte n'est qu'un nombre imprimé", () => {
    const t = worte(nachweisPaketDokument(manifestVon()));
    expect(t).toMatch(/kanonische JSON/);
    expect(t).toMatch(/dieselbe Summe/);
  });

  it("⑨  un paquet remplacé le crie, et un paquet qui en remplace un le dit", () => {
    const ersetzt = worte(nachweisPaketDokument({
      ...manifestVon(), ersetztDurch: { summe: "c".repeat(64), am: "2026-10-09T10:00:00.000Z", grund: "LN nachgereicht" } }));
    expect(ersetzt).toMatch(/ACHTUNG/);
    expect(ersetzt).toContain("LN nachgereicht");
    const nachfolger = worte(nachweisPaketDokument({ ...manifestVon(), vorgaengerSumme: "d".repeat(64) }));
    expect(nachfolger).toContain("d".repeat(64));
  });

  it("⑩  rien d'inventé : un manifeste sans valeur ne produit pas de valeur", () => {
    const nu = nachweisPaketManifest({ eintraege: [], ziel: ZIEL, erstelltAm: "2026-10-07T01:30:00.000Z" });
    const dok = nachweisPaketDokument(nu);
    const meta = Object.fromEntries(dok.meta);
    expect(meta["Erstellt von"]).toBe("nicht angegeben");
    expect(meta["Prüfsumme des Manifests"]).toBe("nicht gesetzt");
    expect(zeitraumText(null)).toBe("ohne Zeitraum-Eingrenzung");
    expect(summeKurz(null)).toBe("—");
    expect(zielText(null)).toBe("—");
    // Une date illisible se rend TELLE QUELLE : un format qui ne colle pas se
    // lit comme une absence, et ce document ne fait disparaître aucune valeur.
    expect(paketDatum("pas-une-date")).toBe("pas-une-date");
    expect(paketDatum("")).toBe("—");
  });

  it("⑪  il refuse ce qui n'est pas un paquet, au lieu de rendre un document vide", () => {
    expect(() => nachweisPaketDokument(null)).toThrow(/Nachweis-Paket/);
    expect(() => nachweisPaketDokument({ art: "autre" })).toThrow(/Nachweis-Paket/);
  });
});

// ============================================================
//  ET LE SEUL CAS QUI PROUVE QU'UN PDF SORT.
//
//  Les cas ci-dessus mesurent le MODÈLE : ils liraient aussi bien un document
//  que le moteur refuse de tracer. Celui-ci compose vraiment, puis RELIT les
//  octets avec pdfjs — même build « legacy », mêmes options que la sonde de la
//  maison (`f4-das-pdf-wird-gemessen-und-zurueckgelesen`). Sans lui, « le
//  Nachweis-Paket sort en PDF » resterait une affirmation du commentaire.
// ============================================================
describe("n°K3 · les octets sortent, et ils se relisent", () => {
  it("⑮  le document se trace, et le PDF porte ce que le manifeste déclarait", async () => {
    await import("jspdf");
    await import("jspdf-autotable");
    const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
    const { baueDokument } = await import("../../export/pdf.js");

    const m = { ...manifestVon(), manifestSumme: "b".repeat(64) };
    const pdf = await baueDokument(nachweisPaketDokument(m));
    const bytes = new Uint8Array(pdf.output("arraybuffer"));
    expect(String.fromCharCode(...Array.from(bytes.slice(0, 5))), "ce sont bien des octets de PDF")
      .toBe("%PDF-");

    const doc = await pdfjs.getDocument({
      data: bytes, useWorkerFetch: false, isEvalSupported: false, disableFontFace: true,
    }).promise;
    let text = "";
    for (let i = 1; i <= doc.numPages; i += 1) {
      const tc = await (await doc.getPage(i)).getTextContent();
      text += tc.items.map((it) => String(it.str || "")).join(" ") + "\n";
    }
    text = text.replace(/[ \t]+/g, " ");

    expect(text, "le titre").toContain("Nachweis-Paket");
    expect(text, "l'objet visé").toContain("Kaiserslautern Hbf");
    expect(text, "la pièce de la Stückliste").toContain("LN KW 41");
    // Ce que le document existe pour porter : chaque lacune, dans les octets.
    for (const l of m.luecken) expect(text, `la lacune « ${l.code} » n'est pas dans le PDF`).toContain(l.code);
    expect(text, "et la phrase qui interdit de le lire comme un certificat")
      .toMatch(/nicht, weil die Ausgabe gelungen ist/);
  }, 60000);
});

describe("n°K3 · les deux pièces vont ensemble", () => {
  it("⑫  le PDF porte le nom du JSON, à l'extension près — un seul fabricant", () => {
    const m = manifestVon();
    const json = nachweisPaketDateiname(m);
    expect(json.endsWith(".json")).toBe(true);
    expect(paketDateiname(m)).toBe(json.replace(/\.json$/, ".pdf"));
  });

  it("⑬  la porte de l'appareil sait descendre la forme lisible", () => {
    expect(GERAET).toMatch(/export async function nachweisPaketPdfHerunterladen/);
    // Les deux lourds modules entrent À LA DEMANDE : jsPDF n'est pas au démarrage.
    expect(GERAET).toMatch(/import\("\.\/nachweisPaketDokument\.js"\)/);
    expect(GERAET).toMatch(/import\("\.\.\/export\/pdf\.js"\)/);
    expect(GERAET, "le JSON reste, il n'est pas remplacé")
      .toMatch(/export async function nachweisPaketHerunterladen/);
  });

  it("⑭  l'écran descend les DEUX, le manifeste d'abord", () => {
    const i = SCHIRM.indexOf("await nachweisPaketHerunterladen(m)");
    const j = SCHIRM.indexOf("nachweisPaketPdfHerunterladen(m");
    expect(i, "le manifeste descend").toBeGreaterThan(0);
    expect(j, "le PDF descend").toBeGreaterThan(0);
    expect(i, "la pièce qui PROUVE part la première").toBeLessThan(j);
    // Si le PDF échoue, le paquet vérifiable est déjà sur le disque et l'écran
    // nomme ce qui a manqué — il ne laisse pas croire que rien n'est sorti.
    expect(SCHIRM).toMatch(/Das Manifest ist gespeichert; die PDF-Fassung konnte nicht erzeugt werden\./);
    // Et le bouton annonce les deux pièces.
    expect(SCHIRM).toMatch(/als PDF zum Lesen und als Manifest \(JSON\) zum Nachrechnen/);
  });
});
