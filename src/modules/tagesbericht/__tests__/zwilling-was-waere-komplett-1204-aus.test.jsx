// ============================================================
//  ZWILLING · « Was wäre » complet (lot T9, M10 04.12) — AUS À L'OCTET, RENDU SERVEUR ET CALCULS PURS. Les empreintes md5 ont été
//  prises sur la base 05c911c11 (m3/train13-1204) avec le MÊME fichier _was-waere-komplett-aus.js (fixtures/zwilling-was-waere-
//  komplett-1204-aus.json) :
//   · l'onglet Abläufe de la Leitung, Cockpit + « Was wäre, wenn? » + mesure allumés (leitung_cockpit) et sans Cockpit (leitung_tab) ;
//   · « rein » : tout ce que rendent les calculs d'hier (ereignisListe, ereignisSzenario, mehrSzenario, ausfallSzenario, simNetz,
//     simuliereSignal avec et sans ausfall / plafond / profondeur, offeneJeFunktion) sur les 48 Abläufe de la prod et le câblage réel
//     — 542 634 caractères : simuliereSignal et simNetz, modifiés par T9, rendent sans les options neuves EXACTEMENT ce qu'ils rendaient.
//  Sous la clé zwilling:was_waere_komplett_1204 absente, « aus », « AN », « true », « » ; et « an » avec tagesbericht:netz éteint.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { FAELLE, md5, KOMPLETT_SCHLUESSEL } from "./_was-waere-komplett-aus.js";
import { WAS_WAERE_KOMPLETT_SCHALTER } from "../wasWaereKomplett.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-was-waere-komplett-1204-aus.json"), "utf8"));
const AUS = [undefined, "aus", "AN", "true", ""];
const mit = (w) => (w === undefined ? {} : { [KOMPLETT_SCHLUESSEL]: w });
/** Décision M10 65 : l'empreinte du Cockpit (Was wäre allumé) sous T9 « an », rendu premium de la porte visuelle M10-V5. */
const AN_PREMIUM_1204 = Object.freeze({ md5: "4f102d6c78b7561fe2dff0e0ad56cbe5", laenge: 26224 });

describe("lot T9 — AUS à l'octet (rendu serveur, calculs purs)", () => {
  it("la clé et la base", () => {
    expect(KOMPLETT_SCHLUESSEL).toBe(WAS_WAERE_KOMPLETT_SCHALTER);
    expect(BASIS.basis).toBe("05c911c11");
    expect(Object.keys(BASIS.ssr.md5)).toEqual(["leitung_cockpit", "leitung_tab", "rein"]);
  });
  it("onglet Leitung, Cockpit + Was wäre allumés, et sans Cockpit : les md5 de la base sous toutes les formes d'AUS", () => {
    for (const w of AUS) for (const n of ["leitung_cockpit", "leitung_tab"]) expect(md5(FAELLE[n](mit(w))), `${n} ${w}`).toBe(BASIS.ssr.md5[n]);
    // « an » sans tagesbericht:netz : le rendu de « tagesbericht:netz » éteint sans la clé, à l'octet
    for (const n of ["leitung_cockpit", "leitung_tab"]) expect(FAELLE[n]({ [KOMPLETT_SCHLUESSEL]: "an", "tagesbericht:netz": "aus" }), n).toBe(FAELLE[n]({ "tagesbericht:netz": "aus" }));
  });
  it("AN : sans Cockpit, rien ne change ; avec, la carte fermée PREMIUM + le bouton « Ereignis und Ausfall » (rien n'est calculé ni lu)", () => {
    expect(md5(FAELLE.leitung_tab({ [KOMPLETT_SCHLUESSEL]: "an" }))).toBe(BASIS.ssr.md5.leitung_tab);
    const h = FAELLE.leitung_cockpit({ [KOMPLETT_SCHLUESSEL]: "an" });
    expect(md5(h)).not.toBe(BASIS.ssr.md5.leitung_cockpit);
    expect(h).toContain('data-wasw-szenario="kombi"');
    expect(h).not.toMatch(/data-wasw-ergebnis|data-wasw-liest|data-wasw-form/);
    // DÉCISION M10 65 (04.12, bus travail/M10/DECISIONS-M10-1204.md) : « premium sous AN » — l'attente « AN = la carte d'hier + le seul
    // bloc kombi » est remplacée par l'EMPREINTE AN EXPLICITE du rendu premium (en-tête et boutons de scénario de la porte visuelle
    // M10-V5, + kombi), prise après correction ; l'empreinte AUS ci-dessus reste celle de la base, à l'octet.
    expect({ md5: md5(h), laenge: h.length }).toEqual(AN_PREMIUM_1204);
    // et rien d'autre ne bouge : le Cockpit SANS la carte « Was wäre » = celui d'hier, à l'octet
    const ohneKarte = (x) => x.replace(/<div style="[^"]*" data-cockpit="was-waere">[\s\S]*?(?=<div[^>]*data-cockpit=|<\/section>)/, "");
    expect(ohneKarte(h)).not.toBe(h);
    expect(ohneKarte(h)).toBe(ohneKarte(FAELLE.leitung_cockpit({})));
  });
  it("les calculs d'hier (wasWaere.js, simuliereSignal sans les options neuves) : le md5 de la base, 542 634 caractères", () => {
    const t = FAELLE.rein();
    expect(t.length).toBe(BASIS.ssr.laenge.rein);
    expect(md5(t)).toBe(BASIS.ssr.md5.rein);
  });
});
