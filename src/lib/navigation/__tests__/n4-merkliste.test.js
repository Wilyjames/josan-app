// ============================================================
//  CLAUSE 407, LOT N4 — LES RÉCENTS ET LES FAVORIS. (Concept §3.5 et §3.6 ;
//  clause 417 : 4A « sur l'appareil d'abord », 5A « groupe Favoriten en tête
//  du menu ».)
//
//  Étage 1 : huit récents sans doublon, sept favoris au plus et la réponse
//  le dit, l'ordre se change, une lecture illisible rend deux listes vides,
//  rien d'autre qu'une adresse de la maison n'entre. Étage 2 : la coque
//  retient l'endroit arrivé, sans écrire au Verlauf ; le groupe Favoriten
//  est une copie posée AU-DESSUS des quinze groupes, qui ne bougent pas.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import {
  merkNormal, zuletztMerken, favoritUmschalten, favoritHoch, istFavorit,
  merkLesen, merkSchreiben, MERK_KEY, MAX_ZULETZT, MAX_FAVORITEN,
} from "../merkliste.js";
import auto from "../../../i18n.auto.js";

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");

const speicher = () => {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), _m: m };
};

describe("N4 · étage 1 : les deux listes", () => {
  it("un récent passe en tête, sans doublon, huit au plus", () => {
    let s = merkNormal(null);
    for (let i = 0; i < 12; i++) s = zuletztMerken(s, `/plan/kw${i + 1}-2026`, `KW ${i + 1}`);
    s = zuletztMerken(s, "/plan/kw5-2026", "KW 5");
    expect(s.zuletzt).toHaveLength(MAX_ZULETZT);
    expect(s.zuletzt[0]).toEqual({ pfad: "/plan/kw5-2026", titel: "KW 5" });
    expect(s.zuletzt.filter((x) => x.pfad === "/plan/kw5-2026")).toHaveLength(1);
  });

  it("la racine et ce qui n'est pas une adresse n'entrent pas", () => {
    let s = zuletztMerken(null, "/", "Start");
    s = zuletztMerken(s, "https://ailleurs.example/x", "Ailleurs");
    s = zuletztMerken(s, "", "Rien");
    expect(s.zuletzt).toEqual([]);
  });

  it("l'étoile retient et retire ; au-delà de sept, rien ne s'ajoute et la réponse le dit", () => {
    let s = merkNormal(null);
    for (let i = 0; i < MAX_FAVORITEN; i++) s = favoritUmschalten(s, `/v${i}`, `V${i}`).stand;
    const r = favoritUmschalten(s, "/v-neu", "Neu");
    // TÉMOIN : pousser en silence le plus ancien dehors effacerait un choix.
    expect(r.voll).toBe(true);
    expect(r.stand.favoriten.map((x) => x.pfad)).not.toContain("/v-neu");
    expect(r.stand.favoriten[0].pfad).toBe("/v0");
    const weg = favoritUmschalten(s, "/v3", "V3");
    expect(weg.voll).toBe(false);
    expect(istFavorit(weg.stand, "/v3")).toBe(false);
  });

  it("un favori monte d'un rang ; le premier reste premier", () => {
    let s = merkNormal(null);
    for (const p of ["/a", "/b", "/c"]) s = favoritUmschalten(s, p, p).stand;
    expect(favoritHoch(s, "/c").favoriten.map((x) => x.pfad)).toEqual(["/a", "/c", "/b"]);
    expect(favoritHoch(s, "/a").favoriten.map((x) => x.pfad)).toEqual(["/a", "/b", "/c"]);
  });

  it("sur l'appareil seulement ; une lecture illisible rend deux listes vides", () => {
    const sp = speicher();
    merkSchreiben(zuletztMerken(null, "/lage", "Lage"), sp);
    expect(JSON.parse(sp.getItem(MERK_KEY)).zuletzt[0].pfad).toBe("/lage");
    expect(merkLesen(sp).zuletzt[0].titel).toBe("Lage");
    sp.setItem(MERK_KEY, "{pas du json");
    expect(merkLesen(sp)).toEqual({ zuletzt: [], favoriten: [] });
    const kaputt = { getItem: () => { throw new Error("refusé"); }, setItem: () => { throw new Error("refusé"); } };
    expect(merkLesen(kaputt)).toEqual({ zuletzt: [], favoriten: [] });
    expect(() => merkSchreiben({ zuletzt: [], favoriten: [] }, kaputt)).not.toThrow();
  });
});

describe("N4 · étage 2 : la coque, le menu, la loupe", () => {
  const APP = lire("legacy/App.jsx");
  const LUPE = lire("components/GlobalSearch.jsx");
  const FADEN = lire("modules/navigation/NavFaden.jsx");
  const MERK = lire("lib/navigation/merkliste.js");

  it("le récent s'écrit quand l'adresse est arrivée, jamais au Verlauf", () => {
    expect(APP).toMatch(/useEffect\(\(\)=>\{if\(!ortZiel\.current\)zuletztNotieren\(ortPfad,ortTitel\);\},\[ortPfad\]\);/);
    expect(MERK).not.toMatch(/logEreignis\(|import /);
    const bloc = APP.slice(APP.indexOf("CLAUSE 407, LOT N4"), APP.indexOf("const favoritGeste="));
    expect(bloc).not.toMatch(/logEreignis\(/);
  });

  it("le groupe Favoriten est une copie posée AU-DESSUS des quinze groupes", () => {
    const i = APP.indexOf('data-anker="menue-favoriten"');
    const j = APP.indexOf("{NAVS.map(([grp,items])=>{");
    expect(i).toBeGreaterThan(0);
    expect(i).toBeLessThan(j);
    // Le menu des quinze reste rendu tel quel, entrée par entrée.
    expect(APP).toMatch(/data-anker=\{"menue-eintrag-"\+id\}/);
  });

  it("ouvrir un favori ou un récent relit son adresse (donc `go`)", () => {
    expect(APP).toMatch(/const ortOeffnen=\(pfad\)=>\{const a=adresseLesen\(pfad\);/);
    expect(APP).toMatch(/onClick=\{\(\)=>\{ortOeffnen\(f\.pfad\);setMenuOpen\(false\);\}\}/);
    expect(LUPE).toMatch(/onClick=\{\(\) => \{ onOrt\(e\.pfad\); onClose && onClose\(\); \}\}/);
  });

  it("l'étoile dit son état et porte son ancre", () => {
    expect(FADEN).toMatch(/data-anker="nav\.favorit"/);
    expect(FADEN).toMatch(/aria-pressed=\{favorit\}/);
  });

  it("les mots neufs sont dits dans les cinq langues", () => {
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      for (const k of ["FAVORITEN", "Zuletzt geöffnet", "Zu den Favoriten", "Aus den Favoriten entfernen",
        "Höchstens sieben Favoriten. Entferne zuerst einen.", "Nach oben", "Favoriten"]) {
        expect(auto[lang][k], `${lang}: ${k}`).toBeTruthy();
      }
    }
  });
});
