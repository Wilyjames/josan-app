// ============================================================
//  V2-SELBST (plan 1217) — Fälle je Bereich : le modèle pur, les clés, l'écran (rendu serveur). Données INVENTÉES.
//  · dossiers ≠ tentatives ; « nicht gemessen » jamais 0 ; compte incohérent refusé ; ordre des sept domaines ;
//  · contrat du niveau par v2/autonomie, mots des niveaux de preuve par v2/ausfuehrung ;
//  · clés : la mienne AUS → l'écran de V2 à l'octet ; celle de V2 AUS → rien, rien lu ; les deux AN → la version complète ;
//  · Stopp : Geschäftsführung seule (darf), Übung lecture seule ; Lohn et Geld · Lexoffice exclus, sans Stopp ;
//  · porte : fonction absente (42883 / PGRST202) → « fehlt » ; aucun texte « h » ni px dans le code.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../../../../../lib/schalterKarte.js";
import { V2_ECRAN_SELBST } from "../../schalter.js";
import { V2Selbst } from "../../V2Selbst.jsx";
import { V2_SELBST_FAELLE, selbstFaelleAn } from "../schalter.js";
import { faellePorten } from "../porten.js";
import { faelleLesen, faelleZeilen, bereichLesen, zahlText, versucheText, anteil, stoppPlan, REIHE, SPALTEN, HINWEIS } from "../faelle.js";
import { SelbstFaelle } from "../SelbstFaelle.jsx";
import { V2S_CSS } from "../stil.js";
import { selbstKatalogLibell } from "../faelle.js";
import { V2_LIBELLEN } from "../../libellen/schalter.js";
import { libellDazu } from "../../libellen/LibellZeile.jsx";
import { INVENTAR_1214 } from "../../../autonomie/katalog.js";

const WURZEL = path.resolve(__dirname, "../../../../../..");
const lies = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");
afterEach(() => schalterLeserSetzen(null));
const AUS = [[undefined], ["aus"], ["AN"], ["true"], [""], ["ein"]];

const SEITE = { global: 3, darf: true, bereiche: [
  { bereich: "ablaeufe", stufe: null, wirksam: 3 }, { bereich: "kommunikation", stufe: 1, wirksam: 1 }, { bereich: "terrain", stufe: 4, wirksam: 4 },
  { bereich: "planung", stufe: null, wirksam: 3 }, { bereich: "leistung", stufe: 2, wirksam: 2 }, { bereich: "geld", stufe: 1, wirksam: 1 },
  { bereich: "ressourcen", stufe: null, wirksam: 3 }, { bereich: "konformitaet", stufe: null, wirksam: 3 },
] };
const FAELLE = { tage: 1, von: "2026-12-18", bis: "2026-12-18", bereiche: {
  ablaeufe: { losgeschickt: 12, versuche: 15, beantwortet: 6, geschlossen: 4 },
  planung: { losgeschickt: 1, versuche: 5, beantwortet: null, geschlossen: null },
  terrain: { losgeschickt: 2, versuche: 2, beantwortet: null, geschlossen: null },
  kommunikation: { losgeschickt: 1, versuche: 6, beantwortet: null, geschlossen: 1 },
} };
const porten = (o = {}) => ({ lesen: () => SEITE, setzen: () => ({ vorher: 3 }), faelle: () => FAELLE, ...o });

describe("le modèle", () => {
  it("un domaine : entiers ≥ 0 sinon null ; incohérent → tout « nicht gemessen »", () => {
    expect(bereichLesen({ losgeschickt: 4, versuche: 6, beantwortet: 3, geschlossen: 1 })).toEqual({ losgeschickt: 4, beantwortet: 3, geschlossen: 1, versuche: 6, stimmig: true });
    expect(bereichLesen({ losgeschickt: 2, beantwortet: 3 })).toMatchObject({ losgeschickt: null, beantwortet: null, stimmig: false });
    expect(bereichLesen({ losgeschickt: 5, versuche: 4 })).toMatchObject({ losgeschickt: null, stimmig: false });
    expect(bereichLesen({ losgeschickt: -1, beantwortet: "3" })).toMatchObject({ losgeschickt: null, beantwortet: null });
  });
  it("la réponse : refus / absent → non lu ; ni Lohn ni Geld ne deviennent une ligne comptée", () => {
    expect(faelleLesen({ fehler: true, fehlt: true })).toMatchObject({ gelesen: false, fehlt: true, je: {} });
    expect(faelleLesen(null).gelesen).toBe(false);
    expect(Object.keys(faelleLesen({ bereiche: { ...FAELLE.bereiche, lohn: { losgeschickt: 1 } } }).je)).not.toContain("lohn");
  });
  it("les lignes : ordre des sept domaines, contrat du niveau (v2/autonomie), tentatives à part, sommes", () => {
    const m = faelleZeilen(SEITE, faelleLesen(FAELLE));
    expect(m.zeilen.map((z) => z.bereich)).toEqual(["planung", "terrain", "leistung", "ressourcen", "konformitaet", "kommunikation", "ablaeufe"]);
    expect(REIHE.slice(0, 7)).toEqual(m.zeilen.map((z) => z.bereich));
    const a = m.zeilen.find((z) => z.bereich === "ablaeufe");
    expect(a).toMatchObject({ losgeschickt: 12, beantwortet: 6, geschlossen: 4, versuche: 15, modus: "nach_ja", gestoppt: false });
    expect(m.zeilen.find((z) => z.bereich === "terrain").modus).toBe("allein");
    expect(m.zeilen.find((z) => z.bereich === "kommunikation")).toMatchObject({ gestoppt: true, modus: "vorschlag" });
    expect(m.zeilen.find((z) => z.bereich === "leistung")).toMatchObject({ losgeschickt: null, gemessen: false });
    expect(m.summe).toEqual({ losgeschickt: 16, beantwortet: 6, geschlossen: 5, versuche: 28, bereiche: 4, von: { beantwortet: 12, geschlossen: 13 } });
    expect(m.ausgeschlossen.map((x) => x.key)).toEqual(["lohn", "geld"]);
    expect(faelleZeilen({ fehler: true }, null)).toBeNull();
    expect(faelleZeilen(SEITE, faelleLesen(null)).summe.losgeschickt).toBeNull();
  });
  it("les textes : « nicht gemessen », « 2 von 5 », tentatives seulement si elles diffèrent", () => {
    expect(zahlText(null)).toBe("nicht gemessen");
    expect(zahlText(1)).toBe("1 Fall");
    expect(zahlText(3)).toBe("3 Fälle");
    expect(zahlText(2, 5)).toBe("2 von 5");
    expect(versucheText({ versuche: 15, losgeschickt: 12 })).toBe("15 Versuche in 12 Fällen");
    expect(versucheText({ versuche: 2, losgeschickt: 2 })).toBeNull();
    expect(anteil(1, 4)).toBe(0.25);
    expect(anteil(null, 4)).toBeNull();
    expect(anteil(0, 0)).toBeNull();
    expect(SPALTEN.map((s) => s.hilfe)).toEqual(["Angefragt oder vom Modul bestätigt", "Antwort erhalten", "Ergebnis geprüft"]);
  });
  it("Stopp → niveau 1 (on garde l'avant) ; gestoppt → Wieder starten (null = wie für alle Bereiche)", () => {
    const m = faelleZeilen(SEITE, faelleLesen(FAELLE));
    expect(stoppPlan(m.zeilen.find((z) => z.bereich === "terrain"))).toEqual({ stufe: 1, bereich: "terrain", art: "stopp", vorher: 4 });
    expect(stoppPlan(m.zeilen.find((z) => z.bereich === "kommunikation"))).toEqual({ stufe: null, bereich: "kommunikation", art: "starten" });
  });
});

describe("LOT 2 · ce qui est compté, ce qui manque", () => {
  it("chaque domaine dit sa source ; Leistungsnachweise : pas d'autopilote propre ; jamais « 0 » écrit", () => {
    const m = faelleZeilen(SEITE, faelleLesen(FAELLE));
    for (const z of m.zeilen) expect(z.hinweis, z.bereich).toBe(HINWEIS[z.bereich]);
    expect(HINWEIS.leistung).toMatch(/^Kein eigener Autopilot/);
    expect(HINWEIS.konformitaet).toMatch(/Sicherheitsrisiko/);
    for (const t of Object.values(HINWEIS)) expect(t).not.toMatch(/\b0\b/);
  });
});

describe("la porte", () => {
  it("v2_selbst_faelle(p_tage) ; absente → fehlt ; refus → fehler", async () => {
    const appel = [];
    expect(await faellePorten(async (n, a) => { appel.push([n, a]); return FAELLE; }).faelle(7)).toBe(FAELLE);
    expect(appel).toEqual([["v2_selbst_faelle", { p_tage: 7 }]]);
    expect(await faellePorten(async () => { throw Object.assign(new Error("x"), { code: "42883" }); }).faelle()).toEqual({ fehler: true, code: "42883", fehlt: true });
    expect(await faellePorten(async () => { throw Object.assign(new Error("x"), { code: "PGRST202" }); }).faelle()).toMatchObject({ fehlt: true });
    expect(await faellePorten(async () => { throw Object.assign(new Error("x"), { code: "42501" }); }).faelle()).toEqual({ fehler: true, code: "42501", fehlt: false });
    expect(await faellePorten(async () => null).faelle()).toEqual({ fehler: true, code: "" });
    expect(await faellePorten().faelle()).toEqual({ fehler: true, code: "", fehlt: false });   // brique pure : sans client injecté, rien n'est appelé
  });
});

describe("les clés", () => {
  it.each(AUS)("ma clé %s : AUS", (v) => { schalterLeserSetzen(() => (v === undefined ? {} : { [V2_SELBST_FAELLE]: v })); expect(selbstFaelleAn()).toBe(false); });
  it.each(AUS)("clé de l'écran %s (la mienne AN) : rien rendu, rien lu", (v) => {
    schalterLeserSetzen(() => ({ [V2_SELBST_FAELLE]: "an", ...(v === undefined ? {} : { [V2_ECRAN_SELBST]: v }) }));
    let gelesen = 0;
    expect(r(h(V2Selbst, { porten: porten({ lesen: () => { gelesen += 1; return SEITE; }, faelle: () => { gelesen += 1; return FAELLE; } }) }))).toBe("");
    expect(gelesen).toBe(0);
  });
  it.each(AUS)("ma clé %s (écran AN) : l'écran de V2 à l'octet, v2_selbst_faelle jamais lue", (v) => {
    let lu = 0;
    const p = porten({ faelle: () => { lu += 1; return FAELLE; } });
    schalterLeserSetzen(() => ({ [V2_ECRAN_SELBST]: "an" }));
    const vorher = r(h(V2Selbst, { porten: p }));
    schalterLeserSetzen(() => ({ [V2_ECRAN_SELBST]: "an", ...(v === undefined ? {} : { [V2_SELBST_FAELLE]: v }) }));
    expect(r(h(V2Selbst, { porten: p }))).toBe(vorher);
    expect(lu).toBe(0);
    expect(vorher).not.toContain("v2.selbst.faelle");
  });
  it("la fiche dit son Rückweg, l'index la porte ; V2Selbst.jsx : une ligne complétée + un import en bas", () => {
    expect(lies("docs/schalter/concept-v2-selbst-faelle-1217.md")).toMatch(/Rückweg/);
    expect(JSON.parse(lies("src/modules/zwillingRegler/leitstand/fichenIndex.json")).keys[V2_SELBST_FAELLE]).toBe(true);
    const s = lies("src/modules/v2/ansicht/V2Selbst.jsx");
    expect(s).toContain("if (!v2SelbstAn()) return null; if (selbstFaelleAn()) return <SelbstFaelle porten={porten} nurLesen={nurLesen} />;");
  });
});

describe("l'écran (premier rendu : la page se lit au montage)", () => {
  it("avant lecture : rien (pas de faux 0)", () => {
    expect(r(h(SelbstFaelle, { porten: porten() }))).toBe("");
  });
  it("le code : pas de <select>, pas de px hors 1px, pas « h » pour les heures, textes allemands", () => {
    const code = ["SelbstFaelle.jsx", "faelle.js", "stil.js", "porten.js", "schalter.js"].map((f) => lies(`src/modules/v2/ansicht/selbst/${f}`)).join("\n");
    expect(code).not.toMatch(/<select/i);
    expect(code.replace(/\b1px\b/g, "")).not.toMatch(/\d+(\.\d+)?px\b/);
    expect(code).not.toMatch(/\d\s?h\b["'`]/);
    for (const t of ["Losgeschickt, beantwortet, mit Nachweis geschlossen", "Gezählt werden Fälle, nicht Versuche", "Nur die Geschäftsführung kann einen Bereich stoppen.", "Rückgängig", "Wieder starten", "kein Stopp nötig", "ausgeschlossen", "nicht gemessen"]) expect(code).toContain(t);
    expect(V2S_CSS).not.toMatch(/\.v2s-/);   // aucune classe nouvelle : data- seulement (banc design.klassen)
  });
});

describe("LOT 5 · libellé §10.2 (concept:v2_libellen_1218), chiffres du catalogue réel", () => {
  const VOR = [{ stufe: 3, aktionen: 1483, allein: 2, nach_ja: 1467, bleiben: 1481 }, { stufe: 4, aktionen: 1483, allein: 1469, nach_ja: 0, bleiben: 14 }];
  it("l'entrée du niveau réglé, relue par katalogStand ; jamais le témoin 765/661/104", () => {
    const l = selbstKatalogLibell({ global: 4, vorschau: VOR });
    expect(l).toEqual({ satz: "1469 Aktionen laut Einstellung automatisch", zahl: "14 bleiben bei dir", umfang: "Einstellung, nicht Ergebnis", aktion: "Ausführung ansehen", ton: "neutral" });
    expect(selbstKatalogLibell({ global: 3, vorschau: VOR }).satz).toBe("2 Aktionen laut Einstellung automatisch");
    expect(JSON.stringify(l)).not.toMatch(new RegExp(`\\b(${INVENTAR_1214.allein}|${INVENTAR_1214.bleiben})\\b`));
  });
  it("non lu, niveau inconnu, incohérent → « Einstellung nicht gelesen », sans geste", () => {
    for (const s of [null, { fehler: true }, { global: 4 }, { global: 2, vorschau: VOR }, { global: 4, vorschau: [{ stufe: 4, aktionen: 10, allein: 7, bleiben: 2 }] }])
      expect(selbstKatalogLibell(s)).toMatchObject({ satz: "Einstellung nicht gelesen", aktion: null, ton: "ungemessen" });
  });
  it("clé AUS : l'élément de l'hôte lui-même (même objet) ; AN : la ligne au-dessus, avec « Ausführung ansehen »", () => {
    const el = h("p", null, "Hôte");
    schalterLeserSetzen(() => ({}));
    expect(libellDazu(el, selbstKatalogLibell({ global: 4, vorschau: VOR }), { onAktion: () => {} })).toBe(el);
    schalterLeserSetzen(() => ({ [V2_LIBELLEN]: "an" }));
    const html = r(libellDazu(el, selbstKatalogLibell({ global: 4, vorschau: VOR }), { onAktion: () => {}, ort: "selbst" }));
    expect(html).toContain("1469 Aktionen laut Einstellung automatisch");
    expect(html).toContain("14 bleiben bei dir · Einstellung, nicht Ergebnis");
    expect(html).toContain("Ausführung ansehen");
    expect(html).toMatch(/data-ort="selbst"[\s\S]*Hôte/);
  });
  it("le code de l'écran passe par libellDazu, et la liste reçoit le geste", () => {
    const code = lies("src/modules/v2/ansicht/selbst/SelbstFaelle.jsx");
    expect(code).toContain("selbstKatalogLibell(seite), { onAktion: ansehen, ort: \"selbst\" }");
    expect(code).toMatch(/data-tabelle="selbst-faelle" ref=\{listeRef\} tabIndex=\{-1\}/);
  });
});
