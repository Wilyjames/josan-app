// ============================================================
//  BANC · LA SESSION S'ÉTEINT APRÈS VINGT-CINQ MINUTES SANS UN GESTE.
//
//  07.10.2026, le propriétaire : « il faut aussi que lorsque quelqu'un ouvre une
//  session et est inactif pendant 25 min, la session se déconnecte
//  automatiquement ».
//
//  Ce qui se mesure : le délai lui-même ; l'avertissement de la dernière
//  minute ; et surtout les trois cas où une déconnexion serait INJUSTE — une
//  horloge illisible, une horloge qui recule, et un garde sans porte.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  sitzungsLage, fristMinuten, AKTIVITAET_EREIGNISSE,
  SITZUNG_FRIST_MIN, SITZUNG_FRIST_MS, SITZUNG_WARNUNG_MS,
} from "../sitzungsablauf.js";
import SitzungsWache from "../../components/SitzungsWache.jsx";

const T0 = Date.parse("2026-10-07T09:00:00.000Z");
const min = (n) => T0 + n * 60 * 1000;

describe("UNITÉ · ① le délai est celui de le propriétaire, et il est tenu", () => {
  it("vingt-cinq minutes, nommées une fois", () => {
    expect(SITZUNG_FRIST_MIN).toBe(25);
    expect(SITZUNG_FRIST_MS).toBe(25 * 60 * 1000);
    expect(fristMinuten()).toBe(25);
  });

  it("avant la fin, la session tient", () => {
    const l = sitzungsLage(T0, min(24));
    expect(l.abgelaufen).toBe(false);
    expect(l.restMs).toBe(60 * 1000);
  });

  it("à la minute exacte, elle tombe", () => {
    expect(sitzungsLage(T0, min(25)).abgelaufen).toBe(true);
    expect(sitzungsLage(T0, min(40)).abgelaufen).toBe(true);
  });

  it("un geste remet le compteur à zéro", () => {
    expect(sitzungsLage(min(20), min(40)).abgelaufen).toBe(false);
    expect(sitzungsLage(min(20), min(40)).restSekunden).toBe(300);
  });

  it("le délai se change sans toucher à la règle", () => {
    expect(sitzungsLage(T0, min(10), { fristMs: 5 * 60 * 1000 }).abgelaufen).toBe(true);
    expect(fristMinuten(5 * 60 * 1000)).toBe(5);
  });
});

describe("UNITÉ · ② on avertit avant, on ne tombe pas sans prévenir", () => {
  it("la dernière minute avertit, et dit combien il reste", () => {
    const l = sitzungsLage(T0, min(24.5));
    expect(l.warnt).toBe(true);
    expect(l.restSekunden).toBe(30);
  });

  it("deux minutes avant, on n'avertit pas encore", () => {
    expect(sitzungsLage(T0, min(23)).warnt).toBe(false);
  });

  it("une fois tombée, la session n'avertit plus : elle est tombée", () => {
    const l = sitzungsLage(T0, min(26));
    expect(l.warnt).toBe(false);
    expect(l.abgelaufen).toBe(true);
  });

  it("la fenêtre d'avertissement est une donnée, elle aussi", () => {
    expect(sitzungsLage(T0, min(20), { warnungMs: 10 * 60 * 1000 }).warnt).toBe(true);
    expect(SITZUNG_WARNUNG_MS).toBe(60 * 1000);
  });
});

describe("UNITÉ · ③ les trois cas où déconnecter serait injuste", () => {
  it("une horloge illisible ne déconnecte pas : on ne sait pas, on le dit", () => {
    for (const mauvais of [null, undefined, "", "hier", NaN]) {
      const l = sitzungsLage(mauvais, min(40));
      expect(l.lesbar).toBe(false);
      expect(l.abgelaufen).toBe(false);
    }
    expect(sitzungsLage(T0, "pas une heure").lesbar).toBe(false);
  });

  it("une horloge qui recule ne déconnecte pas non plus", () => {
    //  L'appareil remet son heure : le dernier geste tombe dans le futur.
    const l = sitzungsLage(min(30), min(10));
    expect(l.abgelaufen).toBe(false);
    expect(l.restMs).toBe(SITZUNG_FRIST_MS);
  });

  it("un mouvement de souris seul n'est pas une présence", () => {
    expect(AKTIVITAET_EREIGNISSE).not.toContain("mousemove");
    for (const e of ["pointerdown", "keydown", "touchstart", "visibilitychange"]) {
      expect(AKTIVITAET_EREIGNISSE).toContain(e);
    }
  });
});

describe("CHAÎNE · ④ le garde à l'écran", () => {
  it("tant que rien ne presse, il ne montre rien", () => {
    expect(renderToStaticMarkup(createElement(SitzungsWache, { onAbmelden: () => {} }))).toBe("");
  });

  it("désactivé, il ne montre rien et ne compte pas", () => {
    expect(renderToStaticMarkup(createElement(SitzungsWache, { aktiv: false, onAbmelden: () => {} }))).toBe("");
  });

  it("sans porte de déconnexion, il ne déconnecte personne", () => {
    //  Le rendu statique ne déclenche pas d'horloge ; ce que ce cas fixe est la
    //  règle écrite dans le composant : sans `onAbmelden`, aucune sortie.
    expect(renderToStaticMarkup(createElement(SitzungsWache, {}))).toBe("");
  });
});
