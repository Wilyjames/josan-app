// ============================================================
//  BA-06 · RETEST l.261 (M2.audit-verwaltung) — LA CLOCHE DU BUREAU
//  « Dokument läuft ab » NE GARDE PLUS LA LANGUE DE QUI L'A ÉCRITE.
//
//  dokumentAblaufMelden traduisait titre et texte par `tt` CHEZ L'ÉCRIVAIN :
//  ouvert par une Verwaltung en français, l'avis partait en français à tout
//  le bureau. Désormais : allemand de source + `textTeile`, traduits chez le
//  lecteur (n°163, S22), comme la cloche du porteur. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { verwaltungRepository } from "../repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { textAusTeilen } from "../../notifications/ereignisse.js";

const MA = [{ id: "ba06-ma", name: "Erfunden, Person" }];
const VERW = { art: "dispo", drole: "verwaltung" };

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
afterEach(() => setActiveLang("de"));

describe("BA-06 RETEST l.261 · cloche dispo:verwaltung en langue source", () => {
  it("écrite par un poste en français, la cloche reste allemande et porte ses textTeile", async () => {
    const t = await verwaltungRepository.dokumentTypSpeichern({ name: "BA06 Schein", kategorie: "schein", pflicht: true, warnungTage: "60, 30, 7" });
    const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: "ba06-ma", typId: t.id, ablaufAm: "2026-09-30",
      pruefung: { status: "geprueft", wer: "BA06" } });
    setActiveLang("fr");
    const r = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-08-01T06:00:00") });
    expect(r.gesendet).toBe(1);
    setActiveLang("de");
    const g = (await notificationsRepository.list(VERW)).find((m) => String(m.id || "").startsWith(`dok-ablauf:${d.id}:`));
    expect(g, "la cloche existe").toBeTruthy();
    expect(g.titel).toBe("Dokument läuft ab");
    expect(g.text).toContain(" — bis 30.09.2026");
    expect(Array.isArray(g.textTeile)).toBe(true);
    expect(textAusTeilen(g.textTeile, (x) => x)).toContain("bis 30.09.2026");
  });
});
