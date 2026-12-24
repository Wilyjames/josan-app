// ============================================================
//  C2-VSK (I150k, compte 2, 19.12.2026) · fix:v2_inverse_sicht_1219 (AUS) — fiche docs/schalter/fix-v2-inverse-sicht-1219.md.
//  Défaut trouvé par le banc vraies données §6.3 (scène MA) : sous le Vergleich, « Ziel suchen · echter Plan » (simulation sur
//  le plan de toute l'entreprise) était monté pour le Mitarbeiter, juste après « Keine Berechtigung für den Wochenplan ».
//  ① AUS (absente, « aus », « AN », true) = octet : 8 profils × monde réel / rien lu × echte_daten AN / AUS, contre les
//    empreintes de la TÊTE (ref/vergleich-tete-a5f889b827.json, prises avant le correctif) ;
//  ② AN : Mitarbeiter, profil sans droit plan (disposition dans la table standard), sans profil → aucun « Ziel suchen », aucun Einsatz, aucune heure de l'entreprise ;
//  ③ AN : chefin / einsatzleiter / master / statistiker / projektmanager (droit plan) → le même HTML qu'AUS.
//  Scène : ./_scene.jsx, copie de _buehne.jsx (vrais écrans, appStandMelden, setRechteZeilen(standardZeilen())). Aucun fichier de paie.
// ============================================================
import { nameVorher } from "../wily-1224/_nameVorher.js";   // WILY-1224 : l'empreinte d'avant se prend avec l'ancien nom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { zeigen, aufraeumen, karte } from "./_scene.jsx";   // scène locale (copie vérifiée de _buehne.jsx)
import { V2_INVERSE_SICHT, v2InverseSichtAn } from "../../modules/v2/ansicht/inverse/reelSchalter.js";
import { weltA } from "./faelle-a.js";

const REF = JSON.parse(fs.readFileSync(path.join(__dirname, "ref/vergleich-tete-a5f889b827.json"), "utf8"));
const sha = (s) => createHash("sha256").update(nameVorher(s)).digest("hex");
const PROFILE = ["chefin", "einsatzleiter", "mitarbeiter", "master", "disposition", "projektmanager", "statistiker", ""];
const K = karte(true);   // la carte de la scène (objet de _scene.jsx) : la clé y est posée / retirée ici
const setzen = (v) => { if (v === undefined) delete K[V2_INVERSE_SICHT]; else K[V2_INVERSE_SICHT] = v; karte(true); };
const bild = (profil, welt, an) => zeigen("vergleich", welt === "welt" ? weltA() : null, { heute: "2026-12-15", profil, an });

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-15T09:00:00Z")); });
afterEach(() => { setzen(undefined); vi.useRealTimers(); aufraeumen(); });

describe("fix:v2_inverse_sicht_1219 · ① AUS = octet (empreintes de la tête)", () => {
  for (const v of [undefined, "aus", "AN", true]) {
    it(`clé ${v === undefined ? "absente" : JSON.stringify(v)} : 64 rendus identiques à la tête`, () => {
      setzen(v);
      expect(v2InverseSichtAn()).toBe(false);
      const ab = [];
      for (const p of PROFILE) for (const w of ["welt", "leer"]) for (const an of [true, false]) {
        const k = `${p || "ohne"}|${w}|${an ? "echt" : "kopie"}`;
        if (sha(bild(p, w, an).html) !== REF[k]) ab.push(k);
      }
      expect(Object.keys(REF).length).toBe(32);
      expect(ab).toEqual([]);
    });
  }
});

describe("fix:v2_inverse_sicht_1219 · ② AN : pas de simulation de l'entreprise sans droit plan", () => {
  it("la tête montre bien le défaut au Mitarbeiter (clé AUS) — le banc mord", () => {
    const t = bild("mitarbeiter", "welt", true).text;
    expect(t).toContain("Keine Berechtigung für den Wochenplan");
    expect(t).toContain("Ziel suchen · echter Plan");
  });
  for (const p of ["mitarbeiter", "", "disposition"]) {
    it(`profil ${p || "(aucun)"} : aucun « Ziel suchen », aucun Einsatz, aucune heure`, () => {
      setzen("an");
      expect(v2InverseSichtAn()).toBe(true);
      const { text, html } = bild(p, "welt", true);
      expect(text, p).toMatch(/Keine Berechtigung für den Wochenplan|Rechte nicht gelesen/);   // l'hôte refusait déjà le plan
      expect(text, p).not.toContain("Ziel suchen");
      expect(text, p).not.toMatch(/KW\d\d-\d{4}\||\d+ Std\. möglich|Vorschlag ins Mandat/);
      expect(html.includes("data-v2-kopie"), p).toBe(false);
    });
  }
});

describe("fix:v2_inverse_sicht_1219 · ③ AN : avec le droit plan, rien ne change", () => {
  for (const p of ["chefin", "einsatzleiter", "master", "statistiker", "projektmanager"]) {
    it(`profil ${p} : même HTML qu'AUS (monde réel, echte_daten AN et AUS)`, () => {
      for (const an of [true, false]) {
        setzen("an");
        const a = bild(p, "welt", an).html;
        setzen(undefined);
        expect(sha(a), `${p} ${an}`).toBe(REF[`${p}|welt|${an ? "echt" : "kopie"}`]);
        if (an) expect(bild(p, "welt", true).text, p).toContain("Ziel suchen · echter Plan");
      }
    });
  }
});
