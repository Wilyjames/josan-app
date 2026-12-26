// ============================================================
//  FEHLER 25 (30.10.2026) — « HIER IST NICHTS ZU ENTSCHEIDEN » SUR LA PAGE
//  QUI LISTE LA FILE.
//
//  MESURÉ SUR STAGING r363 (compte d'essai « Geschäftsführung », 1440 px,
//  écran `/entscheidungen`) : la bande « Josan denkt mit » écrivait « Hier ist
//  nichts zu entscheiden; in deiner Lage wartet etwas. (81) · Lage öffnen »,
//  et la MÊME page listait juste en dessous « Entscheidungen · Alle 434 ·
//  Kritisch 324 » avec ses cartes ouvertes. Deux phrases de la maison se
//  contredisaient sur un seul écran.
//
//  POURQUOI. `beifahrerFuer` ne garde pour CET écran que les tâches dont le
//  geste atterrit sur la vue affichée (`aktion.view === view`). Aucune règle
//  de la file ne vise `entscheidungen` — la file unique est l'écran qui les
//  MONTRE toutes, pas la cible d'un geste —, donc `hier` y est toujours vide
//  et la bande tombait sur `ANDERSWO`. La phrase est juste sur un écran
//  d'exploitation ; sur l'écran qui porte la file elle-même, elle est fausse.
//
//  CE QUE CE BANC TIENT :
//   ① l'écran mesuré : sur `entscheidungen`, la bande ne dit pas « hier
//     nichts » — elle se tait, comme sur l'écran du Kompass ;
//   ② rien n'est perdu : les comptes de la bande ne changent pas, et le
//     tiroir garde son chemin vers la Lage ;
//   ③ la phrase survit là où elle est VRAIE : sur un écran d'exploitation
//     (`cockpit`, `durchfuehrung`), elle reste, avec son compte et son geste ;
//   ④ la Lage se tait aussi quand le profil n'a pas le droit `lage` ;
//   ⑤ sur la page qui montre toute la file, la pastille compte toute la file.
//
//  LE MONDE EST INVENTÉ : aucune personne, aucun chantier réels.
//  AUCUNE ÉCRITURE, AUCUN RÉSEAU, AUCUN NAVIGATEUR.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import JosanBand from "../components/JosanBand.jsx";
import { beifahrerFuer, josanZahl, BEIFAHRER_GRUND } from "../../../lib/smart/beifahrer.js";
import { josanZahlHier } from "../../../lib/smart/tiroir.js";
import { ansichtenVon } from "../../../lib/roles.js";

const rendu = (props) => renderToStaticMarkup(createElement(JosanBand, props));

const JETZT = "2026-10-30T18:00:00.000Z";

/** Un monde LU qui porte de quoi remplir la file de la Geschäftsführung, et
 *  dont AUCUNE tâche ne vise la file unique : c'est le cas de staging. */
const WELT = {
  jetzt: JETZT,
  problemSchichten: [{ sid: "s1-erfunden", name: "Musterstadt Nord (erfunden)", baustelle: "Musterstadt Nord (erfunden)" }],
  einweisungFehlt: [{ sid: "s2-erfunden", baustelle: "Hanau Süd (erfunden)", tag: "2026-10-31", name: "M. Ohlsen (erfunden)" }],
};

const ERLAUBT = ansichtenVon("chefin");
const OPT = { jetzt: JETZT, aufschuebe: [], erlaubt: ERLAUBT };
const bande = (view, opt = OPT) => beifahrerFuer("chefin", view, WELT, opt);

describe("① l'écran mesuré : la file unique ne s'entend pas dire « hier nichts »", () => {
  it("le monde du banc est bien celui du défaut : la file a des tâches, aucune ne vise `entscheidungen`", () => {
    expect(ERLAUBT).toContain("entscheidungen");
    const alle = josanZahl("chefin", WELT, OPT);
    expect(alle.gelesen).toBe(true);
    expect(alle.zahl).toBeGreaterThan(0);
    expect(bande("entscheidungen").saetze).toEqual([]);
  });

  it("sur `entscheidungen`, la bande se tait — pas de raison « anderswo »", () => {
    const b = bande("entscheidungen");
    expect(b.gelesen).toBe(true);
    expect(b.grund).not.toBe(BEIFAHRER_GRUND.ANDERSWO);
    expect(b.grund).toBe(BEIFAHRER_GRUND.KOMPASS_HIER);
  });

  it("rendue, elle ne peint RIEN sur `entscheidungen` : ni la phrase, ni le compte, ni « Lage öffnen »", () => {
    const html = rendu({ beifahrer: bande("entscheidungen"), onLage: () => {} });
    expect(html).toBe("");
    expect(html).not.toContain('data-anker="josan-anderswo"');
    expect(html).not.toContain('data-anker="josan-anderswo-zahl"');
    expect(html).not.toContain("Hier ist nichts zu entscheiden"); expect(html).not.toContain("Wily hat hier gerade keinen Vorschlag");
  });
});

describe("② rien n'est perdu : les comptes restent, le chemin vers la Lage reste", () => {
  it("le compte « ailleurs » de la bande ne change pas sur la file unique", () => {
    const b = bande("entscheidungen");
    const alle = josanZahl("chefin", WELT, OPT);
    expect(b.anderswo).toBe(alle.zahl);
    expect(b.anderswo).toBeGreaterThan(0);
    expect(b.stumm).toBe(bande("cockpit").stumm);
  });
});

describe("③ la phrase survit là où elle est vraie", () => {
  for (const view of ["cockpit", "durchfuehrung"]) {
    it(`sur \`${view}\`, « in deiner Lage wartet etwas » reste, avec son compte et son geste`, () => {
      const b = bande(view);
      expect(b.grund).toBe(BEIFAHRER_GRUND.ANDERSWO);
      expect(b.anderswo).toBeGreaterThan(0);
      const html = rendu({ beifahrer: b, onLage: () => {} });
      expect(html).toContain('data-anker="josan-anderswo"');
      expect(html).toContain('data-anker="josan-anderswo-zahl"');
      expect(html).toContain("Wily hat hier gerade keinen Vorschlag");
    });
  }

  it("aucun autre écran de ce profil ne devient muet : seules la file unique et le Kompass se taisent", () => {
    const stumm = ERLAUBT.filter((v) => bande(v).grund === BEIFAHRER_GRUND.KOMPASS_HIER);
    expect(stumm.sort()).toEqual(["entscheidungen", "lage"]);
  });
});

describe("④ la Lage se tait, même sans le droit `lage`", () => {
  it("avec le droit : c'est elle qui porte le Kompass", () => {
    expect(bande("lage").grund).toBe(BEIFAHRER_GRUND.KOMPASS_HIER);
  });
  it("sans le droit : la Lage ne dit pas pour autant « hier nichts »", () => {
    const ohne = { ...OPT, erlaubt: ERLAUBT.filter((v) => v !== "lage") };
    const b = bande("lage", ohne);
    expect(b.grund).toBe(BEIFAHRER_GRUND.KOMPASS_HIER);
    expect(rendu({ beifahrer: b, onLage: () => {} })).toBe("");
  });
});

describe("⑤ la pastille de la page qui montre toute la file", () => {
  it("compte toute la file, comme sur l'écran du Kompass — pas zéro", () => {
    const z = josanZahlHier("chefin", "entscheidungen", WELT, OPT);
    const alle = josanZahl("chefin", WELT, OPT);
    expect(z.gelesen).toBe(true);
    expect(z.zahl).toBe(alle.zahl);
    expect(z.zahl).toBeGreaterThan(0);
  });
  it("un écran d'exploitation continue de compter CET écran, et « ailleurs » à part", () => {
    const z = josanZahlHier("chefin", "cockpit", WELT, OPT);
    const alle = josanZahl("chefin", WELT, OPT);
    expect(z.zahl + z.anderswo).toBe(alle.zahl);
  });
});
