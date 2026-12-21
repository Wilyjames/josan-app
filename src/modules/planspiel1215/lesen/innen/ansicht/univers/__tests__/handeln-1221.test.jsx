// C2-INTERIEURS-COMPLETS · 21.12.2026 — banc de « In der App erledigen » (clé fix:planspiel_innen_handeln_1221).
// AUS : la fiche d'hier à l'octet (toEqual sur le HTML). AN (paquet 1, W2) : sur la fiche d'un objet LU, les gestes du concept
// ouverts pour CET objet, chacun vers le vrai écran de l'app ; ses Abläufe ; « nicht gelesen » si le modèle ne les a pas ;
// jamais de geste pour un objet hors de tout Ablauf . Données inventées et neutres (_nurBildFaelle.js).
import React from "react";
import { afterEach, describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../../../lib/schalterKarte.js";
import { HANDELN_SCHALTER, HANDELN_DOMAENEN, handelnAn, handelnFuer, baustelleAblaufId, NG } from "../../../../../../../lib/fixPlanspielInnenHandeln1221.js";
import { universModell } from "../universModell.js";
import { UniversSeite } from "../UniversAnsicht.jsx";
import { ALLE } from "./_nurBildFaelle.js";

afterEach(() => schalterLeserSetzen(null));
const karte = (m) => schalterLeserSetzen(() => m);
const props = (innen, titel) => ({ innen, pfad: [{ titel: "Stadt", ziel: "stadt" }, { titel }], onZiel: () => {}, onZurueck: () => {}, nacht: true, thema: "dunkel", aktionen: null,
  ablaufZiel: (id) => `ablauf:${id}` });
const fiche = (F, I, item) => renderToStaticMarkup(<UniversSeite modell={universModell(I, { domaene: F.domaene, alle: true })} {...props(I, F.titel)} nurBild wahl={{ art: "objekt", item }} onWahl={() => {}} ficheZu={() => {}} />);
const objekte = (F, I) => universModell(I, { domaene: F.domaene, alle: true }).gruppen.flatMap((g) => g.objekte);
const W2 = ALLE.filter((F) => HANDELN_DOMAENEN.includes(F.domaene));

describe("la clé", () => {
  it("AN seulement pour « an » et un intérieur servi ; toute erreur = AUS", () => {
    for (const m of [{}, { [HANDELN_SCHALTER]: "aus" }, { [HANDELN_SCHALTER]: true }, { [HANDELN_SCHALTER]: "ein" }]) expect(handelnAn("kraftstoff", { schalter: (k) => m[k] === "an" || (m[k] === true ? "x" : false) })).toBe(false);
    expect(handelnAn("kraftstoff", { schalter: (k) => k === HANDELN_SCHALTER })).toBe(true);
    expect(handelnAn("quartiere", { schalter: () => true })).toBe(false);
    expect(handelnAn("kraftstoff", { schalter: () => { throw new Error("x"); } })).toBe(false);
    expect(W2.map((F) => F.domaene).every((d) => HANDELN_DOMAENEN.includes(d))).toBe(true);
    for (const d of ["kraftstoff", "fuhrpark", "material", "unterkunft", "baustelle", "wochenplan", "berichte", "antraege", "finanzen", "kommunikation", "verwaltung", "qm", "signale", "zwilling", "profil"]) expect(HANDELN_DOMAENEN).toContain(d);
  });
});

describe("AUS : la fiche d'hier, à l'octet", () => {
  for (const F of ALLE) {
    it(F.titel, () => {
      const I = F.lesen(F.voll());
      karte({}); const ref = objekte(F, I).map((item) => fiche(F, I, item));
      for (const m of [{ [HANDELN_SCHALTER]: "aus" }, { [HANDELN_SCHALTER]: "ein" }, null]) {
        karte(m);
        expect(objekte(F, I).map((item) => fiche(F, I, item))).toEqual(ref);
      }
      for (const s of ref) expect(s.includes("In der App erledigen")).toBe(false);
    });
  }
});

describe("AN : les gestes de CET objet, vers le vrai écran", () => {
  for (const F of W2) {
    it(F.titel, () => {
      karte({ [HANDELN_SCHALTER]: "an" });
      const I = F.lesen(F.voll());
      let mitGeste = 0;
      for (const item of objekte(F, I)) {
        const s = fiche(F, I, item);
        expect(s).toContain("In der App erledigen");
        const oid = F.domaene === "baustelle" ? baustelleAblaufId(I, item.o.id) : item.o.id;
        const H = handelnFuer(I, oid);
        if (Array.isArray(H.gesten) && H.gesten.length) {
          mitGeste++;
          for (const g of H.gesten) { expect(g.link.startsWith("/")).toBe(true); expect(s).toContain(`href="${g.link.replace(/&/g, "&amp;")}"`); }
          // un geste n'appartient qu'aux objets que le lecteur a mis dans l'Ablauf qui le porte
          const inAblauf = I.ablaeufe.filter((a) => Array.isArray(a.objekte) && a.objekte.includes(oid));
          expect(inAblauf.length).toBeGreaterThan(0);
        } else {
          expect(s).toContain("gerade kein Schritt offen");
        }
        const ab = s.indexOf('<section class="pu-handeln"'), teil = s.slice(ab, s.indexOf("</section>", ab));
        expect(teil).not.toMatch(/<select/i);
        expect(teil.replace(/\b1px/g, "")).not.toMatch(/\d+px/);
      }
      if (F.domaene === "kraftstoff") expect(mitGeste).toBeGreaterThan(0);
    });
  }
  it("Kraftstoff : un Beleg eingereicht → « prüfen » dans l'écran Kraftstoff ; une Anfrage déjà freigegeben sans Ablauf → aucun geste", () => {
    karte({ [HANDELN_SCHALTER]: "an" });
    const F = W2.find((x) => x.domaene === "kraftstoff");
    const I = F.lesen(F.voll());
    const b = handelnFuer(I, "beleg:a4");
    expect(b.ablaeufe.map((a) => a.name)).toEqual(["Tankbeleg prüfen (Leitstand)"]);
    expect(b.gesten.length).toBeGreaterThan(0);
    expect(b.gesten.every((g) => /fuel/.test(decodeURIComponent(g.link)))).toBe(true);
    expect(handelnFuer(I, "anfrage:a4")).toEqual({ ablaeufe: [], gesten: [] });
  });
});

describe("rien d'inventé", () => {
  it("modèle sans gestes ni Abläufe lus → « nicht gelesen », jamais 0 ni ✓", () => {
    karte({ [HANDELN_SCHALTER]: "an" });
    const F = W2[0];
    const I = { ...F.lesen(F.voll()), gesten: NG, ablaeufe: NG };
    expect(handelnFuer(I, "x")).toEqual({ ablaeufe: NG, gesten: NG });
    const s = fiche(F, I, objekte(F, I)[0]);
    expect(s).toContain("Schritte: nicht gelesen.");
    expect(s).toContain("Abläufe: nicht gelesen.");
  });
  it("un lien qui n'est pas une adresse de l'app : jamais montré ; un même geste : une fois", () => {
    const I = { domaene: "kraftstoff", ablaeufe: [{ ablaufId: "a", name: "A", objekte: ["p"] }],
      gesten: [{ gesteId: "g1", titel: "Anderes", link: "/?ort=%2Ffuel", fuer: ["p"] }, { gesteId: "g2", titel: "Prüfen", link: "nicht gelesen", fuer: ["o"] },
        { gesteId: "g3", titel: "Prüfen", link: "/?ort=%2Ffuel", fuer: ["o"] }, { gesteId: "g4", titel: "Prüfen", link: "/?ort=%2Ffuel", fuer: ["o"] }] };
    expect(handelnFuer(I, "o")).toEqual({ ablaeufe: [], gesten: [{ titel: "Prüfen", link: "/?ort=%2Ffuel" }] });
  });
});
