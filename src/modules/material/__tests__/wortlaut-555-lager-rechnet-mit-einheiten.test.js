// ============================================================
//  21.10.2026 · Wortlaut 555 · le propriétaire — le Lager calcule avec ses unités,
//  et les noms de matériel qui se ressemblent sont uniformisés.
//
//  « il faut egalement que le laga sache calculer avec les messures..les
//  metres , stuck box usw...pour que le lagariste sache exactement ce qui
//  manque ou ce qui est disponible...Uniformise egalement tout les mot qui
//  se ressemble partout...she scheiben , scheiben unsv, erdungsgarnitur
//  usw..va dans le planung regarde tout ce qui n es pas uniformiser et
//  uniformise... »
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import {
  MATERIAL_STAMMDATEN, materialEngpass, materialPlanStatus, artikelStand,
  baustellenMitMaterialbedarf, geplanteAusgabe,
} from "../logic.js";
import {
  materialSchluessel, artikelZuName, einheitlicherName, einheitFamilie, gleichesMaterial,
  namenVereinheitlichen,
} from "../materialName.js";
import { lagerUebersicht, engpassKurz, engpassDetail } from "../lagerBedarf.js";

const KATALOG = MATERIAL_STAMMDATEN;
const id = (name, artikelId = "") => (artikelZuName(name, KATALOG, artikelId).artikel || {}).id || null;

const MONTAG = "2026-10-26";
const NOW = new Date("2026-10-25T10:00:00");
const tage = (n = 3) => Array.from({ length: 7 }, (_, d) => (d < n ? { uhrzeit: "07:00-15:00", status: "" } : {}));
const kasten = (titel, mat, n = 3) => ({ titles: [titel, "", "", "", "", "", ""], days: tage(n), pers: [], mat });
const woche = (...blocks) => [{ tag: "26.10-01.11.26", monday: MONTAG, blocks }];
const lager = (art, bestand) => ({ ...KATALOG.find((a) => a.id === art), bestand });

describe("① un nom se lit par sa clé, et ne se rattache qu'à UN article", () => {
  it("les écritures de le propriétaire tombent sur la même clé", () => {
    const sh2 = materialSchluessel("SH2 Scheibe");
    for (const n of ["Sh2 Scheiben", "sh2-scheibe", "SH 2 Sheiben", "Sh2 scheiben"]) expect(materialSchluessel(n)).toBe(sh2);
    expect(materialSchluessel("Erdungsgarnituren")).toBe(materialSchluessel("Erdungsgarnitur"));
    expect(materialSchluessel("EG")).toBe(materialSchluessel("Erdungsgarnitur"));
    expect(materialSchluessel("GSM-R")).toBe(materialSchluessel("GMSR"));
    expect(materialSchluessel("El6 Tafel")).toBe(materialSchluessel("EL6 Signal"));
  });
  it("le rattachement au catalogue d'usine", () => {
    expect(id("Sh2 Scheiben")).toBe("std-sh2-scheibe");
    expect(id("SH2 Scheibe (mit Schienenbefestigung)")).toBe("std-sh2-scheibe");
    expect(id("Sh2 scheiben mit Schienenbefestigung")).toBe("std-sh2-scheibe");
    expect(id("Sh2")).toBe("std-sh2-scheibe");
    expect(id("erdungsgarnituren")).toBe("std-erdungsgarnitur");
    expect(id("EG")).toBe("std-erdungsgarnitur");
    expect(id("El6 Tafel mit Befestigung")).toBe("std-el6-signal");
    expect(id("Gleismagnet")).toBe("std-gleismagnet");
    expect(id("Boxen")).toBe("std-box");
  });
  it("JAMAIS DEVINER : deux articles qui répondent, aucun rattachement, les candidats rendus", () => {
    const fa = artikelZuName("FA", KATALOG);
    expect(fa.artikel).toBeNull();
    expect(fa.kandidaten.map((a) => a.id).sort()).toEqual(["std-fa-magnet", "std-fa-normal", "std-fa-weiche"]);
    expect(artikelZuName("Feste Absperrung", KATALOG).artikel).toBeNull();
    expect(artikelZuName("ATWS", KATALOG).kandidaten).toHaveLength(4);
    // « Magnet » n'est pas « FA Magnet » ni « Gleismagnet » : rien.
    expect(id("Magnet")).toBeNull();
    // une syllabe courte ne rattache rien
    expect(id("Sh")).toBeNull();
    expect(id("Lf")).toBeNull();
    // l'exact gagne sur le préfixe : ATWS Zollner n'est pas ATWS Zollner TD
    expect(id("ATWS Zollner")).toBe("std-atws-zollner");
    expect(id("atws zollner td")).toBe("std-atws-zollner-td");
  });
  it("DEUX ARTICLES VOISINS NE SE CONFONDENT JAMAIS (question de SIM5, 21.10) : un mauvais rattachement ne se verrait pas", () => {
    // Les variantes d'un même matériel restent chacune à sa place.
    expect(id("ATWS SE")).toBe("std-atws-se");
    expect(id("ATWS SE TD")).toBe("std-atws-se-td");
    expect(id("FA Magnet")).toBe("std-fa-magnet");
    expect(id("FA Magnete")).toBe("std-fa-magnet");
    expect(id("FA Weichen")).toBe("std-fa-weiche");
    // Un nom plus long que l'article dit des mots que l'article ne porte
    // pas : il peut nommer une variante, il ne se rattache pas.
    expect(id("ATWS Zollner Tandem")).toBeNull();
    expect(id("Erdungsgarnitur komplett")).toBeNull();
    expect(id("EL6 Signal gross")).toBeNull();
    // Des mots voisins ne sont pas le même article.
    expect(id("Signal")).toBeNull();
    expect(id("Signalhorn")).toBeNull();
    expect(id("Lf Signal")).toBeNull();
    expect(id("Gleis Magnet")).toBeNull();
    // Deux articles du Lager qui tombent sur la même clé : aucun des deux,
    // les deux rendus en candidats ; le nom exact, lui, reste à sa place.
    const zwei = [{ id: "k1", name: "Bake" }, { id: "k2", name: "Baken" }];
    expect(artikelZuName("BAKEN", zwei).artikel.id).toBe("k2");
    expect(artikelZuName("bake", zwei).artikel.id).toBe("k1");
    // « Bake. » n'est le nom exact d'aucun des deux, et sa clé est celle des deux.
    const offen = artikelZuName("Bake.", zwei);
    expect(offen.artikel).toBeNull();
    expect(offen.kandidaten.map((a) => a.id).sort()).toEqual(["k1", "k2"]);
    // et l'alerte ne met pas le besoin d'une variante sur sa voisine
    const wk = woche(kasten("Bf T", [{ tag: 0, name: "ATWS Zollner Tandem", menge: "50", einheit: "m" }]));
    const eng = materialEngpass([lager("std-atws-zollner", 500), lager("std-atws-zollner-td", 0)], [], wk, { now: NOW });
    expect(eng).toHaveLength(1);
    expect(eng[0]).toMatchObject({ imBestand: false, name: "ATWS Zollner Tandem" });
  });
  it("l'identifiant posé gagne sur le nom", () => {
    expect(id("FA", "std-fa-magnet")).toBe("std-fa-magnet");
    expect(id("Sh2 Scheiben", "id-inconnu")).toBe("std-sh2-scheibe");
  });
  it("le nom uniforme garde la précision de la ligne, en forme d'écran", () => {
    const sh2 = KATALOG.find((a) => a.id === "std-sh2-scheibe");
    expect(einheitlicherName("Sh2 scheiben MIT SCHIENENBEFESTIGUNG", sh2)).toBe("SH2 Scheibe (mit Schienenbefestigung)");
    expect(einheitlicherName("SH2 Scheibe (mit Schienenbefestigung)", sh2)).toBe("SH2 Scheibe (mit Schienenbefestigung)");
    expect(einheitlicherName("sh2 scheiben", sh2)).toBe("SH2 Scheibe");
    expect(einheitlicherName("Erdungsgarnituren", KATALOG.find((a) => a.id === "std-erdungsgarnitur"))).toBe("Erdungsgarnitur");
    expect(gleichesMaterial("Sh2 Scheiben", "SH2 Scheibe")).toBe(true);
    expect(gleichesMaterial("FA", "FA Normal")).toBe(false);
  });
  it("l'unité par sa famille", () => {
    for (const e of ["m", "Meter", "lfm", "Mtr", "lfd. m"]) expect(einheitFamilie(e)).toBe("meter");
    for (const e of ["Stk", "Stück", "stueck", "St."]) expect(einheitFamilie(e)).toBe("stück");
    for (const e of ["Box", "Boxen"]) expect(einheitFamilie(e)).toBe("box");
    expect(einheitFamilie("")).toBe("");
  });
});

describe("② le Lager calcule dans l'unité de l'article", () => {
  it("Vorhaltung = le plus gros jour, pas la somme : 130 m sur trois jours = 130 m", () => {
    const wk = woche(kasten("Bf Süd", [0, 1, 2].map((tag) => ({ tag, name: "FA Normal", menge: "130", einheit: "m" }))));
    const [e] = materialEngpass([lager("std-fa-normal", 100)], [], wk, { now: NOW });
    expect(e).toMatchObject({ name: "FA Normal", benoetigt: 130, fehlt: 30, einheit: "Meter", einheitKonflikt: false });
    expect(engpassKurz(e)).toBe("fehlt 30 Meter");
    expect(engpassDetail(e)).toBe("🚧 Bf Süd · geplant 130 Meter · verfügbar 100 Meter · fehlt 30 Meter");
  });
  it("« jeden Tag neu » compte chaque jour", () => {
    const wk = woche(kasten("Bf Süd", [0, 1, 2].map((tag) => ({ tag, name: "FA Normal", menge: "130", einheit: "Meter", regel: "taeglich" }))));
    const [e] = materialEngpass([lager("std-fa-normal", 100)], [], wk, { now: NOW });
    expect(e).toMatchObject({ benoetigt: 390, fehlt: 290 });
  });
  it("deux Kästen du même chantier le même jour s'additionnent, même écrits autrement", () => {
    const wk = woche(kasten("Bf Nord", [{ tag: 0, name: "Sh2 Scheiben", menge: "6" }]),
      kasten("Bf Nord", [{ tag: 0, name: "SH2 Scheibe", menge: "4" }]));
    const eng = materialEngpass([lager("std-sh2-scheibe", 8)], [], wk, { now: NOW });
    expect(eng).toHaveLength(1);
    expect(eng[0]).toMatchObject({ name: "SH2 Scheibe", benoetigt: 10, imBestand: true, fehlt: 2, einheit: "Stück" });
    expect(eng[0].planNamen.sort()).toEqual(["SH2 Scheibe", "Sh2 Scheiben"]);
  });
  it("une unité d'une autre famille ne s'additionne pas : le désaccord est nommé", () => {
    const wk = woche(kasten("Bf West", [{ tag: 0, name: "ATWS Zollner", menge: "4", einheit: "Stück" }]));
    const [e] = materialEngpass([lager("std-atws-zollner", 500)], [], wk, { now: NOW });
    expect(e).toMatchObject({ einheitKonflikt: true, benoetigt: 0, fehlt: 0, einheit: "Meter" });
    expect(e.fremd).toEqual([{ einheit: "Stück", menge: 4 }]);
    expect(engpassKurz(e)).toBe("Einheit passt nicht");
    expect(engpassDetail(e)).toContain("Einheit passt nicht: 4 Stück im Plan, Lager führt Meter");
  });
  it("les Box d'un ATWS comptent sur l'article Box", () => {
    const wk = woche(kasten("Bf Ost", [0, 1].map((tag) => ({ tag, name: "ATWS Zollner", menge: "130", einheit: "m", boxen: 4 }))));
    const eng = materialEngpass([lager("std-atws-zollner", 500), lager("std-box", 2)], [], wk, { now: NOW });
    expect(eng).toHaveLength(1);
    expect(eng[0]).toMatchObject({ name: "Box", benoetigt: 4, fehlt: 2, einheit: "Stück" });
  });
  it("un jour storniert ne demande rien (loi du n°182 gardée)", () => {
    const k = kasten("Bf Storno", [{ tag: 0, name: "Erdungsgarnitur", menge: "5" }]);
    k.days[0].status = "Storniert";
    expect(materialEngpass([lager("std-erdungsgarnitur", 0)], [], woche(k), { now: NOW })).toEqual([]);
  });
  it("la vue du Lagerist dit ce qui est disponible, pas seulement ce qui manque", () => {
    const wk = woche(kasten("Bf Süd", [{ tag: 0, name: "FA Normal", menge: "60", einheit: "m" }]),
      kasten("Bf Nord", [{ tag: 1, name: "erdungsgarnituren", menge: "3" }]));
    const inv = [lager("std-fa-normal", 100), lager("std-erdungsgarnitur", 2)];
    const bew = [{ id: "b1", artikelId: "std-fa-normal", typ: "ausgabe", baustelle: "Bf Süd", menge: 20, ts: "2026-10-24T08:00:00" }];
    const verteilt = materialEngpass(inv, bew, wk, { now: NOW, alle: true });
    const { zeilen, ohneArtikel } = lagerUebersicht(verteilt, { stand: (a) => artikelStand(a, bew) });
    expect(ohneArtikel).toEqual([]);
    const fa = zeilen.find((z) => z.artikelId === "std-fa-normal");
    expect(fa).toMatchObject({ einheit: "Meter", imLager: 80, schonDraussen: 20, nochAuszugeben: 40, verfuegbar: 40, fehlt: 0 });
    const eg = zeilen.find((z) => z.artikelId === "std-erdungsgarnitur");
    expect(eg).toMatchObject({ einheit: "Stück", imLager: 2, nochAuszugeben: 3, fehlt: 1, verfuegbar: 0 });
    // celui qui manque passe devant
    expect(zeilen[0].artikelId).toBe("std-erdungsgarnitur");
  });
});

describe("③ les autres lecteurs rattachent comme l'alerte", () => {
  it("une variante d'orthographe n'est plus « nicht im Bestand »", () => {
    expect(materialPlanStatus({ name: "Sh2 Scheiben", menge: "4" }, "Bf", KATALOG, [], []).artikelId).toBe("std-sh2-scheibe");
    expect(materialPlanStatus({ name: "FA", menge: "4" }, "Bf", KATALOG, [], []).status).toBe("nicht im Bestand");
  });
  it("un chantier servi n'est plus compté en besoin ouvert à cause d'une orthographe", () => {
    // Les 4 Scheiben sont sorties pour Bf Nord : plus rien à faire. Avant,
    // « Sh2 Scheiben » restait un nom inconnu et le chantier restait ouvert.
    const wk = woche(kasten("Bf Nord", [{ tag: 0, name: "Sh2 Scheiben", menge: "4" }]));
    const bew = [{ id: "b1", artikelId: "std-sh2-scheibe", typ: "ausgabe", baustelle: "Bf Nord", menge: 4, ts: "2026-10-24T08:00:00" }];
    expect(baustellenMitMaterialbedarf([lager("std-sh2-scheibe", 10)], bew, wk, { now: NOW })).not.toContain("bf nord");
    // sans la sortie, le besoin reste ouvert : c'est le radar qui le dit
    expect(baustellenMitMaterialbedarf([lager("std-sh2-scheibe", 10)], [], wk, { now: NOW })).toContain("bf nord");
  });
  it("la pré-saisie d'Ausgabe trouve la ligne écrite autrement", () => {
    const wk = woche(kasten("Bf Nord", [{ tag: 0, name: "Sh2 Scheiben", menge: "4" }]));
    const g = geplanteAusgabe(KATALOG.find((a) => a.id === "std-sh2-scheibe"), wk, [], NOW);
    expect(g && g.baustelle).toBe("Bf Nord");
  });
});

describe("④ « va dans le planung, uniformise » : un clic humain, jamais en silence", () => {
  const wk = woche(
    kasten("Bf A", [
      { tag: 0, name: "Sh2 Scheiben", menge: "4" },
      { tag: 1, name: "Sh2 Scheiben", menge: "4" },
      { tag: 0, name: "SH2 Scheibe", menge: "2", artikelId: "std-sh2-scheibe" },
      { tag: 0, name: "FA", menge: "100", einheit: "m" },
      { tag: 1, name: "SH2 Scheibe", menge: "1", artikelId: "std-fa-normal" },
      { tag: 2, name: "Kabeltrommel", menge: "1" },
    ]));
  const r = namenVereinheitlichen(wk, KATALOG);
  it("les écritures non uniformes, groupées par article", () => {
    expect(r.gruppen).toHaveLength(1);
    expect(r.gruppen[0]).toMatchObject({ artikelId: "std-sh2-scheibe", von: "Sh2 Scheiben", ziel: "SH2 Scheibe", wochen: ["26.10-01.11.26"] });
    expect(r.gruppen[0].zeilen.map((z) => z.mi)).toEqual([0, 1]);
  });
  it("un nom qui hésite reste ouvert, avec ses candidats", () => {
    expect(r.offen).toHaveLength(1);
    expect(r.offen[0].kandidaten.sort()).toEqual(["FA Magnet", "FA Normal", "FA Weiche"]);
  });
  it("un identifiant qui contredit le nom n'est jamais renommé d'après l'identifiant", () => {
    expect(r.widerspruch).toHaveLength(1);
    expect(r.widerspruch[0]).toMatchObject({ name: "SH2 Scheibe", artikel: "FA Normal", nachName: "SH2 Scheibe" });
  });
});

describe("⑤ ce qui ne change pas : les mouvements et le stock (chapitre 14 de SIM5)", () => {
  // Un article durable, stock initial 10 : sorties 3+1+1+1+1, un retour
  // partiel de 2, puis tous les retours. Le plan, quelle que soit son
  // orthographe, ne bouge pas le stand.
  const art = { id: "d1", name: "SH2 Scheibe", bestand: 10, einheit: "Stück" };
  const aus = [3, 1, 1, 1, 1].map((menge, i) => ({ id: `a${i}`, artikelId: "d1", typ: "ausgabe", baustelle: "Bf C", menge, empfaenger: `MA ${i}`, ts: `2026-10-2${i}T08:00:00` }));
  const teil = { id: "r1", artikelId: "d1", typ: "rueckgabe", baustelle: "Bf C", menge: 2, ts: "2026-10-26T08:00:00" };
  const rest = { id: "r2", artikelId: "d1", typ: "rueckgabe", baustelle: "Bf C", menge: 5, ts: "2026-10-27T08:00:00" };
  it("3, puis 5, puis 10 au Lager ; stock disponible + détenu = 10 à chaque instant", () => {
    for (const [bew, lagerSoll] of [[aus, 3], [[...aus, teil], 5], [[...aus, teil, rest], 10]]) {
      const st = artikelStand(art, bew);
      expect(st.imLager).toBe(lagerSoll);
      const draussen = Object.values(st.jeBaustelle).reduce((s, x) => s + x, 0);
      expect(st.imLager + draussen).toBe(10);
    }
  });
  it("une ligne du plan écrite autrement ne déplace aucun stock", () => {
    const wk = woche(kasten("Bf C", [{ tag: 0, name: "Sh2 Scheiben", menge: "7" }]));
    const vorher = artikelStand(art, aus);
    materialEngpass([art], aus, wk, { now: NOW });
    expect(artikelStand(art, aus)).toEqual(vorher);
  });
});

describe("⑥ l'écran porte la règle, sans insérer une ligne", () => {
  const APP = readFileSync(path.join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");
  it("l'alerte dit l'unité, l'onglet Lager-Abgleich existe, le Kasten se cale", () => {
    expect(APP).toContain("{engpassKurz(e,tt)}");
    expect(APP).toContain("{engpassDetail(e,tt)}");
    expect(APP).toContain('data-anker="mat-volet-abgleich"');
    expect(APP).toContain('{seg==="abgleich"&&<LagerAbgleich mat={mat} weeks={data.weeks} updateWeek={updateWeek} kannSchreiben={kannMaterial}');
    expect(APP).toContain("const a=artikelZuName(v,planMat.inventar).artikel;if(a)m[f]=einheitlicherName(v,a);m.artikelId=a?a.id:\"\";");
  });
  it("le calage du Kasten n'écrit que la ligne du plan, jamais un mouvement", () => {
    const i = APP.indexOf("const a=artikelZuName(v,planMat.inventar).artikel;");
    const zeile = APP.slice(APP.lastIndexOf("\n", i), APP.indexOf("\n", i));
    expect(zeile).not.toMatch(/bewegung|buchen/i);
  });
});

// ============================================================
//  24.10.2026 (relève KW44) — LES NOMS QU'AUCUN ARTICLE NE PORTE SE DISENT.
//  `namenVereinheitlichen` sortait par un `return` muet quand le nom ne
//  répondait à AUCUN article (zéro candidat) : ni `gruppen`, ni `offen`, ni
//  `widerspruch`. L'écran fait pour poser la question ne le montrait donc
//  jamais. C'est le cas des DEUX lignes de matériel COMPOSÉ de la KW44.
// ============================================================
describe("⑥ un nom qu'aucun article ne porte est DIT, pas avalé", () => {
  const wk2 = woche(
    kasten("Bf Z", [
      { tag: 0, name: "Kabeltrommel", menge: "1" },
      { tag: 1, name: "Kabeltrommel", menge: "1" },
      { tag: 2, name: "2 x Sh2 Scheiben + 1 x El6 Tafel", menge: "1" },
      { tag: 3, name: "SH2 Scheibe", menge: "2", artikelId: "std-sh2-scheibe" },
    ]));
  const r2 = namenVereinheitlichen(wk2, KATALOG);
  it("les deux écritures sans article sont rendues, avec leurs lignes comptées", () => {
    expect(r2.unbekannt.map((u) => u.name).sort())
      .toEqual(["2 x Sh2 Scheiben + 1 x El6 Tafel", "Kabeltrommel"]);
    const trommel = r2.unbekannt.find((u) => u.name === "Kabeltrommel");
    expect(trommel.zeilen).toHaveLength(2);
    expect(trommel.kandidaten).toEqual([]);
  });
  it("la ligne COMPOSÉE est là : sa clé est plus longue que celle de chaque article, préfixe d'aucun", () => {
    expect(r2.unbekannt.some((u) => u.name === "2 x Sh2 Scheiben + 1 x El6 Tafel")).toBe(true);
  });
  it("ce qui est juste n'y entre pas, et `offen` garde son sens (une HÉSITATION, avec candidats)", () => {
    expect(r2.unbekannt.some((u) => u.name === "SH2 Scheibe")).toBe(false);
    expect(r2.offen).toEqual([]);
  });
});
