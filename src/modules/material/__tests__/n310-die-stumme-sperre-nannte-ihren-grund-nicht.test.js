// ============================================================
//  n°310 — LA SERRURE MUETTE.  (21.08.2026, terrain du TEST 63)
//
//  LE FAIT, MESURÉ À L'ÉCRAN en production (chunk `index-DfxJyufe.js`,
//  `Mitarbeiter-Ansicht › Alex Nguefack ▸ Material`) : CINQ contrôles
//  `disabled` par le verrou de la vue empruntée, et le `title` qui dit
//  POURQUOI présent sur TROIS seulement.
//
//      📷 QR-Code scannen          → title = « Nur-Ansicht — … »   ✓
//      ✗ Ablehnen                  → title = « Nur-Ansicht — … »   ✓
//      ↩ Ins Lager zurückbringen   → title = « Nur-Ansicht — … »   ✓
//      ✓ Alles annehmen            → title = (AUCUN)               ✗
//      ◐ Nur teilweise …           → title = (AUCUN)               ✗
//
//  Le second est le contrôle même de la RÉCEPTION PARTIELLE, sujet du
//  TEST 63 : sur un chantier, l'homme voit un bouton mort et n'apprend
//  rien. Le Wortlaut 162 est cité verbatim dans `roles.js` l. 380-381 :
//  « Les contrôles sont MASQUÉS OU INERTES, avec un mot qui dit
//  pourquoi. »
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT. `MA_ANSICHT_SPERRWORT`
//  est exporté par `lib/roles.js` (l. 402) avec, écrit au-dessus, sa
//  raison d'être : « Le mot à l'écran — un seul, POUR QUE LE MOTIF NE
//  VIEILLISSE PAS EN SIX ENDROITS DIFFÉRENTS. » Il l'a fait quand même :
//  cinq fichiers recopiaient le littéral, et douze contrôles ne le
//  lisaient nulle part.
//
//  BALAYAGE DE FAMILLE (le motif structurel, pas le fichier) — tout
//  contrôle désarmé par le `nurLesen` de la VUE EMPRUNTÉE
//  (`legacy/App.jsx` l. 8451 = `!maAnsichtSchreibrecht(viewAs)`), sans
//  le mot à portée :
//      MaterialMaBereich.jsx   ✓ Alles annehmen · ◐ Nur teilweise …
//                              · ◐ Teilannahme bestätigen        (3)
//      SakraLnBereich.jsx      2 dates du Zeitraum · hochladen ·
//                              korrigieren · neu hochladen · entfernen (6)
//      MaSonstigeAntraege.jsx  ✓ Ich tausche mit dir · ✕ Geht nicht  (2)
//      legacy/App.jsx          le sélecteur de thème du chat Dispo    (1)
//  → DOUZE. Et le `nurLesen` du PLANIFICATEUR (App.jsx l. 2336,
//  `!darfSchreiben("plan", …)`) est un AUTRE concept : ses trois
//  contrôles (l. 3667/3685/3771) sont HORS famille et non touchés.
//
//  VALEURS ATTENDUES : tirées du Wortlaut 162 et de `roles.js`, jamais
//  de l'implémentation jugée.
// ============================================================
import { describe, it, expect } from "vitest";
import { bisElementende } from "../../../__tests__/_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";
import { MA_ANSICHT_SPERRWORT, maAnsichtSchreibrecht } from "../../../lib/roles.js";

// Convention du dépôt (cf. n°136) : les chemins se résolvent par
// `import.meta.url`, pas par `__dirname` — les bancs sont des modules ESM.
const lire = (rel) => fs.readFileSync(new URL("../../../" + rel, import.meta.url), "utf8");

const MA_BEREICH = "modules/material/components/MaterialMaBereich.jsx";
const LN_BEREICH = "modules/ln/components/SakraLnBereich.jsx";
const ANTRAEGE = "modules/antraege/components/MaSonstigeAntraege.jsx";
const APP = "legacy/App.jsx";

// Les cinq fichiers qui recopiaient le littéral au lieu de lire l'autorité.
const FICHIERS_DU_MOT = [
  MA_BEREICH, LN_BEREICH, ANTRAEGE,
  "modules/chat/components/MaChatSchichten.jsx",
  "modules/kraftstoff/components/KraftstoffBereich.jsx",
  "modules/kraftstoff/components/MeineAnfragen.jsx",
  "modules/kraftstoff/components/TransaktionsChat.jsx",
];

/** Découpe grossière d'une balise JSX à partir de l'index de `disabled=`. */
function baliseAutour(src, idx) {
  let debut = src.lastIndexOf("<", idx);
  let fin = idx;
  let prof = 0;
  for (let i = idx; i < src.length; i++) {
    const c = src[i];
    if (c === "{") prof++;
    else if (c === "}") prof--;
    else if (c === ">" && prof <= 0) { fin = i; break; }
  }
  return src.slice(debut, fin + 1);
}

/** Tous les contrôles désarmés par `nurLesen`, avec ou sans le mot. */
function controlesNurLesen(src) {
  const out = [];
  const re = /disabled=\{[^}]*nurLesen[^}]*\}/g;
  let m;
  while ((m = re.exec(src))) {
    const balise = baliseAutour(src, m.index);
    out.push({ balise, aLeMot: /MA_ANSICHT_SPERRWORT/.test(balise) });
  }
  return out;
}

// ============================================================
//  ÉTAGE 1 — UNIT : la règle par sa surface exportée.
// ============================================================
describe("n°310 · UNIT — le mot du verrou est UNE valeur, et elle existe", () => {
  it("① `MA_ANSICHT_SPERRWORT` est une phrase non vide qui DIT pourquoi", () => {
    expect(typeof MA_ANSICHT_SPERRWORT).toBe("string");
    expect(MA_ANSICHT_SPERRWORT.trim().length).toBeGreaterThan(20);
    // Le mot doit nommer les deux moitiés du motif : la vue, et le
    // fait que rien n'est écrit au nom du salarié.
    expect(MA_ANSICHT_SPERRWORT).toMatch(/Nur-Ansicht/);
    expect(MA_ANSICHT_SPERRWORT).toMatch(/nichts gespeichert/);
  });

  it("② le verrou lui-même n'a pas bougé — la vue empruntée n'écrit pas", () => {
    expect(maAnsichtSchreibrecht(true).darfSchreiben).toBe(false);
    expect(maAnsichtSchreibrecht(false).darfSchreiben).toBe(true);
  });

  it("③ plus AUCUN fichier ne recopie le littéral : une seule autorité", () => {
    for (const f of FICHIERS_DU_MOT) {
      const s = lire(f);
      expect(s.includes(MA_ANSICHT_SPERRWORT), `littéral recopié dans ${f}`).toBe(false);
      expect(s, `${f} ne lit pas l'autorité`).toMatch(/MA_ANSICHT_SPERRWORT/);
    }
  });

  it("④ chaque fichier du mot l'IMPORTE de `lib/roles.js`", () => {
    for (const f of FICHIERS_DU_MOT) {
      if (f === APP) continue;
      const s = lire(f);
      expect(s, `${f} n'importe pas la constante`)
        .toMatch(/import \{[^}]*MA_ANSICHT_SPERRWORT[^}]*\} from ".*lib\/roles\.js"/);
    }
  });
});

// ============================================================
//  ÉTAGE 2 — LE DÉFAUT NOMMÉ : les trois issues de la remise.
// ============================================================
describe("n°310 · UNIT — les TROIS issues de la remise disent pourquoi", () => {
  const src = () => lire(MA_BEREICH);

  it("⑤ « ✓ Alles annehmen » porte le mot quand la vue est empruntée", () => {
    const b = src().match(/<button className="ma-mat-return" disabled=\{nurLesen\|\|[^>]*?>/s);
    expect(b, "le bouton d'acceptation totale a disparu").toBeTruthy();
    expect(b[0]).toMatch(/title=\{nurLesen\?tt\(MA_ANSICHT_SPERRWORT\):/);
  });

  it("⑥ « ◐ Nur teilweise … » — LE contrôle du TEST 63 — porte le mot", () => {
    const s = src();
    const i = s.indexOf('◐ {tt("Nur teilweise …")}');
    expect(i, "le contrôle de la réception partielle a disparu").toBeGreaterThan(0);
    const balise = s.slice(s.lastIndexOf("<button", i), i);
    expect(balise).toMatch(/disabled=\{nurLesen\}/);
    expect(balise).toMatch(/title=\{nurLesen\?tt\(MA_ANSICHT_SPERRWORT\):undefined\}/);
  });

  it("⑦ « ◐ Teilannahme bestätigen » — l'autre état du même emplacement", () => {
    const s = src();
    const i = s.indexOf('◐ {tt("Teilannahme bestätigen")}');
    expect(i).toBeGreaterThan(0);
    const balise = s.slice(s.lastIndexOf("<button", i), i);
    expect(balise).toMatch(/title=\{nurLesen\?tt\(MA_ANSICHT_SPERRWORT\):undefined\}/);
  });

  it("⑧ « ✗ Ablehnen » n'a rien perdu — son mot était déjà là", () => {
    const s = src();
    const i = s.indexOf('✗ {tt("Ablehnen")}');
    const balise = s.slice(s.lastIndexOf("<button", i), i);
    expect(balise).toMatch(/MA_ANSICHT_SPERRWORT/);
    // Et le motif MÉTIER (le Grund obligatoire, n°291) survit à côté :
    // le mot du verrou ne l'écrase pas, il le précède.
    expect(balise).toMatch(/MA_GRUND_PFLICHT/);   // BA-05 · décision M1 12.11 (mitarbeiter-1) : la phrase vient de son autorité unique
  });

  it("⑨ le second motif du bouton d'acceptation ne MENT pas : quand ce", () => {
    // n'est pas le verrou, le title reste `undefined` — la carte porte
    // déjà sa phrase visible sur la photo à vérifier.
    const b = src().match(/<button className="ma-mat-return" disabled=\{nurLesen\|\|[^>]*?>/s);
    expect(b[0]).toMatch(/title=\{nurLesen\?tt\(MA_ANSICHT_SPERRWORT\):undefined\}/);
    expect(src()).toMatch(/Prüfe Foto, Material und Nachricht/);
    // BA-05 · DÉCISION M1 (12.11.2026, mitarbeiter-2, option B) : pas d'infobulle (invisible au toucher) ;
    // la consigne déjà là S'ALLUME tant que la photo n'est pas ouverte — la même condition que le gris du bouton.
    expect(src()).toMatch(/className=\{"hint"\+\(\(!!b\.fotoId&&!uebergabeDetails\[b\.id\]\?\.fotoGeprueft&&!nurLesen\)\?" orange":""\)\} data-anker="material-ma-uebergabe-pruefen"/);
    expect(src()).toMatch(/disabled=\{nurLesen\|\|\(!!b\.fotoId&&!uebergabeDetails\[b\.id\]\?\.fotoGeprueft\)\}/);
  });
});

// ============================================================
//  ÉTAGE 3 — LE BALAYAGE DE FAMILLE, structurel.
// ============================================================
describe("n°310 · FAMILLE — aucun contrôle de la vue empruntée n'est muet", () => {
  it("⑩ dans les 3 modules de la vue MA, TOUT `disabled={…nurLesen…}` a son mot", () => {
    for (const f of [MA_BEREICH, LN_BEREICH, ANTRAEGE]) {
      const ctrls = controlesNurLesen(lire(f));
      expect(ctrls.length, `${f} : plus aucun contrôle nurLesen ?`).toBeGreaterThan(0);
      const muets = ctrls.filter((c) => !c.aLeMot).map((c) => c.balise.slice(0, 120));
      expect(muets, `${f} : contrôles muets`).toEqual([]);
    }
  });

  it("⑪ `SakraLnBereich` : les SIX contrôles nommés sont couverts", () => {
    const s = lire(LN_BEREICH);
    // 2 dates + 2 boutons d'upload + neu hochladen + entfernen
    const n = (s.match(/title=\{nurLesen \? tt\(MA_ANSICHT_SPERRWORT\) : undefined\}/g) || []).length;
    expect(n).toBeGreaterThanOrEqual(6);
  });

  it("⑫ `MaSonstigeAntraege` : les deux réponses au collègue sont couvertes", () => {
    const s = lire(ANTRAEGE);
    for (const cls of ['className="bst-ok"', 'className="bst-nein solid"']) {
      const i = s.indexOf(cls);
      expect(i, `${cls} a disparu`).toBeGreaterThan(0);
      expect(bisElementende(s, i)).toMatch(/MA_ANSICHT_SPERRWORT/);
    }
  });

  it("⑬ le sélecteur de thème du chat Dispo (App.jsx) est couvert", () => {
    const s = lire(APP);
    // ⚠ DEUX `select.inp tsel` existent : celui du chat de la Disposition
    // (`value={topic}`, côté Dispo, jamais désarmé par la vue empruntée) et
    // celui du Mitarbeiter (`value={dtopic}`). C'est le second, et lui seul.
    // 08.10.2026 · Wortlaut 459 : le <select> est devenu <JosanWahl>, meme verrou.
    const i = Math.max(s.indexOf('<select className="inp tsel" value={dtopic}'), s.indexOf('<JosanWahl className="inp tsel" value={dtopic}'));
    expect(i, "le sélecteur de thème du MA a disparu").toBeGreaterThan(0);
    const balise = s.slice(i, s.indexOf(">", i) + 1);
    expect(balise).toMatch(/disabled=\{nurLesen\}/);
    expect(balise).toMatch(/title=\{nurLesen\?tt\(MA_ANSICHT_SPERRWORT\):undefined\}/);
  });

  it("⑭ le `nurLesen` du PLANIFICATEUR reste hors famille — non touché", () => {
    const s = lire(APP);
    // L'autre autorité existe toujours et n'a pas été confondue avec celle
    // de la vue empruntée : deux concepts, deux lignes, deux verrous.
    expect(s).toMatch(/const nurLesen=!darfSchreiben\("plan",drole,schreibRechte\);/);
    expect(s).toMatch(/const nurLesen=!maAnsichtSchreibrecht\(viewAs\)\.darfSchreiben;/);
    // 08.10.2026 · Wortlaut 459 : le <select> est devenu <JosanWahl>, meme verrou.
    const i = Math.max(s.indexOf('<select className="k2-in st-sel" disabled={nurLesen}'), s.indexOf('<JosanWahl className="k2-in st-sel" disabled={nurLesen}'));
    expect(i, "le contrôle du plan a disparu").toBeGreaterThan(0);
    expect(s.slice(i, s.indexOf(">", i) + 1)).not.toMatch(/MA_ANSICHT_SPERRWORT/);
  });
});

// ============================================================
//  ÉTAGE 4 — KETTE : les modules voisins RÉELS, dans les deux sens.
//
//  Sens 1  autorité → écran :  lib/roles.js  →  MaterialMaBereich
//  Sens 2  écran → dépôt     :  MaterialMaBereich → material/repository
//
//  Aucune logique métier voisine n'est simulée : on charge le VRAI
//  `roles.js` et le VRAI `repository.js`.
// ============================================================
describe("n°310 · KETTE — de l'autorité du droit jusqu'au dépôt", () => {
  it("⑮ SENS 1 — le droit décide, l'écran obéit, et le mot vient du droit", async () => {
    const roles = await import("../../../lib/roles.js");
    // Le droit dit non pour une vue empruntée…
    expect(roles.maAnsichtSchreibrecht(true).darfSchreiben).toBe(false);
    expect(roles.maAnsichtSchreibrecht(true).grund).toBe("fremde_ansicht");
    // …et l'écran désarme ses trois issues avec CE mot-là, pas un autre.
    const s = lire(MA_BEREICH);
    for (const label of ['✓ {tt("Alles annehmen")}', '◐ {tt("Nur teilweise …")}', '✗ {tt("Ablehnen")}']) {
      const i = s.indexOf(label);
      expect(i, `${label} introuvable`).toBeGreaterThan(0);
      const balise = s.slice(s.lastIndexOf("<button", i), i);
      expect(balise, `${label} : muet`).toMatch(/MA_ANSICHT_SPERRWORT/);
      expect(balise, `${label} : non désarmé`).toMatch(/nurLesen/);
    }
    // Franchissement de frontière : la constante lue ici EST celle de roles.js.
    expect(roles.MA_ANSICHT_SPERRWORT).toBe(MA_ANSICHT_SPERRWORT);
  });

  it("⑯ SENS 2 — le contrôle désarmé commande bien `uebergabeBestaetigen`", async () => {
    const repo = await import("../repository.js");
    // Le module voisin RÉEL expose l'acte que ces boutons appellent, et
    // ses trois issues sont exactement celles de l'écran.
    expect(typeof repo.materialRepository.uebergabeBestaetigen).toBe("function");
    const s = lire(MA_BEREICH);
    for (const annahme of ["voll", "teilweise", "abgelehnt"]) {
      expect(s, `l'écran n'appelle plus l'issue ${annahme}`)
        .toMatch(new RegExp(`annahme:"${annahme}"`));
    }
    // …et chacun des trois appels part d'un bouton qui, désarmé, dit pourquoi.
    const ctrls = controlesNurLesen(s).filter((c) => /ma-mat-return|btn-ghost sm/.test(c.balise));
    expect(ctrls.length).toBeGreaterThanOrEqual(3);
    expect(ctrls.every((c) => c.aLeMot)).toBe(true);
  });

  it("⑰ KETTE — la garde du dépôt n'a pas été touchée par ce correctif", async () => {
    // Le n°310 ne touche QUE le mot. Les bornes métier de la réception
    // partielle (TEST 63 : « zéro et tout » sont refusés en `teilweise`)
    // restent celles du dépôt, et on le prouve sur le module réel.
    const s = lire("modules/material/repository.js");
    expect(s).toMatch(/annahme === "teilweise" && !\(erhalten > 0 && erhalten < gesamt\)/);
    expect(s).toMatch(/annahme === "abgelehnt" \? 0/);
    // n°312 : la troisième ligne épinglée ici n'était pas une borne du
    // REGISTRE — c'était la ligne du STOCK (`zurueck = gesamt − erhalten`),
    // et elle rendait au Lager la quantité de l'écriture d'origine même
    // quand une partie était déjà rentrée. Ce que le n°310 voulait garder
    // intact, c'est la parole du salarié : elle l'est, et on l'épingle
    // désormais là où elle vit. Le plafond du stock, lui, est nommé.
    expect(s).toMatch(/mengeErhalten: erhalten,/);
    expect(s).toMatch(/const zurueck = Math\.round\(Math\.max\(0, draussen - erhalten\) \* 100\) \/ 100;/);
  });
});
