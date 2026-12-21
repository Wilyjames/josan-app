// ============================================================
//  DÉFAUT n°359 — LA CLOCHE « BELEGUNG OHNE MITARBEITER-KONTO » NE SE
//  TAIT QUE QUAND L'OCCUPATION DISPARAÎT.
//
//  Wortlaut 168 (décision de Proprietaire, 26.08, verbatim « q14)b ») :
//  SEULS les gestes qui retirent l'occupation (`loeschen`, `tagSetzen`
//  qui vide la journée) retirent la cloche ; `freigeben` et
//  `belegungAendern` (fin de séjour) ne la retirent PAS — une
//  occupation vivante sans compte sonne pour toujours, c'est le but :
//  la personne n'a jamais été prévenue, et clore son séjour ne l'a
//  pas prévenue davantage.
//
//  L'ÉTAT MESURÉ AVANT : l'émission vivait dans `belegen` seul — AUCUN
//  chemin de retrait n'existait (le tick du 21.08 avait refusé de
//  semer faute de chemin de retrait — la décision le donne), et la
//  journée posée par `tagSetzen` sans compte ne sonnait pas : deux
//  portes, une seule qui parle.
//
//  « A un compte » se juge par `gleicherName`, insensible à la casse
//  (Wortlaut 169) — le tagSetzen qui vide retrouve son homme même
//  écrit autrement. Les attendus viennent du Wortlaut 168.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { setDemo, MEM } from "../../../lib/storage.js";

const appels = { sende: [], zurueckziehen: [] };
vi.mock("../../notifications/repository.js", async (importOriginal) => {
  const reel = await importOriginal();
  return {
    ...reel,
    notificationsRepository: {
      ...reel.notificationsRepository,
      async sende(n) { appels.sende.push(n); return reel.notificationsRepository.sende(n); },
      async zurueckziehen(id) {
        appels.zurueckziehen.push(id);
        return reel.notificationsRepository.zurueckziehen(id);
      },
    },
  };
});

const { unterkunftRepository, UNTERKUNFT_BELEGUNG_EMPFAENGER, _ukGlockenRuhe } = await import("../repository.js");
const { notificationsRepository, _resetDemo } = await import("../../notifications/repository.js");

const UK = { id: "u1", name: "P-BANC-UK-359", plaetze: 3, status: "Aktiv",
  adresse: "Bahnhofstr. 2, 67059 Ludwigshafen", belegungen: [], zahlungen: [] };

async function cloches() {
  const out = [];
  for (const drole of UNTERKUNFT_BELEGUNG_EMPFAENGER) {
    const list = await notificationsRepository.list({ art: "dispo", drole });
    out.push(...list.filter((n) => n && n.typ === "unterkunft_belegung_ohne_konto"));
  }
  return out;
}

beforeEach(async () => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  _resetDemo();
  MEM["state:unterkunft"] = { unterkuenfte: [{ ...UK, belegungen: [] }] };
  MEM["state:unterkunft_zuordnungen"] = { zuordnungen: [] };
  appels.sende.length = 0;
  appels.zurueckziehen.length = 0;
});

describe("n°359 · la cloche suit l'occupation, pas le séjour", () => {
  it("① un occupant au nom SANS compte → la cloche sonne", async () => {
    await unterkunftRepository.belegen("u1",
      { name: "P-N359-Gast", von: "2026-08-20", bis: "" }, "Unterkunft"); await _ukGlockenRuhe();
    const c = await cloches();
    expect(c).toHaveLength(UNTERKUNFT_BELEGUNG_EMPFAENGER.length);
    expect(c[0].text).toContain("P-N359-Gast");
    expect(c[0].text).toContain("NICHT benachrichtigt");
  });

  it("② fin de séjour (`freigeben`) → elle sonne ENCORE", async () => {
    const b = await unterkunftRepository.belegen("u1",
      { name: "P-N359-Gast", von: "2026-08-20", bis: "" }, "Unterkunft"); await _ukGlockenRuhe();
    await unterkunftRepository.freigeben("u1", b.id, "2026-08-25", "Unterkunft"); await _ukGlockenRuhe();
    // S55 (05.09) : UNE cloche PAR destinataire — le compte se lit sur la
    // liste des destinataires, jamais sur un chiffre écrit à la main.
    expect(await cloches(), "clore le séjour n'a prévenu personne")
      .toHaveLength(UNTERKUNFT_BELEGUNG_EMPFAENGER.length);
    expect(appels.zurueckziehen.filter((id) => id.includes("uk-belegt-namenlos"))).toHaveLength(0);
  });

  it("③ `belegungAendern` (borner, renommer) → elle sonne encore", async () => {
    const b = await unterkunftRepository.belegen("u1",
      { name: "P-N359-Gast", von: "2026-08-20", bis: "" }, "Unterkunft"); await _ukGlockenRuhe();
    await unterkunftRepository.belegungAendern("u1", b.id, { bis: "2026-08-22" }, "Unterkunft"); await _ukGlockenRuhe();
    expect(await cloches()).toHaveLength(UNTERKUNFT_BELEGUNG_EMPFAENGER.length);
  });

  it("④ `tagSetzen` qui VIDE la période d'un jour → elle se tait", async () => {
    await unterkunftRepository.tagSetzen(
      { name: "P-N359-Gast", datum: "2026-08-21", unterkunftId: "u1" }, "Unterkunft"); await _ukGlockenRuhe();
    expect(await cloches(), "la journée sans compte sonne (l'émission divergeait)")
      .toHaveLength(UNTERKUNFT_BELEGUNG_EMPFAENGER.length);
    // le MÊME homme, écrit AUTREMENT (Wortlaut 169) : la journée part quand même
    await unterkunftRepository.tagSetzen(
      { name: "p-n359-gast", datum: "2026-08-21", unterkunftId: null }, "Unterkunft"); await _ukGlockenRuhe();
    expect(await cloches(), "l'occupation a disparu — la cloche aussi").toHaveLength(0);
  });

  it("⑤ `loeschen` la maison → les occupations partent, les cloches avec", async () => {
    await unterkunftRepository.belegen("u1",
      { name: "P-N359-Gast", von: "2026-08-20", bis: "" }, "Unterkunft"); await _ukGlockenRuhe();
    await unterkunftRepository.belegen("u1",
      { name: "P-N359-Zweiter", von: "2026-08-21", bis: "" }, "Unterkunft"); await _ukGlockenRuhe();
    expect(await cloches()).toHaveLength(2 * UNTERKUNFT_BELEGUNG_EMPFAENGER.length);
    await unterkunftRepository.loeschen("u1", "Unterkunft", "P-Banc"); await _ukGlockenRuhe();
    expect(await cloches()).toHaveLength(0);
  });

  it("⑥ CONTRE-ÉPREUVE : un occupant AVEC compte ne sonne jamais ici", async () => {
    await unterkunftRepository.belegen("u1",
      { maId: "ma-x", name: "P-N359-Konto", von: "2026-08-20", bis: "" }, "Unterkunft"); await _ukGlockenRuhe();
    expect(await cloches()).toHaveLength(0);
    expect(appels.sende.some((n) => n.typ === "unterkunft_zugewiesen"),
      "lui, il est prévenu pour de bon").toBe(true);
  });

  it("⑦ le séjour long que `tagSetzen` BORNE (déménagement) garde sa cloche — l'occupation vit encore", async () => {
    await unterkunftRepository.belegen("u1",
      { name: "P-N359-Gast", von: "2026-08-18", bis: "" }, "Unterkunft"); await _ukGlockenRuhe();
    // le 21.08 il est ailleurs : la période est bornée au 20.08, PAS vidée
    await unterkunftRepository.tagSetzen(
      { name: "P-N359-Gast", datum: "2026-08-21", unterkunftId: null }, "Unterkunft"); await _ukGlockenRuhe();
    expect(await cloches(), "bornée n'est pas disparue")
      .toHaveLength(UNTERKUNFT_BELEGUNG_EMPFAENGER.length);
  });
});
