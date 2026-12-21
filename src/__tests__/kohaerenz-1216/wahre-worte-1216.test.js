// ============================================================
//  FIX-COHÉRENCE 16.12 · LOT 1 — hotfix:wahre_worte_1216 (audit 4, points 5.1–5.4). DONNÉES INVENTÉES.
//   ① AUS (absente, « aus », « AN », vide) : chaque module touché rend À L'OCTET ce que rend sa version de la base
//      94828dd43d, la pose de départ de C4 (copie temporaire à côté du fichier, effacée ensuite) ;
//   ② AN : « Kunde informieren » → « Projekt öffnen (Kunde selbst informieren) » (même porte, même ligne du catalogue) ;
//      « ausgelöst » → « angezeigt » ; « ordnet die Fahrten neu » / « Fahrten neu » → offen gemeldet ; la phrase du
//      Cockpit sur la Unterschrift dit la Stufe 3 ; ③ le comportement ne change pas (bandHandeln intact).
// ============================================================
import { describe, it, expect, vi, afterEach, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

vi.setConfig({ testTimeout: 120000 });
const HIER = path.dirname(fileURLToPath(import.meta.url));
const WURZEL = path.resolve(HIER, "../../..");
const BASIS = "94828dd43d";   // C4 (17.12) : la pose dont part la branche (au lieu de f1677c774b, base de la session d'origine)
const K = "hotfix:wahre_worte_1216";
const AUS_WERTE = [undefined, "aus", "AN", ""];
// La carte de prod d'aujourd'hui (fixture de guten-tag-1215 : 1627 clés, entlasten « aus ») + les 1215 AN (consigne REPRISE).
const PROD = JSON.parse(fs.readFileSync(path.join(HIER, "../guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
let gitOk = true;
try { execFileSync("git", ["cat-file", "-e", BASIS + "^{commit}"], { cwd: WURZEL, stdio: "ignore" }); } catch { gitOk = false; }
const KOPIEN = [];
function basisKopie(rel) {
  const alt = execFileSync("git", ["show", `${BASIS}:${rel}`], { cwd: WURZEL, maxBuffer: 64 * 1024 * 1024 }).toString("utf8");
  const ext = path.extname(rel);
  const ziel = path.join(WURZEL, path.dirname(rel), `.basis-ww-${process.pid}-${path.basename(rel, ext)}${ext}`);
  fs.writeFileSync(ziel, alt); KOPIEN.push(ziel);
  return ziel;
}
afterAll(() => { for (const f of KOPIEN) try { fs.unlinkSync(f); } catch { /* déjà parti */ } });
afterEach(() => { vi.resetModules(); });

async function karte(wert, leer = false) {
  vi.resetModules();
  const k = { ...PROD }; delete k[K];
  if (leer) for (const x of Object.keys(k)) delete k[x];
  if (wert !== undefined) k[K] = wert;
  (await import("../../data/backendFlag.js"))._readFromFuerBank(k);
  (await import("../../lib/schalterKarte.js")).schalterLeserSetzen(() => k);
}

const MOD = "src/modules/zwillingRegler";
const FAELLE = [
  { regel: "schicht_problem", text: "Schicht ohne Ersatz (erfunden)", aktion: { view: "plan" }, tag: "2026-12-14" },
  { regel: "ln_abgelehnt", text: "LN abgelehnt (erfunden)", aktion: { view: "ln" } },
];
const INV = [{ id: "a1", name: "Bake (erfunden)", mindest: 2, verfuegbar: 5, einheit: "Stück" }];
const RUECK = [{ artikelId: "a1", baustelle: "BS Nord (erfunden)", name: "Bake (erfunden)", menge: 2, ueberfaellig: true, einsatzVorbei: true, ende: "2026-12-01" }];
const LAGE = [{ name: "Fahrer A (erfunden)", von: "2026-12-17", tage: [{ datum: "2026-12-17" }], motive: ["schaden"], schaden: { art: "Blechschaden", kennzeichen: "XX-1 (erfunden)" }, vorschlaege: [] }];

async function laufen(pfad) {
  const imp = (rel) => import(/* @vite-ignore */ pfad(rel));
  const mk = await imp(`${MOD}/etape5/modulKarte.js`);
  const au = await imp(`${MOD}/leitstand/ausnahmen.js`);
  const ak = await imp(`${MOD}/q1Konzept/aktoren.js`);
  const ma = await imp(`${MOD}/verhalten/materialZwilling.js`);
  const fz = await imp(`${MOD}/verhalten/fuhrparkZwilling.js`);
  return JSON.stringify({
    modul: ["fzzuord", "matverfolgung", "plan", "x"].map((v) => mk.modulFuer(v)),
    aus: au.ausnahmen(FAELLE, {}).map((a) => a.optionen),
    zeile: ak.optionZeile("schicht_problem", "Kunde informieren"),
    hebel: ak.zielHebel("einsatzleiter", "unbesetzt", { regeln: ["schicht_problem"] }),
    mat: [true, false].map((nur) => ma.materialBefund({ inventar: INV, rueckgaben: RUECK, heute: "2026-12-16", nurRueckgaben: nur })),
    fz: fz.fuhrparkBefund({ lage: LAGE, view: "fzzuord" }),
  });
}
const jetzt = (rel) => path.join(WURZEL, rel);

describe("hotfix:wahre_worte_1216 — AUS à l'octet", () => {
  for (const leer of [false, true]) for (const w of AUS_WERTE) {
    it.skipIf(!gitOk)(`AUS (${JSON.stringify(w)}, carte ${leer ? "vide" : "de prod"}) = la base ${BASIS}`, async () => {
      const kop = {};
      const basis = (rel) => (kop[rel] ||= basisKopie(rel));
      await karte(w, leer); const neu = await laufen(jetzt);
      await karte(w, leer); const alt = await laufen(basis);
      expect(neu).toBe(alt);
    });
  }
});

describe("hotfix:wahre_worte_1216 — AN : les mots vrais", () => {
  it("5.1 : l'option dit « Projekt öffnen », garde sa porte et sa ligne", async () => {
    await karte("an");
    const { ausnahmen } = await import(`../../modules/zwillingRegler/leitstand/ausnahmen.js`);
    const { optionZeile, zielHebel } = await import(`../../modules/zwillingRegler/q1Konzept/aktoren.js`);
    const o = ausnahmen(FAELLE, {})[0].optionen;
    const t = o.map((x) => x.text);
    expect(t).not.toContain("Kunde informieren");
    expect(o.find((x) => x.text === "Projekt öffnen (Kunde selbst informieren)").view).toBe("projekte");
    expect(optionZeile("schicht_problem", "Projekt öffnen (Kunde selbst informieren)")).toBe("6671fab705");
    expect(zielHebel("einsatzleiter", "unbesetzt", { regeln: ["schicht_problem"] }).map((x) => x.text)).toContain("Projekt öffnen (Kunde selbst informieren)");
  });
  it("5.2 / 5.3 : Material « angezeigt », Fuhrpark « offen »", async () => {
    await karte("an");
    const { modulFuer } = await import(`../../modules/zwillingRegler/etape5/modulKarte.js`);
    const { materialBefund } = await import(`../../modules/zwillingRegler/verhalten/materialZwilling.js`);
    const { fuhrparkBefund } = await import(`../../modules/zwillingRegler/verhalten/fuhrparkZwilling.js`);
    expect(modulFuer("matverfolgung").satz).toBe("Rückgaben am Baustellenende angezeigt, überfällige Rückgaben zuerst.");
    expect(modulFuer("fzzuord").satz).not.toMatch(/ordnet die Fahrten neu/);
    expect(modulFuer("fzzuord").satz).toMatch(/offen gemeldet, ein freies Fahrzeug vorgeschlagen/);
    for (const nur of [true, false]) expect(materialBefund({ inventar: INV, rueckgaben: RUECK, heute: "2026-12-16", nurRueckgaben: nur }).sub).not.toMatch(/ausgelöst/);
    expect(fuhrparkBefund({ lage: LAGE, view: "fzzuord" }).zahlen[0].text).toBe("Schaden: Fahrten offen");
  });
  it("5.4 : la phrase du Cockpit dit que la Unterschrift part seule à la Stufe 3 ; la règle reste", async () => {
    await karte("an");
    const { wahrerSatz } = await import("../../lib/kohaerenz1216.js");
    const { WIE_PUNKTE } = await import("../../modules/tagesbericht/netzCockpit.js");
    const satz = WIE_PUNKTE.find((p) => p.ic === "✋").text; expect(wahrerSatz(satz)).toBe(satz);   // C22 : la phrase est dite à la source (netzCockpit.js), idempotente
    expect(satz).toMatch(/Unterschrift fordert der Zwilling ab Stufe 3 selbst an/);
    expect(satz).not.toMatch(/Geld oder eine Unterschrift betrifft/);
    const src = fs.readFileSync(path.join(WURZEL, "src/modules/tagesbericht/components/NetzCockpit.jsx"), "utf8");
    expect(src).toContain("{tt(p.text)}"); expect(fs.readFileSync(path.join(WURZEL, "src/modules/tagesbericht/netzCockpit.js"), "utf8")).toMatch(/get text\(\) \{ return wahrerSatz\("Alles, was Menschen, Geld oder eine Unterschrift/);   // C22 : NetzCockpit.jsx à l'octet (gardes 1215)
    const bh = fs.readFileSync(path.join(WURZEL, `${MOD}/verhalten/bandHandeln.js`), "utf8");
    expect(bh).not.toMatch(/ln_unterschrift_fehlt"\s*[\],]/);   // le comportement ne change pas : pas ajouté aux NIE
  });
});
