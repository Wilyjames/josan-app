// ============================================================
//  NETZ · péremption, temps 1 (M3 tnpa, 29.11) — « Älter als 14 Tage » dans « Vorschläge des Netzes ». Front seul.
//   ① nachAlter : borne de 14 jours (≤ jetzt − 14 j : alt, comme le relevé) ; date illisible → frisch ; alt trié par date,
//      la plus ancienne d'abord ; frisch garde l'ordre du serveur ; rien ne disparaît ;
//   ② sans proposition ancienne : l'écran d'hier, à l'octet (aucun bouton, aucun groupe) ;
//   ③ replié par défaut : le bouton « Älter als 14 Tage (n) », aria-expanded="false", aucune ancienne rendue ;
//   ④ déplié : les anciennes, triées, avec Annehmen / Verwerfen (Leitung) ; Büro : sans bouton de geste ;
//   ⑤ seulement des anciennes : ni « Keine offenen Vorschläge. », ni liste vide ; Büro voit le bouton ;
//   ⑥ aucun verworfen automatique : au rendu, aucun appel au dépôt ; aucune classe neuve ; le bouton bascule l'état.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";
import { nachAlter, NETZ_ALT_TAGE } from "../netzVorschlaege.js";

const JETZT = Date.parse("2026-12-15T10:00:00Z");
const TAG = 86_400_000;
const M = [{ id: "arbeitsunfall", name: "Arbeitsunfall", version: 1, schritte: [{ nr: 1, funktion_id: "verwaltung", titel: "Aufnehmen", frist_werktage: 0 }] }];
const F = [{ id: "verwaltung", name: "Verwaltung" }];
const vor = (id, tage) => ({ id, tun: "starten", ablauf_id: "arbeitsunfall", nr: null, anlass: `arbeitsunfall:${id}`, quelle: "glocke:arbeitsunfall",
  draht_id: "S07", stufe: 1, erstellt_am: new Date(JETZT - tage * TAG).toISOString() });
const NEU = [vor("n1", 0.1), vor("n2", 13.9)];
const ALT = [vor("a20", 20), vor("a40", 40), vor("a14", 14)];   // a14 : exactement 14 jours → alt
const repoMit = () => ({ lesen: vi.fn(async () => []), entscheiden: vi.fn(async () => ({})), stand: vi.fn(async () => null) });
const html = (p) => renderToStaticMarkup(createElement(NetzVorschlaege, { modelle: M, funktionen: F, jetzt: JETZT, repo: repoMit(), ...p }));
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const anlaesse = (h) => [...text(h).matchAll(/Anlass: (\w+)/g)].map((m) => m[1]);

describe("NETZ · Älter als 14 Tage", () => {
  it("① nachAlter : borne, ordre, date illisible", () => {
    expect(NETZ_ALT_TAGE).toBe(14);
    const kaputt = { ...vor("k", 30), erstellt_am: "gestern" };
    const ohne = { ...vor("o", 30), erstellt_am: null };
    const { frisch, alt } = nachAlter([NEU[1], ALT[0], kaputt, NEU[0], ALT[1], ohne, ALT[2]], JETZT);
    expect(frisch.map((v) => v.id)).toEqual(["n2", "k", "n1", "o"]);
    expect(alt.map((v) => v.id)).toEqual(["a40", "a20", "a14"]);
    expect(nachAlter([vor("x", 14 - 1 / 86_400)], JETZT).alt).toEqual([]);   // une seconde de moins : frisch
    expect(nachAlter(null, JETZT)).toEqual({ frisch: [], alt: [] });
    const gleich = [{ ...vor("b", 20) }, { ...vor("a", 20) }];
    expect(nachAlter(gleich, JETZT).alt.map((v) => v.id)).toEqual(["a", "b"]);
  });

  it("② sans ancienne : l'écran d'hier à l'octet", () => {
    const h = html({ darfEntscheiden: true, start: NEU });
    expect(h).not.toContain("tagesbericht.netz.alt");
    expect(h).not.toContain("Älter als");
    expect((h.match(/<ul /g) || []).length).toBe(1);
    // même rendu qu'une horloge très en arrière (rien n'est ancien) : le groupe n'ajoute rien
    expect(html({ darfEntscheiden: true, start: NEU, jetzt: JETZT - 365 * TAG })).toBe(h);
  });

  it("③ replié par défaut : le bouton seul, aria-expanded=false", () => {
    const h = html({ darfEntscheiden: true, start: [...NEU, ...ALT] });
    expect(text(h)).toContain("Älter als 14 Tage (3)");
    expect(h).toMatch(/<button type="button" class="tb-knopf" aria-expanded="false" aria-controls="[^"]+">Älter als 14 Tage \(3\)<\/button>/);
    expect(anlaesse(h)).toEqual(["n1", "n2"]);
    expect((h.match(/data-geste="annehmen"/g) || []).length).toBe(2);
  });

  it("④ déplié : triées par date, décidables (Leitung) ; Büro sans geste", () => {
    const h = html({ darfEntscheiden: true, start: [...NEU, ...ALT], startAltOffen: true });
    expect(h).toMatch(/aria-expanded="true" aria-controls="([^"]+)"[\s\S]*<ul class="tb-ablauf-schritte" id="\1">/);
    expect(anlaesse(h)).toEqual(["n1", "n2", "a40", "a20", "a14"]);
    expect((h.match(/data-geste="annehmen"/g) || []).length).toBe(5);
    expect((h.match(/data-geste="verwerfen"/g) || []).length).toBe(5);
    expect(text(h)).toContain("seit 05.11.2026");   // a40
    const b = html({ darfEntscheiden: false, start: [...NEU, ...ALT], startAltOffen: true });
    expect(b).not.toContain("data-geste");
    expect(anlaesse(b)).toEqual(["n1", "n2", "a40", "a20", "a14"]);
  });

  it("⑤ seulement des anciennes : ni « Keine offenen Vorschläge. » ni liste vide ; Büro voit le bouton", () => {
    const h = html({ darfEntscheiden: true, start: ALT });
    expect(text(h)).not.toContain("Keine offenen Vorschläge");
    expect(h).not.toMatch(/<ul[^>]*><\/ul>/);
    expect((h.match(/<ul /g) || []).length).toBe(0);
    expect(text(h)).toContain("Älter als 14 Tage (3)");
    expect(text(html({ darfEntscheiden: false, start: ALT }))).toContain("Älter als 14 Tage (3)");
    expect(html({ darfEntscheiden: false, start: [] })).toBe("");
  });

  it("⑥ aucun verworfen automatique ; aucune classe neuve ; le bouton bascule l'état", () => {
    const repo = repoMit();
    html({ darfEntscheiden: true, start: [...NEU, ...ALT], startAltOffen: true, repo, startStand: { letzter_lauf: null } });
    expect(repo.entscheiden).not.toHaveBeenCalled();
    const src = fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components/NetzVorschlaege.jsx"), "utf8");
    const klassen = new Set([...src.matchAll(/className="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/)));
    for (const k of klassen) expect(["tb-ablauf", "tb-ablauf-kopf", "tb-hinweis", "tb-fehler", "tb-knopf", "tb-ablauf-schritte",
      "tb-ablauf-schritt", "tb-ablauf-schritt--offen", "tb-ablauf-titel", "tb-ablauf-stand", "tb-ablauf-name", "tb-ablauf-aktion"], k).toContain(k);
    expect(src).toMatch(/onClick=\{\(\) => setAltOffen\(\(o\) => !o\)\}/);
    expect(src).not.toMatch(/verwerfen\(\{[^}]*\}\)[^\n]*nachAlter|alt\.(forEach|map)\([^)]*verwerfen/);
    const css = fs.readFileSync(path.join(process.cwd(), "src/styles/tagesbericht.js"), "utf8");
    for (const k of klassen) expect(css, k).toContain(`.${k}`);
  });
});
