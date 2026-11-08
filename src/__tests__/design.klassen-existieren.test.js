// ============================================================
//  UNE CLASSE INVENTÉE NE CASSE RIEN — ELLE NE FAIT RIEN.
//
//  08.08.2026 : trois écrans neufs (Prüfassistent, Material, Kraftstoff)
//  utilisaient `.kf-zahlen` / `.kf-zahl` qui n'avaient JAMAIS été
//  définies. Le navigateur ne signale pas une classe inconnue : il
//  affiche simplement « 1417,09 €Brutto gesamt », valeur et libellé
//  collés. Aucun test ne pouvait le voir, aucune erreur en console.
//
//  Ce banc lit les classes ÉCRITES EN CLAIR dans les écrans et vérifie
//  qu'elles existent dans la feuille de style. Les classes construites
//  (`"tl-" + zustand`) ne sont pas jugées : leur préfixe seul ne dit rien.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../styles.js"; import { PW_STIL } from "../components/profilWahlStil.js"; // design-profil : feuille propre à l'écran, posée en <style> (App.jsx:3535)

const SRC = path.resolve(process.cwd(), "src");
// Banc élargi (décision de B, 08.11.2026) : deux feuilles posées dans <head> À L'EXÉCUTION par leur module,
// donc absentes de `css` — comme PW_STIL. Seules ces deux-là (et la feuille KOMM ci-dessous) ; une classe sans aucun style reste rouge.
import { MA_CABLAGE_CSS } from "../modules/maHeute/stil.js"; // injectée par stilEinsetzen() (maHeute/stil.js:97 ; appelée aussi par KraftstoffHeld.jsx)
import { AUDIO_CSS } from "../modules/dispoteam/audio/audioStil.js"; // injectée par audioStilEinhaengen() (AudioBlase.jsx:73)
// KOMM (C.rel-cets rro8, B15) : la feuille de l'écran Team, importée par son module (KommTeam.jsx:21 `import "./kommRahmen.css"`) —
// Vite la pose dans <head> au chargement du module, donc absente de `css`. Lue ici comme les deux ci-dessus.
const KOMM_RAHMEN_CSS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/dispoteam/komm/kommRahmen.css"), "utf8");
// KOMM-DESIGN-9 (D1) : la feuille des rubriques de Team, importée par KommRubriken.jsx.
const KOMM_RUBRIKEN_CSS = fs.readFileSync(path.resolve(process.cwd(), "src/modules/dispoteam/komm/kommRubriken.css"), "utf8");
const STYLE = css + PW_STIL + MA_CABLAGE_CSS + AUDIO_CSS + KOMM_RAHMEN_CSS + KOMM_RUBRIKEN_CSS + fs.readFileSync(path.resolve(process.cwd(), "index.html"), "utf8");

function jsx(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : jsx(f);
    return e.name.endsWith(".jsx") ? [f] : [];
  });
}

// Utilitaires de mise en page fournis par le navigateur ou posés par
// d'autres bibliothèques — hors du CSS maison, donc hors de ce contrôle.
const FREMD = new Set(["grow", "on", "sm", "big", "wrap"]);

describe("chaque classe écrite en clair existe dans la feuille de style", () => {
  it("aucun écran n'utilise une classe qui n'a jamais été définie", () => {
    const fehlend = [];
    for (const f of jsx(SRC)) {
      const src = fs.readFileSync(f, "utf8");
      const rel = path.relative(SRC, f).replace(/\\/g, "/");
      // On ne juge que les classes SEULES sur leur élément. Un modificateur
      // posé à côté d'une classe définie (`tbl bst-days`, `kf-lt vlf`) est
      // légitime : la mise en forme vient de l'autre. Le défaut à attraper,
      // c'est l'élément qui n'a QUE cette classe — et donc aucun style.
      const tokens = new Set();
      // Un élément qui porte AUSSI un `style={{…}}` est mis en forme sur
      // place : sa classe n'est qu'une ancre (test, sélecteur descendant).
      const allein = (liste, apres) => {
        const t = liste.split(/\s+/).filter(Boolean);
        // (on regarde la suite brute : un onClick contient souvent un `>`,
        //  s'arrêter au premier ferait manquer le style de la ligne d'après)
        if (t.length === 1 && !/\bstyle=\{\{/.test(apres.slice(0, 240))) tokens.add(t[0]);
      };
      for (const m of src.matchAll(/className="([^"{}]*)"/g))
        allein(m[1], src.slice(m.index + m[0].length));
      for (const m of src.matchAll(/className=\{"([^"]*)"/g))
        allein(m[1], src.slice(m.index + m[0].length));
      for (const k of tokens) {
        if (FREMD.has(k)) continue;
        if (k.endsWith("-")) continue;                 // préfixe construit
        if (!/^[a-z][a-z0-9-]{2,}$/.test(k)) continue; // ids, variables, camelCase
        // Certains écrans portent leur propre <style> (AuthGate, fenêtres
        // d'impression) : la définition peut vivre dans le fichier lui-même.
        const re = new RegExp(`\\.${k}(?![a-z0-9-])`);
        if (!re.test(STYLE) && !re.test(src)) fehlend.push(`${rel}: .${k}`);
      }
    }
    expect([...new Set(fehlend)],
      "ces classes n'existent pas : le texte s'affiche sans mise en forme, sans erreur")
      .toEqual([]);
  });
});
