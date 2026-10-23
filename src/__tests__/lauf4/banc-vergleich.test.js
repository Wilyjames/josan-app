// ============================================================
//  LAUF 4 · LE BANC DU COMPARATEUR (Wortlaut 540, concept §4.3).
//
//  Concept : docs/KONZEPT-VOLLUNTERNEHMENSTEST-LAUF-4-2026-10-11.md, §4.3.
//  scripts/v10/lauf4/vergleich.mjs met côte à côte, pour chaque geste d'un
//  jour, l'oracle (`erwartet`, plus le nombre lu au chemin `orakel` dans le
//  fichier d'oracle), la ligne du banc (BEWEIS-BANC) et la ligne de l'écran
//  (BEWEIS, format du LAUF 2), puis range le geste en PASS, A, B, C, I ou M,
//  ou le laisse OFFEN quand un témoin manque. Un comparateur qui se trompe
//  d'un cran fausse tout le compte rendu : c'est lui qu'on garde ici.
//
//  BANC PUR. Gestes, lignes de banc, lignes d'écran et oracle sont écrits
//  dans ce fichier, synthétiques : aucun monde, aucune app, aucun réseau. La
//  ligne de commande se joue sur un dossier temporaire, nettoyé à la fin.
//
//  CHAQUE FAIT A SON TÉMOIN CONTRAIRE : un banc qui ne sait dire que oui ne
//  dit rien. Chaque classe est donc prouvée avec un cas voisin qui, lui,
//  tombe dans une autre classe (le plus souvent PASS), et chaque classe
//  porte un motif non vide, car c'est le motif que le compte rendu cite.
//
//  CE QUE LE BANC A TROUVÉ dans le comparateur : trois défauts de
//  vergleich.mjs (une virgule seule lue comme 0, un chemin d'oracle trouvé
//  sur le prototype, une ligne de banc sans verdict lue comme un oui). Ils
//  sont corrigés le 11.10.2026 ; leurs cas, marqués « corrigé », les gardent.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, existsSync, statSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { tmpdir } from "node:os";
import { spawnSync } from "node:child_process";
import process from "node:process";
import {
  alsZahl, wertGleich, pfadLesen, zitatLesen, liesJsonl, vergleicheGeste, vergleicheTag, vergleichLaufen, KLASSEN, OFFEN,
} from "../../../scripts/v10/lauf4/vergleich.mjs";
import { ergebnisLesen, motifPasst } from "../../../scripts/v10/lauf4/banc/ergebnis.mjs";
import { liesDrehbuch, RACINE } from "../../../scripts/v10/lauf4/geste-schema.mjs";

const TMP = mkdtempSync(join(tmpdir(), "lauf4-vergleich-"));
afterAll(() => {
  try { rmSync(TMP, { recursive: true, force: true }); } catch { /* le dossier temporaire part avec la machine */ }
});

const SCRIPT = join(RACINE, "scripts", "v10", "lauf4", "vergleich.mjs");

// ------------------------------------------------------------
//  Les données synthétiques
// ------------------------------------------------------------
const TAG = "2026-11-26";
const ID = `${TAG}|lohn|vorschuss-buchen|M01`;
const ID_R = `${TAG}|mitarbeiter|vorschuss-fremd|M02`;
const ID_L = `${TAG}|mitarbeiter|vorschuss-lesen|M01`;
const WAS = "Vorschuss M01";

/** Un oracle synthétique : des nombres à des chemins, un tableau, un null. */
const ORAKEL = {
  vorschuss: { m01: 300, m02: 150 },
  stunden: { m01: 5.5 },
  liste: [{ betrag: 12.5 }, { betrag: 7 }],
};

/** Un geste : la Lohn bucht 300 € de Vorschuss, que l'oracle cite à vorschuss.m01. */
const geste = (extra = {}) => ({
  id: ID, tag: TAG, uhr: `${TAG}T09:00`, quelle: "v3",
  akteur: { profil: "lohn", konto: "p-vt2609-lohn" },
  tor: "vorschussRepository.buchen",
  eingabe: { maId: "m01", betrag: 300 },
  erwartet: { ergebnis: "ok", werte: [{ was: WAS, wert: "300,00 €", orakel: "vorschuss.m01" }] },
  deckt: ["funktion:BE|lohn|vorschuss-buchen"],
  text: "La Lohn bucht un Vorschuss de 300 € pour M01",
  ...extra,
});
/** Un refus attendu sous un mauvais rôle, sans valeur. */
const gesteRefus = (extra = {}) => geste({
  id: ID_R, uhr: `${TAG}T09:30`, akteur: { profil: "mitarbeiter", konto: "p-vt2609-m02" },
  erwartet: { ergebnis: "refus", motif: "mauvais rôle" }, deckt: ["tor:vorschussRepository.buchen"],
  text: "M02 tente de buchen un Vorschuss de M01", ...extra,
});
/** Une lecture (tor null) qui cite l'oracle à stunden.m01. */
const gesteLesen = (extra = {}) => geste({
  id: ID_L, uhr: `${TAG}T10:00`, akteur: { profil: "mitarbeiter", konto: "p-vt2609-m01" }, tor: null,
  lesen: [{ profil: "mitarbeiter", schirm: "antraege", anker: "antrag-zeile", wert: "300,00 €" }],
  erwartet: { ergebnis: "ok", werte: [{ was: "Stunden M01", wert: "5,5 h", orakel: "stunden.m01" }] },
  deckt: ["funktion:BE|mitarbeiter|vorschuss-lesen"], text: "M01 relit ses Stunden", ...extra,
});

/** La ligne du banc, telle que `gesteSpielen` l'écrit (spieler.mjs) : verdict, motif, ergebnis, werte. */
const bancZeile = (extra = {}) => ({
  id: ID, tag: TAG, uhr: `${TAG}T09:00`, quelle: "v3", tor: "vorschussRepository.buchen",
  akteur: { profil: "lohn", konto: "p-vt2609-lohn", drole: "lohn" }, kette: null, glied: null, welt: "MEM",
  verdict: "PASS", motif: null,
  ergebnis: { erwartet: "ok", erhalten: "ok", motif: null, art: "ok", motifErwartet: null, nachlauf: null },
  kontrollen: [], lesen: [],
  werte: [{ was: WAS, soll: "300,00 €", orakel: "vorschuss.m01", wert: 300, ok: true, quelle: "vorschuss", motif: null }],
  dauer_ms: 12, ...extra,
});
const bancRefus = (extra = {}) => bancZeile({
  id: ID_R, uhr: `${TAG}T09:30`, akteur: { profil: "mitarbeiter", konto: "p-vt2609-m02", drole: "mitarbeiter" },
  ergebnis: { erwartet: "refus", erhalten: "refus", motif: "mauvais rôle", art: "refus", motifErwartet: "mauvais rôle", nachlauf: null },
  werte: [], ...extra,
});
const bancLesen = (extra = {}) => bancZeile({
  id: ID_L, uhr: `${TAG}T10:00`, tor: null, akteur: { profil: "mitarbeiter", konto: "p-vt2609-m01", drole: "mitarbeiter" },
  ergebnis: null,
  werte: [{ was: "Stunden M01", soll: "5,5 h", orakel: "stunden.m01", wert: 5.5, ok: true, quelle: "antraege", motif: null }],
  ...extra,
});

/** La ligne de l'écran : format du LAUF 2 (id, statut, grund, lu…) plus ergebnis, basis, werte. */
const ecranZeile = (extra = {}) => ({
  id: ID, tag: TAG, profil_geste: "lohn", spieler: "lohn", rezept: "rz-lohn-vorschuss", familie: "vorschuss",
  text: "La Lohn bucht un Vorschuss de 300 € pour M01", ref: { maId: "m01" }, params: { maId: "m01", betrag: 300 },
  statut: "PASS", grund: "", lu: { gefunden: true, texte: null, zeilen: ["Vorschuss 300,00 € GEBUCHT"], absage: null },
  assertions: [{ ok: true, phrase: `${ID} : PASS` }], exit: 0, dauer_s: 11, zeit: "2026-11-26T09:00:12.000Z",
  ergebnis: "ok", basis: { ergebnis: "ok" }, werte: [{ was: WAS, wert: "300,00 €" }],
  ...extra,
});
const ecranRefus = (extra = {}) => ecranZeile({
  id: ID_R, ergebnis: "refus", basis: { ergebnis: "refus" }, werte: [], ...extra,
});
const ecranLesen = (extra = {}) => ecranZeile({
  id: ID_L, ergebnis: undefined, basis: undefined, werte: [{ was: "Stunden M01", wert: "5,5 h" }], ...extra,
});

/** Les trois témoins d'un geste. `null` dit « pas de ligne » (un Map rend undefined, le comparateur traite les deux). */
const urteil = (g = geste(), b = bancZeile(), e = ecranZeile(), o = ORAKEL) => vergleicheGeste(g, b, e, o);

/** Une classe attendue : la classe, l'état, un motif non vide, et (si dit) un morceau de ce motif. */
function erwarte(z, klasse, muster) {
  expect(z.klasse, z.motif).toBe(klasse);
  expect(z.stand).toBe(klasse === null ? OFFEN : klasse);
  expect(typeof z.motif).toBe("string");
  expect(z.motif.trim().length).toBeGreaterThan(0);
  if (muster) expect(z.motif).toMatch(muster);
  return z;
}

// ------------------------------------------------------------
//  ① Les valeurs
// ------------------------------------------------------------
describe("LAUF 4 · comparateur · les valeurs (alsZahl, wertGleich)", () => {
  it("① alsZahl lit le format allemand, le point décimal, l'unité et le moins typographique", () => {
    expect(alsZahl("300,00 €")).toBe(300);
    expect(alsZahl("1.943,72")).toBe(1943.72);
    expect(alsZahl("1943.72")).toBe(1943.72);
    expect(alsZahl("5,5")).toBe(5.5);
    expect(alsZahl("5,5 h")).toBe(5.5);
    expect(alsZahl("12 Std.")).toBe(12);
    expect(alsZahl("−5,5")).toBe(-5.5);
    expect(alsZahl(300)).toBe(300);
  });

  it("② alsZahl rend null pour tout ce qui n'est pas un nombre (témoin contraire du ①)", () => {
    for (const kein of ["bestätigt", "", "13:00-19:00", "2026-11-26", "100 SI", "EUR", null, undefined, NaN, Infinity, true, {}])
      expect(alsZahl(kein), String(kein)).toBeNull();
  });

  it("③ wertGleich : « 300,00 € » égale 300, « 1.943,72 » égale 1943.72, « 5,5 » égale 5.5", () => {
    expect(wertGleich("300,00 €", 300)).toBe(true);
    expect(wertGleich(300, "300,00 €")).toBe(true);
    expect(wertGleich("1.943,72", 1943.72)).toBe(true);
    expect(wertGleich("1.943,72", "1943.72")).toBe(true);
    expect(wertGleich("5,5", 5.5)).toBe(true);
    expect(wertGleich("5,5 h", "5,50")).toBe(true);
    expect(wertGleich(0, "0,00")).toBe(true);
  });

  it("④ wertGleich : « bestätigt » égale « Bestätigt » (casse, espaces, forme Unicode)", () => {
    expect(wertGleich("bestätigt", "Bestätigt")).toBe(true);
    expect(wertGleich("  Bestätigt ", "bestätigt")).toBe(true);
    expect(wertGleich("Schicht  bestätigt", "schicht bestätigt")).toBe(true);
    expect(wertGleich("bestätigt", "bestätigt")).toBe(true);
  });

  it("⑤ wertGleich : 300 n'égale pas 301, « 300,01 € » n'égale pas 300, un mot n'égale pas un autre", () => {
    expect(wertGleich(300, 301)).toBe(false);
    expect(wertGleich("300,01 €", 300)).toBe(false);
    expect(wertGleich(300, "300,01 €")).toBe(false);
    expect(wertGleich("1.943,72", "1.943,73")).toBe(false);
    expect(wertGleich("5,5", "5,6")).toBe(false);
    expect(wertGleich("bestätigt", "offen")).toBe(false);
    expect(wertGleich("bestätigt", 300)).toBe(false);
  });

  it("⑥ wertGleich : null n'égale que null", () => {
    expect(wertGleich(null, null)).toBe(true);
    for (const autre of [0, "", "0,00", "bestätigt", false, 300]) {
      expect(wertGleich(null, autre), String(autre)).toBe(false);
      expect(wertGleich(autre, null), String(autre)).toBe(false);
    }
  });

  // CORRIGÉ 1 (vergleich.mjs, ligne 68 : `/^[+-]?[\d.,]+$/` accepte une chaîne sans aucun chiffre ;
  // ligne 71 : « , » devient « » puis Number("") vaut 0).
  // Entrée : alsZahl(",") et wertGleich(",", 0).
  // Attendu : null et false (« , » n'est pas un nombre). Obtenu : 0 et true : un écran qui affiche
  // une virgule seule égalerait un montant de 0.
  it("⑦ corrigé : alsZahl(\",\") rend null, pas 0", () => {
    expect(alsZahl(",")).toBeNull();
    expect(wertGleich(",", 0)).toBe(false);
  });
});

// ------------------------------------------------------------
//  ② Le chemin d'oracle
// ------------------------------------------------------------
// ------------------------------------------------------------
//  LA CITATION D'ORACLE : SON DOCUMENT, PUIS SON CHEMIN (12.10.2026)
// ------------------------------------------------------------
//  Le rouge que ce banc n'avait pas : le comparateur passait la citation
//  ENTIÈRE (« orakel.json#lohnJeMonat.2026-11 ») à `pfadLesen`, qui découpe
//  sur [./] et cherchait donc `orakel.orakel`. Trente-deux lignes du Drehbuch
//  accusaient l'oracle d'un manque dont il n'était pas coupable. K3 l'a vu en
//  relisant les 28 VERGLEICH ligne à ligne ; la mesure est refaite ici, et le
//  banc la garde pour que la faute ne revienne pas.
// ------------------------------------------------------------
//  LE MOTIF D'UN REFUS : SA RAISON, ET LES TROUS DE SA CITATION
// ------------------------------------------------------------
//  Deux fautes du 12.10, trouvées en instruisant les 644 « refus attendu pour
//  X, obtenu Y » des 28 jours. Elles ne sont pas de l'app : elles sont du
//  lecteur d'issue, le mien.
describe("LAUF 4 · le motif d'un refus", () => {
  it("① un refus porte son libellé ET la raison que la maison y met", () => {
    // `nichtkonformitaeten.js:896` et `dokument/ablage.js:1986` enveloppent le
    // refus de la garde : le libellé devient générique, la raison précise
    // voyage sous `grund`. Mon lecteur ne prenait que le libellé.
    const r = ergebnisLesen({ refus: { code: "keine_berechtigung",
      text: "Keine Berechtigung für diesen Schritt.",
      grund: "Keine Berechtigung: Rolle „Statistiker“ darf im Bereich „Nichtkonformität abschließen“ nicht schreiben" } }, null);
    expect(r.ergebnis).toBe("refus");
    expect(r.motif).toMatch(/Keine Berechtigung für diesen Schritt\./);
    expect(r.motif).toMatch(/Rolle „Statistiker“ darf im Bereich/);
    // Un geste qui cite l'UNE ou l'AUTRE formulation se reconnaît.
    expect(motifPasst("Keine Berechtigung für diesen Schritt.", r.motif)).toBe(true);
    expect(motifPasst("Rolle „Statistiker“ darf im Bereich „Nichtkonformität abschließen“ nicht schreiben", r.motif)).toBe(true);
  });

  it("② un refus sans raison garde exactement son libellé, sans séparateur en trop", () => {
    const r = ergebnisLesen({ refus: { code: "ohne_titel", text: "Ohne Titel" } }, null);
    expect(r.motif).toBe("Ohne Titel · ohne_titel");
    expect(ergebnisLesen({ refus: "Nur die Chefin" }, null).motif).toBe("Nur die Chefin");
  });

  it("③ un gabarit dans la citation est un TROU, et le reste est pris au mot", () => {
    expect(motifPasst("Büro-Monat {monat} ist bereits geschlossen.",
      "Büro-Monat 2026-10 ist bereits geschlossen.")).toBe(true);
    // Le trou ne dispense de rien d'autre : « bereits » manque, donc non.
    expect(motifPasst("Büro-Monat {monat} ist bereits geschlossen.",
      "Büro-Monat 2026-10 ist geschlossen.")).toBe(false);
  });

  it("④ sans gabarit, la règle d'avant ne bouge pas", () => {
    expect(motifPasst("Grund ist Pflicht", "Ablehnungsgrund ist Pflicht")).toBe(true);
    expect(motifPasst("Keine Berechtigung: Rolle „X“", "Rolle fehlt")).toBe(false);
    expect(motifPasst("/Keine Berechtigung/", "Keine Berechtigung für diesen Schritt.")).toBe(true);
    expect(motifPasst(null, "n'importe quoi")).toBe(true);
  });
});

// ------------------------------------------------------------
//  UNE VALEUR QUE LE BANC N'AVAIT RIEN À CHIFFRER N'EST PAS UN ÉCART
// ------------------------------------------------------------
//  Le second rouge que ce banc n'avait pas, et le plus lourd : mes deux
//  outils se contredisaient. Le joueur écrit `fuerEcran: true` et laisse le
//  geste PASS ; le comparateur lisait `wert: null` et prononçait une classe A.
//  1 307 lignes des 28 jours accusaient une divergence là où aucune valeur
//  n'avait été lue. La classe de ce qui attend un témoin est OFFEN.
describe("LAUF 4 · comparateur · une valeur à relire à l'écran", () => {
  const geste = { id: "g1", tag: "2026-11-26", erwartet: { ergebnis: "ok",
    werte: [{ was: "Schicht M01", wert: "13:00-19:00 · 100 SI" }] } };

  it("① marquée `fuerEcran`, elle laisse le geste OUVERT et nomme ce qui manque", () => {
    const banc = { verdict: "PASS", ergebnis: { erhalten: "ok" },
      werte: [{ was: "Schicht M01", wert: null, fuerEcran: true, ok: true }] };
    const z = vergleicheGeste(geste, banc, undefined, null);
    expect(z.klasse).toBe(null);
    expect(z.stand).toBe(OFFEN);
    expect(z.fehlt).toBe("ecran");
    expect(z.motif).toMatch(/rien à chiffrer pour « Schicht M01 »/);
  });

  it("② NON marquée et absente, elle reste une classe A : le banc devait la lire", () => {
    const banc = { verdict: "PASS", ergebnis: { erhalten: "ok" }, werte: [] };
    expect(vergleicheGeste(geste, banc, undefined, null).klasse).toBe("A");
  });

  it("③ lue et DIFFÉRENTE, elle reste une classe A : c'est le vrai écart", () => {
    const banc = { verdict: "PASS", ergebnis: { erhalten: "ok" },
      werte: [{ was: "Schicht M01", wert: "06:00-12:00 · 100 SI", ok: false }] };
    const z = vergleicheGeste(geste, banc, undefined, null);
    expect(z.klasse).toBe("A");
    expect(z.motif).toMatch(/oracle .*, banc /);
  });

  it("④ `fuerEcran` sur un geste que le banc ne juge PAS vert ne masque rien", () => {
    const banc = { verdict: "FAIL", motif: "contrôle(s) en échec : AUDIT (aucune entrée au journal)",
      ergebnis: { erhalten: "ok" },
      werte: [{ was: "Schicht M01", wert: null, fuerEcran: true, ok: true }] };
    const z = vergleicheGeste(geste, banc, undefined, null);
    expect(z.klasse).toBe("A");
    expect(z.motif).toMatch(/le banc juge le geste FAIL/);
  });
});

describe("LAUF 4 · comparateur · la citation d'oracle", () => {
  it("① le document se sépare du chemin, et seul le chemin se lit dans l'oracle", () => {
    expect(zitatLesen("orakel.json#lohnJeMonat.2026-11"))
      .toEqual({ dokument: "orakel.json", pfad: "lohnJeMonat.2026-11", imOrakel: true });
    // Une citation sans document est un chemin nu : elle vise l'oracle.
    expect(zitatLesen("lohnTotal")).toEqual({ dokument: null, pfad: "lohnTotal", imOrakel: true });
  });

  it("② une citation vers un AUTRE document ne se cherche pas dans l'oracle", () => {
    // Sur les 65 citations du Drehbuch, une nomme le Gate Sweep : couper
    // aveuglément avant le « # » ferait lire « summe.rot » DANS l'oracle, et
    // l'accuserait d'un manque une seconde fois.
    const z = zitatLesen("src/diagnose/gate-sweep.json#summe.rot");
    expect(z.dokument).toBe("src/diagnose/gate-sweep.json");
    expect(z.pfad).toBe("summe.rot");
    expect(z.imOrakel).toBe(false);
  });

  it("③ une citation vide ne vise rien, et ne se lit pas", () => {
    expect(zitatLesen("")).toEqual({ dokument: null, pfad: null, imOrakel: false });
    expect(zitatLesen(undefined).imOrakel).toBe(false);
    expect(zitatLesen("orakel.json#").pfad).toBe(null);
  });

  it("④ MESURE : le chemin entier ne se lit pas, le chemin seul se lit", () => {
    const o = { lohnJeMonat: { "2026-11": 43605.48 } };
    expect(pfadLesen(o, "orakel.json#lohnJeMonat.2026-11").gefunden).toBe(false);
    expect(pfadLesen(o, zitatLesen("orakel.json#lohnJeMonat.2026-11").pfad))
      .toEqual({ gefunden: true, wert: 43605.48 });
  });
});

// ------------------------------------------------------------
//  UN ORACLE CITÉ MAIS INTROUVABLE NE SE REPLIE PAS EN SILENCE (13.10.2026)
// ------------------------------------------------------------
//  Objection de la coordination, et elle est juste à poser : `orakelWerte`
//  calcule `e.soll = e.orakelGefunden ? e.orakelWert : e.wert`, donc une
//  citation d'oracle qui ne trouve pas son chemin retomberait sur la valeur
//  ÉCRITE À LA MAIN dans le geste. Un repli muet fabrique des PASS qui ne
//  prouvent rien : le geste serait vert contre sa propre attente, et l'oracle
//  n'aurait rien dit. Ces témoins mesurent que le repli N'A PAS LIEU, parce
//  que le jugement refuse d'abord, avec son motif, et qu'il nomme le chemin
//  comme le document.
describe("LAUF 4 · comparateur · l'oracle cité et introuvable", () => {
  const geste = (zitat) => ({ id: "g1", tag: "2026-11-26", erwartet: { ergebnis: "ok",
    werte: [{ was: "Lohn M01", wert: "1 000,00 €", orakel: zitat }] } });
  const bancDaccord = { verdict: "PASS", ergebnis: { erhalten: "ok" },
    werte: [{ was: "Lohn M01", wert: "1 000,00 €", ok: true }] };
  const orakel = { lohnJeMonat: { "2026-11": 43605.48 } };

  it("① le chemin cité manque : classe A motivée, et JAMAIS un vert", () => {
    const z = vergleicheGeste(geste("orakel.json#lohnJeMonat.2026-12"), bancDaccord, undefined, orakel);
    expect(z.klasse).toBe("A");
    expect(z.stand).not.toBe("PASS");
    // Le motif nomme le chemin cherché ET la citation entière, pour qu'on
    // sache si c'est le chemin ou le document qui est en faute.
    expect(z.motif).toMatch(/l'oracle ne porte pas le chemin « lohnJeMonat\.2026-12 »/);
    expect(z.motif).toMatch(/orakel\.json#lohnJeMonat\.2026-12/);
  });

  it("② le chemin cité existe : c'est l'oracle qui fait le soll, pas la valeur écrite", () => {
    // La valeur écrite à la main (1 000,00 €) est FAUSSE contre l'oracle
    // (43 605,48) : le geste doit rougir sur le chiffre de l'oracle, ce qui
    // prouve que le soll vient bien de lui.
    const z = vergleicheGeste(geste("orakel.json#lohnJeMonat.2026-11"), bancDaccord, undefined, orakel);
    expect(z.klasse).toBe("A");
    expect(z.motif).toMatch(/43605\.48/);
  });

  it("③ une citation vers un AUTRE document laisse la valeur écrite faire le soll", () => {
    // Et c'est juste : le Gate Sweep n'est pas l'oracle, le comparateur ne
    // prétend pas l'avoir lu. Le document est écrit dans la preuve pour qu'un
    // relecteur voie d'où vient le soll.
    const z = vergleicheGeste(geste("src/diagnose/gate-sweep.json#summe.rot"), bancDaccord, undefined, orakel);
    expect(z.klasse).toBe(null);
    const w = z.orakel.werte[0];
    expect(w.orakelDokument).toBe("src/diagnose/gate-sweep.json");
    expect(w.orakelGefunden).toBeUndefined();
    // Le soll reste la valeur écrite, et la preuve dit de quel document elle
    // vient : le repli est NOMMÉ, il n'est pas muet.
    expect(w.soll).toBe("1 000,00 €");
  });
});

describe("LAUF 4 · comparateur · pfadLesen", () => {
  const o = { vorschuss: { m01: 300, leer: null }, liste: [{ betrag: 12.5 }, { betrag: 7 }] };

  it("① un chemin à points (ou à barres) lit la valeur, un sous-objet se lit entier", () => {
    expect(pfadLesen(o, "vorschuss.m01")).toEqual({ gefunden: true, wert: 300 });
    expect(pfadLesen(o, "vorschuss/m01")).toEqual({ gefunden: true, wert: 300 });
    expect(pfadLesen(o, "vorschuss")).toEqual({ gefunden: true, wert: o.vorschuss });
  });

  it("② un indice de tableau se lit en crochets ou en point", () => {
    expect(pfadLesen(o, "liste[1].betrag")).toEqual({ gefunden: true, wert: 7 });
    expect(pfadLesen(o, "liste.0.betrag")).toEqual({ gefunden: true, wert: 12.5 });
  });

  it("③ un chemin absent rend gefunden false, quelle que soit la raison de l'absence", () => {
    expect(pfadLesen(o, "vorschuss.m99")).toEqual({ gefunden: false, wert: undefined });
    expect(pfadLesen(o, "stunden.m01").gefunden).toBe(false);
    expect(pfadLesen(o, "vorschuss.m01.x").gefunden).toBe(false);
    expect(pfadLesen(o, "liste[5].betrag").gefunden).toBe(false);
    expect(pfadLesen(o, "").gefunden).toBe(false);
    expect(pfadLesen(o, undefined).gefunden).toBe(false);
    expect(pfadLesen(null, "a").gefunden).toBe(false);
  });

  it("④ un chemin qui porte null est trouvé : l'absence et le null ne se confondent pas", () => {
    expect(pfadLesen(o, "vorschuss.leer")).toEqual({ gefunden: true, wert: null });
    expect(pfadLesen(o, "vorschuss.nulle part").gefunden).toBe(false);
  });

  // CORRIGÉ 2 (vergleich.mjs, ligne 91 : `!(t in o)` lit aussi la chaîne des prototypes).
  // Entrée : pfadLesen({ vorschuss: { m01: 300 } }, "vorschuss.constructor") ou (…, "toString").
  // Attendu : { gefunden: false, wert: undefined } (l'oracle ne porte pas ce chemin, le geste doit
  // tomber en A « chemin absent »). Obtenu : { gefunden: true, wert: [Function: Object] }.
  it("⑤ corrigé : un chemin qui n'existe que sur le prototype n'est pas trouvé", () => {
    const orakel = { vorschuss: { m01: 300 } };
    expect(pfadLesen(orakel, "vorschuss.constructor").gefunden).toBe(false);
    expect(pfadLesen(orakel, "vorschuss.toString").gefunden).toBe(false);
  });
});

// ------------------------------------------------------------
//  ③ Une classe par cas
// ------------------------------------------------------------
describe("LAUF 4 · comparateur · vergleicheGeste, une classe par cas", () => {
  it("① PASS : banc PASS avec ergebnis ok, écran PASS, valeurs égales malgré les formats (300 / « 300,00 € »)", () => {
    const z = erwarte(urteil(), "PASS", /égaux/);
    expect(z.id).toBe(ID);
    expect(z.banc).toMatchObject({ verdict: "PASS", ergebnis: "ok" });
    expect(z.ecran).toMatchObject({ statut: "PASS", ergebnis: "ok" });
    expect(z.orakel.ergebnis).toBe("ok");
    expect(z.orakel.werte[0]).toMatchObject({ was: WAS, orakelGefunden: true, orakelWert: 300, soll: 300 });
    // Le refus attendu, refusé au banc comme à l'écran, est un PASS aussi.
    erwarte(urteil(gesteRefus(), bancRefus(), ecranRefus()), "PASS");
    // Une lecture (tor null, pas d'ergebnis) qui cite l'oracle : PASS.
    erwarte(urteil(gesteLesen(), bancLesen(), ecranLesen()), "PASS");
  });

  it("② A : le banc obtient « refus » là où l'oracle attend « ok » (et l'inverse)", () => {
    // Ligne telle que le joueur du banc l'écrit : FAIL, motif repris du refus.
    const refuse = { erwartet: "ok", erhalten: "refus", motif: "mauvais rôle", art: "refus", motifErwartet: null, nachlauf: null };
    erwarte(urteil(geste(), bancZeile({ verdict: "FAIL", motif: "l'oracle attend « ok »", ergebnis: refuse }), ecranZeile()),
      "A", /attend « ok », le banc obtient « refus » \(mauvais rôle\)/);
    // Le même écart sur un banc qui s'est dit PASS : c'est le comparateur qui le voit.
    erwarte(urteil(geste(), bancZeile({ ergebnis: refuse }), ecranZeile()), "A", /attend « ok », le banc obtient « refus »/);
    // L'inverse : l'oracle attend un refus, le banc accepte.
    erwarte(urteil(gesteRefus(), bancRefus({ ergebnis: { erwartet: "refus", erhalten: "ok", motif: null } }), ecranRefus()),
      "A", /attend « refus », le banc obtient « ok »/);
    // Témoin contraire : ok attendu, ok obtenu.
    erwarte(urteil(), "PASS");
  });

  it("③ A : une valeur du banc diffère de l'oracle cité par `orakel` (301 contre 300)", () => {
    const z = erwarte(urteil(geste(), bancZeile({ werte: [{ was: WAS, wert: 301, ok: false }] }), ecranZeile()),
      "A", /Vorschuss M01/);
    expect(z.motif).toContain("300");
    expect(z.motif).toContain("301");
    // Témoins contraires : 300, « 300,00 € » (même montant, autre format) passent ; 300,01 € non.
    erwarte(urteil(geste(), bancZeile({ werte: [{ was: WAS, wert: 300 }] })), "PASS");
    erwarte(urteil(geste(), bancZeile({ werte: [{ was: WAS, wert: "300,00 €" }] })), "PASS");
    erwarte(urteil(geste(), bancZeile({ werte: [{ was: WAS, wert: "300,01 €" }] })), "A", /Vorschuss M01/);
    // Le banc n'a pas lu la valeur du tout : A aussi, motif dit laquelle.
    erwarte(urteil(geste(), bancZeile({ werte: [] })), "A", /n'a pas lu « Vorschuss M01 »/);
  });

  it("④ A : c'est l'oracle qui fait foi, pas la valeur écrite dans le geste", () => {
    // Le geste écrit 300 mais cite vorschuss.m02 (150 dans l'oracle) ; le joueur du banc, qui compare
    // à la valeur écrite, dit PASS en lisant 300. Le comparateur tranche contre le banc : A.
    const g = geste({ erwartet: { ergebnis: "ok", werte: [{ was: WAS, wert: "300,00 €", orakel: "vorschuss.m02" }] } });
    const z = erwarte(urteil(g, bancZeile({ verdict: "PASS" }), ecranZeile()), "A", /oracle 150, banc 300/);
    expect(z.orakel.werte[0]).toMatchObject({ orakelWert: 150, soll: 150, wert: "300,00 €" });
    // Témoin contraire : le banc lit 150 (l'oracle), le geste écrit toujours 300 : PASS côté banc.
    erwarte(urteil(g, bancZeile({ werte: [{ was: WAS, wert: 150 }] }), ecranZeile({ werte: [{ was: WAS, wert: "150,00 €" }] })), "PASS");
    // Sans citation d'oracle, la valeur écrite est la référence.
    const sans = geste({ erwartet: { ergebnis: "ok", werte: [{ was: WAS, wert: "999" }] } });
    erwarte(urteil(sans, bancZeile({ werte: [{ was: WAS, wert: 300 }] })), "A", /oracle "999", banc 300/);
    erwarte(urteil(sans, bancZeile({ werte: [{ was: WAS, wert: 999 }] }), ecranZeile({ werte: [{ was: WAS, wert: "999" }] })), "PASS");
  });

  it("⑤ A : le chemin cité n'existe pas dans l'oracle (motif : le chemin)", () => {
    const loin = geste({ erwartet: { ergebnis: "ok", werte: [{ was: WAS, wert: "300,00 €", orakel: "vorschuss.m99" }] } });
    erwarte(urteil(loin), "A", /ne porte pas le chemin « vorschuss\.m99 » cité par « Vorschuss M01 »/);
    // Témoins contraires : le chemin existe (objet, tableau en crochets) → PASS.
    erwarte(urteil(), "PASS");
    const tableau = geste({ erwartet: { ergebnis: "ok", werte: [{ was: "Betrag", wert: "12,50", orakel: "liste[0].betrag" }] } });
    const lu = { werte: [{ was: "Betrag", wert: 12.5 }] };
    erwarte(urteil(tableau, bancZeile(lu), ecranZeile({ werte: [{ was: "Betrag", wert: "12,50 €" }] })), "PASS");
    const horsTableau = geste({ erwartet: { ergebnis: "ok", werte: [{ was: "Betrag", wert: "12,50", orakel: "liste[3].betrag" }] } });
    erwarte(urteil(horsTableau, bancZeile(lu)), "A", /liste\[3\]\.betrag/);
  });

  it("⑥ A : le banc juge lui-même le geste FAIL (même ergebnis et valeurs égales à l'oracle)", () => {
    erwarte(urteil(geste(), bancZeile({ verdict: "FAIL", motif: "contrôle(s) en échec : AUDIT (aucune ligne d'acte)" }), ecranZeile()),
      "A", /juge le geste FAIL : contrôle\(s\) en échec : AUDIT/);
    // Un FAIL sans motif reste motivé.
    erwarte(urteil(geste(), bancZeile({ verdict: "FAIL", motif: null })), "A", /sans motif/);
    // Témoin contraire : même ligne, verdict PASS.
    erwarte(urteil(geste(), bancZeile({ verdict: "PASS" })), "PASS");
  });

  it("⑦ B : l'écran lit une autre valeur que le banc (200 contre 300)", () => {
    const z = erwarte(urteil(geste(), bancZeile(), ecranZeile({ werte: [{ was: WAS, wert: "200,00 €" }] })), "B", /Vorschuss M01/);
    expect(z.motif).toContain("200,00");
    // Témoins contraires : l'écran relit le même montant, dans son propre format → PASS.
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ werte: [{ was: WAS, wert: "300,00 €" }] })), "PASS");
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ werte: [{ was: WAS, wert: "300" }] })), "PASS");
    // Un centime d'écart suffit.
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ werte: [{ was: WAS, wert: "300,01 €" }] })), "B");
  });

  it("⑧ B : l'écran est FAIL (le motif de l'écran est repris)", () => {
    const grund = "l'écran « Meine Vorschüsse » ne relit pas 300 €";
    const e = ecranZeile({ statut: "FAIL", grund, lu: { gefunden: false, texte: null, zeilen: [], absage: null }, werte: [] });
    erwarte(urteil(geste(), bancZeile(), e), "B", /ne relit pas ce que le banc a relu/);
    expect(urteil(geste(), bancZeile(), e).motif).toContain(grund);
    // Sans grund, le motif reste non vide.
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "FAIL", grund: "", werte: [] })), "B", /sans motif/);
    // Témoin contraire : PASS.
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "PASS" })), "PASS");
  });

  it("⑨ C : le banc refuse, la base (basis.ergebnis) de l'écran accepte : le serveur laisse passer", () => {
    const z = erwarte(urteil(gesteRefus(), bancRefus(), ecranRefus({ basis: { ergebnis: "ok" }, ergebnis: "ok" })),
      "C", /refusé au banc, accepté à l'écran par la base : le serveur laisse passer/);
    expect(z.ecran.ergebnis).toBe("ok");
    // Sans essai par la base, le refus de l'action à l'écran dit la même chose, sans « par la base ».
    const sansBasis = erwarte(urteil(gesteRefus(), bancRefus(), ecranRefus({ basis: undefined, ergebnis: "ok" })), "C", /laisse passer/);
    expect(sansBasis.motif).not.toMatch(/par la base/);
    // Témoin contraire : le banc refuse, la base refuse aussi → PASS.
    erwarte(urteil(gesteRefus(), bancRefus(), ecranRefus()), "PASS");
  });

  it("⑩ C : le banc accepte, la base refuse : le serveur refuse à tort", () => {
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ basis: { ergebnis: "refus" }, ergebnis: "refus" })),
      "C", /accepté au banc, refusé à l'écran par la base : le serveur refuse à tort/);
    // Témoin contraire : la base accepte → PASS.
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ basis: { ergebnis: "ok" } })), "PASS");
  });

  it("⑪ C : la base tranche avant l'action de l'écran (basis.ergebnis prime sur ergebnis)", () => {
    // Le banc refuse. L'action de l'écran dit « ok » mais l'essai par la base dit « refus » : pas de C.
    erwarte(urteil(gesteRefus(), bancRefus(), ecranRefus({ basis: { ergebnis: "refus" }, ergebnis: "ok" })), "PASS");
    // Et l'inverse : action « refus », base « ok » : C.
    erwarte(urteil(gesteRefus(), bancRefus(), ecranRefus({ basis: { ergebnis: "ok" }, ergebnis: "refus" })), "C");
  });

  it("⑫ I : l'écran est BLOCKED, OHNE ou FREI (le motif nomme le statut et la cause)", () => {
    const gruende = {
      BLOCKED: "le lanceur n'a pas joué la recette (exit 1) : session morte",
      OHNE: "la recette n'a pas rendu de verdict pour ce geste",
      FREI: "sans recette : à jouer par l'agent de la voie",
    };
    for (const [statut, grund] of Object.entries(gruende)) {
      const z = erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut, grund, lu: null, assertions: [], ergebnis: undefined, basis: undefined, werte: undefined })),
        "I", new RegExp(`n'a pas pu lire \\(${statut}\\)`));
      expect(z.motif, statut).toContain(grund);
    }
    // Sans cause, le motif le dit.
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "OHNE", grund: "" })), "I", /cause non nommée/);
    // Témoins contraires : PASS reste PASS, FAIL tombe en B (pas en I).
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "PASS" })), "PASS");
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "FAIL", grund: "relit autre chose", werte: [] })), "B");
  });

  it("⑬ I : `ursache` vaut session (ou ecran, couche, outil), même quand le statut est PASS ou FAIL", () => {
    for (const ursache of ["session", "ecran", "couche", "outil"]) {
      erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "FAIL", grund: "login refusé", ursache })),
        "I", new RegExp(`cause ${ursache}`));
      erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "PASS", ursache })), "I", new RegExp(`cause ${ursache}`));
    }
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "FAIL", ursache: "SESSION", grund: "x" })), "I", /cause session/);
    // Témoins contraires : sans cause (null ou vide) un statut PASS reste PASS.
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ ursache: null })), "PASS");
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ ursache: "" })), "PASS");
  });

  it("⑭ I : le joueur du banc a cassé (verdict FEHLER) : l'outil, jamais l'app ni l'oracle", () => {
    const fehler = bancZeile({ verdict: "FEHLER", motif: "porte introuvable : vorschussRepository.buchen", ergebnis: null, werte: [] });
    const z = erwarte(urteil(geste(), fehler, ecranZeile()), "I", /outil du banc/);
    expect(z.motif).toContain("porte introuvable");
    // Même sans motif.
    erwarte(urteil(geste(), bancZeile({ verdict: "FEHLER", motif: null, ergebnis: null, werte: [] })), "I", /sans motif/);
    // Témoin contraire : un banc FAIL est un A, pas un I.
    erwarte(urteil(geste(), bancZeile({ verdict: "FAIL", motif: "x" })), "A");
  });

  it("⑮ M : le banc est MONDE (le monde ne porte pas l'objet du geste)", () => {
    const monde = bancZeile({ verdict: "MONDE", motif: "la Schicht de M01 n'est posée par personne dans le J0", ergebnis: null, werte: [] });
    const z = erwarte(urteil(geste(), monde, ecranZeile()), "M", /le monde ne porte pas l'objet du geste/);
    expect(z.motif).toContain("la Schicht de M01");
    // Sans motif, le motif reste non vide.
    erwarte(urteil(geste(), { ...monde, motif: null }, ecranZeile()), "M", /objet absent/);
    // Témoin contraire : même ligne en PASS.
    erwarte(urteil(geste(), bancZeile(), ecranZeile()), "PASS");
  });

  it("⑯ M : l'écran dit `ursache: monde` (avec ou sans majuscule, quel que soit son statut)", () => {
    const z = erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "FAIL", ursache: "monde", grund: "VT2609-B05 absente du Wochenplan" })),
      "M", /l'écran ne trouve pas l'objet dans le monde/);
    expect(z.motif).toContain("VT2609-B05 absente");
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "PASS", ursache: "Monde" })), "M");
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "BLOCKED", ursache: "monde", grund: "" })), "M");
    // Témoin contraire : une autre cause nommée n'est pas le monde.
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "FAIL", ursache: "session", grund: "x" })), "I");
  });

  it("⑰ OFFEN : sans ligne de banc (klasse null, stand OFFEN, côté manquant nommé)", () => {
    const z = erwarte(urteil(geste(), null, ecranZeile()), null, /pas de ligne au banc/);
    expect(z.fehlt).toBe("banc");
    expect(z.banc).toBeNull();
    expect(z.stand).toBe("OFFEN");
    expect(z.stand).not.toBe("PASS");
    // Le Map des BEWEIS rend undefined pour un id absent : même résultat.
    erwarte(vergleicheGeste(geste(), undefined, ecranZeile(), ORAKEL), null);
  });

  it("⑱ OFFEN : sans ligne d'écran (un banc PASS seul n'est pas un PASS)", () => {
    const z = erwarte(urteil(geste(), bancZeile(), null), null, /pas de ligne à l'écran/);
    expect(z.fehlt).toBe("ecran");
    expect(z.ecran).toBeNull();
    expect(z.banc).toMatchObject({ verdict: "PASS" });
    // Témoin contraire : avec la ligne d'écran, PASS.
    erwarte(urteil(geste(), bancZeile(), ecranZeile()), "PASS");
  });

  it("⑲ OFFEN : le banc est NICHT_SPIELBAR (même si l'écran a joué et réussi)", () => {
    const nicht = bancZeile({ verdict: "NICHT_SPIELBAR", motif: "la porte de la demande est à nommer", ergebnis: undefined, werte: undefined });
    const z = erwarte(urteil(geste(), nicht, ecranZeile({ statut: "PASS" })), null, /ne sait pas jouer ce geste : la porte de la demande est à nommer/);
    expect(z.fehlt).toBe("banc");
    expect(z.stand).toBe("OFFEN");
    // Sans motif, le motif reste non vide.
    erwarte(urteil(geste(), { ...nicht, motif: null }, ecranZeile()), null, /sans motif/);
  });

  it("⑳ les classes sont celles du §4.3 et chaque résultat porte les trois témoins", () => {
    // 14.10.2026 : « K » rejoint la table sur décision du POSEUR (voir le
    // describe de la classe K plus bas). La garde garde sa FORME — un ensemble
    // exact, jamais un compte — parce que c'est elle qui empêche une classe de
    // naître ou de mourir sans qu'on le remarque. Elle vient de me le prouver :
    // elle a rougi à la seconde où j'ai posé K, et c'est ce qu'on lui demande.
    expect(Object.keys(KLASSEN)).toEqual(["PASS", "A", "B", "C", "K", "I", "M"]);
    for (const [k, texte] of Object.entries(KLASSEN)) expect(texte.length, k).toBeGreaterThan(10);
    expect(OFFEN).toBe("OFFEN");
    expect(Object.keys(KLASSEN)).not.toContain(OFFEN);
    const z = urteil();
    expect(Object.keys(z)).toEqual(expect.arrayContaining(["id", "klasse", "stand", "motif", "banc", "ecran", "orakel"]));
  });

  // CORRIGÉ 3 (vergleich.mjs, ligne 186 : `if (banc.verdict && banc.verdict !== "PASS")`).
  // Une ligne de banc SANS verdict (tronquée, écrite à la main, d'un autre outil) passe comme un PASS :
  // le test ne se déclenche que si `verdict` est posé. Entrée : banc { id }, écran PASS.
  // Attendu : pas de PASS (A « banc sans verdict », ou OFFEN : un témoin illisible ne vaut pas un oui).
  // Obtenu : PASS « oracle, banc et écran égaux ». Contrairement à l'écran, dont le statut inconnu
  // tombe en I (ligne 213), le banc n'a pas ce garde-fou.
  it("㉑ corrigé : une ligne de banc sans verdict n'est pas un PASS", () => {
    const sansVerdict = { id: ID, tag: TAG };
    const g = geste({ erwartet: { ergebnis: "ok" } });
    expect(vergleicheGeste(g, sansVerdict, ecranZeile(), ORAKEL).klasse).not.toBe("PASS");
  });
});

// ------------------------------------------------------------
//  ④ L'ordre des priorités
// ------------------------------------------------------------
describe("LAUF 4 · comparateur · l'ordre des priorités", () => {
  it("① le banc diffère de l'oracle : A, même si l'écran est PASS et même si l'écran lit comme l'oracle", () => {
    const g = geste({ erwartet: { ergebnis: "ok", werte: [{ was: WAS, wert: "300,00 €", orakel: "vorschuss.m02" }] } });
    // Banc 300, oracle 150 (vorschuss.m02), écran PASS lisant aussi 300 : A, pas PASS.
    erwarte(urteil(g, bancZeile(), ecranZeile()), "A");
    // L'écran lit 150 comme l'oracle : c'est le banc qui s'écarte, A et non B.
    erwarte(urteil(g, bancZeile(), ecranZeile({ werte: [{ was: WAS, wert: "150,00 €" }] })), "A");
    // Issue : le banc refuse là où l'oracle accepte, l'écran accepte : A, pas C.
    erwarte(urteil(geste(), bancZeile({ ergebnis: { erwartet: "ok", erhalten: "refus", motif: "x" } }), ecranZeile()), "A");
    // Écran en cause monde : le banc d'abord, A.
    erwarte(urteil(g, bancZeile(), ecranZeile({ ursache: "monde" })), "A");
    // Témoin contraire : le banc égale l'oracle, l'écran PASS : PASS.
    erwarte(urteil(g, bancZeile({ werte: [{ was: WAS, wert: 150 }] }), ecranZeile({ werte: [{ was: WAS, wert: "150" }] })), "PASS");
  });

  it("② un banc MONDE est M, même si l'écran est FAIL ou BLOCKED", () => {
    const monde = bancZeile({ verdict: "MONDE", motif: "objet absent du J0", ergebnis: null, werte: [] });
    erwarte(urteil(geste(), monde, ecranZeile({ statut: "FAIL", grund: "x", werte: [] })), "M");
    erwarte(urteil(geste(), monde, ecranZeile({ statut: "BLOCKED", grund: "x" })), "M");
    erwarte(urteil(geste(), monde, null), "M");
    // Témoin contraire : même écran FAIL avec un banc PASS : B.
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "FAIL", grund: "x", werte: [] })), "B");
  });

  it("③ le banc d'abord : sans ligne de banc ou NICHT_SPIELBAR, l'écran ne juge rien", () => {
    erwarte(urteil(geste(), null, ecranZeile({ statut: "FAIL", grund: "x" })), null);
    erwarte(urteil(geste(), null, ecranZeile({ ursache: "monde" })), null);
    erwarte(urteil(geste(), bancZeile({ verdict: "NICHT_SPIELBAR", motif: "m" }), ecranZeile({ ursache: "monde" })), null);
    // Un banc FEHLER est un I, avant tout jugement d'écran.
    erwarte(urteil(geste(), bancZeile({ verdict: "FEHLER", motif: "m", ergebnis: null }), ecranZeile({ statut: "FAIL", grund: "x" })), "I");
  });

  it("④ côté écran : M avant I, I avant C, C avant B", () => {
    // M avant I.
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "BLOCKED", ursache: "monde", grund: "x" })), "M");
    // I avant C : écran BLOCKED, banc refuse, ergebnis écran « ok » : I.
    erwarte(urteil(gesteRefus(), bancRefus(), ecranRefus({ statut: "BLOCKED", grund: "session morte", basis: { ergebnis: "ok" }, ergebnis: "ok" })), "I");
    // C avant B : écran FAIL, banc refuse, base accepte : C.
    erwarte(urteil(gesteRefus(), bancRefus(), ecranRefus({ statut: "FAIL", grund: "x", basis: { ergebnis: "ok" }, ergebnis: "ok" })), "C");
    // B avant FAIL générique : la valeur divergente est nommée, pas le seul statut.
    erwarte(urteil(geste(), bancZeile(), ecranZeile({ statut: "FAIL", grund: "g", werte: [{ was: WAS, wert: "1,00 €" }] })), "B", /écran (« )?"?1,00 €/);
  });
});

// ------------------------------------------------------------
//  ⑤ Le jour entier
// ------------------------------------------------------------
describe("LAUF 4 · comparateur · vergleicheTag", () => {
  const nr = (n) => String(n).padStart(2, "0");
  const gid = (n) => `${TAG}|lohn|essai|${nr(n)}`;
  const kurz = (n, extra = {}) => ({ id: gid(n), tag: TAG, uhr: `${TAG}T${nr(8 + n)}:00`, erwartet: { ergebnis: "ok" }, ...extra });
  const bancOk = (n, extra = {}) => ({ id: gid(n), verdict: "PASS", motif: null, ergebnis: { erwartet: "ok", erhalten: "ok" }, werte: [], ...extra });
  const ecranOk = (n, extra = {}) => ({ id: gid(n), statut: "PASS", grund: "", ...extra });

  /** Dix gestes du 26.11 : 2 PASS, A, B, C, I, M, 3 OFFEN. */
  function jour() {
    const gesten = [];
    const banc = new Map();
    const ecran = new Map();
    for (let n = 1; n <= 10; n++) gesten.push(kurz(n));
    const setze = (n, b, e) => { if (b) banc.set(gid(n), b); if (e) ecran.set(gid(n), e); };
    setze(1, bancOk(1), ecranOk(1));
    setze(2, bancOk(2), ecranOk(2));
    setze(3, bancOk(3, { ergebnis: { erwartet: "ok", erhalten: "refus", motif: "x" } }), ecranOk(3));                    // A
    setze(4, bancOk(4), ecranOk(4, { statut: "FAIL", grund: "relit autre chose" }));                                      // B
    setze(5, bancOk(5), ecranOk(5, { basis: { ergebnis: "refus" } }));                                                    // C
    setze(6, bancOk(6), ecranOk(6, { statut: "BLOCKED", grund: "session morte" }));                                       // I
    setze(7, bancOk(7, { verdict: "MONDE", motif: "objet absent", ergebnis: null }), ecranOk(7));                         // M
    setze(8, null, ecranOk(8));                                                                                          // OFFEN : pas de banc
    setze(9, bancOk(9), null);                                                                                           // OFFEN : pas d'écran
    setze(10, bancOk(10, { verdict: "NICHT_SPIELBAR", motif: "porte à nommer", ergebnis: null }), ecranOk(10));          // OFFEN : non jouable
    return { gesten, banc, ecran };
  }

  it("① la somme par classe est exacte et `offen` vaut A + B + C + K + I + M (ni PASS ni OFFEN)", () => {
    const { gesten, banc, ecran } = jour();
    const v = vergleicheTag({ tag: TAG, gesten, banc, ecran, orakel: null });
    expect(v.summe).toEqual({ PASS: 2, A: 1, B: 1, C: 1, K: 0, I: 1, M: 1, OFFEN: 3 });
    // L'ENSEMBLE des états attendus, écrit UNE fois, et tous les comptes en
    // découlent : un ensemble ne périme que quand la chose change, là où un
    // littéral « 5 » périme dès que la fixture grandit, et il NOMME ce qui a
    // bougé au lieu de dire « 5 attendu, 6 obtenu ».
    const STAENDE = ["PASS", "PASS", "A", "B", "C", "I", "M", "OFFEN", "OFFEN", "OFFEN"];
    expect(v.gesten.map((z) => z.stand)).toEqual(STAENDE);
    const klassiert = STAENDE.filter((x) => x !== "PASS" && x !== OFFEN);
    expect(v.offen).toBe(klassiert.length);
    expect(v.offen).toBe(v.summe.A + v.summe.B + v.summe.C + v.summe.I + v.summe.M);
    expect(Object.values(v.summe).reduce((a, b) => a + b, 0)).toBe(v.gesten.length);
    expect(v.gesten.length).toBe(STAENDE.length);
    for (const z of v.gesten) expect(z.motif.length, z.id).toBeGreaterThan(0);
    expect(v.tag).toBe(TAG);
    expect(v.klassen).toEqual(KLASSEN);
    expect(new Date(v.erzeugt).toISOString()).toBe(v.erzeugt);
  });

  it("② témoin contraire : un jour de PASS et d'OFFEN seulement n'a aucun `offen`, un jour sans geste est vide", () => {
    const gesten = [kurz(1), kurz(2), kurz(3)];
    const banc = new Map([[gid(1), bancOk(1)], [gid(2), bancOk(2)]]);
    const ecran = new Map([[gid(1), ecranOk(1)]]);
    const v = vergleicheTag({ tag: TAG, gesten, banc, ecran, orakel: null });
    expect(v.summe).toEqual({ PASS: 1, A: 0, B: 0, C: 0, K: 0, I: 0, M: 0, OFFEN: 2 });
    // `offen` se DÉDUIT de la somme déjà comparée ci-dessus : le littéral était
    // en double, et deux littéraux pour une seule vérité en périment deux.
    expect(v.offen).toBe(v.summe.A + v.summe.B + v.summe.C + v.summe.I + v.summe.M);
    expect(v.ohneGeste).toEqual([]);
    const vide = vergleicheTag({ tag: TAG, gesten: [], banc: new Map(), ecran: new Map(), orakel: null });
    expect(vide.summe).toEqual({ PASS: 0, A: 0, B: 0, C: 0, K: 0, I: 0, M: 0, OFFEN: 0 });
    expect(vide.gesten).toEqual([]);
  });

  it("③ seuls les gestes du jour sont classés : ceux d'un autre jour sont laissés", () => {
    const autre = { ...kurz(1), id: "2026-11-27|lohn|essai|01", tag: "2026-11-27", uhr: "2026-11-27T09:00" };
    const { gesten, banc, ecran } = jour();
    const v = vergleicheTag({ tag: TAG, gesten: [autre, ...gesten, null], banc, ecran, orakel: null });
    // L'ensemble exact des gestes du jour, et non leur nombre.
    expect(v.gesten.map((z) => z.id)).toEqual(gesten.map((g) => g.id));
    expect(v.gesten.map((z) => z.id)).not.toContain(autre.id);
    expect(Object.values(v.summe).reduce((a, b) => a + b, 0)).toBe(v.gesten.length);
    // Témoin contraire : le même appel pour le 27.11 ne classe que le geste du 27.11.
    const v27 = vergleicheTag({ tag: "2026-11-27", gesten: [autre, ...gesten], banc, ecran, orakel: null });
    expect(v27.gesten.map((z) => z.id)).toEqual([autre.id]);
    expect(v27.stand).toBeUndefined();
  });

  it("④ les ids des BEWEIS sans geste vont dans `ohneGeste` (triés, sans doublon, du jour seulement)", () => {
    const { gesten, banc, ecran } = jour();
    const fremd1 = `${TAG}|lohn|inconnu|99`;
    const fremd2 = `${TAG}|lohn|inconnu|98`;
    banc.set(fremd1, bancOk(99, { id: fremd1 }));
    ecran.set(fremd1, ecranOk(99, { id: fremd1 }));
    ecran.set(fremd2, ecranOk(98, { id: fremd2 }));
    // Un id d'un autre jour dans les BEWEIS de celui-ci n'est pas « sans geste » de ce jour.
    banc.set("2026-11-27|lohn|inconnu|01", bancOk(1, { id: "2026-11-27|lohn|inconnu|01" }));
    const v = vergleicheTag({ tag: TAG, gesten, banc, ecran, orakel: null });
    expect(v.ohneGeste).toEqual([fremd2, fremd1]);
    // Ces lignes ne comptent dans aucune classe.
    // Les lignes étrangères ne changent NI l'ensemble des gestes classés, ni
    // celui des verts : c'est ce qu'on dit, et non deux nombres. Les deux
    // premiers gestes de la fixture sont les verts, par construction.
    expect(v.gesten.map((z) => z.id)).toEqual(gesten.map((g) => g.id));
    expect(v.gesten.filter((z) => z.stand === "PASS").map((z) => z.id))
      .toEqual(gesten.slice(0, 2).map((g) => g.id));
    // Témoin contraire : sans ligne étrangère, rien.
    const j = jour();
    expect(vergleicheTag({ tag: TAG, gesten: j.gesten, banc: j.banc, ecran: j.ecran, orakel: null }).ohneGeste).toEqual([]);
  });

  it("⑤ les gestes sortent dans l'ordre de l'horloge (uhr), quel que soit l'ordre du Drehbuch", () => {
    const { gesten, banc, ecran } = jour();
    const v = vergleicheTag({ tag: TAG, gesten: [...gesten].reverse(), banc, ecran, orakel: null });
    expect(v.gesten.map((z) => z.id)).toEqual(gesten.map((g) => g.id));
  });

  it("⑥ `quellen` est repris tel quel et l'oracle passe jusqu'au geste", () => {
    const quellen = { drehbuch: "d", banc: "b", ecran: null, orakel: "o" };
    const v = vergleicheTag({ tag: TAG, gesten: [geste()], banc: new Map([[ID, bancZeile({ werte: [{ was: WAS, wert: 301 }] })]]),
      ecran: new Map([[ID, ecranZeile()]]), orakel: ORAKEL, quellen });
    expect(v.quellen).toEqual(quellen);
    expect(v.gesten[0].stand).toBe("A");
    expect(v.gesten.filter((z) => z.klasse).map((z) => z.id)).toEqual([ID]);
  });
});

// ------------------------------------------------------------
//  ⑥ La lecture des BEWEIS
// ------------------------------------------------------------
describe("LAUF 4 · comparateur · liesJsonl", () => {
  const jsonlDatei = (name, inhalt) => {
    const d = join(TMP, "jsonl");
    mkdirSync(d, { recursive: true });
    const p = join(d, name);
    writeFileSync(p, inhalt);
    return p;
  };

  it("① un fichier absent rend fehlt true, sans erreur ni ligne (un fichier vide n'est pas absent)", () => {
    const absent = liesJsonl(join(TMP, "jsonl", "nulle-part.jsonl"));
    expect(absent.fehlt).toBe(true);
    // Les CLEFS lues, et non leur nombre : si une ligne fuit, le rouge la nomme.
    expect([...absent.zeilen.keys()]).toEqual([]);
    expect(absent.fehler).toEqual([]);
    expect(liesJsonl(undefined).fehlt).toBe(true);
    expect(liesJsonl("").fehlt).toBe(true);
    // Témoin contraire.
    const vide = liesJsonl(jsonlDatei("leer.jsonl", ""));
    expect(vide.fehlt).toBe(false);
    expect([...vide.zeilen.keys()]).toEqual([]);
    expect(vide.fehler).toEqual([]);
  });

  it("② une ligne illisible est nommée avec son numéro (les lignes vides comptent), les autres sont lues", () => {
    const datei = jsonlDatei("kaputt.jsonl", [
      JSON.stringify({ id: "a", statut: "PASS" }),   // ligne 1
      "",                                           // ligne 2 (vide : ignorée, mais comptée)
      "{pas du json",                               // ligne 3
      JSON.stringify({ id: "b", statut: "FAIL" }),   // ligne 4
    ].join("\n"));
    const r = liesJsonl(datei);
    expect(r.fehlt).toBe(false);
    // La liste des fautes, membre par membre : elle dit LAQUELLE, et un rouge
    // nomme la faute en trop au lieu de dire « 1 attendu, 2 obtenu ».
    expect(r.fehler).toEqual([expect.stringContaining(`${datei}:3`)]);
    expect(r.fehler[0]).toMatch(/JSON illisible/);
    expect([...r.zeilen.keys()]).toEqual(["a", "b"]);
    // Une ligne JSON valide mais sans id est une faute aussi.
    const sansId = liesJsonl(jsonlDatei("ohne-id.jsonl", `${JSON.stringify({ statut: "PASS" })}\n${JSON.stringify({ id: "c" })}\n`));
    expect(sansId.fehler).toEqual([expect.stringMatching(/:1 : ligne sans id/)]);
    // La ligne qui SURVIT est nommée : c'est « c », celle qui portait un id.
    expect([...sansId.zeilen.keys()]).toEqual(["c"]);
    // Témoin contraire : un fichier sain n'a aucune faute (fins de ligne Windows comprises).
    const sain = liesJsonl(jsonlDatei("sain.jsonl", `${JSON.stringify({ id: "a" })}\r\n${JSON.stringify({ id: "b" })}\r\n`));
    expect(sain.fehler).toEqual([]);
    expect([...sain.zeilen.keys()]).toEqual(["a", "b"]);
  });

  it("③ la dernière ligne d'un même id gagne (un jour rejoué réécrit son geste), les autres ids restent", () => {
    const datei = jsonlDatei("rejoue.jsonl", [
      JSON.stringify({ id: "a", statut: "FAIL", grund: "premier essai" }),
      JSON.stringify({ id: "b", statut: "PASS" }),
      JSON.stringify({ id: "a", statut: "PASS", grund: "" }),
    ].join("\n") + "\n");
    const r = liesJsonl(datei);
    expect([...r.zeilen.keys()]).toEqual(["a", "b"]);
    expect(r.zeilen.get("a")).toMatchObject({ statut: "PASS", grund: "" });
    expect(r.zeilen.get("b").statut).toBe("PASS");
    // L'ordre de lecture est celui de la première apparition de l'id.
    expect([...r.zeilen.keys()]).toEqual(["a", "b"]);
  });
});

// ------------------------------------------------------------
//  ⑦ La ligne de commande
// ------------------------------------------------------------
/** Un jour sur disque : drehbuch (fichier 2026-11-26.v3.json), BEWEIS-BANC, BEWEIS d'écran, oracle. */
function szenario(name, { bancZeilen, ecranZeilen, gesten = [geste(), gesteRefus(), gesteLesen()] } = {}) {
  const wurzel = join(TMP, name);
  const dreh = join(wurzel, "drehbuch");
  mkdirSync(dreh, { recursive: true });
  writeFileSync(join(dreh, `${TAG}.v3.json`), JSON.stringify({ tag: TAG, quelle: "v3", gesten }, null, 2));
  const jsonl = (zs) => zs.map((z) => JSON.stringify(z)).join("\n") + "\n";
  const banc = join(wurzel, `BEWEIS-BANC-${TAG}.jsonl`);
  const ecran = join(wurzel, `BEWEIS-${TAG}.jsonl`);
  const orakel = join(wurzel, "orakel.json");
  const aus = join(wurzel, "aus");
  writeFileSync(banc, jsonl(bancZeilen || [bancZeile(), bancRefus(), bancLesen()]));
  writeFileSync(ecran, jsonl(ecranZeilen || [ecranZeile(), ecranRefus(), ecranLesen()]));
  writeFileSync(orakel, JSON.stringify(ORAKEL, null, 2) + "\n");
  return {
    wurzel, dreh, banc, ecran, orakel, aus,
    optionen: { tag: TAG, drehbuch: dreh, banc, ecran, orakel, aus },
    argv: ["--tag", TAG, "--drehbuch", dreh, "--banc", banc, "--ecran", ecran, "--orakel", orakel, "--aus", aus],
    vergleich: join(aus, `VERGLEICH-${TAG}.json`),
  };
}
const lauf = (argv) => spawnSync(process.execPath, [SCRIPT, ...argv], { cwd: RACINE, encoding: "utf8", timeout: 60000 });
const lies = (datei) => JSON.parse(readFileSync(datei, "utf8"));

describe("LAUF 4 · comparateur · la ligne de commande", () => {
  it("① le Drehbuch synthétique est conforme au schéma (sinon les cas qui suivent ne prouveraient rien)", () => {
    const s = szenario("schema");
    const { gesten, fehler } = liesDrehbuch(s.dreh);
    expect(fehler).toEqual([]);
    expect(gesten.map((g) => g.id)).toEqual([ID, ID_R, ID_L]);
  });

  it("② code 0 quand tout est PASS : VERGLEICH-<jour>.json est écrit dans --aus, avec `summe`", () => {
    const s = szenario("tout-pass");
    expect(existsSync(s.aus)).toBe(false);
    const r = lauf(s.argv);
    expect(r.status, r.stderr).toBe(0);
    expect(r.stdout).toContain(`vergleich ${TAG}`);
    expect(r.stdout).toContain("3 gestes");
    expect(r.stdout).toContain("PASS 3");
    expect(r.stderr).toBe("");
    // --aus n'existait pas : le comparateur le crée et n'y met que le VERGLEICH.
    expect(readdirSync(s.aus)).toEqual([`VERGLEICH-${TAG}.json`]);
    const v = lies(s.vergleich);
    expect(v.tag).toBe(TAG);
    expect(v.summe).toEqual({ PASS: 3, A: 0, B: 0, C: 0, K: 0, I: 0, M: 0, OFFEN: 0 });
    expect(v.offen).toBe(v.summe.A + v.summe.B + v.summe.C + v.summe.I + v.summe.M);
    expect(v.gesten.map((z) => z.stand)).toEqual(["PASS", "PASS", "PASS"]);
    expect(v.gesten.map((z) => z.id)).toEqual([ID, ID_R, ID_L]);
    expect(v.ohneGeste).toEqual([]);
    expect(v.quellen.orakel).toMatch(/orakel\.json$/);
  });

  it("③ code 1 quand un geste est en A : la sortie nomme le geste et le motif, VERGLEICH le range en A", () => {
    // Témoin contraire du ② : la même journée, mais le banc lit 301 là où l'oracle cite 300.
    const s = szenario("un-a", {
      bancZeilen: [bancZeile({ werte: [{ was: WAS, wert: 301, ok: false }] }), bancRefus(), bancLesen()],
    });
    const r = lauf(s.argv);
    expect(r.status, r.stderr).toBe(1);
    expect(r.stdout).toContain("PASS 2");
    expect(r.stdout).toContain("A 1");
    expect(r.stdout).toContain(`  A  ${ID} : `);
    const v = lies(s.vergleich);
    expect(v.summe).toEqual({ PASS: 2, A: 1, B: 0, C: 0, K: 0, I: 0, M: 0, OFFEN: 0 });
    expect(v.offen).toBe(v.summe.A + v.summe.B + v.summe.C + v.summe.I + v.summe.M);
    expect(v.gesten.find((z) => z.id === ID)).toMatchObject({ klasse: "A", stand: "A" });
  });

  it("④ code 1 aussi pour B, C, I et M ; les OFFEN, eux, sont comptés sans faire échouer la sortie", () => {
    const parKlasse = {
      B: [ecranZeile({ werte: [{ was: WAS, wert: "200,00 €" }] }), ecranRefus(), ecranLesen()],
      C: [ecranZeile(), ecranRefus({ basis: { ergebnis: "ok" }, ergebnis: "ok" }), ecranLesen()],
      I: [ecranZeile({ statut: "OHNE", grund: "pas de verdict" }), ecranRefus(), ecranLesen()],
      M: [ecranZeile({ statut: "FAIL", ursache: "monde", grund: "objet absent" }), ecranRefus(), ecranLesen()],
    };
    for (const [klasse, ecranZeilen] of Object.entries(parKlasse)) {
      const s = szenario(`klasse-${klasse}`, { ecranZeilen });
      const r = lauf(s.argv);
      expect(r.status, `${klasse} : ${r.stderr}`).toBe(1);
      // L'ENSEMBLE des classes qui portent quelque chose, et non le compte
      // d'une seule : un rouge dit alors QUELLE classe a bougé. Le scénario
      // porte trois gestes, celui de la classe visée et deux verts.
      const sm = lies(s.vergleich).summe;
      expect(Object.entries(sm).filter(([, n]) => n > 0).map(([k]) => k).sort(), klasse)
        .toEqual([...new Set([klasse, "PASS"])].sort());
      expect(Object.values(sm).reduce((a, b) => a + b, 0), klasse)
        .toBe(lies(s.vergleich).gesten.length);
    }
    // Témoin contraire : sans la ligne d'écran du premier geste, un OFFEN : rien n'est en faute, sortie 0, mais pas de PASS.
    const offen = szenario("offen", { ecranZeilen: [ecranRefus(), ecranLesen()] });
    const r = lauf(offen.argv);
    expect(r.status, r.stderr).toBe(0);
    const v = lies(offen.vergleich);
    expect(v.summe).toMatchObject({ PASS: 2, OFFEN: 1 });
    expect(v.gesten.find((z) => z.id === ID)).toMatchObject({ klasse: null, stand: "OFFEN", fehlt: "ecran" });
  });

  it("⑤ code 2 sans --tag (et avec un tag mal formé), rien n'est écrit", () => {
    const s = szenario("sans-tag");
    const sansTag = s.argv.slice(2);
    const r = lauf(sansTag);
    expect(r.status).toBe(2);
    expect(r.stderr).toContain("--tag");
    const mal = lauf(["--tag", "26.11.2026", ...sansTag]);
    expect(mal.status).toBe(2);
    expect(mal.stderr).toContain("--tag");
    expect(existsSync(s.aus)).toBe(false);
    // Témoin contraire : avec --tag, la même ligne de commande sort 0.
    expect(lauf(s.argv).status).toBe(0);
  });

  it("⑥ code 2 quand une entrée est illisible : ligne de BEWEIS cassée, Drehbuch absent, oracle illisible", () => {
    const cassee = szenario("ligne-cassee");
    writeFileSync(cassee.banc, `${readFileSync(cassee.banc, "utf8")}{pas du json\n`);
    const r1 = lauf(cassee.argv);
    expect(r1.status).toBe(2);
    expect(r1.stderr).toContain(`BEWEIS-BANC-${TAG}.jsonl:4`);
    expect(existsSync(cassee.aus)).toBe(false);

    const sansDreh = szenario("drehbuch-absent");
    const r2 = lauf(sansDreh.argv.map((a) => (a === sansDreh.dreh ? join(sansDreh.wurzel, "nulle-part") : a)));
    expect(r2.status).toBe(2);
    expect(r2.stderr).toMatch(/Drehbuch non conforme/);

    const sansOrakel = szenario("orakel-casse");
    writeFileSync(sansOrakel.orakel, "{pas du json");
    expect(lauf(sansOrakel.argv).status).toBe(2);
    expect(existsSync(sansOrakel.aus)).toBe(false);

    // Témoin contraire : un Drehbuch non conforme (geste sans deckt) est refusé, nommé.
    const nonConforme = szenario("drehbuch-non-conforme", { gesten: [geste({ deckt: undefined })] });
    const r3 = lauf(nonConforme.argv);
    expect(r3.status).toBe(2);
    expect(r3.stderr).toContain("deckt");
  });
});

// ------------------------------------------------------------
//  ⑧ L'oracle n'est jamais écrit
// ------------------------------------------------------------
describe("LAUF 4 · comparateur · l'oracle ne se corrige jamais (§4.3)", () => {
  /** Le contenu et l'heure de modification d'un fichier. */
  const abdruck = (datei) => ({ inhalt: readFileSync(datei, "utf8"), mtime: statSync(datei).mtimeMs });

  it("① après vergleichLaufen, le fichier d'oracle, le Drehbuch et les deux BEWEIS ont le contenu d'avant, même quand le banc contredit l'oracle", () => {
    // Le banc lit 301, l'oracle dit 300 : un comparateur qui « corrigerait » l'oracle pour passer le réécrirait.
    const s = szenario("orakel-intakt", {
      bancZeilen: [bancZeile({ werte: [{ was: WAS, wert: 301, ok: false }] }), bancRefus(), bancLesen()],
    });
    // L'oracle vit dans le dossier de sortie : s'il était touché, ce serait là.
    mkdirSync(s.aus, { recursive: true });
    const orakelImAus = join(s.aus, "orakel.json");
    writeFileSync(orakelImAus, JSON.stringify(ORAKEL, null, 2) + "\n");
    const dreh = join(s.dreh, `${TAG}.v3.json`);
    const vorher = { orakel: abdruck(orakelImAus), dreh: abdruck(dreh), banc: abdruck(s.banc), ecran: abdruck(s.ecran), orakelAlt: abdruck(s.orakel) };

    const { v, datei } = vergleichLaufen({ ...s.optionen, orakel: orakelImAus });

    expect(abdruck(orakelImAus)).toEqual(vorher.orakel);
    expect(abdruck(s.orakel)).toEqual(vorher.orakelAlt);
    expect(abdruck(dreh)).toEqual(vorher.dreh);
    expect(abdruck(s.banc)).toEqual(vorher.banc);
    expect(abdruck(s.ecran)).toEqual(vorher.ecran);
    expect(JSON.parse(vorher.orakel.inhalt)).toEqual(ORAKEL);
    // Le comparateur n'a écrit que son VERGLEICH, à côté de l'oracle.
    expect(readdirSync(s.aus).sort()).toEqual(["orakel.json", `VERGLEICH-${TAG}.json`].sort());
    expect(datei).toBe(s.vergleich);
    // Témoin contraire : le comparateur écrit bien (le test verrait une écriture) et il a tranché contre le banc,
    // en gardant la valeur de l'oracle (300), pas celle du banc (301).
    expect(existsSync(datei)).toBe(true);
    const z = v.gesten.find((x) => x.id === ID);
    expect(z.klasse).toBe("A");
    expect(z.orakel.werte[0]).toMatchObject({ orakelWert: 300, soll: 300 });
    expect(v.summe.A).toBe(1);
  });

  it("② la ligne de commande laisse l'oracle intact aussi (A ou PASS)", () => {
    for (const [name, bancZeilen] of [
      ["cli-pass", undefined],
      ["cli-a", [bancZeile({ werte: [{ was: WAS, wert: 301, ok: false }] }), bancRefus(), bancLesen()]],
    ]) {
      const s = szenario(name, { bancZeilen });
      const vorher = abdruck(s.orakel);
      const r = lauf(s.argv);
      expect(r.status, r.stderr).toBe(name === "cli-a" ? 1 : 0);
      expect(abdruck(s.orakel)).toEqual(vorher);
    }
  });

  it("③ un fichier d'oracle absent n'est pas créé : le comparateur ne l'invente pas", () => {
    const s = szenario("orakel-absent");
    const sans = join(s.wurzel, "pas-d-orakel.json");
    const { v } = vergleichLaufen({ ...s.optionen, orakel: sans });
    expect(existsSync(sans)).toBe(false);
    expect(v.quellen.orakel).toBeNull();
  });
});

// ------------------------------------------------------------
//  ⑨ Un témoin qui manque reste OFFEN, jamais PASS
// ------------------------------------------------------------
describe("LAUF 4 · comparateur · les fichiers de preuve absents", () => {
  it("① sans fichier d'écran, chaque geste bancable reste OFFEN (quellen.ecran null), jamais PASS", () => {
    const s = szenario("sans-ecran");
    const { v } = vergleichLaufen({ ...s.optionen, ecran: join(s.wurzel, "pas-d-ecran.jsonl") });
    expect(v.quellen.ecran).toBeNull();
    expect(v.quellen.banc).toMatch(/BEWEIS-BANC-2026-11-26\.jsonl$/);
    expect(v.summe).toEqual({ PASS: 0, A: 0, B: 0, C: 0, K: 0, I: 0, M: 0, OFFEN: 3 });
    expect(v.gesten.every((z) => z.fehlt === "ecran")).toBe(true);
    // Témoin contraire : avec le fichier d'écran, les MÊMES gestes passent au
    // vert, et on dit lesquels : un compte « 3 » ne dirait pas si c'est bien
    // ceux-là.
    const avec = vergleichLaufen(s.optionen).v;
    expect(avec.gesten.filter((z) => z.stand === "PASS").map((z) => z.id))
      .toEqual(v.gesten.map((z) => z.id));
  });

  it("② sans fichier de banc, chaque geste reste OFFEN côté banc, même si l'écran est PASS", () => {
    const s = szenario("sans-banc");
    const { v } = vergleichLaufen({ ...s.optionen, banc: join(s.wurzel, "pas-de-banc.jsonl") });
    expect(v.quellen.banc).toBeNull();
    expect(v.gesten.filter((z) => z.stand === OFFEN).map((z) => z.id))
      .toEqual(v.gesten.map((z) => z.id));
    expect(v.summe.PASS).toBe(0);
    expect(v.gesten.every((z) => z.fehlt === "banc")).toBe(true);
  });
});

// ------------------------------------------------------------
//  LES DOSSIERS P3 : UN ÉCRAN JOIGNABLE N'EST PAS UNE VALEUR RELUE (13.10.2026)
// ------------------------------------------------------------
//  La coordination demande de brancher `DOSSIERS/P3-*.json` sur la colonne
//  ÉCRAN et de chiffrer ce que ça libère. Mesuré sur les trois dossiers du
//  socle avant d'écrire : 42 écrans, 21 avec `mesuree_a_l_ecran: true`, 18 pas
//  `fait: true`, 35 des 42 noms d'écran aussi nommés par des gestes, et 96
//  gestes nommant dans leur `lesen` un écran prouvé ouvert. Mais ZÉRO des 18
//  pas faits ne porte une ancre qu'un geste nomme : leurs ancres sont celles du
//  harnais. Et aucun champ, dans aucun des 42 écrans, ne porte une VALEUR
//  relue : `forme` dit « OUVERT_PAR_LE_PAS », rien ne dit ce qu'on a lu.
//
//  Le branchement libère donc ZÉRO PASS, et c'est le chiffre demandé. Accorder
//  PASS parce qu'un écran s'ouvre fabriquerait exactement les verts que ce banc
//  a servi à retirer. Ce que la plomberie fait, et qui est utile : elle rend
//  l'OFFEN instructif en nommant le dossier et l'écran prouvé ouvert, et elle
//  est prête pour le jour où un dossier portera une valeur.
describe("LAUF 4 · comparateur · les dossiers P3 de l'écran", () => {
  const DOSSIERS = join(dirname(fileURLToPath(import.meta.url)), "fixtures", "dossiers");

  it("① il lit les écrans prouvés ouverts et les ancres dont un pas est fait", async () => {
    const { dossiersP3Lesen } = await import("../../../scripts/v10/lauf4/vergleich.mjs");
    const t = dossiersP3Lesen(DOSSIERS);
    expect([...t.keys()].sort()).toEqual(["essai-ecran-non-prouve", "essai-ecran-prouve"]);
    const prouve = t.get("essai-ecran-prouve");
    expect(prouve.ouvert).toBe(true);
    expect(prouve.dossier).toBe("P3-essai.json");
    // Seules les ancres dont le PAS est fait comptent : « pas-nee » n'y est pas.
    expect([...prouve.ancres]).toEqual(["essai.ancre-jouee"]);
    expect(t.get("essai-ecran-non-prouve").ouvert).toBe(false);
    // Un dossier absent ne fait pas tomber le comparateur.
    expect([...dossiersP3Lesen(join(DOSSIERS, "nulle-part")).keys()]).toEqual([]);
  });

  it("② un écran prouvé ouvert rend l'OFFEN instructif, et n'accorde AUCUN vert", async () => {
    const { dossiersP3Lesen, vergleicheGeste } = await import("../../../scripts/v10/lauf4/vergleich.mjs");
    const schirme = dossiersP3Lesen(DOSSIERS);
    const g = { id: "g1", tag: TAG, erwartet: { ergebnis: "ok" },
      lesen: [{ profil: "einsatzleiter", schirm: "essai-ecran-prouve", anker: "essai.ancre-jouee" }] };
    const banc = { verdict: "PASS", ergebnis: { erhalten: "ok" }, werte: [] };
    const z = vergleicheGeste(g, banc, undefined, null, schirme);
    // LE POINT : toujours OFFEN, jamais PASS. L'écran s'ouvre, personne n'a lu.
    expect(z.stand).toBe(OFFEN);
    expect(z.klasse).toBe(null);
    expect(z.fehlt).toBe("ecran");
    expect(z.motif).toMatch(/prouvé ouvert/);
    expect(z.motif).toMatch(/P3-essai\.json/);
    expect(z.motif).toMatch(/il manque la LECTURE de la valeur/);
    expect(z.schirmBeleg).toMatchObject({ schirm: "essai-ecran-prouve", ankerFait: true });
  });

  it("③ un écran NON prouvé laisse le motif d'avant : rien n'est inventé", async () => {
    const { dossiersP3Lesen, vergleicheGeste } = await import("../../../scripts/v10/lauf4/vergleich.mjs");
    const schirme = dossiersP3Lesen(DOSSIERS);
    const g = { id: "g1", tag: TAG, erwartet: { ergebnis: "ok" },
      lesen: [{ profil: "einsatzleiter", schirm: "essai-ecran-non-prouve", anker: "essai.ancre-jouee" }] };
    const banc = { verdict: "PASS", ergebnis: { erhalten: "ok" }, werte: [] };
    const z = vergleicheGeste(g, banc, undefined, null, schirme);
    expect(z.stand).toBe(OFFEN);
    expect(z.motif).toMatch(/pas de ligne à l'écran/);
    expect(z.schirmBeleg).toBeUndefined();
  });

  it("④ une ancre PRÉSENTE mais non jouée se distingue d'une ancre jouée", async () => {
    const { dossiersP3Lesen, vergleicheGeste } = await import("../../../scripts/v10/lauf4/vergleich.mjs");
    const schirme = dossiersP3Lesen(DOSSIERS);
    const g = { id: "g1", tag: TAG, erwartet: { ergebnis: "ok" },
      lesen: [{ profil: "einsatzleiter", schirm: "essai-ecran-prouve", anker: "essai.ancre-pas-nee" }] };
    const z = vergleicheGeste(g, { verdict: "PASS", ergebnis: { erhalten: "ok" }, werte: [] }, undefined, null, schirme);
    expect(z.stand).toBe(OFFEN);
    expect(z.motif).toMatch(/prouvé ouvert/);
    expect(z.motif).not.toMatch(/son ancre/);
    expect(z.schirmBeleg.ankerFait).toBe(false);
  });
});

// ------------------------------------------------------------
//  LA TYPOGRAPHIE SE NORMALISE, LE CODE DE REFUS NON (13.10.2026)
// ------------------------------------------------------------
//  Décision de la coordination, mesurée par K3 : neuf lignes sur 424 sont
//  rouges pour UN CARACTÈRE, un trait d'union de clavier contre un cadratin
//  dans « Grund ist Pflicht — … ». La frontière est de K3 : un juge qui
//  normalise un LIBELLÉ n'a pas à normaliser `fensterAbgelaufen`, parce que la
//  typographie n'est pas un fait de l'app et que le code de refus l'est.
//
//  Ces témoins tiennent les DEUX côtés, et le second est le plus important :
//  une normalisation qui avale une vraie différence est pire que neuf rouges
//  de ponctuation.
describe("LAUF 4 · banc · la typographie d'un libellé et la sévérité d'un code", () => {
  it("① le cadratin, l'espace insécable et les guillemets ne font plus un rouge", async () => {
    const { motifPasst, typografieNorm } = await import("../../../scripts/v10/lauf4/banc/ergebnis.mjs");
    // Le cas mesuré par K3, dans les deux sens.
    expect(motifPasst("Grund ist Pflicht - warum wird das zurückgenommen?",
      "Grund ist Pflicht — warum wird das zurückgenommen?")).toBe(true);
    expect(motifPasst("Büro-Monat 2026-11 ist bereits geschlossen.",
      "Büro‑Monat 2026‑2011 ist bereits geschlossen.")).toBe(false);
    // L'espace insécable et l'espace fine valent une espace.
    expect(motifPasst("Monat 2026-11 ist abgeschlossen",
      "Monat 2026-11 ist abgeschlossen")).toBe(true);
    // Les guillemets de toute famille valent le guillemet droit.
    expect(motifPasst('Rolle „lohn" darf nicht schreiben',
      "Rolle «lohn» darf nicht schreiben")).toBe(true);
    // Et une référence de source collée au message ne compte pas dans le message.
    expect(motifPasst("Ein Zeiger braucht ein Ziel",
      "Ein Zeiger braucht ein Ziel (src/modules/ln/repository.js:412)")).toBe(true);
    expect(typografieNorm("A — B C (planung.js:917)")).toBe("a - b c");
  });

  it("② un CODE de refus reste jugé AU CARACTÈRE", async () => {
    const { motifPasst } = await import("../../../scripts/v10/lauf4/banc/ergebnis.mjs");
    // Le libellé passe à la normalisation, le code doit se retrouver tel quel.
    expect(motifPasst("Dieses Dokument gibt es nicht · unbekanntes_dokument",
      "Dieses Dokument gibt es nicht — · unbekanntes_dokument")).toBe(true);
    // Un code voisin d'une lettre n'est PAS le même code.
    expect(motifPasst("Dieses Dokument gibt es nicht · unbekanntes_dokument",
      "Dieses Dokument gibt es nicht · unbekanntes_dokumente")).toBe(false);
    // Un code en chameau non plus : la casse y est un fait.
    expect(motifPasst("Fenster zu · fensterAbgelaufen", "Fenster zu · fensterabgelaufen")).toBe(false);
    expect(motifPasst("Fenster zu · fensterAbgelaufen", "Fenster zu — · fensterAbgelaufen")).toBe(true);
  });

  it("③ la normalisation n'avale PAS une vraie différence de message", async () => {
    const { motifPasst } = await import("../../../scripts/v10/lauf4/banc/ergebnis.mjs");
    // Deux phrases différentes restent différentes : rien dans la normalisation
    // ne touche aux MOTS, seulement aux tirets, espaces, guillemets et sources.
    expect(motifPasst("Grund ist Pflicht", "Titel ist Pflicht")).toBe(false);
    expect(motifPasst("Monat ist abgeschlossen", "Monat ist offen")).toBe(false);
    // Une négation ne se perd pas.
    expect(motifPasst("darf nicht schreiben", "darf schreiben")).toBe(false);
    // Un nombre ne se perd pas : « 2026-11 » et « 2026-12 » ne sont pas la même chose.
    expect(motifPasst("Monat 2026-11 ist zu", "Monat 2026-12 ist zu")).toBe(false);
  });

  it("④ ce qui a agi sur le verdict est NOMMÉ, et seulement quand il a agi", async () => {
    const { motifVergleich } = await import("../../../scripts/v10/lauf4/banc/ergebnis.mjs");
    // La règle d'avant suffit : rien n'a été normalisé, le verdict se tait.
    expect(motifVergleich("Grund ist Pflicht", "Grund ist Pflicht — warum?"))
      .toEqual({ passt: true, normalisiert: [] });
    // La typographie a agi : elle est nommée.
    const v = motifVergleich("Grund ist Pflicht - warum?", "Grund ist Pflicht — warum?");
    expect(v.passt).toBe(true);
    expect(v.normalisiert).toEqual(["Grund ist Pflicht - warum?"]);
    // Un rouge ne nomme rien : il n'y a pas eu de rapprochement.
    expect(motifVergleich("Titel ist Pflicht", "Grund ist Pflicht").normalisiert).toEqual([]);
  });
});

// ------------------------------------------------------------
//  DÉCIDER APRÈS AVOIR REGARDÉ (13.10.2026)
// ------------------------------------------------------------
//  Défaut de ce fichier, mesuré par K9 en donnant une vraie ligne de banc au
//  vrai comparateur : le retour « le banc n'a rien à chiffrer » précédait
//  l'étape de l'écran, donc une valeur marquée `fuerEcran` rendait OFFEN avant
//  qu'on regarde la colonne écran. Trois colonnes — vide, `fuerEcran`, et
//  portant une VALEUR LUE — donnaient toutes OFFEN. 705 gestes où le banc est
//  PASS seraient restés OFFEN quelle que soit la preuve d'écran produite.
//
//  Ces témoins reproduisent les trois colonnes de K9 et exigent trois réponses
//  DIFFÉRENTES, parce que trois situations différentes ne peuvent pas avoir le
//  même verdict.
describe("LAUF 4 · comparateur · une valeur fuerEcran et la colonne écran", () => {
  const geste = () => ({ id: ID, tag: TAG, uhr: `${TAG}T08:00`,
    erwartet: { ergebnis: "ok", werte: [{ was: "présence M01", wert: "anwesend" }] } });
  const bancFuerEcran = { verdict: "PASS", statut: "PASS", ergebnis: { erhalten: "ok" },
    werte: [{ was: "présence M01", wert: null, fuerEcran: true, ok: true }] };

  it("① colonne écran VIDE : OFFEN, et le motif nomme la valeur en attente", () => {
    const z = vergleicheGeste(geste(), bancFuerEcran, undefined, null);
    expect(z.stand).toBe(OFFEN);
    expect(z.fehlt).toBe("ecran");
    expect(z.fuerEcran).toEqual(["présence M01"]);
  });

  it("② colonne écran qui ne rapporte PAS cette valeur : OFFEN encore", () => {
    const ecran = { statut: "PASS", ergebnis: "ok", werte: [{ was: "autre chose", wert: 7 }] };
    const z = vergleicheGeste(geste(), bancFuerEcran, ecran, null);
    expect(z.stand).toBe(OFFEN);
    expect(z.fuerEcran).toEqual(["présence M01"]);
  });

  it("③ colonne écran portant la VALEUR LUE et juste : le geste est JUGÉ, et vert", () => {
    const ecran = { statut: "PASS", ergebnis: "ok", werte: [{ was: "présence M01", wert: "anwesend" }] };
    const z = vergleicheGeste(geste(), bancFuerEcran, ecran, null);
    expect(z.stand).toBe("PASS");
    expect(z.klasse).toBe("PASS");
    expect(z.fehlt).toBeUndefined();
  });

  it("④ colonne écran portant une valeur qui DÉMENT l'oracle : un écart d'affichage", () => {
    const ecran = { statut: "PASS", ergebnis: "ok", werte: [{ was: "présence M01", wert: "abwesend" }] };
    const z = vergleicheGeste(geste(), bancFuerEcran, ecran, null);
    expect(z.klasse).toBe("B");
    expect(z.motif).toMatch(/l'écran montre "abwesend", l'oracle attend "anwesend"/);
    expect(z.motif).toMatch(/le banc n'avait rien à chiffrer/);
  });

  it("⑤ une valeur fuerEcran sur un geste que le banc ne juge PAS vert ne masque toujours rien", () => {
    const banc = { ...bancFuerEcran, verdict: "FAIL", motif: "contrôle(s) en échec : AUDIT" };
    const ecran = { statut: "PASS", ergebnis: "ok", werte: [{ was: "présence M01", wert: "anwesend" }] };
    const z = vergleicheGeste(geste(), banc, ecran, null);
    expect(z.klasse).toBe("A");
    expect(z.motif).toMatch(/le banc juge le geste FAIL/);
  });
});

// ------------------------------------------------------------
//  LA CLASSE K · « LE CONTRÔLE SEUL » (14.10.2026, ordre de la coordination)
// ------------------------------------------------------------
//  Décision du POSEUR sur ma ligne BLOQUÉ : l'énoncé de la porte 1 NE CHANGE
//  PAS, et ce sont les gestes qui sortent. Mesure qui l'a motivée : 641 des
//  2 579 classe A de ma passe sont des gestes dont l'ISSUE et les VALEURS sont
//  conformes à l'oracle, et que SEUL un contrôle du Gate Sweep fait basculer.
//
//  POURQUOI CE N'EST PAS UN ADOUCISSEMENT. Un geste K reste un TRAVAIL : un
//  contrôle qui tombe sur des valeurs justes est soit un défaut du contrôle,
//  soit un défaut que l'oracle ne voit pas. C'est M4 qui tranche, pas ce
//  fichier et pas moi. K se publie À CÔTÉ de A, jamais fondue dans un total,
//  et chaque geste garde le NOM du contrôle qui l'a fait basculer — sans quoi
//  on remplacerait un fourre-tout par un autre.
//
//  LE PARTAGE, et il se lit sur la ligne du banc elle-même :
//    · l'issue diverge de l'oracle            → A (la logique)
//    · l'issue est un refus au MAUVAIS motif  → A (la logique)
//    · une RELECTURE de valeur échoue         → A (la logique)
//    · issue et valeurs justes, un contrôle tombe → K
describe("LAUF 4 · comparateur · la classe K, le contrôle seul", () => {
  const geste = { id: "k1", tor: "x.y", erwartet: { ergebnis: "ok" } };
  const banc = (extra) => ({ verdict: "FAIL", ergebnis: { erwartet: "ok", erhalten: "ok" },
    werte: [], kontrollen: [], ...extra });

  it("① issue et valeurs justes, un contrôle tombe : K, et le contrôle est NOMMÉ", () => {
    const v = vergleicheGeste(geste, banc({ motif: "contrôle en échec",
      kontrollen: [{ kontrolle: "DOUBLE CLICK", verdict: "FAIL", motif: "deux appels en vol" },
        { kontrolle: "AUDIT", verdict: "PASS" }] }), null, {});
    expect(v.klasse).toBe("K");
    expect(v.stand).toBe("K");
    expect(v.kontrollen).toEqual(["DOUBLE CLICK"]);
    expect(v.motif).toMatch(/DOUBLE CLICK/);
  });

  it("② l'issue qui DIVERGE reste A, même avec un contrôle en échec", () => {
    const v = vergleicheGeste(geste, banc({ ergebnis: { erwartet: "ok", erhalten: "refus" },
      kontrollen: [{ kontrolle: "AUDIT", verdict: "FAIL" }] }), null, {});
    expect(v.klasse).toBe("A");
  });

  it("③ un refus au MAUVAIS motif reste A", () => {
    const v = vergleicheGeste(geste, banc({ ergebnis: { erwartet: "refus", erhalten: "refus" },
      motif: "refus attendu pour « Grund ist Pflicht », obtenu « Rolle fehlt »",
      kontrollen: [{ kontrolle: "AUDIT", verdict: "FAIL" }] }), null, {});
    expect(v.klasse).toBe("A");
  });

  it("④ une RELECTURE en échec reste A : c'est une valeur, pas un contrôle", () => {
    const v = vergleicheGeste(geste, banc({ motif: "relecture en échec : fuel (aucune ligne « offen »)",
      kontrollen: [{ kontrolle: "AUDIT", verdict: "FAIL" }] }), null, {});
    expect(v.klasse).toBe("A");
  });

  it("⑤ un FAIL sans AUCUN contrôle en échec reste A : K ne ramasse pas les restes", () => {
    const v = vergleicheGeste(geste, banc({ motif: "sans motif", kontrollen: [] }), null, {});
    expect(v.klasse).toBe("A");
  });

  it("⑥ K est une classe à part entière, déclarée dans la table", () => {
    expect(KLASSEN.K).toBeTruthy();
    expect(KLASSEN.K).toMatch(/contrôle/i);
  });
});

describe("LAUF 4 · comparateur · K se publie À CÔTÉ de A, jamais fondue", () => {
  it("⑦ chaque jour publie K, même à zéro, et K compte dans ce qui reste à faire", () => {
    // Un jour sans aucun K doit quand même PORTER la clef : une classe qui
    // n'apparaît que non nulle se lit « absente » le jour où elle vaut zéro.
    // `banc` et `ecran` sont des MAP par identifiant (ce que `liesJsonl` rend),
    // pas des tableaux : ma première écriture de ce témoin les passait en
    // tableaux et c'est lui qui était faux, pas le comparateur.
    const v = vergleicheTag({ tag: "2026-11-26", gesten: [], banc: new Map(), ecran: new Map(), orakel: null });
    expect(Object.keys(v.summe)).toEqual(["PASS", "A", "B", "C", "K", "I", "M", "OFFEN"]);
    expect(v.summe.K).toBe(0);

    // Et un K compte dans `offen` : le sortir de A ne l'absout pas.
    const g = { id: "k-offen", tag: "2026-11-26", uhr: "2026-11-26T09:00", tor: "x.y",
      erwartet: { ergebnis: "ok" } };
    const b = { id: "k-offen", verdict: "FAIL", ergebnis: { erwartet: "ok", erhalten: "ok" },
      motif: "contrôle", werte: [], kontrollen: [{ kontrolle: "AUDIT", verdict: "FAIL" }] };
    const w = vergleicheTag({ tag: "2026-11-26", gesten: [g],
      banc: new Map([[b.id, b]]), ecran: new Map(), orakel: null });
    expect(w.summe.K).toBe(1);
    expect(w.summe.A).toBe(0);
    expect(w.offen).toBe(1);
  });
});
