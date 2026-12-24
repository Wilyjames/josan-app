// ============================================================
//  BLANC SUR BLANC : LE TEXTE EST LÀ, IL NE SE VOIT PLUS.
//
//  07.08.2026 — « nur aktuelle & kommende » était invisible dans
//  Abwesenheiten. La cause n'est pas dans cet écran : les en-têtes de
//  section sont passés un jour du bloc NAVY au blanc éditorial, `.sec-t`
//  et `.sec-n` ont été recolorés, et les éléments que d'AUTRES écrans
//  avaient ajoutés dans ces en-têtes ont gardé `color:#fff`. Aucune
//  erreur, aucun test rouge, aucune console : le texte est blanc sur blanc.
//
//  Le second cas (`.pj-tabs`, les onglets KW/Monat/Jahr du Verlauf d'un
//  projet) prouve pourquoi un contrôle au navigateur ne suffit pas : la
//  section ne s'affiche qu'avec un projet, et la démo n'en a aucun. Ce
//  banc lit donc le CODE : quelles classes vivent dans un `.sec-h`, et
//  laquelle d'entre elles s'écrit en blanc sans porter son propre fond.
// ============================================================
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";

const SRC = path.resolve(process.cwd(), "src");

function jsx(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name.startsWith(".")) return [];   // une copie de passage posée par un autre banc, déjà repartie quand on l'ouvre
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : jsx(f);
    return e.name.endsWith(".jsx") ? [f] : [];
  });
}

/** Les classes écrites DANS un en-tête de section : on lit du `sec-h`
 *  jusqu'à la fermeture de son `<div>`. Ces en-têtes tiennent en quelques
 *  lignes — un comptage de balises suffit. */
function klassenInKopfzeilen(src) {
  const out = new Set();
  const re = /className=(?:"|\{")sec-h/g;
  let m;
  while ((m = re.exec(src))) {
    let i = m.index, tiefe = 0, gestartet = false;
    while (i < src.length) {
      if (src.startsWith("<div", i)) { tiefe += 1; gestartet = true; }
      else if (src.startsWith("</div>", i)) { tiefe -= 1; if (gestartet && tiefe <= 0) break; }
      i += 1;
    }
    const block = src.slice(m.index, i);
    for (const k of block.matchAll(/className=(?:"([^"{}]*)"|\{"([^"]*)")/g))
      for (const t of String(k[1] || k[2] || "").split(/\s+/).filter(Boolean)) out.add(t);
  }
  return out;
}

const klasseRe = (k) => new RegExp("\\." + k + "(?![a-z0-9-])");

/** LA COULEUR QUI GAGNE VRAIMENT pour une classe posée dans un `.sec-h`.
 *  Trois pièges, et sans eux ce banc crie pour rien :
 *   · la CASCADE — `.sec-t` est déclaré blanc plus haut PUIS recoloré plus
 *     bas ; c'est la dernière déclaration qui compte, pas la première ;
 *   · le CONTEXTE — `.bub.me .linkbtn` ne s'applique que dans une bulle de
 *     chat, jamais dans un en-tête : un sélecteur descendant ne compte que
 *     si tout ce qui précède est `.sec-h` ;
 *   · le THÈME SOMBRE, où le blanc est justement la bonne couleur.
 */
const FARBE = new Map();   // la feuille ne change pas pendant le banc : chaque classe est cherchée une fois (22.12 : le balayage entier dépassait 120 s)
function letzteFarbe(klasse) {
  if (!FARBE.has(klasse)) FARBE.set(klasse, farbeSuchen(klasse));
  return FARBE.get(klasse);
}
function farbeSuchen(klasse) {
  const kr = klasseRe(klasse);
  const re = new RegExp("(^|[},;\\n])([^{}\\n]*\\." + klasse
    + "(?![a-z0-9-])[^{}\\n]*)\\{([^}]*)\\}", "g");
  let treffer = null;
  let m;
  while ((m = re.exec(css))) {
    const wahl = m[2].trim();
    if (/data-theme\s*=\s*dark/.test(wahl)) continue;
    const passt = wahl.split(",").map((x) => x.trim()).filter((x) => kr.test(x))
      .some((x) => {
        const stufen = x.split(/\s+/);
        if (!kr.test(stufen[stufen.length - 1])) return false;   // pas la cible
        return stufen.slice(0, -1).every((v) => /\.sec-h/.test(v)); // contexte
      });
    if (!passt) continue;
    const farbe = [...m[3].matchAll(/(^|;)\s*color\s*:([^;]*)/g)].pop();
    if (farbe) treffer = { wahl, farbe: farbe[2].trim(), korpus: m[3] };
  }
  return treffer;
}

const WEISS = /^(#fff(fff)?|white|rgba?\(\s*255\s*,\s*255\s*,\s*255)/i;
// Un élément qui porte SON PROPRE fond (bouton vert, pastille rouge,
// dégradé sombre) s'écrit en blanc à bon droit : le blanc y est lisible.
const EIGENER_GRUND = /background(-color|-image)?\s*:\s*(?!none|transparent|rgba\(0, ?0, ?0, ?0\))/i;

describe("aucun texte blanc dans un en-tête de section devenu clair", () => {
  it("les en-têtes de section sont clairs — le blanc y disparaît", () => {
    // la règle qui a rendu les en-têtes clairs, et qui doit rester vraie
    // pour que ce banc ait un sens
    expect(css).toMatch(/\.sec-h\{background:linear-gradient\(180deg,#FFFFFF/);
  });

  it("la cascade est lue jusqu'au bout : .sec-t finit sombre, pas blanc", () => {
    // ce garde-fou protège le banc lui-même : .sec-t EST déclaré blanc plus
    // haut. Si on ne lisait que la première règle, tout le dépôt sonnerait.
    // refonte (K3, 05.11.2026) : la dernière déclaration est désormais le JETON var(--tinte) (basis.js), sombre en clair.
    expect(["#1C2027", "var(--tinte)"]).toContain(letzteFarbe("sec-t").farbe); // palette canvas v32 validée par Proprietaire le 05.11.2026 (« uniquement ce que j'ai validé ») : encre #1C2027
  });

  it("aucune classe posée dans un .sec-h ne s'écrit en blanc sans fond à elle", () => {
    const fehler = [];
    for (const f of jsx(SRC)) {
      const src = fs.readFileSync(f, "utf8");
      const rel = path.relative(SRC, f).replace(/\\/g, "/");
      for (const k of klassenInKopfzeilen(src)) {
        if (!/^[a-z][a-z0-9-]{2,}$/.test(k)) continue;
        const r = letzteFarbe(k);
        if (!r || !WEISS.test(r.farbe)) continue;
        if (EIGENER_GRUND.test(r.korpus)) continue; // fond propre : lisible
        fehler.push(`${rel}: .${k} → ${r.wahl}`);
      }
    }
    expect([...new Set(fehler)],
      "blanc sur en-tête clair : le texte est là, il ne se voit plus")
      .toEqual([]);
  }, 120000);   // train 5 : balaie tout src/**/*.jsx contre la feuille entière (≈ 15 s seul), > 20 s sous la suite
});
