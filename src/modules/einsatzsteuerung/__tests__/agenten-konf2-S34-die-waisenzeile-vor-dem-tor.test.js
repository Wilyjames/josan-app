// ============================================================
//  05.09.2026 · S34 (confirmation KONF2, voie 1) — LA WAISENZEILE
//  DEVANT LE BESTÄTIGUNGS-TOR.
//
//  CE QUE LA CONFIRMATION A MESURÉ À L'ÉCRAN, mot pour mot :
//
//    « Lecture VERWALTUNG > Lohn-Monat > Alle Mitarbeiter, septembre 2026
//      (mois actif confirmé par la barre) : la table ne porte QU'1 ligne au
//      total (un Mitarbeiter réel à 0h/0€), le nom du témoin n'apparaît
//      NULLE PART sur la page entière. »
//
//  et la cause, établie par lecture de code au moment du rendu :
//
//    « src/lib/woche.js, BESTAETIGUNG_PFLICHT_AB=2026-08-04 / torBestaetigt()
//      — une Schicht posée après ce Stichtag n'entre dans le calcul du
//      Lohn-Monat (wirk.zaehlt) que CONFIRMÉE via le Bestätigungs-Tor, un
//      geste qui exige une session Mitarbeiter propre. »
//
//  LE MESUREUR A RAISON SUR LE FAIT ET S'ARRÊTE UN CRAN TROP TÔT. Ce n'est
//  pas seulement une précondition de mesure : c'est de l'ARGENT. Le retrait
//  de la fiche ôte à l'homme le MOYEN de confirmer — plus de compte, plus de
//  session. Ses heures gardées mais non confirmées deviennent donc, à la
//  seconde du clic, définitivement muettes : aucune ligne au Lohn-Monat,
//  aucun euro au DATEV, et AUCUN MOT NULLE PART. C'est la famille que la
//  maison nomme depuis le n°110 — « 7:30 h et 135,00 € jamais versés, en
//  silence ».
//
//  CE BANC MESURE LA PORTE, PAS L'ÉCRAN. `austrittOffeneZusagen` compte ce
//  qui part sans promesse ; elle ne paie rien. Ouvrir le tor pour un homme
//  parti ferait compter des Schichten que personne n'a constatées — ce
//  serait inventer de l'argent. Le geste qui reste possible existe déjà :
//  la Bestätigung STELLVERTRETEND de l'Einsatzleitung (motif, canal et nom
//  exigés, bestaetigung/befehle.js). Ce qui manquait n'était pas le geste,
//  c'était de SAVOIR qu'il reste à faire, à la seconde où il devient le
//  seul possible.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { austrittSchichten, austrittOffeneZusagen, leereZeile } from "../logic.js";
import { emptyBlock, weekEinsaetze, setBestaetigungsTor, setDurchfuehrung } from "../../../lib/woche.js";
import { namensSchluessel } from "../../../lib/format.js";
import { mitarbeiterEntfernen, austrittsDatum, verwaisteLohnsaetze } from "../../../lib/stammdaten.js";

const ICI = dirname(fileURLToPath(import.meta.url));
const APP = readFileSync(join(ICI, "..", "..", "..", "legacy", "App.jsx"), "utf8");

// Le témoin de la confirmation KONF2, retiré le 05.09.2026 à l'écran.
const TEMOIN = "P-KETTE-KONF2-V1-S33";
const ID = "p-kette-konf2-v1-s33";
const AUTRE = "P-KETTE-KONF2-V1-MA2";
const STICHTAG = "2026-09-05"; // le jour du geste, lu dans le CSV du Verlauf
/** Le motif que la boîte et le toast emploient — déjà traduit, module Lohn. */
const PHRASE = "Schichten nicht bestätigt — Lohn vorläufig";

/** Une semaine dépliée, un Kasten, une ligne par homme — même fabrique que
 *  le banc S33, `monday` en heure LOCALE (un jour nu passé à `new Date` se
 *  lirait en UTC : c'est exactement la garde de S34 ④). */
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

// KW36 — lundi 31.08 au vendredi 04.09 : CINQ jours travaillés, tous au plus
// tard le jour du départ, tous APRÈS le Stichtag du 04.08 (confirmation due).
const KW36 = () => woche("31.08-06.09.26", "2026-08-31T00:00:00",
  [0, 1, 2, 3, 4].map((tag) => ({ pi: 0, tag, gemeldet: TEMOIN, maId: ID })));
// KW37 — lundi 07.09 : APRÈS le départ, la case se libère (branche S33).
const KW37 = () => woche("07.09-13.09.26", "2026-09-07T00:00:00",
  [{ pi: 0, tag: 0, gemeldet: TEMOIN, maId: ID }]);
// KW31 — lundi 27.07 : AVANT le Stichtag, `Bestand geschützt`.
const KW31 = () => woche("27.07-02.08.26", "2026-07-27T00:00:00",
  [{ pi: 0, tag: 0, gemeldet: TEMOIN, maId: ID }]);

const folgen = (weeks) => austrittSchichten(weeks, { name: TEMOIN, maId: ID, stichtag: STICHTAG });
/** La clé sous laquelle la porte lit une confirmation (`wKey`). */
const cKey = (weekTag) => `${weekTag}_${namensSchluessel(TEMOIN)}`;
/** Les cinq Schichten de KW36, confirmées à la version courante. */
const conf2KW36 = () => ({ [cKey("31.08-06.09.26")]: { schichten:
  Object.fromEntries([0, 1, 2, 3, 4].map((t) => [`b0:t${t}:p0`,
    { st: "bestaetigt", ts: "2026-09-04T18:00:00Z", v: null, snap: null }])) } });
/** Ce que le Lohn-Monat retient : `LohnMonatView` filtre sur `wirk.zaehlt`. */
const zaehlendeVon = (weeks, name) => weeks
  .flatMap((w) => weekEinsaetze(w))
  .filter((e) => e.wirk.zaehlt && e.name === name);

beforeEach(() => { setDurchfuehrung({}); setBestaetigungsTor(null); });
afterEach(() => { setDurchfuehrung({}); setBestaetigungsTor(null); });

describe("S34 · ① la cause du rouge KONF2 : sans promesse, pas de ligne à marquer", () => {
  it("porte armée, aucune confirmation — le Lohn-Monat ne porte AUCUNE ligne du témoin", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const weeks = [KW36(), KW37()];
    // Les six Schichten existent au plan…
    expect(weeks.flatMap((w) => weekEinsaetze(w)).filter((e) => e.name === TEMOIN)).toHaveLength(6);
    // …et pas une seule ne compte : c'est la page vide mesurée à l'écran.
    expect(zaehlendeVon(weeks, TEMOIN)).toHaveLength(0);
    // Elles restent VISIBLES pour être confirmées (le drapeau du n°110) —
    // l'Einsatzleitung a donc encore une prise, et c'est tout le sujet.
    expect(weeks.flatMap((w) => weekEinsaetze(w))
      .filter((e) => e.name === TEMOIN && e.unbestaetigt)).toHaveLength(6);
  });

  it("le marqueur « ausgeschieden » existe au registre — mais il n'a aucune ligne où se poser", () => {
    const sd = { mitarbeiter: [{ id: ID, name: TEMOIN }], loehne: { [ID]: { std: 18.2 } } };
    const sd2 = mitarbeiterEntfernen(sd, 0, STICHTAG);
    // repariert[0] du 34.fix.json : le registre et la date existent…
    expect(austrittsDatum(sd2, TEMOIN)).toBe(STICHTAG);
    // repariert[1] : et le départ n'est PAS un salaire orphelin.
    expect(verwaisteLohnsaetze(sd2)).toEqual([]);
    // …mais la ligne qui devait le porter n'existe pas : rien à lire.
    setBestaetigungsTor({ conf: {}, conf2: {} });
    expect(zaehlendeVon([KW36()], TEMOIN)).toHaveLength(0);
  });
});

describe("S34 · ② la porte compte ce qui part sans promesse", () => {
  it("cinq Schichten gardées et jamais confirmées sont nommées avant le clic", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const weeks = [KW36(), KW37()];
    const f = folgen(weeks);
    expect(f.behalten).toHaveLength(5);   // 31.08 → 04.09, le passé reste
    expect(f.entfernen).toHaveLength(1);  // 07.09, après le départ (S33)
    const offen = austrittOffeneZusagen(weeks, f.behalten);
    expect(offen).toHaveLength(5);
    // Chaque entrée est bien une case GARDÉE : la porte ne fabrique rien.
    for (const o of offen) expect(f.behalten).toContain(o);
    // Et elle nomme le jour, le chantier et le poste — de quoi les inscrire.
    expect(offen.map((o) => o.datum))
      .toEqual(["2026-08-31", "2026-09-01", "2026-09-02", "2026-09-03", "2026-09-04"]);
    expect(offen[0].baustelle).toBe("B-A2-03");
  });

  it("les cases d'un AUTRE homme ne sont jamais comptées au départ de celui-ci", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const w = woche("31.08-06.09.26", "2026-08-31T00:00:00", [
      { pi: 0, tag: 0, gemeldet: TEMOIN, maId: ID },
      { pi: 1, tag: 1, gemeldet: AUTRE, maId: "p-kette-konf2-v1-ma2" },
    ]);
    const f = folgen([w]);
    expect(f.behalten).toHaveLength(1);
    const offen = austrittOffeneZusagen([w], f.behalten);
    expect(offen).toHaveLength(1);
    expect(offen[0].name).toBe(TEMOIN);
  });
});

describe("S34 · ③ ce que la porte NE compte pas", () => {
  it("« Bestand geschützt » (avant le Stichtag du 04.08) n'est pas une promesse manquante", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const weeks = [KW31()];
    const f = folgen(weeks);
    expect(f.behalten).toHaveLength(1);
    // Elle compte déjà — elle n'a jamais eu à être promise.
    expect(zaehlendeVon(weeks, TEMOIN)).toHaveLength(1);
    expect(austrittOffeneZusagen(weeks, f.behalten)).toEqual([]);
  });

  it("une promesse TENUE ne paraît pas, et la ligne orpheline revient avec son marqueur", () => {
    setBestaetigungsTor({ conf: {}, conf2: conf2KW36() });
    const weeks = [KW36()];
    const f = folgen(weeks);
    expect(austrittOffeneZusagen(weeks, f.behalten)).toEqual([]);
    // La ligne du Lohn-Monat existe alors — les cinq jours comptent…
    expect(zaehlendeVon(weeks, TEMOIN)).toHaveLength(5);
    // …et c'est elle que le marqueur du 04.09 vient chercher par le NOM
    // (la fiche n'existe plus : le Lohn-Monat n'a que le nom sous la main).
    const sd2 = mitarbeiterEntfernen({ mitarbeiter: [{ id: ID, name: TEMOIN }] }, 0, STICHTAG);
    expect(austrittsDatum(sd2, zaehlendeVon(weeks, TEMOIN)[0].name)).toBe(STICHTAG);
  });

  it("porte débranchée (ancien monde, banc) — la porte rend une liste vide, jamais une erreur", () => {
    const weeks = [KW36()];
    const f = folgen(weeks);
    expect(austrittOffeneZusagen(weeks, f.behalten)).toEqual([]);
    expect(austrittOffeneZusagen(null, null)).toEqual([]);
    expect(austrittOffeneZusagen(weeks, [])).toEqual([]);
  });

  it("elle ne touche à rien de ce que S33 rendait : `entfernen` et `behalten` sont mot pour mot les mêmes", () => {
    setBestaetigungsTor({ conf: {}, conf2: {} });
    const weeks = [KW36(), KW37(), KW31()];
    const avant = folgen(weeks);
    const copie = JSON.parse(JSON.stringify(avant));
    austrittOffeneZusagen(weeks, avant.behalten);
    expect(avant).toEqual(copie);
  });
});

describe("S34 · ④ l'écran le dit — avant le clic, et après", () => {
  const anker = 'titel:tt("Mitarbeiter entfernen?")';
  const fenster = APP.slice(APP.indexOf(anker), APP.indexOf(anker) + 900);

  it("la boîte du retrait porte le compte des Schichten non confirmées", () => {
    expect(APP.indexOf(anker)).toBeGreaterThan(-1);
    expect(fenster).toContain("${offeneZusagen.length}");
    expect(fenster).toContain(`tt("${PHRASE}")`);
    // Le garde du 04.09 tient : le mot d'irréversibilité reste DANS la
    // fenêtre de 900 signes que lit `agenten-bauD-app-zusage`.
    expect(fenster).toMatch(/unwiderruflich/);
  });

  it("la phrase est un motif DÉJÀ traduit — on n'invente pas une clé pour un compte", () => {
    // Précédent du constructeur B (04.09), cité deux lignes au-dessus dans
    // la boîte elle-même : « on réutilise un motif traduit au lieu d'en
    // inventer un ». Les cinq langues portent celui-ci depuis le module Lohn.
    const auto = readFileSync(join(ICI, "..", "..", "..", "i18n.auto.js"), "utf8");
    expect(auto.split(`"${PHRASE}":`).length - 1).toBe(5);
  });

  it("le compte vient de la porte pure, pas d'une règle recopiée dans l'écran", () => {
    expect(APP).toContain("austrittOffeneZusagen((data&&data.weeks)||[],planFolgen.behalten)");
  });

  it("le toast le redit après le clic — la boîte disparaît, l'argent qu'elle annonce non", () => {
    expect(APP).toMatch(/if\(offeneZusagen\.length\)\s*\n\s*toast\(/);
  });

  it("la ligne de Verlauf `mitarbeiter_entfernt` porte le compte à côté de la date de sortie", () => {
    const i = APP.indexOf('aktion:"mitarbeiter_entfernt"');
    expect(i).toBeGreaterThan(-1);
    const bloc = APP.slice(i, APP.indexOf("});", i) + 3);
    expect(bloc).toContain("austritt:heuteIso()");
    expect(bloc).toContain("unbestaetigt:offeneZusagen.length");
  });
});
