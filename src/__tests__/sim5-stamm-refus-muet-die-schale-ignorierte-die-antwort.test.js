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
//  alors que `istRechtRefus` (data/repositories/planung.js:506) reconnait le
//  meme refus par `code === "42501"` ou « Keine Berechtigung ». Un refus qui
//  porte le code et pas le statut est donc NOMME HORS LIGNE : mis en file en
//  silence, l'ecran garde la valeur tapee, et rien n'est dit. C'est la faute
//  que storage.js:745-752 raconte avoir deja fermee une fois — avec un
//  predicat qui ne lit pas ce que l'autre lit.
//
//  REMESURE SUR LE TRAIN (23.10, apres fusion de sim5/train-3-compo) — ET
//  ELLE SE RETOURNE CONTRE MA PROPRE CORRECTION. `mutiereStammdaten` ecrit
//  par `sSet`, et `sSet` NE REND JAMAIS `false` : il JETTE (storage.js, la
//  branche `if(verweigert){meldeSchreiben(key);throw e;}`, et aucun `return
//  false` dans son ecrivain interne). Le `false` existe chez l'AUTRE point
//  d'ecriture, `spiegelSchreiben` (App.jsx:1927, `.catch(e=>{… return
//  false})`). Donc la garde `ok===false` posee en :2463 est JUSTE mais
//  DORMANTE pour ce chemin-ci : elle parle le jour ou ce point d'ecriture
//  change, pas aujourd'hui. Ce qui dit le refus du champ Telefon AUJOURD'HUI,
//  c'est le JET de `sSet`, rendu a l'ecran par le `catch` de `upd` (clause
//  ③) — et il porte le message du serveur, pas une phrase de la maison.
//  Je l'ecris ici plutot que de laisser la garde passer pour la fermeture.
//
//  CE QUE LA REMESURE A TROUVE EN PLUS, et qui est le vrai silence : les
//  DEUX phrases de refus constantes de `stammdatenSchreiben` n'etaient des
//  cles dans AUCUNE langue (clause ⑤), et l'une des deux n'arrive meme pas
//  jusqu'a `tt()` (clause ⑦). Aucun domaine de `SCHREIB_BEREICHE` ne
//  s'appelle `stammdaten` — 51 domaines mesures sur le train, aucun : le
//  blob n'a PAS d'autorite de role, et le fichier source dit que c'est
//  voulu (« fermer tout `app:stammdaten` casserait des circuits reels »).
//  Je ne fabrique donc aucune liste de profils et je ne pose aucune moitie
//  d'ecran en lecture seule : il n'y a pas d'autorite a lire.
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

  it("⑤ les refus CONSTANTS de la porte des Stammdaten parlent tous cinq langues", () => {
    // La porte jette deux phrases de la maison, et `schreibFehlerText` les
    // rend TELLES QUELLES. Le balayage part de la SOURCE, jamais d'une liste
    // recopiee : une phrase ajoutee demain est comptee sans toucher au banc.
    const LS = fs.readFileSync(path.resolve("src/lib/lohnsaetze.js"), "utf8");
    const phrases = [...new Set(
      [...LS.matchAll(/new Error\("((?:[^"\\]|\\.)*)"\)/g)].map((m) => JSON.parse('"' + m[1] + '"'))
    )];
    expect(phrases.length, "la porte jette au moins ses deux phrases connues")
      .toBeGreaterThanOrEqual(2);
    const muets = phrases.filter((t) => LANGUES.some((l) => !auto[l] || !auto[l][t]));
    expect(muets, "refus en allemand nu — l'ecran dirait une phrase que personne ne lit")
      .toEqual([]);
  });

  it("⑥ le refus du regime documentaire atteint vraiment l'ecran", () => {
    // Celui-la n'est pas theorique : il passe par les DEUX appelants, il ne
    // porte PAS `bereitsGemeldet`, et il finit donc dans `tt()`.
    const LS = fs.readFileSync(path.resolve("src/lib/lohnsaetze.js"), "utf8");
    const i = LS.indexOf("if (!darfDokumentRegel(drole))");
    expect(i, "la garde du regime documentaire existe").toBeGreaterThan(-1);
    const garde = LS.slice(i, LS.indexOf("schreibAbsichtMerken(STAMMDATEN_KEY)", i));
    expect(garde, "elle REFUSE au lieu d'elider en silence").toMatch(/throw new Error\(/);
    expect(garde, "et elle ne se declare pas deja annoncee").not.toMatch(/bereitsGemeldet/);
  });

  it("⑦ CRAN — un seul refus se declare « deja annonce », et c'est le silence qui reste", () => {
    // `bereitsGemeldet` promet « quelqu'un l'a dit ».
    //
    // 23.10.2026 — CETTE PREMISSE A ETE REPAREE, ET PAR LA SOURCE QUE CETTE
    // CLAUSE NOMMAIT. Elle disait : « personne ne l'a dit : `spiegelSchreiben`
    // ne toaste que la COLLISION et rend `false` en silence pour tout le reste
    // (console.warn) ». Le commit 2b34c7817 fait parler ce chemin-la — la
    // regle etait d ailleurs ecrite dans projektionen.js:42 (« toute autre
    // clef … son refus se DIT »). Le drapeau tient donc sa promesse.
    //
    // ET MA PROPRE CLAUSE ETAIT UN GEL, PAS UN CRAN : elle exigeait EXACTEMENT
    // un lecteur du drapeau dans App.jsx. Reparer le silence en a ajoute un
    // second (le miroir lui-meme), et ce banc est devenu rouge — pousse rouge,
    // et je ne l'ai pas vu parce que j'avais lance les bancs de collision et
    // pas celui-ci. La faute est double et elle est a moi : un gel, et un
    // rouge non relu.
    //
    // CE QUI EST EPINGLE DESORMAIS, et qui vaut avant comme apres :
    //  · au plus UN endroit POSE le drapeau (vrai cran : il peut tomber a 0) ;
    //  · chaque lecture du drapeau dans la coque sert a EVITER UNE SECONDE
    //    VOIX (`!…bereitsGemeldet` devant un `toast(`), jamais a en supprimer
    //    la seule — c'est cela, et non leur nombre, qui est l'invariant.
    const LS = fs.readFileSync(path.resolve("src/lib/lohnsaetze.js"), "utf8");
    const poses = (LS.match(/bereitsGemeldet\s*=\s*true/g) || []).length;
    expect(poses, "un refus de plus qui se dit deja annonce = un silence de plus")
      .toBeLessThanOrEqual(1);
    const lectures = APP.split("\n").filter((l) => l.includes("bereitsGemeldet"));
    expect(lectures.length, "la coque lit bien le drapeau").toBeGreaterThan(0);
    for (const l of lectures) {
      expect(l, "le drapeau ne sert qu'a eviter une SECONDE voix : " + l.trim().slice(0, 60))
        .toMatch(/!\s*e\??\.?\??\.?bereitsGemeldet/);
      expect(l, "et juste devant une parole : " + l.trim().slice(0, 60)).toContain("toast(");
    }
    // Et la promesse est tenue a la source : le miroir parle aussi hors
    // collision (2b34c7817), donc une seconde voix supprimee est bien un
    // doublon, jamais le seul mot.
    expect(APP, "le miroir parle hors collision")
      .toMatch(/if\(!istKollision\(e\)\)\{console\.warn\("\[storage\]",key,e\);if\(!istProjektion\(key\)/);
  });
});
