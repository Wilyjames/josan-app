// ============================================================
//  n°94 (nuit 21.11.2026, M8.personal ; M6 17bu, voie (b)) — SCHWARZES BRETT : LA SIGNATURE PORTE LA VERSION VUE.
//  « gelesen & verstanden ✓ » comptait si l'instant de la signature (horloge du téléphone) venait APRÈS le dernier
//  changement de fond (horloge du bureau) : bureau en avance, la signature était écrite et pas comptée, le bouton
//  revenait sans un mot (banc rouge du bus material/bancs-rouges/anschlag-lesung-zwei-uhren.test.js).
//  Voie (a) — antidater/corriger l'heure — REFUSÉE. Sous la clé NEUVE `anschlaege:version_signiert_1121` (AUS) :
//  la signature est écrite { wann, stand } — `wann` l'heure vraie du téléphone, `stand` la version que l'écran
//  montrait (lue dans la liste du crochet, PAS relue au clic) ; elle compte si cette version est encore celle en
//  vigueur. Aucune heure n'est fabriquée. Les signatures d'aujourd'hui (chaînes) se lisent comme avant.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { setDemo, MEM } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { anschlaegeRepository } from "../../modules/anschlaege/repository.js";
import { hatGueltigGelesen, lesungGueltig } from "../../modules/anschlaege/logic.js";
import { maBrettAnsicht } from "../../modules/maTeamB2/maBrettAnsicht.js";

const SCHALTER = "anschlaege:version_signiert_1121";
const BUERO = { von: "P-Bank Leitung", vonRolle: "einsatzleiter" };
const T0 = Date.parse("2026-11-23T08:00:00.000Z");
const HOOKS_SRC = readFileSync(new URL("../../modules/anschlaege/hooks.js", import.meta.url), "utf8");
const stand = async (id) => ({ a: ((await anschlaegeRepository.list()).items || []).find((x) => x.id === id), les: await anschlaegeRepository.lesungen() });

/** Le bureau (en avance de 3 min) corrige à 08:10 vraies ; le téléphone (juste) signe à 08:11 ce qu'il AFFICHE. */
async function zweiUhren(gesehen) {
  vi.setSystemTime(T0);
  const { anschlag } = await anschlaegeRepository.erstellen({ titel: "P-Bank Treffpunkt", text: "Tor 1", zielgruppe: "alle", ...BUERO });
  const alt = (await stand(anschlag.id)).a;
  vi.setSystemTime(T0 + 13 * 60000);
  await anschlaegeRepository.aendern({ id: anschlag.id, text: "Tor 2", grund: "Tor geändert", ...BUERO });
  const neu = (await stand(anschlag.id)).a;
  vi.setSystemTime(T0 + 11 * 60000);
  const vu = gesehen === "neu" ? neu : alt;
  await anschlaegeRepository.alsGelesen({ id: anschlag.id, leserId: "m-anna", stand: vu.inhaltGeaendertAm || null });
  return { id: anschlag.id, ...(await stand(anschlag.id)) };
}

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; vi.useFakeTimers({ toFake: ["Date"] }); });
afterEach(() => { vi.useRealTimers(); setDemo(false); _readFromFuerBank(null); });

describe("n°94 · clé « an »", () => {
  beforeEach(() => _readFromFuerBank({ [SCHALTER]: "an" }));
  it("le bureau avance de 3 min, le Mitarbeiter signe le NOUVEAU texte qu'il voit : la signature COMPTE, l'heure écrite est la vraie", async () => {
    const s = await zweiUhren("neu");
    const sig = s.les[s.id]["m-anna"];
    expect(sig).toEqual({ wann: new Date(T0 + 11 * 60000).toISOString(), stand: s.a.inhaltGeaendertAm });
    expect(hatGueltigGelesen(s.a, s.les, "m-anna")).toBe(true);
  });
  it("il signe l'ANCIENNE version encore affichée chez lui : elle ne compte pas (c'est la version vue qui est signée)", async () => {
    const s = await zweiUhren("alt");
    expect(hatGueltigGelesen(s.a, s.les, "m-anna")).toBe(false);
  });
  it("le bureau corrige APRÈS la signature : la signature tombe (« Bitte erneut lesen »), et la nouvelle signature la remplace", async () => {
    const s = await zweiUhren("neu");
    vi.setSystemTime(T0 + 20 * 60000);
    await anschlaegeRepository.aendern({ id: s.id, text: "Tor 3", grund: "noch einmal", ...BUERO });
    const s2 = await stand(s.id);
    expect(hatGueltigGelesen(s2.a, s2.les, "m-anna")).toBe(false);
    await anschlaegeRepository.alsGelesen({ id: s.id, leserId: "m-anna", stand: s2.a.inhaltGeaendertAm });
    const s3 = await stand(s.id);
    expect(hatGueltigGelesen(s3.a, s3.les, "m-anna")).toBe(true);
  });
  it("la date de signature reste lisible : la Rücknahme journalise l'heure, pas un objet ; la vue Brett du Mitarbeiter lit l'objet", async () => {
    const s = await zweiUhren("neu");
    const karte = maBrettAnsicht([s.a], { lesungen: s.les, leserId: "m-anna" }).karten[0];
    expect([karte.gelesen, karte.erneut, karte.knopf]).toEqual([true, false, false]);
    const r = await anschlaegeRepository.lesungZuruecknehmen({ id: s.id, leserId: "m-anna", grund: "Versehen", ...BUERO });
    expect(r.wann).toBe(new Date(T0 + 11 * 60000).toISOString());
  });
  it("le crochet passe la version de la liste AFFICHÉE (ref), pas une relecture au clic", () => {
    expect(HOOKS_SRC).toMatch(/alsGelesen\(\{ id, leserId: id2, stand: gesehenerStand\(ref\.current\.liste, id\) \}\)/);
  });
});

describe("n°94 · lecture des deux formes (indépendante de la clé : un retour arrière garde les signatures posées)", () => {
  const A = { id: "x", inhaltGeaendertAm: "2026-11-23T08:13:00.000Z" };
  it("chaîne : la règle d'aujourd'hui ; objet : la version", () => {
    expect(lesungGueltig(A, "2026-11-23T08:11:00.000Z")).toBe(false);
    expect(lesungGueltig(A, { wann: "2026-11-23T08:11:00.000Z", stand: "2026-11-23T08:13:00.000Z" })).toBe(true);
    expect(lesungGueltig(A, { wann: "2026-11-23T08:20:00.000Z", stand: null })).toBe(false);
    expect(lesungGueltig({ id: "y" }, { wann: "2026-11-23T08:20:00.000Z", stand: null })).toBe(true);
  });
});

describe("n°94 · TÉMOIN — clé ÉTEINTE : aujourd'hui, octet pour octet (chaîne, deux horloges)", () => {
  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`clé ${name} → signature chaîne, pas comptée quand le bureau avance`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [SCHALTER]: wert });
      const s = await zweiUhren("neu");
      expect(s.les[s.id]["m-anna"]).toBe(new Date(T0 + 11 * 60000).toISOString());
      expect(hatGueltigGelesen(s.a, s.les, "m-anna")).toBe(false);
    });
});
