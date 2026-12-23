// ============================================================
//  t-mateam · TEAM POINT 3 (RAPPORT-claude-komm-12-b §4.3 : « Messages vocaux côté Mitarbeiter : envoi
//  seulement côté Dispo ; le Mitarbeiter ne peut qu'écouter ») — DÉCIDÉ par les coordinateurs (PLAN §1).
//  Constat sur la tête : dans le fil de Team de tous les jours (TeamFil), le Mitarbeiter ne pouvait NI
//  enregistrer NI écouter : la bulle d'un vocal montrait le repli « 🎤 Sprachnachricht (0:42) » ; l'outil
//  n'existait que dans ChatFil (« Alle Funktionen »).
//  Branché ici SANS migration ni borne neuve : le serveur posé en prod (20261108220200, 20261108220400 :
//  ma_chat_sprache_ablegen / _lesen, porte du fil chat:konv:<id>, ≤ 1 Mo, 0,3–120 s, 90 jours) et les pièces
//  du chat (ChatSprache.jsx : SpracheAufnahme, SpracheBlase ; sprache/vertrag.js : les bornes).
//  ① envoi : le son d'abord (ablegen, clé du fil), puis la bulle (konv.senden, sprache:{id,dauerMs,welle},
//     sendeSchluessel "sprache:<id>") ; le même id au rejeu après un échec (pas de double son) ;
//  ② refus : Nur-Ansicht / archivé → rien ne part ; prise trop courte → le mot du contrat ; 42501 / 54000 → leur phrase ;
//     un verdict défavorable de la bulle → erreur, l'id reste pour le rejeu ;
//  ③ la bulle d'un vocal joue (SpracheBlase), échue après 90 jours → « abgelaufen », retirée → « Gelöscht » ;
//  ④ TeamFil : le micro est dans la saisie (texte vide, pas de pièce) ; absent en Nur-Ansicht et archivé.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { teamSpracheSenden } from "../teamSprache.js";
import SpracheInhalt from "../SpracheInhalt.jsx";
import { rohePx } from "./team-b1-keine-rohen-px.test.js";

const blob = { size: 9000 };
const e = { blob, mime: "audio/webm;codecs=opus", dauerMs: 4200, pegel: [0.1, 0.5, 1] };
const fake = ({ ablegen = async () => "ok", senden = async () => ({ ok: true }) } = {}) => {
  const log = [];
  return { log, repo: { ablegen: async (...a) => { log.push(["ablegen", ...a]); return ablegen(...a); } },
    konv: { senden: async (...a) => { log.push(["senden", ...a]); return senden(...a); } } };
};
const aktiv = { konvId: "k-1", art: "gruppe", schicht: { baustelle: "BS-014 Nordring" } };

const da = async () => true;   // A5 (23.12) : le fil existe déjà ; la conversation neuve est jugée dans chat/__tests__/a5-erste-nachricht-1223.test.js

describe("Team point 3 · le vocal côté Mitarbeiter, dans le fil de Team", () => {
  it("① le son, puis la bulle ; même id au rejeu", async () => {
    const f = fake(); const idRef = { current: null };
    await teamSpracheSenden(e, { da, aktiv, konv: f.konv, repo: f.repo, idRef, neueId: () => "spr-abc123" });
    expect(f.log[0][0]).toBe("ablegen"); expect(f.log[0][1]).toBe("k-1"); expect(f.log[0][2]).toBe("spr-abc123");
    expect(f.log[0][3]).toMatchObject({ mime: "audio/webm;codecs=opus", dauerMs: 4200 });
    expect(f.log[1][0]).toBe("senden");
    expect(f.log[1][1]).toMatchObject({ text: "🎤 Sprachnachricht (0:04)", sprache: { id: "spr-abc123", dauerMs: 4200 }, baustelle: "BS-014 Nordring", sendeSchluessel: "sprache:spr-abc123" });
    expect(f.log[1][1].sprache.welle).toEqual([10, 50, 100]);
    expect(idRef.current).toBe(null);
    // rejeu après un échec réseau de la bulle : le même id, pas un second son
    const g = fake({ senden: async () => { throw new Error("net"); } }); const r2 = { current: null }; let n = 0;
    await expect(teamSpracheSenden(e, { da, aktiv, konv: g.konv, repo: g.repo, idRef: r2, neueId: () => "spr-id" + (n++) + "xyz" })).rejects.toThrow();
    expect(r2.current).toBe("spr-id0xyz");
    const h = fake();
    await teamSpracheSenden(e, { da, aktiv, konv: h.konv, repo: h.repo, idRef: r2, neueId: () => "spr-autre" });
    expect(h.log[0][2]).toBe("spr-id0xyz");
  });
  it("② les refus disent pourquoi, rien ne part", async () => {
    for (const o of [{ nurLesen: true }, { archiviert: true }]) {
      const f = fake();
      await expect(teamSpracheSenden(e, { da, aktiv, konv: f.konv, repo: f.repo, idRef: { current: null }, ...o })).rejects.toThrow();
      expect(f.log).toEqual([]);
    }
    const k = fake();
    await expect(teamSpracheSenden({ ...e, dauerMs: 100 }, { da, aktiv, konv: k.konv, repo: k.repo, idRef: { current: null } })).rejects.toThrow("Aufnahme zu kurz");
    expect(k.log).toEqual([]);
    const err = (code) => async () => { const x = new Error("x"); x.code = code; throw x; };
    await expect(teamSpracheSenden(e, { da, aktiv, ...fake({ ablegen: err("42501") }), idRef: { current: null } })).rejects.toThrow("Dafür fehlt die Berechtigung.");
    await expect(teamSpracheSenden(e, { da, aktiv, ...fake({ ablegen: err("54000") }), idRef: { current: null } })).rejects.toThrow("Heute schon zu viele Sprachnachrichten");
    const v = fake({ senden: async () => ({ ok: false, grund: "archiviert" }) }); const r = { current: null };
    await expect(teamSpracheSenden(e, { da, aktiv, konv: v.konv, repo: v.repo, idRef: r, neueId: () => "spr-verdikt1" })).rejects.toThrow();
    expect(r.current).toBe("spr-verdikt1");
  });
  it("③ la bulle d'un vocal : lecteur, échue, retirée", () => {
    const tt = (s) => s;
    const m = { id: "m1", text: "🎤 Sprachnachricht (0:04)", sprache: { id: "spr-abc123", dauerMs: 4200, welle: [10, 50] }, ts: new Date().toISOString() };
    const h = renderToStaticMarkup(<SpracheInhalt m={m} tt={tt} />);
    expect(h).toContain('data-anker="ma-chat.sprache.blase"'); expect(h).toContain("0:04"); expect(h).not.toContain("🎤 Sprachnachricht (0:04)");
    expect(renderToStaticMarkup(<SpracheInhalt m={{ ...m, ts: "2026-01-01T00:00:00Z" }} tt={tt} jetzt={Date.parse("2026-11-11T00:00:00Z")} />)).toContain("Sprachnachricht abgelaufen");
    expect(renderToStaticMarkup(<SpracheInhalt m={{ ...m, zurueckgezogen: true }} tt={tt} />)).toBe("Gelöscht");
    expect(renderToStaticMarkup(<SpracheInhalt m={{ id: "m2", text: "Hallo" }} tt={tt} />)).toBe("");
  });
  it("④ TeamFil porte le micro et la bulle", () => {
    const q = readFileSync(fileURLToPath(new URL("../TeamFil.jsx", import.meta.url)), "utf8");
    expect(q).toContain("<SpracheAufnahme");
    expect(q).toMatch(/onSenden=\{spracheSenden\}/);
    expect(q).toContain("<SpracheInhalt");
    // le micro n'existe que dans la saisie, qui n'existe ni en Nur-Ansicht ni archivé
    const i = q.indexOf("<SpracheAufnahme"); const vor = q.slice(0, i);
    expect(vor.lastIndexOf("nurLesen ? <div className=\"mx-ro\">")).toBeGreaterThan(-1);
    expect(vor.lastIndexOf("archiviert ? <div className=\"mx-ro\">")).toBeGreaterThan(-1);
  });
  it("⑤ team-sprache.css : sans px brut, importée par TeamFil (team-b1.css garde sa borne)", () => {
    const css = readFileSync(fileURLToPath(new URL("../team-sprache.css", import.meta.url)), "utf8");
    expect(rohePx(css)).toEqual([]);
    expect(css).toContain(".spr-mikro"); expect(css).toContain(".mx-team-spricht");
    expect(readFileSync(fileURLToPath(new URL("../TeamFil.jsx", import.meta.url)), "utf8")).toContain('import "./team-sprache.css";');
  });
});
