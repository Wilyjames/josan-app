// ============================================================
//  r29c-04 (11.11.2026) — DIE ABLAUF-GLOCKE DES BÜROS LIEST DAS DATUM DEUTSCH.
//  Die Glocke des Mitarbeiters sagt « gültig bis 01.11.2026 » (S22 : « la date
//  se lit en ALLEMAND, jamais en ISO brut »). Dieselbe Tür schrieb dem Büro
//  « — bis 2026-11-01 » und « seit 2026-11-01 abgelaufen ». Familie P076-F6 /
//  P096-07 (ISO-Datum am Schirm).
//  Die Kennung behält das ISO-Datum : kein Palier klingelt ein zweites Mal.
//  ERFUNDENE DATEN.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../lib/storage.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";

const MA = [{ id: "ma-r29c-4", name: "Muster, Ana" }];
const glocken = async (dokId) => (await notificationsRepository.list({ art: "dispo", drole: "verwaltung" }))
  .filter((m) => String(m.id || "").startsWith(`dok-ablauf:${dokId}:`));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

async function decor() {
  const t = await verwaltungRepository.dokumentTypSpeichern({ name: "Muster-Schein", kategorie: "qualifikation", pflicht: false, warnungTage: [30, 7] });
  const d = await verwaltungRepository.dokumentSpeichern({ mitarbeiterId: MA[0].id, typId: t.id, ablaufAm: "2026-11-01",
    pruefung: { status: "geprueft", wer: "Verwaltung Muster" } });
  return d;
}

describe("r29c-04 · « Dokument läuft ab » / « ABGELAUFEN » beim Büro : TT.MM.JJJJ", () => {
  it("läuft ab : « bis 01.11.2026 », kein ISO im Text, ISO bleibt in der Kennung", async () => {
    const d = await decor();
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-10-20T08:00:00") });
    const g = await glocken(d.id);
    expect(g).toHaveLength(1);
    expect(g[0].id).toBe(`dok-ablauf:${d.id}:2026-11-01:30`);
    expect(g[0].text).toContain("bis 01.11.2026");
    expect(g[0].text).not.toContain("2026-11-01");
  });
  it("abgelaufen : « seit 01.11.2026 abgelaufen »", async () => {
    const d = await decor();
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-11-05T08:00:00") });
    const g = (await glocken(d.id)).filter((m) => /ABGELAUFEN/.test(m.titel));
    expect(g).toHaveLength(1);
    expect(g[0].text).toContain("seit 01.11.2026 abgelaufen");
    expect(g[0].text).not.toContain("2026-11-01");
  });
  it("derselbe Palier klingelt nicht zweimal", async () => {
    const d = await decor();
    await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-10-20T08:00:00") });
    const r = await verwaltungRepository.dokumentAblaufMelden({ mitarbeiter: MA, now: new Date("2026-10-21T08:00:00") });
    expect(r.gesendet).toBe(0);
    expect(await glocken(d.id)).toHaveLength(1);
  });
});
