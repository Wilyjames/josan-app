// ============================================================
//  07.11.2026 · m-k (relecture C.rel-dt, verdict 20261107T054841Z) : la marque
//  « réaction déjà vue » (josan.dispoteam.reaktionen.gesehen, SEULEMENT cet
//  appareil) ne garde plus l'e-mail du collègue. ROUGE sur d813a7632 (la marque
//  était id|emoji|e-mail) ; VERT avec l'empreinte (modern.js kennungsId).
//  Et l'ancienne forme déjà posée sur un appareil se réécrit à la lecture, sans
//  qu'une réaction déjà vue ne réapparaisse.
// ============================================================
import { describe, it, expect } from "vitest";
import * as M from "../modern.js";

const IDA = { email: "ida@example.test", id: "k-ida" };
const msgs = [
  { id: "a", from: IDA.email, fromId: IDA.id, to: ["ben@example.test"], text: "Plan steht", ts: "2026-11-06T08:00:00.000Z",
    reaktionen: { "👍": ["Ben@Example.test"], "❤️": ["k-cem"] } },
];
const speicher = () => { const m = new Map(); return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const KEY = "josan.dispoteam.reaktionen.gesehen";

describe("m-k : la marque des réactions vues ne porte pas l'e-mail", () => {
  it("les marques d'un fil ne contiennent ni l'adresse ni le nom de la boîte", () => {
    const l = M.reaktionsMarken(msgs);
    expect(l).toHaveLength(2);
    for (const x of l) { expect(x, x).not.toMatch(/@/); expect(x.toLowerCase(), x).not.toContain("ben"); }
  });
  it("ce qui est écrit sur l'appareil ne contient aucune adresse", () => {
    expect(typeof M.gesehenMerken, "gesehenMerken exporté").toBe("function");
    const sp = speicher();
    M.gesehenMerken(new Set(M.reaktionsMarken(msgs)), sp);
    expect(sp.m.get(KEY)).toBeTruthy();
    expect(sp.m.get(KEY)).not.toMatch(/@/);
  });
  it("l'ancienne forme (id|emoji|e-mail) se réécrit à la lecture, et la réaction reste vue", () => {
    const sp = speicher();
    sp.setItem(KEY, JSON.stringify(["a|👍|ben@example.test", "a|❤️|k-cem"]));
    const gesehen = M.gesehenLesen(sp);
    expect(sp.m.get(KEY), "l'adresse a quitté l'appareil").not.toMatch(/@/);
    expect(M.offeneReaktionen(msgs, IDA, gesehen), "rien ne réapparaît").toEqual({});
    expect(M.offeneReaktionen(msgs, IDA, new Set()), "sans marque : les deux restent à voir").toEqual({ "ben@example.test": "👍", "k-cem": "❤️" });
  });
  it("même empreinte quelle que soit la casse ; deux collègues, deux empreintes", () => {
    expect(M.kennungsId("Ben@Example.test")).toBe(M.kennungsId("ben@example.test"));
    expect(M.kennungsId("ben@example.test")).not.toBe(M.kennungsId("k-cem"));
    expect(M.markeOhneKennung(M.reaktionsMarke(msgs[0], "👍", "ben@example.test"))).toBe(M.reaktionsMarke(msgs[0], "👍", "ben@example.test"));
  });
});
