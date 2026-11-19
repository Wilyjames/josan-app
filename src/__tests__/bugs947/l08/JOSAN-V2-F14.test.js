// ============================================================
//  BUGS-947 · L08 · JOSAN-V2-F14 — UN HOMME LOGE DEPUIS TROIS MOIS
//  DISPARAISSAIT DU LIVRE PENDANT QU'IL Y ETAIT.
//
//  CONSTAT (rapport d'audit, 76b259d1c, repository.js SAMMLER.unterkunft
//  l.294 et l.306) :
//
//    objekte: belegungen.filter((b) => imZeitraum(b.von, spanne) || imZeitraum(b.bis, spanne))
//    objekte: vertraege.filter((v) => imZeitraum(v.von, spanne) || imZeitraum(v.bis, spanne))
//
//  Le test demande qu'UNE DES DEUX BORNES tombe dans la periode. Une
//  occupation qui ENJAMBE la periode entiere — commencee avant, finie apres,
//  ou pas finie du tout, ce qui est le cas ORDINAIRE d'un homme loge — n'a ni
//  son `von` ni son `bis` dedans : elle sortait du livre precisement pendant
//  les mois ou elle courait. Le meme defaut, mot pour mot, sur les Vertraege :
//  un bail d'un an etait absent de chaque mois sauf son premier et son dernier.
//
//  Le voisin `unterkunft.js` (l.21) porte depuis toujours la bonne forme —
//  `ueberlappt` — et c'est elle qu'on reprend : un intervalle recouvre la
//  periode des lors qu'il ne finit pas avant elle et ne commence pas apres
//  elle. Une borne absente est OUVERTE : on ne tire pas d'une date manquante
//  la conclusion que le fait n'existait pas.
//
//  PORTE REELLE : `faktenFuer("unterkunft", spanne)`, sur le magasin en
//  memoire (MEM/DEMO). Aucune fonction mockee.
//  Fixtures inventees, aucune donnee personnelle reelle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { periodeSpanne } from "../../../modules/dokumentation/logic.js";
import { faktenFuer } from "../../../modules/dokumentation/repository.js";

const SPANNE = periodeSpanne({ art: "monat", datum: "2026-06-01" });

// Quatre occupations, lues contre le mois de JUIN 2026 :
const LANG = { id: "B-lang", bett: "H1-01", name: "Marek Nowak", von: "2026-03-01", bis: "2026-09-30", akteur: "Nina Kessler" };   // enjambe tout juin
const OFFEN = { id: "B-offen", bett: "H1-02", name: "Linus Tannreich", von: "2026-04-15", bis: "", akteur: "Nina Kessler" };            // en cours, sans fin
const DRIN = { id: "B-drin", bett: "H1-03", name: "Enno Sandmark", von: "2026-06-10", bis: "2026-06-20", akteur: "Nina Kessler" }; // dedans
const DAVOR = { id: "B-davor", bett: "H1-04", name: "Anna Schoen", von: "2026-01-05", bis: "2026-02-10", akteur: "Nina Kessler" };   // finie avant
const DANACH = { id: "B-danach", bett: "H1-05", name: "Isil Yildiz", von: "2026-08-01", bis: "2026-08-30", akteur: "Nina Kessler" }; // commence apres

const BAIL_LANG = { id: "V-lang", unterkunftId: "H1", vermieter: "Musterverwaltung", miete: 1200, status: "laufend", von: "2026-01-01", bis: "2026-12-31" };
const BAIL_DAVOR = { id: "V-davor", unterkunftId: "H2", vermieter: "Mustergesellschaft", miete: 900, status: "beendet", von: "2025-01-01", bis: "2025-12-31" };

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  MEM["state:unterkunft"] = { unterkuenfte: [{
    id: "H1", name: "Musterhaus Nord", adresse: "Musterweg 1, Hansestadt",
    belegungen: [LANG, OFFEN, DRIN, DAVOR, DANACH], zahlungen: [],
  }] };
  MEM["state:unterkunft_vertraege"] = { vertraege: [BAIL_LANG, BAIL_DAVOR] };
  MEM["state:unterkunft_zahlungen"] = { zahlungen: [] };
});

const abschnitt = (fakten, titel) => fakten.find((a) => a.titel === titel);
const namen = (a) => (a.objekte || []).map((o) => o.name);
const ids = (a) => (a.objekte || []).map((o) => o.id);

describe("JOSAN-V2-F14 · le livre de la maison porte ce qui DURE", () => {
  it("l'occupation qui enjambe tout le mois y est — c'etait le defaut", async () => {
    const a = abschnitt(await faktenFuer("unterkunft", SPANNE), "Belegungen");
    expect(a, "la section existe").toBeTruthy();
    expect(namen(a), "Marek est loge de mars a septembre : il est loge en juin").toContain("Marek Nowak");
  });

  it("l'occupation EN COURS, sans date de fin, y est aussi", async () => {
    const a = abschnitt(await faktenFuer("unterkunft", SPANNE), "Belegungen");
    expect(namen(a), "pas de `bis` ne veut pas dire pas d'occupation").toContain("Linus Tannreich");
  });

  it("celle qui commence et finit dans le mois y reste — on n'a rien perdu en reparant", async () => {
    const a = abschnitt(await faktenFuer("unterkunft", SPANNE), "Belegungen");
    expect(namen(a)).toContain("Enno Sandmark");
  });

  it("et celles qui sont hors du mois restent dehors — le filtre filtre encore", async () => {
    const a = abschnitt(await faktenFuer("unterkunft", SPANNE), "Belegungen");
    expect(namen(a), "finie en fevrier").not.toContain("Anna Schoen");
    expect(namen(a), "commence en aout").not.toContain("Isil Yildiz");
    expect(ids(a).sort()).toEqual(["B-drin", "B-lang", "B-offen"]);
  });

  it("le MEME defaut valait pour les Vertraege : un bail d'un an couvre chacun de ses mois", async () => {
    const a = abschnitt(await faktenFuer("unterkunft", SPANNE), "Verträge");
    expect(a).toBeTruthy();
    expect(ids(a), "le bail 01.01–31.12.2026 court en juin").toContain("V-lang");
    expect(ids(a), "celui de 2025 est fini").not.toContain("V-davor");
  });

  it("une occupation sans AUCUNE date ne se situe nulle part — elle n'est donc pas inventee dans la periode", async () => {
    MEM["state:unterkunft"].unterkuenfte[0].belegungen = [{ id: "B-nu", bett: "H1-09", name: "Ohne Datum", von: "", bis: "" }];
    const a = abschnitt(await faktenFuer("unterkunft", SPANNE), "Belegungen");
    expect(ids(a)).toEqual([]);
  });

  it("un mois HORS de l'occupation longue ne la porte pas non plus : la borne compte encore", async () => {
    const janvier = periodeSpanne({ art: "monat", datum: "2026-01-01" });
    const a = abschnitt(await faktenFuer("unterkunft", janvier), "Belegungen");
    expect(namen(a), "Marek n'arrive qu'en mars").not.toContain("Marek Nowak");
    expect(namen(a), "Anna, elle, est bien la en janvier").toContain("Anna Schoen");
  });
});
