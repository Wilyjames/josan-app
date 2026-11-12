// M2.chef-serveur-2 · 12.11.2026 — décision M2 (b) : `kraftstoff:geld_einsatzleitung_maske` ne s'allume qu'EN PAIRE
// avec `kasten_kraftstoff_betrag` = "ein". Preuve locale, sans navigateur, profil par profil (les 15 profils Dispo de
// roles.js) : avec les DEUX clés, l'Einsatzleitung ne lit plus aucun € Kraftstoff sur les écrans qu'elle atteint
// (cadre Kraftstoff du Wochenplan = les vraies lignes d'App.jsx l.11089 ; Fuhrpark = kfGeld.js), et les profils
// qui voient les montants les gardent. La clé masque SEULE : le cadre additionne des montants absents (le défaut que
// la paire évite). Le côté serveur a son banc : m2-s-flotte/s-flotte-03-einsatzleitung-kraftstoff-geld-pglite.
import { describe, it, expect, vi, beforeEach } from "vitest";

const welt = vi.hoisted(() => ({ karte: {} }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (k) => welt.karte[k] === "an" }));

import { APP, zeileNr, jsxAusfuehren, textVon } from "../u-app2-1111/_app.js";
import { euro } from "../../lib/format.js";
import { betragFormat, postfachBetraegeSichtbar } from "../../modules/dateien/postfachGeld.js";
import { kfGeldMaske } from "../../modules/fuhrpark/kfGeld.js";
import { DISPO_ALLOW, istProfil, ansichtenVon } from "../../lib/roles.js";

const PROFILE = Object.keys(DISPO_ALLOW).filter((d) => istProfil(d)).sort();
const BEIDE = { kasten_kraftstoff_betrag: "ein", "kraftstoff:geld_einsatzleitung_maske": "an" };
const NUR_MASKE = { "kraftstoff:geld_einsatzleitung_maske": "an" };

/** Le cadre « ⛽ Kraftstoff & Tankbelege » d'App.jsx, exécuté tel quel. `ohneGeld` = la part que le serveur rend à
 *  l'Einsatzleitung sous la clé masque (montants retirés : la somme du cadre tombe à 0). */
async function kasten(drole, karte, { ohneGeld = false } = {}) {
  const zLeer = zeileNr("const leer=!kf.anfragen.length&&!tbs.length");
  const zDiv = zeileNr('<div className="k2-fuel">');
  let zEnde = zDiv;
  while (!APP[zEnde].includes("</div>);})()}")) zEnde++;
  const rumpf = APP.slice(zDiv, zEnde + 1).join("\n").replace(/\}\)\(\)\}\s*$/, "");
  const baum = await jsxAusfuehren(`(()=>{${APP[zLeer]}\n${rumpf}})()`, {
    kf: { anfragen: [{}], km: 220, hatLiter: true, liter: 17.6, betrag: ohneGeld ? 0 : 87.4 },
    tbs: [{ belegId: "b1", maName: "Fahrer Eins", note: "Bank", belegBetrag: ohneGeld ? undefined : 64.9 }],
    pauschalAnteil: ohneGeld ? 0 : 12.5, pauschal: { anzahlBaustellen: 3 },
    tt: (x) => x, euro, drole, betragFormat, kastenKarte: () => karte,
  });
  return textVon(baum);
}

beforeEach(() => { welt.karte = {}; });

describe("M2 · paire kasten_kraftstoff_betrag + kraftstoff:geld_einsatzleitung_maske — 15 profils", () => {
  it("⓪ l'Einsatzleitung n'a pas la vue « fuel » (ni Leitstand, ni KraftstoffView, ni FuelSec)", () => {
    expect(PROFILE).toContain("einsatzleiter");
    expect(PROFILE.length).toBe(15);
    expect(ansichtenVon("einsatzleiter")).not.toContain("fuel");
  });
  it.each(PROFILE)("① les DEUX clés, profil %s : Einsatzleitung sans €, profils avec la vue des montants inchangés", async (d) => {
    welt.karte = BEIDE;
    const ohneGeld = d === "einsatzleiter";   // le serveur ne retire les montants qu'à elle
    const t = await kasten(d, BEIDE, { ohneGeld });
    if (postfachBetraegeSichtbar(d)) {
      expect(t).toContain("87,40 €");
      expect(kfGeldMaske(d)).toBe(false);
    } else {
      expect(t).not.toContain("€");
      expect(t).toContain("•••");
      expect(kfGeldMaske(d)).toBe(true);
    }
    if (d === "einsatzleiter") { expect(t).not.toContain("€"); expect(t).not.toContain("0,00"); }
  });
  it("② la clé masque SEULE (défaut que la paire évite) : le cadre montre « 0,00 € » à l'Einsatzleitung", async () => {
    welt.karte = NUR_MASKE;
    const t = await kasten("einsatzleiter", NUR_MASKE, { ohneGeld: true });
    expect(t).toContain("0,00 €");
  });
  it("③ les deux clés absentes (AUS) : l'écran d'aujourd'hui pour tous", async () => {
    for (const d of PROFILE) {
      const t = await kasten(d, {});
      expect(t).toContain("87,40 €");
      expect(kfGeldMaske(d)).toBe(false);
    }
  });
});
