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

//  04.09.2026, ronde ABC — TROIS TITRES ONT CHANGÉ, LA RÈGLE N'A PAS BOUGÉ.
//  La doctrine du 04.09 (« une suppression = corbeille + MOTIF ») a réécrit
//  les libellés de trois boîtes de ce fichier : le PSA-Artikel, la Bestellung
//  et le Dokumenttyp demandent désormais leur motif dans le titre même
//  (« … entfernen — warum? (Pflicht) »). L'invariant n°360, lui, est
//  inchangé et reste exigé mot pour mot : chaque boîte destructive porte un
//  `text:` construit sur SA cible. Les nouveaux titres entrent donc dans la
//  liste, et le filet de famille les compte — on ne relâche rien, on suit le
//  libellé. Le Dokumenttyp, qui nommait déjà sa cible, est nommé ici à son
//  tour : il a maintenant un motif, il mérite sa ligne.

// [titre de la boîte, morceau du text qui prouve que la cible est nommée]
const BOITES = [
  ["Dokument wirklich entfernen?", "d.typName, ma.name"],
  ["Schulung wirklich entfernen?", "sch.thema, sch.maName"],
  ["Kostenposition wirklich entfernen?", "kp.bezeichnung"],
  ["PSA-Artikel entfernen — warum? (Pflicht)", "art.name, art.groesse"],
  ["Bestellung entfernen — warum? (Pflicht)", "bst.artikelName"],
  ["Dokumenttyp löschen — warum? (Pflicht)", "t.name"],
];

describe("n°360 · chaque boîte destructive dit sur quoi elle porte", () => {
  for (const [titel, cible] of BOITES) {
    it(`« ${titel} » nomme sa cible (${cible.split(",")[0]}…)`, () => {
      const i = SRC.indexOf(`titel: tt("${titel}")`);
      expect(i, "la boîte existe").toBeGreaterThan(0);
      const bloc = SRC.slice(i, SRC.indexOf("})", i) + 2);
      expect(bloc, "un text: construit sur la cible suit le titre").toContain("text:");
      expect(bloc).toContain(cible.split(",")[0].trim());
    });
  }

  it("aucune frage destructive de ce fichier ne reste muette (le filet de la famille)", () => {
    // Toute frage dont le titre PARLE de retirer ou de supprimer doit porter
    // un text: dans les 400 caractères suivants. 04.09.2026 : le motif ne
    // s'arrête plus au point d'interrogation final — les titres du 04.09
    // continuent après (« … entfernen — warum? (Pflicht) »), et un filet qui
    // ne les voit pas laisserait passer exactement les boîtes neuves.
    const motif = /titel: tt\("[^"]*(entfernen|löschen)[^"]*"\)/g;
    let m, n = 0;
    while ((m = motif.exec(SRC))) {
      n += 1;
      expect(SRC.slice(m.index, m.index + 400), m[0]).toContain("text:");
    }
    expect(n, "le balayage voit bien les sept boîtes").toBeGreaterThanOrEqual(7);
  });
});
