// ============================================================
//  mod-erfahrung 5 — LA SOURCE COCHÉE EST UNE SOURCE, PAS UN RANG.
//
//  Cas : Material, Baustelle « Musterstadt Nord ». Trois expériences citables,
//  la plus récente d'abord : v3, v2, v1. L'humain DÉCOCHE v2 (une Ausgabe
//  stornierte par erreur, sans rapport), tape sa leçon. Entre-temps un collègue
//  enregistre un Verbrauch (v4) : la carte relit, la liste devient v4, v3, v2,
//  v1. Avant (cases tenues par index) : la case décochée, rang 1, était
//  maintenant v3 ; v2 revenait cochée ; v1, rang 3, sans état, se décochait.
//  La leçon partait avec [v4, v2] au lieu de [v4, v3, v1].
//  Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ErfahrungKarte } from "../../modules/erfahrung/components/ErfahrungAbschnitt.jsx";
import { quelleSchluessel, quellenAuswahl, quelleAusAuswahl } from "../../modules/erfahrung/festhalten.js";
import { lehrePruefen } from "../../lib/erfahrung/lehren.js";

const v = (id) => ({ verlaufId: id, am: "2026-10-0" + id.slice(1) + "T08:00:00.000Z", aktion: "material_verbrauch_erfasst", text: null, dokumentId: null, version: null });
const VORHER = [v("v3"), v("v2"), v("v1")];
const NACHHER = [v("v4"), ...VORHER];

describe("mod-erfahrung 5 — die Auswahl überlebt eine neu gelesene Liste", () => {
  const abgewaehlt = { [quelleSchluessel(VORHER[1], 1)]: true };   // der Mensch wählt v2 ab

  it("vor der Neulesung : alle außer v2", () => {
    expect(quelleAusAuswahl(VORHER, abgewaehlt).verlaufIds).toEqual(["v3", "v1"]);
  });
  it("nach der Neulesung (v4 oben dazu) : v2 bleibt draußen, v3 und v1 bleiben drin, v4 ist dabei", () => {
    expect(quelleAusAuswahl(NACHHER, abgewaehlt).verlaufIds).toEqual(["v4", "v3", "v1"]);
  });
  it("der Schlüssel hängt nicht vom Rang ab", () => {
    expect(quelleSchluessel(VORHER[1], 1)).toBe(quelleSchluessel(NACHHER[2], 2));
    expect(quelleSchluessel({ dokumentId: "dok-1", version: 2 }, 0)).toBe(quelleSchluessel({ dokumentId: "dok-1", version: 2 }, 5));
    expect(quelleSchluessel({ dokumentId: "dok-1", version: 2 })).not.toBe(quelleSchluessel({ dokumentId: "dok-1", version: 3 }));
  });
  it("wieder angewählt (false) zählt wieder ; ohne Zustand ist alles gewählt", () => {
    expect(quellenAuswahl(VORHER, { "v:v2": false })).toHaveLength(3);
    expect(quellenAuswahl(VORHER, null)).toHaveLength(3);
    expect(quellenAuswahl(null, {})).toEqual([]);
  });
  it("Dokumente : nur ohne Verlauf-Id, mit Version ; alles abgewählt → die Tür weigert « ohne Quelle »", () => {
    const k = [v("v1"), { dokumentId: "dok-1", version: 2 }];
    expect(quelleAusAuswahl(k, {})).toEqual({ verlaufIds: ["v1"], dokumente: [{ id: "dok-1", version: 2 }] });
    const leer = quelleAusAuswahl(k, { "v:v1": true, "d:dok-1@2": true });
    expect(leer).toEqual({ verlaufIds: [], dokumente: [] });
    expect(lehrePruefen({ text: "T", bereich: "material", geltung: { material: "Signalfahne" }, quelle: leer }).refus.code).toBe("ohne_quelle");
  });
});

describe("mod-erfahrung 5 — die Karte trägt die Identität an jeder Quelle", () => {
  const karte = (kandidaten) => renderToStaticMarkup(createElement(ErfahrungKarte, {
    erfahrung: { bereich: "material", kontext: { baustelle: "Musterstadt Nord", material: "Signalfahne" }, gelesen: true, statistik: null,
      verlauf: [], quellenKandidaten: kandidaten, lehren: { treffen: [], unklar: [], geschlossen: [] } },
    darfSchreiben: true, onSchreiben: async () => ({}) }));
  const kaesten = (html) => [...html.matchAll(/<input[^>]*data-anker="erfahrung\.festhalten-quelle"[^>]*>/g)].map((m) => m[0]);

  it("jede Quelle der Liste hat ihr Kästchen, angewählt, mit ihrem Schlüssel — auch die neu gelesene", () => {
    for (const liste of [VORHER, NACHHER]) {
      const k = kaesten(karte(liste));
      expect(k.map((x) => x.match(/data-quelle="([^"]+)"/)[1])).toEqual(liste.map((q) => "v:" + q.verlaufId));
      for (const x of k) expect(x).toContain('checked=""');
    }
  });
});
