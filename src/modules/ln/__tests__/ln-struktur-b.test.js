// ============================================================
//  M9 (03.12) LN-STRUKTUR B — l'inventaire et les règles pures de la nouvelle structure (lnStruktur.js ; clé
//  ln:struktur_1203, AUS). DONNÉES INVENTÉES.
//   ① chaque onglet d'aujourd'hui a UNE zone — la liste se lit dans le CODE de la vue (setSeg / seg === …), pas recopiée :
//      un onglet ajouté demain sans zone rougit ici ; chaque cible de lien (lnZielReiter, recherche, LnKopf) a sa zone
//   ② la tête : quatre chiffres, sur les compteurs que la vue a déjà ; aucun montant
//   ③ la file Zu prüfen : un document UNE fois (jour en double, box de MA déjà en carte, fichier du Postfach déjà en carte),
//      les dossiers non ouverts exclus ; le compte de la tête = la file
//   ④ la paie : lnStruktur.js ne lit ni taux, ni montant, ni Zeiterfassung
//   ⑤ la clé : AUS par défaut
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { LN_ZONEN, SEG_ZONE, LN_SEGS_HEUTE, LN_SEGS_NEU, LN_NEU_LABEL, segAn, LN_ZONE_START, zoneVonSeg, zoneSegs, zoneStartSeg, kopfZahlen, zuPruefenFile,
  dateiIds, nachBaustelle, lnStrukturAn, lnStrukturSetzen, LN_STRUKTUR_SCHALTER } from "../lnStruktur.js";
import { lnZielReiter } from "../lnBereiche.js";
import { lmvQuelle } from "./_ln-struktur-a.js";

const lies = (f) => readFileSync(join(process.cwd(), f), "utf8");
afterEach(() => lnStrukturSetzen(null));

describe("① chaque onglet d'aujourd'hui a une zone", () => {
  it("les cinq zones, dans l'ordre ; Zu prüfen d'abord", () => {
    expect(LN_ZONEN.map((z) => z.id)).toEqual(["pruefen", "fehlend", "abrechnung", "woche", "archiv"]);
    expect(LN_ZONEN.map((z) => z.titel)).toEqual(["Zu prüfen", "Fehlend", "Abrechnung", "Woche", "Archiv"]);
    expect(LN_ZONE_START).toBe("pruefen");
  });
  it("les onglets lus dans le code de la vue = l'inventaire ; chacun a exactement UNE zone", () => {
    const src = lmvQuelle();
    const imCode = new Set([...src.matchAll(/setSeg\("([a-z]+)"\)|seg === "([a-z]+)"/g)].map((m) => m[1] || m[2]));
    expect([...imCode].sort()).toEqual([...LN_SEGS_HEUTE].sort());
    expect(Object.keys(SEG_ZONE).sort()).toEqual([...LN_SEGS_HEUTE, ...LN_SEGS_NEU].sort());
    const vu = LN_ZONEN.flatMap((z) => z.segs);
    expect(vu.length).toBe(new Set(vu).size);   // aucun sous-onglet dans deux zones
    // chaque onglet d'hier a un sous-onglet sous AN, qui existe dans une zone ; seuls « offen » et « zeitraum » changent de nom
    for (const s of LN_SEGS_HEUTE) expect(vu, s).toContain(segAn(s));
    expect(LN_SEGS_HEUTE.filter((s) => segAn(s) !== s)).toEqual(["zeitraum", "offen"]);
    expect([segAn("offen"), segAn("zeitraum"), segAn("postfach"), segAn("x")]).toEqual(["pruefen", "fehlend", "postfach", "pruefen"]);
    expect(Object.keys(LN_NEU_LABEL).sort()).toEqual([...LN_SEGS_NEU].sort());
  });
  it("les cibles de lien d'aujourd'hui mènent à une zone : lnZielReiter, la recherche, LnKopf", () => {
    const da = { dossier: true, klassisch: true, postfach: true, zeitraum: true };
    for (const u of ["dossier", "klassisch", "postfach", "zeitraum", "vorbereitung", "", undefined]) {
      const seg = lnZielReiter({ unteransicht: u }, da);
      expect(SEG_ZONE[seg], `${u} → ${seg}`).toBeTruthy();
    }
    expect(zoneVonSeg(lnZielReiter({ key: "24.08-30.08|0|1" }, da))).toBe("pruefen");   // la cloche d'un jour
    expect(zoneVonSeg("postfach")).toBe("archiv");
    expect(zoneVonSeg("zeitraum")).toBe("fehlend");
    for (const datei of ["src/modules/ln/sucheQuellen.js", "src/modules/ln/components/LnKopf.jsx"])
      for (const m of lies(datei).matchAll(/seg: "([a-z]+)"/g)) expect(SEG_ZONE[m[1]], `${datei} : ${m[1]}`).toBeTruthy();
    expect(zoneVonSeg("inconnu")).toBe("pruefen");
  });
  it("sous-onglets d'une zone : filtrés par ce qui existe ; l'entrée d'une zone", () => {
    expect(zoneSegs("archiv", (s) => s !== "dossier" && s !== "klassisch")).toEqual(["postfach", "dateien", "verlauf", "qualitaet", "entscheidungen", "kanal"]);
    expect(zoneStartSeg("fehlend")).toBe("fehlend");
    expect(zoneStartSeg("abrechnung")).toBe("re");
    expect(zoneStartSeg("woche")).toBe("praesenz");
    expect(zoneSegs("x")).toEqual([]);
  });
});

describe("② la tête : quatre chiffres", () => {
  it("sur les compteurs de la vue ; la file prime pour Zu prüfen ; rien de négatif ni de texte", () => {
    const k = kopfZahlen({ bilanz: { zuPruefen: 9, ohneRe: 2, komplett: 3, gesamt: 7 }, boxBilanz: { ohneLn: 4 },
      rgBilanz: { vorschlag: 1, manuell: 1 }, pruefenAnzahl: 5 });
    expect(k).toEqual({ pruefen: 5, fehlend: 4, abrechnung: 4, woche: { komplett: 3, gesamt: 7 } });
    expect(kopfZahlen({ bilanz: { zuPruefen: 9 } }).pruefen).toBe(9);
    expect(kopfZahlen({ bilanz: { zuPruefen: -1, ohneRe: "3" }, boxBilanz: null, rgBilanz: undefined }))
      .toEqual({ pruefen: 0, fehlend: 0, abrechnung: 0, woche: { komplett: 0, gesamt: 0 } });
    expect(JSON.stringify(kopfZahlen())).not.toMatch(/€|eur/i);
  });
});

describe("③ la file Zu prüfen : un document une fois", () => {
  const W = "24.08-30.08";
  const tag = (bi, d, extra = {}) => ({ key: `${W}|${bi}|${d}`, bi, d, title: `B${bi}`, lnStatus: "eingereicht", rec: { fileId: `f${bi}${d}` }, ...extra });
  it("cartes eingereicht seulement ; un jour en double compte une fois", () => {
    const r = zuPruefenFile({ liste: [tag(0, 0), tag(0, 0), tag(0, 1), { ...tag(1, 0), lnStatus: "akzeptiert" }, { ...tag(1, 1), lnStatus: "angefordert" }] });
    expect(r.karten.map((e) => e.key)).toEqual([`${W}|0|0`, `${W}|0|1`]);
    expect([r.anzahl, r.doppelt]).toEqual([2, 1]);
  });
  it("« Neue LN von MA » : la box dont un jour est déjà une carte (ou le même fichier) n'apparaît pas une 2e fois", () => {
    const anfragen = [
      { id: "m:a", box: { key: `${W}|0|box`, tage: [{ key: `${W}|0|0` }] } },                 // déjà en carte (même box)
      { id: "m:b", box: { key: `${W}|2|box`, tage: [{ key: `${W}|2|0` }], fileId: "f00" } },   // même fichier qu'une carte
      { id: "m:c", box: { key: `${W}|3|box`, tage: [{ key: `${W}|3|0` }], fileId: "fx" } },    // nouveau
    ];
    const r = zuPruefenFile({ liste: [tag(0, 0)], maAnfragen: anfragen });
    expect(r.anfragen.map((a) => a.id)).toEqual(["m:c"]);
    expect([r.anzahl, r.doppelt]).toEqual([2, 2]);
  });
  it("l'Eingang du Postfach : un dossier dont un fichier est déjà une carte (ou une anfrage) n'apparaît pas ; non ouvert : exclu", () => {
    const dossiers = [
      { id: "d1", dateien: [{ fileId: "f00" }], offen: true },        // même fichier que la carte
      { id: "d2", dateien: [{ fileId: "fx" }], offen: true },         // même fichier que l'anfrage
      { id: "d3", dateien: [{ fileId: "fneu" }], offen: true },       // nouveau
      { id: "d4", dateien: [{ fileId: "fneu" }], offen: true },       // même fichier que d3 : une fois
      { id: "d5", dateien: [{ fileId: "fzu" }], offen: false },       // accepté / archivé : pas à décider
    ];
    const r = zuPruefenFile({ liste: [tag(0, 0)], maAnfragen: [{ id: "m:c", box: { key: `${W}|3|box`, tage: [], fileId: "fx" } }],
      dossiers, offen: (d) => d.offen });
    expect(r.dossiers.map((d) => d.id)).toEqual(["d3"]);
    expect(r.anzahl).toBe(3);
    expect(r.doppelt).toBe(3);
    const alle = [...r.karten.flatMap(dateiIds), ...r.anfragen.flatMap((a) => dateiIds(a.box)), ...r.dossiers.flatMap(dateiIds)];
    expect(alle.length).toBe(new Set(alle).size);   // chaque fichier une fois dans la file
  });
  it("fichiers d'un rec : dateien[] ou fileId ; vide, illisible : aucun", () => {
    expect(dateiIds({ rec: { dateien: [{ fileId: "a" }, { fileId: "b" }, { fileId: "a" }] } })).toEqual(["a", "b"]);
    expect(dateiIds({ fileId: " c " })).toEqual(["c"]);
    expect(dateiIds(null)).toEqual([]);
    expect(zuPruefenFile()).toEqual({ karten: [], anfragen: [], dossiers: [], anzahl: 0, doppelt: 0 });
  });
  it("groupée Baustelle → jour, l'ordre gardé", () => {
    const g = nachBaustelle([tag(1, 2), tag(0, 0), tag(1, 0)]);
    expect(g.map((x) => [x.titel, x.eintraege.map((e) => e.d)])).toEqual([["B1", [2, 0]], ["B0", [0]]]);
  });
});

describe("④ la paie", () => {
  it("lnStruktur.js : aucun taux, montant ou Zeiterfassung ; aucun import de lohn, zeitbefund, zeiterfassung", () => {
    const s = lies("src/modules/ln/lnStruktur.js").replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
    expect(s).not.toMatch(/€|betrag|stundensatz|stundenlohn|lohnsatz|zeiterfassung|zeitbefund|\bkosten\b|preis/i);
    expect(s).not.toMatch(/from "[^"]*(lohn|zeitbefund|zeiterfassung|abwesenheit)[^"]*"/);
  });
});

describe("⑤ la clé", () => {
  it("ln:struktur_1203, AUS par défaut ; forçable par un banc", () => {
    expect(LN_STRUKTUR_SCHALTER).toBe("ln:struktur_1203");
    expect(lnStrukturAn()).toBe(false);
    lnStrukturSetzen(true); expect(lnStrukturAn()).toBe(true);
    lnStrukturSetzen(null); expect(lnStrukturAn()).toBe(false);
  });
});
