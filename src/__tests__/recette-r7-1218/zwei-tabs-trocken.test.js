// ============================================================
//  18.12.2026 · BANC À SEC de la recette R7 (B)+(C) « deux onglets » (scripts/recette-r7-1218/zwei-tabs.mjs).
//  Il juge l'INSTRUMENT, pas l'app : ① le juge (un effet + conflit vu = vert ; texte ni sur le serveur ni dit =
//  STILLER VERLUST rouge ; « nicht gemessen » jamais vert) ; ② les gardes (code 3 + noms, production code 2,
//  sortie dans le dépôt code 2, écritures limitées à la semaine de test 2031) ; ③ un passage --trocken réel sur le
//  double PGlite (deux onglets, même session, même semaine de test) : chaque cas est MESURÉ (serveur lu, frappe
//  faite) et le cas « Kästen différents » sort vert (pas de faux rouge de l'instrument).
//  Le verdict de l'app sur les autres cas est un CONSTAT rendu à la coordination, pas une condition du banc.
// ============================================================
import { describe, it, expect } from "vitest";
import { spawnSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { TEST_TAG, FAELLE, SONDE, MELDUNG, testWoche, titelVon, zurueckgesetzt, urteilFall, urteil, tabelle } from "../../../scripts/recette-r7-1218/zwei-tabs-pruefung.mjs";
import { PROD_REF } from "../../../scripts/recette-r7-1218/ziel.mjs";

const SKRIPT = "scripts/recette-r7-1218/zwei-tabs.mjs";
const VARS = ["VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_KEY_STAGING", "SUPABASE_SERVICE_KEY_STAGING", "RECETTE_ADMIN_EMAIL", "RECETTE_ADMIN_PASSWORT"];
const ohne = (env) => { const e = { ...env }; for (const k of VARS) delete e[k]; return e; };
const tab = (name, kasten, text, meldungen = []) => ({ name, kasten, text, meldungen });

describe("① R7 deux onglets — le juge", () => {
  it("même champ : un effet et le perdant voit le conflit = vert ; perdant muet = STILLER VERLUST", () => {
    const gut = urteilFall({ id: "gleiches-feld", server: ["A", "R7 Kasten B"], tabs: [tab("Tab A", 0, "A"), tab("Tab B", 0, "B", ["Dieser Kasten wurde gerade von jemand anderem geändert. Deine Eingabe wurde NICHT gespeichert — bitte erneut eintragen."])] });
    expect(gut).toMatchObject({ ok: true, stufe: "gruen" });
    const feldNotiz = urteilFall({ id: "gleichzeitig", server: ["B", "x"], tabs: [tab("Tab A", 0, "A", ["Inzwischen von jemand anderem geändert. Dein Text: „A“ Meinen Text behalten"]), tab("Tab B", 0, "B")] });
    expect(feldNotiz.ok).toBe(true);
    const still = urteilFall({ id: "gleiches-feld", server: ["A", "x"], tabs: [tab("Tab A", 0, "A"), tab("Tab B", 0, "B")] });
    expect(still).toMatchObject({ ok: false, stufe: "rot" });
    expect(still.befund).toMatch(/STILLER VERLUST: Tab B/);
    const keiner = urteilFall({ id: "gleiches-feld", server: ["C", "x"], tabs: [tab("Tab A", 0, "A"), tab("Tab B", 0, "B")] });
    expect(keiner.stufe).toBe("rot");
  });
  it("Kästen différents : les deux restent = vert ; refus dit = jaune ; refus muet = rouge", () => {
    expect(urteilFall({ id: "getrennt", server: ["A", "B"], tabs: [tab("Tab A", 0, "A"), tab("Tab B", 1, "B")] }).stufe).toBe("gruen");
    expect(urteilFall({ id: "getrennt", server: ["A", "R7 Kasten B"], tabs: [tab("Tab A", 0, "A"), tab("Tab B", 1, "B", ["… NICHT gespeichert …"])] }).stufe).toBe("gelb");
    expect(urteilFall({ id: "getrennt", server: ["A", "R7 Kasten B"], tabs: [tab("Tab A", 0, "A"), tab("Tab B", 1, "B")] }).stufe).toBe("rot");
  });
  it("(C) onglet fermé : serveur + onglet rouvert = vert ; rien nulle part = VERLOREN", () => {
    expect(urteilFall({ id: "zu-im-flug", server: ["F", "x"], tabs: [tab("Tab A", 0, "F")], wiederOffen: { sichtbar: "F" } }).stufe).toBe("gruen");
    expect(urteilFall({ id: "zu-im-flug", server: ["F", "x"], tabs: [tab("Tab A", 0, "F")], wiederOffen: { sichtbar: "alt" } }).stufe).toBe("gelb");
    const weg = urteilFall({ id: "zu-vor-senden", server: ["R7 Kasten A", "x"], tabs: [tab("Tab A", 0, "Z")], wiederOffen: { sichtbar: "R7 Kasten A" } });
    expect(weg).toMatchObject({ ok: false, stufe: "rot" });
    expect(weg.befund).toMatch(/VERLOREN/);
  });
  it("« nicht gemessen » n'est jamais vert ; un cas manquant rend le tout non vert", () => {
    expect(urteilFall({ id: "gleiches-feld", server: null, tabs: [] })).toMatchObject({ ok: false, befund: expect.stringMatching(/nicht gemessen/) });
    expect(urteilFall({ id: "getrennt", server: ["a", "b"], tabs: [tab("Tab A", 0, null)] }).befund).toMatch(/nicht gemessen/);
    const alle = FAELLE.map((f) => ({ id: f.id, ok: true, stufe: "gruen", befund: "-" }));
    expect(urteil(alle)).toEqual({ gruen: true, fehlend: [] });
    expect(urteil(alle.slice(1))).toEqual({ gruen: false, fehlend: [FAELLE[0].id] });
    expect(tabelle([])).toMatch(/nicht gemessen/);
  });
  it("la sonde ne lit que les messages affichés (pas les feuilles de style) ; la semaine de test est en 2031", () => {
    expect(SONDE).toMatch(/closest\("style,script/);
    expect(MELDUNG.test("Dieser Kasten wurde gerade von jemand anderem geändert.")).toBe(true);
    expect(MELDUNG.test("Woche angelegt")).toBe(false);
    expect(TEST_TAG).toBe("06.01-12.01.31");
    expect(titelVon(testWoche())).toEqual(["R7 Kasten A", "R7 Kasten B"]);
    const w = testWoche(); w.blocks[0].t[0] = "x"; w.blocks.push({ t: ["Dritter"], d: [], p: [], m: [] });
    expect(titelVon(zurueckgesetzt(w))).toEqual(["R7 Kasten A", "R7 Kasten B", "Dritter"]);
  });
});

describe("② R7 deux onglets — les gardes", () => {
  it("staging sans variables : code 3 et les NOMS", () => {
    const r = spawnSync("node", [SKRIPT, "--sortie", path.join(os.tmpdir(), "r7zt-garde-1")], { encoding: "utf8", env: ohne(process.env), timeout: 60000 });
    expect(r.status).toBe(3);
    expect(r.stderr).toMatch(/manquante : VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_KEY_STAGING, RECETTE_ADMIN_EMAIL, RECETTE_ADMIN_PASSWORT/);
  });
  it("la production : code 2, sans rien joindre ; aucune valeur imprimée", () => {
    const r = spawnSync("node", [SKRIPT, "--sortie", path.join(os.tmpdir(), "r7zt-garde-2")], { encoding: "utf8", timeout: 60000,
      env: { ...ohne(process.env), VITE_SUPABASE_URL_STAGING: `https://${PROD_REF}.supabase.co`, VITE_SUPABASE_KEY_STAGING: "sb_publishable_banc", RECETTE_ADMIN_EMAIL: "a@b.invalid", RECETTE_ADMIN_PASSWORT: "geheimes-Wort-123" } });
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/PRODUCTION visée/);
    expect(r.stdout + r.stderr).not.toMatch(/geheimes-Wort-123|sb_publishable_banc/);
  });
  it("une sortie dans le dépôt : code 2", () => {
    const r = spawnSync("node", [SKRIPT, "--trocken", "--sortie", "docs/r7zt-interdit"], { encoding: "utf8", env: ohne(process.env), timeout: 60000 });
    expect(r.status).toBe(2);
    expect(fs.existsSync("docs/r7zt-interdit")).toBe(false);
  });
  it("l'en-tête porte les commandes exactes ; chaque écriture serveur vise la semaine de test ; garde semaine + Kasten avant toute frappe", () => {
    const src = fs.readFileSync(SKRIPT, "utf8");
    expect(src).toContain("node scripts/recette-r7-1218/zwei-tabs.mjs --sortie /tmp/recette-r7-1218/zwei-tabs-staging");
    expect(src).toContain("node scripts/recette-r7-1218/zwei-tabs.mjs --trocken --sortie /tmp/recette-r7-1218/zwei-tabs-trocken");
    const schreib = [...src.matchAll(/rpc\("plan_woche_schreiben", \{([^}]*)/g)].map((m) => m[1]);
    expect(schreib.length).toBeGreaterThan(0);
    for (const s of schreib) expect(s).toMatch(/p_tag: TEST_TAG/);
    expect(src).not.toMatch(/"plan:index"/);
    expect(src).toMatch(/GARDE : la semaine affichée n'est pas la semaine de test/);
    expect(src).toMatch(/GARDE : le Kasten ouvert n'est pas/);
  });
});

describe("③ R7 deux onglets — un passage à sec réel", () => {
  it("deux onglets, même session, semaine de test : chaque cas mesuré ; Kästen différents = vert", async () => {
    const sortie = fs.mkdtempSync(path.join(os.tmpdir(), "r7-zwei-tabs-"));
    const p = spawn("node", [SKRIPT, "--trocken", "--faelle", "getrennt,gleiches-feld", "--sortie", sortie], { env: ohne(process.env), stdio: ["ignore", "pipe", "pipe"] });
    let out = ""; p.stdout.on("data", (d) => { out += d; }); p.stderr.on("data", (d) => { out += d; });
    const code = await new Promise((r) => p.on("close", r));
    const e = JSON.parse(fs.readFileSync(path.join(sortie, "ergebnis.json"), "utf8"));
    expect([0, 1], out.slice(-2000)).toContain(code);
    expect(e.modus).toBe("trocken");
    expect(e.woche).toBe(TEST_TAG);
    expect(e.fremdeHosts).toEqual([]);
    for (const r of e.roh) {
      expect(r.fehler, r.id).toBeUndefined();
      expect(Array.isArray(r.server), r.id).toBe(true);
      for (const t of r.tabs) expect(typeof t.sichtbar, `${r.id} ${t.name}`).toBe("string");
    }
    const getrennt = e.urteile.find((u) => u.id === "getrennt");
    expect(getrennt.stufe, getrennt.befund).toBe("gruen");
    const gleich = e.urteile.find((u) => u.id === "gleiches-feld");
    expect(gleich.befund).not.toMatch(/nicht gemessen/);
    expect(fs.readFileSync(path.join(sortie, "rapport.md"), "utf8")).toMatch(/\| getrennt \|/);
  }, 420000);
});
