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
  // A+2b : les Angaben par la porte de la démo (DatenschutzTor sous la clé datenschutz ; l'éditeur sous datenschutz_angaben)
  useHinweisAngaben: ({ an = true } = {}) => ({ angaben: an ? D.speicher.hinweisAngabenLesen() : null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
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

// Les empreintes de a4b30c6b25 (avant D), par carte et par cas — FIX8 posé des deux côtés (a4b30c6b25 + FIX8 :
//  les mêmes octets que cette branche clé AUS) : MeinTagesbericht reprend les useId d'avant A+2 (case unique du
//  Hinweis), « team stamm » n'a plus son en-tête tb-kopf.
const EMPREINTE = {
  "ohne Karte": {
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein jahr": "6e7791fff48ecb53293c7a4829891436421d4080603aa6b571c6da69078d8ba8",
    "mein gestern": "3b836557e0e9714806caf5984b1a7b858366d00e24eabb9282ff09a5a5d836d9",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "56e08467b0464de4fe4b3f1296291330467e77f1226b3ee047ba2819fe78c1ce",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team kalender": "1a1ebb7dd8896a651dd33909d18064afa7d53f07f55406e203810fdfd832555c",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "team stamm": "9df07033b3c72bf149c0077ed546b311ff7ad41593c77cfa06f6322cdd160239",
    "team stand": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vorschlaege": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vertretung": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
  },
  "Modul": {
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein jahr": "6e7791fff48ecb53293c7a4829891436421d4080603aa6b571c6da69078d8ba8",
    "mein gestern": "3b836557e0e9714806caf5984b1a7b858366d00e24eabb9282ff09a5a5d836d9",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "56e08467b0464de4fe4b3f1296291330467e77f1226b3ee047ba2819fe78c1ce",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team kalender": "1a1ebb7dd8896a651dd33909d18064afa7d53f07f55406e203810fdfd832555c",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "team stamm": "9df07033b3c72bf149c0077ed546b311ff7ad41593c77cfa06f6322cdd160239",
    "team stand": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vorschlaege": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vertretung": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
  },
  "Modul, V aus": {
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein jahr": "6e7791fff48ecb53293c7a4829891436421d4080603aa6b571c6da69078d8ba8",
    "mein gestern": "3b836557e0e9714806caf5984b1a7b858366d00e24eabb9282ff09a5a5d836d9",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "56e08467b0464de4fe4b3f1296291330467e77f1226b3ee047ba2819fe78c1ce",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team kalender": "1a1ebb7dd8896a651dd33909d18064afa7d53f07f55406e203810fdfd832555c",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "team stamm": "9df07033b3c72bf149c0077ed546b311ff7ad41593c77cfa06f6322cdd160239",
    "team stand": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vorschlaege": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vertretung": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
  },
  "V an ohne Modul": {
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein jahr": "6e7791fff48ecb53293c7a4829891436421d4080603aa6b571c6da69078d8ba8",
    "mein gestern": "3b836557e0e9714806caf5984b1a7b858366d00e24eabb9282ff09a5a5d836d9",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "56e08467b0464de4fe4b3f1296291330467e77f1226b3ee047ba2819fe78c1ce",
    "team cockpit": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team kalender": "1a1ebb7dd8896a651dd33909d18064afa7d53f07f55406e203810fdfd832555c",
    "team lesen": "091fe184e56f822c45fa67a6125047c0cd6b87d7b4cf0f1a80f393ad40111062",
    "team stamm": "9df07033b3c72bf149c0077ed546b311ff7ad41593c77cfa06f6322cdd160239",
    "team stand": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vorschlaege": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team vertretung": "87108e499fba2b429aa755c524edc4c31e97ecab6205034e7ea64e11bf4ace66",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
  },
  // intégration TB.2 int2 : sous « andere an » la clé schnell est allumée — FIX9 (9410571e8c, réserves F1 : barre
  // collante, place du rond) change « mein tag », « mein band », « editor heute » ; empreintes mesurées après FIX9 (e4529d001d).
  "andere an": {
    "mein tag": "80493e7601588561b538c9638ccf49d21bd97018fef8fc9071e4f02cbe992ca8",
    "mein kw": "232e805620d19d6de5c119e929ccef4b2c30bec4886820f7ddcd20d44144ce99",
    "mein monat": "26a75e8c8919357ab4af52c74d813faa8cc5de88e10024dcb46c275b7751f0a9",
    "mein jahr": "1f760f46c951260598efd2b338c3520e4bca59e8cee087aff37e65d6b71318fd",
    "mein gestern": "d7f63572226aabbbf6a4d1b6251bcbd374651a06141eb502939075c4ac81ca92",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "ad44d3dac64d7c3ddc69c1ee252962226568d8bde0ee4df6ffd924662fed534c",
    "team cockpit": "172bb791de26b3a286a028a122f44c09dbf44a8a3503d187bb7eefa2fa183fd0",
    "team kalender": "0dca0c3937c34cfac45ae7448dfbddeccf7dc5554d17abb1122113a7df919eb0",
    "team lesen": "ff4f7de526464967be14d72c2f4bcd20fb1093e9ad57ebf643be8e38f5bd01d4",
    "team stamm": "2d30ca2b774aa6c83e889849951eb99a920d52796aee215cb05be1df4c0e7948",
    "team stand": "08cf16ddbcfa19261af980563840c78cef6e6d33445dbd5a9931871d4c6714b2",
    "team vorschlaege": "17c38e8f8b4215fc29c99e943565f3e01901c1dee09092498677890e2f90784c",
    "team vertretung": "172bb791de26b3a286a028a122f44c09dbf44a8a3503d187bb7eefa2fa183fd0",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "a3b1ba549a4cdb6d51fa15ef27ed76618b14051eaf823cb673b319906c9a1349",
  },
  "andere an, V aus": {
    "mein tag": "80493e7601588561b538c9638ccf49d21bd97018fef8fc9071e4f02cbe992ca8",
    "mein kw": "232e805620d19d6de5c119e929ccef4b2c30bec4886820f7ddcd20d44144ce99",
    "mein monat": "26a75e8c8919357ab4af52c74d813faa8cc5de88e10024dcb46c275b7751f0a9",
    "mein jahr": "1f760f46c951260598efd2b338c3520e4bca59e8cee087aff37e65d6b71318fd",
    "mein gestern": "d7f63572226aabbbf6a4d1b6251bcbd374651a06141eb502939075c4ac81ca92",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "ad44d3dac64d7c3ddc69c1ee252962226568d8bde0ee4df6ffd924662fed534c",
    "team cockpit": "172bb791de26b3a286a028a122f44c09dbf44a8a3503d187bb7eefa2fa183fd0",
    "team kalender": "0dca0c3937c34cfac45ae7448dfbddeccf7dc5554d17abb1122113a7df919eb0",
    "team lesen": "ff4f7de526464967be14d72c2f4bcd20fb1093e9ad57ebf643be8e38f5bd01d4",
    "team stamm": "2d30ca2b774aa6c83e889849951eb99a920d52796aee215cb05be1df4c0e7948",
    "team stand": "08cf16ddbcfa19261af980563840c78cef6e6d33445dbd5a9931871d4c6714b2",
    "team vorschlaege": "17c38e8f8b4215fc29c99e943565f3e01901c1dee09092498677890e2f90784c",
    "team vertretung": "172bb791de26b3a286a028a122f44c09dbf44a8a3503d187bb7eefa2fa183fd0",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "a3b1ba549a4cdb6d51fa15ef27ed76618b14051eaf823cb673b319906c9a1349",
  },
  "alles an ohne Modul": {
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein jahr": "6e7791fff48ecb53293c7a4829891436421d4080603aa6b571c6da69078d8ba8",
    "mein gestern": "3b836557e0e9714806caf5984b1a7b858366d00e24eabb9282ff09a5a5d836d9",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "56e08467b0464de4fe4b3f1296291330467e77f1226b3ee047ba2819fe78c1ce",
    "team cockpit": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team kalender": "20fff15c4db5f33336c6b3292eba808939d5cba6911d79043d63e64e798b2add",
    "team lesen": "6307816416649972cce6af4dc6d3e2f2a7b72038ea137bdc2a90e750684f9052",
    "team stamm": "1fe24eeb630d193f22f95e6e775ea21faf56aa5320e62ebdc59bd7f1abc8e66d",
    "team stand": "524fb2ac8fa4a6635bbdc273300da7008a9eea3fac2ee0966e6d1650c1f7b1cf",
    "team vorschlaege": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team vertretung": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
  },
};

/** Les écarts NOMMÉS (verdict TB.2, concept v7), écran par écran, PAR-DESSUS les empreintes de la base : seules les cartes
 *  où une AUTRE clé voulue est allumée. « A+2b r4 : datenschutz an » — sous « andere an », tagesbericht:datenschutz est
 *  allumée et les Angaben Art. 13 sont complètes (la sonde l'exige) : la carte r2 du Datenschutzhinweis (DatenschutzTor)
 *  remplace « Wer liest meinen Bericht? » dans les six écrans « mein » de soi ; ni la lecture d'autrui, ni l'éditeur, ni
 *  Team ne changent. Mesuré à la tête d'intégration tb2/int2 (A+2b r5). Les cartes « Modul » et AUS : aucun écart.
 *  Art. 13 Textfassung 2 (20261125400000) : la carte porte le texte v2 — ces six empreintes seules re-mesurées, rien d'autre ; re-mesurées encore (20261125410000 : Aufbewahrung der Abläufe), puis (20261125420000 : la phrase Aufbewahrung der Abläufe exacte, R1), puis (20261125430000 : Verlauf et rappels des Abläufe, G2c ; correctifs M8 et R1/NIT10). */
// Art. 13 v3 (M9, 20261126210000) : la carte du Hinweis montre le texte v3 (sans clé) ; remesuré, le texte v2 remis redonne
// les empreintes d’avant à l’octet. Art. 13 v4 (M9, 20261126240000) : de même avec le texte v4 (paragraphe « Übergabe und
// Rückgabe », phrase de la Vertretung) ; le texte v3 et la Fassung 3 remis (la carte
// affiche « Fassung x.<texte> ») redonnent les empreintes v3 à l’octet. Art. 13 v5 (20261128301000) : de même avec le texte
// v5 (paragraphe « Anhänge ») ; le texte v4 et la Fassung 4 remis redonnent les empreintes v4 à l’octet (vérifié).
// DSGVO2 (20261128413000, 28.11) : le texte Art. 13 v5 corrigé (sans les deux champs retirés, Vermerk sans personne) —
//  ces six empreintes REMESURÉES par ce banc ; konstanten.js de a4bd41e9d2 remis redonne les précédentes à l'octet (vérifié).
const MEIN_DATENSCHUTZ_AN = Object.freeze({
  "mein tag": "c5d9a83937b06193500f0402ebbbdf77ddeb5f553e4c4973d1dfe11e8772487c",
  "mein kw": "7b6b2483ad708a0d14b3442b9a07456f58ecd2e2575ba97827c8e7a5c39ad427",
  "mein monat": "a402ee922cdf653cb61c47f7c1f9151179aaa9c3e5d0003d685d788d02e9eda9",
  "mein jahr": "f1752a768e4dc0866c76d0bdcee57b18a7bc70dde2608a70c09359aab37c0501",
  "mein gestern": "7bd259c0ea7088c534d6ce9ca048c9b560edab5f9a8ab55be7305e2f375a841a",
  "mein band": "f9cb628759106d6214fa5b76583f5ce7a38c11f6cabb2662c65aebb43ddc04a3",
});
const ECARTS = Object.freeze({
  "andere an": { grund: "A+2b r4 : datenschutz an", faelle: MEIN_DATENSCHUTZ_AN },
  "andere an, V aus": { grund: "A+2b r4 : datenschutz an", faelle: MEIN_DATENSCHUTZ_AN },
});
const erwartet = (name) => ({ ...EMPREINTE[name], ...((ECARTS[name] || {}).faelle || {}) });

function rendern(fall) {
  D.bandAn = false;
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  // A+2b r4/r5 (concept v7) : tagesbericht:datenschutz ne s'allume qu'Angaben Art. 13 complètes (sonde vollstaendig) — le
  // monde les remplit (inventées) ; elles ne sont lues que sous datenschutz (Tor) ou datenschutz_angaben (éditeur).
  D.speicher.hinweisAngabenSchreiben({ p_felder: { verantwortlich: "Beispiel GmbH, Musterweg 1, 00000 Musterstadt",
    kontakt: "datenschutz@beispiel.invalid", auftragsverarbeiter: "Beispiel-KI-Anbieter; Vertrag nach Art. 28 DSGVO vom 01.11.2026",
    rechtsgrundlagen: "Rechtsgrundlagen geprüft am 20.11.2026", freigabe: "Die Geschäftsführung", freigabe_am: "2026-11-24" }, p_version: 0 });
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
    for (const fall of Object.keys(FAELLE)) ist[fall] = sha(rendern(fall).replaceAll("Wily", "Josan"));   // WILY-1224 : seul le nom de l'assistant a changé
    if (process.env.D_EMPREINTE_AUFNEHMEN) { appendFileSync(process.env.D_EMPREINTE_AUFNEHMEN, JSON.stringify({ [name]: ist }) + "\n"); return; }
    expect(ist).toEqual(erwartet(name));
    // l'écart nommé est bien celui de la clé datenschutz : la carte paraît, et seulement là
    for (const fall of Object.keys((ECARTS[name] || {}).faelle || {})) expect(rendern(fall), fall).toContain('class="tb-datenschutz"');
    if (!ECARTS[name]) for (const fall of Object.keys(FAELLE)) expect(rendern(fall), fall).not.toContain('class="tb-datenschutz"');
    // aucune trace de D dans le DOM
    for (const fall of Object.keys(FAELLE)) {
      const h = rendern(fall);
      expect(h.length, fall).toBeGreaterThan(400);   // un vrai écran, pas un « lädt »
      expect(h, fall).not.toMatch(/tb-vt-|tb-vertretung|Vertretungsplan|Meine Vertretung|Funktion zu vertreten|Kann nicht vertreten/);
    }
  });
});
