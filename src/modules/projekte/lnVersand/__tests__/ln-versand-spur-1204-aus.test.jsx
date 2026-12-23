// ============================================================
//  M10-C5 (04.12.2026) — clé CLIENT ln:versand_spur_1204 (D-C3-8, réponse de la propriétaire : « montrer à l'écran
//  Verlauf l'adresse d'envoi et le message-id »). AUS (absente, « aus », autre valeur) = l'onglet Verlauf d'hier À L'OCTET :
//  md5 des rendus serveur (3 envois, chefin et lnb, un projet et Standard) contre la prod 24e94a47d2
//  (fixtures/ln-versand-spur-1204-aus.json). M40-CI (04.12) : empreinte reprise sur la prod 24e94a47d2 (train17 a posé la
//  refonte M12 de LnVersandSchirm.jsx) ; preuve : rendu AUS de la tête = rendu de la prod nue, octet pour octet (sonde, 3 cas).
//  Hier (base ecb654f141) : « …|chefin » fe4f3bb9…. Assertions inchangées. AN : adresse + message-id.
//  M40-CB (05.12) : empreinte reprise une troisième fois, sur la prod 36f731e830 (train 18 : M12 change la carte, lnv-meldung +
//  hint du Grund) ; preuve D15 : rendu AUS de la tête = rendu de la prod nue, octet pour octet, 3 cas × 4 formes, UTC = Berlin
//  (sonde hors dépôt, rapport C-bis). Sur 24e94a47d2 : « …|chefin » 230336c3…. Assertions inchangées.
//  Données inventées (@example.com).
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

const FIX = "src/modules/projekte/lnVersand/__tests__/fixtures/ln-versand-spur-1204-aus.json";
const PF = { id: "erfunden-e990000010", titel: "BS TEST Probe", pnr: "E990000010", ln_modus: "infrago_buero", ln_buchstabe: "X" };
const zeile = (id, mehr) => ({ id, projekt_key: PF.id, periode_schluessel: "2026-W51", periode_von: "2026-12-14", periode_bis: "2026-12-20", art: "termin",
  grund: null, absender: "z1@example.com", empfaenger_anzahl: 3, status: "gesendet", fehler: null, angelegt_am: "2026-12-21T07:03:00Z",
  gesendet_am: "2026-12-21T07:03:05Z", versuche: 1, internet_message_id: `<probe-${id}@example.com>`, ...mehr });
const DATEN = { absender: [{ id: 1, adresse: "z1@example.com", testmail_status: "ok", abwesend: false, aktiv: true }], einstellungen: [],
  versand: [zeile(9, { status: "fehler", fehler: "403:ErrorAccessDenied", gesendet_am: null, absender: "z2@example.com", internet_message_id: null }),
    zeile(8, { art: "erneut", grund: "Kunde bittet um erneute Zusendung" }), zeile(7, {})],
  versandLn: [7, 8, 9].map((v) => ({ versand_id: v, dok_id: "lnx1", version: 1, nummer: "X-2026-0001" })),
  eingang: [], verlauf: [], verpasst: [] };
const rendu = (scope, drole) => { Z.n = 0; Z.plan = { 1: "verlauf", 2: scope, 3: DATEN };
  return renderToStaticMarkup(<LnVersandSchirm projekte={[PF]} drole={drole} akteur="buero-erfunden" />); };
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const faelle = () => Object.fromEntries([[PF.id, "chefin"], [PF.id, "lnb"], ["*", "chefin"]].map(([sc, r]) => [`${sc}|${r}`, md5(rendu(sc, r))]));
const zeilen = (html) => html.split('data-anker="ln-versand.verlauf"').slice(1).map((x) => x.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "));

beforeEach(() => { Z.n = 0; Z.plan = {}; });
afterEach(() => _readFromFuerBank(null));

describe("ln:versand_spur_1204 — AUS à l'octet", () => {
  it("l'empreinte de la base existe", () => { expect(fs.existsSync(FIX)).toBe(true); });
  for (const wert of [undefined, "aus", "true", ""]) {
    it(`clé ${wert === undefined ? "absente" : JSON.stringify(wert)} : md5 = base`, () => {
      _readFromFuerBank(wert === undefined ? {} : { "ln:versand_spur_1204": wert });
      expect(faelle()).toEqual(JSON.parse(fs.readFileSync(FIX, "utf8")));
    });
  }
});

describe("ln:versand_spur_1204 AN — D-C3-8", () => {
  it("chaque envoi dit de quelle boîte il est parti et son message-id (l'échec : l'adresse seule)", () => {
    _readFromFuerBank({ "ln:versand_spur_1204": "an" });
    const z = zeilen(rendu(PF.id, "chefin"));
    expect(z[0]).toContain("von z2@example.com");
    expect(z[0]).not.toContain("Message-ID");
    expect(z[1]).toContain("von z1@example.com · Message-ID &lt;probe-8@example.com&gt;");
    expect(z[2]).toContain("probe-7@example.com");
    expect(faelle()).not.toEqual(JSON.parse(fs.readFileSync(FIX, "utf8")));
  });
  it("le message-id est lu avec l'envoi (lnVersandDaten.js)", () => {
    const daten = fs.readFileSync("src/modules/projekte/lnVersand/lnVersandDaten.js", "utf8");
    expect(/from\("ln_mail_versand"\)\.select\("[^"]*internet_message_id/.test(daten)).toBe(true);
  });
});
