// ============================================================
//  HOTFIX 05.12 « Digitaler Zwilling » (clé ui:ressort_zwilling_1205) — CLÉ AUS = L'ÉCRAN D'HIER, À L'OCTET.
//  Les empreintes sha256 ci-dessous ont été prises par CE banc sur la base 9e6fed5808 (prod train19), AVANT le hotfix,
//  avec ces mêmes doubles et la démo de la maison (noms et uuid inventés). Sur la branche, chaque carte est rejouée
//  SANS la clé et avec la clé à « aus » : mêmes octets.
//  Ce qui est photographié, par carte de clés :
//   · le rendu de « Tagesberichte · Team » sans la bande (ligne de titre + rangée d'onglets de l'écran), onglet Cockpit ;
//   · ce que l'écran annonce à la bande du Ressort (useModulBandMelden : Bereiche, ordre, titres, sous-titres, segs,
//     zentrale titel/satz), onglet Cockpit ;
//   · le menu peint (tagesberichtNav) pour un compte qui a les deux vues.
// ============================================================
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";   // M13 décision 139 : + beforeAll, afterAll
import { createHash } from "node:crypto";
import { writeFileSync } from "node:fs";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false, band: null }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()),
  useModulBandMelden: (view, daten) => { D.band = { view, daten }; }, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: von ? D.speicher.team({ von, bis }) : null, laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen } from "../demo.js";
import { tagesberichtNav, TAGESBERICHT_ANSICHT, TEAM_ANSICHT, STAND_ANSICHT } from "../schalter.js";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";

const sha = (x) => createHash("sha256").update(x).digest("hex");
const HEUTE = "2026-11-25";
const Z = "ui:ressort_zwilling_1205";
const M = { "tagesbericht:modul": "an" };
const REITER_KEYS = ["erinnerung", "lernen", "vertretung", "ziele", "auftrag", "ablauf"];
const alle = (mitDesign) => Object.fromEntries([["tagesbericht:modul", "an"], ...(mitDesign ? [["tagesbericht:design", "an"]] : []),
  ...REITER_KEYS.map((k) => ["tagesbericht:" + k, "an"])]);
export const KARTEN = {
  "ohne Karte": null,
  "Modul": M,
  "Modul + design": { ...M, "tagesbericht:design": "an" },
  "alle Reiter": alle(false),
  "alle Reiter + design": alle(true),
  "Modul + vertretung": { ...M, "tagesbericht:vertretung": "an" },
};

function messen(karte) {
  schalterLeserSetzen(karte === null ? null : () => karte);
  D.speicher = demoSpeicherErstellen();
  const qc = new QueryClient();
  D.bandAn = false; D.band = null;
  const html = renderToStaticMarkup(<QueryClientProvider client={qc}><TagesberichteTeam heute={HEUTE} start="cockpit" /></QueryClientProvider>);
  const band = D.band ? JSON.stringify({ view: D.band.view, bereiche: D.band.daten.bereiche, aktiv: D.band.daten.aktiv, zentrale: D.band.daten.zentrale }) : "";
  const nav = JSON.stringify(tagesberichtNav([["START", [["start", "Start", "i"]]], ["KONTO", [["konto", "Mein Konto", "i"]]]],
    [TAGESBERICHT_ANSICHT, TEAM_ANSICHT, STAND_ANSICHT], "doc"));
  schalterLeserSetzen(null);
  return { html: sha(html), band: sha(band), nav: sha(nav) };
}

// Prises sur 9e6fed5808 par ce banc (R17_DRUCK=1), sans la clé (elle n'existait pas).
const EMPREINTE = {
  "ohne Karte": { html: "1befd137f6da2516acd978aff925718e4b09c06901b5eab58916f131c1d12004",
    band: "021b5e34ff3ea54e5e12db04bd4bc61fa82a3411378ba4e90da5d57436af8acc",
    nav: "2769c3422c8c12524f8e5b040cdb4ec26898eddc90a0d36c48836c7d5d8b0dbb" },
  "Modul": { html: "1befd137f6da2516acd978aff925718e4b09c06901b5eab58916f131c1d12004",
    band: "021b5e34ff3ea54e5e12db04bd4bc61fa82a3411378ba4e90da5d57436af8acc",
    nav: "4a2f9265a6d9bbcd88a2c0e4738451e3104fa0fb6994576752940b13a86ff5f4" },
  "Modul + design": { html: "0c9e9bd5f8bbfc80c5d2a835cdd63932e6012cdaef552650815d880efbda6a21",
    band: "35920cd5bf969d657936fcd64c03ba71adb55f0c90ce41f6cc773322a6641b60",
    nav: "4a2f9265a6d9bbcd88a2c0e4738451e3104fa0fb6994576752940b13a86ff5f4" },
  "alle Reiter": { html: "710e4c6b94f3ec1fdddfe5f4f6b3d5576513c3a8a2e1d7c0e8a873ff2f639e2c",
    band: "729d6ea3035bbf01fb096738f4471232ef0e1267079f7e023c2b48600005f1b2",
    nav: "db9a7ed65ab58322869993f00a6bc9c1083fc9b5f7b98d78e2f88d4d393308fb" },
  "alle Reiter + design": { html: "d108bdf85c119daa0aefc4f63c2e4eda7da656a1f73977182a917550f67357ab",
    band: "4de7fc087ed9e233cb4486e16756a98929368469e670376f8dc6bcf1a9462d8c",
    nav: "4a2f9265a6d9bbcd88a2c0e4738451e3104fa0fb6994576752940b13a86ff5f4" },
  "Modul + vertretung": { html: "615af28eac4d34173a5085d4b27aa32880ba23df3cedac349fbe6bdf5a94a32d",
    band: "fc8e23b113f286c4bf1cf35a0f69846af88f67a73bb26d04812fb9d06de29069",
    nav: "4a2f9265a6d9bbcd88a2c0e4738451e3104fa0fb6994576752940b13a86ff5f4" },
};

// M13 (06.12) décision 139 : les empreintes ont été prises le 05.12 (jour de Berlin) et le rendu lit l'horloge (vert du 05.12
// 00:30 au 05.12 23:30, rouge le 04.12, le 06.12 et après). L'horloge du banc est FIGÉE au 05.12 12:00 Berlin (Date simulée).
const JETZT = "2026-12-05T11:00:00.000Z";   // M13 décision 139
describe("hotfix Digitaler Zwilling · clé AUS = l'écran d'hier à l'octet", () => {
  beforeAll(() => {   // M13 décision 139 : horloge figée + garde
    vi.useFakeTimers({ toFake: ["Date"], now: new Date(JETZT), shouldAdvanceTime: true });
    expect(new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" }), "horloge du banc figée au 05.12 (Berlin)").toBe("2026-12-05");
  });
  afterAll(() => { vi.useRealTimers(); });   // M13 décision 139
  if (process.env.R17_DRUCK === "1") {
    it("impression des empreintes (base)", () => {
      const out = {};
      for (const [n, k] of Object.entries(KARTEN)) out[n] = messen(k);
      writeFileSync(process.env.R17_DATEI, JSON.stringify(out, null, 2));
    });
    return;
  }
  for (const [n, k] of Object.entries(KARTEN)) {
    for (const [wie, z] of [["clé absente", undefined], ["clé « aus »", "aus"], ["clé « AN » mal écrite (« ein »)", "ein"]]) {
      it(`${n} · ${wie} : rendu, bande et menu d'hier`, () => {
        const karte = z === undefined ? k : { ...(k || {}), [Z]: z };
        expect(messen(karte)).toEqual(EMPREINTE[n]);
      });
    }
  }
});
