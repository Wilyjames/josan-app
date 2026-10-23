// ===========================================================================
//  ABW-EINSATZLEITER-STAMM-REFUS-MUET · 23.10.2026 — LA COQUE IGNORAIT LA
//  REPONSE DE LA PORTE.
//
//  CE QUI A ETE MESURE (S1-bureau, staging du train 2, kampagne 8cc2ba352) :
//  sous `einsatzleiter`, l'ecriture du Telefon d'Alice Muster dans les
//  Stammdaten est REFUSEE et ne persiste pas — et l'ecran ne dit RIEN. Un clic
//  sans reponse est exactement ce que Wilfrid ne veut plus voir.
//
//  CE QUE JE PEUX FERMER DE MON COTE, et c'est un vrai trou de ma coque :
//  `stammdatenSchreiben` (src/lib/lohnsaetze.js:645-650) rend `ok` et peut
//  rendre `false` — c'est ainsi que la maison nomme « le serveur n'a pas
//  ecrit » quand le refus remonte par le miroir (le `if (st === 403) return
//  false` que storage.js:747 cite). La meme fonction, DEUX CENTS LIGNES PLUS
//  HAUT, LEVE sur ce meme `false` pour la cle de paie (`:589-596`). Mais
//  `mutiereStammdaten`, dans MA coque, jetait la reponse : il attendait la
//  promesse sans regarder sa valeur, puis posait l'optimiste comme verite et
//  rendait la semaine. Aucune erreur ne partait, donc le `catch` de `upd`
//  (App.jsx:18561) — qui, lui, dit bien son motif — ne tirait JAMAIS.
//
//  CE QUE CE BANC NE PROUVE PAS. Je n'ai ni navigateur ni compte staging : je
//  ne peux pas dire que c'est CE chemin qui a produit le silence mesure. Le
//  second candidat est nomme et route (voir ROUTAGE.jsonl) : `istVerweigert`
//  (storage.js:13-16) ne reconnait un refus que par un `status` 4xx NUMERIQUE,
//  alors que `istRechtRefus` (data/repositories/planung.js:436) reconnait le
//  meme refus par `code === "42501"` ou « Keine Berechtigung ». Un refus qui
//  porte le code et pas le statut est donc NOMME HORS LIGNE : mis en file en
//  silence, l'ecran garde la valeur tapee, et rien n'est dit. C'est la faute
//  que storage.js:745-752 raconte avoir deja fermee une fois — avec un
//  predicat qui ne lit pas ce que l'autre lit.
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import auto from "../i18n.auto.js";

const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const REFUS = "Stammdaten nicht gespeichert — der Server hat die Änderung abgelehnt.";

describe("STAMM-REFUS-MUET · la coque ne jette plus la reponse de la porte", () => {
  it("① `mutiereStammdaten` REGARDE ce que la porte repond", () => {
    const i = APP.indexOf("const mutiereStammdaten=useCallback(");
    expect(i, "mutiereStammdaten a disparu de la coque").toBeGreaterThan(0);
    // Le corps, borne par la DECLARATION SUIVANTE de meme indentation — jamais
    // par une fenetre de taille fixe (le chantier des fenetres du 17.10).
    const apres = APP.slice(i);
    const fin = apres.search(/\n  \/\/ =+\n|\n  const [a-zA-Z]+=(?!useCallback\(\(mutation\))/);
    const corps = fin > 0 ? apres.slice(0, fin) : apres;
    expect(corps).toContain("stammdatenSchreiben(");
    expect(corps, "la valeur rendue par la porte doit etre LUE, pas jetee")
      .toMatch(/(const|let)\s+\w+\s*=\s*await stammdatenSchreiben\(/);
  });

  it("② un refus de la porte (`false`) devient une erreur qui remonte a l'appelant", () => {
    const i = APP.indexOf("const mutiereStammdaten=useCallback(");
    const corps = APP.slice(i, i + 1800);
    expect(corps, "`false` est la facon dont la maison dit « le serveur n'a pas ecrit »")
      .toMatch(/===\s*false/);
    expect(corps, "et un refus se JETTE, comme la cle de paie le fait deja")
      .toMatch(/throw new Error\(/);
  });

  it("③ l'appelant dit son motif — la chaine va donc jusqu'a l'ecran", () => {
    // `upd` est la porte unique des champs de la fiche (nom, start, tel,
    // geburtstag, email…) : son catch existait AVANT ce correctif, et c'est
    // precisement pour cela que la coque n'avait qu'a lui donner une erreur.
    expect(APP).toContain('}catch(e){toast(tt(schreibFehlerText(e)),"err");return;}');
    expect(APP, "le champ Telefon passe bien par cette porte")
      .toContain('onSpeichern={v=>upd(m.id,"tel",v)}');
  });

  it("④ le motif du refus est une cle du dictionnaire dans les CINQ langues", () => {
    // `schreibFehlerText` rend `e.message` TEL QUEL (storage.js:332) et l'ecran
    // le passe par `tt()` : sans cles, le refus sortirait en allemand nu.
    expect(APP).toContain(REFUS);
    const ok = LANGUES.filter((l) => auto[l] && auto[l][REFUS]);
    expect(ok, "refus non traduit : il sortirait en allemand nu").toEqual(LANGUES);
    for (const l of LANGUES) expect(auto[l][REFUS]).not.toBe(REFUS);
  });
});
