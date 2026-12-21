// ============================================================
//  REPRISE 15.12.2026 — hotfix:rest_1215 : clé AUS = l'app d'aujourd'hui, À L'OCTET.
//  Les écrans touchés, rendus avec la carte de la prod (gt2, clé absente) et ses deux autres formes AUS (« aus », « ja ») :
//  Übersicht (digzwLage), VerbrauchWoche (table, Rest, alerte), la carte de l'autopilote, « Vorhersage gegen Ist ».
//  Le relevé de référence `fixtures/aus-44cd4f079a.json` a été écrit par CE fichier exécuté sur la prod 44cd4f079a
//  (REST_DUMP=<fichier>) ; ici, on exige l'égalité octet pour octet. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as SK from "../../lib/schalterKarte.js";

const ZEILEN = { wochen: null };
vi.mock("../../modules/kraftstoff/hooks.js", async (orig) => ({ ...(await orig()), useVerbrauchsWochen: () => ({ wochen: ZEILEN.wochen, laedt: !ZEILEN.wochen, fehler: false, regeln: null }) }));

const { uebersichtLage } = await import("../../modules/tagesbericht/digzwLage.js");
const { default: VerbrauchWoche, VerbrauchAlarm, RestSchaetzung } = await import("../../modules/kraftstoff/components/VerbrauchWoche.jsx");
const { default: AutopilotKarte } = await import("../../modules/tagesbericht/components/AutopilotKarte.jsx");
const { VorhersageIstPanel } = await import("../../modules/zwillingRegler/verhalten/DiagnoseZwilling.jsx");

const PROD = JSON.parse(readFileSync(new URL("./fixtures/carte-prod-gt2-plus5.json", import.meta.url), "utf8"));
const KEY = "hotfix:rest_1215";
const karte = (k) => { _readFromFuerBank(k); SK.schalterLeserSetzen(() => k); };
const R = (C, p) => renderToStaticMarkup(createElement(C, p));

const tage = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13"];
const tagZeilen = tage.map((d, i) => ({ datumIso: d, fahrten: i < 2 ? 1 : 0, offen: i === 1 ? 1 : 0, km: 0, liter: 0, eur: i === 0 ? 20 : i === 1 ? null : 0 }));
const zeile = (name, extra) => ({ maId: name, name, verbrauch: null, tage: tagZeilen, ausgezahlt: 90, ohnePlan: false, ohneAuto: 0, rest: null, restOhneBeleg: [], ueberSchwelle: false, ausserhalb: { materialabholung: 0, werkstatt: 0, buero: 0, sonstiges: 0, summe: 0 }, ...extra });
const VOLL = zeile("Testperson A (erfunden)", { schaetzung: { fahrten: 4, offen: 0, vollstaendig: true, eur: 80, km: 320, liter: 24, grund: "" }, restSchaetzung: -10, abweichungPz: 22.5, ueberSchwelle: true });
const HALB = zeile("Testperson B (erfunden)", { schaetzung: { fahrten: 3, offen: 1, vollstaendig: false, eur: 30, km: 120, liter: 9, grund: "" }, restSchaetzung: null, abweichungPz: null });
const LEER = zeile("Testperson C (erfunden)", { schaetzung: { fahrten: 0, offen: 0, vollstaendig: true, eur: 0, km: 0, liter: 0, grund: "" }, restSchaetzung: null, abweichungPz: null, ohnePlan: true });
const WEEKS = [{ tag: "KW50 (erfunden)", monday: "2026-12-07", blocks: [] }, { tag: "KW51 (erfunden)", monday: "2026-12-14", blocks: [] }];
const HEUTE = [{ profil_id: "p-a", name: "Testperson A (erfunden)", abgegeben: true }, { profil_id: "p-b", name: "Testperson B (erfunden)", abgegeben: false }];

function releve() {
  const out = {};
  for (const [n, g] of [["g1", { soll: 40, erfasst: 32, offen: 8, heuteOffen: 2, quote: 0.8 }], ["g2", { soll: 40, erfasst: 38, offen: 2, heuteOffen: 2, quote: 0.95 }], ["g3", { soll: 4, erfasst: 4, offen: 0, heuteOffen: 0, quote: 1 }], ["g0", null]]) {
    out[`uebersicht-${n}`] = JSON.stringify(uebersichtLage({ heute: HEUTE, gesehen: new Set(["p-a"]), gesamt: g, periode: "KW 51", ungedeckt: null, fristen: 2 }));
  }
  ZEILEN.wochen = [{ weekTag: "KW50 (erfunden)", tage, schwelle: 15, zeilen: [VOLL, HALB, LEER] }];
  out.woche = R(VerbrauchWoche, { lt: { anfragen: [] }, weeks: WEEKS });
  out.alarm = R(VerbrauchAlarm, { weeks: WEEKS, onOeffnen: () => {} });
  ZEILEN.wochen = null;
  out.wocheLaedt = R(VerbrauchWoche, { lt: { anfragen: [] }, weeks: WEEKS });
  for (const z of [VOLL, HALB, LEER]) out[`rest-${z.name}`] = R(RestSchaetzung, { z });
  for (const a of [{ automatisch: 2, warten: 1, einspruch: 1, stunden: 24 }, { automatisch: 0, warten: 0, einspruch: 0, stunden: null }]) out[`autopilot-${a.automatisch}`] = R(AutopilotKarte, { autopilot: a });
  out.vorhersage = R(VorhersageIstPanel, { heute: "2026-12-15", quellen: { vorhersagen: [], weeks: [] } });
  return out;
}

describe("clé AUS : les écrans touchés sont ceux de la prod 44cd4f079a, à l'octet", () => {
  for (const [name, k] of [["absente", PROD], ["aus", { ...PROD, [KEY]: "aus" }], ["ja", { ...PROD, [KEY]: "ja" }]]) {
    it(`clé ${name}`, () => {
      karte(k);
      const r = releve();
      if (process.env.REST_DUMP) { writeFileSync(process.env.REST_DUMP, JSON.stringify(r, null, 1)); return; }
      const ref = new URL("./fixtures/aus-44cd4f079a.json", import.meta.url);
      expect(existsSync(ref)).toBe(true);
      const base = JSON.parse(readFileSync(ref, "utf8"));
      expect(Object.keys(r).sort()).toEqual(Object.keys(base).sort());
      for (const key of Object.keys(base)) expect(r[key], key).toBe(base[key]);
    });
  }
});
