// ============================================================
//  18.12.2026 · BANC À SEC de la recette AUDIT-16 « deux onglets sur les autres écrans » (zwei-tabs-schirme.mjs).
//  Il juge l'INSTRUMENT, pas l'app : ① le juge (ajouts distincts, même objet, valeur au format allemand, objet doublé,
//  « sans effet ni message », les textes de conflit du Wochenplan et de storage reconnus, le même lit — règle 15,
//  le geste raté ≠ verdict de l'app, une place de Fahrgemeinschaft, Anträge sans motif) ; ② les gardes ; ③ un passage
//  --trocken réel (deux Fahrzeuge + même Artikel) : chaque cas mesuré, les ajouts distincts verts (pas de faux rouge).
//  Les verdicts de l'app (rouges Fuhrpark, jaune Material) sont des CONSTATS rendus à la coordination, pas des conditions.
// ============================================================
import { describe, it, expect } from "vitest";
import { spawnSync, spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { FAELLE, MELDUNG, SONDE, urteilFall, urteil, tabelle } from "../../../scripts/recette-r7-1218/zwei-tabs-schirme-pruefung.mjs";
import { PROD_REF } from "../../../scripts/recette-r7-1218/ziel.mjs";

const SKRIPT = "scripts/recette-r7-1218/zwei-tabs-schirme.mjs";
const VARS = ["VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_KEY_STAGING", "SUPABASE_SERVICE_KEY_STAGING", "RECETTE_ADMIN_EMAIL", "RECETTE_ADMIN_PASSWORT"];
const ohne = (env) => { const e = { ...env }; for (const k of VARS) delete e[k]; return e; };
const tab = (name, text, meldungen = [], extra = {}) => ({ name, text, meldungen, ...extra });

describe("① deux onglets, autres écrans — le juge", () => {
  it("les messages de conflit connus sont reconnus (storage, Wochenplan, PlanKonflikte, champ)", () => {
    for (const t of ["Kollision: Ein Eintrag wurde gerade von jemand anderem geändert — nichts wurde überschrieben.", "Gleichzeitige Änderungen im Plan", "Meine behalten",
      "Inzwischen von jemand anderem geändert. Dein Text: „x“ Meinen Text behalten", "Deine Eingabe wurde NICHT gespeichert — bitte erneut eintragen.",
      "Der Artikel wurde inzwischen geändert — bitte neu öffnen", "Kein freier Platz — Auto ist voll.",
      "Dieser Antrag wurde inzwischen auf einem anderen Gerät entschieden — nichts wurde geändert", "Anfrage bereits bearbeitet (Status angenommen)"]) expect(MELDUNG.test(t), t).toBe(true);
    expect(MELDUNG.test("Fahrzeug gespeichert")).toBe(false);
    expect(SONDE).toMatch(/closest\("style,script/);
  });
  it("ajouts distincts : les deux visibles = vert ; un manquant dit = jaune ; muet = rouge", () => {
    expect(urteilFall({ id: "x", art: "getrennt", tabs: [tab("A", "a"), tab("B", "b")], danach: { sichtbar: ["a", "b"] } }).stufe).toBe("gruen");
    expect(urteilFall({ id: "x", art: "getrennt", tabs: [tab("A", "a"), tab("B", "b", ["Kollision …"])], danach: { sichtbar: ["a"] } }).stufe).toBe("gelb");
    const r = urteilFall({ id: "x", art: "getrennt", tabs: [tab("A", "a"), tab("B", "b")], danach: { sichtbar: ["a"] } });
    expect(r).toMatchObject({ ok: false, stufe: "rot" }); expect(r.befund).toMatch(/STILLER VERLUST: B/);
  });
  it("même objet : un effet + conflit vu = vert ; perdant muet = rouge ; format allemand ; objet doublé ; sans effet ni message = jaune", () => {
    expect(urteilFall({ id: "x", art: "gleich", tabs: [tab("A", "7.3"), tab("B", "9.4", ["Kollision"])], danach: { wert: "7,3" } }).stufe).toBe("gruen");
    const still = urteilFall({ id: "x", art: "gleich", tabs: [tab("A", "7.3"), tab("B", "9.4")], danach: { wert: "9,4" } });
    expect(still.stufe).toBe("rot"); expect(still.befund).toMatch(/STILLER VERLUST: A/);
    expect(urteilFall({ id: "x", art: "gleich", tabs: [tab("A", "X"), tab("B", "Y")], danach: { sichtbar: ["X", "Y"] } }).befund).toMatch(/DOPPELT/);
    const haengt = urteilFall({ id: "x", art: "gleich", tabs: [tab("A", "X"), tab("B", "Y", [], { formularOffen: true })], danach: { sichtbar: ["X"] } });
    expect(haengt.stufe).toBe("gelb"); expect(haengt.befund).toMatch(/OHNE WIRKUNG, OHNE HINWEIS: B/);
    expect(urteilFall({ id: "x", art: "gleich", tabs: [tab("A", "X"), tab("B", "Y")], danach: { sichtbar: [] } }).stufe).toBe("rot");
  });
  it("même objet, rien enregistré nulle part et formulaire ouvert partout : « nicht gemessen » (le geste), pas un verdict de l'app", () => {
    const g = urteilFall({ id: "x", art: "gleich", tabs: [tab("A", "X", [], { formularOffen: true }), tab("B", "Y", [], { formularOffen: true })], danach: { sichtbar: [] } });
    expect(g).toMatchObject({ ok: false, stufe: "rot" }); expect(g.befund).toMatch(/^nicht gemessen \(in keinem Tab gespeichert/);
  });
  it("le même lit (règle 15) : deux séjours + second averti = vert ; « doppelt » seul = jaune ; muet = rouge ; séjour perdu muet = rouge", () => {
    expect(MELDUNG.test("⚠ Bett B1 ×2 · 18.12.2026–… · Gast A")).toBe(true);
    const beide = { sichtbar: ["a", "b"] };
    expect(urteilFall({ id: "x", art: "bett", tabs: [tab("A", "a"), tab("B", "b", ["⚠ Bett B1 ×2 · 18.12.2026–… · a"])], danach: beide }).stufe).toBe("gruen");
    expect(urteilFall({ id: "x", art: "bett", tabs: [tab("A", "a"), tab("B", "b")], danach: { ...beide, doppeltSichtbar: true } }).stufe).toBe("gelb");
    expect(urteilFall({ id: "x", art: "bett", tabs: [tab("A", "a"), tab("B", "b")], danach: beide }).befund).toMatch(/STILLE DOPPELBELEGUNG/);
    expect(urteilFall({ id: "x", art: "bett", tabs: [tab("A", "a"), tab("B", "b")], danach: { sichtbar: ["a"] } }).befund).toMatch(/STILLER VERLUST: B/);
    expect(FAELLE.map((f) => f.id)).toEqual(expect.arrayContaining(["unterkunft-gleiches-haus", "unterkunft-gleiches-bett"]));
  });
  it("une place (Fahrgemeinschaft) : une personne + l'autre refusée avec un mot = vert ; surbooké = rouge ; refusé muet = rouge", () => {
    const tabs = (m = []) => [tab("A", "a"), tab("B", "b", m)];
    expect(urteilFall({ id: "x", art: "platz", tabs: tabs(["Kein freier Platz — Auto ist voll."]), danach: { sichtbar: ["a"], plaetze: 1 } }).stufe).toBe("gruen");
    expect(urteilFall({ id: "x", art: "platz", tabs: tabs(), danach: { sichtbar: ["a", "b"], plaetze: 1 } }).befund).toMatch(/ÜBERBUCHT/);
    expect(urteilFall({ id: "x", art: "platz", tabs: tabs(), danach: { sichtbar: ["a"], plaetze: 1 } }).befund).toMatch(/STILLER VERLUST: B/);
    expect(urteilFall({ id: "x", art: "platz", tabs: [tab("A", "a", ["Kollision"]), tab("B", "b", ["Kollision"])], danach: { sichtbar: [], plaetze: 1 } }).stufe).toBe("gelb");
    expect(FAELLE.map((f) => f.id)).toEqual(expect.arrayContaining(["material-gleicher-standort", "fahrgemeinschaft-gleicher-platz", "antrag-doppelt-entschieden", "kraftstoff-gleiche-anfrage"]));
  });
  it("Anträge : seule la décision est gardée — ni motif, ni capture d'écran ; à sec seulement", () => {
    const src = fs.readFileSync(SKRIPT, "utf8");
    const teil = src.slice(src.indexOf('if (id === "antrag-doppelt-entschieden")'), src.indexOf('if (id === "kraftstoff-gleiche-anfrage")'));
    expect(teil).toMatch(/if \(!TROCKEN\) throw/);
    expect(teil).not.toMatch(/bild\(/);
    expect(teil).toMatch(/text: "genehmigt"/);
    expect(src).not.toMatch(/lohn|AbwesenheitenView/i);
  });
  it("« nicht gemessen » n'est jamais vert ; un cas choisi manquant rend le tout non vert", () => {
    expect(urteilFall({ id: "x", fehler: "Testeintrag nicht sichtbar" })).toMatchObject({ ok: false, befund: expect.stringMatching(/nicht gemessen \(Testeintrag/) });
    const alle = FAELLE.map((f) => ({ id: f.id, ok: true, stufe: "gruen", befund: "-" }));
    expect(urteil(alle).gruen).toBe(true);
    expect(urteil(alle.slice(1)).gruen).toBe(false);
    expect(urteil([alle[0]], [alle[0].id]).gruen).toBe(true);
    expect(tabelle([])).toMatch(/nicht gemessen/);
  });
});

describe("② les gardes", () => {
  it("staging sans variables : code 3 et les NOMS", () => {
    const r = spawnSync("node", [SKRIPT, "--sortie", path.join(os.tmpdir(), "r7s-garde-1")], { encoding: "utf8", env: ohne(process.env), timeout: 60000 });
    expect(r.status).toBe(3);
    expect(r.stderr).toMatch(/manquante : VITE_SUPABASE_URL_STAGING, VITE_SUPABASE_KEY_STAGING, RECETTE_ADMIN_EMAIL, RECETTE_ADMIN_PASSWORT/);
  });
  it("la production : code 2 ; aucune valeur imprimée", () => {
    const r = spawnSync("node", [SKRIPT, "--sortie", path.join(os.tmpdir(), "r7s-garde-2")], { encoding: "utf8", timeout: 60000,
      env: { ...ohne(process.env), VITE_SUPABASE_URL_STAGING: `https://${PROD_REF}.supabase.co`, VITE_SUPABASE_KEY_STAGING: "sb_publishable_banc", RECETTE_ADMIN_EMAIL: "a@b.invalid", RECETTE_ADMIN_PASSWORT: "geheimes-Wort-123" } });
    expect(r.status).toBe(2);
    expect(r.stderr).toMatch(/PRODUCTION visée/);
    expect(r.stdout + r.stderr).not.toMatch(/geheimes-Wort-123|sb_publishable_banc/);
  });
  it("sortie dans le dépôt : code 2 ; l'en-tête porte les commandes ; le staging remet et nettoie", () => {
    const r = spawnSync("node", [SKRIPT, "--trocken", "--sortie", "docs/r7s-interdit"], { encoding: "utf8", env: ohne(process.env), timeout: 60000 });
    expect(r.status).toBe(2);
    expect(fs.existsSync("docs/r7s-interdit")).toBe(false);
    const src = fs.readFileSync(SKRIPT, "utf8");
    expect(src).toContain("node scripts/recette-r7-1218/zwei-tabs-schirme.mjs --trocken --sortie /tmp/recette-r7-1218/schirme-trocken");
    expect(src).toContain("node scripts/recette-r7-1218/zwei-tabs-schirme.mjs --sortie /tmp/recette-r7-1218/schirme-staging");
    expect(src).toMatch(/if \(!TROCKEN\) uebrig = await aufraeumen/);
    expect(src).toMatch(/const MARKE = "R7TEST"/);
    expect(src).not.toMatch(/following::input/);   // le réglage visé est « Auto », pas le champ suivant (« Bus »)
  });
});

describe("③ un passage à sec réel", () => {
  it("deux Fahrzeuge (vert attendu) et le même Artikel : chaque cas mesuré, aucun hôte étranger", async () => {
    const sortie = fs.mkdtempSync(path.join(os.tmpdir(), "r7-schirme-"));
    const p = spawn("node", [SKRIPT, "--trocken", "--faelle", "fuhrpark-zwei-fahrzeuge,material-gleicher-artikel", "--sortie", sortie], { env: ohne(process.env), stdio: ["ignore", "pipe", "pipe"] });
    let out = ""; p.stdout.on("data", (d) => { out += d; }); p.stderr.on("data", (d) => { out += d; });
    const code = await new Promise((r) => p.on("close", r));
    const e = JSON.parse(fs.readFileSync(path.join(sortie, "ergebnis.json"), "utf8"));
    expect([0, 1], out.slice(-1500)).toContain(code);
    expect(e.modus).toBe("trocken");
    expect(e.fremdeHosts).toEqual([]);
    for (const r of e.roh) { expect(r.fehler, r.id).toBeUndefined(); expect(r.danach, r.id).toBeTruthy(); }
    expect(e.urteile.find((u) => u.id === "fuhrpark-zwei-fahrzeuge").stufe).toBe("gruen");
    expect(e.urteile.find((u) => u.id === "material-gleicher-artikel").befund).not.toMatch(/nicht gemessen/);
  }, 600000);
});
