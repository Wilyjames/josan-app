// ============================================================
//  DÉFAUT n°360 — LA BOÎTE DE SUPPRESSION NOMME ENFIN SA CIBLE.
//
//  File v6, l.246, mesurée le 22.08 : le geste 🗑 sur une pièce du
//  Unterlagenkasten ouvrait « Dokument wirklich entfernen? » — ni le
//  type, ni le porteur, ni l'échéance. L'utilisateur confirmait un
//  retrait sans que la question dise sur quoi elle porte. Famille du
//  n°328 (« la porte promettait de nommer sa cible et récitait une
//  UUID ») et du n°326 (« la corbeille promettait une Schicht, elle
//  emportait une Baustelle entière »). Invariant IDENTITY.
//
//  BALAYAGE DE FAMILLE (27.08) : sept boîtes destructives dans
//  VerwaltungBereich.jsx — deux nommaient déjà (Dokumenttyp l.274,
//  Medizinisches Dokument), CINQ étaient aveugles : Dokument,
//  Schulung, Kostenposition, PSA-Artikel, Bestellung. Corrigées en un
//  commit, comme la file le demandait.
//
//  Banc de SOURCE : la règle est un contrat de rendu (chaque frage
//  destructive porte un `text:` construit sur sa cible) — l'écran
//  la prouvera à la session v10.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync(new URL("../components/VerwaltungBereich.jsx", import.meta.url), "utf8");

// [titre de la boîte, morceau du text qui prouve que la cible est nommée]
const BOITES = [
  ["Dokument wirklich entfernen?", "d.typName, ma.name"],
  ["Schulung wirklich entfernen?", "sch.thema, sch.maName"],
  ["Kostenposition wirklich entfernen?", "kp.bezeichnung"],
  ["PSA-Artikel wirklich entfernen?", "art.name, art.groesse"],
  ["Bestellung wirklich entfernen?", "bst.artikelName"],
];

describe("n°360 · chaque boîte destructive dit sur quoi elle porte", () => {
  for (const [titel, cible] of BOITES) {
    it(`« ${titel} » nomme sa cible (${cible.split(",")[0]}…)`, () => {
      const i = SRC.indexOf(`titel: tt("${titel}")`);
      expect(i, "la boîte existe").toBeGreaterThan(0);
      const bloc = SRC.slice(i, i + 400);
      expect(bloc, "un text: construit sur la cible suit le titre").toContain("text:");
      expect(bloc).toContain(cible.split(",")[0].trim());
    });
  }

  it("aucune frage destructive de ce fichier ne reste muette (le filet de la famille)", () => {
    // Toute frage dont le titre contient « wirklich entfernen? » ou
    // « löschen? » doit porter un text: dans les 400 caractères suivants.
    const motif = /titel: tt\("[^"]*(wirklich entfernen\?|löschen\?)"\)/g;
    let m, n = 0;
    while ((m = motif.exec(SRC))) {
      n += 1;
      expect(SRC.slice(m.index, m.index + 400), m[0]).toContain("text:");
    }
    expect(n, "le balayage voit bien les sept boîtes").toBeGreaterThanOrEqual(7);
  });
});
