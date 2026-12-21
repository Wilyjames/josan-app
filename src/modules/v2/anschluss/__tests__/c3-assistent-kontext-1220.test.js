// Lot c3/v2-assistent-kontext-1220 — concept 15.3 (l. 1172, 15-28) : « une nouvelle question conserve le contexte uniquement pour les objets encore autorisés ».
// AUS : IDENTITÉ (les fonctions enveloppantes rendent le même objet) et rendu identique à l'exécution entre clé absente, « aus » et lecteur illisible.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { echtStand } from "./_echtWelt.js";
import { schalterLeserSetzen } from "../../../../lib/schalterKarte.js";
import { v2Antworten } from "../assistent.js";
import { kontextMit, kontextLeeren, kontextStand, kontextAn, KONTEXT_SCHALTER } from "../../gedaechtnis/kontext1220.js";
import { alsProfil } from "./_rechte.js";
alsProfil("chefin");

// Référence « avant » = la MÊME fonction, clé absente (AUS) : calculée à l'exécution, rien de figé.
let aktuell = null;
const karte = (k) => { aktuell = k; schalterLeserSetzen(() => k); };
const prodAntworten = (p, w) => { schalterLeserSetzen(null); try { return v2Antworten(p, w); } finally { schalterLeserSetzen(aktuell ? () => aktuell : null); } };
afterEach(() => { aktuell = null; schalterLeserSetzen(null); kontextLeeren(); });

const DI_MITTAG = Date.parse("2026-12-15T11:00:00Z");
const MITTWOCH_NEIN = () => { const s = echtStand(); for (const [id, t] of Object.entries(s.verf)) if (id !== "e04") t["2026-12-16"] = "nein"; return s; };
const welt = (s = MITTWOCH_NEIN()) => ({ data: { weeks: s.weeks, stammdaten: s.sd }, verfuegbarkeit: s.verf, antraege: s.antraege, qualis: s.qualis, jetzt: new Date(DI_MITTAG) });
const F1 = "Welche Schichten sind diese Woche nicht möglich?", F2 = "Und die Doppelbelegungen?";

describe("AUS = octet de la prod", () => {
  it("clé absente, « aus » ou lecteur illisible : même rendu à l'exécution, mémoire jamais touchée", () => {
    const f = () => JSON.stringify([F1, F2].map((text) => v2Antworten({ text }, welt())));
    const absent = f();
    karte({ [KONTEXT_SCHALTER]: "aus" }); expect(f()).toBe(absent);
    schalterLeserSetzen(() => { throw new Error("illisible"); }); expect(f()).toBe(absent);
    expect(kontextStand()).toBeNull();
  });
  it("la clé est AUS par défaut et la mémoire reste vide", () => { expect(kontextAn()).toBe(false); v2Antworten({ text: F1 }, welt()); expect(kontextStand()).toBeNull(); });
  it("deux questions de suite : même JSON que clé absente ; kontextMit rend le MÊME objet", () => {
    for (const text of [F1, F2, F1]) expect(JSON.stringify(v2Antworten({ text }, welt()))).toBe(JSON.stringify(prodAntworten({ text }, welt())));
    const a = { gemessen: true, zeilen: [] };
    expect(kontextMit(a, { profil: "x", erlaubt: ["Ost"], genannt: ["Ost"] }, () => false)).toBe(a);
    expect(kontextMit(a, {}, () => { throw new Error("x"); })).toBe(a);
    expect(kontextStand()).toBeNull();
  });
});

describe("AN : le contexte ne garde que les objets encore autorisés", () => {
  it("1re question : rien de plus que la prod ; 2e question : les chantiers de la 1re encore visibles restent dans le contexte", () => {
    karte({ [KONTEXT_SCHALTER]: "an" });
    const a1 = v2Antworten({ text: F1 }, welt());
    expect(JSON.stringify(a1)).toBe(JSON.stringify(prodAntworten({ text: F1 }, welt())));
    const genannt = kontextStand().objekte.map((o) => o.id);
    expect(genannt.length).toBeGreaterThan(0);
    const a2 = v2Antworten({ text: F2 }, welt());
    const plus = a2.zeilen.slice(prodAntworten({ text: F2 }, welt()).zeilen.length).map((z) => z.text);
    expect(plus).toEqual([`Aus deiner letzten Frage bleiben im Blick: ${genannt.join(", ")}`]);
    expect(a2.rahmen.ausgefuehrt).toBe(false);
  });
  it("un objet qui n'est plus autorisé est retiré et compté, sans être nommé", () => {
    karte({ [KONTEXT_SCHALTER]: "an" });
    kontextMit({ gemessen: true, zeilen: [], ziel: null }, { profil: "p", erlaubt: ["Ost", "West"], genannt: ["Ost", "West", "Nord"] });
    const b = kontextMit({ gemessen: true, zeilen: [], ziel: null }, { profil: "p", erlaubt: ["Ost"], genannt: ["Ost"] });
    expect(b.zeilen.map((z) => z.text)).toEqual(["Aus deiner letzten Frage bleiben im Blick: Ost", "2 Objekte aus deiner letzten Frage sind für dich nicht mehr freigegeben und wurden aus dem Kontext entfernt"]);
    expect(JSON.stringify(b)).not.toMatch(/West|Nord/);
    const c = kontextMit({ gemessen: true, zeilen: [], ziel: null }, { profil: "p", erlaubt: [], genannt: [] });
    expect(c.zeilen.map((z) => z.text)).toEqual(["1 Objekt aus deiner letzten Frage ist für dich nicht mehr freigegeben und wurde aus dem Kontext entfernt"]);   // la mémoire suivait la 2e réponse (Ost) : Ost n'est plus autorisé
    expect(kontextMit({ gemessen: true, zeilen: [], ziel: null }, { profil: "p", erlaubt: [], genannt: [] }).zeilen).toEqual([]);   // et la mémoire est maintenant vide : plus rien à retirer
  });
  it("tout est retiré : une seule ligne, au singulier ; un autre profil ne retrouve rien ; « nicht gemessen » : jamais de ligne", () => {
    karte({ [KONTEXT_SCHALTER]: "an" });
    kontextMit({ gemessen: true, zeilen: [] }, { profil: "p", erlaubt: ["Ost"], genannt: ["Ost"] });
    const b = kontextMit({ gemessen: true, zeilen: [] }, { profil: "p", erlaubt: [], genannt: [] });
    expect(b.zeilen.map((z) => z.text)).toEqual(["1 Objekt aus deiner letzten Frage ist für dich nicht mehr freigegeben und wurde aus dem Kontext entfernt"]);
    kontextMit({ gemessen: true, zeilen: [] }, { profil: "p", erlaubt: ["Ost"], genannt: ["Ost"] });
    const anderer = { gemessen: true, zeilen: [] };
    expect(kontextMit(anderer, { profil: "q", erlaubt: ["Ost"], genannt: ["Ost"] })).toBe(anderer);
    const ungelesen = { gemessen: false, zeilen: [] };
    expect(kontextMit(ungelesen, { profil: "q", erlaubt: [], genannt: [] })).toBe(ungelesen);
  });
  it("aucune écriture, aucun réseau : le module est pur", () => {
    expect(/fetch|supabase|localStorage|sessionStorage|insert|update\(/.test(readFileSync(new URL("../../gedaechtnis/kontext1220.js", import.meta.url), "utf8"))).toBe(false);
  });
});
