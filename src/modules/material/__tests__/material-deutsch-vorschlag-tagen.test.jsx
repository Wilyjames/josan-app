// ============================================================
//  22.11.2026 (M8, Material-QR, texte seul) — DEUX FAUTES D'ALLEMAND À L'ÉCRAN.
//  1. Le bouton du Kopf de la QR-Zentrale disait « 🤖 1 Vorschläge » :
//     « 🤖 1 Vorschlag », « 🤖 2 Vorschläge ».
//  2. La carte d'une Baustelle disait « seit 40 Tage » : après « seit », le
//     datif, « seit 40 Tagen » ; « seit 1 Tag » et « seit heute » ne bougent pas.
//     Le compteur « älteste: 40 Tage » (nominatif) garde son mot.
//  Aucune clé : c'est un texte. Rouge sur 1b24 (fonctions absentes, ancien
//  texte dans la source, « seit 9 Tage » au rendu), vert après.
//  Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as W from "../verfolgungWorte.js";
import MaterialBaustellen from "../components/MaterialBaustellen.jsx";
import { MEM, setDemo } from "../../../lib/storage.js";
import { materialRepository as R } from "../repository.js";

const VERF = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
const BAU = readFileSync(new URL("../components/MaterialBaustellen.jsx", import.meta.url), "utf8");

describe("① « 🤖 n Vorschlag/Vorschläge » : le mot suit le nombre", () => {
  it("un seul : singulier ; zéro ou plusieurs : pluriel", () => {
    expect(typeof W.vorschlagZahlWort, "la phrase existe").toBe("function");
    expect(`🤖 1 ${W.vorschlagZahlWort(1)}`).toBe("🤖 1 Vorschlag");
    expect(`🤖 2 ${W.vorschlagZahlWort(2)}`).toBe("🤖 2 Vorschläge");
    expect(W.vorschlagZahlWort(0)).toBe("Vorschläge");
  });
  it("l'écran utilise la phrase, il ne la réécrit pas", () => {
    expect(VERF).toContain("text: `🤖 ${vorschlaege.length} ${vorschlagZahlWort(vorschlaege.length)}`");
    expect(VERF).not.toContain('text: `🤖 ${vorschlaege.length} ${tt("Vorschläge")}`');
  });
  it("le libellé de l'onglet « 🤖 Vorschläge (n) » ne bouge pas (Wortlaut épinglé ailleurs)", () => {
    expect(VERF).toContain('["vorschlaege", "🤖 " + tt("Vorschläge") + (vorschlaege.length ? " (" + vorschlaege.length + ")" : "")]');
  });
});

describe("② « seit n Tagen » : le datif après « seit »", () => {
  it("heute, 1 Tag, n Tagen ; sans date, « — »", () => {
    expect(typeof W.seitTageText, "la phrase existe").toBe("function");
    expect(`seit ${W.seitTageText(40)}`).toBe("seit 40 Tagen");
    expect(`seit ${W.seitTageText(2)}`).toBe("seit 2 Tagen");
    expect(`seit ${W.seitTageText(1)}`).toBe("seit 1 Tag");
    expect(`seit ${W.seitTageText(0)}`).toBe("seit heute");
    expect(W.seitTageText(null)).toBe("—");
  });
  it("la carte et la colonne « seit » utilisent le datif ; « älteste: » garde le nominatif", () => {
    expect(BAU).toContain('{tt("seit")} {seitTageText(g.aeltesteTage)}');
    expect(BAU).not.toContain('{tt("seit")} {tageText(g.aeltesteTage)}');
    expect(BAU).toContain('<td data-l={tt("seit")}><span className={"kf-chip " + (p.ueberfaellig ? "rot" : "grau")}>{seitTageText(p.alterTage)}</span>');
    expect(BAU).toContain('{tt("älteste")}: {tageText(zaehler.aeltesteTage)}');
  });
});

describe("③ au rendu : une Baustelle dont la sortie date de 9 jours", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  it("« seit 9 Tagen » sur la carte, jamais « seit 9 Tage » ; « älteste: 9 Tage » inchangé", async () => {
    const a = await R.inventarSpeichern({ rolle: "material", name: "Leitkegel", kategorie: "absperrung", bestand: 10, mindest: 0, preis: 1 });
    await R.bewegungBuchen({ artikelId: a.id, typ: "ausgabe", baustelle: "Probe Nord", menge: 1, wer: "Lager", empfaenger: "Timon" });
    const u = await R.uebersicht();
    const b = u.bewegungen.find((x) => x.baustelle === "Probe Nord");
    b.ts = new Date(Date.now() - 9 * 86400000).toISOString();
    const h = renderToStaticMarkup(createElement(MaterialBaustellen, { mat: u, inventar: u.inventar, bewegungen: u.bewegungen, rueckgaben: u.rueckgaben || [], weeks: [] }))
      .replace(/<!-- -->/g, "");
    const m = h.match(/seit (\d+) Tag(en|e)?\b/);
    expect(m, "la carte dit « seit … »").not.toBeNull();
    expect(Number(m[1])).toBeGreaterThanOrEqual(8);
    expect(h).toContain(`seit ${m[1]} Tagen`);
    expect(h).not.toMatch(/seit \d+ Tage(?!n)/);
    expect(h).toMatch(/älteste: \d+ Tage(?!n)/);
  });
});
