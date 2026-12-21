// ============================================================
//  16.11.2026 · PROJEKTIERUNG · BANC DE L'ÉCRAN DES RECHENREGELN DE LA MAISON
//
//  ① chaque paramètre de regelwerk.js a sa ligne : standard, maison, bornes, source ;
//  ② l'édition est bornée : le refus dit la borne ;
//  ③ rien ne s'enregistre sans motif, sans droit, sans changement ;
//  ④ le retour au standard, par paramètre ; la marque de ce qui s'écarte ;
//  ⑤ le rendu statique, et aucun stockage dans le composant.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PARAMETER, regelwerk } from "../regelwerk.js";
import { PARAMETER_WEITERE } from "../weitereProjektierungen.js";

const SCHIRM = await import("../components/RegelwerkEditor.jsx");
const { ART, REGEL_REFUS, aenderungen, entwurfSetzen, grenzenText, regelArt, regelWertText, regelZeilen, speicherSperre, wertPruefen } = SCHIRM;
const QUELLE = fs.readFileSync(path.resolve(process.cwd(), "src", "modules", "projektierung", "components", "RegelwerkEditor.jsx"), "utf8");
const bild = (props) => renderToStaticMarkup(createElement(SCHIRM.default, { haus: {}, onSpeichern() {}, onZuruecksetzen() {}, darfAendern: true, ...props }));
const zeile = (zeilen, k) => zeilen.find((z) => z.k === k);

describe("① une ligne par paramètre", () => {
  it("tous les paramètres de regelwerk.js, dans leur ordre, avec standard, bornes et source", () => {
    const zeilen = regelZeilen({});
    expect(zeilen.map((z) => z.k)).toEqual(Object.keys(PARAMETER));
    for (const z of zeilen) {
      expect(z.wort.length, z.k).toBeGreaterThan(3); // le libellé manquant d'un paramètre neuf est épinglé par dossierVergleich.test.js ⑥
      expect(z.quelle.length, z.k).toBeGreaterThan(5);
      expect(z.grenzen, z.k).not.toBe("—");
      expect(z).toMatchObject({ haus: null, abweichend: false, standard: PARAMETER[z.k].wert ?? null });
    }
    expect(zeile(zeilen, "sicherheitszuschlagS")).toMatchObject({ art: ART.ZAHL, einheit: "s", standard: 25, gilt: 25, grenzen: "10 s – 60 s" });
    expect(zeile(zeilen, "fristMinUeberwachungspostenS").grenzen).toBe("≥ 20 s");
    expect(zeile(zeilen, "vMaxAbsperrpostenKmh").grenzen).toBe("≤ 160 km/h");
    expect(zeile(zeilen, "asVerfahren")).toMatchObject({ art: ART.WAHL });
    expect(zeile(zeilen, "asVerfahren").grenzen).toContain("nach amtlicher Tabelle / ");
    expect(zeile(zeilen, "maschineneigeneWarnanlage")).toMatchObject({ art: ART.SCHALTER, grenzen: "ja / nein", standard: PARAMETER.maschineneigeneWarnanlage.wert });
    expect(zeile(zeilen, "faElementLaengeM")).toMatchObject({ standard: null, gilt: null });
    expect(grenzenText({ wert: 1 })).toBe("—");
  });

  it("la maison se pose sur le standard ; un autre jeu de paramètres se passe par `standard`", () => {
    const zeilen = regelZeilen({ sicherheitszuschlagS: 30, asVerfahren: "formel", abstandWarngeberM: 30 });
    expect(zeile(zeilen, "sicherheitszuschlagS")).toMatchObject({ haus: 30, gilt: 30, standard: 25, abweichend: true });
    expect(zeile(zeilen, "asVerfahren")).toMatchObject({ haus: "formel", abweichend: true });
    // Rangé à la valeur du standard : rien ne s'écarte.
    expect(zeile(zeilen, "abstandWarngeberM")).toMatchObject({ haus: 30, abweichend: false });
    expect(zeilen.filter((z) => z.abweichend).map((z) => z.k)).toEqual(["sicherheitszuschlagS", "asVerfahren"]);
    const weitere = regelZeilen({ sh2SicherheitsabstandM: 100 }, PARAMETER_WEITERE);
    expect(weitere.map((z) => z.k)).toEqual(Object.keys(PARAMETER_WEITERE));
    expect(zeile(weitere, "sh2SicherheitsabstandM")).toMatchObject({ haus: 100, abweichend: true, grenzen: "50 m – 2000 m" });
    expect(regelWertText(PARAMETER.sicherheitszuschlagS, 25)).toBe("25 s");
    expect(regelWertText(PARAMETER.faHoeheMinM, 0.75)).toBe("0,75 m");
    expect(regelWertText(PARAMETER.maschineneigeneWarnanlage, true)).toBe("ja");
    expect(regelWertText(PARAMETER.asVerfahren, "tabelle")).toBe("nach amtlicher Tabelle");
    expect(regelWertText(PARAMETER.lfBremswegM, null)).toBe("—");
    expect(regelArt(PARAMETER.laVerfahren)).toBe(ART.WAHL);
  });
});

describe("② l'édition est bornée, et le refus dit la borne", () => {
  it("sous la borne, au-dessus, pas un nombre, pas dans la liste, règle inconnue", () => {
    const def = PARAMETER.sicherheitszuschlagS;
    expect(wertPruefen(def, 9)).toEqual({ fehler: "unter_min", satz: "Der Wert darf nicht kleiner sein als", grenze: "10 s" });
    expect(wertPruefen(def, 61)).toEqual({ fehler: "ueber_max", satz: "Der Wert darf nicht größer sein als", grenze: "60 s" });
    expect(wertPruefen(def, 10)).toEqual({ ok: true });
    expect(wertPruefen(def, 60)).toEqual({ ok: true });
    expect(wertPruefen(def, "25").fehler).toBe("keine_zahl");
    expect(wertPruefen(def, Number.NaN).fehler).toBe("keine_zahl");
    expect(wertPruefen(def, undefined)).toEqual({ ok: true });
    expect(wertPruefen(PARAMETER.asVerfahren, "geraten")).toMatchObject({ fehler: "wahl", satz: REGEL_REFUS.WAHL });
    expect(wertPruefen(PARAMETER.maschineneigeneWarnanlage, true)).toEqual({ ok: true });
    expect(wertPruefen(undefined, 1)).toMatchObject({ fehler: "unbekannt" });
    expect(wertPruefen(PARAMETER.fristMaxUeberwachungspostenS, 36).grenze).toBe("35 s");
  });

  it("l'écran et regelwerk.js jugent pareil : aucune valeur admise ici n'est un Verstoß là-bas, et inversement", () => {
    for (const [k, def] of Object.entries(PARAMETER)) {
      const proben = def.werte ? [...def.werte, "fremd"] : [def.min, def.max, def.min != null ? def.min - 1 : null, def.max != null ? def.max + 1 : null, def.wert].filter((x) => x != null);
      for (const wert of proben) expect(Boolean(wertPruefen(def, wert).ok), `${k}=${wert}`).toBe(regelwerk({ [k]: wert }).verstoesse.length === 0);
    }
  });

  it("le brouillon : hors bornes rien ne change ; au standard ou vidé, le réglage s'en va ; l'entrée n'est pas mutée", () => {
    const haus = Object.freeze({ sicherheitszuschlagS: 30 });
    expect(entwurfSetzen(haus, "sicherheitszuschlagS", 5)).toMatchObject({ fehler: "unter_min", grenze: "10 s" });
    expect(entwurfSetzen(haus, "sicherheitszuschlagS", 35)).toEqual({ ok: true, entwurf: { sicherheitszuschlagS: 35 } });
    expect(entwurfSetzen(haus, "sicherheitszuschlagS", 25)).toEqual({ ok: true, entwurf: {} });
    expect(entwurfSetzen(haus, "sicherheitszuschlagS", undefined)).toEqual({ ok: true, entwurf: {} });
    expect(entwurfSetzen(haus, "asVerfahren", "formel").entwurf).toEqual({ sicherheitszuschlagS: 30, asVerfahren: "formel" });
    expect(entwurfSetzen(haus, "gibt_es_nicht", 1)).toMatchObject({ fehler: "unbekannt" });
    expect(entwurfSetzen(haus, "toString", 1)).toMatchObject({ fehler: "unbekannt" });
    expect(entwurfSetzen(null, "stufeKmh", 10)).toEqual({ ok: true, entwurf: { stufeKmh: 10 } });
    expect(haus).toEqual({ sicherheitszuschlagS: 30 });
  });
});

describe("③ pas d'enregistrement sans motif, sans droit, sans changement", () => {
  it("ce qui change se compte ; le bouton dit ce qui manque", () => {
    const haus = { sicherheitszuschlagS: 30 };
    const entwurf = { sicherheitszuschlagS: 35, stufeKmh: 10 };
    expect(aenderungen(haus, entwurf)).toEqual([{ k: "sicherheitszuschlagS", wort: "Sicherheitszuschlag", alt: 30, neu: 35 }, { k: "stufeKmh", wort: "Geschwindigkeitsstufe für die Annäherungsstrecke", alt: null, neu: 10 }]);
    expect(aenderungen(haus, {})).toEqual([{ k: "sicherheitszuschlagS", wort: "Sicherheitszuschlag", alt: 30, neu: null }]);
    expect(aenderungen(haus, haus)).toEqual([]);
    const p = { haus, entwurf, darfAendern: true };
    expect(speicherSperre({ ...p, grund: "" })).toBe(REGEL_REFUS.GRUND);
    expect(speicherSperre({ ...p, grund: "   " })).toBe(REGEL_REFUS.GRUND);
    expect(speicherSperre({ ...p, grund: "Vorgabe der BzS" })).toBeNull();
    expect(speicherSperre({ ...p, grund: "x", darfAendern: false })).toBe(REGEL_REFUS.RECHT);
    expect(speicherSperre({ ...p, grund: "x", nurLesen: true })).toBe(REGEL_REFUS.NUR_LESEN);
    expect(speicherSperre({ haus, entwurf: haus, grund: "x", darfAendern: true })).toBe("Es wurde nichts geändert.");
    for (const satz of Object.values(REGEL_REFUS)) expect(satz).not.toContain("_");
  });
});

describe("④ ⑤ le rendu", () => {
  it("chaque paramètre a sa ligne et son champ ; le rappel des dossiers geprüft est là", () => {
    const html = bild({});
    expect(html).toContain(`RECHENREGELN DES HAUSES (${Object.keys(PARAMETER).length})`);
    for (const k of Object.keys(PARAMETER)) {
      expect(html, k).toContain(`data-anker="projektierung-regelwerk-zeile-${k}"`);
      expect(html, k).toContain(`data-anker="projektierung-regelwerk-${k}"`);
    }
    expect(html).toContain("Bereits geprüfte Dossiers behalten die Rechenregeln des Tages ihrer Planprüfung");
    expect(html).toContain("10 s – 60 s");
    expect(html).toContain("DGUV Regel 101-024");
    expect(html).toContain('data-anker="projektierung-regelwerk-grund"');
    expect(html).not.toContain("weicht vom Standard ab");
    expect(html).not.toContain("projektierung-regelwerk-standard-");
    // Rien de changé, pas de motif : enregistrer et tout remettre au standard sont fermés, et disent pourquoi.
    expect(html).toMatch(/data-anker="projektierung-regelwerk-speichern"[^>]*disabled|disabled[^>]*data-anker="projektierung-regelwerk-speichern"/);
    expect(html).toMatch(/data-anker="projektierung-regelwerk-alles-standard"[^>]*disabled|disabled[^>]*data-anker="projektierung-regelwerk-alles-standard"/);
    expect(html).toContain("Es wurde nichts geändert.");
  });

  it("ce qui s'écarte du standard est marqué, compté, et se remet au standard d'un geste", () => {
    const html = bild({ haus: { sicherheitszuschlagS: 30, asVerfahren: "formel" } });
    expect(html).toContain('data-anker="projektierung-regelwerk-abweichend"');
    expect(html).toContain("weicht vom Standard ab: 2");
    expect(html).toContain('data-anker="projektierung-regelwerk-marke-sicherheitszuschlagS"');
    expect(html).toContain('data-anker="projektierung-regelwerk-marke-asVerfahren"');
    expect(html.split("projektierung-regelwerk-marke-").length - 1).toBe(2);
    expect(html).toContain('data-anker="projektierung-regelwerk-standard-sicherheitszuschlagS"');
    expect(html.split("projektierung-regelwerk-standard-").length - 1).toBe(2);
    expect(html).toMatch(/data-anker="projektierung-regelwerk-sicherheitszuschlagS"[^>]*value="30"|value="30"[^>]*data-anker="projektierung-regelwerk-sicherheitszuschlagS"/);
  });

  it("sans droit ou en lecture seule : tout se lit, rien ne se règle, et l'écran dit pourquoi", () => {
    const ohne = bild({ haus: { sicherheitszuschlagS: 30 }, darfAendern: false });
    expect(ohne).toContain(REGEL_REFUS.RECHT);
    expect(ohne).not.toContain("projektierung-regelwerk-speichern");
    expect(ohne).not.toContain("projektierung-regelwerk-standard-");
    expect(ohne).toMatch(/data-anker="projektierung-regelwerk-stufeKmh"[^>]*disabled|disabled[^>]*data-anker="projektierung-regelwerk-stufeKmh"/);
    expect(ohne).toContain("weicht vom Standard ab");
    const lesen = bild({ nurLesen: true });
    expect(lesen).toContain(REGEL_REFUS.NUR_LESEN);
    expect(lesen).not.toContain("projektierung-regelwerk-alles-standard");
  });

  it("le composant n'atteint aucun stockage et se sert des champs de la maison du module", () => {
    expect(QUELLE).not.toMatch(/localStorage|sessionStorage|indexedDB|supabase|fetch\(|\bsGet\(|\bsSet\(|["']state:|from "[^"]*(repository|storage)[^"]*"/);
    expect(QUELLE).toContain('import { JaNein, TextFeld, ZahlFeld } from "./felder.jsx"');
  });
});
