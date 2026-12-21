// ============================================================
//  HOTFIX 22.11.2026 (6) · BAUKASTEN — « ÜBERTRAGEN » REMPLAÇAIT QUELQU'UN SANS UN MOT.
//  Ordre du propriétaire (22.11) : « Corrige tous les défauts. Beaucoup de personnes ont eu des
//  problèmes pour confirmer leur Schicht et il y a eu des disparitions de Schichten. »
//
//  CONSTAT. En mode « Überschreiben », la personne du jour source remplace celle du jour cible.
//  `bericht.entfernt` ne portait que le cas « source VIDE » : la personne REMPLACÉE n'y était pas,
//  donc ni cloche « Aus Schicht entfernt », ni question « Trotzdem ändern? » si elle avait confirmé.
//  Sa Schicht disparaissait de son compte sans un mot. « Tag duplizieren » la rend depuis le 13.11
//  (FAUTE-A2-plan-06) ; le geste jumeau ne le faisait pas.
//  CORRECTIF, clé planung:uebertragen_ersetzt_melden_1122 (AUS par défaut) : la personne remplacée
//  est rendue dans `bericht.entfernt` ; l'écran la prévient et, sous la clé du 19.11
//  (planung:bestaetigte_schicht_schutz_1119), demande d'abord si elle avait confirmé.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { emptyBlock } from "../woche.js";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { aenderungUebertragen, UEB_MODUS, UEBERTRAGEN_ERSETZT_SCHALTER, uebertragenErsetztAn } from "../aenderungUebertragen.js";

const zelle = (name, id) => ({ funktion: "100 SI", gemeldet: name, maId: id, abgerechnet: "", auto: "" });
const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
/** Lundi : « Neu Testperson ». Mardi : `dienstag` (une autre personne, la même, ou personne). */
function kasten(dienstag) {
  const b = emptyBlock();
  for (const d of [0, 1]) { b.titles[d] = "Musterstadt"; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Musterbahn" }; }
  b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 0 ? zelle("Neu Testperson", "ma-n") : d === 1 && dienstag ? dienstag : leer())) }];
  return b;
}
const AN = () => schalterLeserSetzen(() => ({ [UEBERTRAGEN_ERSETZT_SCHALTER]: "an" }));
const ueb = (b, modus = UEB_MODUS.UEBERSCHREIBEN) => aenderungUebertragen(b, 0, 1, { posten: ["person:0"], modus });
afterEach(() => schalterLeserSetzen(null));

describe("la clé", () => {
  it("son nom ; « an » seulement", () => {
    expect(UEBERTRAGEN_ERSETZT_SCHALTER).toBe("planung:uebertragen_ersetzt_melden_1122");
    for (const v of [undefined, "", "aus", "ein", true, "AN"]) { schalterLeserSetzen(() => ({ [UEBERTRAGEN_ERSETZT_SCHALTER]: v })); expect(uebertragenErsetztAn(), String(v)).toBe(false); }
    schalterLeserSetzen(() => { throw new Error("kaputt"); }); expect(uebertragenErsetztAn()).toBe(false);
    AN(); expect(uebertragenErsetztAn()).toBe(true);
  });
});

describe("« Überschreiben » sur une AUTRE personne", () => {
  it("clé ÉTEINTE (hier) : elle est remplacée et n'est rendue nulle part", () => {
    const r = ueb(kasten(zelle("Alt Testperson", "ma-a")));
    expect(r.block.pers[0].perDay[1].gemeldet).toBe("Neu Testperson");
    expect(r.bericht.entfernt).toEqual([]);
  });
  it("clé ALLUMÉE : elle est rendue dans `bericht.entfernt`, pour être prévenue", () => {
    AN();
    const r = ueb(kasten(zelle("Alt Testperson", "ma-a")));
    expect(r.block.pers[0].perDay[1].gemeldet).toBe("Neu Testperson");
    expect(r.bericht.entfernt).toEqual([{ pi: 0, gemeldet: "Alt Testperson", abgerechnet: "", maId: "ma-a", abMaId: "" }]);
    expect(r.bericht.personen).toEqual([0]);
  });
  it("clé ALLUMÉE : la MÊME personne, une case vide, « Nur leere Felder ergänzen » : personne n'est rendu", () => {
    AN();
    expect(ueb(kasten(zelle("Neu Testperson", "ma-n"))).bericht.entfernt).toEqual([]);
    expect(ueb(kasten(null)).bericht.entfernt).toEqual([]);
    const r = ueb(kasten(zelle("Alt Testperson", "ma-a")), UEB_MODUS.ERGAENZEN);
    expect(r.block.pers[0].perDay[1].gemeldet).toBe("Alt Testperson"); expect(r.bericht.entfernt).toEqual([]);
  });
  it("clé ALLUMÉE : « abgerechnet als » remplacé → c'est la personne effective qui est rendue", () => {
    AN();
    const r = ueb(kasten({ ...zelle("Gemeldet Testperson", "ma-g"), abgerechnet: "Alt Testperson", abMaId: "ma-a" }));
    expect(r.bericht.entfernt).toEqual([{ pi: 0, gemeldet: "Gemeldet Testperson", abgerechnet: "Alt Testperson", maId: "ma-g", abMaId: "ma-a" }]);
  });
});

describe("le câblage (App.jsx)", () => {
  it("« Übertragen » demande d'abord pour une Schicht confirmée, comme « Tag duplizieren »", () => {
    const APP = fs.readFileSync(path.join(process.cwd(), "src/legacy/App.jsx"), "utf8");
    expect(APP).toContain("()=>uebAusfuehren(bogen)))return;");
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
