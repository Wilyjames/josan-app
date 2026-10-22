// ============================================================
//  A16 · LE MITARBEITER COMPTE SES CONFIRMATIONS
//
//  Le panneau MA (`MaPlan`, src/legacy/App.jsx) montrait l'état de CHAQUE
//  Schicht — le bloc tri-état du module bestaetigung — et, en bas, le nombre
//  de réponses encore dues sur le bouton « Wochenplan bestätigen (3) ».
//  Il ne disait jamais SUR COMBIEN. Un homme à sept Schichten dont trois
//  attendaient lisait « (3) » et ne pouvait pas savoir s'il en avait confirmé
//  quatre ou zéro ; et pour trouver ces trois cartes il faisait défiler la
//  semaine entière.
//
//  Ce banc tient le compteur « n/m » et le filtre « Nur unbestätigte zeigen »
//  du panneau MA. Il tient surtout CE QUI LES ALIMENTE : les deux autorités
//  du module bestaetigung, lues et jamais recopiées.
//
//  ── POURQUOI « unbestätigt » ET NON « offen » ──
//  Le module tient CINQ états (logic.js:248 · bestaetigt · pendeln ·
//  geaendert · abgelehnt · offen). La commande relayée en nommait deux
//  (« bestätigt / pas encore ») : construire deux états aurait rangé un
//  REFUS MOTIVÉ parmi les réponses qui n'ont pas eu lieu. Le compteur
//  compte donc ce qu'il sait compter — le confirmé sur le DÛ — et le filtre
//  porte le nom exact de ce qu'il montre : ce qui n'est pas bestätigt, refus
//  compris (sa carte le dit en ✕, la barre du bas le nomme).
//
//  ── LA FENÊTRE ──
//  Pas de `SRC.slice(i, i+900)` ici (chantier des fenêtres, 17.10) : les
//  corps sont lus par appariement d'accolades depuis la signature, donc
//  insensibles au commentaire ajouté et au code inséré.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const SRC = readFileSync("src/legacy/App.jsx", "utf8");
const I18N = readFileSync("src/i18n.auto.js", "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Le corps d'une fonction nommée, de sa signature à l'accolade qui la ferme.
 *  Aucune des fonctions lues ici ne porte d'accolade dans une chaîne ni dans
 *  un commentaire — l'appariement suffit, et il ne dépend d'aucune longueur. */
function korps(nom) {
  const sig = SRC.indexOf(`function ${nom}(`);
  if (sig < 0) return null;
  // La SEPTIEME forme de la faute des fenetres (22.10) : partir du premier
  // `{` apres la signature, c'est entrer dans le DESTRUCTURING des parametres
  // — `function MaBestZaehler({eins,best})` se refermait aussitot, et le banc
  // concluait que le corps ne contenait ni son `tt()` ni son garde-fou. On
  // franchit donc d'abord la parenthese de la signature.
  let par = 0, debut = -1;
  for (let i = SRC.indexOf("(", sig); i < SRC.length; i++) {
    if (SRC[i] === "(") par++;
    else if (SRC[i] === ")") { par--; if (!par) { debut = SRC.indexOf("{", i); break; } }
  }
  if (debut < 0) return null;
  let p = 0;
  for (let i = debut; i < SRC.length; i++) {
    if (SRC[i] === "{") p++;
    else if (SRC[i] === "}") { p--; if (!p) return SRC.slice(sig, i + 1); }
  }
  return null;
}

/** Une fonction pure de App.jsx, rendue exécutable. Sans cela le banc serait
 *  « vert à vide » : il dirait que les lignes existent, jamais ce qu'elles
 *  calculent. Ces trois-là n'appellent rien d'autre qu'`Array.isArray` et
 *  l'objet `best` qu'on leur passe. */
const PURES = ["maBestZaehlung", "maUnbestaetigteKarten", "maSichtbareKarten"];
function vollzieh(nom) {
  // Les trois corps ensemble : `maSichtbareKarten` APPELLE sa soeur, et une
  // sandbox qui n'en porte qu'une rend un `ReferenceError` que le banc aurait
  // pris pour un defaut de l'ecran.
  const corps = PURES.map((n) => {
    const k = korps(n);
    expect(k, `fonction ${n} absente de App.jsx`).toBeTruthy();
    return k;
  });
  expect(PURES).toContain(nom);
  return new Function(`${corps.join("\n")}; return ${nom};`)();
}

/** Un double de `useBestaetigung` : la SEULE autorité que le panneau lit.
 *  `statusMap` ne porte que les Schichten qui doivent une confirmation —
 *  `wochenStatus` (logic.js:228) y écarte les Einsätze non zählenden. */
const besteht = (paare) => {
  const map = new Map(paare);
  return { statusMap: map, statusVon: (e) => map.get(e.id) || { st: "offen" } };
};

const SEMAINE = [
  { id: "a", tag: 0 }, { id: "b", tag: 1 }, { id: "c", tag: 2 },
  { id: "d", tag: 3 }, { id: "storno", tag: 4 },
];
// quatre dues : deux bestätigt, une offen, une abgelehnt — et une storniert
// que `wochenStatus` n'a jamais mise dans la carte.
const BEST = besteht([
  ["a", { st: "bestaetigt" }], ["b", { st: "bestaetigt" }],
  ["c", { st: "offen" }], ["d", { st: "abgelehnt", grund: "krank" }],
]);

describe("A16 — le compteur du panneau MA", () => {
  it("① compte le confirmé sur le DÛ, pas sur ce que la semaine affiche", () => {
    const z = vollzieh("maBestZaehlung");
    expect(z(SEMAINE, BEST)).toEqual({ n: 2, m: 4 });
  });

  it("② la Schicht stornierte n'entre NI au numérateur NI au dénominateur", () => {
    const z = vollzieh("maBestZaehlung");
    // la storno est dans la liste de l'écran (sa carte s'affiche, grisée) et
    // hors de la carte des statuts : m reste 4 sur cinq cartes.
    expect(z(SEMAINE, BEST).m).toBe(4);
    expect(z(SEMAINE.filter((e) => e.id !== "storno"), BEST)).toEqual({ n: 2, m: 4 });
  });

  it("③ un refus motivé est DÛ et n'est pas confirmé", () => {
    const z = vollzieh("maBestZaehlung");
    const sansRefus = besteht([["a", { st: "bestaetigt" }], ["b", { st: "bestaetigt" }],
      ["c", { st: "offen" }]]);
    expect(z(SEMAINE, sansRefus)).toEqual({ n: 2, m: 3 });
  });

  it("④ semaine sans aucune Schicht due : aucun « 0/0 » à l'écran", () => {
    const z = vollzieh("maBestZaehlung");
    expect(z([{ id: "storno", tag: 4 }], besteht([]))).toEqual({ n: 0, m: 0 });
    expect(z([], besteht([]))).toEqual({ n: 0, m: 0 });
    expect(z(null, besteht([]))).toEqual({ n: 0, m: 0 });
    // et le composant se retire plutôt que d'afficher le vide.
    expect(korps("MaBestZaehler")).toMatch(/if\(!m\)return null/);
  });

  it("⑤ tout confirmé : n atteint m", () => {
    const z = vollzieh("maBestZaehlung");
    const tout = besteht(["a", "b", "c", "d"].map((id) => [id, { st: "bestaetigt" }]));
    expect(z(SEMAINE, tout)).toEqual({ n: 4, m: 4 });
  });
});

describe("A16 — le filtre « Nur unbestätigte zeigen »", () => {
  it("⑥ ne garde que les cartes dues et non bestätigt — geändert et pendeln compris", () => {
    const f = vollzieh("maUnbestaetigteKarten");
    const m5 = besteht([["a", { st: "bestaetigt" }], ["b", { st: "pendeln" }],
      ["c", { st: "geaendert" }], ["d", { st: "abgelehnt" }]]);
    expect(f(SEMAINE, m5).map((e) => e.id)).toEqual(["b", "c", "d"]);
  });

  it("⑦ la Schicht stornierte ne se présente jamais comme en attente", () => {
    const f = vollzieh("maUnbestaetigteKarten");
    expect(f(SEMAINE, BEST).map((e) => e.id)).toEqual(["c", "d"]);
  });

  it("⑧ filtre éteint : la semaine entière, carte storno comprise", () => {
    const s = vollzieh("maSichtbareKarten");
    expect(s(SEMAINE, BEST, false)).toBe(SEMAINE);
  });

  it("⑨ le filtre ne referme jamais la semaine sur elle-même", () => {
    // la dernière confirmation vide la liste filtrée, et le bouton qui
    // rouvrirait tout disparaît avec elle (n<m) : sans repli, plan vide.
    const s = vollzieh("maSichtbareKarten");
    const tout = besteht(["a", "b", "c", "d"].map((id) => [id, { st: "bestaetigt" }]));
    expect(s(SEMAINE, tout, true)).toBe(SEMAINE);
    expect(s(SEMAINE, BEST, true).map((e) => e.id)).toEqual(["c", "d"]);
  });
});

describe("A16 — la liste n'est pas recopiée", () => {
  it("⑩ les trois fonctions lisent les deux autorités du module", () => {
    for (const nom of ["maBestZaehlung", "maUnbestaetigteKarten"]) {
      const k = korps(nom);
      expect(k, `${nom} doit demander à statusMap qui doit une confirmation`)
        .toMatch(/best\.statusMap\.has\(e\.id\)/);
    }
    expect(korps("maBestZaehlung")).toMatch(/best\.statusVon\(e\)/);
  });

  it("⑪ aucune des trois ne réécrit la règle « cette Schicht compte-t-elle »", () => {
    // `zaehlende` (logic.js:253) est la seule à dire `wirk.zaehlt || unbestaetigt`.
    // Un deuxième calcul de la même règle divergerait au premier motif ajouté
    // — la faute que ce journal traque depuis le n°97.
    for (const nom of ["maBestZaehlung", "maUnbestaetigteKarten", "maSichtbareKarten"]) {
      const k = korps(nom);
      expect(k, `${nom} recopie la règle de zaehlende`).not.toMatch(/wirk\s*\.\s*zaehlt/);
      expect(k, `${nom} recopie la règle de zaehlende`).not.toMatch(/\.unbestaetigt\b/);
      expect(k, `${nom} rebâtit une liste au lieu de lire celle de l'écran`)
        .not.toMatch(/weekEinsaetze|wochenStatus|statusFuer/);
    }
  });

  it("⑫ le compteur est monté dans MaPlan, au-dessus des jours", () => {
    expect(SRC).toMatch(/<MaBestZaehler eins=\{eins\} best=\{best\}/);
    const i = SRC.indexOf("<MaBestZaehler ");
    const j = SRC.indexOf('<div className="mdays">');
    expect(i).toBeGreaterThan(0);
    expect(i).toBeLessThan(j);
  });

  it("⑬ les cartes du jour passent par le filtre, et lui seul", () => {
    expect(SRC).toMatch(/const list=maSichtbareKarten\(eins,best,nurUnbest\)\.filter\(e=>e\.tag===d\)/);
    // une seule écriture du filtre : deux passoires divergeraient (n°636).
    expect(SRC.match(/maSichtbareKarten\(/g)).toHaveLength(2); // la définition + l'appel
  });
});

describe("A16 — les cinq langues", () => {
  const bloc = (l) => {
    const d = I18N.indexOf(`  "${l}": {`);
    const f = I18N.indexOf("\n  }", d);
    return I18N.slice(d, f);
  };
  for (const phrase of ["Schichten bestätigt", "Nur unbestätigte zeigen", "Alle zeigen"]) {
    it(`⑭ « ${phrase} » est traduite dans les cinq langues`, () => {
      for (const l of LANGUES)
        expect(bloc(l), `${l} : clé absente`).toContain(`"${phrase}":`);
    });
  }
  it("⑮ l'écran demande ces phrases à tt(), littéralement", () => {
    const k = korps("MaBestZaehler");
    expect(k).toContain('tt("Schichten bestätigt")');
    expect(k).toContain('tt("Nur unbestätigte zeigen")');
    expect(k).toContain('tt("Alle zeigen")');
  });
});

describe("A16 — LAUF 4 : remplacer, jamais insérer", () => {
  it("⑯ les ajouts sont APRÈS la dernière ligne du fichier cité", () => {
    const lignes = SRC.split("\n");
    const borne = lignes.indexOf("//  A16 · « bestätigt / noch nicht », par Schicht — le compte et le");
    expect(borne, "le bloc A16 doit porter son en-tête").toBeGreaterThan(0);
    // 22537 lignes avant ce lot : le bloc A16 commence après.
    expect(borne).toBeGreaterThan(22536);
  });
});
