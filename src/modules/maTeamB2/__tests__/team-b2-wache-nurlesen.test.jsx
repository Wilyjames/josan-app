// 08.11.2026 · LAUF 4 · B2-r — garde nurLesen au montage de MaTeamUnterSchirm (C.aud-droits) et monde palette sans serveur.
//  viewAs : team_gruppe_lesen (auth.uid = compte réel) n'est JAMAIS appelé ; ni confirmation, ni « verlassen » ;
//  l'action impossible est ABSENTE du DOM (pas seulement désactivée). welt=palette : le seed, 0 appel.
//  Mutant : scripts du dossier werkzeug/wache-mutant.sh (garde ôtée → ce banc doit être ROUGE).
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MaTeamUnterSchirm from "../MaTeamUnterSchirm.jsx";
import TeamGruppe from "../TeamGruppe.jsx";
import TeamBrett from "../TeamBrett.jsx";
import TeamSakra from "../TeamSakra.jsx";
import { ladeGruppe, bestaetigenGeste, verlassenGeste, NICHT_IN_ANSICHT } from "../useMaGruppe.js";
import { maGruppeAnsicht } from "../maGruppeAnsicht.js";
import { SEED_GRUPPE_LESEN, SEED_SAKRA_KANAL } from "../seedPalette.maTeamB2.js";

const spion = () => { const r = []; return { r, lesen: async (id) => { r.push(["lesen", id]); return SEED_GRUPPE_LESEN; },
  bestaetigen: async (id) => { r.push(["bestaetigen", id]); }, verlassen: async (id) => { r.push(["verlassen", id]); } }; };
const OFF = { palette: false };

describe("nurLesen : garde au montage", () => {
  it("ladeGruppe en nurLesen : null, 0 appel ; sinon 1 appel (le mutant sans garde en fait 1 → ROUGE)", async () => {
    const s = spion();
    expect(ladeGruppe({ server: s, gruppeId: "g-unt", nurLesen: true, ...OFF })).toBe(null);
    expect(s.r).toEqual([]);
    await ladeGruppe({ server: s, gruppeId: "g-unt", ...OFF });
    expect(s.r).toEqual([["lesen", "g-unt"]]);
  });
  it("MaTeamUnterSchirm art=gruppe nurLesen : le motif, rien du groupe, 0 appel", () => {
    const s = spion();
    const h = renderToStaticMarkup(<MaTeamUnterSchirm art="gruppe" id="g-unt" nurLesen server={s} />);
    expect(h).toContain(NICHT_IN_ANSICHT);
    expect(h).not.toContain("Unterweisung Gleisbereich");
    expect(h).not.toContain('data-a="w-todo"');
    expect(s.r).toEqual([]);
  });
  it("gestes en nurLesen : ni bestätigen ni verlassen n'atteignent le serveur", async () => {
    const s = spion();
    expect((await bestaetigenGeste({ server: s, gruppe: SEED_GRUPPE_LESEN, nachrichtId: "x44", nurLesen: true, ...OFF })).ok).toBe(false);
    expect((await verlassenGeste({ server: s, gruppe: { ...SEED_GRUPPE_LESEN, typ: "projekt" }, nurLesen: true, ...OFF })).ok).toBe(false);
    expect(s.r).toEqual([]);
  });
  it("actions ABSENTES du DOM en nurLesen : confirmer (groupe, Brett), envoyer (Sakra)", () => {
    const a = maGruppeAnsicht(SEED_GRUPPE_LESEN, { jetzt: "2026-11-08T06:42:00Z" });
    expect(renderToStaticMarkup(<TeamGruppe ansicht={a} />)).toContain('data-a="w-todo"');
    expect(renderToStaticMarkup(<TeamGruppe ansicht={a} nurLesen />)).not.toContain('data-a="w-todo"');
    const sk = renderToStaticMarkup(<TeamSakra ansicht={{ ...SEED_SAKRA_KANAL, nachrichten: [] }} nurLesen />);
    expect(sk).not.toContain("<form");
    expect(sk).not.toContain("mx-sendb");
  });
  it("TeamBrett nurLesen : aucun bouton d'action", () => {
    const a = { karten: [{ id: "x", titel: "T", text: "t", wer: "D", rolle: "", farbe: "var(--lila)", fuer: "", gelesen: false, erneut: false, knopf: true }], hinweis: null };
    const h = renderToStaticMarkup(<TeamBrett ansicht={a} nurLesen />);
    expect(h).not.toMatch(/<button[^>]*mx-btn/);
  });
});

describe("Sakra-Kanal en nurLesen", () => {
  it("le canal ne se lit pas : le hook ne monte pas (0 appel), l'écran dit « nicht in Ansicht »", () => {
    const h = renderToStaticMarkup(<MaTeamUnterSchirm art="sakra" nurLesen me={{ id: "ma-13", name: "MA-13" }} />);
    expect(h).toContain(NICHT_IN_ANSICHT);
    expect(h).toContain("Sakra-Kanal");
    expect(h).not.toContain("mx-comp");
    expect(readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "MaTeamUnterSchirm.jsx"), "utf8")).toMatch(/art === "sakra" && nurLesen\) return <NichtInAnsicht/);
  });
});

describe("welt=palette : aucun appel serveur", () => {
  it("ladeGruppe palette : le seed, 0 appel ; bestätigen et verlassen : 0 appel", async () => {
    const s = spion();
    const g = await ladeGruppe({ server: s, gruppeId: "g-unt", palette: true });
    expect(g.name).toBe(SEED_GRUPPE_LESEN.name);
    expect((await bestaetigenGeste({ server: s, gruppe: g, nachrichtId: "x44", palette: true })).ok).toBe(false);
    expect((await verlassenGeste({ server: s, gruppe: { ...g, typ: "projekt" }, palette: true })).ok).toBe(false);
    expect(s.r).toEqual([]);
  });
});
