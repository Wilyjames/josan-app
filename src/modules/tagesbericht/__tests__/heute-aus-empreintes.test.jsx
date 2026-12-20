// ============================================================
//  TAGESBERICHT · M8 heute (HOTFIX 27.11.2026, demande de la propriétaire) — CLÉ tagesbericht:design AUS = LE RENDU
//  D'HIER, MÊMES OCTETS. Les empreintes sha256 ci-dessous ont été prises sur 8e72f6ad8e (la prod, m3/tb-train5), AVANT ce
//  lot, par CE banc (HEUTE_EMPREINTE_AUFNEHMEN), avec ces mêmes doubles et ces mêmes données (le magasin de démo de demo.js).
//  Écrans : « Mein Tagesbericht » sans vue imposée (vue gardée « Monat » dans le navigateur, et rien de gardé), Tag, en
//  lecture ; « Tagesberichte · Team » Cockpit et Lesen ; TagEditor du jour ; la barre SchnellLeiste. Cartes : sans carte,
//  le module avec les clés de la prod (schnell, kompakt, dialog…) et design ABSENTE, « aus », « AN », ou « an » sans module.
//  Aucune personne réelle : la démo de la maison (noms inventés, uuid inventés).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { createHash } from "node:crypto";
import { appendFileSync } from "node:fs";

const D = vi.hoisted(() => ({ speicher: null, bandAn: false }));
vi.mock("../../../lib/frage.js", () => ({ frage: async () => null }));
vi.mock("../../../supabase.js", () => ({ supabase: { auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null, grund: "lokal" }) }));
vi.mock("../../gemeinsam/enteteModell.js", async (orig) => ({ ...(await orig()), useModulBandMelden: () => {}, enteteVueAn: () => D.bandAn }));
vi.mock("../hooks.js", async (orig) => ({
  ...(await orig()),
  useBericht: (profil, von, bis) => ({ bericht: D.speicher.lesen({ profil, von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useTagSpeichern: () => ({ speichern: async () => null, laeuft: false, fehler: null, zuruecksetzen: () => {} }),
  useTeam: (von, bis) => ({ team: von && bis ? D.speicher.team({ von, bis }) : null, laedt: false, fehler: null, neuLaden: () => {} }),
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
import { demoSpeicherErstellen, DEMO_PROFILE } from "../demo.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import TagEditor from "../components/TagEditor.jsx";
import SchnellLeiste from "../components/SchnellLeiste.jsx";

const sha = (x) => createHash("sha256").update(x).digest("hex");
const HEUTE = "2026-11-25";
const JETZT = new Date("2026-11-25T10:00:00Z");
const M = "tagesbericht:modul", DS = "tagesbericht:design";
// les clés de la prod (design mise à part) : schnell et kompakt (les deux AN en prod), et les écrans qu'elles touchent
const PROD = { [M]: "an", "tagesbericht:schnell": "an", "tagesbericht:kompakt": "an", "tagesbericht:dialog": "an",
  "tagesbericht:erinnerung": "an", "tagesbericht:vorschlag": "an" };
const KARTEN = {
  "ohne Karte": undefined,
  "Modul": { [M]: "an" },
  "Prod, design absente": { ...PROD },
  "Prod, design « aus »": { ...PROD, [DS]: "aus" },
  "Prod, design « AN »": { ...PROD, [DS]: "AN" },
  "design an ohne Modul": { "tagesbericht:schnell": "an", "tagesbericht:kompakt": "an", [DS]: "an" },
};
const FAELLE = {
  "mein frei": () => <MeinTagesbericht heute={HEUTE} />,
  "mein gemerkt monat": () => { globalThis.localStorage.setItem("tagesbericht:ansicht", "monat"); return <MeinTagesbericht heute={HEUTE} />; },
  "mein tag": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" />,
  "mein lesen": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" profil={DEMO_PROFILE.ben} nurLesen bandMelden={false} />,
  "team cockpit": () => <TagesberichteTeam heute={HEUTE} start="cockpit" />,
  "team lesen": () => <TagesberichteTeam heute={HEUTE} start="lesen" />,
  "editor heute": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-10", bis: HEUTE })} datum={HEUTE} onGespeichert={() => {}} />,
  "leiste": () => <SchnellLeiste stand="gespeichert" standText="Gespeichert" um="10:00" x={2} n={4} onFertig={() => {}} />,
};
// Les empreintes de 8e72f6ad8e (la prod), par carte et par écran — prises par ce banc sur la base, avant le lot.
const EMPREINTE = {
  "ohne Karte": {
    "mein frei": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein gemerkt monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
    "leiste": "338d02d8506342366343fc6697ce818856389348c7c2a97c607c36134ca99fa2",
  },
  "Modul": {
    "mein frei": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein gemerkt monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
    "leiste": "338d02d8506342366343fc6697ce818856389348c7c2a97c607c36134ca99fa2",
  },
  "Prod, design absente": {
    "mein frei": "5caa3ee7a5111a813b3d991d25cdcd05d5c8fbdb6006887c4d8c61e9c856273a",
    "mein gemerkt monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein tag": "5caa3ee7a5111a813b3d991d25cdcd05d5c8fbdb6006887c4d8c61e9c856273a",
    "mein lesen": "b6d3aae4e5626aaa3ed95fe25dc163935dc88e0e47aa2f78d28e3a748dfb197b",
    "team cockpit": "dc522a42d70b26be3a18e546dfda97c52a388a3fd36478cba11bf15d285a4f04",
    "team lesen": "6307816416649972cce6af4dc6d3e2f2a7b72038ea137bdc2a90e750684f9052",
    "editor heute": "df734d2b3132d2fa1cad88aeca625ca934f404d70bb764f37e0f0d271342eb07",
    "leiste": "338d02d8506342366343fc6697ce818856389348c7c2a97c607c36134ca99fa2",
  },
  "Prod, design « aus »": {
    "mein frei": "5caa3ee7a5111a813b3d991d25cdcd05d5c8fbdb6006887c4d8c61e9c856273a",
    "mein gemerkt monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein tag": "5caa3ee7a5111a813b3d991d25cdcd05d5c8fbdb6006887c4d8c61e9c856273a",
    "mein lesen": "b6d3aae4e5626aaa3ed95fe25dc163935dc88e0e47aa2f78d28e3a748dfb197b",
    "team cockpit": "dc522a42d70b26be3a18e546dfda97c52a388a3fd36478cba11bf15d285a4f04",
    "team lesen": "6307816416649972cce6af4dc6d3e2f2a7b72038ea137bdc2a90e750684f9052",
    "editor heute": "df734d2b3132d2fa1cad88aeca625ca934f404d70bb764f37e0f0d271342eb07",
    "leiste": "338d02d8506342366343fc6697ce818856389348c7c2a97c607c36134ca99fa2",
  },
  "Prod, design « AN »": {
    "mein frei": "5caa3ee7a5111a813b3d991d25cdcd05d5c8fbdb6006887c4d8c61e9c856273a",
    "mein gemerkt monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein tag": "5caa3ee7a5111a813b3d991d25cdcd05d5c8fbdb6006887c4d8c61e9c856273a",
    "mein lesen": "b6d3aae4e5626aaa3ed95fe25dc163935dc88e0e47aa2f78d28e3a748dfb197b",
    "team cockpit": "dc522a42d70b26be3a18e546dfda97c52a388a3fd36478cba11bf15d285a4f04",
    "team lesen": "6307816416649972cce6af4dc6d3e2f2a7b72038ea137bdc2a90e750684f9052",
    "editor heute": "df734d2b3132d2fa1cad88aeca625ca934f404d70bb764f37e0f0d271342eb07",
    "leiste": "338d02d8506342366343fc6697ce818856389348c7c2a97c607c36134ca99fa2",
  },
  "design an ohne Modul": {
    "mein frei": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein gemerkt monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
    "leiste": "338d02d8506342366343fc6697ce818856389348c7c2a97c607c36134ca99fa2",
  },
};

const ablage = new Map();
function stockage() {
  ablage.clear();
  return { getItem: (k) => (ablage.has(k) ? ablage.get(k) : null), setItem: (k, v) => ablage.set(k, String(v)), removeItem: (k) => ablage.delete(k),
    clear: () => ablage.clear(), key: (i) => [...ablage.keys()][i] ?? null, get length() { return ablage.size; } };
}
function rendern(fall) {
  D.bandAn = false;
  vi.stubGlobal("localStorage", stockage());
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  return renderToStaticMarkup(FAELLE[fall]());
}
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); });
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); karte(undefined); });

describe("M8 heute · clé tagesbericht:design AUS = le rendu de la prod 8e72f6ad8e, mêmes octets", () => {
  it.each(Object.keys(KARTEN))("carte « %s » : chaque écran = l'empreinte de la prod", (name) => {
    karte(KARTEN[name]);
    const ist = {};
    for (const fall of Object.keys(FAELLE)) ist[fall] = sha(rendern(fall));
    // le mode d'enregistrement écrit les empreintes PUIS échoue — jamais un vert sans vérification
    if (process.env.HEUTE_EMPREINTE_AUFNEHMEN) {
      appendFileSync(process.env.HEUTE_EMPREINTE_AUFNEHMEN, JSON.stringify({ [name]: ist }) + "\n");
      throw new Error("HEUTE_EMPREINTE_AUFNEHMEN posée : empreintes enregistrées, rien vérifié");
    }
    expect(ist).toEqual(EMPREINTE[name]);
  });

  it("sentinelle : la clé design AN change bien « mein gemerkt monat » (aujourd'hui, vue Tag) et le Cockpit (carte « Heute »)", () => {
    karte({ ...PROD, [DS]: "an" });
    const monat = rendern("mein gemerkt monat");
    expect(monat).toContain("tb-tag-kopf");
    expect(rendern("team cockpit")).toContain('class="tb-heute"');
    karte({ ...PROD });
    expect(rendern("mein gemerkt monat")).not.toContain("tb-tag-kopf");
    expect(rendern("team cockpit")).not.toContain("tb-heute");
  });
});
