// ============================================================
//  BAU-D · 04.09.2026 — « BIST DU SICHER ? » DEVANT L'ARGENT.
//
//  RÈGLE DE PROPRIETAIRE (04.09.2026, 13 h 30), moitié 1 :
//    « Avant d'effacer quelque chose, on doit pouvoir demander à la personne
//      si elle est sûre ; avant un acte qui peut être très important, on doit
//      demander si elle est sûre ET dire que c'est irréversible. »
//
//  Ce banc tient les quatre gestes du territoire lohn qui prenaient de
//  l'argent AU PREMIER CLIC (audit-bestaetigung-kacheln, A1-1, A1-3, A1-4,
//  A1-5) et le seul qui avait sa boîte sans la phrase (A2-9).
//
//  POURQUOI IL LIT LE TEXTE DES SOURCES, ET NON UN RENDU.
//  Ces gestes vivent dans des composants qui montent TanStack Query, des
//  hooks de droits et le dépôt réel : les rendre pour cliquer un bouton
//  coûterait une demi-application de faux. Ce que la règle exige est
//  vérifiable là où elle s'écrit — l'appel à `frage()` EXISTE, il est AVANT
//  l'appel au dépôt, et il nomme l'objet. C'est la lecture de source de la
//  maison (K-1755, n°145, n°158), et elle a l'avantage de tenir même quand
//  l'écran change de forme.
//
//  CE QUI FERAIT ROUGIR CE BANC : quelqu'un retire la boîte, la met APRÈS
//  l'écriture, ou remplace le retour booléen par un `a.ok` qui vaut toujours
//  vrai. Aucun de ces trois cas ne doit pouvoir passer.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// Le chemin part du FICHIER, pas du répertoire de travail : `process` n'existe
// pas dans le lint de ce dépôt, et un banc qui dépend d'où on l'a lancé ment.
const HIER = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const lies = (p) => readFileSync(join(HIER, p), "utf8");

const LOHN_BEREICH = lies("lohn/components/LohnBereich.jsx");
const KLAERUNG = lies("lohn/components/KlaerungTab.jsx");
const ABZUEGE = lies("lohn/components/LohnabzuegeTab.jsx");
const BUERO = lies("lohn/components/BueroTab.jsx");

/** L'index du premier appel à `frage({` qui suit la position `von`. */
const frageNach = (src, von) => src.indexOf("await frage({", von);

/** Le corps de l'appel `frage({ … })` QUI CONTIENT la marque donnée.
 *
 *  On remonte de la marque jusqu'au `frage({` qui la précède, puis on compte
 *  les accolades. Chercher vers l'AVANT attraperait la boîte suivante — la
 *  première écriture de ce banc l'a fait, et deux assertions ont lu la liste
 *  d'imports du fichier au lieu d'une boîte de dialogue. */
function boiteUm(src, marke) {
  const m = src.indexOf(marke);
  if (m < 0) return "";
  const auf = src.lastIndexOf("frage({", m);
  if (auf < 0) return "";
  const start = src.indexOf("{", auf + "frage(".length - 1);
  let tiefe = 0;
  for (let k = start; k < src.length; k += 1) {
    if (src[k] === "{") tiefe += 1;
    else if (src[k] === "}") { tiefe -= 1; if (!tiefe) return src.slice(start, k + 1); }
  }
  return "";
}

describe("A1-1 · Lohn freigeben — l'argent d'un homme ne part pas au premier clic", () => {
  it("la boîte est posée AVANT l'appel au dépôt", () => {
    const i = LOHN_BEREICH.indexOf("const freigeben = async (");
    expect(i, "la fonction `freigeben` a disparu ou changé de nom").toBeGreaterThan(0);
    const boite = frageNach(LOHN_BEREICH, i);
    const porte = LOHN_BEREICH.indexOf("lohnRepository.freigeben({", i);
    expect(boite, "aucun `frage()` dans `freigeben` — règle (1) du 04.09").toBeGreaterThan(0);
    expect(porte).toBeGreaterThan(0);
    expect(boite, "la question doit précéder l'écriture, jamais la suivre").toBeLessThan(porte);
  });

  it("elle NOMME l'homme, le mois et le montant, et son okLabel nomme l'acte (n°145)", () => {
    const b = boiteUm(LOHN_BEREICH, "Lohn für");
    expect(b).toContain("${name}");
    expect(b).toContain("monthLabel(mk)");
    expect(b).toContain("eur(auszahlung)");
    expect(b).toMatch(/okLabel:\s*tt\("Lohn freigeben"\)/);
    expect(b).toContain("gefahr: true");
  });

  it("le refus arrête tout : `if (!ja) return;` sur un retour BOOLÉEN (pas d'`eingabe`)", () => {
    const i = LOHN_BEREICH.indexOf("const freigeben = async (");
    const bloc = LOHN_BEREICH.slice(i, LOHN_BEREICH.indexOf("lohnRepository.freigeben({", i));
    expect(bloc, "sans `eingabe`, frage() rend un booléen — `if (!ja) return;`").toContain("if (!ja) return;");
    expect(boiteUm(LOHN_BEREICH, "Lohn für"), "pas d'`eingabe` ici : le retour resterait `{ok,text}`")
      .not.toContain("eingabe:");
  });

  it("le montant réellement affiché est celui de la ligne (`A.auszahlung`)", () => {
    expect(LOHN_BEREICH).toContain("onFreigeben={() => freigeben(A.name, A.auszahlung, A)}");   // M3.w9 : + la ligne A (lohn:gruppe_maid_1122)
  });

  it("PAS de mot d'irréversibilité — la Freigabe se reprend, le dire serait faux", () => {
    const b = boiteUm(LOHN_BEREICH, "Lohn für");
    expect(b).not.toMatch(/unwiderruflich|endgültig|rückgängig gemacht/);
    expect(LOHN_BEREICH, "la porte de retour doit exister pour justifier cette absence")
      .toContain("lohnRepository.freigabeZuruecknehmen(");
  });
});

describe("A1-3 · Klärung « für Lohn freigeben » — le dernier verrou avant la paie", () => {
  it("la boîte précède `lohnKlaerungRepository.freigeben`", () => {
    const porte = KLAERUNG.indexOf("lohnKlaerungRepository.freigeben(");
    expect(porte).toBeGreaterThan(0);
    const boite = KLAERUNG.lastIndexOf("await frage({", porte);
    expect(boite, "aucune question devant la libération d'un cas litigieux").toBeGreaterThan(0);
    expect(KLAERUNG.slice(boite, porte)).toContain("if (!ja) return;");
  });

  it("elle nomme le cas et dit ce que la libération débloque", () => {
    const b = boiteUm(KLAERUNG, "Diesen Fall für den Lohn freigeben?");
    expect(b).toContain("${f.name}");
    expect(b).toContain("blockiert den Monatsabschluss nicht mehr");
    expect(b).toContain("gefahr: true");
  });
});

describe("A1-4 · Abzug bestätigen — couper un salaire se demande", () => {
  it("`frage` est importé (il ne l'était pas) et la boîte précède `bestaetigen(`", () => {
    expect(ABZUEGE).toContain('import { frage } from "../../../lib/frage.js";');
    const i = ABZUEGE.indexOf("const ok = async () => {");
    const boite = frageNach(ABZUEGE, i);
    const porte = ABZUEGE.indexOf("await abzugBestaetigenMitAusweg({ l, bestaetigen,", i);   // P053-1 (11.11.2026) : la porte se joint par ce chemin (mois clos → question, puis mois suivant) — même exigence : la boîte AVANT, `if (!ja) return;` entre les deux
    expect(boite).toBeGreaterThan(0);
    expect(boite).toBeLessThan(porte);
    expect(ABZUEGE.slice(boite, porte)).toContain("if (!ja) return;");
  });

  it("elle nomme l'homme, le montant et le motif de la dette", () => {
    const b = boiteUm(ABZUEGE, "Abzug vom Lohn bestätigen?");
    expect(b).toContain("l.maName");
    expect(b).toContain("euro(l.betrag)");
    expect(b).toContain("gefahr: true");
  });

  it("aucune `eingabe` : la porte ne prend pas de motif, un champ jeté serait pire", () => {
    const b = boiteUm(ABZUEGE, "Abzug vom Lohn bestätigen?");
    expect(b).not.toContain("eingabe:");
    // Et la preuve dans la porte elle-même : sa signature n'a pas de `grund`.
    const REPO = readFileSync(join(HIER, "kraftstoff", "repository.js"), "utf8");
    expect(REPO).toContain("async lohnabzugBestaetigen({ id, bearbeiter, monat })");
  });
});

describe("A1-5 · Vorschuss « am 15. abgezogen » — plein montant ET Teilbetrag", () => {
  it("la boîte précède `vorschussAbziehen`", () => {
    const i = ABZUEGE.indexOf("const abziehen = async (a, extra = {}) => {");
    expect(i).toBeGreaterThan(0);
    const boite = frageNach(ABZUEGE, i);
    const porte = ABZUEGE.indexOf("sonstigeAntraegeRepository.vorschussAbziehen({", i);
    expect(boite).toBeGreaterThan(0);
    expect(boite).toBeLessThan(porte);
    expect(ABZUEGE.slice(boite, porte)).toContain("if (!ja) return;");
  });

  it("le montant NOMMÉ est celui qui part vraiment — le Teilbetrag quand il y en a un", () => {
    const b = boiteUm(ABZUEGE, "Vom Lohn abziehen?");
    expect(b).toContain("euro(teil == null ? offenerRest(a) : teil)");   // RÉÉCRITURE DÉCLARÉE 23.12 (P7) : après une coupe partielle, c'est le RESTE qui part ; `a.betrag` annonçait 800 € pour 500 € retenus
    expect(b).toContain("der Rest bleibt offen.");
  });

  it("le motif déjà saisi est RAPPELÉ, jamais redemandé une seconde fois", () => {
    const b = boiteUm(ABZUEGE, "Vom Lohn abziehen?");
    expect(b).toContain("extra.aenderungsGrund");
    expect(b).not.toContain("eingabe:");
  });
});

describe("A2-9 · Büro-Monat schließen — la boîte y était, la phrase non", () => {
  it("le details porte l'un des trois mots de la doctrine du 04.09", () => {
    const b = boiteUm(BUERO, "Büro-Monat schließen?");
    expect(b, "unwiderruflich / kann nicht rückgängig gemacht werden / endgültig")
      .toMatch(/unwiderruflich|endgültig|rückgängig gemacht/);
  });

  it("le mot à taper et le rouge restent — un mois de paie emporte beaucoup", () => {
    const b = boiteUm(BUERO, "Büro-Monat schließen?");
    expect(b).toContain('wort: tt("SCHLIESSEN")');
    expect(b).toContain("gefahr: true");
  });

  it("la phrase ne ment pas : la porte de réouverture existe et elle est nommée", () => {
    const b = boiteUm(BUERO, "Büro-Monat schließen?");
    expect(b).toContain("wieder öffnen");
    expect(BUERO).toContain("bueroRepository.monatOeffnen(");
  });
});
