// P047-F2 (11.11.2026) — une cible {view:"msgs"} mène au message : Team › Chats › « Ungelesen » dès qu'un fil de Mitarbeiter
// porte un non-lu (thèmes permis, écrit par un humain) ; sinon l'ancien écran (Team › Anfragen, KOMM-11). Données inventées.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { maFaedenListe, msgsZielInChats } from "../komm/maFaeden.js";

const MA = [{ id: "m1", name: "Erfunden Eins" }, { id: "m2", name: "Erfunden Zwei" }];
const msg = (o) => ({ id: "x" + Math.random(), maId: "m1", from: "ma", topic: "allgemein", text: "Adresse geändert (erfunden)", ts: "2026-11-11T08:00:00.000Z", rd: false, ...o });

describe("P047-F2 · cible msgs", () => {
  it("un message non lu d'un Mitarbeiter → Chats", () => {
    expect(msgsZielInChats(maFaedenListe(MA, [msg({})], undefined))).toBe(true);
  });
  it("tout lu, rien, ou source absente → l'ancien écran (Anfragen)", () => {
    expect(msgsZielInChats(maFaedenListe(MA, [msg({ rd: true })], undefined))).toBe(false);
    expect(msgsZielInChats(maFaedenListe(MA, [], undefined))).toBe(false);
    expect(msgsZielInChats(null)).toBe(false);
    expect(msgsZielInChats(undefined)).toBe(false);
  });
  it("un non-lu hors des thèmes du profil, ou un avis automatique, n'ouvre pas Chats (la ligne n'y serait pas)", () => {
    expect(msgsZielInChats(maFaedenListe(MA, [msg({ topic: "lohn" })], ["allgemein"]))).toBe(false);
    expect(msgsZielInChats(maFaedenListe(MA, [msg({ text: "✋ ABSAGE · Ort · Freitag" })], undefined))).toBe(false);
  });
  it("un message écrit par la Dispo (non lu par le Mitarbeiter) ne compte pas", () => {
    expect(msgsZielInChats(maFaedenListe(MA, [msg({ from: "dispo", von: "Dispo Erfunden" })], undefined))).toBe(false);
  });
  it("l'écran : la cible ouvre Chats › Ungelesen, sinon Anfragen — après le calcul des fils, sans effet", () => {
    const team = readFileSync("src/modules/dispoteam/komm/KommTeam.jsx", "utf8");
    expect(team).toMatch(/if \(anfrAuf && msgsZielInChats\(maFaeden\)\) \{ setPanel\("chats"\); setFilter\("ungelesen"\); setQ\(""\); setCur\(""\); setRechts\(""\); setPostFaden\(null\); setAnsicht\("list"\); \}\n\s+else if \(anfrAuf && anfr\) \{ setPanel\("anfr"\)/);
    expect(team.indexOf("const maFaeden = useMemo")).toBeLessThan(team.indexOf("if (anfrAuf !== anfrAuf0)"));
    expect((team.match(/anfrAuf !== anfrAuf0/g) || []).length).toBe(1);
  });
});
