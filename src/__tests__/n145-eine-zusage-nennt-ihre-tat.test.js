// ============================================================
//  14.08 · DÉFAUT n°145 — LA BOÎTE DE CONFIRMATION NOMMAIT UN ACTE
//  QUI N'AVAIT PAS LIEU.
//
//  MESURÉ EN PRODUCTION, TEST 44, deux fois, à l'écran. Pezun Kufof
//  refuse du matériel livré sur T12-C. La boîte qui lui demande de
//  confirmer affiche, mot pour mot :
//
//      🗑  Material wirklich KOMPLETT ablehnen?
//          Es geht zurück ins Lager.
//          [ Abbrechen ]  [ OK, löschen ]
//
//  Rien n'est supprimé. Le matériel retourne au Lager — la boîte le dit
//  elle-même, une ligne plus haut. On demande à un Mitarbeiter de valider
//  une SUPPRESSION pour refuser une livraison.
//
//  CAUSE. `Bestaetigen.jsx` rend `okLabel || (geheimnis ? "Notiert" :
//  "OK, löschen")`. Le libellé destructeur est le DÉFAUT. Un appelant qui
//  ne passe pas `okLabel` hérite du mot « löschen », quel que soit son acte.
//  Piège dans le piège : `gefahr: false` ne corrige RIEN du libellé — il ne
//  touche que l'icône et la couleur. Trois lignes au-dessus du défaut,
//  « ✓ Alles annehmen » passait `gefahr:false` ET `okLabel` : la bonne
//  pratique était déjà là, à portée de regard.
//
//  BALAYAGE. 43 appels héritaient du défaut ; presque tous suppriment
//  vraiment, et pour eux le mot est juste. QUATRE nommaient autre chose :
//
//    material/MaterialMaBereich.jsx   « Material wirklich KOMPLETT ablehnen? »
//    antraege/MaSonstigeAntraege.jsx  « Warum geht es nicht? »
//    verwaltung/VerwaltungBereich.jsx « Dokument als unklar markieren? »
//    legacy/App.jsx                   « Tag deaktivieren? »
//
//  Le deuxième est de la MÊME famille que le n°144 — une valeur que
//  personne ne lit : l'appelant écrivait `ok: tt("Absage senden")`, mais la
//  clé s'appelle `okLabel` et `FrageHost` ne transmet qu'elle. Le libellé
//  juste était écrit, dans le fichier, et n'atteignait jamais l'écran.
//
//  DEUX AXES QU'ON CONFONDAIT. `gefahr` dit à quel point c'est grave (rouge,
//  corbeille). `okLabel` dit CE QU'ON FAIT. « Tag deaktivieren » garde le
//  rouge — des affectations disparaissent réellement — mais nomme son geste.
//
//  SOURCE DU SOLL : Wortlaut TEST 44 (« Le Mitarbeiter refuse ») et la
//  raison d'être de `lib/frage.js`, écrite en tête de ce module : la boîte
//  maison existe pour « dire CE QU'ON PERD », parce qu'« un OK réflexe ne
//  doit pas suffire là où rien ne se répare ». Une boîte qui annonce une
//  suppression imaginaire enseigne exactement le réflexe qu'elle combat.
// ============================================================
import { describe, it, expect } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import process from "node:process";

const SRC = path.resolve(process.cwd(), "src");

/** Le vocabulaire qui rend « OK, löschen » exact. */
const SUPPRESSION = /löschen|entfernen|leeren|bereinigt|bereinigen|Papierkorb|Werksreset|verwerfen/i;

function fichiersJsx(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return /__tests__/.test(e.name) ? [] : fichiersJsx(f);
    return e.name.endsWith(".jsx") ? [f] : [];
  });
}

/** Chaque `frage({…})` du code, avec son argument complet (accolades
 *  équilibrées — un titre ternaire ou un template ne doit pas tronquer). */
function appelsFrage() {
  const appels = [];
  for (const file of fichiersJsx(SRC)) {
    const src = fs.readFileSync(file, "utf8");
    // Le `[^A-Za-z0-9_$]` évite d'attraper `KraftstoffAnfrage({ … })`.
    const re = /(^|[^A-Za-z0-9_$])frage\(\{/g;
    let m;
    while ((m = re.exec(src))) {
      // 06.09.2026 (nuit du Vert) — UNE CITATION N'EST PAS UN APPEL. Un
      // commentaire qui NOMME l'ancre entre accents graves — « à plus de 900
      // signes de l'ancre `frage({` » (StellungnahmeBereich.jsx, commentaire
      // remonté au-dessus de la boîte le 06.09, même correctif que S34 dans
      // App.jsx) — faisait ouvrir au scan une accolade de PROSE : l'argument
      // capturé n'était pas celui d'une boîte, il n'avait donc ni `okLabel`
      // ni mot de suppression, et le banc dénonçait une boîte qui n'existe
      // pas. L'accent grave collé au mot est la signature sans ambiguïté
      // d'une citation : en JavaScript un appel ne peut pas le porter là
      // (une interpolation s'écrit « ${ »). Aucune boîte réelle ne sort du
      // champ du garde — le fichier en compte quatre, toutes mesurées.
      if (m[1] === "`") continue;
      const open = m.index + m[0].length - 1;
      let depth = 0, end = -1;
      for (let j = open; j < src.length; j++) {
        if (src[j] === "{") depth++;
        else if (src[j] === "}") { depth--; if (depth === 0) { end = j + 1; break; } }
      }
      if (end < 0) continue;
      appels.push({
        ref: `${path.relative(SRC, file).replace(/\\/g, "/")}:${src.slice(0, m.index).split("\n").length}`,
        arg: src.slice(open, end),
      });
    }
  }
  return appels;
}

describe("n°145 · une confirmation nomme l'acte qu'elle confirme", () => {
  const appels = appelsFrage();

  it("① l'instrument voit bien toutes les boîtes de l'app", () => {
    // Sans ce garde-fou, un scan cassé rendrait les tests suivants verts
    // pour la pire des raisons : ne plus rien regarder.
    expect(appels.length, "appels à frage({…}) trouvés").toBeGreaterThan(30);
  });

  it("② aucune boîte ne propose « OK, löschen » sans rien supprimer", () => {
    const fautifs = appels
      .filter((a) => !/okLabel\s*:/.test(a.arg) && !/geheimnis\s*:/.test(a.arg))
      .filter((a) => !SUPPRESSION.test(a.arg))
      .map((a) => `${a.ref} — pas d'okLabel, et son texte ne parle pas de suppression`);
    expect(fautifs,
      "Bestaetigen.jsx rend `okLabel || \"OK, löschen\"` : sans okLabel, "
      + "la boîte annonce une suppression qui n'a pas lieu")
      .toEqual([]);
  });

  it("③ personne n'écrit `ok:` — la clé lue s'appelle `okLabel`", () => {
    // Le libellé juste écrit sous un nom que l'hôte ne transmet pas ne
    // sort jamais du fichier. C'est le n°144 en plus petit.
    const fautifs = appels.filter((a) => /(^|[^A-Za-z])ok\s*:/.test(a.arg)).map((a) => a.ref);
    expect(fautifs, "FrageHost ne transmet que `okLabel`").toEqual([]);
  });

  it("④ le refus de matériel nomme le refus, et ne se peint pas en rouge", () => {
    const src = fs.readFileSync(
      path.join(SRC, "modules/material/components/MaterialMaBereich.jsx"), "utf8");
    expect(src).toMatch(/titel:tt\("Material wirklich KOMPLETT ablehnen\?"\),gefahr:false,\s*\n\s*okLabel:tt\("Ja, komplett ablehnen"\)/);
  });

  it("⑤ « Tag deaktivieren » garde son rouge — mais nomme son geste", () => {
    // Deux axes distincts : `gefahr` dit la gravité, `okLabel` dit l'acte.
    // Ici des affectations disparaissent vraiment : le rouge est mérité.
    const src = fs.readFileSync(path.join(SRC, "legacy/App.jsx"), "utf8");
    const i = src.indexOf('titel:tt("Tag deaktivieren?")');
    expect(i, "l'appel existe toujours").toBeGreaterThan(0);
    const arg = src.slice(i, src.indexOf("})", i) + 2);
    expect(arg).toContain('okLabel:tt("Tag deaktivieren")');
    expect(arg, "la gravité n'est pas retirée").not.toMatch(/gefahr\s*:\s*false/);
  });
});
