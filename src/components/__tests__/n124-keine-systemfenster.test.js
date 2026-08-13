// ============================================================
//  13.08 · DÉFAUT n°124 — LES FENÊTRES SYSTÈME ÉTAIENT REVENUES.
//
//  Décision du 10.08, écrite dans App.jsx : la boîte de la maison « remplace
//  les fenêtres système — invisibles en WebView native, incapables de dire ce
//  qu'on perd, et validées d'un geste distrait ».
//
//  Trouvé en finissant S-150, au moment d'effacer `FINALTEST-UK-01` :
//  cliquer « 🗑 Löschen » sur un logement ne faisait **RIEN**. Le `prompt()`
//  ne s'ouvrait pas, et rien ne le disait. Sur une suppression, c'est le pire
//  des silences — la personne clique, réessaie, et finit par croire l'app
//  cassée.
//
//  Dix `prompt()` subsistaient, TOUS dans Unterkunft et Fahrgemeinschaft —
//  les deux modules nés les 07 et 08.08, après que la règle a été posée
//  ailleurs. **Même motif que le n°121** : un module né après la règle ne
//  l'apprend pas tout seul. C'est la deuxième fois que ce journal rencontre
//  cette forme-là, et ce banc existe pour qu'il n'y ait pas de troisième.
//
//  ATTENTION AU REMÈDE : `prompt(message, défaut)` savait PRÉ-REMPLIR. Le
//  Treffpunkt actuel, le montant dû. Remplacer sans porter `vorgabe` aurait
//  fait retaper ces valeurs à la main — une correction qui dégrade est une
//  correction ratée.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";

/** Tous les fichiers d'interface de l'app. */
function sources(dir, out = []) {
  for (const e of readdirSync(dir)) {
    const p = `${dir}/${e}`;
    if (statSync(p).isDirectory()) { if (e !== "__tests__") sources(p, out); }
    else if (/\.(jsx|js)$/.test(e)) out.push(p);
  }
  return out;
}
const RACINE = new URL("../../", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1");
const FICHIERS = sources(RACINE).filter((p) => !/i18n\.(auto\.)?js$/.test(p));

/** Un APPEL à une fenêtre système — pas une mention en commentaire. */
const APPEL = /(^|[^\w.])(window\.)?(prompt|confirm|alert)\s*\(/;
const sansCommentaires = (s) => s
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n");

describe("n°124 · aucune fenêtre système dans l'app", () => {
  it("① plus un seul prompt / confirm / alert", () => {
    const coupables = [];
    for (const p of FICHIERS) {
      const src = sansCommentaires(readFileSync(p, "utf8"));
      if (APPEL.test(src)) coupables.push(p.split(/[/\\]/).slice(-2).join("/"));
    }
    expect(coupables, coupables.join(" · ")).toEqual([]);
  });

  it("② les deux modules qui les portaient utilisent la boîte de la maison", () => {
    for (const f of [
      "modules/unterkunft/components/UnterkunftHaeuser.jsx",
      "modules/unterkunft/components/UnterkunftVertraege.jsx",
      "modules/unterkunft/components/UnterkunftZuordnungen.jsx",
      "modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx",
      "modules/fahrgemeinschaft/components/FgProbleme.jsx",
      "modules/fahrgemeinschaft/components/FgVorschlaege.jsx",
    ]) {
      const src = readFileSync(`${RACINE}${f}`, "utf8");
      expect(src, f).toMatch(/import \{ frage \} from/);
    }
  });

  it("③ la suppression d'un logement exige le mot ET le motif", () => {
    const src = readFileSync(`${RACINE}modules/unterkunft/components/UnterkunftHaeuser.jsx`, "utf8");
    expect(src).toMatch(/titel: tt\("Unterkunft wirklich löschen\?"\)/);
    expect(src, "le mot de sécurité, comme pour une Baustelle").toMatch(/wort: tt\("LÖSCHEN"\)/);
    expect(src, "le motif, qui part au Verlauf").toMatch(/pflicht: true/);
    expect(src, "et la maison est NOMMÉE").toMatch(/text: u\.name \|\| u\.id/);
  });

  it("④ la suppression d'un trajet aussi", () => {
    const src = readFileSync(`${RACINE}modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx`, "utf8");
    expect(src).toMatch(/titel: tt\("Fahrt wirklich löschen\?"\)/);
    expect(src).toMatch(/wort: tt\("LÖSCHEN"\)/);
  });

  it("⑤ le pré-remplissage survit au remplacement — sinon on dégrade", () => {
    const boite = readFileSync(`${RACINE}components/Bestaetigen.jsx`, "utf8");
    expect(boite, "`vorgabe` remplace le 2e argument de prompt()")
      .toMatch(/useState\(\(eingabe && eingabe\.vorgabe\) \|\| ""\)/);
    const fg = readFileSync(`${RACINE}modules/fahrgemeinschaft/components/FgVorschlaege.jsx`, "utf8");
    expect(fg, "le Treffpunkt actuel reste proposé").toMatch(/vorgabe: f\.treffpunkt \|\| ""/);
  });

  it("⑥ un motif OPTIONNEL le reste — on ne durcit pas en passant", () => {
    // La fin d'une Zuordnung n'exigeait pas de motif. Le remplacement ne doit
    // pas en profiter pour ajouter une contrainte que personne n'a demandée.
    const src = readFileSync(`${RACINE}modules/unterkunft/components/UnterkunftZuordnungen.jsx`, "utf8");
    expect(src).toMatch(/label: tt\("Grund \(optional\)"\), pflicht: false/);
  });
});
