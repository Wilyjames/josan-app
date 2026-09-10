// ============================================================
//  10.09.2026 — LA NOUVELLE FICHE RESTE EN BAS, ET L'ÉCRITURE PROGRAMMÉE
//  S'ENREGISTRE.
//
//  Mesuré au Schirm staging (43/74, puis 43/74 après le premier correctif) :
//  la famille « P-KETTE créé et nommé, relu après F5 » restait rouge. Deux
//  causes, toutes deux nées du tri alphabétique et du champ à enregistrement
//  différé livrés le 10.09 :
//   ① « Neuer Mitarbeiter » était trié parmi les N — hors de l'écran pour
//      l'humain qui vient de cliquer « + Mitarbeiter », hors de portée pour
//      la sonde qui prend la dernière ligne ;
//   ② une valeur posée sans focus (setter natif + événement `input`, puis
//      `blur()` sur un champ jamais focalisé — aucun événement ne part)
//      n'était jamais enregistrée : PATCH jamais envoyé, nom perdu au F5.
//  UNIT : le tri. KETTE : la source du champ, qui porte les deux gestes.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mitarbeiterAlphabetisch, NEUER_MITARBEITER_NAME } from "../lib/stammdaten.js";

const APP = readFileSync(new URL("../legacy/App.jsx", import.meta.url), "utf8");

describe("UNIT · mitarbeiterAlphabetisch — les fiches sans nom restent en bas, dans l'ordre de création", () => {
  it("« Neuer Mitarbeiter » et le nom vide viennent après Zoé, et entre eux par ordre d'arrivée", () => {
    const liste = [
      { id: "z", name: "Zoé Zabel" }, { id: "n1", name: NEUER_MITARBEITER_NAME },
      { id: "a", name: "Anna Adler" }, { id: "leer", name: "" }, { id: "n2", name: NEUER_MITARBEITER_NAME },
    ];
    expect(mitarbeiterAlphabetisch(liste).map((m) => m.id)).toEqual(["a", "z", "n1", "leer", "n2"]);
  });

  it("une liste sans fiche neuve garde son tri d'avant", () => {
    const liste = [{ id: "b", name: "Bernd" }, { id: "a", name: "Anna" }, { id: "c", name: "Chris" }];
    expect(mitarbeiterAlphabetisch(liste).map((m) => m.id)).toEqual(["a", "b", "c"]);
  });
});

describe("KETTE · StammTextFeld porte les deux gestes", () => {
  it("un humain : enregistrement à la sortie du champ, la valeur lue dans l'événement", () => {
    expect(APP).toMatch(/onBlur=\{speichern\}/);
    expect(APP).toMatch(/const speichern=\(e\)=>\{const roh=e&&e\.target&&typeof e\.target\.value==="string"\?e\.target\.value:text;/);
  });

  it("une écriture programmée : la valeur change sans focus, elle part sans attendre un blur qui ne viendra pas", () => {
    expect(APP).toMatch(/document\.activeElement===el\)\)return;/);
    expect(APP).toMatch(/if\(ref\.current&&document\.activeElement!==ref\.current\)speichern\(\{target:ref\.current\}\);/);
    expect(APP).toMatch(/<input \{\.\.\.props\} ref=\{ref\} value=\{text\}/);
  });
});
