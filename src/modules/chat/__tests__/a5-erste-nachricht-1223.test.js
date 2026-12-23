// ============================================================
//  A5-MITTEILUNGEN (23.12.2026) — Umfrage, Termin, Sprachnachricht comme PREMIER message d'une conversation neuve.
//  Avant : l'objet partait avant la bulle ; le serveur (ma_chat_umfrage_faden_schreibbar) refusait 42501, l'écran disait
//  « Dafür fehlt die Berechtigung. ». Le double ci-dessous tient la règle du serveur : pas de fil, pas d'objet.
//  ① fil neuf : la bulle, puis l'objet ; ② fil existant : l'ordre d'hier ; ③ bulle refusée : aucun objet ;
//  ④ coupure entre les deux : le rejeu ne fait ni deux bulles ni deux objets ; ⑤ le vocal de Team suit la même règle ;
//  ⑥ les trois envois de l'écran passent par mitFaden.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mitFaden, fadenDa } from "../fadenZuerst.js";
import { teamSpracheSenden } from "../../maTeamB1/teamSprache.js";

function server(vorhanden = []) {
  const faden = [...vorhanden], objekte = [], log = []; let bruch = false;
  return { faden, objekte, log, brechen: (b) => { bruch = b; },
    da: async () => faden.length > 0,
    anlegen: (id) => async () => { log.push("objekt"); if (bruch) throw new Error("net"); if (!faden.length) throw Object.assign(new Error("Keine Berechtigung"), { code: "42501" }); if (!objekte.includes(id)) objekte.push(id); },
    senden: (id, r = null) => async () => { log.push("bulle"); if (r) return r; if (faden.includes(id)) return { doppelt: true }; faden.push(id); return { msg: { id } }; } };
}

describe("A5 · l'objet du chat comme premier message", () => {
  it("① fil neuf : la bulle crée le fil, puis l'objet passe", async () => {
    const s = server();
    await expect(mitFaden("k", { anlegen: s.anlegen("u1"), senden: s.senden("u1"), da: s.da })).resolves.toMatchObject({ msg: { id: "u1" } });
    expect(s.log).toEqual(["bulle", "objekt"]); expect(s.objekte).toEqual(["u1"]);
  });
  it("② fil existant : l'objet d'abord, comme avant (un refus ne laisse pas de bulle vide)", async () => {
    const s = server(["alt"]);
    await mitFaden("k", { anlegen: s.anlegen("u1"), senden: s.senden("u1"), da: s.da });
    expect(s.log).toEqual(["objekt", "bulle"]);
    await expect(mitFaden("k", { anlegen: async () => { throw new Error("54000"); }, senden: s.senden("u2"), da: s.da })).rejects.toThrow();
    expect(s.faden).toEqual(["alt", "u1"]);
  });
  it("③ bulle refusée : aucun objet n'est posé, le motif revient", async () => {
    const s = server();
    expect(await mitFaden("k", { anlegen: s.anlegen("u1"), senden: s.senden("u1", { verboten: "archiviert" }), da: s.da })).toEqual({ verboten: "archiviert" });
    expect(s.log).toEqual(["bulle"]);
  });
  it("④ coupure entre la bulle et l'objet : rejouer donne une bulle et un objet", async () => {
    const s = server(); s.brechen(true);
    await expect(mitFaden("k", { anlegen: s.anlegen("u1"), senden: s.senden("u1"), da: s.da })).rejects.toThrow("net");
    s.brechen(false);
    await mitFaden("k", { anlegen: s.anlegen("u1"), senden: s.senden("u1"), da: s.da });
    expect(s.faden).toEqual(["u1"]); expect(s.objekte).toEqual(["u1"]);
  });
  it("⑤ le vocal de Team dans une conversation neuve", async () => {
    const s = server();
    await teamSpracheSenden({ blob: { size: 9000 }, mime: "audio/webm", dauerMs: 4200, pegel: [0.5] }, { aktiv: { konvId: "k", art: "abteilung", abteilung: { label: "Kraftstoff" } }, idRef: { current: null },
      konv: { senden: s.senden("spr") }, repo: { ablegen: (_k, id) => s.anlegen(id)() }, neueId: () => "spr-000001", da: s.da });
    expect(s.objekte).toEqual(["spr-000001"]); expect(s.log).toEqual(["bulle", "objekt"]);
  });
  it("⑥ « le fil existe » se lit au magasin ; les trois envois de l'écran passent par là", async () => {
    expect(await fadenDa("k", async () => null)).toBe(false);
    expect(await fadenDa("k", async () => ({ messages: [] }))).toBe(false);
    expect(await fadenDa("k", async (key) => (key === "chat:konv:k" ? { messages: [{ id: "1" }] } : null))).toBe(true);
    const q = readFileSync(new URL("../components/MaChatSchichten.jsx", import.meta.url), "utf8");
    expect(q.match(/await mitFaden\(aktiv\.konvId/g)).toHaveLength(3);
    expect(q.match(/setObjekte\(\(n\) => n \+ 1\)/g)).toHaveLength(2);   // la carte de vote se relit tout de suite (vu dans l'app montée : 30 s sans carte)
    expect(q).not.toMatch(/await (um|ter)\.anlegen\(/);
  });
});
