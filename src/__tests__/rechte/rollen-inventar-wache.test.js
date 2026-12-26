// ============================================================
//  K3-F2-UNTERKUNFT (29.10.2026, #36 6494173344) — WACHE « ROLLEN FEST IM
//  CODE » (Rechte-Regel ③, #20 6491613069 : kein Recht wird im Code fest an
//  eine Rolle gebunden).
//
//   ① jede Stelle, die scripts/rechte/rollen-inventar.mjs heute findet (JS in
//     src/ und SQL im Schema nach allen Migrationen), steht in der datierten
//     Liste scripts/rechte/rollen-inventar-bestand.json — eine NEUE ist rot ;
//   ② Mutationsproben : eine neue Stelle jeder Art (Vergleich, Liste,
//     Konstante, Einzelkonstante, direkte Verwendung, SQL) wird gefunden ;
//     Kommentare, Domänen-Namen und rechtOderStandard-Rückfälle nicht ;
//   ③ die Liste ist vollständig eingeordnet (Einordnung, Recht bei Toren und
//     Empfängern), ohne doppelte Signatur ; die Signatur hängt nicht an der
//     Zeilennummer.
//  Weniger Stellen sind erlaubt (ein Umbau) : ④ nennt sie, ohne rot zu werden.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { jsStellen, jsDateien, sqlStellenAus, schemaLesen, bestandLesen, neueStellen } from "../../../scripts/rechte/rollen-inventar.mjs";

const EINORDNUNG = ["tor", "standardliste", "empfaenger", "admin_fest", "zuordnung", "kein_recht"];
let stellen, bestand;

beforeAll(async () => {
  stellen = [...jsStellen(), ...sqlStellenAus(await schemaLesen())];
  bestand = bestandLesen();
}, 300000);

/** JS-Stellen einer kleinen Welt aus { datei: inhalt } (src/…). */
function welt(dateien) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "rollen-inv-"));
  for (const [f, s] of Object.entries(dateien)) { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), s); }
  try { return jsStellen(root, Object.keys(dateien)); } finally { fs.rmSync(root, { recursive: true, force: true }); }
}

describe("Rollen-Inventar · ① keine neue Stelle", () => {
  it("jede gefundene Stelle steht in der datierten Liste", () => {
    const neu = neueStellen(stellen, bestand);
    expect(neu.map((s) => `${s.datei}:${s.zeile} ${s.text.slice(0, 100)}`),
      "NEUE Stelle(n), an denen ein Recht an einem Rollennamen hängt — bitte ein Recht aus role_permissions nehmen "
      + "(rechtOderStandard(\"<recht>\", drole, <Standardliste>)) ; ist es keine Berechtigung, Eintrag mit Einordnung in "
      + "scripts/rechte/rollen-inventar-bestand.json (Koordinator)").toEqual([]);
  });
  it("die Liste deckt beide Seiten ab (JS und SQL) und nennt den Stand", () => {
    expect(bestand.stand).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(stellen.filter((s) => s.art === "sql").length).toBeGreaterThan(0);
    expect(stellen.filter((s) => s.art !== "sql").length).toBeGreaterThan(0);
    expect(jsDateien().some((f) => f.includes("__tests__"))).toBe(false);
  });
});

describe("Rollen-Inventar · ② Mutationsproben", () => {
  const basis = `export const a = 1;\n// drole === "lohn" im Kommentar zählt nicht\n/* ["master","chefin"].includes(drole) */\n`
    + `export const darf = (drole) => rechtOderStandard("x.y", drole, ["master", "chefin"]);\n`
    + `export const FG_DOMAENEN = ["fahrgemeinschaft"];\nconst q = { queryKey: ["lohn"] };\nconst ansicht = view === "lohn";\n`;
  it("die Grundwelt ohne Rollen-Tor : nichts gefunden", () => {
    expect(welt({ "src/m/x.js": basis })).toEqual([]);
  });
  for (const [art, zeile] of [
    ["vergleich", `export const darf = (drole) => drole === "lohn";`],
    ["vergleich", `if (p.rolle !== "qm") machWas();`],
    ["liste", `const ok = ["master", "chefin"].includes(drole);`],
    ["konstante", `export const MEINE_ROLLEN = ["master", "verwaltung"];`],
    ["einzelkonstante", `export const SIEHT_ALLES = "master";`],
  ]) {
    it(`${art} : ${zeile}`, () => {
      const s = welt({ "src/m/x.js": basis + zeile + "\n" });
      expect(s.map((x) => x.art)).toContain(art);
      expect(neueStellen(s, { stellen: [] }).length).toBeGreaterThan(0);
    });
  }
  it("verwendung : eine Standardliste, direkt geprüft, ist ein Tor", () => {
    const s = welt({ "src/m/x.js": `export const L = ["master", "chefin"];\nexport const a = (d) => rechtOderStandard("r.s", d, L);\nexport const b = (d) => L.includes(d);\n` });
    expect(s.find((x) => x.art === "konstante")).toMatchObject({ kategorie: "standardliste" });
    expect(s.find((x) => x.art === "verwendung")).toMatchObject({ kategorie: "tor", name: "L" });
  });
  it("26.12 : derselbe Name in einer anderen Datei zählt nur, wenn er dort wirklich die Rollenliste ist", () => {
    const echt = `export const GELD = ["master", "chefin"];\nexport const F = ["fuhrpark", "chefin"];\n`, treffer = (inhalt) => welt({ "src/m/echt.js": echt, "src/m/x.js": inhalt + "\n" }).filter((x) => x.art === "verwendung" && x.datei === "src/m/x.js").map((x) => x.name);
    // zufällig gleich : Maße, Funktionen eines Plans, ein Argument mit eigenem Wert
    expect(treffer(`const GELD = new Set(["umsatz", "kosten"]);\nexport const a = (m) => GELD.has(m);`)).toEqual([]);
    expect(treffer(`export const a = (l) => { const F = l.filter((x) => x.als); return F.some((f) => f.statt); };`)).toEqual([]);
    // wirklich die Rollen : eingeführt, umbenannt geholt, nachgeladen, selbst festgelegt (auch über mehrere Zeilen), abgeleitet, unbekannter Herkunft
    expect(treffer(`import { GELD } from "./echt.js";\nexport const a = (d) => GELD.includes(d);`)).toEqual(["GELD"]);
    expect(treffer(`import {\n  x,\n  GELD,\n} from "./echt.js";\nexport const a = (d) => GELD.includes(d);`)).toEqual(["GELD"]);
    expect(treffer(`export async function a(d) { const { GELD } = await import("./echt.js"); return GELD.includes(d); }`)).toEqual(["GELD"]);
    expect(treffer(`const GELD = new Set([\n  "statistiker",\n  "lohn",\n]);\nexport const a = (d) => GELD.has(d);`)).toEqual(["GELD"]);
    expect(treffer(`import { GELD } from "./echt.js";\nconst F = [...GELD, x];\nexport const a = (d) => F.includes(d);`)).toEqual(["F"]);
    expect(treffer(`export const a = (d, GELD) => GELD.includes(d);`)).toEqual(["GELD"]);
    expect(treffer(`export const a = (l) => { const F = l.filter(Boolean); return F.some(b); };\nexport const c = () => { const F = ["lohn"]; return F.includes(d); };`)).toEqual(["F", "F"]);
  });
  it("sql : Rollenname neben aktuelle_rollen / rolle ; Spalte von spalte_pruefen und Domäne nicht", () => {
    const fn = (src) => ({ fn: [{ sig: "probe()", src }], pol: [] });
    expect(sqlStellenAus(fn("if not ('administrator' = any (coalesce(public.aktuelle_rollen(), '{}'))) then raise exception 'nein'; end if;"))).toHaveLength(1);
    expect(sqlStellenAus(fn("if v_rolle = 'lohn' then return true; end if;"))).toHaveLength(1);
    expect(sqlStellenAus(fn("perform public.benachrichtige_rolle(\n  'verwaltung', 'x', 'info', 't', 'x');"))[0]).toMatchObject({ kategorie: "empfaenger" });
    expect(sqlStellenAus(fn("perform public.spalte_pruefen(v_rolle, 'material', true);"))).toEqual([]);
    expect(sqlStellenAus(fn("select array['material', 'fuhrpark'];"))).toEqual([]);
    expect(sqlStellenAus(fn("if p.role = 'mitarbeiter' then return null; end if;"))).toEqual([]);   // Kontoart, kein Recht
  });
});

describe("Rollen-Inventar · ③ ④ die datierte Liste", () => {
  it("jede Stelle eingeordnet ; Tore und Empfänger nennen ein Recht ; keine doppelte Signatur", () => {
    const sigs = bestand.stellen.map((s) => s.sig);
    expect(new Set(sigs).size).toBe(sigs.length);
    for (const s of bestand.stellen) {
      expect(EINORDNUNG, s.sig).toContain(s.einordnung);
      if (["tor", "empfaenger"].includes(s.einordnung)) expect(s.recht, s.sig).toMatch(/^(bestehend|neu): /);
    }
    const z = {};
    for (const s of bestand.stellen) z[s.einordnung] = (z[s.einordnung] || 0) + 1;
    expect(z).toEqual(bestand.zaehler);
  });
  it("die Signatur hängt nicht an der Zeilennummer", () => {
    const a = welt({ "src/m/x.js": `const ok = drole === "lohn";\n` });
    const b = welt({ "src/m/x.js": `\n\n\nconst ok = drole === "lohn";\n` });
    expect(b.map((x) => x.sig)).toEqual(a.map((x) => x.sig));
    expect(b[0].zeile).not.toBe(a[0].zeile);
  });
  it("④ erledigte Stellen (in der Liste, nicht mehr im Code) werden genannt, nicht rot", () => {
    const heute = new Set(stellen.map((s) => s.sig));
    const erledigt = bestand.stellen.filter((s) => !heute.has(s.sig));
    if (erledigt.length) console.log(`[rollen-inventar] ${erledigt.length} erledigt : ` + erledigt.map((s) => s.ort).join(", "));
    expect(Array.isArray(erledigt)).toBe(true);
  });
});
