// 08.10.2026 — l'orchestrateur attend la coordination avant chaque voie.
// Source : la demande de la fenêtre de coordination du 08.10 à 22 h 25 (« outre
// suite-*.start sans .exit, qu'ils attendent aussi devant build-kette*.log sans
// deploy-kette*.exit ») et le constat du même soir : le marqueur de la chaîne 16
// est resté ouvert alors que la chaîne avait fini à 21 h 50.
import { describe, it, expect } from "vitest";
import { maschineBelegt, MARQUEUR_FRAIS_MS } from "../tag.mjs";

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
});
