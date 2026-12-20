// ============================================================
//  07.10.2026 · Wortlaut 374 — « lorsqu on veut creer un nouveau baustelle
//  l heure doit venir non remplie..sinon ca peut creer des erreurs..c est
//  tjrs a nous meme de mettre l heure ».
//
//  Un jour de Kasten est désormais planifié par sa MARQUE (`marken.geplant`),
//  posée par le geste qui crée ou active le jour, et plus par une heure
//  inventée. Ce banc tient :
//    ① le prédicat unique `tagGeplant` et la normalisation des marques ;
//    ② l'aller-retour des marques par les deux chemins d'enregistrement
//       (bloc compact `packWeek` et tables `weekToRows`) sans rien inventer
//       sur une semaine ancienne ;
//    ③ un jour planifié sans heure est lu par la maison (`weekEinsaetze`,
//       `blockDays`, `tagHatDaten`) et compte zéro heure ;
//    ④ les gestes de l'écran : plus aucun « 07:00-15:00 » posé d'office, et
//       plus aucune copie de l'ancienne condition « heure ou Kunde ou
//       A-Nummer » dans le code de production.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const { readFileSync, readdirSync, statSync } = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";
import { packWeek, unpackWeek, emptyBlock, weekEinsaetze, blockDays, tagHatDaten } from "../woche.js";
import { tagGeplant, markenNormalisieren, markeSetzen, markenVon } from "../tagMarken.js";
import { weekToRows, rowsToWeek } from "../../data/repositories/planung.js";

const TAG = "05.10-11.10.26";
const MONTAG = new Date(2026, 9, 5).toISOString();

function wocheMitGeplantemMontag() {
  const b = emptyBlock();
  b.titles[0] = "Ludwigshafen";
  markeSetzen(b.days[0], "geplant", true);
  b.pers.push({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  b.pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "Anna Test", abgerechnet: "", auto: "" };
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

describe("① le prédicat et les marques", () => {
  it("un jour est planifié par une heure, un Kunde, une A-Nummer ou la marque", () => {
    expect(tagGeplant(null)).toBe(false);
    expect(tagGeplant({})).toBe(false);
    expect(tagGeplant({ uhrzeit: "06:00-14:00" })).toBe(true);
    expect(tagGeplant({ kunde: "DB" })).toBe(true);
    expect(tagGeplant({ anr: "A-1" })).toBe(true);
    expect(tagGeplant({ marken: { geplant: true } })).toBe(true);
    expect(tagGeplant({ marken: { ohneMaterial: true } }), "une autre marque ne planifie pas").toBe(false);
  });

  it("la normalisation ne garde que ce qui existe, et rend null quand il ne reste rien", () => {
    expect(markenNormalisieren(null)).toBeNull();
    expect(markenNormalisieren({})).toBeNull();
    expect(markenNormalisieren({ geplant: false, kopiertVon: 9 })).toBeNull();
    expect(markenNormalisieren({ geplant: "x", ohneMaterial: 1, ohneFahrzeug: true, kopiertVon: 0 }))
      .toEqual({ geplant: true, ohneMaterial: true, ohneFahrzeug: true, kopiertVon: 0 });
    expect(markenNormalisieren({ kopiertVon: "04.10-10.10.26:6" })).toEqual({ kopiertVon: "04.10-10.10.26:6" });
  });

  it("markeSetzen pose et retire, et le champ disparaît quand il est vide", () => {
    const D = {};
    markeSetzen(D, "geplant", true);
    expect(D.marken).toEqual({ geplant: true });
    markeSetzen(D, "ohneMaterial", true);
    markeSetzen(D, "geplant", false);
    expect(markenVon(D)).toEqual({ ohneMaterial: true });
    markeSetzen(D, "ohneMaterial", null);
    expect("marken" in D).toBe(false);
  });
});

describe("② l'aller-retour par les deux chemins", () => {
  it("le bloc compact garde la marque, à l'index 15, positions 13 et 14 complétées", () => {
    const w = wocheMitGeplantemMontag();
    const p = packWeek(w);
    expect(p.blocks[0].d[0].length).toBe(16);
    expect(p.blocks[0].d[0][15]).toEqual({ geplant: true });
    const r = unpackWeek(p);
    expect(r.blocks[0].days[0].marken).toEqual({ geplant: true });
    expect(r.blocks[0].days[0].uhrzeit).toBe("");
    expect(r.blocks[0].days[0].sid).toBe(w.blocks[0].days[0].sid);
  });

  it("une semaine sans marque garde exactement son volume, et se relit sans en gagner", () => {
    const b = emptyBlock();
    b.days[1].uhrzeit = "06:00-14:00";
    const p = packWeek({ tag: TAG, monday: MONTAG, blocks: [b] });
    expect(p.blocks[0].d[1].length).toBe(14);
    expect("marken" in unpackWeek(p).blocks[0].days[1]).toBe(false);
  });

  it("les tables portent la marque dans le sidecar, et la relecture la rend", () => {
    const w = wocheMitGeplantemMontag();
    const { schichten } = weekToRows(w);
    expect(schichten.length, "un jour planifié sans heure atteint les tables").toBe(1);
    expect(JSON.parse(schichten[0].notiz).v2kv.mk).toEqual({ geplant: true });
    const retour = rowsToWeek(TAG, schichten);
    expect(retour.blocks[0].days[0].marken).toEqual({ geplant: true });
  });
});

describe("③ la maison lit le jour planifié sans heure", () => {
  it("weekEinsaetze, blockDays et tagHatDaten le voient ; il compte zéro heure", () => {
    const w = wocheMitGeplantemMontag();
    expect(tagHatDaten(w.blocks[0], 0)).toBe(true);
    expect(blockDays(w).map((x) => x.tag)).toEqual([0]);
    const e = weekEinsaetze(w).filter((x) => x.tag === 0);
    expect(e.length).toBe(1);
    expect(e[0].name).toBe("Anna Test");
    expect(e[0].net).toBe(0);
  });
});

describe("④ l'écran ne pose plus d'heure, et l'ancienne condition a disparu", () => {
  const lies = (...p) => readFileSync(path.join(process.cwd(), "src", ...p), "utf8");
  const APP = lies("legacy", "App.jsx");

  it("créer une Baustelle et activer un jour posent la marque, jamais « 07:00-15:00 »", () => {
    expect(APP).not.toMatch(/\.uhrzeit="07:00-15:00"/);
    expect(APP).toContain('markeSetzen(nb.days[d],"geplant",true);w.blocks.push(nb);');
    expect(APP).toContain('else{markeSetzen(D,"geplant",true);');
  });

  it("aucune copie de « uhrzeit || kunde || anr » ne reste dans le code de production", () => {
    const motif = /([A-Za-z_]\w*(?:\.\w+|\[\w+\])*)\.uhrzeit\s*\|\|\s*\1\.kunde\s*\|\|\s*\1\.anr/;
    const treffer = [];
    const gehe = (dir) => {
      for (const n of readdirSync(dir)) {
        const p = path.join(dir, n);
        // Ordre n°18 / règle 13:18Z : /lohn/i sur le chemin ENTIER (relatif au dépôt) écarte AVANT toute lecture ou stat ; seules les 2 exceptions exactes (pas de la paie) sont lues.
        { const r = path.relative(process.cwd(), p).split(path.sep).join("/"); if (/lohn/i.test(r) && r !== "src/modules/ln/digitalOhneDokument.js" && r !== "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js") continue; }
        if (statSync(p).isDirectory()) { if (n !== "__tests__") gehe(p); continue; }
        // tagMarken.js est la maison de la condition : elle y vit, une fois.
        if (!/\.(js|jsx)$/.test(n) || n === "tagMarken.js") continue;
        readFileSync(p, "utf8").split("\n").forEach((l, i) => {
          const t = l.trim();
          if (t.startsWith("//") || t.startsWith("*")) return;
          if (motif.test(l)) treffer.push(`${p}:${i + 1}`);
        });
      }
    };
    gehe(path.join(process.cwd(), "src"));
    expect(treffer).toEqual([]);
  });
});
