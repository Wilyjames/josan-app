// ============================================================
//  K0 · 30.09.2026 — le Nachweis-Paket, première forme (concept Datencenter,
//  clause 267, §11 ; R16 du concept DB). Le manifeste liste les pièces qu'un
//  objet porte sur une période, pèse chaque fichier, déclare ses lacunes et
//  dit ce qu'il ne démontre pas. Il n'est jamais « vollständig » tant que la
//  couverture des exigences n'est pas construite (K2).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sSet } from "../../storage.js";
import { saveFile } from "../../files.js";
import { leseDatencenter } from "../leser.js";
import { nachweisPaketManifest, nachweisPaketErstellen, nachweisPaketDateiname, kanonisch,
  PAKET_ART, PAKET_LUECKEN } from "../nachweisPaket.js";
import { sha256Hex } from "../empreinte.js";
import { weeks, quellen, K0 } from "./_k0-welt.js";

const { eintraege, stand } = leseDatencenter({ quellen, weeks });
const ZIEL = { art: "kasten", id: K0, bezeichnung: "Beispielstrecke Nord" };
const KW40 = { von: "2026-09-28", bis: "2026-10-04" };
const STAENDE = { "f-ln": "geprueft", "f-t1": "nachgerechnet", "f-t2": "datei_fehlt",
  "f-aus": "geprueft", "f-rueck": "geprueft", "f-aus2": "geprueft" };
const lesen = async (id) => ({ sha256: STAENDE[id] === "datei_fehlt" ? null : "a".repeat(64), stand: STAENDE[id] || "datei_fehlt" });
const JETZT = "2026-09-30T21:00:00.000Z";

beforeEach(() => { setDemo(true); Object.keys(MEM).forEach((k) => delete MEM[k]); });

describe("le manifeste d'un Kasten sur la KW 40", () => {
  it("liste les pièces de l'objet, et seulement elles", async () => {
    const m = await nachweisPaketErstellen({ eintraege, ziel: ZIEL, zeitraum: KW40, stand, empreinteLesen: lesen, jetzt: JETZT, erstelltVon: "Verwaltung Beispiel" });
    expect(m.art).toBe(PAKET_ART);
    expect(m.stueckliste.map((p) => p.wurzel)).toEqual([`ln:${K0}|0`, "tb:b1", "dok-1", "dok-1"]);
    expect(m.stueckliste.map((p) => p.wurzel)).not.toContain("md:m1");
    expect(m.anzahl).toBe(4);
    expect(m.ziel).toEqual(ZIEL);
    expect(m.erstelltVon).toBe("Verwaltung Beispiel");
  });

  it("un papier rattaché à deux Kästen ne raconte que son lien avec CE Kasten", async () => {
    const m = await nachweisPaketErstellen({ eintraege, ziel: ZIEL, zeitraum: KW40, stand, empreinteLesen: lesen, jetzt: JETZT });
    const ln = m.stueckliste[0];
    expect(ln.zeiger.map((z) => z.ziel.id)).toEqual([K0]);
    expect(ln.zeiger[0].stand).toBe("akzeptiert");
  });

  it("n'est jamais « vollständig » en K0, et déclare chaque lacune avec son texte", async () => {
    const m = await nachweisPaketErstellen({ eintraege, ziel: ZIEL, zeitraum: KW40, stand, empreinteLesen: lesen, jetzt: JETZT });
    expect(m.vollstaendig).toBe(false);
    const codes = m.luecken.map((l) => l.code);
    expect(codes[0]).toBe("deckung_nicht_bewertet");
    expect(m.luecken).toContainEqual({ code: "quelle_nicht_lesbar", text: PAKET_LUECKEN.quelle_nicht_lesbar, quelle: "state:qualis" });
    expect(m.luecken).toContainEqual({ code: "empreinte_nachgerechnet", text: PAKET_LUECKEN.empreinte_nachgerechnet, wurzel: "tb:b1", dateiId: "f-t1" });
    expect(m.luecken).toContainEqual({ code: "empreinte_datei_fehlt", text: PAKET_LUECKEN.empreinte_datei_fehlt, wurzel: "tb:b1", dateiId: "f-t2" });
    expect(codes).not.toContain("empreinte_geprueft");
    for (const l of m.luecken) expect(typeof l.text).toBe("string");
  });

  it("dit ce qu'il démontre et ce qu'il ne permet pas de conclure", async () => {
    const m = await nachweisPaketErstellen({ eintraege, ziel: ZIEL, zeitraum: KW40, stand, empreinteLesen: lesen, jetzt: JETZT });
    expect(m.aussage.nichtBelegt.join(" ")).toMatch(/Unterzeichner/);
    expect(m.aussage.nichtBelegt.join(" ")).toMatch(/Richtigkeit/);
  });

  it("une source dont on ne sait rien est déclarée comme telle", () => {
    const m = nachweisPaketManifest({ eintraege, ziel: ZIEL, zeitraum: KW40, stand: null, erstelltAm: JETZT });
    expect(m.luecken.map((l) => l.code)).toContain("quellen_unbekannt");
    expect(m.luecken.map((l) => l.code)).toContain("empreinte_nicht_gewogen");
  });
});

describe("la somme du manifeste", () => {
  it("est le SHA-256 du JSON canonique, reproductible", async () => {
    const m = await nachweisPaketErstellen({ eintraege, ziel: ZIEL, zeitraum: KW40, stand, empreinteLesen: lesen, jetzt: JETZT });
    const { manifestSumme, ...ohne } = m;
    expect(manifestSumme).toMatch(/^[0-9a-f]{64}$/);
    expect(await sha256Hex(new TextEncoder().encode(kanonisch(ohne)))).toBe(manifestSumme);
    const encore = await nachweisPaketErstellen({ eintraege, ziel: ZIEL, zeitraum: KW40, stand, empreinteLesen: lesen, jetzt: JETZT });
    expect(encore.manifestSumme).toBe(manifestSumme);
  });

  it("change dès qu'une pièce change, et une correction se relie au paquet précédent", async () => {
    const a = await nachweisPaketErstellen({ eintraege, ziel: ZIEL, zeitraum: KW40, stand, empreinteLesen: lesen, jetzt: JETZT });
    const autre = async (id) => ({ ...(await lesen(id)), sha256: "b".repeat(64) });
    const b = await nachweisPaketErstellen({ eintraege, ziel: ZIEL, zeitraum: KW40, stand, empreinteLesen: autre, jetzt: JETZT, vorgaengerSumme: a.manifestSumme });
    expect(b.manifestSumme).not.toBe(a.manifestSumme);
    expect(b.vorgaengerSumme).toBe(a.manifestSumme);
  });

  it("le JSON canonique ne dépend pas de l'ordre des clés", () => {
    expect(kanonisch({ b: 1, a: [2, { d: 3, c: 4 }] })).toBe(kanonisch({ a: [2, { c: 4, d: 3 }], b: 1 }));
  });
});

describe("avec le vrai magasin de fichiers", () => {
  it("un fichier déposé par saveFile est « geprueft », un fichier d'avant K0 « nachgerechnet »", async () => {
    await saveFile("f-ln", { name: "LN KW40.pdf", type: "application/pdf", data: "data:application/pdf;base64,JVBERi0xLjQ=" });
    await sSet("file:f-t1", { name: "t1.jpg", type: "image/jpeg", data: "data:image/jpeg;base64,/9j/" });
    const m = await nachweisPaketErstellen({ eintraege, ziel: ZIEL, zeitraum: KW40, stand, jetzt: JETZT });
    const datei = (id) => m.stueckliste.flatMap((p) => p.dateien).find((d) => d.dateiId === id);
    expect(datei("f-ln").empreinteStand).toBe("geprueft");
    expect(datei("f-ln").sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(datei("f-t1").empreinteStand).toBe("nachgerechnet");
    expect(datei("f-t2").empreinteStand).toBe("datei_fehlt");
  });
});

describe("le paquet refuse ce qu'il ne peut pas être", () => {
  it("sans objet visé, il n'y a pas de paquet", () => {
    expect(() => nachweisPaketManifest({ eintraege, ziel: null })).toThrow(/Ziel/);
  });

  it("le nom du fichier est sûr pour un système de fichiers", () => {
    const n = nachweisPaketDateiname({ ziel: { art: "kasten", id: "28.09-04.10.26|0" }, zeitraum: KW40 });
    expect(n).toBe("Nachweis-Paket_kasten-28.09-04.10.26-0_2026-09-28_2026-10-04.json");
  });
});
