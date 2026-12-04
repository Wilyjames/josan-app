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
  it("AN : sans Cockpit, rien ne change ; avec, la carte fermée gagne le seul bouton « Ereignis und Ausfall » (rien n'est calculé ni lu)", () => {
    expect(md5(FAELLE.leitung_tab({ [KOMPLETT_SCHLUESSEL]: "an" }))).toBe(BASIS.ssr.md5.leitung_tab);
    const h = FAELLE.leitung_cockpit({ [KOMPLETT_SCHLUESSEL]: "an" });
    expect(md5(h)).not.toBe(BASIS.ssr.md5.leitung_cockpit);
    expect(h).toContain('data-wasw-szenario="kombi"');
    expect(h).not.toMatch(/data-wasw-ergebnis|data-wasw-liest|data-wasw-form/);
    // seul ajout : le bloc du 4e scénario
    const ohne = h.replace(/<div style="[^"]*"><button type="button" class="tb-knopf" style="[^"]*" aria-pressed="false" data-wasw-szenario="kombi">.*?<\/p><\/div>/, "");
    expect(ohne).toBe(FAELLE.leitung_cockpit({}));
  });
  it("les calculs d'hier (wasWaere.js, simuliereSignal sans les options neuves) : le md5 de la base, 542 634 caractères", () => {
    const t = FAELLE.rein();
    expect(t.length).toBe(BASIS.ssr.laenge.rein);
    expect(md5(t)).toBe(BASIS.ssr.md5.rein);
  });
});
