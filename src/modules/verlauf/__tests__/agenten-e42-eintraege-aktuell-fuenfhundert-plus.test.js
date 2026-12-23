// ============================================================
//  06.09.2026 · DÉCISION 42 (S18) — « COMPTEUR "Einträge (aktuell)" PLAFONNÉ
//  À 500 : AFFICHE "500+" AU PLAFOND ; LA VALEUR EXACTE RESTE LISIBLE DANS LE
//  JOURNAL COMPLET. »
//
//  LE DÉFAUT SE MESURE, IL NE SE RAISONNE PAS. `lib/verlauf.js` tient une
//  fenêtre vive de 500 entrées : au-delà, ce qui sort part aux archives.
//  La tuile affichait `alle.length`. Ce banc écrit donc VRAIMENT plus de 500
//  entrées dans le journal, relit par la porte de lecture de l'écran
//  (`verlaufListe`), et regarde le chiffre : il s'était figé sur 500 — trois
//  chiffres ronds qu'on lit comme un total, alors que la maison en avait
//  écrit davantage et que la preuve était à côté, dans les archives.
//
//  LE PLAFOND N'EST PAS RECOPIÉ EN L'AIR : il se recompte sur le TEXTE de
//  `lib/verlauf.js`. Le jour où la fenêtre change de taille, c'est ce banc qui
//  le dit — pas la production.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sSet } from "../../../lib/storage.js";
import { EVENTLOG_KEY, logEreignis, verlaufListe, verlaufArchiv, setVerlaufAkteur }
  from "../../../lib/verlauf.js";
import { VERLAUF_FENSTER_MAX, eintraegeAnzeige, fensterVoll } from "../zaehler.js";

const MASTER = { name: "Proprietaire", rolle: "master" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur(MASTER);
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

/** Un journal déjà rempli — écrit à la porte de stockage, pour ne pas passer
 *  500 fois par `sSeriell` (le banc mesure le PLAFOND, pas la vitesse). */
const gefuellt = (n) => Array.from({ length: n }, (_, i) => ({
  id: "P-KETTE-E42-" + i, ts: new Date(Date.UTC(2026, 8, 1, 0, 0, 0, 0) + i * 1000).toISOString(),
  domaene: i % 3 === 0 ? "lohn" : "durchfuehrung", aktion: "schicht_bestaetigt",
  akteur: "Kevin Braun", rolle: "einsatzleiter", ref: null, details: null, demo: true,
}));

// ------------------------------------------------------------
//  ① LE GRAND CHIFFRE — CE QU'IL DIT, ET CE QU'IL NE DIT PLUS.
// ------------------------------------------------------------
describe("décision 42 ① la tuile ne fige plus un nombre qui ment", () => {
  it("fenêtre pleine : « 500+ », jamais « 500 »", () => {
    expect(eintraegeAnzeige(500, true)).toBe("500+");
    expect(eintraegeAnzeige(500, true)).not.toBe("500");
  });

  it("fenêtre à l'aise : le compte exact, tel qu'il était", () => {
    expect(eintraegeAnzeige(499, false)).toBe("499");
    expect(eintraegeAnzeige(0, false)).toBe("0");
    expect(eintraegeAnzeige(1, false)).toBe("1");
  });

  it("un journal de domaine garde son « + » : une part d'une fenêtre pleine "
    + "est un plancher, elle aussi", () => {
    expect(eintraegeAnzeige(320, true)).toBe("320+");
  });

  it("un chiffre illisible ne fabrique ni NaN ni décimale à l'écran", () => {
    expect(eintraegeAnzeige(undefined, false)).toBe("0");
    expect(eintraegeAnzeige(null, true)).toBe("0 · Archiv nicht durchsucht");   // P070-11 : « 0+ » ne se lit pas — zéro reste exact, la réserve en mots
    expect(eintraegeAnzeige("abc", false)).toBe("0");
    expect(eintraegeAnzeige(12.7, false)).toBe("12");
    expect(eintraegeAnzeige(-3, false)).toBe("0");
  });
});

// ------------------------------------------------------------
//  ② LE PLAFOND EST CELUI DE LA MAISON — RECOMPTÉ SUR LA SOURCE.
// ------------------------------------------------------------
const LIB = readFileSync(new URL("../../../lib/verlauf.js", import.meta.url), "utf8");

describe("décision 42 ② la fenêtre vive vaut ce que `lib/verlauf.js` dit", () => {
  it("le nombre de `zaehler.js` est celui d'`EVENTLOG_MAX`", () => {
    const m = LIB.match(/const EVENTLOG_MAX\s*=\s*(\d+)\s*;/);
    expect(m, "la fenêtre vive n'est plus déclarée où ce banc la lit").toBeTruthy();
    expect(VERLAUF_FENSTER_MAX,
      "la fenêtre a changé de taille et le compteur ne le sait pas")
      .toBe(Number(m[1]));
    expect(VERLAUF_FENSTER_MAX).toBe(500);
  });

  it("le drapeau se lève à ras du plafond, pas un cran plus tard", () => {
    expect(fensterVoll(gefuellt(VERLAUF_FENSTER_MAX - 1))).toBe(false);
    expect(fensterVoll(gefuellt(VERLAUF_FENSTER_MAX))).toBe(true);
    expect(fensterVoll(null)).toBe(false);
    expect(fensterVoll([])).toBe(false);
  });
});

// ------------------------------------------------------------
//  ③ LE JOURNAL RÉEL — 500 ENTRÉES ÉCRITES, TROIS DE PLUS, ET LE CHIFFRE.
// ------------------------------------------------------------
describe("décision 42 ③ mesuré sur un journal qui déborde vraiment", () => {
  it("au 503e événement, la fenêtre rend 500 et la tuile dit « 500+ »", async () => {
    await sSet(EVENTLOG_KEY, gefuellt(VERLAUF_FENSTER_MAX));
    for (let i = 0; i < 3; i++) {
      await logEreignis({ domaene: "durchfuehrung", aktion: "ist_akzeptiert",
        akteur: "Kevin Braun", rolle: "einsatzleiter",
        ref: { baustelle: "P-KETTE-E42-" + i }, demo: true });
    }

    const live = await verlaufListe();
    const arch = await verlaufArchiv();
    // 12.10.2026 · n°484 — LA FENÊTRE NE SE FIGE PLUS À 500 PILE, et c'est le
    // prix nommé du correctif : elle s'écrit par tranches de jour et se vide
    // par PAQUETS de cinquante, pour cesser de réécrire cinq cents entrées à
    // chaque acte (mesuré : 19 Mo pour cent actes, avant). Elle flotte donc
    // entre 450 et 500, et ne dépasse JAMAIS sa borne.
    //
    // CE QUE CE CAS GARDE EST INTACT, et c'est le cœur de la décision 42 : ce
    // que la tuile montre est un PLANCHER dès qu'il y a quelque chose derrière,
    // et la valeur exacte reste lisible dans le journal complet.
    expect(live.length, "la fenêtre ne dépasse jamais sa borne").toBeLessThanOrEqual(VERLAUF_FENSTER_MAX);
    expect(live.length, "et pas moins que sa borne moins un paquet").toBeGreaterThan(VERLAUF_FENSTER_MAX - 60);
    expect(arch.length, "ce qui est sorti de la fenêtre est aux archives, pas au néant")
      .toBe(VERLAUF_FENSTER_MAX + 3 - live.length);

    const voll = fensterVoll(live, undefined, arch.length > 0);
    expect(voll, "il y a davantage derrière : le « + » est dû").toBe(true);
    expect(eintraegeAnzeige(live.length, voll),
      "le compteur affiche un plancher, jamais un total").toBe(live.length + "+");

    // « La valeur exacte reste lisible dans le journal complet » : elle est
    // là, entière, dès qu'on déplie les archives — 503, pas 500.
    expect(live.length + arch.length).toBe(VERLAUF_FENSTER_MAX + 3);
  });

  it("sous le plafond, rien ne change : le chiffre exact, sans « + »", async () => {
    await sSet(EVENTLOG_KEY, gefuellt(12));
    const live = await verlaufListe();
    expect(live).toHaveLength(12);
    expect(eintraegeAnzeige(live.length, fensterVoll(live))).toBe("12");
    expect(await verlaufArchiv()).toHaveLength(0);
  });

  it("un journal de DOMAINE sur une fenêtre pleine reste un plancher", async () => {
    await sSet(EVENTLOG_KEY, gefuellt(VERLAUF_FENSTER_MAX));
    const live = await verlaufListe();
    const nurLohn = live.filter((e) => e.domaene === "lohn");
    expect(nurLohn.length).toBeGreaterThan(0);
    expect(nurLohn.length).toBeLessThan(VERLAUF_FENSTER_MAX);
    // le drapeau suit la FENÊTRE, jamais la longueur de ce qu'on affiche
    expect(eintraegeAnzeige(nurLohn.length, fensterVoll(live)))
      .toBe(`${nurLohn.length}+`);
  });
});

// ------------------------------------------------------------
//  ④ CE QUE L'ÉCRAN AFFICHE VRAIMENT.
//     La vue ne montre ses chiffres qu'après deux effets asynchrones ;
//     `renderToStaticMarkup` n'exécute aucun effet. C'est le choix qu'ont
//     déjà fait les bancs voisins de cet écran — lecture de SOURCE.
// ------------------------------------------------------------
const VUE = readFileSync(new URL("../components/VerlaufView.jsx", import.meta.url), "utf8");

describe("décision 42 ④ la tuile passe par cette porte", () => {
  it("le grand chiffre n'est plus `alle.length` nu", () => {
    expect(VUE).toMatch(/import \{[^}]*eintraegeZahl[^}]*\} from "\.\.\/zaehler\.js"/);   // P070-11 : le chiffre (eintraegeZahl) et la réserve (nullVermerk) de la même porte
    expect(VUE).toContain('<div className="kv">{unvollstaendig && !alle.length ? "–" : eintraegeZahl(alle.length, voll)}</div>');
    expect(VUE, "le nombre brut est revenu dans la tuile")
      .not.toContain('<div className="kv">{alle.length}</div>');
  });

  it("le drapeau se prend sur la liste BRUTE, avant le filtre de domaine", () => {
    // `nur(live)` est le filtre de domaine ; le drapeau doit voir `live`.
    // 12.10.2026 · n°484 : il voit AUSSI l'archive, parce que le « + » dit
    // « il y en a davantage derrière » et que la fenêtre, qui se vide par
    // paquets, n'est plus toujours pleine à l'entrée près. La liste qu'il lit
    // reste la BRUTE, et c'est ce que ce cas garde.
    expect(VUE).toContain("setVoll(fensterVoll(live, undefined, (arch || []).length > 0));");
    expect(VUE, "le drapeau lit la liste déjà filtrée — il rate le plafond")
      .not.toContain("fensterVoll(nur(live))");
  });

  it("une Richtigstellung est une entrée de plus : le drapeau se reprend avec elle", () => {
    // §12.3 — la correction n'efface rien, elle AJOUTE. La fenêtre peut donc
    // atteindre son plafond sans rechargement de page.
    const bloc = VUE.slice(VUE.indexOf("const korrigieren"), VUE.indexOf("// Les domaines viennent"));
    expect(bloc).toContain("const [frisch, korrN] = await Promise.all([verlaufListe(null, spN), ");   // rev-verlauf V4 : relue dans la période montrée, avec ses corrections
    expect(bloc, "la tuile repasserait à « 500 » nu après une correction")
      .toContain("setVoll(fensterVoll(frisch, undefined, archiv.length > 0));");
  });

  it("le second compte du même écran ne ment pas non plus", () => {
    // Sous la barre de filtres vit le MÊME nombre : sans filtre, la tuile
    // dirait « 500+ » et cette ligne le nombre nu — deux vérités sur un seul
    // écran. Ce compte-là sort de `quelle` : plancher tant que l'archive
    // n'est pas dépliée, exact dès qu'elle l'est.
    expect(VUE).toContain(
      '<b>{unvollstaendig && !gefiltert.length ? "–" : eintraegeZahl(gefiltert.length, voll && !mitArchiv)}</b>');
    expect(VUE, "le nombre brut est resté sous la barre de filtres")
      .not.toContain("<b>{gefiltert.length}</b>");
  });
});
