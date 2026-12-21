// ============================================================
//  PROJEKTIERUNG · BANC DU DÉPÔT AU REGISTRE (ablage.js).
//  Deux étages : la décision pure (`ablagePlan`, `ablageZeiger`), puis la
//  chaîne avec les VRAIES portes de la maison (registre, fichiers) sur la
//  mémoire de banc. Plan, Baustelle et personnes inventés ; le « PDF » est
//  une suite d'octets qui commence par %PDF-.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { registerRepository, REGISTER_KEY, REGISTER_ZEIGER_KEY } from "../../datencenter/registerRepository.js";
import { saveFile, getFileStand } from "../../../lib/files.js";
import { leseDatencenter } from "../../../lib/dokument/leser.js";
import {
  ABLAGE_KATEGORIE, ABLAGE_TYP, ablageNummer, ablagePlan, ablageWurzel, ablageZeiger, blattAblegen, blattFinden, blattLesen, pdfDatenUrl,
} from "../ablage.js";
import { VERBINDUNG_TEXT } from "../hinweisTextVerbindung.js";

const N1 = "XX9-26-00001";
const KOPF = { nummer: N1, inKraft: { datum: "09.03.2026", uhrzeit: "08:00" }, ausserKraft: { datum: "20.03.2026", uhrzeit: "17:00" } };
const PLANER = { id: "u-1", name: "A. Planer" };
const T = (n) => `2026-03-0${n}T10:00:00.000Z`;
const dossier = (extra = {}) => ({ id: "d-1", nummer: N1, version: 1, zustand: "geprueft", modell: { kopf: KOPF }, pruefer: { id: "u-2", name: "B. Pruefer", zeit: T(3) }, ...extra });
const pdf = (inhalt) => new TextEncoder().encode(`%PDF-1.7\n${inhalt}\n%%EOF`);
const WEEKS = [{
  tag: "09.03-15.03.26", monday: new Date(2026, 2, 9).toISOString(),
  blocks: [
    { addr: "Musterstadt Nord", days: [{ sid: "s-1", z: { sipla: `SiPla ${N1}` } }, { sid: "s-2", z: { unterlagen: N1 } }, {}, {}, {}, {}, {}] },
    { addr: "Beispielheim", days: [{}, {}, { z: { sipla: N1 } }, {}, {}, {}, {}] },
    { addr: "Ohne Plan", days: [{ sid: "s-9", z: { sipla: "4711" } }, {}, {}, {}, {}, {}, {}] },
  ],
}];
const TUEREN = { register: registerRepository, saveFile, getFileStand };
const lege = (p, t = TUEREN) => blattAblegen({ dossier: dossier(), weeks: WEEKS, akteur: PLANER, zeit: T(4), ...p }, t);

beforeEach(() => {
  setDemo(true);
  for (const k of Object.keys(MEM)) delete MEM[k];
  setVerlaufAkteur(null);
});

describe("l'identité", () => {
  it("le numéro se lit strictement, la racine se calcule", () => {
    expect(ablageNummer(" xx9-26-00001 ")).toBe(N1);
    expect(ablageNummer(`SiPla ${N1}`)).toBeNull();
    expect(ablageNummer("4711")).toBeNull();
    expect(ablageWurzel(N1)).toBe(`dr:q:projektierung:${N1}:blatt`);
    expect(ablageWurzel(N1, "weitere")).toBe(`dr:q:projektierung:${N1}:weitere`);
    expect(ablageWurzel(N1, "Pas Bon")).toBeNull();
  });
});

describe("la décision (pure)", () => {
  const basis = { nummer: N1, dossier: dossier(), sha256: "aa", groesse: 10, zeit: T(4), akteur: PLANER };
  it("premier dépôt : une fiche du modèle de la maison, version 1", () => {
    const p = ablagePlan(basis);
    expect(p).toMatchObject({ aktion: "neu", version: 1, dateiNeu: true, dateiName: `Projektierung_${N1}_v1.pdf`, versionId: `dr:q:projektierung:${N1}:blatt#d-1.v1` });
    expect(p.fiche).toMatchObject({ kategorie: ABLAGE_KATEGORIE, typ: ABLAGE_TYP, richtung: "ausgang", name: `Projektierung ${N1}`,
      herkunft: { modul: "projektierung", view: "projektierung", quelleIds: [`projektierung:sipla:${N1}:blatt`, "projektierung:dossier:d-1:blatt"] } });
    expect(p.fiche.versionen[0]).toMatchObject({ erstelltVon: "A. Planer", ausgestellt: { am: T(3) }, gueltig: { von: "2026-03-09", bis: "2026-03-20" },
      dateien: [{ rolle: "ausgabe", format: "application/pdf", groesse: 10, sha256: "aa" }] });
  });
  it("ce qui manque se refuse par son nom, et chaque refus a sa phrase", () => {
    const faelle = [
      [{ nummer: "4711" }, "ablage_nummer_ungueltig"], [{ art: "Pas Bon" }, "ablage_art_ungueltig"], [{ dossier: null }, "ablage_dossier_fehlt"],
      [{ dossier: dossier({ zustand: "entwurf" }) }, "ablage_nicht_geprueft"], [{ dossier: dossier({ zustand: "zur_pruefung" }) }, "ablage_nicht_geprueft"],
      [{ sha256: null }, "ablage_ohne_pruefsumme"], [{ akteur: null }, "ablage_akteur_fehlt"],
    ];
    for (const [extra, code] of faelle) {
      expect(ablagePlan({ ...basis, ...extra })).toEqual({ fehler: code });
      expect(VERBINDUNG_TEXT[code], code).toBeTruthy();
    }
  });
});

describe("les rattachements (purs)", () => {
  it("un Zeiger par Kasten qui cite le plan, avec ses Schichten et sa période", () => {
    const z = ablageZeiger({ wurzel: "w", weeks: WEEKS, kopf: KOPF });
    expect(z).toEqual([
      { wurzel: "w", ziel: { art: "kasten", id: "09.03-15.03.26|0" }, rolle: "betrifft", herkunft: "quelle", bestaetigt: true, sids: ["s-1", "s-2"], zeitraum: { von: "2026-03-09", bis: "2026-03-10" } },
      { wurzel: "w", ziel: { art: "kasten", id: "09.03-15.03.26|1" }, rolle: "betrifft", herkunft: "quelle", bestaetigt: true, sids: null, zeitraum: { von: "2026-03-11", bis: "2026-03-11" } },
    ]);
    expect(ablageZeiger({ wurzel: "w", weeks: [], kopf: KOPF })).toEqual([]);
    expect(ablageZeiger({ wurzel: "w", weeks: WEEKS, kopf: null })).toEqual([]);
  });
});

describe("la chaîne, avec les portes de la maison", () => {
  it("déposé : le fichier au magasin avec son empreinte, la fiche et ses Zeiger au registre, et la feuille se retrouve", async () => {
    const bytes = pdf("Blatt A");
    const r = await lege({ bytes });
    expect(r).toMatchObject({ aktion: "neu", version: 1, zeiger: { gesetzt: 2, abgelehnt: 0 }, hinweise: [] });
    const fund = await blattFinden({ nummer: N1 }, TUEREN);
    expect(fund).toMatchObject({ wurzel: r.wurzel, name: `Projektierung ${N1}`, version: 1, versionId: r.versionId, dateiId: r.dateiId });
    expect(fund.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(fund.zeiger.map((z) => z.ziel.id)).toEqual(["09.03-15.03.26|0", "09.03-15.03.26|1"]);
    const gelesen = await blattLesen({ nummer: N1 }, TUEREN);
    expect(gelesen.datei).toMatchObject({ name: `Projektierung_${N1}_v1.pdf`, type: "application/pdf", data: pdfDatenUrl(bytes), sha256: fund.sha256 });
    // retrouvé aussi par le dossier, et rendu par le lecteur commun du Datencenter
    expect((await registerRepository.fuerWurzel("projektierung:dossier:d-1:blatt")).wurzel).toBe(r.wurzel);
    const zentrum = leseDatencenter({ quellen: {}, weeks: WEEKS, register: MEM[REGISTER_KEY], zeiger: MEM[REGISTER_ZEIGER_KEY] }).eintraege;
    expect(zentrum.filter((e) => e.wurzel === r.wurzel)).toHaveLength(1);
    expect(zentrum.find((e) => e.wurzel === r.wurzel)).toMatchObject({ kategorie: "ausgangsdokument", herkunft: { modul: "projektierung", quelle: "register" } });
  });

  it("sans doublon : les mêmes octets, puis d'autres octets du MÊME état contrôlé, ne font pas de version", async () => {
    const erst = await lege({ bytes: pdf("Blatt A") });
    const fichiersAvant = Object.keys(MEM).filter((k) => k.startsWith("file:")).length;
    const nochmal = await lege({ bytes: pdf("Blatt A"), zeit: T(5) });
    expect(nochmal).toMatchObject({ aktion: "unveraendert", versionId: erst.versionId, version: 1, hinweise: [] });
    const anders = await lege({ bytes: pdf("Blatt A, autre heure de fabrication"), zeit: T(6) });
    expect(anders).toMatchObject({ aktion: "abweichend", versionId: erst.versionId, dateiId: erst.dateiId, hinweise: [{ code: "ablage_inhalt_abweichend" }] });
    expect((await blattFinden({ nummer: N1 }, TUEREN)).versionen).toHaveLength(1);
    expect(Object.keys(MEM).filter((k) => k.startsWith("file:")).length).toBe(fichiersAvant);
    expect(MEM[REGISTER_ZEIGER_KEY]).toHaveLength(2);
  });

  it("la version suivante du dossier, ou une sortie voulue, fait une version ; l'ancienne reste lisible", async () => {
    const v1 = await lege({ bytes: pdf("v1") });
    const v2 = await lege({ bytes: pdf("v2"), dossier: dossier({ version: 2 }), zeit: T(5) });
    expect(v2).toMatchObject({ aktion: "version", version: 2, versionId: `${v1.wurzel}#d-1.v2` });
    const v3 = await lege({ bytes: pdf("v2 bis"), dossier: dossier({ version: 2 }), zeit: T(6), neuAusgeben: true });
    expect(v3).toMatchObject({ aktion: "version", version: 3, versionId: `${v1.wurzel}#d-1.v2.2` });
    const fund = await blattFinden({ nummer: N1 }, TUEREN);
    expect(fund.version).toBe(3);
    expect(fund.versionen.map((v) => v.version)).toEqual([1, 2, 3]);
    expect(new TextDecoder().decode(Uint8Array.from(atob((await blattLesen({ nummer: N1, versionId: v1.versionId }, TUEREN)).datei.data.split(",")[1]), (c) => c.charCodeAt(0)))).toContain("v1");
    expect(MEM[REGISTER_KEY]).toHaveLength(1);
  });

  it("des Schichten ajoutées depuis : le dépôt rejoué complète les rattachements sans rien redéposer", async () => {
    await lege({ bytes: pdf("A"), weeks: [] }).then((r) => expect(r.hinweise).toEqual([{ code: "ablage_ohne_schicht" }]));
    const r = await lege({ bytes: pdf("A"), zeit: T(5) });
    expect(r).toMatchObject({ aktion: "unveraendert", zeiger: { gesetzt: 2, abgelehnt: 0 } });
  });

  it("ce qui n'est pas une feuille contrôlée n'entre pas, et rien n'est écrit", async () => {
    expect(await lege({ bytes: new Uint8Array(0) })).toEqual({ fehler: "ablage_pdf_leer" });
    expect(await lege({ bytes: new TextEncoder().encode("kein PDF hier") })).toEqual({ fehler: "ablage_kein_pdf" });
    expect(await lege({ bytes: pdf("A"), dossier: dossier({ zustand: "entwurf" }) })).toEqual({ fehler: "ablage_nicht_geprueft" });
    expect(await lege({ bytes: pdf("A"), dossier: dossier({ nummer: "4711" }) })).toEqual({ fehler: "ablage_nummer_ungueltig" });
    expect(Object.keys(MEM).filter((k) => k.startsWith("file:") || k === REGISTER_KEY)).toEqual([]);
    expect(await blattFinden({ nummer: N1 }, TUEREN)).toEqual({ fehler: "ablage_nicht_gefunden" });
    expect(await blattLesen({ nummer: N1 }, TUEREN)).toEqual({ fehler: "ablage_nicht_gefunden" });
  });

  it("une porte qui refuse ou tombe rend un refus nommé", async () => {
    const zu = { ...TUEREN, saveFile: async () => { throw new Error("Keine Berechtigung: Rolle darf nicht schreiben"); } };
    expect(await lege({ bytes: pdf("A") }, zu)).toMatchObject({ fehler: "ablage_keine_berechtigung" });
    const weg = { ...TUEREN, register: { ...registerRepository, fuerWurzel: async () => { throw new Error("Netz"); } } };
    expect(await lege({ bytes: pdf("A") }, weg)).toMatchObject({ fehler: "ablage_speicher_fehler" });
    expect(MEM[REGISTER_KEY]).toBeUndefined();
  });
});
