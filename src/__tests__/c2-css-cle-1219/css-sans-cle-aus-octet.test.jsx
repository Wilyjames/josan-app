// ============================================================
//  I154n · C2-SEUL-CSS-CLE (19.12.2026) — recensement « CSS du compte 2 sans clé » (règle C1 07:11Z) : banc de la branche.
//  Toutes les clés AUS (carte vide), le CSS que rendent les écrans V2 partagés est celui de la PROD 0cfa530676, à l'octet :
//   ① feuilles partagées : V2E_CSS, V2E_ECHT_CSS (ansicht/stil.js) et V2Z_CSS (zwilling/stil.js) = empreintes sha256 de la prod
//      (C1 9f027c75d4 a sorti F12/F17 de V2E_CSS ; cff1236f3d est déjà en prod) ;
//   ② V2Stil rend une seule <style>, la feuille V2E ; ZugangC1Stil ne rend rien ;
//   ③ CSS local des écrans du compte 2 (C2-MAQUETTE daf4a057a9, bd9505b61d, 1f6d900660 ; C2-SEUL-ZEITBAND 940368998b) :
//      chaque écran n'est monté que sous SA clé c2 (Pilot, Pilot je Profil, Choix, Zeit, Nutzen) → clé AUS, aucun nœud,
//      aucune <style> : l'élément hôte rendu tel quel.
//  Le reste de F12 (lage/stil.js, V2LageVoll.jsx : fichiers du compte 1) : patch
//  docs/plan-1217/compte2/besoins/I154n/lage-f12/ (banc lage-f12-aus-octet.test.jsx dans le patch).
//  Rapport : docs/plan-1217/compte2/audit/CSS-SANS-CLE.md. Rejoué en UTC et Europe/Berlin.
// ============================================================
import crypto from "node:crypto";
import { describe, it, expect, afterEach, vi } from "vitest";
// Règle C1 07:44Z / COORD2 08:17Z : banc sous paie-garde.wache.mjs. data/backendFlag.js → lib/roles.js importe un module de paie :
// remplacé ici par un double vide (fabrique vi.mock, le fichier n'est jamais ouvert). Aucun profil de paie n'est en jeu dans ce banc.
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: () => [] }));
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ lohnEntscheideQuelle: () => {} }));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { V2E_CSS, V2E_ECHT_CSS } from "../../modules/v2/ansicht/stil.js";
import { V2Z_CSS } from "../../modules/v2/ansicht/zwilling/stil.js";
import { V2Stil } from "../../modules/v2/ansicht/Teile.jsx";
import { ZugangC1Stil } from "../../modules/v2/ansicht/zugangc1/ZugangC1Stil.jsx";
import { V2PilotTor } from "../../modules/v2/ansicht/pilot/pilotHost.jsx";
import { ProfilPilotTor } from "../../modules/v2/ansicht/pilotprofil/ProfilPilot.jsx";
import { mitChoix } from "../../modules/v2/ansicht/choix/Choix.jsx";
import { v2ZeitDazu } from "../../modules/v2/ansicht/zeit/V2ZeitBand.jsx";
import { nutzenDazu } from "../../modules/v2/ansicht/nutzen/V2Nutzen.jsx";

const sha = (s) => crypto.createHash("sha256").update(s).digest("hex");
// Empreintes lues sur la prod 0cfa530676 (git show 0cfa530676:<fichier>, export importé tel quel).
const PROD = {
  V2E_CSS: "90785aab3bb257339a8da69b54607212cd421c8eda78fa1ad61e5c29c5a60253",
  V2E_ECHT_CSS: "7e6e57998864d96b67b93b53aa8afa38d4dbbea1b6aeca7671d7dac628bf6661",   // fusion prod → essai (SELBST 19.12) : la feuille de la prod 7f05e7c1a7 (R2 R-3 : span.v2e-id et .v2e style cachés, données réelles seulement) ; avant : 8658c91d89…
  V2Z_CSS: "4696db26b7d28af2c8e0fd996e01e523d4badca30617ffc31cd4e1eecf8a8ff8",
};
const aus = () => { _readFromFuerBank({}); schalterLeserSetzen(() => ({})); };
afterEach(() => { _readFromFuerBank({}); schalterLeserSetzen(null); });

describe("I154n · CSS du compte 2, toutes clés AUS = prod à l'octet", () => {
  it("① feuilles partagées = prod 0cfa530676 (sha256)", () => {
    expect({ V2E_CSS: sha(V2E_CSS), V2E_ECHT_CSS: sha(V2E_ECHT_CSS), V2Z_CSS: sha(V2Z_CSS) }).toEqual(PROD);
  });
  it("② V2Stil = une seule feuille V2E ; ZugangC1Stil ne rend rien", () => {
    aus();
    expect(r(h(V2Stil))).toBe(r(h("style", null, V2E_CSS)));
    expect(r(h(ZugangC1Stil))).toBe("");
  });
  it("③ écrans c2 à CSS local : clé AUS → rien de monté, aucune <style>", () => {
    aus();
    expect(r(h(V2PilotTor))).toBe("");
    expect(r(h(ProfilPilotTor))).toBe("");
    const el = h("section", { "data-hote": "" }, "Hôte");
    expect(mitChoix(el)).toBe(el);
    expect(v2ZeitDazu(el)).toBe(el);
    expect(nutzenDazu(el)).toBe(el);
    expect(r(h("div", null, mitChoix(el), v2ZeitDazu(el), nutzenDazu(el)))).not.toContain("<style");
  });
});
