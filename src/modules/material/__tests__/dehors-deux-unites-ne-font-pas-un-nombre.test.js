// ============================================================
//  11.11.2026 · REVUE DU MODULE (M1.c-material) — LA DOCTRINE S169-4/6
//  N'AVAIT JAMAIS ATTEINT LE PREMIER ÉCRAN DU MATÉRIEL.
//
//  BUGS-947 · S169-4/6 : « des unités mélangées ne font pas un nombre ».
//  `schichtBilanz` l'applique (et depuis ce matin jusqu'à `offen`). Mais la
//  QR-Zentrale, l'écran que le Materialwirt ouvre en premier, additionnait
//  les quantités de TOUS les articles dehors — `verfolgungKennzahlen.
//  mengeDraussen` — et PRÉSENTAIT la somme signée du mot « Stück », à trois
//  endroits de la même page :
//
//    · la tuile  : « 77 · Stück draußen gesamt » (verfolgungKpis.js) ;
//    · l'anneau  : « 77 Stück draußen » (le Kennzahl du Kopf) ;
//    · la phrase : « 4 Artikelarten draußen · 77 Stück · 2 Baustellen ».
//
//  MESURÉ le 11.11 sur le banc d'écran du module (monde de banc : un article
//  au mètre parmi des Stück) : 20 Stück + 50 m + 7 Rollen s'affichaient
//  « 77 Stück ». Personne n'a jamais compté 77 pièces ; le mot « Stück », lui,
//  en fait un fait. Même famille, par Baustelle, dans « Material je Baustelle »
//  (`mengeOffen`) : « 4 Position(en) offen · 77 ».
//
//  CE QUE LE CORRECTIF FAIT : les sommes brutes ne bougent pas
//  (`mengeDraussen`, `mengeOffen` restent lisibles pour qui enquête) ; ce qui
//  change est ce que l'écran PRÉSENTE. Les quantités se regroupent par FAMILLE
//  d'unité (`mengenJeEinheit`, même autorité que le plan et le radar) et chaque
//  unité se dit pour elle-même. Le mot « Stück » ne reste que là où il est vrai.
//
//  DONNÉES INVENTÉES. Aucun droit touché, aucun fichier à jeton touché.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mengenJeEinheit, verfolgungKennzahlen } from "../logic.js";
import { mengeKachel, verfolgungKpiKacheln, MENGE_STUECK } from "../verfolgungKpis.js";
import { baustellenGruppen } from "../baustellenSicht.js";

const JETZT = new Date("2026-11-11T09:00:00.000Z");
const INV = [
  { id: "a-kegel", name: "Leitkegel", kategorie: "absperrung", einheit: "Stück", bestand: 100 },
  { id: "a-kabel", name: "Erdungskabel", kategorie: "atws", einheit: "lfm", bestand: 500 },
  { id: "a-rolle", name: "Absperrband", kategorie: "absperrung", einheit: "Rollen", bestand: 40 },
];
const aus = (id, artikelId, menge, baustelle, ts = "2026-11-10T07:00:00.000Z") =>
  ({ id, typ: "ausgabe", artikelId, menge, baustelle, ts, wer: "N. Lager", empfaenger: "J. Weber" });

// ① la règle elle-même : une famille, un mot, et rien d'additionné à travers
describe("① mengenJeEinheit — chaque unité pour elle-même", () => {
  it("20 Stück, 50 m et 7 Rollen font TROIS parts, la plus grande d'abord", () => {
    const t = mengenJeEinheit([
      { artikelId: "a-kegel", menge: 20 }, { artikelId: "a-kabel", menge: 50 }, { artikelId: "a-rolle", menge: 7 },
    ], INV);
    expect(t.map((x) => [x.einheit, x.menge])).toEqual([["Meter", 50], ["Stück", 20], ["Rolle", 7]]);
  });
  it("« Stk », « Stück » et « pcs » sont UNE unité ; « m » et « lfm » aussi", () => {
    const t = mengenJeEinheit([
      { einheit: "Stk", menge: 2 }, { einheit: "Stück", menge: 3 }, { einheit: "pcs", menge: 1 },
      { einheit: "m", menge: 4 }, { einheit: "lfm", menge: 6 },
    ]);
    expect(t.map((x) => [x.einheit, x.menge])).toEqual([["Meter", 10], ["Stück", 6]]);
  });
  it("sans unité écrite, c'est « Stück » — comme le catalogue", () => {
    expect(mengenJeEinheit([{ artikelId: "inconnu", menge: 5 }], INV)).toEqual([{ familie: "stück", einheit: "Stück", menge: 5 }]);
  });
  it("rien dehors : aucune part (une liste vide ne dit pas zéro pièce)", () => {
    expect(mengenJeEinheit([], INV)).toEqual([]);
  });
});

// ② les chiffres du module : la somme brute reste, les unités s'ajoutent
describe("② verfolgungKennzahlen garde sa somme ET dit les unités", () => {
  const BEW = [aus("b1", "a-kegel", 20, "Bahnhof Nord"), aus("b2", "a-kabel", 50, "Bahnhof Nord"), aus("b3", "a-rolle", 7, "BÜ Wiesloch")];
  it("la matière de l'enquête ne bouge pas : mengeDraussen vaut toujours 77", () => {
    expect(verfolgungKennzahlen(INV, BEW, [], JETZT, []).mengeDraussen).toBe(77);
  });
  it("et les trois unités sont nommées, chacune avec sa quantité", () => {
    const kz = verfolgungKennzahlen(INV, BEW, [], JETZT, []);
    expect(kz.mengenJeEinheit.map((x) => `${x.menge} ${x.einheit}`)).toEqual(["50 Meter", "20 Stück", "7 Rolle"]);
    expect(kz.artikelDraussen).toBe(3);
  });
});

// ③ la tuile : le mot « Stück » seulement là où il est vrai
describe("③ la tuile des quantités ne signe plus un fait inventé", () => {
  it("TROIS unités dehors : aucun nombre seul, le mot « Stück » a disparu du titre", () => {
    const k = mengeKachel({ mengeDraussen: 77, mengenJeEinheit: [
      { familie: "meter", einheit: "Meter", menge: 50 }, { familie: "stück", einheit: "Stück", menge: 20 },
      { familie: "rolle", einheit: "Rolle", menge: 7 }] });
    expect(k.gemischt).toBe(true);
    expect(k.v).toBe("50 Meter · 20 Stück · 7 Rolle");
    expect(String(k.v)).not.toBe("77");
    expect(k.l).not.toMatch(/Stück/);
    expect(k.sub).toMatch(/Mehrere Einheiten/);
  });
  it("une seule unité, mais au mètre : « 50 Meter », pas « 50 Stück »", () => {
    const k = mengeKachel({ mengeDraussen: 50, mengenJeEinheit: [{ familie: "meter", einheit: "Meter", menge: 50 }] });
    expect(k.v).toBe("50 Meter");
    expect(k.l).not.toMatch(/Stück/);
    expect(k.gemischt).toBe(false);
  });
  it("tout en Stück : les mots du 01.11 et le nombre, inchangés", () => {
    const k = mengeKachel({ mengeDraussen: 4, mengenJeEinheit: [{ familie: "stück", einheit: "Stück", menge: 4 }] });
    expect(k.l).toBe(MENGE_STUECK.l);
    expect(k.v).toBe(4);
  });
  it("un appelant qui ne connaît que mengeDraussen garde la tuile d'hier", () => {
    const menge = verfolgungKpiKacheln({ artikelDraussen: 1, mengeDraussen: 4, baustellenMitMaterial: 1, ueberfaellig: 0 }, {})
      .find((x) => x.id === "menge");
    expect([menge.l, menge.v]).toEqual([MENGE_STUECK.l, 4]);
  });
  it("les quatre tuiles restent quatre, et leurs cibles ne bougent pas", () => {
    const k = verfolgungKpiKacheln({ mengeDraussen: 77, mengenJeEinheit: [
      { familie: "meter", einheit: "Meter", menge: 50 }, { familie: "stück", einheit: "Stück", menge: 27 }] }, {});
    expect(k.map((x) => x.id)).toEqual(["artikel", "baustellen", "menge", "ueberfaellig"]);
    expect(k.find((x) => x.id === "menge").sprung).toEqual({ sektion: "rueckgaben-offen", status: null });
  });
});

// ④ la Baustelle : « 4 Position(en) offen · 77 » disait des pièces
describe("④ par Baustelle, chaque unité se dit aussi", () => {
  const BEW = [aus("b1", "a-kegel", 20, "Bahnhof Nord"), aus("b2", "a-kabel", 50, "Bahnhof Nord")];
  it("la somme brute du groupe reste, et les deux unités sont nommées", () => {
    const g = baustellenGruppen({ inventar: INV, bewegungen: BEW, rueckgaben: [], weeks: [], now: JETZT })
      .find((x) => x.baustelle === "Bahnhof Nord");
    expect(g.mengeOffen).toBe(70);
    expect(g.mengenJeEinheit.map((x) => `${x.menge} ${x.einheit}`)).toEqual(["50 Meter", "20 Stück"]);
  });
});

// ⑤ les trois endroits de la page : l'écran lit la même autorité
describe("⑤ l'écran ne compose plus « Stück » sur une somme d'unités", () => {
  const VERF = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
  const BST = readFileSync(new URL("../components/MaterialBaustellen.jsx", import.meta.url), "utf8");
  it("la QR-Zentrale prend sa phrase et son anneau de mengeKachel", () => {
    // les deux fonctions vivent en FIN DE FICHIER (hoistées) : les ancres de ce
    // fichier sont relevées avec leur numéro de ligne par le Gate Sweep.
    expect(VERF).toMatch(/function mengeWortVon\(kz\)[\s\S]*mengeKachel\(kz \|\| \{\}\)/);
    expect(VERF).toMatch(/function mengeRingVon\(kz\)[\s\S]*mengeKachel\(kz \|\| \{\}\)/);
    expect(VERF).toMatch(/satz=\{`\$\{kz\.artikelDraussen \|\| 0\} \$\{tt\("Artikelarten draußen"\)\} · \$\{mengeWortVon\(kz\)\}/);
    expect(VERF).toMatch(/kennzahl=\{mengeRingVon\(kz\)\}/);
    expect(VERF, "la phrase du Kopf ne colle plus « Stück » à la somme des unités")
      .not.toMatch(/Artikelarten draußen"\)\} · \$\{kz\.mengeDraussen/);
    expect(VERF).not.toMatch(/label: "Stück draußen"/);
  });
  it("« Material je Baustelle » prend son chiffre de mengenWort", () => {
    expect(BST).toMatch(/mengenWort\(g\)/);
    const MA = readFileSync(new URL("../components/MaterialMaBereich.jsx", import.meta.url), "utf8");
    expect(MA, "« Mein Material » compte aussi par unité").toMatch(/beiDirKacheln\(mein, inventar, gesamt\)/);
    expect(MA).toMatch(/function beiDirKacheln[\s\S]*mengenJeEinheit\(mein, inventar\)/);
    expect(MA, "plus de « {gesamt} Teile bei dir » en dur").not.toMatch(/<strong>\{gesamt\}<\/strong><span>\{tt\("Teile bei dir"\)\}/);
    // les DEUX cartes du Mitarbeiter (ce qu'il a chez lui, ce qu'on lui remet) disent
    // l'unité quand ce n'est pas « Stück » : « 50 » d'un câble ne dit pas 50 quoi.
    expect((MA.match(/ma-mat-qty">\{(m\.menge|draussen)\}\{einheitWortAuf\(a\)\}/g) || []).length).toBe(2);
    // 11.11 · §17.23 : la RÈGLE (« le mot, sauf pour la pièce ») a quitté cet
    // écran pour `materialName.js` — trois écrans l'écrivaient à la main. Ce
    // que ce banc tient reste le même : l'écran met un mot d'unité à côté du
    // nombre, et ce mot vient de la règle commune, pas d'une copie locale.
    expect(MA).toMatch(/function einheitWortAuf\(artikel\)[\s\S]*einheitZusatz\(artikel\)[\s\S]*return null/);
    expect(MA).not.toMatch(/st\(ü\|u\)ck/);
    const NAMEN = readFileSync(new URL("../materialName.js", import.meta.url), "utf8");
    expect(NAMEN).toMatch(/export function einheitZusatz\(artikel\)[\s\S]*einheitFamilie\(e\) === "stück"/);
    expect(BST, "plus de somme nue derrière « Position(en) offen »").not.toMatch(/Position\(en\) offen"\)\} · \{zahlDe\(g\.mengeOffen\)\}/);
  });
});

// ⑥ 11.11 (revue) — « 5,5 » d'un article AU MÈTRE ne doit plus devenir 55.
//  La maison a tranché le 04.11 (AUD-D09-301/AUD-D10-301) : un champ décimal
//  passe par `ZahlFeld`, parce qu'un `<input>` numérique natif en de-DE avale
//  la virgule sans un mot. J'avais corrigé la feuille d'Ausgabe par QR le matin
//  (M1C-03) ; SIX champs de quantité du module étaient restés natifs, et ce
//  sont ceux des gestes qui BOOKENT : Ausgabe artikelweise, les trois colonnes
//  de la Rückgabe (ok / defekt / fehlt), le Transfer et la Sammel-Rückgabe.
//  Sur un article au mètre, « 5,5 » partait au magasin en 55 — dix fois trop,
//  sans un mot. Les bornes `min`/`max` deviennent des bornes JUGÉES (le champ
//  dit pourquoi) au lieu d'attributs que le navigateur applique en silence.
describe("⑥ les champs de quantité du module lisent la virgule", () => {
  const FICHIERS = ["components/MaterialBaustellen.jsx", "components/MaterialVerfolgung.jsx",
    "components/MaterialMaBereich.jsx", "components/MaterialAktionSheet.jsx", "components/BaustellenQr.jsx"];
  it("plus un seul champ numérique natif dans les écrans du module", () => {
    for (const f of FICHIERS) {
      const src = readFileSync(new URL("../" + f, import.meta.url), "utf8");
      expect(src.match(/type="number"/g), f).toBe(null);
    }
  });
  it("les six champs corrigés sont des ZahlFeld, avec leurs bornes", () => {
    const B = readFileSync(new URL("../components/MaterialBaustellen.jsx", import.meta.url), "utf8");
    const V = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
    expect((B.match(/<ZahlFeld className="inp sm w-menge" min="0" max=\{(z\.imLager|p\.frei)\}/g) || []).length).toBe(4);
    expect(V).toMatch(/<ZahlFeld className="inp w-menge" min="1" max=\{transfer\.max\}/);
    expect(V).toMatch(/<ZahlFeld className="inp sm w-menge" min="1" max=\{z\.gesamt\}/);
    for (const [f, src] of [["MaterialBaustellen", B], ["MaterialVerfolgung", V]])
      expect(src, f + " importe ZahlFeld").toMatch(/import ZahlFeld from "\.\.\/\.\.\/\.\.\/components\/ZahlFeld\.jsx"/);
  });
  it("et ZahlFeld lit bien la virgule comme la maison l'a décidé", async () => {
    const { zahlEingabeLesen } = await import("../../../lib/zahlEingabe.js");
    expect(zahlEingabeLesen("5,5").wert).toBe(5.5);
    expect(zahlEingabeLesen("5.5").wert).toBe(5.5);
  });
});

// ⑦ 11.11 (revue) — L'HEURE QUI PASSE DOIT ÊTRE UNE DÉPENDANCE.
//  BUGS-947 · S174-7 l'a tranché pour le Wächter : « `new Date()` lu DANS le
//  useMemo, dont les dépendances ne nomment que les données » ne se recalcule
//  jamais par le seul effet du temps — le poste du Lager, ouvert toute la
//  journée, ne voit pas un retour devenir überfällig à 14 h. Le correctif
//  n'avait été posé QUE sur la sentinelle : les trois écrans et la source de
//  la Vorschau lisaient encore l'heure dans leur memo.
//  c-material-fix (train 33, n°419) : la cadence est la MINUTE, pas le jour —
//  le seuil des 7 jours garde l'heure de la sortie (preuve ci-dessous).
describe("⑦ les écrans du module ne gèlent plus l'heure", () => {
  it("la règle est pure : la même date tant que la MINUTE ne change pas, l'instant neuf sinon (n°419)", async () => {
    const { jetztNachTick } = await import("../hooks.js");
    const alt = new Date("2026-11-11T09:00:00.000Z");
    expect(jetztNachTick(alt, new Date("2026-11-11T09:00:59.000Z"))).toBe(alt);        // même minute → même référence
    const spaeter = new Date("2026-11-11T17:00:00.000Z");                               // MÊME jour de Berlin, plus tard
    expect(jetztNachTick(alt, spaeter), "c-material-fix : figer au jour gelait le radar jusqu'à minuit").toBe(spaeter);
    const neuf = new Date("2026-11-12T08:00:00.000Z");
    expect(jetztNachTick(alt, neuf)).toBe(neuf);                                        // jour suivant → date neuve
    const mitternacht = new Date("2026-11-11T23:30:00.000Z");                           // 00:30 à Berlin, déjà le 12
    expect(jetztNachTick(alt, mitternacht)).toBe(mitternacht);
  });
  it("PREUVE n°419 : le seuil des 7 jours bascule DANS la journée — une date figée au jour le manquait", async () => {
    const { offeneRueckgaben } = await import("../logic.js");
    const inv = [{ id: "u419", name: "Kegel", einheit: "Stück", bestand: 5 }];
    const bew = [{ id: "b419", artikelId: "u419", typ: "ausgabe", baustelle: "T12-A", menge: 1, ts: "2026-11-04T14:00:00.000Z" }];
    const morgens = offeneRueckgaben(inv, bew, [], new Date("2026-11-11T08:00:00.000Z"), []);  // 09:00 Berlin
    const nachmittags = offeneRueckgaben(inv, bew, [], new Date("2026-11-11T15:00:00.000Z"), []); // 16:00 Berlin
    expect(morgens.filter((r) => r.zuLangeDraussen).length).toBe(0);
    expect(nachmittags.filter((r) => r.zuLangeDraussen).length).toBe(1);
  });
  it("les quatre endroits qui jugent avec l'heure la nomment dans leurs dépendances", () => {
    const V = readFileSync(new URL("../components/MaterialVerfolgung.jsx", import.meta.url), "utf8");
    const B = readFileSync(new URL("../components/MaterialBaustellen.jsx", import.meta.url), "utf8");
    const A = readFileSync(new URL("../components/MaterialAusgabeRueckgabe.jsx", import.meta.url), "utf8");
    const H = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
    for (const [nom, src] of [["MaterialVerfolgung", V], ["MaterialBaustellen", B], ["MaterialAusgabeRueckgabe", A]])
      expect(src, nom + " prend l'heure du crochet").toMatch(/useBerlinJetzt\(\)/);
    expect(B.match(/new Date\(\)/g), "MaterialBaustellen ne lit plus l'heure ailleurs").toBe(null);
    expect(A.match(/new Date\(\)/g), "MaterialAusgabeRueckgabe non plus").toBe(null);
    // MaterialVerfolgung garde UNE lecture de l'heure, l. 161 : elle n'est pas dans un
    // memo d'affichage mais dans l'effet qui VERBUCHE les Übergaben sans réponse depuis
    // 14 jours. Un geste qui écrit ne se déclenche pas sur une horloge : il part quand
    // les données bougent, et la garde « une seule fois par id » tient.
    expect(V.match(/new Date\(\)/g), "une seule, et c'est l'effet du Fehlschlag").toHaveLength(1);
    expect(V).toMatch(/fehlgeschlageneKandidaten\(bewegungen, new Date\(\), 14\)/);
    expect(V).toMatch(/offeneRueckgaben\(inventar, bewegungen, weeks, jetzt, rueckgaben\), \[inventar, bewegungen, weeks, rueckgaben, jetzt\]/);
    expect(V).toMatch(/verfolgungKennzahlen\(inventar, bewegungen, weeks, jetzt, rueckgaben\), \[inventar, bewegungen, weeks, rueckgaben, jetzt\]/);
    expect(B).toMatch(/now: jetzt \}\),\s*\[inventar, bewegungen, rueckgaben, weeks, jetzt\]/);
    expect(A).toMatch(/now: jetzt,\s*\}\)\), \[laedt, mat, weeks, jetzt\]/);
    expect(H, "la source de la Vorschau aussi").toMatch(/rueckgaben: d\.rueckgaben \|\| \[\], jetzt,[\s\S]*\[q\.data, weeks, jetzt\]/);
  });
});
