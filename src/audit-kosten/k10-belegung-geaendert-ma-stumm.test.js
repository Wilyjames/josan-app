// AUDIT-KOSTEN K10 — unterkunftRepository.belegungAendern (unterkunft/repository.js:442-526) ne
// prévient pas le salarié : son unique cloche (uk-belegt:<ma>:<b>, posée par belegen l.404) garde
// les ANCIENNES dates. Il se présente au logement au mauvais jour.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../lib/storage.js";
import { unterkunftRepository } from "../modules/unterkunft/repository.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); setGlobalDemo(false); _resetDemo(); });

describe("K10 Belegung geändert × cloche du MA", () => {
  it("après déplacement du séjour, la cloche du MA porte les nouvelles dates", async () => {
    const u = await unterkunftRepository.anlegen({ name: "Haus Test", ort: "Speyer", plaetze: 4 }, "Dispo");
    const uid = (u && u.id) || u;
    const b = await unterkunftRepository.belegen(uid, { maId: "ma-test", name: "Test Fahrer", von: "2026-12-07", bis: "2026-12-11" }, "Dispo");
    const bid = (b && (b.id || (b.belegung && b.belegung.id))) || null;
    const liste = await unterkunftRepository.liste();
    const beleg = liste.find((x) => x.id === uid).belegungen[0];
    await unterkunftRepository.belegungAendern(uid, beleg.id, { von: "2026-12-09", bis: "2026-12-13" }, "Dispo");
    const glocken = (await notificationsRepository.list({ art: "ma", id: "ma-test" })).map((n) => `${n.titel} | ${n.text}`);
    expect(glocken.length, `témoin : ${JSON.stringify(glocken)} bid=${bid}`).toBeGreaterThan(0);
    expect(glocken.some((t) => t.includes("2026-12-09") || t.includes("09.12")),
      `ROUGE : le MA ne lit que ${JSON.stringify(glocken)}`).toBe(true);
  });
  it("K10b tagSetzen : le MA déplacé vers une autre maison est prévenu", async () => {
    const a = await unterkunftRepository.anlegen({ name: "Haus Alpha", ort: "Speyer", plaetze: 4 }, "Dispo");
    const b = await unterkunftRepository.anlegen({ name: "Haus Beta", ort: "Speyer", plaetze: 4 }, "Dispo");
    const ida = (a && a.id) || a, idb = (b && b.id) || b;
    await unterkunftRepository.belegen(ida, { maId: "ma-test", name: "Test Fahrer", von: "2026-12-07", bis: "2026-12-11" }, "Dispo");
    await unterkunftRepository.tagSetzen({ maId: "ma-test", name: "Test Fahrer", datum: "2026-12-09", unterkunftId: idb }, "Dispo");
    const S = await unterkunftRepository.liste();
    expect(S.find((x) => x.id === idb).belegungen.length, "témoin : le MA est bien posé chez Beta").toBe(1);
    const glocken = (await notificationsRepository.list({ art: "ma", id: "ma-test" })).map((n) => `${n.titel} | ${n.text}`);
    expect(glocken.some((t) => t.includes("Haus Beta")), `ROUGE : le MA ne lit que ${JSON.stringify(glocken.filter((t) => t.includes("Haus")))}`).toBe(true);
  });
});
