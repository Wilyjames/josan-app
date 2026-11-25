// ============================================================
//  TAGESBERICHT · ÉTAPE D (Vertretung) — CLÉ AUS = LE RENDU DE LA BASE, MÊMES OCTETS.
//  Les empreintes sha256 ci-dessous ont été prises sur a4b30c6b25 (la tête poussée = 78c3ff23a5 + FIX7 + G3), AVANT
//  D1, D2 et D3, par CE banc, avec ces mêmes doubles et ces mêmes données (le magasin de démo de demo.js, sans
//  option : la démo d'hier). Sur 78c3ff23a5, les cartes sans tagesbericht:lernen donnaient déjà ces octets (banc posé
//  en 9393f31fe2, vert sur D1 + D2 + D3 avant le rebase) ; FIX7 et G3 ne les changent pas.
//  Chaque écran existant du module (« Mein Tagesbericht » dans ses quatre vues, en lecture et sous la bande ;
//  « Tagesberichte · Team » dans chacun de ses onglets, Vorschläge de G3 compris ; TagEditor) est rendu sous sept
//  cartes de clés : sans carte, module seul, module + vertretung « aus », vertretung « an » SANS module, les autres
//  clés allumées (datenschutz, schnell, erinnerung, lernen) avec la vertretung absente ou « aus », et tout « an »
//  sauf le module.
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
  useTeam: (von, bis) => ({ team: D.speicher.team({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useStamm: () => ({ stamm: D.speicher.stammLesen(), laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false, schreibFehler: null }),
  useStand: (von, bis) => ({ stand: D.speicher.standLesen({ von, bis }), laedt: false, fehler: null, neuLaden: () => {} }),
  useErinnern: () => ({ erinnern: async () => null, vermerken: async () => null, laeuft: false, fehler: null }),
  useHinweis: () => ({ hinweis: D.speicher.hinweisLesen(), laedt: false, fehler: null, bestaetigen: async () => null, laeuft: false, bestaetigenFehler: null }),
  useAuskunft: (jahr) => ({ auskunft: D.speicher.auskunft(jahr), laedt: false, fehler: null }),
  useSchwaerzen: () => ({ schwaerzen: async () => null, laeuft: false, fehler: null }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen, DEMO_PROFILE } from "../demo.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import TagEditor from "../components/TagEditor.jsx";

const sha = (x) => createHash("sha256").update(x).digest("hex");
const HEUTE = "2026-11-25";                      // mercredi, jour de Berlin
const JETZT = new Date("2026-11-25T10:00:00Z");
const M = "tagesbericht:modul", V = "tagesbericht:vertretung";
const ANDERE = { "tagesbericht:datenschutz": "an", "tagesbericht:schnell": "an", "tagesbericht:erinnerung": "an", "tagesbericht:lernen": "an" };
const KARTEN = {
  "ohne Karte": undefined,
  "Modul": { [M]: "an" },
  "Modul, V aus": { [M]: "an", [V]: "aus" },
  "V an ohne Modul": { [V]: "an" },
  "andere an": { [M]: "an", ...ANDERE },
  "andere an, V aus": { [M]: "an", ...ANDERE, [V]: "aus" },
  "alles an ohne Modul": { ...ANDERE, [V]: "an" },
};
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);

const FAELLE = {
  "mein tag": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" />,
  "mein kw": () => <MeinTagesbericht heute={HEUTE} ansicht="kw" />,
  "mein monat": () => <MeinTagesbericht heute={HEUTE} ansicht="monat" />,
  "mein jahr": () => <MeinTagesbericht heute={HEUTE} ansicht="jahr" />,
  "mein gestern": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" datum="2026-11-24" />,
  "mein lesen": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" profil={DEMO_PROFILE.ben} nurLesen bandMelden={false} />,
  "mein band": () => { D.bandAn = true; return <MeinTagesbericht heute={HEUTE} ansicht="tag" />; },
  "team cockpit": () => <TagesberichteTeam heute={HEUTE} start="cockpit" />,
  "team kalender": () => <TagesberichteTeam heute={HEUTE} start="kalender" />,
  "team lesen": () => <TagesberichteTeam heute={HEUTE} start="lesen" />,
  "team stamm": () => <TagesberichteTeam heute={HEUTE} start="stamm" />,
  "team stand": () => <TagesberichteTeam heute={HEUTE} start="stand" />,
  "team vorschlaege": () => <TagesberichteTeam heute={HEUTE} start="vorschlaege" />,
  "team vertretung": () => <TagesberichteTeam heute={HEUTE} start="vertretung" />,
  "team band": () => { D.bandAn = true; return <TagesberichteTeam heute={HEUTE} start="cockpit" />; },
  "editor heute": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-24", bis: "2026-11-25" })} datum={HEUTE} onGespeichert={() => {}} />,
};

// Les empreintes de a4b30c6b25 (avant D), par carte et par cas.
const EMPREINTE = {
  "ohne Karte": {
    "mein tag": "e771f2e1d95563fa4b939c6028f4f83fd48e225584e7c26e4a33a39b500a1e8a",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein jahr": "6e7791fff48ecb53293c7a4829891436421d4080603aa6b571c6da69078d8ba8",
    "mein gestern": "a22cf19dda0e4651b9e0b5aafb8d658f610f89f3a9c577a25d36fb6de31846a5",
    "mein lesen": "d7bbc032fedde19b97fbddf2b707c89d9a42943bdd8a1a99d8483fc791a19a24",
    "mein band": "bc90173c8061d46a9a0c6f43ffc846fd2e43e0260c77f70ab48ba4d0b7e5674b",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team kalender": "1a1ebb7dd8896a651dd33909d18064afa7d53f07f55406e203810fdfd832555c",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "team stamm": "4f2a788e13a325679e6fbcd1138dd7bf7c587e27811f13601eeaf9da5f8f4aee",
    "team stand": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vorschlaege": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vertretung": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
  },
  "Modul": {
    "mein tag": "e771f2e1d95563fa4b939c6028f4f83fd48e225584e7c26e4a33a39b500a1e8a",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein jahr": "6e7791fff48ecb53293c7a4829891436421d4080603aa6b571c6da69078d8ba8",
    "mein gestern": "a22cf19dda0e4651b9e0b5aafb8d658f610f89f3a9c577a25d36fb6de31846a5",
    "mein lesen": "d7bbc032fedde19b97fbddf2b707c89d9a42943bdd8a1a99d8483fc791a19a24",
    "mein band": "bc90173c8061d46a9a0c6f43ffc846fd2e43e0260c77f70ab48ba4d0b7e5674b",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team kalender": "1a1ebb7dd8896a651dd33909d18064afa7d53f07f55406e203810fdfd832555c",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "team stamm": "4f2a788e13a325679e6fbcd1138dd7bf7c587e27811f13601eeaf9da5f8f4aee",
    "team stand": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vorschlaege": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vertretung": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
  },
  "Modul, V aus": {
    "mein tag": "e771f2e1d95563fa4b939c6028f4f83fd48e225584e7c26e4a33a39b500a1e8a",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein jahr": "6e7791fff48ecb53293c7a4829891436421d4080603aa6b571c6da69078d8ba8",
    "mein gestern": "a22cf19dda0e4651b9e0b5aafb8d658f610f89f3a9c577a25d36fb6de31846a5",
    "mein lesen": "d7bbc032fedde19b97fbddf2b707c89d9a42943bdd8a1a99d8483fc791a19a24",
    "mein band": "bc90173c8061d46a9a0c6f43ffc846fd2e43e0260c77f70ab48ba4d0b7e5674b",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team kalender": "1a1ebb7dd8896a651dd33909d18064afa7d53f07f55406e203810fdfd832555c",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "team stamm": "4f2a788e13a325679e6fbcd1138dd7bf7c587e27811f13601eeaf9da5f8f4aee",
    "team stand": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vorschlaege": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vertretung": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
  },
  "V an ohne Modul": {
    "mein tag": "e771f2e1d95563fa4b939c6028f4f83fd48e225584e7c26e4a33a39b500a1e8a",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein jahr": "6e7791fff48ecb53293c7a4829891436421d4080603aa6b571c6da69078d8ba8",
    "mein gestern": "a22cf19dda0e4651b9e0b5aafb8d658f610f89f3a9c577a25d36fb6de31846a5",
    "mein lesen": "d7bbc032fedde19b97fbddf2b707c89d9a42943bdd8a1a99d8483fc791a19a24",
    "mein band": "bc90173c8061d46a9a0c6f43ffc846fd2e43e0260c77f70ab48ba4d0b7e5674b",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team kalender": "1a1ebb7dd8896a651dd33909d18064afa7d53f07f55406e203810fdfd832555c",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "team stamm": "4f2a788e13a325679e6fbcd1138dd7bf7c587e27811f13601eeaf9da5f8f4aee",
    "team stand": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vorschlaege": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vertretung": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
  },
  "andere an": {
    "mein tag": "a20e43143929eb723132dd8d01bad77e2d9d6ed6f82eefa68310a01a25c50294",
    "mein kw": "232e805620d19d6de5c119e929ccef4b2c30bec4886820f7ddcd20d44144ce99",
    "mein monat": "26a75e8c8919357ab4af52c74d813faa8cc5de88e10024dcb46c275b7751f0a9",
    "mein jahr": "1f760f46c951260598efd2b338c3520e4bca59e8cee087aff37e65d6b71318fd",
    "mein gestern": "fe1d49574272b2534be2788ca3ae4aaf83f2839c1d37eb9d9039e16ec3ca8f78",
    "mein lesen": "d7bbc032fedde19b97fbddf2b707c89d9a42943bdd8a1a99d8483fc791a19a24",
    "mein band": "a9d74164c5299b652e4fb70dba912cdd652b85b261f503391bf32f23c56f6040",
    "team cockpit": "172bb791de26b3a286a028a122f44c09dbf44a8a3503d187bb7eefa2fa183fd0",
    "team kalender": "0dca0c3937c34cfac45ae7448dfbddeccf7dc5554d17abb1122113a7df919eb0",
    "team lesen": "ff4f7de526464967be14d72c2f4bcd20fb1093e9ad57ebf643be8e38f5bd01d4",
    "team stamm": "734981c01c9f5a87045c31ce7b54d62e1760092ff8fa124540f39cee9e88ee46",
    "team stand": "08cf16ddbcfa19261af980563840c78cef6e6d33445dbd5a9931871d4c6714b2",
    "team vorschlaege": "17c38e8f8b4215fc29c99e943565f3e01901c1dee09092498677890e2f90784c",
    "team vertretung": "172bb791de26b3a286a028a122f44c09dbf44a8a3503d187bb7eefa2fa183fd0",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "0a4e42792514305f4932e5a9d5909226829445cdcac33b851863065674f6fea7",
  },
  "andere an, V aus": {
    "mein tag": "a20e43143929eb723132dd8d01bad77e2d9d6ed6f82eefa68310a01a25c50294",
    "mein kw": "232e805620d19d6de5c119e929ccef4b2c30bec4886820f7ddcd20d44144ce99",
    "mein monat": "26a75e8c8919357ab4af52c74d813faa8cc5de88e10024dcb46c275b7751f0a9",
    "mein jahr": "1f760f46c951260598efd2b338c3520e4bca59e8cee087aff37e65d6b71318fd",
    "mein gestern": "fe1d49574272b2534be2788ca3ae4aaf83f2839c1d37eb9d9039e16ec3ca8f78",
    "mein lesen": "d7bbc032fedde19b97fbddf2b707c89d9a42943bdd8a1a99d8483fc791a19a24",
    "mein band": "a9d74164c5299b652e4fb70dba912cdd652b85b261f503391bf32f23c56f6040",
    "team cockpit": "172bb791de26b3a286a028a122f44c09dbf44a8a3503d187bb7eefa2fa183fd0",
    "team kalender": "0dca0c3937c34cfac45ae7448dfbddeccf7dc5554d17abb1122113a7df919eb0",
    "team lesen": "ff4f7de526464967be14d72c2f4bcd20fb1093e9ad57ebf643be8e38f5bd01d4",
    "team stamm": "734981c01c9f5a87045c31ce7b54d62e1760092ff8fa124540f39cee9e88ee46",
    "team stand": "08cf16ddbcfa19261af980563840c78cef6e6d33445dbd5a9931871d4c6714b2",
    "team vorschlaege": "17c38e8f8b4215fc29c99e943565f3e01901c1dee09092498677890e2f90784c",
    "team vertretung": "172bb791de26b3a286a028a122f44c09dbf44a8a3503d187bb7eefa2fa183fd0",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "0a4e42792514305f4932e5a9d5909226829445cdcac33b851863065674f6fea7",
  },
  "alles an ohne Modul": {
    "mein tag": "e771f2e1d95563fa4b939c6028f4f83fd48e225584e7c26e4a33a39b500a1e8a",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein jahr": "6e7791fff48ecb53293c7a4829891436421d4080603aa6b571c6da69078d8ba8",
    "mein gestern": "a22cf19dda0e4651b9e0b5aafb8d658f610f89f3a9c577a25d36fb6de31846a5",
    "mein lesen": "d7bbc032fedde19b97fbddf2b707c89d9a42943bdd8a1a99d8483fc791a19a24",
    "mein band": "bc90173c8061d46a9a0c6f43ffc846fd2e43e0260c77f70ab48ba4d0b7e5674b",
    "team cockpit": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team kalender": "20fff15c4db5f33336c6b3292eba808939d5cba6911d79043d63e64e798b2add",
    "team lesen": "6307816416649972cce6af4dc6d3e2f2a7b72038ea137bdc2a90e750684f9052",
    "team stamm": "c0283ab38ca1aed3b438f1f445dbc4cfca02cda7f8249ede6008922ce4193c91",
    "team stand": "524fb2ac8fa4a6635bbdc273300da7008a9eea3fac2ee0966e6d1650c1f7b1cf",
    "team vorschlaege": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team vertretung": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
  },
};

function rendern(fall) {
  D.bandAn = false;
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  const h = renderToStaticMarkup(FAELLE[fall]());
  D.bandAn = false;
  return h;
}

describe("étape D · clé tagesbericht:vertretung AUS = le rendu de la base a4b30c6b25, mêmes octets", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ } });
  afterEach(() => { vi.useRealTimers(); karte(undefined); });

  it.each(Object.keys(KARTEN))("carte « %s » : chaque écran = l'empreinte de a4b30c6b25", (name) => {
    karte(KARTEN[name]);
    const ist = {};
    for (const fall of Object.keys(FAELLE)) ist[fall] = sha(rendern(fall));
    if (process.env.D_EMPREINTE_AUFNEHMEN) { appendFileSync(process.env.D_EMPREINTE_AUFNEHMEN, JSON.stringify({ [name]: ist }) + "\n"); return; }
    expect(ist).toEqual(EMPREINTE[name]);
    // aucune trace de D dans le DOM
    for (const fall of Object.keys(FAELLE)) {
      const h = rendern(fall);
      expect(h.length, fall).toBeGreaterThan(400);   // un vrai écran, pas un « lädt »
      expect(h, fall).not.toMatch(/tb-vt-|tb-vertretung|Vertretungsplan|Meine Vertretung|Funktion zu vertreten|Kann nicht vertreten/);
    }
  });
});
