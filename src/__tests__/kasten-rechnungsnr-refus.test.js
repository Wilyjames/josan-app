// ============================================================
//  Test final 12.08 · DÉFAUT n°82
//  « L'app annonçait un enregistrement qui n'avait pas eu lieu. »
//
//  Mesuré à l'écran, en posant la facture n° 2169 (stornierte, l'une des 51
//  du registre) sur le Kasten de FINALTEST-BAU-003. DEUX messages se sont
//  succédé, et ils se contredisent :
//
//      « Rechnung 2169 ist storniert — kann nicht zugeordnet werden »   ← vrai
//      « Rechnungs-Nr. 2169 am Kasten gespeichert »                     ← FAUX
//
//  Le plan n'avait rien reçu (`blocks[].rechnr` vide). Le DERNIER mot était le
//  mensonge, et le champ continuait d'afficher 2169 longtemps après — l'écran
//  appuyait donc l'erreur bien au-delà du toast.
//
//  Cause : `setKasten` refusait et sortait SANS LE DIRE. Son appelant
//  enchaînait un « gespeichert » inconditionnel. Le garde-fou fonctionnait ;
//  c'est le compte rendu qui mentait.
//
//  `App.jsx` est un fichier legacy de 500 Ko : la règle se verrouille en
//  lisant la source, comme le fait déjà `authgate.profil-laden`.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const SRC = fs.readFileSync(path.resolve(process.cwd(), "src/legacy/App.jsx"), "utf8");
const bloc = (() => {
  const i = SRC.indexOf("const setKasten=");
  expect(i, "setKasten doit exister").toBeGreaterThan(-1);
  // 19.08 (n°273) — la fenêtre était de 400 caractères EN DUR. Ajouter deux
  // lignes de commentaire DANS la fonction poussait `return true` hors de la
  // fenêtre : le banc rougissait alors que la règle n'avait pas bougé d'un
  // iota. Une fenêtre en octets mesure la mise en page, pas le comportement.
  // Elle se borne désormais à la FIN de la fonction — la déclaration suivante
  // au même niveau d'indentation.
  const fin = SRC.indexOf("\n      const ", i + 1);
  expect(fin, "la fonction doit être suivie d'une autre déclaration").toBeGreaterThan(i);
  return SRC.slice(i, fin);
})();
const onBlur = (() => {
  const i = SRC.indexOf("Rechnungs-Nr. ${v} am Kasten gespeichert");
  expect(i, "le message de succès doit exister").toBeGreaterThan(-1);
  return SRC.slice(i - 500, i + 300);
})();

describe("n°82 · un refus ne s'annonce jamais comme un succès", () => {
  it("① `setKasten` DIT s'il a écrit — il ne sort plus en silence", () => {
    expect(bloc, "le refus doit rendre false").toMatch(/return false/);
    expect(bloc, "l'écriture doit rendre true").toMatch(/return true/);
  });

  it("② la facture stornierte est refusée AVANT toute écriture", () => {
    const iRefus = bloc.indexOf("ist storniert");
    // l'ÉCRITURE, pas le garde `if(!updateWeek)` qui la précède.
    const iEcrit = bloc.indexOf("updateWeek(r.wi");
    expect(iRefus).toBeGreaterThan(-1);
    expect(iRefus, "refuser après avoir écrit ne refuserait rien").toBeLessThan(iEcrit);
  });

  it("③ le succès n'est annoncé QUE si l'écriture a eu lieu", () => {
    // c'était le défaut : `setKasten(...)` puis `toast(... gespeichert)` en
    // deux instructions indépendantes.
    expect(onBlur, "le toast doit dépendre du retour de setKasten")
      .toMatch(/if\s*\(\s*setKasten\([^)]*\)\s*\)\s*toast/);
  });

  it("④ le champ REVIENT à sa valeur réelle quand le refus tombe", () => {
    // sans cela, l'écran continue d'afficher un numéro que le plan n'a pas —
    // le mensonge survit au toast.
    expect(onBlur).toMatch(/else\s+e\.target\.value\s*=\s*kastenNr/);
  });

  it("⑤ une saisie identique ne déclenche ni écriture ni message", () => {
    expect(onBlur).toMatch(/if\s*\(\s*v\s*===\s*kastenNr\s*\)\s*return/);
  });
});
