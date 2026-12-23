// ============================================================
//  ZWILLING · « Schwelle eines Signals » (lot S, M10 04.12) — RENDU SERVEUR, VRAI React. AUS = l'app d'hier À L'OCTET :
//  empreintes md5 prises sur la base (fixtures/zwilling-signal-schwelle-1204-aus.json) avec le MÊME rendu
//  (_signal-schwelle-aus-render.js) — Cockpit (Leitung, hors Leitung) et Steuerung = 35e5c3b641 ; la carte du lot R (repliée
//  dans le Cockpit, ouverte, ouverte sur un brouillon signal_schwelle) = 46bdc677da (lot R après la revue M3, avant le lot S) — sous la clé
//  absente, « aus », « AN », « true », « ». AN : la carte repliée reste la même ; seul le brouillon signal_schwelle montre la
//  partie neuve (« Bitte warten … » : aucune lecture au rendu). DONNÉES INVENTÉES.
// ============================================================
import { ohneFristJahr } from "./_fristJahr1223.js";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { KARTE, cockpit, steuerung, regelKarte, SCHWELLE_ENTWURF } from "./_signal-schwelle-aus-render.js";
import { SIGNAL_SCHWELLE_SCHALTER } from "../zwillingSignalSchwelle.js";

const BASIS = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-signal-schwelle-1204-aus.json"), "utf8"));
const md5 = (s) => crypto.createHash("md5").update(ohneFristJahr(s)).digest("hex");
const R = { ...KARTE, "zwilling:rejeu_reglage_1203": "an" };
const AUS = [undefined, "aus", "AN", "true", ""];
const mitS = (k, w) => (w === undefined ? { ...k } : { ...k, [SIGNAL_SCHWELLE_SCHALTER]: w });

describe("lot S — AUS à l'octet", () => {
  it("Cockpit (Leitung, Büro) et Steuerung, lot R éteint : la base 35e5c3b641 — sous toute valeur de la clé S, « an » compris", () => {
    for (const w of [...AUS, "an"]) {
      expect(md5(cockpit(mitS(KARTE, w), "chefin")), String(w)).toBe(BASIS.cockpit_leitung);
      expect(md5(cockpit(mitS(KARTE, w), "verwaltung")), String(w)).toBe(BASIS.cockpit_verwaltung);
      expect(md5(steuerung(mitS(KARTE, w))), String(w)).toBe(BASIS.steuerung);
    }
  });
  it("lot R allumé, clé S absente / « aus » / « AN » / « true » / « » : la carte du lot R = 46bdc677da (repliée, ouverte, brouillon signal_schwelle)", async () => {
    for (const w of AUS) {
      expect(md5(cockpit(mitS(R, w), "chefin")), String(w)).toBe(BASIS.r_cockpit_leitung);
      expect(md5(await regelKarte(mitS(R, w))), String(w)).toBe(BASIS.r_karte);
      const h = await regelKarte(mitS(R, w), SCHWELLE_ENTWURF);
      expect(md5(h), String(w)).toBe(BASIS.r_karte_schwelle);
      expect(h).toContain('data-regel-nicht-verfuegbar="schwelle"');
      expect(h).not.toContain("data-schwelle");
    }
    expect(md5(cockpit(mitS(R, "an"), "verwaltung"))).toBe(BASIS.cockpit_verwaltung);   // hors Leitung : rien, même sous « an »
  });
  it("AN : la carte repliée et la carte ouverte (Frist) inchangées ; le brouillon signal_schwelle ouvre la partie neuve, sans lecture au rendu", async () => {
    const an = mitS(R, "an");
    expect(md5(cockpit(an, "chefin"))).toBe(BASIS.r_cockpit_leitung);
    expect(md5(await regelKarte(an))).toBe(BASIS.r_karte);   // le choix « Schwelle » n'apparaît qu'à l'ouverture de la liste
    const h = await regelKarte(an, SCHWELLE_ENTWURF);
    expect(md5(h)).not.toBe(BASIS.r_karte_schwelle);
    expect(h).toContain('data-schwelle="teil"');
    expect(h).toContain("data-schwelle-laedt");
    expect(h).not.toContain('data-regel-nicht-verfuegbar="schwelle"');
    expect(h).not.toMatch(/data-schwelle-ergebnis|data-schwelle-versionen/);
    // tout ce qui précède la partie neuve est la carte d'hier
    const vor = h.slice(0, h.indexOf('<div style="grid-column:1 / -1'));
    const alt = await regelKarte(mitS(R, undefined), SCHWELLE_ENTWURF);
    expect(vor.length).toBeGreaterThan(500);
    expect(alt.startsWith(vor)).toBe(true);
  });
});
