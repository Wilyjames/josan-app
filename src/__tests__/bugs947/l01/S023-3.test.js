// ============================================================
//  BUGS-947 · L01 · S023-3 — un Antrag non enregistre fermait la boite en silence
//
//  Sur une erreur d'ecriture qui n'est PAS une collision,
//  `spiegelSchreiben` ne fait qu'un `console.warn` et rend false. `tor.ok`
//  etait alors faux, et le code fermait le modal sans un mot : la demande
//  s'affichait localement alors qu'elle n'etait pas enregistree, et la piece
//  jointe restait sans dossier pour la designer.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S023-3 · un Antrag non enregistre fermait la boite en silence", () => {
  it("le refus se DIT, et il est distingue du doublon", () => {
    expect(APP).not.toContain("      if(!tor.ok||tor.doppelt){setModal(null);return;}");
    // M3 08.12 (app:fix_tranche4_1208, n°30) : AUS = setModal(null) comme ici ; AN = le modal reste ouvert (règle n°124)
    expect(APP).toContain("      if(!tor.ok){toast(tt(\"Nicht gespeichert\"),\"err\");if(!FIX4())setModal(null);return;}if(tor.doppelt){setModal(null);return;}");
  });

  it("le libelle est deja employe ailleurs dans ce fichier — aucun texte neuf", () => {
    expect(APP.split('tt("Nicht gespeichert")').length-1).toBeGreaterThan(1);
  });
});
