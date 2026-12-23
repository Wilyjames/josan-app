// ============================================================
//  M10-C5 (04.12.2026) — clé ln:versand_text_1204 (D-C3-9). AUS (absente, « aus », autre valeur) = l'écran LN-Versand
//  d'hier À L'OCTET : md5 des rendus serveur (Verlauf d'un projet et Standard, chefin et lnb) contre la prod
//  24e94a47d2 (empreinte dans fixtures/ln-versand-text-1204-aus.json). M40-CI (04.12) : reprise sur la prod 24e94a47d2 (train17 a
//  posé la refonte M12 de LnVersandSchirm.jsx) ; preuve : rendu AUS de la tête = rendu de la prod nue, octet pour octet (sonde).
//  Hier (base ecb654f141, C5_FIXTURE_SCHREIBEN=1) : « …|chefin » 1f00a50d…. Assertions inchangées.
//  M40-CB (05.12) : empreinte reprise une troisième fois, sur la prod 36f731e830 (train 18 : M12 change la carte, lnv-meldung +
//  hint du Grund) ; preuve D15 : rendu AUS de la tête = rendu de la prod nue, octet pour octet, 3 cas × 4 formes, UTC = Berlin
//  (sonde hors dépôt, rapport C-bis). Sur 24e94a47d2 : « …|chefin » 3eb14660…. Assertions inchangées.
//  AN : le champ « Text für diesen Versand » apparaît, et l'appel senden porte le texte. Données inventées.
// ============================================================
import fs from "node:fs";
import crypto from "node:crypto";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";

const Z = vi.hoisted(() => ({ n: 0, plan: {} }));
vi.mock("react", async (orig) => {
  const R = await orig();
  return { ...R, useState: (init) => { Z.n += 1; const v = Z.plan[Z.n]; return R.useState(v !== undefined ? v : init); } };
});
// P5 23.12 : la carte « Stand des Versands » (sans clé) est mise à part ; TOUT LE RESTE de l'écran garde l'empreinte d'origine, non réécrite. Son banc : p5-lage-1223.
vi.mock("../LnVersandLage.jsx", () => ({ default: () => null }));
import LnVersandSchirm from "../LnVersandSchirm.jsx";
import { versandTextFeld } from "../lnVersandText.js";

const FIX = "src/modules/projekte/lnVersand/__tests__/fixtures/ln-versand-text-1204-aus.json";
const PF = { id: "erfunden-e990000010", titel: "BS TEST Probe", pnr: "E990000010", ln_modus: "infrago_buero", ln_buchstabe: "X" };
const DATEN = { absender: [{ id: 1, adresse: "z1@example.com", testmail_status: "ok", abwesend: false, aktiv: true }], einstellungen: [],
  versand: [], versandLn: [], eingang: [], verlauf: [], verpasst: [] };
const rendu = (scope, drole) => { Z.n = 0; Z.plan = { 1: "verlauf", 2: scope, 3: DATEN };
  return renderToStaticMarkup(<LnVersandSchirm projekte={[PF]} drole={drole} akteur="buero-erfunden" />); };
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const faelle = () => Object.fromEntries([[PF.id, "chefin"], [PF.id, "lnb"], ["*", "chefin"]].map(([sc, r]) => [`${sc}|${r}`, md5(rendu(sc, r))]));

beforeEach(() => { Z.n = 0; Z.plan = {}; });
afterEach(() => _readFromFuerBank(null));

describe("ln:versand_text_1204 — AUS à l'octet", () => {
  it("empreinte de la base (écrite seulement avec C5_FIXTURE_SCHREIBEN=1)", () => {
    if (process.env.C5_FIXTURE_SCHREIBEN === "1") { fs.mkdirSync(FIX.replace(/\/[^/]+$/, ""), { recursive: true }); fs.writeFileSync(FIX, JSON.stringify(faelle(), null, 1) + "\n"); }
    expect(fs.existsSync(FIX)).toBe(true);
  });
  for (const wert of [undefined, "aus", "true", ""]) {
    it(`clé ${wert === undefined ? "absente" : JSON.stringify(wert)} : md5 = base`, () => {
      _readFromFuerBank(wert === undefined ? {} : { "ln:versand_text_1204": wert });
      expect(faelle()).toEqual(JSON.parse(fs.readFileSync(FIX, "utf8")));
    });
  }
  it("contre-épreuve AN : le rendu change (champ « Text für diesen Versand »)", () => {
    _readFromFuerBank({ "ln:versand_text_1204": "an" });
    const h = rendu(PF.id, "chefin");
    expect(h).toContain("ln-versand.text-dieser-versand");
    expect(faelle()).not.toEqual(JSON.parse(fs.readFileSync(FIX, "utf8")));
  });
  it("AUS : aucun texte transmis ; AN : le texte rempli est transmis, un texte vide ne l'est pas", () => {
    expect(versandTextFeld("Hallo", false)).toBeUndefined();
    expect(versandTextFeld("Hallo", true)).toBe("Hallo");
    expect(versandTextFeld("   ", true)).toBeUndefined();
  });
});
