// 08.11.2026 · LAUF 4 · B2 — le Sakra-Kanal BRANCHÉ (TeamSakra.jsx + maSakraAnsicht) : ce que le MA voit.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import TeamSakra, { NUR_LESEN_SENDEN } from "../TeamSakra.jsx";
import { maSakraAnsicht, rolleLabel, SAKRA_HINWEIS } from "../maSakraAnsicht.js";
import { SEED_SAKRA_STORE, SEED_SAKRA_LESER } from "../seedPalette.maTeamB2.js";

const JETZT = "2026-11-08T08:00:00Z";
const ansicht = (store = SEED_SAKRA_STORE, leser = SEED_SAKRA_LESER) => maSakraAnsicht(store, { ...leser, jetzt: JETZT });
const html = (props = {}, a = ansicht()) => renderToStaticMarkup(<TeamSakra ansicht={a} {...props} />);
const mit = (...extra) => ({ messages: [...SEED_SAKRA_STORE.messages, ...extra] });
const msg = (o) => ({ id: "y", text: "t", vonName: "MA-21", vonRolle: "lnb", vonId: "ma-21", ts: "2026-11-08T07:30:00.000Z",
  gepinnt: false, an: null, dateien: [], schichtRef: null, baustelleRef: null, typ: "nachricht", gelesenVon: [], ...o });

describe("modèle du Sakra-Kanal vu par le MA", () => {
  it("épinglé, pastilles Montag / Heute, nom + rôle au premier d'une série, lieu, heure de Berlin", () => {
    const a = ansicht();
    expect(a.pin).toMatch(/^Leistungsnachweise bitte/);
    expect(a.nachrichten.map((n) => n.tag)).toEqual(["Montag", "Heute", null]);
    expect(a.nachrichten[1]).toMatchObject({ wer: "MA-21", rolle: "LN-Management", erste: true, bezug: "BS-021 Hafenblock", zeit: "08:05" });
    expect(a.nachrichten[2]).toMatchObject({ wer: "MA-20", rolle: "Sakra", erste: true });
    expect(a.hinweis).toBe(SAKRA_HINWEIS + " Du bist Sakra auf BS-014 und für den Leistungsnachweis der Schicht verantwortlich.");
    expect(ansicht(SEED_SAKRA_STORE, { michId: "ma-13", michName: "MA-13" }).hinweis).toBe(SAKRA_HINWEIS);
  });

  it("un message adressé à un autre Sakra ne lui est pas montré ; celui qui le vise, si", () => {
    const a = ansicht(mit(msg({ id: "fremd", text: "Nur für MA-15", an: { id: "ma-15", name: "MA-15" } }),
      msg({ id: "fuermich", text: "Nur für dich", an: { id: "ma-13", name: "MA-13" } })));
    expect(a.nachrichten.map((n) => n.id)).not.toContain("fremd");
    expect(a.nachrichten.map((n) => n.id)).toContain("fuermich");
  });

  it("un épinglé adressé à un autre ne remonte pas en tête de SON canal", () => {
    const a = ansicht({ messages: [msg({ id: "p", text: "Geheim", gepinnt: true, an: { id: "ma-15", name: "MA-15" } })] });
    expect(a.pin).toBe(null);
  });

  it("ses propres messages : « Du », classe me, pas de ligne d'auteur", () => {
    const a = ansicht(mit(msg({ id: "eigen", text: "Kommt morgen.", vonName: "MA-13", vonRolle: "sakra", vonId: "ma-13", ts: "2026-11-08T07:40:00.000Z" })));
    const n = a.nachrichten.find((x) => x.id === "eigen");
    expect(n).toMatchObject({ mein: true, wer: "Du" });
    const h = html({}, a);
    expect(h).toContain("mx-bm me mx-me");
    expect(rolleLabel("unbekannt")).toBe("");
  });
});

describe("écran TeamSakra", () => {
  it("le fil du seed : en-tête, épinglé, textes, lieu", () => {
    const h = html();
    expect(h).toContain("Sakra-Kanal");
    expect(h).toContain("LN-Management und alle Sakras");
    expect(h).toContain(">Angeheftet <");
    expect(h).toContain("BS-033 ist hochgeladen.");
    expect(h).toContain("BS-021 Hafenblock");
  });

  it("saisie : « Senden » inactif quand vide, actif dès qu'il y a du texte", () => {
    expect(html()).toMatch(/aria-label="Senden" disabled/);
    expect(html({ text: "Hallo" })).toMatch(/type="submit"[^>]*aria-label="Senden"(?! disabled)/);
  });

  it("viewAs : la saisie est fermée et dit pourquoi", () => {
    const h = html({ nurLesen: true, text: "Hallo" });
    expect(h).toContain('class="mx-ro"');
    expect(h).toContain(`title="${NUR_LESEN_SENDEN}"`);
    expect(h).not.toContain('type="submit"');
    expect(h).not.toContain("<input"); expect(h).not.toContain("<textarea");
  });
});

describe("B1-r8 (css B1-m3) : mes messages en bulle « me »", () => {
  const store = { messages: [
    { id: "a", text: "Ankündigung", vonName: "LN-Management", vonRolle: "lnb", ts: "2026-11-09T05:00:00.000Z" },
    { id: "b", text: "Alles klar", vonName: "MA-13", vonRolle: "sakra", ts: "2026-11-09T05:10:00.000Z" },
    { id: "c", text: "Andere", vonName: "MA-15", vonRolle: "sakra", vonId: "ma-15", ts: "2026-11-09T05:20:00.000Z" },
  ] };
  it("sans vonId (seed de démo), mon nom → mein ; avec vonId d'un autre → pas mein ; le DOM porte .me", () => {
    const a = maSakraAnsicht(store, { michId: "ma-13", michName: "MA-13", jetzt: "2026-11-09T08:00:00Z" });
    expect(a.nachrichten.map((n) => [n.id, n.mein])).toEqual([["a", false], ["b", true], ["c", false]]);
    expect(renderToStaticMarkup(<TeamSakra ansicht={a} />)).toMatch(/class="mx-bm me mx-me" data-mid="b"/);
  });
});
