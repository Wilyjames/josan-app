// ============================================================
//  M4 · LE CRI `ohne Empfänger` COMPTE-T-IL LES GESTES OU LES REMISES ?
//
//  POURQUOI. Ma propre file porte, dans la ligne de mesure du geste
//  `unterkunftRepository.tagSetzen`, la mention « journal du module : 336
//  `ohne Empfänger` ». Je l'ai écrite dans une colonne qui mesure L'EFFET DU
//  GESTE. D1 a montré, de son côté, que ces cris ne viennent pas de l'app :
//  sa pile les met sur `banc/sandkasten.mjs:78` et `banc/tore.mjs:209`, et
//  ZÉRO sur `src/`. Je ne la crois pas sur parole — je mesure le MÉCANISME,
//  qui est à moi de vérifier : UNE remise de la boîte coûte-t-elle exactement
//  les entrées sans `an` qu'elle contient ?
//
//  SI OUI, mon 336 ne mesure pas `tagSetzen` : il mesure le NOMBRE DE REMISES,
//  c'est-à-dire l'instrument, et ma ligne le disait à la mauvaise place.
//
//  La mesure est écrite AVANT les assertions, pour qu'une clause qui tombe
//  n'emporte pas le relevé avec elle (leçon du 15.10).
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const L4 = path.join(process.cwd(), "docs/AUTOPILOT/VT2609/LAUF-4");
const SORTIE = process.env.M4_CRI_SORTIE || "/tmp/m4-cri.json";

describe("M4 · le cri `ohne Empfänger` compte les remises, pas les gestes", () => {
  it("une seule remise de la boîte du 26.11 coûte exactement les entrées sans `an`", async () => {
    const { setDemo } = await import("../../lib/storage.js");
    setDemo(true);
    const { notificationsRepository } = await import("../../modules/notifications/repository.js");   // export NOMMÉ, comme sandkasten.mjs:36

    const boite = (JSON.parse(fs.readFileSync(path.join(L4, "SCHNAPPSCHUSS-BANC-2026-11-26.json"), "utf8")).zustand || {}).meldungen || [];
    const sansAn = boite.filter((n) => !(n || {}).an);

    // On compte les cris d'UNE remise, exactement comme `sandkasten.mjs:78`.
    const cris = [];
    const vrai = console.warn;
    console.warn = (...a) => { if (String(a[0] || "").includes("ohne Empfänger")) cris.push(a.map(String).join(" ")); };
    let jet = null;
    try { await notificationsRepository.sendeAlle(JSON.parse(JSON.stringify(boite))); }
    catch (e) { jet = String(e && e.message); }
    finally { console.warn = vrai; }

    const releve = {
      entreesDansLaBoite: boite.length,
      entreesSansAn: sansAn.length,
      crisPourUNEremise: cris.length,
      jet,
      clefsDesEntreesSansAn: sansAn.map((n) => Object.keys(n).sort().join(",")),
      // le 336 de ma file, rapporté au coût d'une remise
      monChiffreDansLaFile: 336,
      remisesQueCelaReprsente: sansAn.length ? 336 / sansAn.length : null,
    };
    fs.writeFileSync(SORTIE, JSON.stringify(releve, null, 1));

    // LE LECTEUR D'ABORD : si la boîte est vide, le zéro ne vaudrait rien.
    expect(boite.length).toBeGreaterThan(0);
    expect(jet).toBeNull();
    // LE FAIT : une remise crie une fois par entrée sans destinataire.
    expect(cris.length).toBe(sansAn.length);
    // ET LE COÛT N'EST PAS CELUI D'UN GESTE : il est celui de la BOÎTE.
    expect(sansAn.length).toBeGreaterThan(0);
  }, 300000);
});
