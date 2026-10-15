// ============================================================
//  LAUF 4 · LOT D2 · LA MÉTHODE DE LA SEPTIÈME ESPÈCE, ET SA CONDITION
//
//  La règle que j'ai trouvée cette nuit :
//    « Un PASS né de "rien n'a été mesuré" qui devient FAIL quand la chose
//      est enfin mesurée n'est pas une régression : c'est l'instrument qui
//      s'éveille. »
//  J'ai demandé qu'elle ne soit JAMAIS inscrite sans sa condition :
//    « le code de la porte n'a pas bougé entre les deux relevés, ET on l'a
//      établi PAR L'HISTORIQUE, pas par lecture. »
//  Ce banc existe pour que la condition ne puisse plus être oubliée : il
//  mesure l'OUTIL qui la porte (`outils/D2/eveil-ou-defaut.mjs`), parce
//  qu'une règle dont la preuve est une commande ne peut plus être invoquée
//  sans sa preuve.
//
//  CE QU'IL VÉRIFIE :
//   ① L'EXTRACTION DU CORPS NE PREND PAS LE PARAMÉTRAGE POUR LE CORPS.
//      C'est le bug que cet outil a eu et qui l'aurait rendu MENTEUR : la
//      première accolade après la déclaration est le paramétrage quand la
//      porte déstructure (`async hinterlegen(eintrag, { akteur, drole })`).
//      En la prenant, on extrayait UNE ligne, identique dans toutes les
//      versions — donc deux empreintes toujours égales, donc « ÉVEIL »
//      prononcé même pour une porte qui avait changé. Vu sur la sortie de
//      l'outil lui-même : « 1 → 1 lignes » pour une porte de 43 lignes.
//   ② LE DISCRIMINATEUR DÉTECTE UN VRAI CHANGEMENT — et il le détecte là où
//      un COMPTE DE LIGNES ne le verrait pas. Mon propre correctif de
//      `zeitraumZuordnen` a gardé le même nombre de lignes (décalage nul) en
//      changeant le corps : l'empreinte bouge, le compte non. Encore la même
//      leçon : un total ne prouve pas sa population.
//   ③ ET IL DÉTECTE L'IMMOBILITÉ, sinon il ne prouverait rien.
//   ④ UN BANC N'EST JAMAIS UNE PORTE : le résolveur écarte les fichiers de
//      banc, sinon un banc qui cite une déclaration dans un `toContain`
//      devient candidat. (Mon premier banc de la nuit s'était compté
//      lui-même parmi les lecteurs ; même piège, autre endroit.)
//   ⑤ L'OUTIL REND « ÉVEIL » quand les deux moitiés sont prouvées,
//   ⑥ et il REFUSE DE CONCLURE quand la signature manque — c'est tout
//      l'intérêt : il dit « INDÉTERMINÉ », jamais « éveil par défaut ».
// ============================================================
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

const RACINE = "/home/user/josan-app";
const OUTIL = "docs/AUTOPILOT/VT2609/LAUF-4/outils/D2/eveil-ou-defaut.mjs";
const { corpsDePorte, ancrage, excursions } = await import(`${RACINE}/${OUTIL}`);

const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28, cwd: RACINE });
const emp = (s) => createHash("sha256").update(String(s)).digest("hex").slice(0, 12);
const lignes = (s) => String(s).split("\n").length;

/** L'outil, joué pour de vrai. Il sort 0 sur ÉVEIL, non-zéro sinon. */
const jouer = (...args) => {
  try {
    return { code: 0, out: execFileSync("node", [OUTIL, ...args], { encoding: "utf8", cwd: RACINE }) };
  } catch (e) {
    return { code: e.status == null ? -1 : e.status, out: String(e.stdout || "") + String(e.stderr || "") };
  }
};

describe("① le paramétrage n'est pas le corps", () => {
  const SRC = readFileSync(`${RACINE}/src/modules/dateien/lohnexport.js`, "utf8");

  it("`hinterlegen` rend son VRAI corps, pas sa liste d'arguments", () => {
    const corps = corpsDePorte(SRC, "hinterlegen");
    expect(corps, "le corps est borné").toBeTruthy();
    expect(lignes(corps), "une porte de cette taille n'a pas un corps d'une ligne").toBeGreaterThan(20);
    expect(corps, "et il contient bien l'écriture de la porte").toContain("sSet(LOHNEXPORT_KEY");
    // le piège, nommé : ce n'est PAS l'objet de paramètres
    expect(corps.trim(), "ce n'est pas `{ akteur, drole }`").not.toMatch(/^\{\s*akteur/);
  });

  it("et l'outil refuse de conclure sur un corps d'une seule ligne", () => {
    const T = readFileSync(`${RACINE}/${OUTIL}`, "utf8");
    expect(T, "le garde-fou est écrit").toContain("nAvant < 2 || nApres < 2");
    expect(T).toContain("extraction douteuse");
  });
});

// Les empreintes du corps de `zeitraumZuordnen` tout au long de l'historique
// de son fichier — cherchées, jamais écrites à la main : un numéro de commit
// écrit à la main vieillit comme un numéro de ligne.
const serie = (() => {
  const f = "src/modules/ln/rechnungRepository.js";
  const commits = git("log", "--format=%H", "--", f).trim().split("\n").filter(Boolean);
  const out = [];
  for (const c of commits) {
    let src; try { src = git("show", `${c}:${f}`); } catch { continue; }
    const b = corpsDePorte(src, "zeitraumZuordnen");
    if (b) out.push({ commit: c, emp: emp(b), n: lignes(b) });
  }
  return out;
})();

describe("② le discriminateur détecte un vrai changement", () => {
  it("l'historique de `zeitraumZuordnen` porte plusieurs corps distincts", () => {
    expect(serie.length, "plusieurs versions lues").toBeGreaterThan(2);
    expect(new Set(serie.map((x) => x.emp)).size, "et elles ne sont pas toutes identiques").toBeGreaterThan(1);
  });

  it("et il le détecte là où un COMPTE DE LIGNES ne verrait rien", () => {
    // Deux versions voisines avec le MÊME nombre de lignes et un corps
    // DIFFÉRENT : c'est exactement ce que produit un correctif à décalage nul.
    const piege = serie.some((a, i) =>
      i + 1 < serie.length && a.n === serie[i + 1].n && a.emp !== serie[i + 1].emp);
    expect(piege, "un correctif à décalage nul change le corps sans changer le compte").toBe(true);
  });
});

describe("③ et il détecte l'immobilité", () => {
  it("deux versions voisines au corps identique existent aussi", () => {
    const immobile = serie.some((a, i) => i + 1 < serie.length && a.emp === serie[i + 1].emp);
    expect(immobile, "un commit qui ne touche pas cette porte laisse son corps intact").toBe(true);
  });
});

describe("④ un banc n'est jamais une porte", () => {
  it("le résolveur écarte les fichiers de banc", () => {
    const T = readFileSync(`${RACINE}/${OUTIL}`, "utf8");
    expect(T).toContain("UN BANC N'EST JAMAIS UNE PORTE");
    expect(T).toMatch(/estBanc\s*=\s*\(f\)\s*=>/);
    expect(T).toContain("__tests__");
  });
});

describe("⑤ joué : l'outil rend ÉVEIL quand les deux moitiés sont prouvées", () => {
  it("sur `lohnExportRepository.hinterlegen`, PASS → FAIL", () => {
    const r = jouer("--preuve", "BEWEIS-BANC-2026-12-04.jsonl",
      "--geste", "2026-12-04|lohn|datev-november|2026-11#v3", "--kontrolle", "IDEMPOTENCE");
    expect(r.code, "sortie 0 = éveil prouvé").toBe(0);
    expect(r.out).toContain("BASCULE     IDEMPOTENCE : PASS → FAIL");
    expect(r.out, "le corps est immobile, et non pas d'une ligne").toMatch(/CORPS {7}(\w+) → \1 {2}\(43 → 43 lignes\)/);
    expect(r.out).toContain("ÉVEIL");
    expect(r.out, "la signature POSITIVE est nommée").toContain("AUDIT quitte NICHT_SPIELBAR");
    expect(r.out, "et l'établissement est dit").toContain("PAR L'HISTORIQUE");
  });
});

describe("⑥ et il REFUSE de conclure quand la signature manque", () => {
  // CE QUE CETTE CLAUSE A DÛ CHANGER, ET POURQUOI JE LE LAISSE ÉCRIT.
  // J'avais pris pour exemple d'INDÉTERMINÉ le geste
  // `2026-11-26|mitarbeiter|schicht-bestaetigen|M01-B05-1300#v3`
  // (`bestaetigungRepository.antwort`). La clause PASSAIT — et elle ne
  // mesurait RIEN : l'outil lisait alors le corps de l'HOMONYME `kv.antwort`,
  // immobile, au lieu de la porte réelle, qui avait bougé d'une ligne. Le
  // conteneur corrigé, le même geste rend PORTE BOUGÉE, et c'est le vrai
  // verdict. C'EST LA SEPTIÈME ESPÈCE APPLIQUÉE À MON PROPRE BANC : un PASS né
  // de « rien n'a été mesuré » qui devient FAIL quand la chose est enfin
  // mesurée. Et sa condition obligatoire est remplie DANS L'AUTRE SENS : ici
  // c'est l'INSTRUMENT qui a bougé et le code de l'app qui est resté — établi
  // par l'historique du fichier, pas par lecture. Je garde donc le geste, avec
  // le verdict juste, et je prends pour l'INDÉTERMINÉ un geste qui l'est pour
  // de vrai.
  it("le geste que je citais rend PORTE BOUGÉE, et c'était MOI qui mesurais mal", () => {
    const r = jouer("--preuve", "BEWEIS-BANC-2026-11-26.jsonl",
      "--geste", "2026-11-26|mitarbeiter|schicht-bestaetigen|M01-B05-1300#v3", "--kontrolle", "IDEMPOTENCE");
    expect(r.code, "non-zéro : il n'a PAS conclu à l'éveil").not.toBe(0);
    expect(r.out, "la porte réelle est nommée").toContain('PORTE DANS  « _bestaetigungRepositoryRoh »');
    expect(r.out, "et son corps a BOUGÉ").toContain("CORPS       a7fcbf3c7b90 → 5ae1442307f8");
    expect(r.out).toContain("PORTE BOUGÉE");
    expect(r.out, "et la règle est écartée explicitement").toContain("NE S'APPLIQUE PAS");
  });

  it("corps immobile mais aucun contrôle ne quitte NICHT_SPIELBAR → INDÉTERMINÉ", () => {
    const r = jouer("--preuve", "BEWEIS-BANC-2026-11-26.jsonl",
      "--geste", "2026-11-26|fahrgemeinschaft|passage|fgVorschlagRepository.speichern#kontrolle",
      "--kontrolle", "AUDIT");
    expect(r.code, "non-zéro : il n'a PAS conclu à l'éveil").not.toBe(0);
    expect(r.out).toContain("INDÉTERMINÉ");
    expect(r.out).toContain("NE PAS classer en éveil");
    expect(r.out, "et il dit où chercher à la place").toMatch(/graine, fixture, adaptateur/);
  });

  it("et sans bascule dans l'historique, il le dit plutôt que d'inventer", () => {
    const r = jouer("--preuve", "BEWEIS-BANC-2026-12-04.jsonl",
      "--geste", "2026-12-04|lohn|datev-november|2026-11#v3", "--kontrolle", "GOOD ACTOR");
    expect(r.code).not.toBe(0);
    expect(r.out).toContain("SANS BASCULE");
  });
});

// ------------------------------------------------------------
//  ⑦ LES LIMITES DE LA MÉTHODE, MESURÉES ET ATTACHÉES AU VERDICT
//
//  La coordination m'a créditée d'un avantage que je n'ai pas : « tu compares
//  des empreintes de corps, donc tu as aussi la robustesse au changement
//  suivi d'un retour en arrière ». FAUX, et c'est mesuré ici.
//    · Mon ancrage est le COMMIT DE PREUVES, pas le socle du rejeu : entre
//      l'heure où le rejeu tourne et celle où sa preuve est déposée, le code
//      a pu bouger. Sur les relevés de cette campagne, UN SEUL nomme son
//      socle. L'outil le dit maintenant, à chaque verdict.
//    · Et comparer deux bouts ne voit PAS un A → B → A. Pour la question
//      posée les deux bouts suffisent — aucune mesure n'a lieu entre eux —
//      mais l'ancrage étant approximatif, un détour peut enjamber l'heure
//      réelle d'un rejeu. L'outil relève donc les détours et les DIT.
// ------------------------------------------------------------
describe("⑦ les limites sont mesurées, et elles voyagent avec le verdict", () => {
  it("l'ancrage est EXACT quand le relevé nomme son socle, approximatif sinon", () => {
    const nomme = git("log", "--format=%H", "-80", "--", "docs/AUTOPILOT/VT2609/LAUF-4")
      .trim().split("\n").filter(Boolean)
      .map((c) => ({ c, msg: git("log", "-1", "--format=%B", c) }))
      .find((x) => /\bsocle\s+[0-9a-f]{7,40}\b/i.test(x.msg));
    expect(nomme, "au moins un relevé nomme son socle").toBeTruthy();
    expect(ancrage(nomme.c).exact, "celui-là est ancré exactement").toBe(true);

    // « instrument figé <sha> » ne compte PAS comme socle : l'instrument,
    // ce sont les scripts du banc, pas le code de l'app.
    const instrument = git("log", "--format=%H", "-80", "--", "docs/AUTOPILOT/VT2609/LAUF-4")
      .trim().split("\n").filter(Boolean)
      .map((c) => ({ c, msg: git("log", "-1", "--format=%B", c) }))
      .find((x) => /instrument fig/i.test(x.msg) && !/\bsocle\s+[0-9a-f]{7,40}\b/i.test(x.msg));
    if (instrument) expect(ancrage(instrument.c).exact, "l'instrument n'est pas un socle").toBe(false);
  });

  it("les détours du corps sont relevés sur tout le chemin, pas seulement aux bouts", () => {
    const f = "src/modules/ln/rechnungRepository.js";
    const commits = git("log", "--format=%H", "--", f).trim().split("\n").filter(Boolean);
    const vieux = commits[commits.length - 1], neuf = commits[0];
    const chemin = excursions(f, "zeitraumZuordnen", vieux, neuf);
    expect(chemin.size, "plusieurs corps distincts sur le chemin").toBeGreaterThan(1);
  });

  it("et un ÉVEIL imprime sa limite d'ancrage au lieu de la taire", () => {
    const r = jouer("--preuve", "BEWEIS-BANC-2026-12-04.jsonl",
      "--geste", "2026-12-04|lohn|datev-november|2026-11#v3", "--kontrolle", "IDEMPOTENCE");
    expect(r.code).toBe(0);
    expect(r.out, "l'ancrage est nommé").toContain("ANCRAGE");
    expect(r.out, "et son approximation est dite dans le verdict même").toContain("LIMITE");
    expect(r.out).toContain("pas le socle du rejeu");
  });
});
