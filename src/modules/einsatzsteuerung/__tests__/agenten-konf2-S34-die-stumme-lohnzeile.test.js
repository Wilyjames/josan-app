// ============================================================
//  06.09.2026 · S34 (CONFIRMATION KONF2, 2e PASSE) — LA LIGNE QUE LE
//  LOHN-MONAT N'ÉCRIVAIT PAS.
//
//  CE QUE LA CONFIRMATION A RENDU, mot pour mot :
//
//    verdikt ROUGE · « repariert[0] orig. — ligne Lohn-Monat + marqueur
//    ausgeschieden » · wo : VERWALTUNG > Lohn-Monat > Alle Mitarbeiter ·
//    gelesen : « table quasi vide, témoin absent (ronde 1 et 2) » — et en
//    ronde 1 : « la table ne porte QU'1 ligne au total ».
//
//  Sur une base de PRODUCTION qui porte 66 Mitarbeiter réels, en septembre
//  2026, le mois où l'on vit.
//
//  LE MESUREUR A RAISON SUR LE FAIT ET L'A RANGÉ COMME UNE PRÉCONDITION DE
//  MESURE. C'EST UN DÉFAUT D'ÉCRAN. `LohnMonatView` (legacy/App.jsx) bâtit sa
//  table sur `all = allEinsaetze(data).filter(e.date && e.wirk.zaehlt)`. Depuis
//  le Stichtag du 04.08 (`BESTAETIGUNG_PFLICHT_AB`), une Schicht non confirmée
//  vaut `NICHT_BESTAETIGT` — `zaehlt:false`. Elle ne fait donc PAS une ligne à
//  0,00 € : elle ne fait AUCUNE LIGNE. Le nom sort de la page entière. La
//  Lohnbuchhaltung voit un mois qui ressemble à un mois vide, alors que des
//  heures existent au plan et attendent une Bestätigung.
//
//  C'EST LE n°188 RESTÉ À MOITIÉ RÉPARÉ. Le n°188 a constaté que la BARRE DES
//  MOIS se construisait sur ce même `wirk.zaehlt` et rendait trois mois
//  inatteignables ; il lui a donné sa propre source (`monatsQuelle`,
//  `geplanteSchicht`). La LISTE DES LIGNES est restée sur le filtre de paie :
//  on atteint le mois, et on n'y lit rien.
//
//  ET C'EST LA CAUSE ENTIÈRE DU ROUGE DE S34. Le marqueur « ausgeschieden
//  JJ.MM.AAAA » du 04.09 se pose SUR UNE LIGNE DE CETTE TABLE. Un homme parti
//  dont les Schichten gardées n'ont jamais été confirmées n'a pas de ligne :
//  le marqueur ne peut pas se lire — ni pour le témoin de la sonde, ni pour un
//  homme réel. Le correctif du 04.09 n'était pas faux ; son support avait été
//  retiré par la porte de confirmation.
//
//  CE BANC MESURE LA PORTE PUIS L'ÉCRAN, ET IL VÉRIFIE SURTOUT CE QUE LA
//  CORRECTION NE FAIT PAS : aucun euro n'entre, ni dans la somme du mois, ni
//  dans le CSV, ni dans le DATEV.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { austrittSchichten, austrittOffeneZusagen, stummeLohnzeilen, leereZeile } from "../logic.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor, setDurchfuehrung } from "../../../lib/woche.js";
import { namensSchluessel } from "../../../lib/format.js";
import { mitarbeiterEntfernen, austrittsDatum } from "../../../lib/stammdaten.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const APP = readFileSync(join(ICI, "..", "..", "..", "legacy", "App.jsx"), "utf8");

const TEMOIN = "P-KETTE-KONF2-V1-S33";
const ID = "p-kette-konf2-v1-s33";
const AUTRE = "P-KETTE-KONF2-V1-MA2";
const AUTRE_ID = "p-kette-konf2-v1-ma2";
const STICHTAG = "2026-09-05";
/** Le motif que la boîte, la puce et le titre de la seconde table emploient —
 *  déjà traduit dans les cinq langues (module Lohn). */
const PHRASE = "Schichten nicht bestätigt — Lohn vorläufig";

/** Même fabrique que le banc `…-vor-dem-tor` : `monday` en heure LOCALE. */
function woche(tag, montag, zellen) {
  const b = { ...emptyBlock(), titles: Array(7).fill("B-A2-03") };
  const zeilen = new Map();
  for (const z of zellen) {
    if (!zeilen.has(z.pi)) zeilen.set(z.pi, leereZeile());
    const zelle = zeilen.get(z.pi).perDay[z.tag];
    zelle.gemeldet = z.gemeldet || "";
    zelle.maId = z.maId || "";
    zelle.funktion = "100 SI";
    b.days[z.tag].uhrzeit = "07:00-15:00";
  }
  b.pers = [...zeilen.keys()].sort((a, c) => a - c).map((k) => zeilen.get(k));
  return { tag, monday: montag, blocks: [b] };
}

// KW36 — 31.08 → 04.09 : cinq jours, tous après le Stichtag du 04.08.
const KW36 = () => woche("31.08-06.09.26", "2026-08-31T00:00:00",
  [0, 1, 2, 3, 4].map((tag) => ({ pi: 0, tag, gemeldet: TEMOIN, maId: ID })));
// KW37 — 07.09 : après le départ (branche S33).
const KW37 = () => woche("07.09-13.09.26", "2026-09-07T00:00:00",
  [{ pi: 0, tag: 0, gemeldet: TEMOIN, maId: ID }]);
// KW31 — 27.07 : AVANT le Stichtag, `Bestand geschützt` : elle COMPTE déjà.
const KW31 = () => woche("27.07-02.08.26", "2026-07-27T00:00:00",
  [{ pi: 0, tag: 0, gemeldet: TEMOIN, maId: ID }]);
// Une semaine à DEUX hommes, pour que le compte ne déborde jamais d'un nom
// sur l'autre — la faute de l'homonyme que ce module traque depuis U0.1.
const KW36_ZWEI = () => woche("31.08-06.09.26", "2026-08-31T00:00:00", [
  ...[0, 1, 2].map((tag) => ({ pi: 0, tag, gemeldet: TEMOIN, maId: ID })),
  ...[0, 1].map((tag) => ({ pi: 1, tag, gemeldet: AUTRE, maId: AUTRE_ID })),
]);

const cKey = (weekTag, nom) => `${weekTag}_${namensSchluessel(nom)}`;
/** Les cinq Schichten de KW36 du témoin, confirmées à la version courante. */
const conf2KW36 = () => ({ [cKey("31.08-06.09.26", TEMOIN)]: { schichten:
  Object.fromEntries([0, 1, 2, 3, 4].map((t) => [`b0:t${t}:p0`,
    { st: "bestaetigt", ts: "2026-09-04T18:00:00Z", v: null, snap: null }])) } });

const einsaetzeVon = (weeks) => weeks.flatMap((w) => weekEinsaetze(w));
/** Ce que la table du HAUT retient : `LohnMonatView` filtre sur `wirk.zaehlt`. */
const zaehlende = (weeks, nom) => einsaetzeVon(weeks).filter((e) => e.wirk.zaehlt && e.name === nom);

beforeEach(() => { setDurchfuehrung({}); setBestaetigungsTor(null); });
afterEach(() => { setDurchfuehrung({}); setBestaetigungsTor(null); });

describe("S34 · ① le ROUGE de la confirmation, reproduit sans navigateur", () => {
  it("porte armée, rien de confirmé : six Schichten au plan, ZÉRO ligne au Lohn-Monat", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const weeks = [KW36(), KW37()];
    expect(einsaetzeVon(weeks).filter((e) => e.name === TEMOIN)).toHaveLength(6);
    // « table quasi vide, témoin absent » — le fait mesuré à l'écran.
    expect(zaehlende(weeks, TEMOIN)).toHaveLength(0);
  });

  it("et le marqueur « ausgeschieden » n'a donc AUCUNE ligne où se lire", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const sd = mitarbeiterEntfernen({ mitarbeiter: [{ id: ID, name: TEMOIN }],
      loehne: { [ID]: { std: 18.2 } } }, 0, STICHTAG);
    // Le registre du 04.09 est intact — ce n'est pas LUI qui manquait.
    expect(austrittsDatum(sd, TEMOIN)).toBe(STICHTAG);
    // Mais la table du haut n'a pas une seule ligne à lui donner.
    expect(zaehlende([KW36()], TEMOIN)).toHaveLength(0);
  });
});

describe("S34 · ② la porte rend le silence LISIBLE — et ne paie rien", () => {
  it("elle nomme l'homme, compte ses Schichten retenues et leurs minutes PLANIFIÉES", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const E = einsaetzeVon([KW36()]);
    const s = stummeLohnzeilen(E);
    expect(s).toHaveLength(1);
    expect(s[0].nom).toBe(TEMOIN);
    expect(s[0].key).toBe(namensSchluessel(TEMOIN));
    expect(s[0].anzahl).toBe(5);
    // 07:00-15:00 = 7:30 nettes ; cinq jours = 2250 minutes. La ligne dit des
    // HEURES, jamais un euro : aucune clé de montant n'existe sur cet objet.
    expect(s[0].net).toBe(2250);
    expect(Object.keys(s[0]).sort()).toEqual(["anzahl", "key", "net", "nom"]);
  });

  it("elle LIT `unbestaetigt`, elle ne re-juge pas la porte (loi du n°97)", () => {
    // Les mêmes Schichten, la porte DÉBRANCHÉE : `weekEinsaetze` ne pose plus
    // le drapeau, la seconde table se tait. Aucune règle recopiée ici.
    setBestaetigungsTor(null);
    expect(stummeLohnzeilen(einsaetzeVon([KW36()]))).toEqual([]);
    // Et le module n'emprunte à `woche.js` QUE le déplieur : ni le Stichtag,
    // ni le juge de la porte n'entrent ici. Un second juge de la même règle
    // est exactement la faute que ce journal traque depuis le n°97.
    const LOGIC = readFileSync(join(ICI, "..", "logic.js"), "utf8");
    const imports = LOGIC.match(/^import[^;]+from "\.\.\/\.\.\/lib\/woche\.js";$/gm) || [];
    expect(imports).toEqual(['import { weekEinsaetze } from "../../lib/woche.js";']);
    // et aucun APPEL au juge, sous aucun nom.
    expect(LOGIC).not.toMatch(/torBestaetigt\s*\(|BESTAETIGUNG_PFLICHT_AB\s*[),]/);
  });

  it("une Schicht CONFIRMÉE n'y paraît pas — elle a déjà sa ligne, et son euro", () => {
    setBestaetigungsTor({ conf: {}, conf2: conf2KW36() });
    const weeks = [KW36()];
    expect(zaehlende(weeks, TEMOIN)).toHaveLength(5);
    expect(stummeLohnzeilen(einsaetzeVon(weeks))).toEqual([]);
  });

  it("« Bestand geschützt » n'y paraît pas non plus — rien n'a jamais été promis", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const weeks = [KW31()];
    // Avant le Stichtag du 04.08 : elle COMPTE, elle n'attend personne.
    expect(zaehlende(weeks, TEMOIN)).toHaveLength(1);
    expect(stummeLohnzeilen(einsaetzeVon(weeks))).toEqual([]);
  });

  it("le compte d'un homme ne déborde JAMAIS sur son voisin", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const s = stummeLohnzeilen(einsaetzeVon([KW36_ZWEI()]));
    expect(s.map((x) => [x.nom, x.anzahl])).toEqual([
      [AUTRE, 2], [TEMOIN, 3],   // trié par nom
    ]);
  });

  it("un mois où tout est confirmé, une liste vide, un `null` : jamais d'erreur", () => {
    expect(stummeLohnzeilen(null)).toEqual([]);
    expect(stummeLohnzeilen([])).toEqual([]);
    expect(stummeLohnzeilen([null, { unbestaetigt: true, name: "  " }])).toEqual([]);
  });

  it("elle ne change rien à ce que S33/S34 rendaient déjà", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const weeks = [KW36(), KW37()];
    const avant = austrittSchichten(weeks, { name: TEMOIN, maId: ID, stichtag: STICHTAG });
    const copie = JSON.parse(JSON.stringify(avant));
    expect(austrittOffeneZusagen(weeks, avant.behalten)).toHaveLength(5);
    stummeLohnzeilen(einsaetzeVon(weeks));
    expect(avant).toEqual(copie);
  });
});

describe("S34 · ③ l'écran porte la seconde table — et le marqueur enfin lisible", () => {
  const anker = "const stumm=useMemo(";
  it("le Lohn-Monat appelle la porte pure sur le mois AFFICHÉ", () => {
    expect(APP).toContain("stummeLohnzeilen(monatsQuelle.filter(e=>monthKey(e.date)===mk))");
    expect(APP).toMatch(/,\s*stummeLohnzeilen\b/);   // l'import
  });

  it("les hommes SANS aucune ligne comptée reçoivent la leur, avec leur compte", () => {
    const i = APP.indexOf(anker);
    expect(i).toBeGreaterThan(-1);
    const bloc = APP.slice(APP.indexOf('t={`LOHN-GRUNDLAGE'), APP.indexOf('n="LO" t={`LOHN-FREIGABE'));
    expect(bloc).toContain("stumm.filter(s=>!rows[s.key]&&passtMa(s.nom))");
    expect(bloc).toContain(`tt("${PHRASE}")`);
    expect(bloc).toContain('{tt("Nicht bestätigt")}');
  });

  it("et c'est LÀ que « ausgeschieden » se lit enfin — même source qu'au 04.09", () => {
    const bloc = APP.slice(APP.indexOf('t={`LOHN-GRUNDLAGE'), APP.indexOf('n="LO" t={`LOHN-FREIGABE'));
    expect(bloc).toContain("const ausDatumS=austrittsDatum(sd,s.nom)");
    expect(bloc).toContain('{tt("ausgeschieden")} {berlinDatum(ausDatumS)}');
  });

  it("un homme qui a des DEUX porte sa puce sur la ligne du haut : son Brutto est incomplet", () => {
    const bloc = APP.slice(APP.indexOf('t={`LOHN-GRUNDLAGE'), APP.indexOf('n="LO" t={`LOHN-FREIGABE'));
    expect(bloc).toContain("{stummJe[n]&&<span");
    expect(bloc).toContain("{stummJe[n].anzahl}");
  });

  it("« Keine Einsätze in diesem Monat » ne se dit plus quand le mois en a", () => {
    expect(APP).toContain('{!list.length&&!stumm.length&&<Empty>{tt("Keine Einsätze in diesem Monat.")}</Empty>}');
  });
});

describe("S34 · ④ CE QUE LA CORRECTION NE FAIT PAS — aucun euro n'entre", () => {
  const bloc = () => APP.slice(APP.indexOf('t={`LOHN-GRUNDLAGE'), APP.indexOf('n="LO" t={`LOHN-FREIGABE'));

  it("la seconde table n'affiche AUCUN montant : trois tirets à la place", () => {
    const i = bloc().indexOf('<td className="r">{s.anzahl}</td>');
    expect(i).toBeGreaterThan(-1);
    const ligne = bloc().slice(i, bloc().indexOf("</tr>", i));
    expect(ligne).toContain('<td className="r">–</td><td className="r">–</td><td className="r">–</td>');
    expect(ligne, "aucun euro ne se calcule ici").not.toMatch(/euro\(|lohnVoll|rateFor|satzHerkunft/);
  });

  it("elle n'entre ni dans `rows`, ni dans la Summe du mois", () => {
    // `rows` se construit sur `list`, qui se construit sur `all` (wirk.zaehlt) ;
    // `tot` se construit sur `rows`. `stumm` n'apparaît dans aucun des trois.
    // 01.10.2026 · L'UPDATE 10 A DÉMÉNAGÉ L'AGRÉGAT, ET LA GARDE AVEC LUI. La
    // carte et le total ne se composent plus dans l'écran : ils sont LUS sur
    // l'agrégateur unique du module. Épingler l'ancien `reduce` ne garderait
    // donc plus rien. Ce qui compte n'a pas changé d'un mot : la ligne muette
    // n'entre ni dans ce qui est agrégé, ni dans ce qui est additionné.
    expect(APP, "la carte est LUE, plus composée ici").toContain("const rows=einheit.karte;");
    expect(APP, "le total est LU, plus recomposé ici").toContain("const tot=einheit.tot;");
    expect(APP, "l'ancienne seconde addition ne revient pas")
      .not.toContain("const tot=Object.values(rows).reduce(");
    // DEUX ENDROITS ÉTROITS, et pas le bloc entre les deux : la ligne muette se
    // CALCULE bien dans cet écran, pour être affichée à part, et elle vit entre
    // ces deux lignes. Ce qu'il faut garder est qu'elle n'entre ni dans ce qui
    // est agrégé, ni dans l'appel de l'agrégateur.
    const ligneListe = APP.slice(APP.indexOf("const list=all.filter(e=>monthKey(e.date)===mk")).split("\n")[0];
    expect(ligneListe, "la liste agrégée se retrouve").toContain("nurOk");
    expect(ligneListe, "la ligne muette n'entre pas dans la liste agrégée").not.toContain("stumm");
    const appel = APP.slice(APP.indexOf("const einheit=useMemo(()=>lohnMonatEinheitlich({"),
      APP.indexOf("const rows=einheit.karte;"));
    expect(appel.length, "l'appel de l'agrégateur se retrouve").toBeGreaterThan(80);
    expect(appel, "la ligne muette n'entre pas dans l'appel de l'agrégateur")
      .not.toContain("stumm");
  });

  it("ni dans le CSV, ni dans le DATEV — le fichier du Steuerberater ne bouge pas", () => {
    const csvBloc = APP.slice(APP.indexOf("const csv=async()=>{const vm=await vermerkFuerExport();"),
      APP.indexOf("const csv=async()=>{const vm=await vermerkFuerExport();") + 4000);
    expect(csvBloc).not.toContain("stumm");
    expect(csvBloc).toContain("Object.entries(rows).sort(");
  });

  it("aucune clé neuve : les trois libellés employés sont déjà dans les cinq langues", () => {
    const auto = readFileSync(join(ICI, "..", "..", "..", "i18n.auto.js"), "utf8");
    for (const k of [PHRASE, "Nicht bestätigt", "ausgeschieden"])
      expect(auto.split(`"${k}":`).length - 1, `${k} : cinq langues attendues`).toBe(5);
  });
});

describe("S34 · ⑤ la boîte du retrait dit son compte SANS CONDITION", () => {
  const anker = 'titel:tt("Mitarbeiter entfernen?")';
  const fenster = APP.slice(APP.indexOf(anker), APP.indexOf(anker) + 900);

  it("les deux comptes sont une PAIRE — ce qui part du plan, ce qui reste sans promesse", () => {
    expect(APP.indexOf(anker)).toBeGreaterThan(-1);
    expect(fenster).toContain('${planFolgen.entfernen.length} ${tt("geplante Schicht(en) betroffen")}');
    expect(fenster).toContain(`\${offeneZusagen.length} \${tt("${PHRASE}")}`);
    // Le ternaire faisait DISPARAÎTRE la ligne à zéro : la confirmation a
    // ouvert la boîte quatre fois sans jamais pouvoir lire la phrase.
    expect(fenster, "la ligne ne doit plus être conditionnelle")
      .not.toMatch(/offeneZusagen\.length\?/);
    // Le garde du 04.09 tient : le mot d'irréversibilité reste dans les 900.
    expect(fenster).toMatch(/unwiderruflich/);
  });

  it("le toast, lui, reste conditionnel — et c'est la TRACE qui porte le compte toujours", () => {
    expect(APP).toMatch(/if\(offeneZusagen\.length\)\s*\n\s*toast\(/);
    const i = APP.indexOf('aktion:"mitarbeiter_entfernt"');
    expect(i).toBeGreaterThan(-1);
    const trace = APP.slice(i, APP.indexOf("});", i) + 3);
    expect(trace).toContain("austritt:heuteIso()");
    expect(trace).toContain("unbestaetigt:offeneZusagen.length");
  });
});
