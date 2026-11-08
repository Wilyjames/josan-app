// ============================================================
//  B1 · LAUF 4 — LA LIGNE DE CONFIRMATION PORTE SON ÉTAT EN ATTRIBUT.
//
//  `data-anker="bestaetigung.zeile"` ne disait son état (offen / bestätigt /
//  abgelehnt / unsicher / neu zu bestätigen) que dans le TEXTE de la pastille,
//  traduit en six langues : un lecteur d'écran qui attend « offen » devait
//  deviner un libellé. La ligne porte désormais `data-status` = le CODE
//  interne (`status.st`), jamais le libellé traduit.
//
//  DONNÉES INVENTÉES : « Baustelle Muster », « Anna Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import SchichtBestaetigung from "../components/SchichtBestaetigung.jsx";

const EINSATZ = { id: "x", tag: 0, block: 0, baustelle: "Baustelle Muster", name: "Anna Muster", wirk: { zaehlt: true } };
const zeile = (status) => {
  const html = renderToStaticMarkup(createElement(SchichtBestaetigung, { e: EINSATZ, status, busy: false, onAntwort: () => {} }));
  const m = /<div[^>]*data-anker="bestaetigung\.zeile"[^>]*>/.exec(html);
  expect(m, "la ligne bestaetigung.zeile est rendue").toBeTruthy();
  const s = /data-status="([^"]*)"/.exec(m[0]);
  return s ? s[1] : null;
};

describe("B1 · bestaetigung.zeile porte data-status (code interne)", () => {
  it("sans réponse : offen", () => {
    expect(zeile(null)).toBe("offen");
    expect(zeile({})).toBe("offen");
  });
  it("chaque code d'état se lit tel quel, pas son libellé", () => {
    expect(zeile({ st: "bestaetigt" })).toBe("bestaetigt");
    expect(zeile({ st: "abgelehnt", grund: "krank" })).toBe("abgelehnt");
    expect(zeile({ st: "pendeln" })).toBe("pendeln");
    expect(zeile({ st: "geaendert", aenderungen: [] })).toBe("geaendert");
  });
});
