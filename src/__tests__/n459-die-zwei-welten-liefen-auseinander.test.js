// ============================================================
//  Wortlaut 221 : la clause que ce banc prouve (citation exacte pour la couverture de la loi, scripts/v10/loi).
//  n°459 (24.09.2026) — LES DEUX MONDES ONT DIVERGÉ, ET RIEN NE L'A EMPÊCHÉ.
//
//  MESURE, prise sur les mondes eux-mêmes ce jour-là :
//      14 h 12   production  index-B1m_uECL.js
//      15 h 46   staging     index-CHFQuPkj.js   (plusieurs heures de retard)
//  Un seul build sert pourtant les deux mondes depuis le 10.09. La cause n'est
//  pas technique, elle est ergonomique : `npm run deploy` ne publie que la
//  production, `npm run deploy:beide` publie les deux, les deux commandes
//  vivent côte à côte, et la courte finit toujours par être prise.
//
//  ORDRE DE LE PROPRIÉTAIRE le même jour, verbatim : « ca ne doit plus diverger ».
//
//  CE QUE CE BANC TIENT. La porte refuse sur un FAIT et jamais sur une
//  intention déclarée : soit le staging sert déjà le paquet qu'on s'apprête à
//  publier, prouvé par trois lectures concordantes, soit un témoin local frais
//  prouve que ce même build vient d'y partir. Sinon, refus, avec une seule
//  sortie de secours qui exige un motif écrit.
//
//  LES DEUX PIÈGES QUE CE BANC GARDE, tous deux mesurés le 24.09 :
//   · le bord de Cloudflare met des minutes à converger, donc une lecture
//     unique juste après une bascule légitime montre encore l'ancien paquet —
//     d'où le témoin local, et d'où les trois lectures ;
//   · un témoin écrit AVANT que wrangler rende la main mentirait si wrangler
//     tombait — d'où sa fraîcheur bornée et son paquet nommé.
// ============================================================
import { describe, it, expect } from "vitest";
import { entscheide, ZEUGE_FRIST_MS, LESUNGEN_NOETIG } from "../../scripts/lib/divergenz.mjs";

const JETZT = Date.parse("2026-09-24T15:46:00Z");
const NEU = "index-Neu7aBcD.js";
const ALT = "index-CHFQuPkj.js";

/** Le cas nu : on publie NEU, le staging est muet, aucun témoin. */
const lage = (x = {}) => entscheide({
  paket: NEU, zeuge: null, jetzt: JETZT, stagingLesungen: [], ...x,
});

describe("① le cas exact du 24.09 : le staging reste derrière", () => {
  it("refuse une publication de production qui laisserait le staging sur l'ancien paquet", () => {
    const r = lage({ stagingLesungen: [ALT, ALT, ALT] });
    expect(r.ok).toBe(false);
    expect(r.weg).toBe(null);
    expect(r.stagingPaket).toBe(ALT);
    expect(r.grund).toContain(ALT);
    expect(r.grund).toContain(NEU);
  });

  it("refuse aussi quand le staging est injoignable : on ne peut rien prouver", () => {
    const r = lage();
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/injoignable/);
  });
});

describe("② le témoin local — la seule chose qui survit au retard du bord", () => {
  it("laisse passer quand le témoin nomme CE build et qu'il est frais", () => {
    const r = lage({ zeuge: { paket: NEU, zeit: JETZT - 90 * 1000, commit: "79c73488" } });
    expect(r.ok).toBe(true);
    expect(r.weg).toBe("zeuge");
    expect(r.grund).toContain("90 s");
  });

  it("un témoin qui nomme un AUTRE paquet ne prouve rien", () => {
    const r = lage({ zeuge: { paket: ALT, zeit: JETZT - 60 * 1000 } });
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/AUTRE paquet/);
  });

  it("un témoin périmé ne prouve plus rien — entre-temps quelqu'un a pu publier", () => {
    const r = lage({ zeuge: { paket: NEU, zeit: JETZT - ZEUGE_FRIST_MS - 1000 } });
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/min, la limite est/);
  });

  it("un témoin daté dans le futur est refusé, pas cru", () => {
    const r = lage({ zeuge: { paket: NEU, zeit: JETZT + 5 * 60 * 1000 } });
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/futur/);
  });

  it("un témoin sans heure lisible est refusé", () => {
    const r = lage({ zeuge: { paket: NEU, zeit: "hier" } });
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/heure lisible/);
  });
});

describe("③ les trois lectures — une seule ne prouve rien", () => {
  it("trois lectures concordantes sur le MÊME paquet ouvrent la porte", () => {
    const r = lage({ stagingLesungen: Array(LESUNGEN_NOETIG).fill(NEU) });
    expect(r.ok).toBe(true);
    expect(r.weg).toBe("staging");
  });

  it("deux lectures ne suffisent pas, même concordantes", () => {
    const r = lage({ stagingLesungen: [NEU, NEU] });
    expect(r.ok).toBe(false);
    expect(r.stagingPaket).toBe(null);
  });

  it("trois lectures qui divergent disent que le bord converge encore, pas que c'est bon", () => {
    const r = lage({ stagingLesungen: [NEU, ALT, NEU] });
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/ne concordent pas/);
  });
});

describe("④ la sortie de secours n'est pas une porte ouverte", () => {
  it("un motif écrit laisse passer, et le motif est répété dans la raison", () => {
    const r = lage({ stagingLesungen: [ALT, ALT, ALT], motiv: "correctif urgent, staging suit dans l'heure" });
    expect(r.ok).toBe(true);
    expect(r.weg).toBe("motiv");
    expect(r.grund).toContain("correctif urgent");
    // Le journal doit dire CONTRE QUOI le motif a été écrit.
    expect(r.grund).toContain(ALT);
  });

  it("un motif vide ou fait d'espaces n'ouvre rien", () => {
    for (const motiv of ["", "   ", "\t\n"]) {
      const r = lage({ stagingLesungen: [ALT, ALT, ALT], motiv });
      expect(r.ok, JSON.stringify(motiv)).toBe(false);
    }
  });
});

describe("⑤ ce qu'on ne sait pas, on ne le laisse pas passer", () => {
  it("sans paquet lisible dans dist/, la porte refuse au lieu de supposer", () => {
    const r = entscheide({ paket: "", zeuge: { paket: "", zeit: JETZT }, jetzt: JETZT, stagingLesungen: [] });
    expect(r.ok).toBe(false);
    expect(r.grund).toMatch(/dist/);
  });

  it("le chemin « témoin » passe AVANT le chemin « lecture » : le bord n'a pas le dernier mot", () => {
    // Le staging sert encore l'ancien paquet — c'est normal, le bord converge.
    const r = lage({ zeuge: { paket: NEU, zeit: JETZT - 10 * 1000 }, stagingLesungen: [ALT, ALT, ALT] });
    expect(r.ok).toBe(true);
    expect(r.weg).toBe("zeuge");
  });
});
