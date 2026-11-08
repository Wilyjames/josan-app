// ============================================================
//  08.11.2026 · B.ma2 — vocaux 90 jours côté écran (migration 20261108220400).
//  ① le délai de l'écran est celui du serveur ; 89 jours : non, 91 : oui ; sans date : non
//  ② échue, la bulle dit « Sprachnachricht abgelaufen », sans lecteur ni appel au serveur
//  ③ le fil MA passe la date du message à la bulle
//  Données INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { SPRACHE_FRIST_TAGE, spracheAbgelaufen } from "../sprache/vertrag.js";
import { SpracheBlase } from "../components/ChatSprache.jsx";

const TAG = 24 * 3600 * 1000;
const JETZT = Date.parse("2026-11-08T12:00:00Z");
const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

describe("Sprachnachricht · 90 jours (écran)", () => {
  it("① le délai est celui du serveur", () => {
    expect(SPRACHE_FRIST_TAGE).toBe(90);
    expect(lies("../../../../supabase/migrations/20261108220400_ma_chat_sprache_ablauf.sql")).toContain("select interval '90 days'");
    expect(spracheAbgelaufen(new Date(JETZT - 89 * TAG).toISOString(), JETZT)).toBe(false);
    expect(spracheAbgelaufen(new Date(JETZT - 91 * TAG).toISOString(), JETZT)).toBe(true);
    expect(spracheAbgelaufen("", JETZT)).toBe(false);
    expect(spracheAbgelaufen(undefined, JETZT)).toBe(false);
  });

  it("② échue : le mot, sans lecteur ni appel", () => {
    const rufe = []; const repo = { url: (id) => { rufe.push(id); return Promise.resolve("blob:x"); } };
    const html = renderToStaticMarkup(<SpracheBlase sprache={{ id: "spr-0001", dauerMs: 4200, welle: [10, 80] }} abgelaufen repo={repo} />);
    expect(html).toContain("Sprachnachricht abgelaufen");
    expect(html).not.toContain("spr-play");
    expect(rufe).toEqual([]);
    const frisch = renderToStaticMarkup(<SpracheBlase sprache={{ id: "spr-0001", dauerMs: 4200, welle: [10, 80] }} repo={repo} />);
    expect(frisch).toContain("spr-play");
    expect(frisch).not.toContain("abgelaufen");
  });

  it("③ le fil MA passe la date du message", () => {
    expect(lies("../components/MaChatSchichten.jsx")).toContain("<SpracheBlase sprache={m.sprache} tt={tt} abgelaufen={spracheAbgelaufen(m.ts)} />");
  });
});
