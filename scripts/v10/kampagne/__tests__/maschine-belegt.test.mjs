// 08.10.2026 — l'orchestrateur attend la coordination avant chaque voie.
// Source : la demande de la fenêtre de coordination du 08.10 à 22 h 25 (« outre
// suite-*.start sans .exit, qu'ils attendent aussi devant build-kette*.log sans
// deploy-kette*.exit ») et le constat du même soir : le marqueur de la chaîne 16
// est resté ouvert alors que la chaîne avait fini à 21 h 50.
// 09.10.2026 (LAUF 3, jour 1) — et le jour doit pouvoir S'ANNONCER : son
// propre marqueur ne le retient pas, celui d'un autre si. Sans cette
// exclusion, un jour qui annonce son lot (clause 387) s'attend lui-même pour
// toujours, et le seul moyen de jouer était de se taire : c'est ainsi que la
// chaîne 19 et le jour du 26.11 ont joué ensemble le 08.10 à 23 h 49.
import { describe, it, expect } from "vitest";
import { maschineBelegt, MARQUEUR_FRAIS_MS, eigenerMarqueur } from "../tag.mjs";

const frais = 1000;
const vieux = MARQUEUR_FRAIS_MS + 1000;

describe("maschineBelegt : ce qui retient la machine avant une voie", () => {
  it("une suite ouverte retient, et se libère à son .exit", () => {
    expect(maschineBelegt(["suite-kette18.start"], { "suite-kette18.start": frais })).toEqual(["suite-kette18.start"]);
    expect(maschineBelegt(["suite-kette18.start", "suite-kette18.exit"], { "suite-kette18.start": frais })).toEqual([]);
  });
  it("un build retient tant que son déploiement n'a pas écrit son .exit", () => {
    expect(maschineBelegt(["build-kette18.log"], { "build-kette18.log": frais })).toEqual(["build-kette18.log"]);
    expect(maschineBelegt(["build-kette18.log", "deploy-kette18.exit"], { "build-kette18.log": frais })).toEqual([]);
  });
  it("un marqueur oublié depuis plus d'une heure ne bloque pas le lauf pour toujours", () => {
    expect(maschineBelegt(["build-kette16.log"], { "build-kette16.log": vieux })).toEqual([]);
    expect(maschineBelegt(["suite-kette7b.start"], { "suite-kette7b.start": vieux })).toEqual([]);
  });
  it("un âge inconnu vaut ancien, jamais frais : le fichier a disparu entre deux lectures", () => {
    expect(maschineBelegt(["suite-kette19.start"], {})).toEqual([]);
  });
  it("le .exit d'une autre chaîne ne libère pas celle-ci", () => {
    expect(maschineBelegt(["build-kette18.log", "deploy-kette17.exit"], { "build-kette18.log": frais })).toEqual(["build-kette18.log"]);
  });

  // ------------------------------------------------------------
  //  LE JOUR S'ANNONCE SANS S'ATTENDRE LUI-MÊME (09.10.2026).
  // ------------------------------------------------------------
  it("son propre marqueur ne retient pas le jour qui l'a posé", () => {
    const mien = eigenerMarqueur("2026-11-26");
    expect(mien).toBe("suite-l3-tag-2026-11-26.start");
    expect(maschineBelegt([mien], { [mien]: frais }, mien)).toEqual([]);
  });
  it("mais il retient bien tout autre lecteur, y compris un autre jour", () => {
    const mien = eigenerMarqueur("2026-11-26");
    const autre = eigenerMarqueur("2026-11-27");
    // sans exclusion (la coordination, qui lit le même dossier) : il retient.
    expect(maschineBelegt([mien], { [mien]: frais })).toEqual([mien]);
    // un seul jour joue à la fois : le 27 attend le marqueur du 26.
    expect(maschineBelegt([mien, autre], { [mien]: frais, [autre]: frais }, autre)).toEqual([mien]);
  });
  it("le jour annoncé attend quand même la coordination", () => {
    const mien = eigenerMarqueur("2026-11-26");
    expect(maschineBelegt([mien, "suite-kette19.start"], { [mien]: frais, "suite-kette19.start": frais }, mien))
      .toEqual(["suite-kette19.start"]);
  });
  it("le marqueur du jour se libère par son .exit, comme les autres", () => {
    const mien = eigenerMarqueur("2026-11-26");
    expect(maschineBelegt([mien, "suite-l3-tag-2026-11-26.exit"], { [mien]: frais })).toEqual([]);
  });
});
