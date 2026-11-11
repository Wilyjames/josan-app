// M2.audit-verwaltung · AV-23 (ancien audit TEST-FINAL/04-SAKRA-VERWALTUNG TF-185, ENCORE PRÉSENTE sur 32i)
// — BANC .ROUGE. Faute : src/modules/verwaltung/repository.js:~2666 et ~2691 (dokumentAblaufMelden) :
// `prioritaet: weg ? "hoch" : "wichtig"` — J-30 et J-7 portent la même priorité ; le SOLL relève J-7.
// ATTENDU APRÈS CORRECTION : la cloche du palier 7 est plus haute que celle du palier 30.
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach } from "vitest";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { verwaltungRepository as V } from "../../modules/verwaltung/repository.js";
import { notificationsRepository, _resetDemo } from "../../modules/notifications/repository.js";
import * as bestand from "../../modules/verwaltung/ablaufBestand.js";

const AN = process.env.VERW_ROUGE === "1";
const MA = [{ id: "m-erf-185", name: "Erfunden, Y" }];
describe.skipIf(!AN)("AV-23 .rouge — J-7 pas plus haut que J-30", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _resetDemo(); bestand._ablaufDrosselZuruecksetzen(); });
  it("la cloche du palier 7 n'a pas la priorité de celle du palier 30", async () => {
    const t = await V.dokumentTypSpeichern({ name: "Erfundener Schein 185", kategorie: "schein", pflicht: true, warnungTage: "30, 7" });
    const d = await V.dokumentSpeichern({ mitarbeiterId: MA[0].id, typId: t.id, ablaufAm: "2026-09-30", pruefung: { status: "geprueft", wer: "Prüferin Erfunden" } });
    for (const tag of ["2026-08-31", "2026-09-23"]) { bestand._ablaufDrosselZuruecksetzen(); await V.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date(tag + "T06:00:00") }); }
    const g = (await notificationsRepository.list({ art: "dispo", drole: "verwaltung" })).filter((m) => String(m.id || "").startsWith(`dok-ablauf:${d.id}:`));
    const p30 = g.find((m) => String(m.id).endsWith(":30")); const p7 = g.find((m) => String(m.id).endsWith(":7"));
    expect(!!(p30 && p7)).toBe(true);   // témoin : deux cloches
    expect(p7.prioritaet).not.toBe(p30.prioritaet);   // ROUGE aujourd'hui : wichtig = wichtig
  });
});
