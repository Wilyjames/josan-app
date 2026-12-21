// ============================================================
//  Design lot 7 · R1 du k97p : clé tagesbericht:design ABSENTE, les autres clés de la prod allumées (modul,
//  erinnerung, datenschutz_angaben, vertretung, uebergabe) PLUS ziele et zielgespraech : Team › Ziele, Team ›
//  Vertretung et Team › Cockpit rendent les MÊMES octets que le code servi 2ba55f6e91 (empreintes mesurées là,
//  avec ce même fichier, D7_AUFNEHMEN=…). Le rendu de l'onglet Vertretung ne doit pas ajouter d'emplacement
//  d'enfant (sinon les useId de Ziele bougent).
//  Aucune personne réelle : la démo de la maison (noms inventés, uuid inventés).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { appendFileSync } from "node:fs";

const D = vi.hoisted(() => ({ speicher: null }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => false }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useAuskunft: (jahr) => ({ auskunft: D.speicher.auskunft(jahr), laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  useHinweisAngaben: ({ an = true } = {}) => ({ angaben: an ? D.speicher.hinweisAngabenLesen() : null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen } from "../demo.js";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";

const sha = (x) => createHash("sha256").update(x).digest("hex");
const HEUTE = "2026-11-25";
const JETZT = new Date("2026-11-25T10:00:00Z");
const KARTE = {
  "tagesbericht:modul": "an", "tagesbericht:erinnerung": "an", "tagesbericht:datenschutz_angaben": "an",
  "tagesbericht:vertretung": "an", "tagesbericht:uebergabe": "an", "tagesbericht:ziele": "an", "tagesbericht:zielgespraech": "an",
};
const FAELLE = ["ziele", "vertretung", "cockpit"];

// mesurées sur 2ba55f6e91 (code servi en prod au 26.11), même fichier, même démo, même jour
const EMPREINTE = {
  ziele: "6c7730bf4116f42c2a1c4fb23dff7fd28da1e87a79a913e1ba7ea6a471b1d7fc",   // DSGVO2 (28.11) : Hindernis-Tafel retirée de l'affichage (ordre de la propriétaire) — remesurée
  vertretung: "6b6fad162345e47a6590b504b9fd7c93296bcd407f0cd4a5366673efb5472663",
  cockpit: "567605dd5564d99f9a52801be00929934c0afb10a26d219828aee31dececc1ae",
};

describe("design 7 · R1 : clé design ABSENTE, Team (ziele, vertretung, cockpit) = les octets de 2ba55f6e91", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ } });
  afterEach(() => { vi.useRealTimers(); schalterLeserSetzen(null); });

  it("mêmes empreintes que le code servi", () => {
    schalterLeserSetzen(() => KARTE);
    const ist = {};
    for (const f of FAELLE) {
      D.speicher = demoSpeicherErstellen({ heute: HEUTE });
      ist[f] = sha(renderToStaticMarkup(<TagesberichteTeam heute={HEUTE} start={f} />));
    }
    if (process.env.D7_AUFNEHMEN) { appendFileSync(process.env.D7_AUFNEHMEN, JSON.stringify(ist) + "\n"); return; }
    expect(ist).toEqual(EMPREINTE);
  });
});
