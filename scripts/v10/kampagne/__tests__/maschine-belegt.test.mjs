// 08.10.2026 — l'orchestrateur attend la coordination avant chaque voie.
// Source : la demande de la fenêtre de coordination du 08.10 à 22 h 25 (« outre
// suite-*.start sans .exit, qu'ils attendent aussi devant build-kette*.log sans
// deploy-kette*.exit ») et le constat du même soir : le marqueur de la chaîne 16
// est resté ouvert alors que la chaîne avait fini à 21 h 50.
import { describe, it, expect } from "vitest";
import { maschineBelegt, MARQUEUR_FRAIS_MS, eigeneMarker } from "../tag.mjs";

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
  // LAUF 3, jour 2026-11-26 : la coordination pose « suite-l3-tag-<jour>.start »
  // pour dire que le navigateur est pris PAR CE JOUR. Compté comme les autres,
  // l'orchestrateur attendait la fin de sa propre réservation, une heure, à
  // chaque jour. Un processus ne s'attend pas lui-même.
  it("la réservation du jour qui joue ne retient pas la machine", () => {
    const f = ["suite-l3-tag-2026-11-26.start"];
    expect(maschineBelegt(f, { [f[0]]: frais })).toEqual(f);
    expect(maschineBelegt(f, { [f[0]]: frais }, eigeneMarker(["2026-11-26"]))).toEqual([]);
  });
  it("mais la réservation d'un AUTRE jour retient, elle", () => {
    const f = ["suite-l3-tag-2026-11-27.start"];
    expect(maschineBelegt(f, { [f[0]]: frais }, eigeneMarker(["2026-11-26"]))).toEqual(f);
  });
  it("et une suite de la coordination n'est jamais écartée par cette exception", () => {
    const f = ["suite-kette19.start"];
    expect(maschineBelegt(f, { [f[0]]: frais }, eigeneMarker(["2026-11-26"]))).toEqual(f);
  });
  it("eigeneMarker nomme les marqueurs par les jours joués, sans en deviner un seul", () => {
    expect([...eigeneMarker(["2026-11-26", "2026-11-27"])]).toEqual(["l3-tag-2026-11-26", "l3-tag-2026-11-27"]);
    expect([...eigeneMarker([])]).toEqual([]);
    expect([...eigeneMarker(undefined)]).toEqual([]);
  });
});
