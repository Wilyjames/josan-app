// ADAPT-JUMEAU-2 (16.12) — banc du lot 6 : l'App Mitarbeiter, « Mein Zwilling » (tiroir d'hier et Premium), clé
// concept:jumeau_ablaeufe_1216 (livrée AUS). Données du catalogue tiré du code ; aucune personne, aucun montant, aucune paie.
//  ⑱ AUS : maKatalog null ; le tiroir (deux rendus) au caractère près, avec et sans la clé (rien n'est chargé au rendu) ;
//  ⑲ AN : les pas « mitarbeiter » du catalogue (168 ; 252 depuis la pose 1217, 535 Abläufe ; 246 depuis C8 K4 : les 6 pas « Tagesbericht schreiben » sont au bureau ; « Notifications: Senden » (247 au zug44) était un faux pas du scan, une ligne citée avait bougé — recompté pas par pas ci-dessous), groupés par Ablauf, jamais un pas d'un autre profil ; SIGNALE seulement
//     sous les deux clés ; le rendu : allemand, aucun <select>, ancres neuves, aucun mot de paie.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { JUMEAU_SCHALTER } from "../../../lib/zwilling/katalogTor.js";
import { motorId } from "../../../lib/zwilling/motorId1217.js";   // C8 (17.12) : la porte rend l'id moteur (≤ 40) d'un id long du code
import { maKatalog } from "../raccord7/maJumeau.js";
import { MaJumeauTeile, MA_JUMEAU_SCHALTER, useMaJumeau } from "../raccord7/MaJumeauTeil.jsx";
import { MaTiroir } from "../raccord7/MaZwilling.jsx";
import { MaTiroirPremium } from "../premium/MaZwillingPremium.jsx";

const NEU = JSON.parse(readFileSync(new URL("../../planspiel1215/lesen/ablaeufeV2_1216.gen.json", import.meta.url), "utf8"));
const AN = { [JUMEAU_SCHALTER]: "an" };
const AN_SIG = { ...AN, "concept:signale_v2_1216": "an" };
const karte = (k) => schalterLeserSetzen(() => k);
afterEach(() => schalterLeserSetzen(null));
const S = { schicht: [], aufgaben: [{ id: "a1", titel: "Stundenzettel abgeben", zustand: "offen", am: "ma" }], betrifft: [], laedt: false, nichtLesbar: [] };
const tiroir = () => [r(h(MaTiroir, { s: S, naechste: null, onZu: () => {} })), r(h(MaTiroirPremium, { s: S, naechste: null, onZu: () => {} }))];

describe("⑱ AUS : le tiroir d'hier", () => {
  it("la clé lue ici est celle de la porte ; maKatalog AUS = null", () => {
    expect(MA_JUMEAU_SCHALTER).toBe(JUMEAU_SCHALTER);
    for (const k of [{}, { [JUMEAU_SCHALTER]: "aus" }, { [JUMEAU_SCHALTER]: true }]) expect(maKatalog(k)).toBe(null);
  });
  it("les deux rendus du tiroir, au caractère près, avec ou sans la clé (le catalogue n'est chargé qu'après le rendu, clé AN)", () => {
    karte({}); const a = tiroir();
    karte(AN); const b = tiroir();
    expect(b).toEqual(a);
    expect(a.join("")).not.toMatch(/app-schritte|zwilling\.ma-tiroir\.signale/);
    karte({}); let got = "x";
    function Sonde() { got = useMaJumeau(); return null; }
    r(h(Sonde)); expect(got).toBe(null);
  });
});

describe("⑲ AN : ce que le catalogue confie au Mitarbeiter", () => {
  it("les 246 pas « mitarbeiter », par Ablauf, rien d'un autre profil ; signaux seulement sous les deux clés", () => {
    const k = maKatalog(AN);
    const soll = NEU.ablaeufe.map((a) => [motorId(a.id), a.schritte.filter((s) => s.profil === "mitarbeiter").map((s) => s.titel)]).filter(([, x]) => x.length);
    expect(k.gesten.map((g) => [g.id, g.schritte])).toEqual(soll);
    expect(k.gesten.reduce((n, g) => n + g.schritte.length, 0)).toBe(246);
    expect(k.signale).toBe(null);
    const ks = maKatalog(AN_SIG);
    expect(ks.signale.length).toBeGreaterThan(0);
    expect(ks.gesten).toEqual(k.gesten);
  });
  it("le rendu (d'hier et Premium) : allemand, ancres neuves, aucun <select>, aucun mot de paie", () => {
    const k = maKatalog(AN_SIG);
    for (const html of [r(h(MaJumeauTeile, { k })), r(h(MaJumeauTeile, { k, premium: true }))]) {
      expect(html).toContain('data-anker="zwilling.ma-tiroir.app-schritte"');
      expect(html).toContain('data-anker="zwilling.ma-tiroir.signale"');
      expect(html).toContain("In der App erledigst du");
      expect(html).toContain("Darüber wirst du benachrichtigt");
      expect(html).not.toMatch(/<select|Lohn|Brutto|€/);
      expect(html).not.toMatch(/\d+px/);
    }
    expect(r(h(MaJumeauTeile, { k: null }))).toBe("");
  });
});
