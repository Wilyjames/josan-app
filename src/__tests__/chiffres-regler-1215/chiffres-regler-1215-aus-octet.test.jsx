// ============================================================
//  REPRISE 15.12.2026 — hotfix:chiffres_regler_1215 : clé AUS = l'app d'aujourd'hui, À L'OCTET.
//  Les écrans touchés, rendus avec la carte de la prod du 15.12 (clé absente) et ses deux autres formes AUS (« aus »,
//  « ja ») : la carte de l'autopilote, la vue du Cockpit (cockpitSicht), la Selbstständigkeit (SelbstWahl, vorschauSatz,
//  katalogSatz), l'onglet Autonomie premium, l'Übersicht premium.
//  Le relevé de référence `fixtures/aus-cea39e9d30.json` a été écrit par CE fichier exécuté sur cea39e9d30 (la prod,
//  REGLER_DUMP=<fichier>) ; ici, on exige l'égalité octet pour octet. DONNÉES INVENTÉES (welt.js).
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as SK from "../../lib/schalterKarte.js";
import { KEY, SELBST, HEUTE, AUTONOMIE, AUTONOMIE_GEMESSEN, STUFE5, MATRIX, AUTOPILOT } from "./welt.js";

const S5 = { wert: null };
vi.mock("../../modules/zwillingRegler/stufe5/useStufe5.js", async (orig) => ({ ...(await orig()), useStufe5: () => S5.wert }));

const { default: AutopilotKarte } = await import("../../modules/tagesbericht/components/AutopilotKarte.jsx");
const { cockpitSicht } = await import("../../modules/tagesbericht/netzCockpit.js");
const { default: SelbstWahl } = await import("../../modules/zwillingRegler/selbst/SelbstWahl.jsx");
const { vorschauSatz } = await import("../../modules/zwillingRegler/selbst/selbst.js");
const { katalogSatz } = await import("../../lib/lesbarZahlen1215.js");
const { default: AutonomiePremium } = await import("../../modules/zwillingRegler/reglerPremium/AutonomiePremium.jsx");
const { UebersichtPremium } = await import("../../modules/zwillingRegler/reglerPremium/UebersichtVerlaufPremium.jsx");

export const PROD = JSON.parse(readFileSync(new URL("./fixtures/carte-prod-1215.json", import.meta.url), "utf8"));
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
const R = (C, p) => renderToStaticMarkup(createElement(C, p));
const s5 = () => ({ P5: null, holen: async () => {}, je: Object.fromEntries(STUFE5.zeilen.map((z) => [z.id, z])), darfSetzen: true, darfZurueck: true });

/** Le Cockpit d'un monde inventé : 3 Vorschläge en Einspruch, 1 Lohn, 2 pas du moteur en Einspruch (hors liste). */
export function cockpitWelt(n = 13) {
  const id = (i) => `0000000${i}-0000-4000-8000-00000000000${i}`;
  const vorschlaege = [1, 2, 3, 4].map((i) => ({ id: id(i), nr: 1, tun: "melden", stufe: 1, anlass: "Tankbeleg fehlt (erfunden)", quelle: null, draht_id: null, ablauf_id: "tankbeleg", erstellt_am: "2026-12-15T08:00:00Z" }));
  const automatik = { ...HEUTE(n), mensch: [{ id: id(1), grund: "einspruch" }, { id: id(2), grund: "einspruch" }, { id: id(3), grund: "einspruch" }, { id: id(4), grund: "lohn" }], menschlich: [], einspruch: 2 };
  return { laufend: [], vorschlaege, leitung: { offen: [], entschieden: [], testmodus: false }, echt: { echt: true, alles: true, automatisch: true }, versionen: null, heute: "2026-12-15", automatik };
}

function releve() {
  const out = {};
  S5.wert = null;
  for (const a of [AUTOPILOT, { ...AUTOPILOT, automatisch: 0, warten: 0, einspruch: 0, stunden: null }, { ...AUTOPILOT, warten_einspruch: 53, warten: 65 }]) out[`autopilot-${a.automatisch}-${a.warten}-${a.warten_einspruch ?? "x"}`] = R(AutopilotKarte, { autopilot: a });
  const sicht = cockpitSicht(cockpitWelt());
  out.cockpit = JSON.stringify({ zahlen: sicht.zahlen, autopilot: sicht.autopilot, warten: sicht.warten.map((k) => k.autopilotGrund || "") });
  for (const v of SELBST.vorschau) {
    out[`vorschau-${v.stufe}`] = vorschauSatz(v);
    out[`vorschau-heute-${v.stufe}`] = vorschauSatz(v, HEUTE(13));
    for (const [n, a] of [["16", HEUTE(16)], ["0", HEUTE(0)], ["undef", undefined], ["fehler", { fehler: "x" }]]) out[`katalog-${v.stufe}-${n}`] = katalogSatz(v, a);
  }
  out.selbst = R(SelbstWahl, { start: SELBST, heuteStart: HEUTE(16) });
  out.selbstOhneHeute = R(SelbstWahl, { start: SELBST, heuteStart: null });
  out.selbstStufe3 = R(SelbstWahl, { start: { ...SELBST, global: 3 }, heuteStart: HEUTE(16) });
  for (const [n, d] of [["leer", AUTONOMIE], ["gemessen", AUTONOMIE_GEMESSEN]]) {
    S5.wert = null;
    out[`autonomie-${n}`] = R(AutonomiePremium, { P: {}, melden: () => {}, start: d });
    S5.wert = s5();
    out[`autonomie-${n}-s5`] = R(AutonomiePremium, { P: {}, melden: () => {}, start: d });
  }
  S5.wert = null;
  out.uebersicht = R(UebersichtPremium, { daten: { matrix: MATRIX } });
  return out;
}

describe("clé AUS : les écrans touchés sont ceux de cea39e9d30 (la prod), à l'octet", () => {
  for (const [name, k] of [["absente", PROD], ["aus", { ...PROD, [KEY]: "aus" }], ["ja", { ...PROD, [KEY]: "ja" }]]) {
    it(`clé ${name}`, () => {
      karte(k);
      const r = releve();
      if (process.env.REGLER_DUMP) { writeFileSync(process.env.REGLER_DUMP, JSON.stringify(r, null, 1)); return; }
      const ref = new URL("./fixtures/aus-cea39e9d30.json", import.meta.url);
      expect(existsSync(ref)).toBe(true);
      const base = JSON.parse(readFileSync(ref, "utf8"));
      expect(Object.keys(r).sort()).toEqual(Object.keys(base).sort());
      for (const key of Object.keys(base)) expect(r[key], key).toBe(base[key]);
    });
  }
});
