// ============================================================
//  K2 · 01.10.2026, LE PREMIER DOMAINE ENTRE AU REGISTRE : LES TANKBELEGE.
//  (Concept Datencenter v3 §13 ; mission K2, livrable ①.)
//
//  CE QUE CE BANC TIENT :
//   · l'ordre des domaines est celui du concept, un seul est allumé, et la
//     paie est la dernière des domaines anciens ;
//   · le semis se restreint à UN domaine (`module`) ;
//   · LE DÉCLENCHEUR EST L'ÉCRITURE : un Tankbeleg déposé par la VRAIE porte
//     du module Kraftstoff (`tankbelegDirektAnlegen`) est inscrit au registre
//     sans qu'aucun écran ne soit ouvert ; le Datencenter le lit alors par sa
//     fiche (identité persistante, Zeiger vers le Beleg), sans doublon ;
//   · rejouer n'inscrit rien de neuf et n'écrit pas de seconde trace ;
//   · un domaine ÉTEINT (la Personalakte, C4) n'est pas touché ;
//   · la condition de sortie du §13 est COMPTÉE : le module écrit encore le
//     nom du fichier sur le Beleg, et le banc le dit au lieu de le taire.
//
//  DEUX ÉTAGES. UNITÉ : la table des domaines. CHAÎNE : la vraie porte du
//  Kraftstoff, le vrai `sSet`, le vrai écouteur, le vrai semis, le vrai
//  registre, le vrai lecteur. UN BANC N'EST PAS UN NAVIGATEUR : la ligne
//  d'hôte qui démarre l'écouteur au lancement de l'app n'est pas posée ici.
//  DONNÉES INVENTÉES : « Verwaltung Muster », « Tankstelle Muster ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { verlaufListe, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { K2_DOMAENEN, domaeneVonModul, domaenenFuerSchluessel, ausgangsBedingung } from "../domaenen.js";
import { registerNachfuehrerStarten, nachfuehrungsBericht } from "../registerNachfuehrung.js";
import { registerSaen } from "../registerSaat.js";
import { registerRepository, REGISTER_KEY } from "../registerRepository.js";
import { datencenterRepository } from "../repository.js";
import { kraftstoffRepository } from "../../kraftstoff/repository.js";
import { leseDatencenter } from "../../../lib/dokument/leser.js";

let stop = null;
beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  setVerlaufAkteur(null);
});
afterEach(() => { if (stop) stop(); stop = null; });

const belegAnlegen = (dateiId = "f-tb-1") => kraftstoffRepository.tankbelegDirektAnlegen({
  dateiId, belegBetrag: 61.2, note: "Tankstelle Muster", akteur: "Verwaltung Muster",
  von: "2026-10-01", bis: "2026-10-01", tankstelle: "Tankstelle Muster" });

describe("UNITÉ · l'ordre des domaines, un seul allumé", () => {
  it("l'ordre du concept §13, la paie la dernière des anciens, l'Unterkunft à part", () => {
    const geordnet = K2_DOMAENEN.filter((d) => d.reihenfolge != null).sort((a, b) => a.reihenfolge - b.reihenfolge).map((d) => d.id);
    expect(geordnet).toEqual(["tankbelege", "personal", "fuhrpark", "antraege", "aushang", "berichte", "lohn"]);
    expect(K2_DOMAENEN.find((d) => d.id === "unterkunft").reihenfolge).toBe(null);
  });
  it("jamais plus d'un domaine à la fois", () => {
    expect(K2_DOMAENEN.filter((d) => d.nachfuehren).map((d) => d.id)).toEqual(["tankbelege"]);
  });
  it("un module d'origine trouve son domaine ; une clé source trouve les domaines ALLUMÉS seulement", () => {
    expect(domaeneVonModul("anf").id).toBe("tankbelege");
    expect(domaenenFuerSchluessel("state:fuelreq").map((d) => d.id)).toEqual(["tankbelege"]);
    expect(domaenenFuerSchluessel("state:verwaltung")).toEqual([]);
    expect(domaenenFuerSchluessel("state:dokumentregister"), "le registre s'écouterait lui-même").toEqual([]);
  });
  it("la condition de sortie est COMPTÉE : le Kraftstoff écrit encore le nom du fichier", () => {
    expect(ausgangsBedingung()).toEqual([{ id: "tankbelege", erfuellt: false, nochGeschrieben: ["fname"] }]);
  });
});

describe("CHAÎNE · l'écriture du domaine inscrit la pièce, sans écran ouvert", () => {
  it("un Tankbeleg déposé par la vraie porte entre au registre, et le Datencenter le lit par sa fiche", async () => {
    stop = registerNachfuehrerStarten({ warteMs: 0, von: "Verwaltung Muster" });
    const { beleg } = await belegAnlegen();
    await vi.waitFor(async () => {
      const f = await registerRepository.liste();
      expect(f.length).toBe(1);
    }, { timeout: 4000, interval: 20 });
    const [fiche] = await registerRepository.liste();
    expect(fiche.herkunft.modul).toBe("tb");
    expect(fiche.herkunft.quelleIds).toContain("tb:" + beleg.id);
    const zeiger = await registerRepository.zeiger(fiche.wurzel);
    expect(zeiger.map((z) => `${z.ziel.art}:${z.ziel.id}`)).toEqual(["beleg:" + beleg.id]);
    // Le Datencenter : UNE entrée, devenue persistante.
    const lesung = leseDatencenter({ quellen: await datencenterRepository.quellen(), weeks: [],
      register: await registerRepository.liste(), zeiger: await registerRepository.zeiger() });
    const tb = lesung.eintraege.filter((e) => e.kategorie === "tankbeleg");
    expect(tb.length, "la pièce est lue deux fois, par sa source et par sa fiche").toBe(1);
    expect(tb[0].wurzelArt).toBe("persistent");
    expect(nachfuehrungsBericht("tankbelege").dokumente.neu).toBe(1);
  });

  it("une écriture de plus sur la clé ne crée ni fiche ni seconde trace", async () => {
    stop = registerNachfuehrerStarten({ warteMs: 0 });
    await belegAnlegen();
    await vi.waitFor(async () => expect((await registerRepository.liste()).length).toBe(1), { timeout: 4000, interval: 20 });
    const vorher = (await verlaufListe("dateien")).filter((s) => s.aktion === "dokumentregister_saat").length;
    await sSet("state:fuelreq", await sGet("state:fuelreq", null));
    await vi.waitFor(() => expect(nachfuehrungsBericht("tankbelege").dokumente.unveraendert).toBe(1), { timeout: 4000, interval: 20 });
    expect((await registerRepository.liste()).length).toBe(1);
    const nachher = (await verlaufListe("dateien")).filter((s) => s.aktion === "dokumentregister_saat").length;
    expect(nachher, "un passage qui n'a rien écrit a laissé une trace").toBe(vorher);
  });

  it("un domaine ÉTEINT n'est pas touché : une pièce du personnel reste chez sa source", async () => {
    stop = registerNachfuehrerStarten({ warteMs: 0 });
    await sSet("state:verwaltung", { maDokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t", dateiId: "f-d1", fname: "x.pdf" }], dokumentTypen: [] });
    await new Promise((r) => setTimeout(r, 120));
    expect(await sGet(REGISTER_KEY, null), "la Personalakte est entrée au registre avant son tour").toBe(null);
  });

  it("l'écouteur retiré n'écoute plus", async () => {
    const ab = registerNachfuehrerStarten({ warteMs: 0 });
    ab();
    await belegAnlegen("f-tb-2");
    await new Promise((r) => setTimeout(r, 120));
    expect(await sGet(REGISTER_KEY, null)).toBe(null);
  });

  it("le semis d'un domaine ne prend que ce domaine", async () => {
    await belegAnlegen();
    await sSet("state:verwaltung", { maDokumente: [{ id: "d1", mitarbeiterId: "m1", typId: "t", dateiId: "f-d1", fname: "x.pdf" }], dokumentTypen: [] });
    const b = await registerSaen({ dry: true, module: ["tb", "anf"] });
    expect(b.module).toEqual(["tb", "anf"]);
    expect(Object.keys(b.jeQuelle)).toEqual(["tb"]);
  });
});
