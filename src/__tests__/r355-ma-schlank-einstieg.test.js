// ============================================================
//  R3.5.5 · EXT-52 (28.10.2026) — der schlanke MA-Einstieg (src/ma/MaSchlank.jsx).
//  ① nur Importe aus dem Start-Chunk (sonst zieht er `geteilt`, 1,2 MB gz) ;
//  ② Sichtbarkeit Schale ⊆ App : dieselben sieben Reiter wie App.jsx, keine
//     Lesung, kein Recht ; ③ zusätzliche Rolle / andere Rolle → volle App.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect } from "vitest";
import { MA_ADRESS_TABS } from "../lib/navigation/adresse.js";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const quelle = fs.readFileSync(path.join(SRC, "ma/MaSchlank.jsx"), "utf8");

// 08.11.2026 · recalage nommé (décision de B, r355) : le banc cherchait la ligne de la barre MA par son
// PREMIER onglet ET son icône (`I.check`). « MA L3 » (64a681826a) a mis une icône maison (<Ic key="haus" …/>)
// à la place : la ligne existait, le locator ne la trouvait plus. Le locator suit l'onglet, pas l'icône ;
// la comparaison des sept/six onglets plus bas reste ENTIÈRE.
export const HEUTE_ANKER = '[["heute",tt("Heute"),';
const heuteZeile = (app) => app.split("\n").find((z) => z.includes(HEUTE_ANKER));

describe("R3.5.5 · schlanker MA-Einstieg", () => {
  it("① importiert nur react, i18n, FaulerBildschirm, tokens und maSchale (ohne Importe) ; App nur dynamisch", () => {
    const importe = [...quelle.matchAll(/^import\s[^;]*?from\s+"([^"]+)"/gm)].map((m) => m[1]);
    expect(importe.sort()).toEqual(["../components/FaulerBildschirm.jsx", "../components/LadeWache.jsx", "../components/StartBild.jsx", "./BildSchale.jsx", "./maSchale.js", "react"]);
    expect([...fs.readFileSync(path.join(SRC, "ma/BildSchale.jsx"), "utf8").matchAll(/^import\s[^;]*?from\s+"([^"]+)"/gm)].map((m) => m[1]).sort()).toEqual(["../i18n.js", "./maSchale.js", "react"]);   // MA-TELEFON 25.12
    expect(/^import\s/m.test(fs.readFileSync(path.join(SRC, "ma/maSchale.js"), "utf8"))).toBe(false);
    expect(/^import[^;]*legacy\/App\.jsx/m.test(quelle)).toBe(false);
    expect(/import\("\.\.\/legacy\/App\.jsx"\)/.test(quelle)).toBe(true);
    expect(/#[0-9a-fA-F]{3,6}\b/.test(quelle.replace(/^\/\/.*$/gm, ""))).toBe(false);   // Farben nur als Token (C.*)
    expect(/supabase|\.from\(|\.rpc\(/.test(quelle.replace(/^\/\/.*$/gm, ""))).toBe(false);
  });

  it("② dieselben sieben Reiter wie App.jsx (IDs, Wörter, Reihenfolge) und wie die MA-Adressen", async () => {
    const { MA_REITER } = await import("../ma/maSchale.js");
    const app = fs.readFileSync(path.join(SRC, "legacy/App.jsx"), "utf8");
    const zeile = heuteZeile(app);
    expect(zeile).toBeTruthy();
    const ausApp = [...zeile.matchAll(/\["([a-z]+)",tt\("([^"]+)"\)/g)].map((m) => [m[1], m[2]]);
    expect(MA_REITER.map((x) => [...x])).toEqual(ausApp);
    // 07.11 T2-a v20 (recalage nommé) : la barre a six onglets (Heute · Plan · Stunden · Team · Tank ·
    // Material) ; « antr » et « profil » sortent de la barre mais GARDENT leur adresse /ma/<onglet>
    // (notifications tab:"antr", tutoriel, avatar → Profil). La Schale ne prend que la barre ; le reste
    // passe à la pleine App, comme tout Deep-Link.
    expect([...MA_REITER.map(([id]) => id), "antr", "profil"]).toEqual([...MA_ADRESS_TABS]);
  });

  it("③ Schale nur für den reinen Mitarbeiter ; Zusatzrolle oder andere Rolle → volle App", async () => {
    const { schaleFuer } = await import("../ma/maSchale.js");
    expect(schaleFuer({ role: "mitarbeiter" })).toBe(true);
    expect(schaleFuer({ role: "mitarbeiter", droles: ["mitarbeiter"] })).toBe(true);
    expect(schaleFuer({ role: "mitarbeiter", droles: ["mitarbeiter", "qm"] })).toBe(false);
    expect(schaleFuer({ role: "dispo" })).toBe(false);
    expect(schaleFuer(null)).toBe(false);
  });
});

// K3-MA (28.10.2026) : jede unbekannte Route, jeder Deep-Link (?…, #…) → sofort die volle App.
describe("R3.5.5 · schlanker MA-Einstieg · Route", () => {
  it("④ Schale nur auf /, /ma, /ma/<reiter> ohne Suche und Anker ; sonst volle App", async () => {
    const { schaleFuer } = await import("../ma/maSchale.js");
    const ma = { role: "mitarbeiter" };
    // 07.11 T2-a v20 (recalage nommé) : /ma/profil n'est plus un onglet de la barre — l'adresse vit
    // (avatar, notifications) mais s'ouvre dans la pleine App ; /ma/tank est un onglet de la barre.
    for (const pathname of ["/", "", "/ma", "/ma/", "/ma/plan", "/ma/tank/"]) expect(schaleFuer(ma, { pathname, search: "", hash: "" })).toBe(true);
    for (const ort of [{ pathname: "/ma/profil/" }, { pathname: "/ma/antr" }, { pathname: "/dispo" }, { pathname: "/ma/unbekannt" }, { pathname: "/ln/12" }, { pathname: "/ma/plan", search: "?dok=7" }, { pathname: "/", hash: "#schicht" }])
      expect(schaleFuer(ma, ort)).toBe(false);
    expect(schaleFuer(ma)).toBe(true); // ohne Ort (Server, Bank) : wie bisher
  });
});

describe("R3.5.5 · le locator de la barre MA (témoin négatif)", () => {
  it("trouve la barre actuelle ; ne la trouve plus si l'onglet Heute est retiré ou renommé dans App.jsx", () => {
    const app = fs.readFileSync(path.join(SRC, "legacy/App.jsx"), "utf8");
    expect(heuteZeile(app)).toBeTruthy();
    // mutant 1 : l'onglet Heute disparaît de la barre
    expect(heuteZeile(app.replace(HEUTE_ANKER, '[["start",tt("Start"),'))).toBeUndefined();
    // mutant 2 : l'onglet est renommé
    expect(heuteZeile(app.replace('["heute",tt("Heute")', '["heute",tt("Home")'))).toBeUndefined();
    // mutant 3 : l'onglet quitte la tête de la barre
    expect(heuteZeile(app.replace(HEUTE_ANKER, '[["plan",tt("Plan"),I.plan],["heute",tt("Heute"),'))).toBeUndefined();
  });
});
