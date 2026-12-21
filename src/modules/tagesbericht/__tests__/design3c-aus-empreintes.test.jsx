// ============================================================
//  TAGESBERICHT · DESIGN3C (M8 design3c, 26.11.2026 : Cockpit, Offene Punkte, Lesen, Ziele, Kalender) — CLÉ
//  tagesbericht:design AUS = LE RENDU DE LA BASE df25e5eebc, MÊMES OCTETS. Les cartes sont celles de la PROD (audit
//  TB.2 prod 2 : 24 clés AN, datenschutz / dialog / aufbewahrung_loeschen AUS), clé design « aus » ou absente, puis
//  dialog ou datenschutz rallumées, et design « an » SANS le module. Les écrans de CE lot seulement : Team › Cockpit
//  (Monat, KW, Jahr, avec et sans bande), Kalender, Lesen (le choix ; une personne en Jahr, Monat, KW, Tag), Ziele.
//  Aucune personne réelle : la démo de la maison (noms inventés, uuid inventés).
// ============================================================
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
  useHinweisAngaben: ({ an = true } = {}) => ({ angaben: an ? D.speicher.hinweisAngabenLesen() : null, laedt: false, fehler: null, neuLaden: () => {}, schreiben: async () => null, laeuft: false }),
  tagesberichtNeuLaden: () => {},
}));

import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { demoSpeicherErstellen, DEMO_PROFILE } from "../demo.js";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import TeamCockpit from "../components/TeamCockpit.jsx";
import PersonLeser from "../components/PersonLeser.jsx";
import ZieleTeam from "../components/ZieleTeam.jsx";
import TeamKalender from "../components/TeamKalender.jsx";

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


const team = () => D.speicher.team({ von: "2026-11-01", bis: "2026-11-30" });
const FAELLE = {
  ...Object.fromEntries(["cockpit", "kalender", "lesen", "ziele"].map((t) => ["team " + t, () => <TagesberichteTeam heute={HEUTE} start={t} />])),
  "team band cockpit": () => { D.bandAn = true; return <TagesberichteTeam heute={HEUTE} start="cockpit" />; },
  "cockpit kw": () => <TeamCockpit von="2026-11-23" bis="2026-11-29" heute={HEUTE} />,
  "cockpit kw zwei monate": () => <TeamCockpit von="2026-11-30" bis="2026-12-06" heute={HEUTE} />,
  "cockpit jahr": () => <TeamCockpit von="2026-01-01" bis="2026-12-31" heute={HEUTE} />,
  "cockpit monat": () => <TeamCockpit von="2026-11-01" bis="2026-11-30" heute={HEUTE} />,
  "lesen wahl": () => <PersonLeser profil={null} personen={team().personen} namen={{}} onWahl={() => {}} />,
  "lesen wahl laedt": () => <PersonLeser profil={null} personen={[]} laden onWahl={() => {}} />,
  ...Object.fromEntries(["tag", "kw", "monat", "jahr"].map((a) => ["lesen " + a, () => <PersonLeser profil={DEMO_PROFILE.ben} personen={team().personen}
    namen={{}} datum={a === "tag" ? GESTERN : "2026-11-01"} ansicht={a} onWahl={() => {}} />])),
  "ziele": () => <ZieleTeam heute={HEUTE} namen={{}} />,
  "kalender": () => <TeamKalender team={team()} von="2026-11-01" bis="2026-11-30" heute={HEUTE} namen={{}} laden={false} fehler={null} onTagOeffnen={() => {}} />,
};

// Les empreintes de df25e5eebc (origin/m9/tb-schrift2), AVANT ce lot, par CE banc (D3C_EMPREINTE_AUFNEHMEN).
// DSGVO2 (28.11, ordre permanent de la propriétaire) : la Hindernis-Tafel et « Hindernisse & Unterstützung » retirés de
//  l'affichage — seuls les écrans « ziele » / « team ziele » REMESURÉS ; les composants de 1fbe2bc068 remis redonnent les anciennes.
const EMPREINTE = {
  "prod, design aus": {
    "team cockpit": "fc443e9398b7791c6dc977254e0c7f4df1370512ca4350a7987ed2eb4e4b3076",
    "team kalender": "4ee3ca96ddee792a4a205f30ed2dbce3c9753e2bac7ce61c6312f912b4f97239",
    "team lesen": "d888cb7921c6955936d811fd1811afb169b876ebafd4b2e5f8d51d0396af4cdc",
    "team ziele": "bbf252a0aa781f615786f1c8b108bfe3b01e75f3d961a52d59a30d36b6760bd1",
    "team band cockpit": "527e2c0437a60b5f8f31eb02ea30edf15a380d14872ce7567241dd0e878d4ada",
    "cockpit kw": "9c0f1a3b0d011db734812beb9eb85219073cd2a7426151ae7f53c2a17ee9517b",
    "cockpit kw zwei monate": "a31f911dc53a7cbf7b9fbc73f809bbf52009fb29032cf12f75c624208a92af6a",
    "cockpit jahr": "437cc78d6564661ba6ba91a2c5a49d29cd2e997bb3637b81363f3e6a999e187b",
    "cockpit monat": "dbf8eee54fc10bf5cb2c9d6d7de517346d6d966d106ec3c9a6bf5c64a2feb703",
    "lesen wahl": "7f031abfd564b276723f6637229f5821a78cc5ff211f56b27801ae242f8f75b7",
    "lesen wahl laedt": "6a1d6ebbdee3170212a8382672702feec464fe62bf3f473b0778ba3540ce8466",
    "lesen tag": "da306582976e3d3b2bce617445ca8e453269979f0e2038918045378f9ea54cdb",
    "lesen kw": "785f22df9d292bf8d012b1579090ea22722bf8fd209f88685849818479da3dbb",
    "lesen monat": "0d7faafb4f00515fd0a997e1176a3dfdcd6dc831dd674ed4ffb93220d7abe6b9",
    "lesen jahr": "a357d374bc804d3e40c3a9450b84204aa06c1571b13d26f3db5b9412d4b4620b",
    "ziele": "41bf3b2adfc4df4aef88175f95c26a117f3c6daaa0bf575467f262c47acb1876",
    "kalender": "0e7a22f75f37bf79d163646f56ee8214c73179dd1c1f5befab79d710558d5b11"
  },
  "prod, design absent": {
    "team cockpit": "fc443e9398b7791c6dc977254e0c7f4df1370512ca4350a7987ed2eb4e4b3076",
    "team kalender": "4ee3ca96ddee792a4a205f30ed2dbce3c9753e2bac7ce61c6312f912b4f97239",
    "team lesen": "d888cb7921c6955936d811fd1811afb169b876ebafd4b2e5f8d51d0396af4cdc",
    "team ziele": "bbf252a0aa781f615786f1c8b108bfe3b01e75f3d961a52d59a30d36b6760bd1",
    "team band cockpit": "527e2c0437a60b5f8f31eb02ea30edf15a380d14872ce7567241dd0e878d4ada",
    "cockpit kw": "9c0f1a3b0d011db734812beb9eb85219073cd2a7426151ae7f53c2a17ee9517b",
    "cockpit kw zwei monate": "a31f911dc53a7cbf7b9fbc73f809bbf52009fb29032cf12f75c624208a92af6a",
    "cockpit jahr": "437cc78d6564661ba6ba91a2c5a49d29cd2e997bb3637b81363f3e6a999e187b",
    "cockpit monat": "dbf8eee54fc10bf5cb2c9d6d7de517346d6d966d106ec3c9a6bf5c64a2feb703",
    "lesen wahl": "7f031abfd564b276723f6637229f5821a78cc5ff211f56b27801ae242f8f75b7",
    "lesen wahl laedt": "6a1d6ebbdee3170212a8382672702feec464fe62bf3f473b0778ba3540ce8466",
    "lesen tag": "da306582976e3d3b2bce617445ca8e453269979f0e2038918045378f9ea54cdb",
    "lesen kw": "785f22df9d292bf8d012b1579090ea22722bf8fd209f88685849818479da3dbb",
    "lesen monat": "0d7faafb4f00515fd0a997e1176a3dfdcd6dc831dd674ed4ffb93220d7abe6b9",
    "lesen jahr": "a357d374bc804d3e40c3a9450b84204aa06c1571b13d26f3db5b9412d4b4620b",
    "ziele": "41bf3b2adfc4df4aef88175f95c26a117f3c6daaa0bf575467f262c47acb1876",
    "kalender": "0e7a22f75f37bf79d163646f56ee8214c73179dd1c1f5befab79d710558d5b11"
  },
  "prod + dialog, design aus": {
    "team cockpit": "e9b9ae2dce6a1c67a2ac2b886621362141d23525d9db7b3f2763de7ef8ea3924",
    "team kalender": "4ee3ca96ddee792a4a205f30ed2dbce3c9753e2bac7ce61c6312f912b4f97239",
    "team lesen": "d888cb7921c6955936d811fd1811afb169b876ebafd4b2e5f8d51d0396af4cdc",
    "team ziele": "bbf252a0aa781f615786f1c8b108bfe3b01e75f3d961a52d59a30d36b6760bd1",
    "team band cockpit": "d4aebcce3fcdc102511e053cd9f921289de2a5e9bd9ab94ca3ce5b9665f5362b",
    "cockpit kw": "9c0f1a3b0d011db734812beb9eb85219073cd2a7426151ae7f53c2a17ee9517b",
    "cockpit kw zwei monate": "a31f911dc53a7cbf7b9fbc73f809bbf52009fb29032cf12f75c624208a92af6a",
    "cockpit jahr": "437cc78d6564661ba6ba91a2c5a49d29cd2e997bb3637b81363f3e6a999e187b",
    "cockpit monat": "dbf8eee54fc10bf5cb2c9d6d7de517346d6d966d106ec3c9a6bf5c64a2feb703",
    "lesen wahl": "7f031abfd564b276723f6637229f5821a78cc5ff211f56b27801ae242f8f75b7",
    "lesen wahl laedt": "6a1d6ebbdee3170212a8382672702feec464fe62bf3f473b0778ba3540ce8466",
    "lesen tag": "e06dac64b976716543c0139ebfa5f40eddd907294a79406fd6cfd4a76db007af",
    "lesen kw": "785f22df9d292bf8d012b1579090ea22722bf8fd209f88685849818479da3dbb",
    "lesen monat": "0d7faafb4f00515fd0a997e1176a3dfdcd6dc831dd674ed4ffb93220d7abe6b9",
    "lesen jahr": "a357d374bc804d3e40c3a9450b84204aa06c1571b13d26f3db5b9412d4b4620b",
    "ziele": "41bf3b2adfc4df4aef88175f95c26a117f3c6daaa0bf575467f262c47acb1876",
    "kalender": "0e7a22f75f37bf79d163646f56ee8214c73179dd1c1f5befab79d710558d5b11"
  },
  "prod + datenschutz, design aus": {
    "team cockpit": "fc443e9398b7791c6dc977254e0c7f4df1370512ca4350a7987ed2eb4e4b3076",
    "team kalender": "4ee3ca96ddee792a4a205f30ed2dbce3c9753e2bac7ce61c6312f912b4f97239",
    "team lesen": "d888cb7921c6955936d811fd1811afb169b876ebafd4b2e5f8d51d0396af4cdc",
    "team ziele": "bbf252a0aa781f615786f1c8b108bfe3b01e75f3d961a52d59a30d36b6760bd1",
    "team band cockpit": "527e2c0437a60b5f8f31eb02ea30edf15a380d14872ce7567241dd0e878d4ada",
    "cockpit kw": "9c0f1a3b0d011db734812beb9eb85219073cd2a7426151ae7f53c2a17ee9517b",
    "cockpit kw zwei monate": "a31f911dc53a7cbf7b9fbc73f809bbf52009fb29032cf12f75c624208a92af6a",
    "cockpit jahr": "437cc78d6564661ba6ba91a2c5a49d29cd2e997bb3637b81363f3e6a999e187b",
    "cockpit monat": "dbf8eee54fc10bf5cb2c9d6d7de517346d6d966d106ec3c9a6bf5c64a2feb703",
    "lesen wahl": "7f031abfd564b276723f6637229f5821a78cc5ff211f56b27801ae242f8f75b7",
    "lesen wahl laedt": "6a1d6ebbdee3170212a8382672702feec464fe62bf3f473b0778ba3540ce8466",
    "lesen tag": "d16280d19dcbd2d124e6d3e67a474ff10039c7e12ddf40b40d1b17cae621fa47",
    "lesen kw": "785f22df9d292bf8d012b1579090ea22722bf8fd209f88685849818479da3dbb",
    "lesen monat": "0d7faafb4f00515fd0a997e1176a3dfdcd6dc831dd674ed4ffb93220d7abe6b9",
    "lesen jahr": "a357d374bc804d3e40c3a9450b84204aa06c1571b13d26f3db5b9412d4b4620b",
    "ziele": "41bf3b2adfc4df4aef88175f95c26a117f3c6daaa0bf575467f262c47acb1876",
    "kalender": "0e7a22f75f37bf79d163646f56ee8214c73179dd1c1f5befab79d710558d5b11"
  },
  "design an ohne Modul": {
    "team cockpit": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team kalender": "20fff15c4db5f33336c6b3292eba808939d5cba6911d79043d63e64e798b2add",
    "team lesen": "6307816416649972cce6af4dc6d3e2f2a7b72038ea137bdc2a90e750684f9052",
    "team ziele": "3995e957236ac1d67dc9c151a1665f9f3948565743d5964c4e4a238cc7a729ec",
    "team band cockpit": "607c2a8cdefcbc2b033730c7097848b125620fd567caf7968cc62977f640029c",
    "cockpit kw": "7cb37c0302e5b2191234d880457ab61240d5bdcc451092b907c21a53393e7f08",
    "cockpit kw zwei monate": "f014d662108f43598c39d8b1299348558582d29149927c7f5ba440708784b12b",
    "cockpit jahr": "d05b634b72ceef593e97aa64a6a965585e45f19ad00eb8736bb80052f2257f8a",
    "cockpit monat": "feeb6dc1b1bcc9c4bd7dfe653654c6b4a5a890d5ff0e7a5d57ef57944004c5f4",
    "lesen wahl": "7f031abfd564b276723f6637229f5821a78cc5ff211f56b27801ae242f8f75b7",
    "lesen wahl laedt": "6a1d6ebbdee3170212a8382672702feec464fe62bf3f473b0778ba3540ce8466",
    "lesen tag": "9c789943fa54c384488d019b92c7e3728048f3df0714bf9442b004de6c58e46d",
    "lesen kw": "785f22df9d292bf8d012b1579090ea22722bf8fd209f88685849818479da3dbb",
    "lesen monat": "0d7faafb4f00515fd0a997e1176a3dfdcd6dc831dd674ed4ffb93220d7abe6b9",
    "lesen jahr": "a357d374bc804d3e40c3a9450b84204aa06c1571b13d26f3db5b9412d4b4620b",
    "ziele": "41bf3b2adfc4df4aef88175f95c26a117f3c6daaa0bf575467f262c47acb1876",
    "kalender": "0e7a22f75f37bf79d163646f56ee8214c73179dd1c1f5befab79d710558d5b11"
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

describe("design3c · clé tagesbericht:design AUS (carte de la prod) = le rendu de df25e5eebc, mêmes octets", () => {
  beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JETZT); try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ } });
  afterEach(() => { vi.useRealTimers(); karte(undefined); });

  it.each(Object.keys(KARTEN))("carte « %s » : chaque écran = l'empreinte de df25e5eebc", (name) => {
    karte(KARTEN[name]);
    const ist = {};
    for (const fall of Object.keys(FAELLE)) ist[fall] = sha(rendern(fall));
    if (process.env.D3C_EMPREINTE_AUFNEHMEN) { appendFileSync(process.env.D3C_EMPREINTE_AUFNEHMEN, JSON.stringify({ [name]: ist }) + "\n"); return; }
    expect(ist).toEqual(EMPREINTE[name]);
    for (const fall of Object.keys(FAELLE)) {
      const h = rendern(fall);
      expect(h.length, fall).toBeGreaterThan(fall === "lesen wahl laedt" ? 100 : 400);
      expect(h, fall).not.toMatch(/data-design=|tb-cp-|tb-lz-|tb-zt-|tb-tk-/);
    }
  });
});
