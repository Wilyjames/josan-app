// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE LA LISTE DES PROJEKTIERUNGEN
//
//  ① recherche, filtre par état, tri, validité ;
//  ② supprimer : la question de la maison, motif obligatoire, mot pour un
//     dossier contrôlé ; un non, ou pas de motif, ne supprime rien ;
//  ③ le rendu statique : gestes offerts, dossier ouvert, lecture seule ;
//  ④ le composant ne lit aucun stockage.
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
globalThis.sessionStorage = globalThis.sessionStorage || globalThis.localStorage;

const SCHIRM = await import("../components/DossierListe.jsx");
const { FILTER, GUELTIG, SORTIERUNG, gueltigkeit, listeAnsicht, loeschFrage, loeschenMitFrage, passtZurSuche, tagIso } = SCHIRM;
const QUELLE = fs.readFileSync(path.resolve(process.cwd(), "src", "modules", "projektierung", "components", "DossierListe.jsx"), "utf8");

const g = (von, bis) => ({ gueltigVon: { datum: von, uhrzeit: "08:00" }, gueltigBis: { datum: bis, uhrzeit: "17:00" } });
const ZEILEN = [
  { id: "a", nummer: "XX9-26-00010", zustand: "entwurf", version: 1, geaendert: "2026-03-04T10:00:00.000Z", planer: { id: "u-1", name: "A. Planer" }, pruefer: null, revision: 3, strecke: "9999-1 / Musterstadt - Beispielheim", ...g("09.03.2026", "20.03.2026") },
  { id: "b", nummer: "XX9-26-00002", zustand: "geprueft", version: 2, geaendert: "2026-03-05T10:00:00.000Z", planer: { id: "u-1", name: "A. Planer" }, pruefer: { id: "u-2", name: "B. Pruefer" }, revision: 7, betriebsstelle: "Musterstadt Hbf", betra: "B-77", lesung: 2, ...g("01.02.2026", "10.02.2026") },
  { id: "c", nummer: "XX9-26-00003", zustand: "zur_pruefung", version: 1, geaendert: "2026-03-03T10:00:00.000Z", planer: { id: "u-3", name: "C. Dritter" }, pruefer: null, revision: 1 },
  { id: "d", nummer: "XX9-26-00004", zustand: "exportiert", version: 1, geaendert: "2026-03-01T10:00:00.000Z", planer: null, pruefer: null, revision: 2, betriebsstelle: "Dorfhausen", strecke: "9998-1", ...g("01.04.2026", "30.04.2026") },
];
const ids = (sicht) => sicht.zeilen.map((z) => z.id);
const bild = (props) => renderToStaticMarkup(createElement(SCHIRM.default, { zeilen: ZEILEN, onOeffnen() {}, onLoeschen() {}, onDuplizieren() {}, onNeuAufbauen() {}, ...props }));

describe("① recherche, filtre, tri, validité", () => {
  it("la recherche lit le numéro, la Betriebsstelle, la Strecke et la Betra ; tous les mots doivent s'y trouver", () => {
    expect(ids(listeAnsicht(ZEILEN, { suche: "00002" }))).toEqual(["b"]);
    expect(ids(listeAnsicht(ZEILEN, { suche: "  MUSTERSTADT " }))).toEqual(["b", "a"]);
    expect(ids(listeAnsicht(ZEILEN, { suche: "musterstadt hbf" }))).toEqual(["b"]);
    expect(ids(listeAnsicht(ZEILEN, { suche: "9998" }))).toEqual(["d"]);
    expect(ids(listeAnsicht(ZEILEN, { suche: "b-77" }))).toEqual(["b"]);
    expect(ids(listeAnsicht(ZEILEN, { suche: "gibt es nicht" }))).toEqual([]);
    expect(passtZurSuche({ nummer: "X" }, "")).toBe(true);
    // Le nom du Planer n'est pas un critère : la recherche ne trouve pas des personnes.
    expect(ids(listeAnsicht(ZEILEN, { suche: "Dritter" }))).toEqual([]);
  });

  it("le filtre par état, et le compte de chaque état sur ce que la recherche a trouvé", () => {
    expect(FILTER.map(([k]) => k)).toEqual(["alle", "entwurf", "zur_pruefung", "geprueft", "exportiert"]);
    const alle = listeAnsicht(ZEILEN);
    expect(alle).toMatchObject({ gesamt: 4, anzahl: { alle: 4, entwurf: 1, zur_pruefung: 1, geprueft: 1, exportiert: 1 } });
    expect(ids(listeAnsicht(ZEILEN, { zustand: "geprueft" }))).toEqual(["b"]);
    expect(listeAnsicht(ZEILEN, { suche: "musterstadt", zustand: "exportiert" })).toMatchObject({ gesamt: 4, anzahl: { alle: 2, geprueft: 1, entwurf: 1, exportiert: 0 }, zeilen: [] });
  });

  it("le tri : dernier modifié (par défaut), numéro, état, fin de validité (inconnue à la fin)", () => {
    expect(SORTIERUNG.map(([k]) => k)).toEqual(["geaendert", "nummer", "zustand", "gueltig"]);
    expect(ids(listeAnsicht(ZEILEN))).toEqual(["b", "a", "c", "d"]);
    expect(ids(listeAnsicht(ZEILEN, { sortierung: "nummer" }))).toEqual(["b", "c", "d", "a"]);
    expect(ids(listeAnsicht(ZEILEN, { sortierung: "zustand" }))).toEqual(["a", "c", "b", "d"]);
    expect(ids(listeAnsicht(ZEILEN, { sortierung: "gueltig" }))).toEqual(["b", "a", "d", "c"]);
    expect(ids(listeAnsicht(ZEILEN, { sortierung: "unbekannt" }))).toEqual(["b", "a", "c", "d"]);
    expect(listeAnsicht(null)).toEqual({ gesamt: 0, anzahl: { alle: 0, entwurf: 0, zur_pruefung: 0, geprueft: 0, exportiert: 0 }, zeilen: [] });
    expect(listeAnsicht([null, { nummer: "ohne id" }]).gesamt).toBe(0);
  });

  it("la validité se juge au jour, bornes comprises ; sans dates, elle est inconnue et ne se devine pas", () => {
    expect(tagIso({ datum: "09.03.2026" })).toBe("2026-03-09");
    expect(tagIso({ datum: "9.3.26" })).toBeNull();
    expect(tagIso(null)).toBeNull();
    const z = ZEILEN[0];
    expect(gueltigkeit(z, "2026-03-08")).toBe(GUELTIG.KOMMT);
    expect(gueltigkeit(z, "2026-03-09")).toBe(GUELTIG.LAEUFT);
    expect(gueltigkeit(z, "2026-03-20")).toBe(GUELTIG.LAEUFT);
    expect(gueltigkeit(z, "2026-03-21")).toBe(GUELTIG.VORBEI);
    expect(gueltigkeit(ZEILEN[2], "2026-03-10")).toBe(GUELTIG.UNBEKANNT);
    expect(gueltigkeit(z, null)).toBe(GUELTIG.UNBEKANNT);
    expect(listeAnsicht(ZEILEN, { heute: "2026-03-10" }).zeilen.map((x) => x.gueltig.art)).toEqual(["vorbei", "laeuft", "unbekannt", "kommt"]);
  });
});

describe("② supprimer en deux temps, avec motif", () => {
  it("la question nomme le plan, dit ce qui se perd, exige un motif ; un dossier contrôlé demande en plus le mot", () => {
    const entwurf = loeschFrage(ZEILEN[0]);
    expect(entwurf).toMatchObject({ titel: "Projektierung löschen?", gefahr: true, wort: null, okLabel: "Endgültig löschen", eingabe: { label: "Grund der Löschung", pflicht: true } });
    expect(entwurf.details).toBe("XX9-26-00010 · Entwurf · Version 1");
    expect(entwurf.text).toContain("Eingaben, Quittungen");
    const geprueft = loeschFrage(ZEILEN[1]);
    expect(geprueft.wort).toBe("LÖSCHEN");
    expect(geprueft.text).toContain("geprüfte Berechnung");
    expect(loeschFrage(ZEILEN[3]).wort).toBe("LÖSCHEN");
    expect(loeschFrage(ZEILEN[2]).wort).toBeNull();
  });

  it("oui avec motif : le parent reçoit la ligne et le motif ; non, ou motif vide : rien ne part", async () => {
    const rufe = [];
    const onLoeschen = (zeile, grund) => { rufe.push([zeile.id, grund]); };
    const gestellt = [];
    const ja = async (f) => { gestellt.push(f); return { ok: true, text: "  doppelt angelegt  " }; };
    expect(await loeschenMitFrage(ZEILEN[0], onLoeschen, ja)).toBe(true);
    expect(rufe).toEqual([["a", "doppelt angelegt"]]);
    expect(gestellt[0]).toMatchObject({ titel: "Projektierung löschen?", eingabe: { pflicht: true }, details: "XX9-26-00010 · Entwurf · Version 1" });
    expect(await loeschenMitFrage(ZEILEN[0], onLoeschen, async () => ({ ok: false, text: "" }))).toBe(false);
    expect(await loeschenMitFrage(ZEILEN[0], onLoeschen, async () => ({ ok: true, text: "   " }))).toBe(false);
    expect(await loeschenMitFrage(ZEILEN[0], onLoeschen, async () => false)).toBe(false);
    expect(rufe).toHaveLength(1);
  });

  it("la boîte est celle de la maison, jamais la fenêtre du navigateur", () => {
    expect(QUELLE).toContain('from "../../../lib/frage.js"');
    expect(QUELLE).not.toMatch(/window\.confirm|\bconfirm\(|window\.prompt|\bprompt\(/);
  });
});

describe("③ le rendu", () => {
  it("chaque ligne : numéro, lieu, validité, puce d'état, version, les deux noms, et ses gestes", () => {
    const html = bild({});
    expect(html).toContain('data-anker="projektierung-liste"');
    expect(html).toContain("GESPEICHERTE PROJEKTIERUNGEN (4)");
    for (const z of ZEILEN) {
      expect(html, z.id).toContain(`data-anker="projektierung-liste-zeile-${z.id}"`);
      expect(html).toContain(z.nummer);
      expect(html).toContain(`data-anker="projektierung-liste-loeschen-${z.id}"`);
      expect(html).toContain(`data-anker="projektierung-liste-duplizieren-${z.id}"`);
    }
    expect(html.split('data-anker="projektierung-oeffnen"').length - 1).toBe(4);
    expect(html).toContain("Musterstadt Hbf");
    expect(html).toContain("09.03.2026 – 20.03.2026");
    expect(html).toContain("B. Pruefer");
    expect(html).toContain('<span class="kf-chip orange">Zur Prüfung</span>');
    expect(html).toContain('<span class="kf-chip gruen">Geprüft</span>');
    expect(html).toContain("Gültigkeit unbekannt");
    expect(html).toContain("Betra B-77");
    expect(html).toContain('data-anker="projektierung-liste-suche"');
    expect(html).toContain('data-anker="projektierung-liste-sortierung"');
    expect(html).toContain('data-anker="projektierung-liste-neu-aufbauen"');
    expect(html).toMatch(/class="on" data-anker="projektierung-liste-filter-alle"[^>]*>Alle \(4\)/);
    expect(html).toContain("Geprüft (1)");
    // L'ordre par défaut : le dernier modifié en tête.
    expect(html.indexOf("zeile-b")).toBeLessThan(html.indexOf("zeile-a"));
  });

  it("le dossier ouvert est marqué et ne s'ouvre pas une seconde fois ; en lecture seule, ni supprimer, ni dupliquer, ni refaire", () => {
    const offen = bild({ aktivId: "b" });
    expect(offen).toContain("geöffnet");
    expect(offen.split('data-anker="projektierung-oeffnen"').length - 1).toBe(3);
    const lesen = bild({ nurLesen: true });
    expect(lesen).not.toContain("projektierung-liste-loeschen-");
    expect(lesen).not.toContain("projektierung-liste-duplizieren-");
    expect(lesen).not.toContain("projektierung-liste-neu-aufbauen");
    expect(lesen.split('data-anker="projektierung-oeffnen"').length - 1).toBe(4);
  });

  it("liste vide : elle le dit, sans table ni recherche ; une ligne d'index d'avant (sans lieu ni dates) s'affiche quand même", () => {
    const leer = bild({ zeilen: [] });
    expect(leer).toContain("Noch keine Projektierung gespeichert.");
    expect(leer).not.toContain("<table");
    expect(leer).not.toContain("projektierung-liste-suche");
    expect(bild({ zeilen: undefined })).toContain("GESPEICHERTE PROJEKTIERUNGEN (0)");
    const alt = bild({ zeilen: [{ id: "x", nummer: "XX9-26-00099", zustand: "entwurf", version: 1, geaendert: null, planer: null, pruefer: null }] });
    expect(alt).toContain("XX9-26-00099");
    expect(alt).toContain("Gültigkeit unbekannt");
  });
});

describe("④ aucun stockage dans le composant", () => {
  it("ni magasin, ni réseau, ni clef", () => {
    expect(QUELLE).not.toMatch(/localStorage|sessionStorage|indexedDB|supabase|fetch\(|\bsGet\(|\bsSet\(|["']state:|from "[^"]*(repository|storage)[^"]*"/);
  });
});
