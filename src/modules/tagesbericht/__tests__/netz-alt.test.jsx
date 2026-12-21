// ============================================================
//  NETZ · péremption, temps 1 (M3 tnpa, 29.11) — « Älter als 14 Tage » dans « Vorschläge des Netzes ». Front seul.
//   ① nachAlter : borne de 14 jours CALENDAIRES de Berlin (M9 : jour de Berlin ≤ heute − 14 : alt) ; date illisible → frisch ; alt trié par date,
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
const NEU = [vor("n1", 0.1), vor("n2", 13)];   // M9 : 13 jours de Berlin (13,9 × 24 h tombait le 01.12, jour de la borne : alt)
const ALT = [vor("a20", 20), vor("a40", 40), vor("a14", 14)];   // a14 : exactement 14 jours → alt
const repoMit = () => ({ lesen: vi.fn(async () => []), entscheiden: vi.fn(async () => ({})), stand: vi.fn(async () => null) });
const html = (p) => renderToStaticMarkup(createElement(NetzVorschlaege, { modelle: M, funktionen: F, jetzt: JETZT, repo: repoMit(), ...p }));
const text = (h) => h.replace(/<[^>]+>/g, " ").replace(/&quot;/g, "\"").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const anlaesse = (h) => [...h.matchAll(/data-anlass="arbeitsunfall:(\w+)"/g)].map((m) => m[1]);   // G2 (vague 4) : l'Anlass brut vit en attribut (data-anlass), plus en clair

describe("NETZ · Älter als 14 Tage", () => {
  it("① nachAlter : borne, ordre, date illisible", () => {
    expect(NETZ_ALT_TAGE).toBe(14);
    const kaputt = { ...vor("k", 30), erstellt_am: "gestern" };
    const ohne = { ...vor("o", 30), erstellt_am: null };
    const { frisch, alt } = nachAlter([NEU[1], ALT[0], kaputt, NEU[0], ALT[1], ohne, ALT[2]], JETZT);
    expect(frisch.map((v) => v.id)).toEqual(["n2", "k", "n1", "o"]);
    expect(alt.map((v) => v.id)).toEqual(["a40", "a20", "a14"]);
    // M9 : la borne est le JOUR de Berlin, pas 14 × 24 h — 14 j moins 1 s tombe le 01.12 (jour de la borne) : alt
    expect(nachAlter([vor("x", 14 - 1 / 86_400)], JETZT).alt.map((v) => v.id)).toEqual(["x"]);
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

// M9 (29.11) — la péremption se compte en JOURS CALENDAIRES DE BERLIN, et « seit » écrit le jour de Berlin.
describe("NETZ · Älter als 14 Tage — jours de Berlin (M9)", () => {
  const am = (id, iso) => ({ ...vor(id, 0), erstellt_am: iso });
  const ids = (liste, jetzt) => { const r = nachAlter(liste, Date.parse(jetzt)); return { frisch: r.frisch.map((v) => v.id), alt: r.alt.map((v) => v.id) }; };

  it("⑦ au jour près : 13 jours → frisch ; exactement 14 jours de Berlin → alt ; 15 → alt (heure du jour indifférente)", () => {
    const L = [am("j13", "2026-12-02T10:00:00Z"), am("j13-0000", "2026-12-01T23:00:00Z"), am("j14-2359", "2026-12-01T22:59:59Z"),
      am("j14-0030", "2026-11-30T23:30:00Z"), am("j14-mittag", "2026-12-01T11:00:00Z"), am("j15", "2026-11-30T22:59:59Z")];
    // 15.12, 11:00 à Berlin : la borne est le 01.12 (de 00:00 à 23:59:59 à Berlin)
    expect(ids(L, "2026-12-15T10:00:00Z")).toEqual({ frisch: ["j13", "j13-0000"], alt: ["j15", "j14-0030", "j14-mittag", "j14-2359"] });
  });

  it("⑦b veille / jour : 23:59 et 00:30 à Berlin (l'horloge, pas l'UTC, change le jour)", () => {
    const L = [am("d0112", "2026-12-01T12:00:00Z")];
    expect(ids(L, "2026-12-14T22:59:59Z")).toEqual({ frisch: ["d0112"], alt: [] });   // 14.12, 23:59:59 à Berlin : 13 jours
    expect(ids(L, "2026-12-14T23:00:00Z")).toEqual({ frisch: [], alt: ["d0112"] });   // 15.12, 00:00 à Berlin : 14 jours
    expect(ids(L, "2026-12-14T23:30:00Z")).toEqual({ frisch: [], alt: ["d0112"] });   // 15.12, 00:30 à Berlin (UTC : encore le 14)
  });

  it("⑦c nuit du 25.10.2026 (25 h) : le jour compte, pas 336 h", () => {
    // 25.10, 23:30 CET : 336 h plus tôt = 12.10, 00:30 CEST ; le 12.10 n'a que 13 jours de Berlin → frisch
    expect(ids([am("o12", "2026-10-11T22:10:00Z")], "2026-10-25T22:30:00Z")).toEqual({ frisch: ["o12"], alt: [] });
    // 25.10, 02:30 CET (la seconde 02:30) : le 11.10, 23:00 CEST a 14 jours → alt
    expect(ids([am("o11", "2026-10-11T21:00:00Z")], "2026-10-25T01:30:00Z")).toEqual({ frisch: [], alt: ["o11"] });
    // 08.11, 00:00 CET : la borne est le 25.10 entier, ses deux 02:30 compris
    const nacht = [am("n-0230a", "2026-10-25T00:30:00Z"), am("n-0230b", "2026-10-25T01:30:00Z"), am("n-2359", "2026-10-25T22:59:59Z"), am("n26", "2026-10-25T23:00:00Z")];
    expect(ids(nacht, "2026-11-07T23:00:00Z")).toEqual({ frisch: ["n26"], alt: ["n-0230a", "n-0230b", "n-2359"] });
  });

  it("⑦d nuit du 29.03.2026 (23 h) : le jour compte, pas 336 h", () => {
    // 29.03, 23:30 CEST : le 15.03, 22:45 CET a 14 jours → alt (336 h plus tôt = 15.03, 22:30 CET : l'ancien calcul disait frisch)
    expect(ids([am("m15", "2026-03-15T21:45:00Z")], "2026-03-29T21:30:00Z")).toEqual({ frisch: [], alt: ["m15"] });
    // 30.03, 00:30 CEST : le 16.03, 00:00 CET a 14 jours → alt ; le 16.03 n'est pas encore « 15 »
    expect(ids([am("m16", "2026-03-15T23:00:00Z")], "2026-03-29T22:30:00Z")).toEqual({ frisch: [], alt: ["m16"] });
    // 29.03, 03:30 CEST (juste après la bascule) : le 15.03 entier est la borne, le 16.03 reste frisch
    expect(ids([am("m15a", "2026-03-14T23:00:00Z"), am("m16a", "2026-03-15T23:00:00Z")], "2026-03-29T01:30:00Z")).toEqual({ frisch: ["m16a"], alt: ["m15a"] });
  });

  it("⑦e horloge ou date illisible : rien ne vieillit, rien ne disparaît", () => {
    const L = [am("a", "2026-01-01T00:00:00Z"), am("k", "gestern")];
    expect(nachAlter(L, NaN)).toEqual({ frisch: L, alt: [] });
    expect(nachAlter(L, Date.parse("2026-12-15T10:00:00Z")).frisch.map((v) => v.id)).toEqual(["k"]);
  });

  it("⑧ « seit » : le jour de BERLIN — 00:30 à Berlin, l'hiver (23:30Z) et l'été (22:30Z)", () => {
    const L = [am("w", "2026-11-30T23:30:00Z"), am("s", "2026-06-30T22:30:00Z"), am("t", "2026-12-01T22:59:00Z")];
    const t = text(html({ darfEntscheiden: true, start: L, startAltOffen: true, jetzt: Date.parse("2026-12-02T10:00:00Z") }));
    // G2 (vague 4) : l'Anlass se lit en mots ; l'id brut (w, s, t) en attribut — chaque carte se retrouve par son data-anlass
    const h8 = html({ darfEntscheiden: true, start: L, startAltOffen: true, jetzt: Date.parse("2026-12-02T10:00:00Z") });
    const karte = (id) => text(h8.split("<li").find((x) => x.includes(`data-anlass="arbeitsunfall:${id}"`)) || "");
    expect(karte("w")).toContain("Anlass: Arbeitsunfall · Quelle: Meldung · Arbeitsunfall gemeldet · seit 01.12.2026");
    expect(karte("s")).toContain("Anlass: Arbeitsunfall · Quelle: Meldung · Arbeitsunfall gemeldet · seit 01.07.2026");
    expect(karte("t")).toContain("seit 01.12.2026");   // 23:59 à Berlin : pas le lendemain
    expect(t).not.toMatch(/seit 30\.11\.2026|seit 30\.06\.2026|seit 02\.12\.2026/);
  });
});
