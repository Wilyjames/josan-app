// ============================================================
//  HOTFIX « MEIN ZWILLING PREMIUM » (clé client ui:mein_zwilling_premium_1205) — AUS = LA PROD À L'OCTET.
//   ① l'écran MeinZwilling, rendu en HTML statique pour 9 états (3 profils de la scène, sans fonction, rien en cours,
//      Vertretung seule, une section, échec de lecture, Abläufe non lus, chargement), sous 5 cartes AUS (sans carte,
//      clé absente, « aus », « ein », carte illisible) : md5 = l'empreinte prise sur la prod 9a974c34a3 AVANT tout changement ;
//   ② la feuille : tout ce qui précède le bloc premium est la feuille de la prod, à l'octet (md5) ; le bloc ne déclare que
//      des sélecteurs .tb-mzp-* sous .tb-modul[data-design], et AUS ne rend aucune classe tb-mzp ;
//   ③ meinZwillingPremiumAn() : vrai seulement pour "an".
//  ZP_EMPREINTES=1 ZP_AUSGABE=<fichier> : écrit les empreintes (prises une fois, sur la prod, puis figées ci-dessous).
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import * as schalter from "../schalter.js";
import MeinZwilling from "../components/MeinZwilling.jsx";
import { TAGESBERICHT_CSS } from "../../../styles/tagesbericht.js";
import { ZUSTAENDE } from "./mein-zwilling-premium-daten.js";

afterEach(() => { schalterLeserSetzen(null); });
/* 24.12.2026 (zug 33) : deux textes de l'état vide ont changé (« Heute keine Funktion »), dits ici un par un ; tout le reste se compare comme avant, à l'octet. */
const worteVorher = (h) => h.replaceAll("Heute keine Funktion", "Heute nichts für dich").replaceAll("stehen hier ihre Schritte. Deine übrigen Aufgaben zeigt die Lage unter „Bei dir“.", "erscheint hier, was bei dir liegt.");
const md5 = (s) => createHash("md5").update(s).digest("hex");
const P = "ui:mein_zwilling_premium_1205";
const KARTEN_AUS = [["sans carte", null], ["clé absente", {}], ["aus", { [P]: "aus" }], ["ein", { [P]: "ein" }], ["illisible", "kaputt"]];
const setze = (k) => schalterLeserSetzen(k === null ? null : k === "kaputt" ? () => { throw new Error("kaputt"); } : () => ({ "tagesbericht:modul": "an", "zwilling:mein_zwilling_1205": "an", ...k }));
const rendu = (z) => renderToStaticMarkup(z === "laden" ? <MeinZwilling lesen={() => new Promise(() => {})} heute="2026-12-09" /> : <MeinZwilling start={ZUSTAENDE[z]} heute="2026-12-09" />);

// Empreintes prises sur la prod m3/train25-1205 @9a974c34a3 (avant tout changement), UTC = Berlin.
const EMPREINTES = {
  fuhrpark: "bceb1acd8aca82c039f68d1373d42cd5", material: "9c6ce369806bcfa2eb97fe8740184f7d", leer: "e96c4a4abc251001c4952d0fe4a52303", ruhe: "dc40e6aefffae5e7d3861ff35080e7a9", vertretung: "4b9501f47382f96673fa41add59e3e73",
  eins: "48971d990b8c4cb3ed7cbd68b9b8b324", fehler: "30e19330aa5abc9fd0ebe83ae360552c", schritteFehlen: "90a2967b9d4ccf09f223f323f266659a", laden: "432c01ffb03da4ab834f65f9a46da3de",
};
const FEUILLE_PROD = { md5: "19957521c805cb772bc6d93e657d0c06", laenge: 425237 };   // Z4 23.12.2026 : onze sélecteurs disent leur case (« :where(td,th) », « div[class] ») au lieu de « n'importe quoi » — rendu identique (15 écrans, 3 largeurs, 0 écart), la page n'est plus restylée en entier
const NOMS = Object.keys(EMPREINTES);

describe("① AUS : l'écran de la prod à l'octet", () => {
  if (process.env.ZP_EMPREINTES === "1") {
    it("empreintes", () => {
      setze(null);
      const e = Object.fromEntries(NOMS.map((n) => [n, md5(rendu(n))]));
      writeFileSync(process.env.ZP_AUSGABE, JSON.stringify({ e, feuille: { md5: md5(TAGESBERICHT_CSS), laenge: TAGESBERICHT_CSS.length } }));
    });
    return;
  }
  for (const [nk, k] of KARTEN_AUS) {
    it(`carte « ${nk} » : les ${NOMS.length} états`, () => {
      setze(k);
      expect(schalter.meinZwillingPremiumAn()).toBe(false);
      for (const n of NOMS) {
        const h = rendu(n);
        expect(md5(worteVorher(h)), n).toBe(EMPREINTES[n]);
        expect(h, n).not.toContain("tb-mzp");
        expect(h, n).not.toContain("data-premium");
      }
    });
  }
});

describe("② la feuille", () => {
  const MARQUE = "/* ====== Mein Zwilling premium";
  it("avant le bloc premium : la feuille de la prod à l'octet ; le bloc est le dernier", () => {
    const i = TAGESBERICHT_CSS.indexOf(MARQUE);
    expect(i).toBeGreaterThan(0);
    const avant = TAGESBERICHT_CSS.slice(0, i);
    expect(avant.length).toBe(FEUILLE_PROD.laenge);
    expect(md5(avant)).toBe(FEUILLE_PROD.md5);
  });
  it("le bloc ne déclare que des règles .tb-modul[data-design] … .tb-mzp-* (rien d'AUS, rien de commun)", () => {
    const bloc = TAGESBERICHT_CSS.slice(TAGESBERICHT_CSS.indexOf(MARQUE)).replace(/\/\*[\s\S]*?\*\//g, "").replace(/`;\s*$/, "");
    const regeln = bloc.split("}").map((r) => r.trim()).filter(Boolean);
    expect(regeln.length).toBeGreaterThan(20);
    for (const r of regeln) {
      const sel = r.slice(0, r.indexOf("{"));
      expect(sel.startsWith(".tb-modul[data-design]"), sel).toBe(true);
      expect(sel, sel).toMatch(/tb-mzp/);
    }
  });
});

describe("③ la clé", () => {
  it("vraie seulement pour « an »", () => {
    for (const [, k] of KARTEN_AUS) { setze(k); expect(schalter.meinZwillingPremiumAn()).toBe(false); }
    setze({ [P]: "an" });
    expect(schalter.meinZwillingPremiumAn()).toBe(true);
    expect(schalter.MEIN_ZWILLING_PREMIUM_SCHALTER).toBe(P);
  });
});
