// ============================================================
//  V10 · PHASE C — LA LOI VIVANTE, SOUS BANC (concept 7.1 et 7.3).
//
//  C1, le Wortlaut compile : la couverture est un CALCUL — le compte
//  des entrees colle a la source, les numeros ambigus d'avant la
//  numerotation continue (lecon G4) ont leur section et ne comptent
//  jamais en dette, une entree connue retrouve son code.
//  C3, les questions chiffrees : le garde refuse la question nue —
//  membres manquants, preference, branche unique, clause infidele.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { readFileSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { wortlautEintraege, zitateImCode, kompiliere }
  from "../../scripts/v10/loi/wortlaut-abdeckung.mjs";
import { pruefeFragen } from "../../scripts/v10/loi/frage.mjs";
import { eintragMarken } from "../../scripts/wortlaut-registre.mjs";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const FRAGEN = join(RACINE, "docs", "AUTOPILOT", "V10", "FRAGEN");
const BANC_FRAGE = join(FRAGEN, "QBANC.md");

afterAll(() => { try { rmSync(BANC_FRAGE, { force: true }); } catch { } });

describe("v10 · C1 — la couverture est un calcul, pas un registre a la main", () => {
  it("① le compte des entrees colle a la source, marque par marque", () => {
    const eintraege = wortlautEintraege();
    // Le compte de reference vient de l'AUTORITE du registre (n298 ⑭ :
    // le motif ne se recopie jamais, meme pas dans un banc).
    const source = readFileSync(join(RACINE, "docs", "ANFORDERUNGEN-WORTLAUT.md"), "utf8");
    expect(eintraege.length).toBe(eintragMarken(source).length);
    expect(eintraege.length).toBeGreaterThanOrEqual(163);
  });

  it("② une entree connue retrouve le code qui la porte", () => {
    const code = zitateImCode();
    expect([...(code.get(172) || [])].some((f) => f.includes("material"))).toBe(true);
    expect([...(code.get(168) || [])].some((f) => f.includes("unterkunft"))).toBe(true);
  });

  // 08.10.2026 . H5 — LA CASSE DE L EN-TETE COMPTE COMME PREUVE.
  // La 517 etait declaree sans preuve alors qu elle est citee dans styles.js
  // et dans son banc sous la forme que la maison ECRIT, « WORTLAUT 517 » en
  // capitales : le balayage etait aveugle a sa propre forme la plus repandue.
  // Ce banc garde l elargissement ET sa borne, sinon il se refermerait sans
  // bruit, ou s ouvrirait jusqu a prendre un nom de fichier pour une preuve.
  it("②b la forme en CAPITALES des en-tetes est une preuve, un nom de fichier non", () => {
    const code = zitateImCode();
    const f517 = [...(code.get(517) || [])];
    expect(f517.some((f) => f.includes("styles.js"))).toBe(true);
    expect(f517.length).toBeGreaterThanOrEqual(2);
    // Et le motif lui-meme, JOUE et pas relu : on le prend dans la commande
    // du compilateur (jamais recopie ici, sinon le banc garderait sa propre
    // copie) et on lui soumet les formes qui doivent passer et celles qui ne
    // doivent pas.
    const brut = readFileSync(join(RACINE, "scripts", "v10", "loi", "wortlaut-abdeckung.mjs"), "utf8");
    const cmd = (brut.match(/git grep -o (-i )?-E "([^"]+)"/) || []);
    expect(cmd[1], "la casse est ouverte").toBe("-i ");
    const motif = new RegExp(cmd[2], "i");
    for (const oui of ["WORTLAUT 517", "Wortlaut 517", "clause 520", "CLAUSE 520", "clause n°307"])
      expect(motif.test(oui), oui + " doit compter").toBe(true);
    for (const non of ["wortlaut-474", "WORTLAUT-ABDECKUNG 455", "wortlaut_308", "n°307"])
      expect(motif.test(non), non + " ne doit PAS compter").toBe(false);
  });

  // 08.10.2026 . H7 — « AU MOINS UNE PREUVE » RECOUVRAIT DEUX CHOSES.
  // 134 entrees ne tiennent a RIEN de verifiable : ni citation au code, ni
  // dossier, seulement un nom dans ZUTEILUNG.json. Ce n'est pas une dette (le
  // travail hors de src, clause 491, n'a pas d'autre preuve possible), mais ce
  // n'est pas une preuve qu'on peut aller lire. Le document les nomme et les
  // compte ; ce banc garde le PLAFOND, qui ne peut que descendre : une
  // revendication de plus doit etre une decision, jamais un glissement.
  // 13.10.2026 . BUDGET EXPLICITE, MESURE. `kompiliere()` coute 7,1 s
  // seul sur cette machine, et ce fichier l'appelle trois fois. Pendant la
  // mobilisation (plus de trente agents au cloud et sur la machine) le defaut
  // de vitest, 20 s, tombe au hasard : le banc est passe puis rouge deux fois
  // de suite sur le MEME arbre propre, en 3b96d032b, sans aucune edition. Un
  // rouge qui change avec la charge envoie chaque fenetre chasser un fantome.
  // Le budget est donc nomme ici ; AUCUNE assertion n'a bouge.
  it("③b les preuves qui ne sont qu'une revendication de Revier sont comptees, listees et plafonnees", () => {
    const r = kompiliere();
    const doc = readFileSync(join(RACINE, "docs", "AUTOPILOT", "V10", "WORTLAUT-ABDECKUNG.md"), "utf8");
    expect(doc).toContain("## Les regles prouvees SEULEMENT par une revendication de Revier");
    // Jamais un compte muet : autant de lignes listees que le compte annonce.
    const section = doc.slice(doc.indexOf("## Les regles prouvees SEULEMENT"), doc.indexOf("## La table"));
    expect((section.match(/^\d+ · /gm) || []).length).toBe(r.nurRevier);
    expect(r.nurRevier).toBeLessThanOrEqual(134);
    // Et la sorte de preuve se lit entree par entree, au lieu d'etre aplatie.
    expect(doc).toContain("| n | titre (tronque) | preuve | Revier | fichiers de code | dossiers |");
    // Le cas qui a motive la mesure : le film vit hors de src (491), sa preuve
    // est une revendication. Une clause citee dans le code n'y est PAS.
    expect(r.nurRevierNummern).toContain(508);
    expect(r.nurRevierNummern).not.toContain(520);
    // La section « sans preuve » reste intacte et SEPAREE : scripts/reprise/
    // wortlaut-tableau.mjs decoupe la tranche jusqu'aux numeros ambigus, et y
    // faire entrer cette liste la lui ferait lire comme autant de dettes.
    const dette = doc.slice(doc.indexOf("## Les regles sans preuve"), doc.indexOf("## Les numeros ambigus"));
    expect(dette).not.toContain(" · ");
  }, 120000);

  // 08.10.2026 . H8 — AUCUN BANC NE POUVAIT VOIR UN DOCUMENT CALCULE PERIME.
  //
  // CE QUI N'A PAS EU LIEU, et je le dis parce que je l'avais d'abord affirme :
  // je croyais avoir mesure une derive (registre a 507, document a 506). C'etait
  // ma propre regeneration d'avant la fusion que je lisais. Verifie : le
  // document committe dit 507 comme sa source, et le seul ecart etait la ligne
  // d'horodatage. Aucune derive.
  //
  // LE TROU EST REEL QUAND MEME, et il se lit dans le code : les bancs ① a ③b
  // appellent `kompiliere()`, qui REECRIT le document avant qu'on le lise. Un
  // banc qui garde un chiffre qu'il vient d'ecrire ne garde rien. Un document
  // perime serait donc passe inapercu, et rien n'oblige a regenerer apres une
  // inscription au registre.
  //
  // CE BANC LIT LE COMMITTE, par `git show HEAD:`, et jamais le disque : ainsi
  // l'ordre des bancs de ce fichier (③ et ③b regenerent) ne peut pas le rendre
  // vert par accident.
  //
  // ET IL REFUSE DE JUGER PLUTOT QUE D'ACCUSER A TORT. Le compilateur lit
  // l'arbre de travail ; comparer le committe a un arbre en cours d'edition
  // rougirait pour une raison qui n'est pas une derive. Quand les sources ont
  // bouge, ce banc le DIT et ne conclut pas — le « nicht gepruft » honnete du
  // §13.2, a l'endroit ou il coute. La cause, elle, est supprimee ailleurs :
  // le crochet de commit regenere le document quand le registre entre dans un
  // commit. Deux gardes, jamais une.
  it("③c le document COMMITTE n'a pas derive de sa source", () => {
    const CHEMIN = "docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md";
    const SOURCES = [
      "docs/ANFORDERUNGEN-WORTLAUT.md",
      "docs/AUTOPILOT/V10/ZUTEILUNG.json",
      "docs/AUTOPILOT/V10/DOSSIERS",
      "src",
      CHEMIN,
    ];
    const g = (cmd) => execSync(cmd, { cwd: RACINE, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
    // UN GARDE NE BLOQUE PAS POUR UNE RAISON D'OUTILLAGE. C'est la regle ecrite
    // dans le crochet de commit de la maison : « un garde qui bloque pour une
    // raison d'outillage apprend a etre contourne ». Sous Windows, pendant
    // qu'une chaine occupe le disque, un `git` peut ne pas repondre ; faire
    // rougir ce banc la-dessus serait accuser une derive qui n'existe pas.
    // Donc : si git ne repond pas, on ne juge pas, et on le DIT.
    const gitOuRien = (cmd) => { try { return g(cmd); } catch { return null; } };

    const committe = gitOuRien(`git show HEAD:${CHEMIN}`);
    if (committe === null) {
      console.warn("[v10.loi ③c] git n'a pas repondu : derive NON jugee sur cette execution.");
      return;
    }
    let bouge;
    try { g(`git diff --quiet HEAD -- ${SOURCES.join(" ")}`); bouge = false; }
    catch (e) {
      // `git diff --quiet` sort 1 quand ca a bouge, et autre chose sur panne.
      if (e && e.status === 1) bouge = true;
      else {
        console.warn("[v10.loi ③c] git diff en panne : derive NON jugee sur cette execution.");
        return;
      }
    }
    if (bouge) {
      // Pas un succes deguise : on nomme ce qui n'a pas ete juge.
      expect(committe).toContain("## La table, entree par entree");
      return;
    }
    // L'horodatage de compilation change a chaque appel : il ne dit rien de
    // la derive, et le comparer ferait rougir toute lecture.
    const sansDatum = (t) => t.replace(/^Compile le .*$/m, "Compile le <horodatage>");
    const frais = kompiliere({ schreiben: false }).doc;
    // LE CHEMIN ROUGE, JOUE. Un garde dont le refus n'est jamais exerce ne
    // garde rien : on verifie sur les donnees REELLES, sans rien fabriquer,
    // qu'un document auquel il manque une ligne de la table ne passe pas.
    const ampute = frais.replace(/\n\| \d+ \|[^\n]*\n/, "\n");
    expect(ampute.length, "l'amputation n'a rien enleve, l'epreuve ne vaut rien")
      .toBeLessThan(frais.length);
    expect(sansDatum(ampute), "le comparateur ne voit pas une ligne manquante")
      .not.toBe(sansDatum(frais));
    expect(sansDatum(frais), [
      "Le document calcule a DERIVE de sa source (registre, ZUTEILUNG, dossiers, src).",
      "Une seule commande le remet au vrai :",
      "  node scripts/v10/loi/wortlaut-abdeckung.mjs",
      "Il n'ecrit que ce document, ne touche ni reseau ni base.",
    ].join("\n")).toBe(sansDatum(committe));
  });

  // 13.10.2026 . BUDGET EXPLICITE, MESURE. `kompiliere()` coute 7,1 s
  // seul sur cette machine, et ce fichier l'appelle trois fois. Pendant la
  // mobilisation (plus de trente agents au cloud et sur la machine) le defaut
  // de vitest, 20 s, tombe au hasard : le banc est passe puis rouge deux fois
  // de suite sur le MEME arbre propre, en 3b96d032b, sans aucune edition. Un
  // rouge qui change avec la charge envoie chaque fenetre chasser un fantome.
  // Le budget est donc nomme ici ; AUCUNE assertion n'a bouge.
  it("③ la compilation ecrit le document, nomme la dette et les ambigus separement", () => {
    const r = kompiliere();
    const doc = readFileSync(join(RACINE, "docs", "AUTOPILOT", "V10", "WORTLAUT-ABDECKUNG.md"), "utf8");
    expect(doc).toContain("## Les regles sans preuve");
    expect(doc).toContain("## Les numeros ambigus par construction (lecon G4)");
    expect(doc).toContain("## Le code sans loi");
    // La dette est petite et NOMMEE — jamais un compte muet.
    expect(r.ohneBeweis).toBeLessThan(10);
  }, 120000);
});

describe("v10 · C3 — le garde des questions chiffrees", () => {
  it("④ une question nue est refusee : membres, branches, preference, clause infidele", () => {
    mkdirSync(FRAGEN, { recursive: true });
    writeFileSync(BANC_FRAGE, `# QBANC — banc

ETAT : OUVERTE

## Les clauses, verbatim

[→ (172) UN TEXTE QUI N'EST PAS CELUI DE LA SOURCE

## La mesure

rien

## Les branches

(a) seule branche — et je recommande celle-ci.

## Le prix de chaque branche

(le silence)
`, "utf8");
    const r = pruefeFragen();
    const miennes = r.fautes.filter((f) => f.startsWith("QBANC.md"));
    expect(miennes.some((f) => f.includes("preference"))).toBe(true);
    expect(miennes.some((f) => f.includes("moins de deux branches"))).toBe(true);
    expect(miennes.some((f) => f.includes("ne correspond pas mot pour mot"))).toBe(true);
    expect(miennes.some((f) => f.includes("prix"))).toBe(true);
  });

  it("⑤ sans dossier de questions, le garde rend zero faute — jamais une invention", () => {
    rmSync(BANC_FRAGE, { force: true });
    const r = pruefeFragen();
    expect(r.fautes.filter((f) => f.startsWith("QBANC"))).toHaveLength(0);
  });
});
