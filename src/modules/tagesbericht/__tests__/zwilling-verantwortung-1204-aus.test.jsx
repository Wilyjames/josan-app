// ============================================================
//  ZWILLING · LOT T17 « verantwortliche Funktion je Ablauf » (M10-A13, 04.12 ; clé zwilling:eskalation_verantwortung_1204) —
//  AUS À L'OCTET, rendu serveur, VRAI React. Les empreintes md5 (fixtures/zwilling-verantwortung-1204-aus.json) ont été prises
//  sur la BASE du lot (4138fecc75 = prod ecb654f141 + lot G2), NetzCockpit.jsx de la base, AVANT le montage du lot. Scènes : le
//  Cockpit Leitung / Büro, clé G2 absente puis « an ». Paires base ↔ branche sous chaque forme d'AUS (clé absente, « aus »,
//  « AN », « true », « »). Sous « an » : contre-épreuve (seul le Cockpit Leitung avec G2 « an » change : la carte repliée).
//  Écrire l'empreinte (UNE fois, NetzCockpit.jsx de la base posé) : VERANTWORTUNG_FIXTURE_SCHREIBEN=1. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { SZENEN, KARTE_LR } from "./_eskalation-aus-render.js";
import { ohneErstenFall } from "./_erster-fall-1224.js";

const G2 = "zwilling:eskalation_1204";
const CLE = "zwilling:eskalation_verantwortung_1204";
const DATEI = path.join(process.cwd(), "src/modules/tagesbericht/__tests__/fixtures/zwilling-verantwortung-1204-aus.json");
const md5 = (h) => crypto.createHash("md5").update(h).digest("hex");
const AUS = [undefined, "aus", "AN", "true", ""];
const karte = (g2, w) => { const k = { ...KARTE_LR }; if (g2 !== undefined) k[G2] = g2; if (w !== undefined) k[CLE] = w; return k; };
const alle = (w) => Object.fromEntries([undefined, "an"].flatMap((g2) => ["chefin", "verwaltung"].map((d) =>
  [`cockpit_${d}_g2_${g2 || "absent"}`, SZENEN.cockpit(karte(g2, w), d)])));

describe("zwilling:eskalation_verantwortung_1204 — AUS = la base 4138fecc75 à l'octet", () => {
  if (process.env.VERANTWORTUNG_FIXTURE_SCHREIBEN === "1") {
    it("ÉCRIT l'empreinte de la base (une fois, NetzCockpit.jsx de la base posé)", () => {
      const szenen = Object.fromEntries(Object.entries(alle(undefined)).map(([n, x]) => [n, { md5: md5(x), laenge: x.length }]));
      fs.writeFileSync(DATEI, `${JSON.stringify({ _zweck: "Empreintes md5 du rendu serveur (vrai React) du Cockpit prises sur la BASE 4138fecc75 (prod ecb654f141 + lot G2), NetzCockpit.jsx de la base, avant le montage du lot T17 ; lots L et R allumés.", basis: "4138fecc75", szenen }, null, 1)}\n`);
      expect(Object.keys(szenen).length).toBe(4);
    });
    return;
  }
  const BASIS = JSON.parse(fs.readFileSync(DATEI, "utf8"));
  it("empreinte prise sur la base", () => {
    expect(BASIS.basis).toBe("4138fecc75");
    expect(Object.keys(alle(undefined))).toEqual(Object.keys(BASIS.szenen));
  });
  it("clé absente / « aus » / « AN » / « true » / « » : chaque scène = la base (md5 et longueur)", () => {
    for (const w of AUS) for (const [n, x] of Object.entries(alle(w))) expect({ md5: md5(ohneErstenFall(x)), laenge: ohneErstenFall(x).length }, `${n} ${String(w)}`).toEqual(BASIS.szenen[n]);
  });
  it("« an » : sans G2, ou pour le Büro, la base ; Leitung + G2 « an » : la carte (repliée) s'ajoute — contre-épreuve", () => {
    const h = alle("an");
    for (const n of ["cockpit_chefin_g2_absent", "cockpit_verwaltung_g2_absent", "cockpit_verwaltung_g2_an"]) expect(md5(ohneErstenFall(h[n])), n).toBe(BASIS.szenen[n].md5);
    expect(md5(ohneErstenFall(h.cockpit_chefin_g2_an))).not.toBe(BASIS.szenen.cockpit_chefin_g2_an.md5);
    expect(h.cockpit_chefin_g2_an).toContain("eskalation-verantwortung");
    expect(h.cockpit_chefin_g2_an).not.toContain("data-verantwortung-ergebnis");   // repliée : rien lu, rien calculé
  });
});
