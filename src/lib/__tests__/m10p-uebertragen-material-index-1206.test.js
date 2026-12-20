// ============================================================
//  06.12.2026 · M10-P (mission 21, point 2 ; défaut transmis par B1, audit des
//  circuits du 04.12, GRAND-CHANTIER/B/plan-dispo.md ligne 14).
//  « ⇄ Übertragen » du matériel avec un « materialweg » coché : les index
//  "material:<mi>" se décalaient.
//   ① dans UN appel, « materialweg » coché avant "material:1" : rien copié ;
//   ② sur ≥ 2 jours (boucle de l'appelant, App.jsx uebAusfuehren) : le 2e jour
//     ne reçoit rien, sans refus (`nach 2 {material:1,geloescht:1}`, puis
//     `nach 3 {material:0}`).
//  Clé planung:uebertragen_material_index_1206 (AUS = hier). Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { aenderungUebertragen, uebPostenFuer, UEB_MATERIAL_INDEX_SCHALTER, uebMaterialIndexAn } from "../aenderungUebertragen.js";

const tag = () => ({ uhrzeit: "07:00-16:00", kunde: "Musterbahn" });
/** Lundi (0) source ; mercredi (2) et jeudi (3) planifiés. Lundi n'a plus de Kabel (« materialweg ») ; Sand est à l'index 1. */
function kasten() {
  return {
    titles: ["Musterstadt", "", "Musterstadt", "Musterstadt", "", "", ""],
    days: [tag(), {}, tag(), tag(), {}, {}, {}], pers: [],
    mat: [{ name: "Kabel", menge: "3", tag: 2 }, { name: "Sand", menge: "1", einheit: "t", tag: 0 }, { name: "Kabel", menge: "2", tag: 3 }],
  };
}
const AN = () => schalterLeserSetzen(() => ({ [UEB_MATERIAL_INDEX_SCHALTER]: "an" }));
afterEach(() => schalterLeserSetzen(null));
const amTag = (b, d) => b.mat.filter((m) => Number(m.tag) === d).map((m) => m.name).sort();
const ohneEntfernt = ({ entfernt, ...rest }) => (void entfernt, rest);

/** La boucle de l'appelant telle qu'App.jsx l'écrivait sur 4673161e5a (uebAusfuehren, l.8194/8200). */
function boucleHeute(posten, ziele = [2, 3]) {
  let k = kasten(); const berichte = {};
  for (const d of ziele) { const r = aenderungUebertragen(k, 0, d, { posten }); if (r.refus) continue; k = r.block; berichte[d] = ohneEntfernt(r.bericht); }
  return { k, berichte };
}
/** La même boucle avec uebPostenFuer (App.jsx depuis le oui de principe de M3) : les postes réécrits à chaque tour sur le Kasten courant. */
function boucleVorschlag(posten, ziele = [2, 3]) {
  const original = kasten(); let k = kasten(); const berichte = {};
  for (const d of ziele) { const r = aenderungUebertragen(k, 0, d, { posten: uebPostenFuer(original, k, 0, posten) }); if (r.refus) continue; k = r.block; berichte[d] = ohneEntfernt(r.bericht); }
  return { k, berichte };
}

describe("la clé", () => {
  it("son nom ; « an » seulement", () => {
    expect(UEB_MATERIAL_INDEX_SCHALTER).toBe("planung:uebertragen_material_index_1206");
    for (const v of [undefined, "", "aus", "ein", true, "AN"]) { schalterLeserSetzen(() => ({ [UEB_MATERIAL_INDEX_SCHALTER]: v })); expect(uebMaterialIndexAn(), String(v)).toBe(false); }
    AN(); expect(uebMaterialIndexAn()).toBe(true);
  });
});

describe("① un seul jour, « materialweg » coché AVANT la ligne de matériel", () => {
  const posten = ["materialweg:kabel", "material:1"];
  it("AUS = hier : Sand n'arrive pas au mercredi, sans refus (le défaut, gardé)", () => {
    const r = aenderungUebertragen(kasten(), 0, 2, { posten });
    expect(r.refus).toBeUndefined();
    expect(ohneEntfernt(r.bericht)).toEqual({ infos: 0, personen: [], material: 0, geloescht: 1 });
    expect(amTag(r.block, 2)).toEqual([]);
  });
  it("AN : Sand arrive au mercredi et le Kabel du mercredi part, quel que soit l'ordre des coches", () => {
    AN();
    for (const p of [posten, [...posten].reverse()]) {
      const r = aenderungUebertragen(kasten(), 0, 2, { posten: p });
      expect(ohneEntfernt(r.bericht), p.join(",")).toEqual({ infos: 0, personen: [], material: 1, geloescht: 1 });
      expect(amTag(r.block, 2)).toEqual(["Sand"]);
      expect(amTag(r.block, 0)).toEqual(["Sand"]);
      const sand = r.block.mat.find((m) => m.name === "Sand" && m.tag === 2);
      expect(sand).toMatchObject({ menge: "1", einheit: "t", tag: 2, status: "" });
    }
  });
});

describe("② deux jours (mercredi, jeudi) — la boucle de l'appelant", () => {
  const posten = ["material:1", "materialweg:kabel"];
  it("AUS = hier : jeudi ne reçoit pas Sand (`nach 3 {material:0}`)", () => {
    const { k, berichte } = boucleHeute(posten);
    expect(berichte[2]).toEqual({ infos: 0, personen: [], material: 1, geloescht: 1 });
    expect(berichte[3]).toEqual({ infos: 0, personen: [], material: 0, geloescht: 1 });
    expect(amTag(k, 3)).toEqual([]);
  });
  it("AN, boucle SANS uebPostenFuer (l'App.jsx d'avant) : jeudi ne reçoit toujours rien — d'où les lignes d'App.jsx", () => {
    AN();
    const { berichte } = boucleHeute(posten);
    expect(berichte[3].material).toBe(0);
  });
  it("AN, boucle AVEC uebPostenFuer à chaque tour : mercredi ET jeudi reçoivent Sand, le Kabel part des deux", () => {
    AN();
    for (const p of [posten, [...posten].reverse()]) {
      const { k, berichte } = boucleVorschlag(p);
      expect(berichte[2], p.join(",")).toEqual({ infos: 0, personen: [], material: 1, geloescht: 1 });
      expect(berichte[3], p.join(",")).toEqual({ infos: 0, personen: [], material: 1, geloescht: 1 });
      expect(amTag(k, 2)).toEqual(["Sand"]);
      expect(amTag(k, 3)).toEqual(["Sand"]);
      expect(amTag(k, 0)).toEqual(["Sand"]);
    }
  });
  it("AN : trois jours, deux lignes de même nom à la source — chacune garde son rang", () => {
    AN();
    const original = {
      titles: ["M", "M", "M", "M", "", "", ""], days: [tag(), tag(), tag(), tag(), {}, {}, {}], pers: [],
      mat: [{ name: "Kabel", tag: 1 }, { name: "Sand", menge: "1", tag: 0 }, { name: "Kabel", tag: 2 }, { name: "Sand", menge: "2", tag: 0 }],
    };
    let k = JSON.parse(JSON.stringify(original));
    for (const d of [1, 2, 3]) {
      const r = aenderungUebertragen(k, 0, d, { posten: uebPostenFuer(original, k, 0, ["materialweg:kabel", "material:3"]) });
      expect(r.bericht.material, "jour " + d).toBe(1);
      k = r.block;
      expect(k.mat.find((m) => m.name === "Sand" && m.tag === d).menge).toBe("2");
    }
    expect(k.mat.filter((m) => m.name === "Kabel")).toEqual([]);
  });
});

describe("uebPostenFuer", () => {
  it("AUS = hier : rend `posten` lui-même (même référence), rien n'est réécrit", () => {
    const posten = ["titel", "material:1", "materialweg:kabel"];
    const k = boucleHeute(["material:1"], [2]).k;
    expect(uebPostenFuer(kasten(), k, 0, posten)).toBe(posten);
  });
  it("AN : seuls les postes material:<mi> changent ; une entrée sans ligne de source reste telle quelle", () => {
    AN();
    const k = boucleHeute(["materialweg:kabel"], [2]).k;   // Kabel du mercredi retiré : Sand passe à l'index 0
    expect(uebPostenFuer(kasten(), k, 0, ["titel", "info:kunde", "material:1", "material:0", "material:9", "materialweg:kabel"]))
      .toEqual(["titel", "info:kunde", "material:0", "material:0", "material:9", "materialweg:kabel"]);
    expect(uebPostenFuer(kasten(), k, 0, null)).toBe(null);
  });
});

// Les VRAIES lignes d'App.jsx (uebAusfuehren) : la boucle du pré-calcul de Planung nach Vertrag
// (`kontingentLotSperre({ …, block: () => { … for (const d of ziele) aenderungUebertragen(k, von, d, …) … } })`), jouée telle quelle.
const APP = fs.readFileSync("src/legacy/App.jsx", "utf8").split("\n");
const UEB = APP.findIndex((l) => l.includes("const uebAusfuehren=(bogen)=>{"));
const UEB_KORPUS = APP.slice(UEB, UEB + 30);
const LOT = UEB_KORPUS.find((l) => l.includes("kontingentLotSperre({week,bi,sd:data.stammdaten,tt,block:()=>{let k=JSON.parse(JSON.stringify(week.blocks[bi]));for(const d of ziele){const r=aenderungUebertragen(k,von,d,"));
const SCHLEIFE = LOT && /block:\(\)=>(\{let k=JSON\.parse\(JSON\.stringify\(week\.blocks\[bi\]\)\);for\(const d of ziele\)\{const r=aenderungUebertragen\(k,von,d,\{[^}]*\}\);if\(!r\.refus\)k=r\.block;\}return k;\})/.exec(LOT);
function appSchleife(posten, ziele = [2, 3]) {
  const week = { blocks: [kasten()] };
  return new Function("week", "bi", "ziele", "von", "posten", "modus", "aenderungUebertragen", "uebPostenFuer", "return (()=>" + SCHLEIFE[1] + ")();")(
    week, 0, ziele, 0, posten, "ueberschreiben", aenderungUebertragen, uebPostenFuer);
}

describe("M10-P · point 2 — les vraies lignes d'App.jsx (uebAusfuehren)", () => {
  it("la boucle est trouvée ; les TROIS appels d'aenderungUebertragen de uebAusfuehren réécrivent les postes (uebPostenFuer)", () => {
    expect(UEB).toBeGreaterThan(0);
    expect(SCHLEIFE).toBeTruthy();
    const aufrufe = UEB_KORPUS.join("\n").match(/aenderungUebertragen\([^)]*\)?[^;]*?;/g) || [];
    const mitVon = UEB_KORPUS.join("\n").split("aenderungUebertragen(").slice(1).map((t) => t.slice(0, 80));
    expect(mitVon.length, aufrufe.length + " appels").toBe(3);
    for (const t of mitVon) expect(t, t).toMatch(/^[kb],von,d,\{posten:uebPostenFuer\((week\.blocks\[bi\],k|vorher,b),von,posten\),modus\}\)/);
  });

  it("AN : la boucle d'App.jsx porte Sand au mercredi ET au jeudi, et retire le Kabel des deux", () => {
    AN();
    for (const p of [["material:1", "materialweg:kabel"], ["materialweg:kabel", "material:1"]]) {
      const k = appSchleife(p);
      expect(amTag(k, 2), p.join(",")).toEqual(["Sand"]);
      expect(amTag(k, 3), p.join(",")).toEqual(["Sand"]);
    }
  });

  it("AUS = hier : la boucle d'App.jsx laisse jeudi sans Sand (le défaut, gardé)", () => {
    const k = appSchleife(["material:1", "materialweg:kabel"]);
    expect(amTag(k, 2)).toEqual(["Sand"]);
    expect(amTag(k, 3)).toEqual([]);
  });
});
