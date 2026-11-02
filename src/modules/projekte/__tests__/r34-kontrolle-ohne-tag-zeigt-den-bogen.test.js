// ============================================================
//  R34 · DIE GESPEICHERTE KONTROLLE VERSCHWAND VOM SCHIRM, SOBALD KEIN TAG
//  GEWÄHLT WAR.
//
//  Aus dem Baustellen-Postfach und aus der Akte öffnet sich der Schirm
//  « Kontrolle vorbereiten » OHNE Tag (`phaseCTor(KONTROLLE)` ohne `tag`).
//  `gewaehlt` ist dann leer, die Vorbereitung refusiert (`kein_tag`) und
//  liefert kein `gabarit` — und `DokumentAnsicht` gibt ohne Gabarit `null`
//  zurück. Die schon vorbereitete (ggf. unterschriebene) Kontrolle war damit
//  unsichtbar: keine Felder, keine Unterschriften, keine Rückgabe. Dasselbe
//  beim Abwählen des einzigen Tages.
//
//  Der Bogen hat sein eigenes Gabarit (`gabaritFuerDokument`) — das zeigt
//  der Schirm jetzt, wenn die Vorbereitung keines liefert.
//  Fixtures erfunden.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { emptyBlock } from "../../../lib/woche.js";
import { neuesDokument } from "../../../lib/dokument/objekt.js";

vi.mock("../../../supabase.js", () => ({
  supabase: null, IST_STAGING: false, UMGEBUNG: "test",
  sitzungOertlichSchliessen: () => {},
}));

const K = await import("../../../lib/kontrolle.js");
const { default: KontrolleVorbereiten } = await import("../components/KontrolleVorbereiten.jsx");

function woche() {
  const b = emptyBlock();
  b.titles[0] = "P-Beispielstrecke Süd";
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:00", kunde: "P-Kunde", sid: "s-r34-0" };
  const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
  b.pers = [p()];
  b.pers[0].perDay[0] = { gemeldet: "P-Anna Beispiel", funktion: "150 SA" };
  return { tag: "05.01-11.01.99", monday: new Date(2099, 0, 5).toISOString(), blocks: [b] };
}

const html = (el) => renderToStaticMarkup(el).replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&amp;/g, "&");

describe("R34 · Kontrolle ohne gewählten Tag", () => {
  it("die gespeicherte Kontrolle bleibt mit ihren Werten sichtbar", () => {
    const week = woche();
    const v = K.kontrolleVorbereiten({ week, bi: 0, tage: [0], akte: "AKTE-2099-0001", vorbereitetVon: "P-Dispo" });
    expect(v.refus).toBeUndefined();
    const dok = neuesDokument({ id: "dok-r34-kvb", jetzt: "2099-01-04T08:00:00.000Z", ...v.entwurf });

    const mitTag = html(createElement(KontrolleVorbereiten, {
      week, bi: 0, startTag: 0, akteur: "P-Dispo", darfSchreiben: true, aktuellesDokument: dok, kette: [dok],
    }));
    const ohneTag = html(createElement(KontrolleVorbereiten, {
      week, bi: 0, akteur: "P-Dispo", darfSchreiben: true, aktuellesDokument: dok, kette: [dok],
    }));
    // Der Zeuge: mit Tag zeigt die Dokumentansicht den Wert der Baustelle.
    const block = (h) => (h.split('data-testid="kvb-dokument"')[1] || "");
    expect(block(mitTag)).toContain("P-Beispielstrecke Süd");
    // Ohne Tag: derselbe Bogen, dieselben Werte.
    expect(block(ohneTag), "ohne Tag ist der gespeicherte Bogen leer").toContain("P-Beispielstrecke Süd");
    expect(block(ohneTag)).toContain("P-Anna Beispiel");
  });
});
