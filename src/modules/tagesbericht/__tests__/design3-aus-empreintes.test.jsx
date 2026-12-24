// ============================================================
//  TAGESBERICHT · DESIGN3 (« le design TB.2 en prod », M3, 26.11.2026) — CLÉ tagesbericht:design AUS = LE RENDU
//  DE LA BASE df25e5eebc, MÊMES OCTETS. Les cartes sont celle de la PROD (audit TB.2 prod 2 : 24 clés AN,
//  datenschutz / dialog / aufbewahrung_loeschen AUS) avec la clé design « aus » ou absente, puis dialog ou
//  datenschutz rallumées, et design « an » SANS le module. Chaque écran du module : Mein (4 vues, hier, lecture,
//  bande), Team (ses dix onglets, bande), TagEditor (aujourd'hui, hier, lecture).
//  Aucune personne réelle : la démo de la maison (noms inventés, uuid inventés).
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach, beforeAll } from "vitest";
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
  useHinweisAngaben: ({ an = true } = {}) => ({ angaben: an ? D.speicher.hinweisAngabenLesen() : null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen, DEMO_PROFILE } from "../demo.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import TagesberichteTeam, { ablaufVorladen } from "../components/TagesberichteTeam.jsx";
beforeAll(() => ablaufVorladen());   // Z1 Q11 (13.12) : l'onglet Abläufe est chargé à la demande (faul) ; le banc attend son morceau comme l'utilisateur, puis compare LES MÊMES empreintes
import TagEditor from "../components/TagEditor.jsx";

const sha = (x) => createHash("sha256").update(x).digest("hex");
const HEUTE = "2026-11-25";                      // mercredi, jour de Berlin
const GESTERN = "2026-11-24";
const JETZT = new Date("2026-11-25T10:00:00Z");
// la carte de la prod (audit TB.2 prod 2 : 24 clés AN, datenschutz/dialog/aufbewahrung_loeschen AUS), clé design « aus »
const PROD = ["modul","ablauf","auftrag","datenschutz_angaben","diktat","erinnerung","josan","lernen","uebergabe","vertretung","vorschlag",
  "ziele","zielgespraech","schnell","kompakt","ungedeckt","zielgespraech_termin","uebergabe_quittung","rueckgabe","fristen","vorrat","signale","vorrat_ruhe"];
const prod = (extra = {}) => ({ ...Object.fromEntries(PROD.map((k) => ["tagesbericht:" + k, "an"])),
  "tagesbericht:datenschutz": "aus", "tagesbericht:dialog": "aus", "tagesbericht:aufbewahrung_loeschen": "aus", ...extra });
const KARTEN = {
  "prod, design aus": prod({ "tagesbericht:design": "aus" }),
  "prod, design absent": prod(),
  "prod + dialog, design aus": prod({ "tagesbericht:design": "aus", "tagesbericht:dialog": "an" }),
  "prod + datenschutz, design aus": prod({ "tagesbericht:design": "aus", "tagesbericht:datenschutz": "an" }),
  "design an ohne Modul": { ...prod({ "tagesbericht:design": "an" }), "tagesbericht:modul": "aus" },
};
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);

const FAELLE = {
  "mein tag": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" />,
  "mein kw": () => <MeinTagesbericht heute={HEUTE} ansicht="kw" />,
  "mein monat": () => <MeinTagesbericht heute={HEUTE} ansicht="monat" />,
  "mein jahr": () => <MeinTagesbericht heute={HEUTE} ansicht="jahr" />,
  "mein gestern": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" datum={GESTERN} />,
  "mein lesen": () => <MeinTagesbericht heute={HEUTE} ansicht="tag" profil={DEMO_PROFILE.ben} nurLesen bandMelden={false} />,
  "mein band": () => { D.bandAn = true; return <MeinTagesbericht heute={HEUTE} ansicht="tag" />; },
  "mein band kw": () => { D.bandAn = true; return <MeinTagesbericht heute={HEUTE} ansicht="kw" />; },
  ...Object.fromEntries(["cockpit", "kalender", "lesen", "vertretung", "auftraege", "ablauf", "ziele", "stand", "vorschlaege", "stamm"]
    .map((t) => ["team " + t, () => <TagesberichteTeam heute={HEUTE} start={t} />])),
  "team band": () => { D.bandAn = true; return <TagesberichteTeam heute={HEUTE} start="cockpit" />; },
  "editor heute": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-10", bis: HEUTE })} datum={HEUTE} onGespeichert={() => {}} />,
  "editor gestern": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-10", bis: HEUTE })} datum={GESTERN} onGespeichert={() => {}} />,
  "editor lesen": () => <TagEditor bericht={D.speicher.lesen({ von: "2026-11-10", bis: HEUTE })} datum={GESTERN} nurLesen />,
};

// Les empreintes de df25e5eebc (origin/m9/tb-schrift2), AVANT ce lot, par CE banc (D3_EMPREINTE_AUFNEHMEN).
// DSGVO2 (20261128413000, 28.11) : le texte Art. 13 v5 corrigé (sans les deux champs retirés, Vermerk sans personne) —
//  les écrans « mein … » des cartes qui allument tagesbericht:datenschutz REMESURÉS par ce banc, les autres inchangés ;
//  konstanten.js de a4bd41e9d2 remis rend les anciennes empreintes à l'octet (vérifié) : la cause est le texte seul.
// DSGVO2 (28.11, ordre permanent de la propriétaire) : la Hindernis-Tafel et « Hindernisse & Unterstützung » retirés de
//  l'affichage — seuls les écrans « ziele » / « team ziele » REMESURÉS ; les composants de 1fbe2bc068 remis redonnent les anciennes.
const EMPREINTE = {
  "prod, design aus": {
    "mein tag": "1620204b53f33a86df55d7c9b12e8c6f12e315f1d342cc6789d434b6b63c4e90",
    "mein kw": "a09f10705ffc225506db14f986cc5adada32a9ee2f7e1f82780216f9b7f41e7c",
    "mein monat": "402151445244d90027821447f8b555c5424cf4ff9fcb726ccc12f1c502db7656",
    "mein jahr": "5f3c87ea8c7c280755be9a22b112824eebe3a630b3482f28379e2e15d6b5f344",
    "mein gestern": "ee861f1b740fc5161317c8d0f5fd1d398e7228f6c93acccfd7efeb56082c45b0",
    "mein lesen": "4facb7d815e6d285724bbac9fab6338a2a30e9cf8d91a747b27768c8378f92a4",
    "mein band": "723d230288ca1e29abd1bbb718ad7c2aa378989864166efd6bc4b8529ee9f4b6",
    "mein band kw": "f2ab91014386b09deb3c8ed1d89b78889dcff8c4f252ab332044f68a741aaa9e",
    "team cockpit": "fc443e9398b7791c6dc977254e0c7f4df1370512ca4350a7987ed2eb4e4b3076",
    "team kalender": "4ee3ca96ddee792a4a205f30ed2dbce3c9753e2bac7ce61c6312f912b4f97239",
    "team lesen": "d888cb7921c6955936d811fd1811afb169b876ebafd4b2e5f8d51d0396af4cdc",
    "team vertretung": "576c49545d3950d286956b655535e53e4e7e25b88ea1bbe63a0e96a4c2e10569",
    "team auftraege": "368283a05d5502387be639821ed53d8505a8ec4432b25af987d918e27e9733c0",
    "team ablauf": "f87c6736de96de2e0b2abd785933cb130e51860ed6c4fbba53a448ab2b2ccce5",
    "team ziele": "bbf252a0aa781f615786f1c8b108bfe3b01e75f3d961a52d59a30d36b6760bd1",
    "team stand": "ef84395fea3ee5716b58531c35b8946a4d17f64be0f5f4f5147708f6a82ec5e4",
    "team vorschlaege": "10512d745cf7429ece02a58f406f42736772723fa88fb200b0ccae8b139015da",
    "team stamm": "a91293e9cb00b9d027f37162b9338946a894cf610cd0df683945f546ea0c8f10",
    "team band": "527e2c0437a60b5f8f31eb02ea30edf15a380d14872ce7567241dd0e878d4ada",
    "editor heute": "df734d2b3132d2fa1cad88aeca625ca934f404d70bb764f37e0f0d271342eb07",
    "editor gestern": "94c003422be5977b938904971c8b928b8f58121336a983336c03978ae4528e1e",
    "editor lesen": "f16b0e0bab3c7f48def4f9cea877d67cb8f45cb64c1f5b963c090bd704d0fb14"
  },
  "prod, design absent": {
    "mein tag": "1620204b53f33a86df55d7c9b12e8c6f12e315f1d342cc6789d434b6b63c4e90",
    "mein kw": "a09f10705ffc225506db14f986cc5adada32a9ee2f7e1f82780216f9b7f41e7c",
    "mein monat": "402151445244d90027821447f8b555c5424cf4ff9fcb726ccc12f1c502db7656",
    "mein jahr": "5f3c87ea8c7c280755be9a22b112824eebe3a630b3482f28379e2e15d6b5f344",
    "mein gestern": "ee861f1b740fc5161317c8d0f5fd1d398e7228f6c93acccfd7efeb56082c45b0",
    "mein lesen": "4facb7d815e6d285724bbac9fab6338a2a30e9cf8d91a747b27768c8378f92a4",
    "mein band": "723d230288ca1e29abd1bbb718ad7c2aa378989864166efd6bc4b8529ee9f4b6",
    "mein band kw": "f2ab91014386b09deb3c8ed1d89b78889dcff8c4f252ab332044f68a741aaa9e",
    "team cockpit": "fc443e9398b7791c6dc977254e0c7f4df1370512ca4350a7987ed2eb4e4b3076",
    "team kalender": "4ee3ca96ddee792a4a205f30ed2dbce3c9753e2bac7ce61c6312f912b4f97239",
    "team lesen": "d888cb7921c6955936d811fd1811afb169b876ebafd4b2e5f8d51d0396af4cdc",
    "team vertretung": "576c49545d3950d286956b655535e53e4e7e25b88ea1bbe63a0e96a4c2e10569",
    "team auftraege": "368283a05d5502387be639821ed53d8505a8ec4432b25af987d918e27e9733c0",
    "team ablauf": "f87c6736de96de2e0b2abd785933cb130e51860ed6c4fbba53a448ab2b2ccce5",
    "team ziele": "bbf252a0aa781f615786f1c8b108bfe3b01e75f3d961a52d59a30d36b6760bd1",
    "team stand": "ef84395fea3ee5716b58531c35b8946a4d17f64be0f5f4f5147708f6a82ec5e4",
    "team vorschlaege": "10512d745cf7429ece02a58f406f42736772723fa88fb200b0ccae8b139015da",
    "team stamm": "a91293e9cb00b9d027f37162b9338946a894cf610cd0df683945f546ea0c8f10",
    "team band": "527e2c0437a60b5f8f31eb02ea30edf15a380d14872ce7567241dd0e878d4ada",
    "editor heute": "df734d2b3132d2fa1cad88aeca625ca934f404d70bb764f37e0f0d271342eb07",
    "editor gestern": "94c003422be5977b938904971c8b928b8f58121336a983336c03978ae4528e1e",
    "editor lesen": "f16b0e0bab3c7f48def4f9cea877d67cb8f45cb64c1f5b963c090bd704d0fb14"
  },
  "prod + dialog, design aus": {
    "mein tag": "d3cd590f71ba1c238ce322abe5598fd1f5c59b498e80ef92bf10c47be7aad8ec",
    "mein kw": "a09f10705ffc225506db14f986cc5adada32a9ee2f7e1f82780216f9b7f41e7c",
    "mein monat": "402151445244d90027821447f8b555c5424cf4ff9fcb726ccc12f1c502db7656",
    "mein jahr": "5f3c87ea8c7c280755be9a22b112824eebe3a630b3482f28379e2e15d6b5f344",
    "mein gestern": "83b230b55153e5b6a7ce0da4459a0717dc76c7e93a366d3b8bd872d2dea778b7",
    "mein lesen": "b6d3aae4e5626aaa3ed95fe25dc163935dc88e0e47aa2f78d28e3a748dfb197b",
    "mein band": "ab06838eedf0bd940863964bde4b65a9462c036ba10b9aff952850a3dc616533",
    "mein band kw": "f2ab91014386b09deb3c8ed1d89b78889dcff8c4f252ab332044f68a741aaa9e",
    "team cockpit": "e9b9ae2dce6a1c67a2ac2b886621362141d23525d9db7b3f2763de7ef8ea3924",
    "team kalender": "4ee3ca96ddee792a4a205f30ed2dbce3c9753e2bac7ce61c6312f912b4f97239",
    "team lesen": "d888cb7921c6955936d811fd1811afb169b876ebafd4b2e5f8d51d0396af4cdc",
    "team vertretung": "576c49545d3950d286956b655535e53e4e7e25b88ea1bbe63a0e96a4c2e10569",
    "team auftraege": "368283a05d5502387be639821ed53d8505a8ec4432b25af987d918e27e9733c0",
    "team ablauf": "f87c6736de96de2e0b2abd785933cb130e51860ed6c4fbba53a448ab2b2ccce5",
    "team ziele": "bbf252a0aa781f615786f1c8b108bfe3b01e75f3d961a52d59a30d36b6760bd1",
    "team stand": "ef84395fea3ee5716b58531c35b8946a4d17f64be0f5f4f5147708f6a82ec5e4",
    "team vorschlaege": "10512d745cf7429ece02a58f406f42736772723fa88fb200b0ccae8b139015da",
    "team stamm": "a91293e9cb00b9d027f37162b9338946a894cf610cd0df683945f546ea0c8f10",
    "team band": "d4aebcce3fcdc102511e053cd9f921289de2a5e9bd9ab94ca3ce5b9665f5362b",
    "editor heute": "df734d2b3132d2fa1cad88aeca625ca934f404d70bb764f37e0f0d271342eb07",
    "editor gestern": "94c003422be5977b938904971c8b928b8f58121336a983336c03978ae4528e1e",
    "editor lesen": "f16b0e0bab3c7f48def4f9cea877d67cb8f45cb64c1f5b963c090bd704d0fb14"
  },
  "prod + datenschutz, design aus": {
    "mein tag": "4d9e9a7a0ba8064cb3fac614915b92a1bfb0fed65eb3ab37992d5a1b92cafdfc",
    "mein kw": "41e63f34749c43c0355bfdfddcbfe32772224a6f07775a0e84fbf8f03abf5ecd",
    "mein monat": "ce8a0634ac7aab7153f8c24e6c320c4ac9bfcc78f100cac811a4d0a5f33eab21",
    "mein jahr": "db5f707c0358a485b2008a98567a6db20c6a93fef995e8a854757ffa8b8e8ba5",
    "mein gestern": "09a1c9becc61d8e8eb85ca5ad4465609289058f46068a7a4b765886e828cbed6",
    "mein lesen": "4facb7d815e6d285724bbac9fab6338a2a30e9cf8d91a747b27768c8378f92a4",
    "mein band": "4e43d27c4c530b0308aef1a41c2e7e61bb241ce0bd132544c5f46eb9c26df5f6",
    "mein band kw": "bbe7e5e6cb6bc65d1ee1d472754f4584af1c9019c9a3f3597110f32bb0ca76ee",
    "team cockpit": "fc443e9398b7791c6dc977254e0c7f4df1370512ca4350a7987ed2eb4e4b3076",
    "team kalender": "4ee3ca96ddee792a4a205f30ed2dbce3c9753e2bac7ce61c6312f912b4f97239",
    "team lesen": "d888cb7921c6955936d811fd1811afb169b876ebafd4b2e5f8d51d0396af4cdc",
    "team vertretung": "576c49545d3950d286956b655535e53e4e7e25b88ea1bbe63a0e96a4c2e10569",
    "team auftraege": "368283a05d5502387be639821ed53d8505a8ec4432b25af987d918e27e9733c0",
    "team ablauf": "f87c6736de96de2e0b2abd785933cb130e51860ed6c4fbba53a448ab2b2ccce5",
    "team ziele": "bbf252a0aa781f615786f1c8b108bfe3b01e75f3d961a52d59a30d36b6760bd1",
    "team stand": "ef84395fea3ee5716b58531c35b8946a4d17f64be0f5f4f5147708f6a82ec5e4",
    "team vorschlaege": "10512d745cf7429ece02a58f406f42736772723fa88fb200b0ccae8b139015da",
    "team stamm": "a91293e9cb00b9d027f37162b9338946a894cf610cd0df683945f546ea0c8f10",
    "team band": "527e2c0437a60b5f8f31eb02ea30edf15a380d14872ce7567241dd0e878d4ada",
    "editor heute": "df734d2b3132d2fa1cad88aeca625ca934f404d70bb764f37e0f0d271342eb07",
    "editor gestern": "94c003422be5977b938904971c8b928b8f58121336a983336c03978ae4528e1e",
    "editor lesen": "f16b0e0bab3c7f48def4f9cea877d67cb8f45cb64c1f5b963c090bd704d0fb14"
  },
  "design an ohne Modul": {
    "mein tag": "a6daa7b25ed174695ba536e108c12a7904f9025111150f62e2705daf88a1c0d0",
    "mein kw": "3482eec2fd6258213e4658d6abc5b2ec4554e1ef4a90a73feff97af1c49d2408",
    "mein monat": "a4a8f9ae62473b1ba14d45eac88f707f8c1ae1d645eb17d20aa79209dab3200b",
    "mein jahr": "6e7791fff48ecb53293c7a4829891436421d4080603aa6b571c6da69078d8ba8",
    "mein gestern": "3b836557e0e9714806caf5984b1a7b858366d00e24eabb9282ff09a5a5d836d9",
    "mein lesen": "9c00db4361da487f8236c0a494897ff34a69fc8cac014ba46382f1ef32d86085",
    "mein band": "56e08467b0464de4fe4b3f1296291330467e77f1226b3ee047ba2819fe78c1ce",
    "mein band kw": "fe184e8534f0cad912c39ea535a598bdb6f17fce9f3f08b009ddf9d7b302e2ce",
    "team cockpit": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team kalender": "20fff15c4db5f33336c6b3292eba808939d5cba6911d79043d63e64e798b2add",
    "team lesen": "6307816416649972cce6af4dc6d3e2f2a7b72038ea137bdc2a90e750684f9052",
    "team vertretung": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team auftraege": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team ablauf": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team ziele": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team stand": "524fb2ac8fa4a6635bbdc273300da7008a9eea3fac2ee0966e6d1650c1f7b1cf",
    "team vorschlaege": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team stamm": "1fe24eeb630d193f22f95e6e775ea21faf56aa5320e62ebdc59bd7f1abc8e66d",
    "team band": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "editor heute": "15ec1c12527580093f720d0857af69d9a9eaf3f738973f3ee91548d9b71064ab",
    "editor gestern": "ebd8bad77053d188f62fbc72cd05d88f92b2e6b37fc543851d70368d356ad973",
    "editor lesen": "cce1671b8d3365d53f33465d4945eaa089925f154a933adb3190bbf3e7f764f0"
  }
};

function rendern(fall) {
  D.bandAn = false;
  D.speicher = demoSpeicherErstellen({ heute: HEUTE });
  D.speicher.hinweisAngabenSchreiben({ p_felder: { verantwortlich: "Beispiel GmbH, Musterweg 1, 00000 Musterstadt",
    kontakt: "datenschutz@beispiel.invalid", auftragsverarbeiter: "Beispiel-KI-Anbieter; Vertrag nach Art. 28 DSGVO vom 01.11.2026",
    rechtsgrundlagen: "Rechtsgrundlagen geprüft am 20.11.2026", freigabe: "Die Geschäftsführung", freigabe_am: "2026-11-24" }, p_version: 0 });
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false, enabled: false } } });
  const h = renderToStaticMarkup(<QueryClientProvider client={qc}>{FAELLE[fall]()}</QueryClientProvider>);
  D.bandAn = false;
  return h;
}

describe("design3 · clé tagesbericht:design AUS (carte de la prod) = le rendu de df25e5eebc, mêmes octets", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ } });
  afterEach(() => { vi.useRealTimers(); karte(undefined); });

  it.each(Object.keys(KARTEN))("carte « %s » : chaque écran = l'empreinte de df25e5eebc", (name) => {
    karte(KARTEN[name]);
    const ist = {};
    for (const fall of Object.keys(FAELLE)) ist[fall] = sha(rendern(fall).replaceAll("Wily", "Josan"));   // WILY-1224 : seul le nom de l'assistant a changé
    if (process.env.D3_EMPREINTE_AUFNEHMEN) { appendFileSync(process.env.D3_EMPREINTE_AUFNEHMEN, JSON.stringify({ [name]: ist }) + "\n"); return; }
    expect(ist).toEqual(EMPREINTE[name]);
    for (const fall of Object.keys(FAELLE)) {
      const h = rendern(fall);
      expect(h.length, fall).toBeGreaterThan(400);
      expect(h, fall).not.toMatch(/data-design=|tb-tagkopf|tb-kw-kopf|tb-lesen-zwei|tb-ds-link/);
    }
  });
});
