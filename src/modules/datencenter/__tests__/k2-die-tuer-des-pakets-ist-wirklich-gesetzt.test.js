// ============================================================
//  K2 · LA PORTE DU NACHWEIS-PAKET EST VRAIMENT POSÉE.
//
//  POURQUOI CE BANC EXISTE, et c'est l'en-tête de `anker.js` qui le réclamait
//  sans que personne l'écrive. Il annonce que ses ancres sont « lues par trois
//  mains : le composant qui les pose, le générateur du registre des écrans et
//  LE BANC QUI VÉRIFIE QU'ELLES SONT POSÉES ». Mesuré le 02.10.2026 : la
//  troisième main n'existait pas. Aucun banc du dépôt ne lisait
//  `DC_PAKET_ANKER` ni `DC_PAKET_BAUTEIL`. Une règle juste que rien n'appelle
//  ne garde rien.
//
//  ET IL MANQUAIT UNE ANCRE À LA LISTE. `datencenter.nachweis-paket-tor`, celle
//  de la ligne d'hôte, était écrite en dur dans l'hôte, dans la feuille ET dans
//  le générateur : la seule ancre du panneau à échapper à la déclaration unique,
//  et précisément celle dont le métier est de prouver que le panneau est MONTÉ.
//  Elle est maintenant `DC_PAKET_TOR`, et ce banc tient les deux bouts.
//
//  UN BANC N'EST PAS UN NAVIGATEUR, et ce dépôt n'a ni jsdom ni
//  `@testing-library` : un composant ne s'y monte pas. Ce banc LIT DONC LA
//  SOURCE, comme ses voisins `agenten-bauD-*` et `agenten-responsive-planung`.
//  Il ne dit rien des pixels ; il dit que les prises existent, que l'hôte monte
//  le panneau, et que les trois refus du bouton sont trois phrases distinctes.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { DC_PAKET_ANKER, DC_PAKET_BAUTEIL, DC_PAKET_TOR } from "../anker.js";

const RACINE = process.cwd();
const lire = (rel) => fs.readFileSync(path.resolve(RACINE, rel), "utf8");
const PANNEAU = "src/modules/datencenter/components/DatencenterNachweisPaket.jsx";
const HOTE = "src/modules/datencenter/components/DatencenterView.jsx";
const GENERATEUR = "scripts/v10/register-schirme-p5.mjs";
const FEUILLE = "src/styles.js";

describe("K2 · chaque ancre déclarée est vraiment posée", () => {
  it("la liste n'est pas vide : sinon ce banc ne prouverait rien", () => {
    expect(DC_PAKET_ANKER.length).toBeGreaterThan(5);
    expect(new Set(DC_PAKET_ANKER).size, "la liste porte un doublon").toBe(DC_PAKET_ANKER.length);
    expect(DC_PAKET_TOR).toBeTruthy();
    expect(DC_PAKET_ANKER.includes(DC_PAKET_TOR),
      "l'ancre de la porte s'est glissee dans la liste du panneau : ce sont deux roles").toBe(false);
  });

  it("le panneau pose chacune des ancres de sa liste", () => {
    const src = lire(PANNEAU);
    const absentes = DC_PAKET_ANKER.filter((a) => !src.includes(`data-anker="${a}"`));
    expect(absentes, `ancres declarees mais non posees : ${absentes.join(", ")}`).toEqual([]);
  });

  it("et il n'en pose aucune que la liste ignore", () => {
    // L'INVERSE COMPTE AUTANT : une ancre posée hors de la liste n'entrera pas
    // au registre des écrans, et aucune recette ne la visera jamais.
    const src = lire(PANNEAU);
    const posees = [...src.matchAll(/data-anker="([^"]+)"/g)].map((m) => m[1]);
    const inconnues = posees.filter((a) => !DC_PAKET_ANKER.includes(a));
    expect(inconnues, `ancres posees mais non declarees : ${inconnues.join(", ")}`).toEqual([]);
  });
});

describe("K2 · la porte de l'hôte tient par la constante, pas par une copie", () => {
  it("l'hôte monte le panneau", () => {
    // La MÊME lecture que celle du générateur, pour que le registre ne perde
    // pas le panneau en silence.
    expect(lire(HOTE).includes(`<${DC_PAKET_BAUTEIL}`),
      `${HOTE} ne monte plus <${DC_PAKET_BAUTEIL}>`).toBe(true);
  });

  it("l'hôte pose l'ancre de la porte PAR la constante", () => {
    const src = lire(HOTE);
    expect(src.includes("DC_PAKET_TOR"), "l'hote n'importe plus la constante").toBe(true);
    expect(src.includes(`data-anker="${DC_PAKET_TOR}"`),
      "l'hote est revenu a l'ancre en clair : le renommage reprendra du retard").toBe(false);
  });

  it("le générateur la lit par la constante, lui aussi", () => {
    const src = lire(GENERATEUR);
    expect(src.includes("DC_PAKET_TOR"), "le generateur n'importe pas la constante").toBe(true);
    expect(src.includes(`"${DC_PAKET_TOR}"`),
      "le generateur est revenu a l'ancre en clair").toBe(false);
  });

  it("la feuille la nomme en clair, et c'est l'exception ACCEPTÉE — donc vérifiée", () => {
    // Du CSS ne lit pas une constante. L'exception est donc inévitable ; ce qui
    // ne l'est pas, c'est de la laisser dériver sans que rien ne le dise.
    expect(lire(FEUILLE).includes(`[data-anker="${DC_PAKET_TOR}"]`),
      "la feuille ne vise plus cette porte : son nom a change d'un seul cote").toBe(true);
  });
});

describe("K2 · le bouton refuse, et chaque refus dit laquelle de ses conditions manque", () => {
  const src = lire(PANNEAU);

  it("le bouton est fermé tant qu'un motif existe", () => {
    // UN REFUS SANS SON MOTIF EST UN BOUTON MORT. Ici le motif vit dans le
    // `title`, et le bouton se ferme sur sa présence.
    expect(src.includes("disabled={!!grund || laeuft}"),
      "le bouton ne se ferme plus sur le motif").toBe(true);
    expect(/title=\{[^}]*grund/.test(src), "le motif ne se lit plus sur le bouton").toBe(true);
  });

  it("les trois conditions ont trois phrases DISTINCTES", () => {
    // « rien de choisi », « pas de période » et « la période finit avant de
    // commencer » sont trois réparations différentes. Une seule phrase pour les
    // trois laisserait chercher.
    const phrases = ["Zuerst einen Kasten wählen.", "Zuerst den Zeitraum wählen.",
      "Der Zeitraum endet vor seinem Beginn."];
    for (const p of phrases) expect(src.includes(p), `motif absent : ${p}`).toBe(true);
    expect(new Set(phrases).size).toBe(3);
  });

  it("et la phrase qui refuse de promettre un dossier complet est là", () => {
    // Clause 268 : l'app ne décide pas, et un export réussi n'est pas un
    // dossier complet. C'est la phrase que l'écran doit garder même si tout le
    // reste change.
    expect(src.includes("Ein erfolgreicher Export ist kein vollständiges Dossier"),
      "la phrase de la clause 268 a disparu de l'ecran").toBe(true);
    expect(src.includes("m.vollstaendig ? tt(\"vollständig\") : tt(\"nicht vollständig\")"),
      "la pastille ne distingue plus complet et incomplet").toBe(true);
  });

  it("le paquet descend APRÈS avoir été préparé, jamais avant", () => {
    // L'ORDRE EST LE FOND. Faire descendre le fichier avant de connaître ses
    // lacunes remettrait un dossier incomplet en le présentant comme fini.
    const iPrep = src.indexOf("nachweisPaketVorbereiten({");
    const iTele = src.indexOf("nachweisPaketHerunterladen(");
    expect(iPrep, "la preparation ne se lit plus").toBeGreaterThan(-1);
    expect(iTele, "le telechargement ne se lit plus").toBeGreaterThan(-1);
    expect(iTele, "le telechargement precede la preparation").toBeGreaterThan(iPrep);
  });
});
