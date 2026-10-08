// 08.10.2026 — l'outil des comptes de test ne devine plus sa cible.
// Source : l'incident du 08.10 à 18 h 15 (mémoire
// rollen-konten-help-ecrit-la-production) : `rollen-konten.mjs --help` a créé
// cinq comptes de test en production, l'option étant ignorée et la production
// étant la cible par défaut. La règle demandée par la coordination le même
// soir : « refuser sans --staging ou --prod explicite, et répondre à --help
// sans rien faire ».
import { describe, it, expect } from "vitest";
import { zielPruefen } from "../rollen-konten.mjs";

describe("rollen-konten : la cible se nomme, elle ne se devine pas", () => {
  it("sans option, l'outil REFUSE (témoin de l'incident : c'était la production)", () => {
    const z = zielPruefen([]);
    expect(z.refus).toMatch(/aucune cible/);
    expect(z.ziel).toBeUndefined();
  });
  it("--help et -h rendent l'aide, même à côté d'une cible", () => {
    expect(zielPruefen(["--help"])).toEqual({ hilfe: true });
    expect(zielPruefen(["-h", "--prod"])).toEqual({ hilfe: true });
  });
  it("une option inconnue refuse, au lieu d'être ignorée", () => {
    expect(zielPruefen(["--hilfe", "--staging"]).refus).toMatch(/option inconnue : --hilfe/);
  });
  it("deux cibles à la fois refusent", () => {
    expect(zielPruefen(["--staging", "--prod"]).refus).toMatch(/une seule cible/);
  });
  it("témoins positifs : --staging et --prod nommés passent, avec leurs options", () => {
    expect(zielPruefen(["--staging"])).toEqual({ ziel: "staging" });
    expect(zielPruefen(["--prod"])).toEqual({ ziel: "prod" });
    expect(zielPruefen(["--staging", "--vt2609", "--pruefen"])).toEqual({ ziel: "staging" });
  });
});
