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
import { LN_ZONEN, SEG_ZONE, LN_SEGS_HEUTE, LN_SEGS_NEU, LN_NEU_LABEL, segAn, zielSeg, LN_ZONE_START, zoneVonSeg, zoneSegs, zoneStartSeg, kopfZahlen, zuPruefenFile,
  dateiIds, belegIds, nachBaustelle, lnStrukturAn, lnStrukturSetzen, LN_STRUKTUR_SCHALTER } from "../lnStruktur.js";
import { lnZielReiter } from "../lnBereiche.js";
import { lmvQuelle } from "./_ln-struktur-a.js";
import { dossierInWoche as _inWoche, gleicheMenge as _gleich, ohneDateien as _ohne, zuPruefenFile as _file } from "../lnStruktur.js";

const lies = (f) => readFileSync(join(process.cwd(), f), "utf8");
afterEach(() => lnStrukturSetzen(null));

describe("① chaque onglet d'aujourd'hui a une zone", () => {
  it("les six zones, dans l'ordre ; Zu prüfen d'abord", () => {
    expect(LN_ZONEN.map((z) => z.id)).toEqual(["pruefen", "ausgabe", "fehlend", "abrechnung", "woche", "archiv"]);   // 25.12.2026 (Chef) : « Ausgabe · Rückgabe » de nouveau une entrée
    expect(LN_ZONEN.map((z) => z.titel)).toEqual(["Zu prüfen", "Ausgabe · Rückgabe", "Fehlend", "Abrechnung", "Woche", "Archiv"]);
    expect(LN_ZONE_START).toBe("pruefen");
  });
  it("les onglets lus dans le code de la vue = l'inventaire ; chacun a exactement UNE zone", () => {
    const src = lmvQuelle();
    const imCode = new Set([...src.matchAll(/setSeg\("([a-z]+)"\)|seg === "([a-z]+)"/g)].map((m) => m[1] || m[2]));
    expect([...imCode].sort()).toEqual([...LN_SEGS_HEUTE].sort());
    expect(Object.keys(SEG_ZONE).sort()).toEqual([...LN_SEGS_HEUTE, ...LN_SEGS_NEU].sort());
    const vu = LN_ZONEN.flatMap((z) => z.segs);
    expect(vu.length).toBe(new Set(vu).size);   // aucun sous-onglet dans deux zones
    // chaque onglet d'hier a un sous-onglet sous AN, qui existe dans une zone ; depuis le 25.12. TOUS gardent leur nom (« Nach Tag » et « Ohne LN » sont revenus)
    for (const s of LN_SEGS_HEUTE) expect(vu, s).toContain(segAn(s));
    expect(LN_SEGS_HEUTE.filter((s) => segAn(s) !== s)).toEqual([]);
    expect([segAn("offen"), segAn("zeitraum"), segAn("postfach"), segAn("x")]).toEqual(["offen", "zeitraum", "postfach", "pruefen"]);
    expect([zielSeg("offen"), zielSeg("zeitraum"), zielSeg("postfach"), zielSeg("x")]).toEqual(["pruefen", "fehlend", "postfach", "pruefen"]);   // un LIEN ouvre toujours la file neuve
    expect([zoneSegs("pruefen"), zoneSegs("ausgabe"), zoneSegs("fehlend"), zoneSegs("woche")]).toEqual([["pruefen", "offen", "projekte"], ["ar"], ["fehlend", "zeitraum"], ["praesenz", "lnw"]]);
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
      rgBilanz: { vorschlag: 1, manuell: 1 }, pruefenAnzahl: 5, ausgabe: 2 });
    expect(k).toEqual({ ausgabe: 2, pruefen: 5, pruefenMindestens: false, fehlend: 4, abrechnung: 4, woche: { komplett: 3, gesamt: 7 } });
    // C-2 (a) : une source de la file manque (Postfach non lu) → « au moins »
    expect(kopfZahlen({ pruefenAnzahl: 2, pruefenVollstaendig: false }).pruefenMindestens).toBe(true);
    expect(kopfZahlen({ bilanz: { zuPruefen: 9 } }).pruefen).toBe(9);
    expect(kopfZahlen({ bilanz: { zuPruefen: -1, ohneRe: "3" }, boxBilanz: null, rgBilanz: undefined }))
      .toEqual({ ausgabe: 0, pruefen: 0, pruefenMindestens: false, fehlend: 0, abrechnung: 0, woche: { komplett: 0, gesamt: 0 } });
    expect(JSON.stringify(kopfZahlen())).not.toMatch(/€|eur/i);
  });
});

describe("③ la file Zu prüfen : un document une fois", () => {
  const W = "24.08-30.08";
  const tag = (bi, d, extra = {}) => ({ key: `${W}|${bi}|${d}`, bi, d, title: `B${bi}`, lnStatus: "eingereicht", rec: { fileId: `f${bi}${d}` }, ...extra });
  it("cartes eingereicht seulement (+ « akzeptiert » sans rec accepté, revue C-3 ③) ; un jour en double compte une fois", () => {
    const r = zuPruefenFile({ liste: [tag(0, 0), tag(0, 0), tag(0, 1), { ...tag(1, 0), lnStatus: "akzeptiert", rec: { st: "geprueft" } }, { ...tag(1, 1), lnStatus: "angefordert" }] });
    expect(r.karten.map((e) => e.key)).toEqual([`${W}|0|0`, `${W}|0|1`]);
    expect([r.anzahl, r.doppelt]).toEqual([2, 1]);
  });
  it("« Neue LN von MA » : retiré seulement s'il porte la MÊME pièce qu'une carte (C-2 d) ; borné à la semaine ouverte (C-2 b)", () => {
    const anfragen = [
      { id: "m:a", box: { key: `${W}|0|box`, tage: [{ key: `${W}|0|0` }], boxRec: { fileId: "f-box" } } },   // même box qu'une carte, AUTRE pièce : reste (d)
      { id: "m:b", box: { key: `${W}|2|box`, tage: [{ key: `${W}|2|0` }], boxRec: { fileId: "f00" } } },     // même pièce qu'une carte : une fois
      { id: "m:c", box: { key: `${W}|3|box`, tage: [{ key: `${W}|3|0` }], fileId: "fx" } },                  // nouveau
      { id: "m:p", box: { key: `${W}|4|box`, tage: [] } },                                                  // papier, sans fichier : reste (id)
      { id: "m:d", box: { key: `${W}|0|box`, tage: [{ key: `${W}|0|0` }] } },                                // sans fichier de box : la pièce de son jour, déjà une carte
      { id: "m:alt", box: { key: "17.08-23.08|1|box", tage: [], boxRec: { fileId: "f-alt" } } },             // autre semaine : compté à part
    ];
    const r = zuPruefenFile({ liste: [tag(0, 0)], maAnfragen: anfragen, woche: W });
    expect(r.anfragen.map((a) => a.id)).toEqual(["m:a", "m:c", "m:p"]);
    expect([r.anzahl, r.doppelt, r.andereWochen]).toEqual([4, 2, 1]);
    // sans semaine : toutes (l'écran passe toujours la sienne)
    expect(zuPruefenFile({ maAnfragen: anfragen }).anfragen).toHaveLength(6);
  });
  it("l'Eingang du Postfach : un dossier dont un fichier est déjà une carte (ou une anfrage) n'apparaît pas ; non ouvert : exclu", () => {
    const dossiers = [
      { id: "d1", dateien: [{ fileId: "f00" }], offen: true },        // même fichier que la carte
      { id: "d2", dateien: [{ fileId: "fx" }], offen: true },         // même fichier que l'anfrage
      { id: "d3", dateien: [{ fileId: "fneu" }], offen: true },       // nouveau
      { id: "d4", dateien: [{ fileId: "fneu" }], offen: true },       // même fichier que d3 : une fois
      { id: "d5", dateien: [{ fileId: "fzu" }], offen: false },       // accepté / archivé : pas à décider
      { id: "d6", offen: true },                                      // papier, sans fichier : compté (par son id)
      { id: "d6", offen: true },                                      // le même dossier lu deux fois : une fois (C-2 c)
    ];
    const r = zuPruefenFile({ liste: [tag(0, 0)], maAnfragen: [{ id: "m:c", box: { key: `${W}|3|box`, tage: [], fileId: "fx" } }],
      dossiers, offen: (d) => d.offen });
    expect(r.dossiers.map((d) => d.id)).toEqual(["d3", "d6"]);
    expect(r.anzahl).toBe(4);
    expect(r.doppelt).toBe(4);
    const alle = [...r.karten.flatMap(belegIds), ...r.anfragen.flatMap((a) => dateiIds(a.box)), ...r.dossiers.flatMap(belegIds)];
    expect(alle.length).toBe(new Set(alle).size);   // chaque fichier une fois dans la file
  });
  it("fichiers d'un rec : dateien[] ou fileId ; vide, illisible : aucun", () => {
    expect(dateiIds({ rec: { dateien: [{ fileId: "a" }, { fileId: "b" }, { fileId: "a" }] } })).toEqual(["a", "b"]);
    expect(dateiIds({ fileId: " c " })).toEqual(["c"]);
    expect(dateiIds(null)).toEqual([]);
    expect(zuPruefenFile()).toEqual({ karten: [], anfragen: [], dossiers: [], dossiersAndereWochen: [], anzahl: 0, doppelt: 0, andereWochen: 0, postfachAndereWochen: 0 });
    // C-2 (c) : sans fichier, l'id de la pièce (papier, retour signé sans fichier)
    expect(belegIds({ id: "d-9" })).toEqual(["id:d-9"]);
    expect(belegIds({ rec: { lnId: "ln-1" } })).toEqual(["id:ln-1"]);
    expect(belegIds({ id: "d-9", dateien: [{ fileId: "f" }] })).toEqual(["f"]);
    expect(belegIds(null)).toEqual([]);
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

// ============================================================
//  Revue M3 (03.12) des retouches C-2 : ① le Postfach de la semaine ; ④ ensembles stables, Eingang mis en cache.
// ============================================================
describe("revue ① : « Zu prüfen · Woche » — l'Eingang d'une autre semaine est compté à part", () => {
  it("dossierInWoche : même semaine → oui ; autre → non ; sans date → reste visible", () => {
    expect(_inWoche(["2026-W49"], "2026-W49")).toBe(true);
    expect(_inWoche(["2026-W48", "2026-W49"], "2026-W49")).toBe(true);
    expect(_inWoche(["2026-W47"], "2026-W49")).toBe(false);
    expect(_inWoche([], "2026-W49")).toBe(true);
    expect(_inWoche(["2026-W47"], "")).toBe(true);
  });
  it("zuPruefenFile : un dossier d'une autre semaine sort de la file et du compte, postfachAndereWochen +1", () => {
    const d1 = { id: "d1", fileId: "f1", w: "2026-W49" }, d2 = { id: "d2", fileId: "f2", w: "2026-W47" };
    const r = _file({ dossiers: [d1, d2], inWoche: (d) => d.w === "2026-W49" });
    expect(r.dossiers).toEqual([d1]);
    expect(r.anzahl).toBe(1);
    expect(r.postfachAndereWochen).toBe(1);
    expect(_file({ dossiers: [d1, d2] }).postfachAndereWochen).toBe(0);   // sans juge : comme hier
  });
});
describe("revue ④ : le même contenu → le même objet", () => {
  it("gleicheMenge", () => {
    expect(_gleich(new Set(["a", "b"]), new Set(["b", "a"]))).toBe(true);
    expect(_gleich(new Set(["a"]), new Set(["a", "b"]))).toBe(false);
    expect(_gleich(null, new Set())).toBe(false);
  });
  it("ohneDateien : même lecture + ensemble égal (recalculé) → le MÊME objet ; autre ensemble → recalcul", () => {
    const lesung = { dossiers: [{ fileId: "f1" }, { fileId: "f2" }] };
    const a = _ohne(lesung, new Set(["f1"]));
    expect(a.dossiers.map((d) => d.fileId)).toEqual(["f2"]);
    expect(_ohne(lesung, new Set(["f1"]))).toBe(a);
    const b = _ohne(lesung, new Set(["f2"]));
    expect(b).not.toBe(a);
    expect(b.dossiers.map((d) => d.fileId)).toEqual(["f1"]);
    expect(_ohne(lesung, new Set())).toBe(lesung);
  });
});
