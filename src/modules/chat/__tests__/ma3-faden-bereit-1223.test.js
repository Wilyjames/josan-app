// MA-3 · 23.12.2026 — le premier message d'un chat peut être un vocal, une Umfrage ou un Termin : le fil naît avant la porte du serveur.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
const S = vi.hoisted(() => ({ kv: {}, log: [], faellt: false }));
vi.mock("../../../lib/storage.js", async (orig) => ({ ...(await orig()),
  sGet: async (k, d) => { S.log.push("lire " + k); if (S.faellt) throw new Error("Failed to fetch"); return k in S.kv ? S.kv[k] : d; },
  sSet: async (k, v) => { S.log.push("écrire " + k); S.kv[k] = v; return true; } }));
import { fadenBereit } from "../fadenBereit.js";
import { teamSpracheSenden } from "../../maTeamB1/teamSprache.js";
beforeEach(() => { S.kv = {}; S.log = []; S.faellt = false; });

describe("fadenBereit", () => {
  it("un fil qui n'existe pas naît vide, une seule fois", async () => {
    expect(await fadenBereit("k1", [])).toBe(true); expect(S.kv["chat:konv:k1"]).toEqual({ messages: [] });
    expect(await fadenBereit("k1", [])).toBe(false); expect(S.log.filter((x) => x.startsWith("écrire"))).toHaveLength(1);
  });
  it("un fil existant n'est jamais réécrit ; avec des messages à l'écran, il n'est même pas lu", async () => {
    S.kv["chat:konv:k1"] = { messages: [{ id: "m" }] };
    expect(await fadenBereit("k1", [])).toBe(false); expect(S.kv["chat:konv:k1"].messages).toHaveLength(1);
    S.log = []; await fadenBereit("k1", [{ id: "m" }]); expect(S.log).toEqual([]);
  });
  it("une lecture tombée n'écrit rien et ne bloque pas l'envoi", async () => { S.faellt = true; expect(await fadenBereit("k1", [])).toBe(false); expect(S.kv).toEqual({}); });
  it("le vocal : le fil d'abord, le son ensuite", async () => {
    await teamSpracheSenden({ blob: { size: 9000 }, mime: "audio/webm;codecs=opus", dauerMs: 2000, pegel: [] }, { aktiv: { konvId: "k1", schicht: { baustelle: "Probe" } }, idRef: { current: null },
      konv: { list: [], senden: async () => { S.log.push("bulle"); return { ok: true }; } }, repo: { ablegen: async () => { S.log.push("son"); } } });
    expect(S.log).toEqual(["lire chat:konv:k1", "écrire chat:konv:k1", "son", "bulle"]);
  });
  it("« Alle Funktionen » : vocal, Umfrage et Termin passent par la même porte", () => {
    const q = readFileSync(new URL("../components/MaChatSchichten.jsx", import.meta.url), "utf8");
    for (const x of ["await um.anlegen(id, wert)", "await ter.anlegen(id, wert)", "try { await spracheRepository.ablegen(aktiv.konvId"]) expect(q).toContain("await fadenBereit(aktiv.konvId, konv.list); " + x);
  });
  it("fil de Team : une Umfrage et un Termin ont un bouton vers la réponse ; pas de point double après la date", () => {
    const q = readFileSync(new URL("../../maTeamB1/TeamFil.jsx", import.meta.url), "utf8");
    expect(q).toContain('(m.umfrageId || m.terminId) ? <button'); expect(q).toContain('"Abstimmen" : "Zusagen"'); expect(q).toContain("onKarte={onVoll}"); expect(q).toContain('/\\.$/.test(titel || "")');
  });
});
