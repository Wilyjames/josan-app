// ============================================================
//  Nuit 21.11 · M8.personal — « DOKUMENT ANGEFORDERT » SE SOLDE QUAND LA PIÈCE EST LÀ.
//
//  Circuit : la Verwaltung réclame une pièce à un Mitarbeiter
//  (`verwaltungRepository.dokumentAnfordern`, radar / Unterlagenkasten) →
//  cloche « Dokument angefordert » chez lui (wichtig, id déterministe
//  `dokument-angefordert:<maId>:<typId>`) ET carton « Dokument angefordert …
//  · von der Verwaltung » dans son profil (ProfilMaquette, tant que la cloche
//  n'est pas lue). Il apporte la pièce ; la Verwaltung l'enregistre
//  (`dokumentSpeichern`). RIEN ne retirait la cloche : l'homme gardait la
//  réclamation d'une pièce déjà au dossier, jusqu'à la marquer lue lui-même.
//  §11.1 de la maison : « la notification disparaît quand le problème est résolu ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { verwaltungRepository as V, VERWALTUNG_KEY } from "../../modules/verwaltung/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { ANFORDERUNG_ERLEDIGT, anforderungErledigtAn } from "../../modules/verwaltung/anforderungGlocke.js";

const MA = "m01";
const typLegen = async (name) => {
  const t = await V.dokumentTypSpeichern({ name, kategorie: "qualifikation", pflicht: true });
  const S = await sGet(VERWALTUNG_KEY, {});
  return (t && t.id) || (S.dokumentTypen || []).find((x) => x.name === name).id;
};
const offen = async () => ((await notificationsRepository.meldungenVomTyp(["dokument_angefordert"])) || []).map((m) => m.id).sort();

const schalter = (wert) => _readFromFuerBank(wert == null ? {} : { [ANFORDERUNG_ERLEDIGT]: wert });
beforeEach(() => { schalter("an"); setDemo(false); for (const k of Object.keys(MEM)) delete MEM[k]; setVerlaufAkteur({ name: "Bank", rolle: "verwaltung" }); });
afterEach(() => { vi.restoreAllMocks(); _readFromFuerBank(null); });

describe("verwaltung · la pièce enregistrée solde sa réclamation", () => {
  it("la pièce NEUVE du type réclamé retire la cloche ; la réclamation d'un AUTRE type reste", async () => {
    const tA = await typLegen("Bank-Nachweis A n1121"), tB = await typLegen("Bank-Nachweis B n1121");
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId: tA, akteur: "Bank" });
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId: tB, akteur: "Bank" });
    expect(await offen()).toEqual([`dokument-angefordert:${MA}:${tA}`, `dokument-angefordert:${MA}:${tB}`].sort());
    await V.dokumentSpeichern({ mitarbeiterId: MA, typId: tA, ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" });
    await vi.waitFor(async () => expect(await offen()).toEqual([`dokument-angefordert:${MA}:${tB}`]));
  });

  it("le RENOUVELLEMENT (nouvelle échéance sur la pièce existante) la retire aussi ; une simple note, non", async () => {
    const t = await typLegen("Bank-Nachweis C n1121");
    const d = await V.dokumentSpeichern({ mitarbeiterId: MA, typId: t, ausgestelltAm: "2025-01-10", ablaufAm: "2026-01-10" });
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId: t, dokumentId: d.id, akteur: "Bank" });
    await V.dokumentSpeichern({ ...d, notiz: "angerufen" });
    await new Promise((r) => setTimeout(r, 60));
    expect(await offen(), "une note ne règle rien").toEqual([`dokument-angefordert:${MA}:${t}`]);
    await V.dokumentSpeichern({ ...d, ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" });
    await vi.waitFor(async () => expect(await offen()).toEqual([]));
  });

  it("la pièce d'un AUTRE homme ne touche pas la réclamation", async () => {
    const t = await typLegen("Bank-Nachweis D n1121");
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId: t, akteur: "Bank" });
    await V.dokumentSpeichern({ mitarbeiterId: "m02", typId: t, ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" });
    await new Promise((r) => setTimeout(r, 60));
    expect(await offen()).toEqual([`dokument-angefordert:${MA}:${t}`]);
  });

  it("HORS LIGNE : la porte des cloches ne répond jamais — l'enregistrement rend la main, la pièce est écrite", async () => {
    const t = await typLegen("Bank-Nachweis E n1121");
    await V.dokumentAnfordern({ mitarbeiterId: MA, typId: t, akteur: "Bank" });
    vi.spyOn(notificationsRepository, "zurueckziehenAlle").mockReturnValue(new Promise(() => {}));
    const r = await Promise.race([
      V.dokumentSpeichern({ mitarbeiterId: MA, typId: t, ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" }),
      new Promise((ok) => setTimeout(() => ok("HAENGT"), 1500)),
    ]);
    expect(r).not.toBe("HAENGT");
    expect(r && r.id).toBeTruthy();
    const S = await sGet(VERWALTUNG_KEY, {});
    expect((S.maDokumente || []).some((d) => d.id === r.id)).toBe(true);
  });

  it("TÉMOIN — clé AUS (absente, ou toute valeur autre que « an ») : aujourd'hui, la porte des cloches n'est pas appelée, la réclamation reste", async () => {
    for (const wert of [null, "aus", "ein", true]) {
      schalter(wert);
      expect(anforderungErledigtAn(), String(wert)).toBe(false);
      const t = await typLegen("Bank-Nachweis F n1121 " + String(wert));
      await V.dokumentAnfordern({ mitarbeiterId: MA, typId: t, akteur: "Bank" });
      const tuer = vi.spyOn(notificationsRepository, "zurueckziehenAlle");
      await V.dokumentSpeichern({ mitarbeiterId: MA, typId: t, ausgestelltAm: "2026-11-20", ablaufAm: "2027-11-20" });
      await new Promise((r) => setTimeout(r, 60));
      expect(tuer, String(wert)).not.toHaveBeenCalled();
      expect(await offen()).toContain(`dokument-angefordert:${MA}:${t}`);
      tuer.mockRestore();
    }
  });
});
