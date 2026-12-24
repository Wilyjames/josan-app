// ============================================================
//  UNE SECTION SANS CORPS COLLE SON CONTENU AU BORD.
//
//  07.08.2026 — « EINSTELLUNGEN — VERBRAUCH (AUTO & BUS) … et FUHRPARK —
//  FAHRZEUGE doivent être harmonisés ». Mesuré au navigateur : dans une
//  section correcte, le contenu commence à 35 px du bord de la carte ;
//  dans ces deux-là, à 15 px — c'est-à-dire collé. La typographie n'y
//  était pour rien : toutes les tailles sont sur l'échelle de la maison.
//  Ce qui manquait, c'est `sec-b`, le corps qui porte la respiration de
//  TOUTES les sections de l'app.
//
//  Huit sections avaient le même oubli, dans quatre modules. Une seule
//  ligne CSS l'aurait masqué (`.sec>*{padding}`) — mais elle aurait aussi
//  cassé les sections dont le contenu doit toucher les bords. C'est la
//  STRUCTURE qui doit être la même partout, pas un rattrapage.
// ============================================================
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../styles.js";

const SRC = path.resolve(process.cwd(), "src");

function jsx(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const f = path.join(dir, e.name);
    if (e.isDirectory()) return e.name === "__tests__" ? [] : jsx(f);
    return e.name.endsWith(".jsx") ? [f] : [];
  });
}

/** LE TEXTE SANS SES COMMENTAIRES (R25, 15.10.2026).
 *
 *  Ce banc lisait le fichier BRUT. Or un commentaire qui CITE une balise en
 *  porte le texte : ANC3 explique, dans `VerwaltungBereich.jsx`, pourquoi elle
 *  NE pose PAS d'ancre sur « un `<section className="sec">`, la balise la plus
 *  banale du fichier » — et le balayeur l'a prise pour une vraie section sans
 *  corps. LE BANC DU SOCLE ETAIT ROUGE DEPUIS LE 14.10 SUR UNE PHRASE, aucun
 *  lot ne pouvait montrer un banc a zero, et un vrai rouge se serait cache
 *  derriere celui-la.
 *
 *  Les caracteres des commentaires sont REMPLACES PAR DES ESPACES, jamais
 *  retires : les numeros de ligne et les index restent ceux du fichier, donc
 *  `zeile` continue de designer la vraie ligne. Le lecteur suit les chaines et
 *  les gabarits pour ne pas prendre un `//` d'une URL pour un commentaire. */
const NL = String.fromCharCode(10);

function ohneKommentare(src) {
  const out = src.split("");
  let i = 0;
  const efface = (a, b) => { for (let k = a; k < b && k < out.length; k += 1) if (out[k] !== NL) out[k] = " "; };
  while (i < src.length) {
    const c = src[i], d = src[i + 1];
    if (c === "/" && d === "/") { let j = src.indexOf(NL, i); if (j < 0) j = src.length; efface(i, j); i = j; continue; }
    if (c === "/" && d === "*") { let j = src.indexOf("*/", i + 2); j = j < 0 ? src.length : j + 2; efface(i, j); i = j; continue; }
    if (c === '"' || c === "'" || c === "`") {
      i += 1;
      while (i < src.length && src[i] !== c) { if (src[i] === "\\") i += 1; i += 1; }
      i += 1; continue;
    }
    i += 1;
  }
  return out.join("");
}

/** La liste de classes `liste` porte-t-elle la classe `name` (jeton exact, pas un préfixe) ? */
const aKlasse = (liste, name) => String(liste || "").split(/\s+/).includes(name);
/** Le bloc porte-t-il un élément de classe `name`, quelles que soient les classes ajoutées ? */
const traegt = (block, name) => [...block.matchAll(/className=(?:"([^"]*)"|\{"([^"]*)"\})/g)].some((k) => aKlasse(k[1] ?? k[2], name));

/** Chaque `<section className="sec">` du fichier, avec son bloc complet —
 *  bornes trouvées en comptant les balises `<section>` imbriquées.
 *  Les commentaires sont neutralises d'abord (R25). */
function sektionen(rohSrc) {
  const src = ohneKommentare(rohSrc);
  const out = [];
  // 06.11.2026 (relecture de serene, GO 00:40) : la refonte AJOUTE des classes (`sec rf-…`).
  // Le motif exact `className="sec"` ne voyait plus ces sections : on lit les classes une à une.
  const re = /<section [^>]*className=(?:"([^"]*)"|\{"([^"]*)"\})[^>]*>/g;
  let m;
  while ((m = re.exec(src))) {
    if (!aKlasse(m[1] ?? m[2], "sec")) continue;
    let i = m.index, tiefe = 0, start = false;
    while (i < src.length) {
      if (src.startsWith("<section", i)) { tiefe += 1; start = true; }
      else if (src.startsWith("</section>", i)) { tiefe -= 1; if (start && tiefe <= 0) break; }
      i += 1;
    }
    const block = src.slice(m.index, i);
    const t = block.match(/className="sec-t"[^>]*>([\s\S]{0,80}?)</);
    out.push({ block, klassen: m[1] ?? m[2], zeile: src.slice(0, m.index).split("\n").length,
      titel: (t ? t[1] : "").replace(/\s+/g, " ").trim().slice(0, 46) });
  }
  return out;
}

describe("chaque section porte son corps", () => {
  it("le corps est bien ce qui donne la respiration — la règle existe", () => {
    // si cette règle change, tout le reste de ce banc perd son sens
    expect(css).toMatch(/\.sec-b\{padding:17px 20px\}/);
  });

  it("aucune section ne colle son contenu au bord de la carte", () => {
    const fehlend = [];
    for (const f of jsx(SRC)) {
      const src = fs.readFileSync(f, "utf8");
      const rel = path.relative(SRC, f).replace(/\\/g, "/");
      for (const s of sektionen(src)) {
        if (traegt(s.block, "sec-b")) continue;
        // Exception nommée : le Schwarzes Brett compact (`sec anschlaege an-kompakt`, SchwarzesBrett.jsx)
        // est UNE ligne repliable, pas une section à corps : sa ligne porte son propre padding. Le motif
        // exact d'avant ne le voyait pas (classes en plus) ; il est vu désormais, et exempté par son nom.
        if (aKlasse(s.klassen, "an-kompakt")) continue;
        // 24.12. : SecFalte (gemeinsam/SecFalte.jsx) reçoit son corps de l'appelant ; c'est donc chez l'appelant qu'il se vérifie, juste dessous.
        if (rel === "modules/gemeinsam/SecFalte.jsx" && /\{children\}/.test(s.block)) continue;
        // une section qui ne contient QUE son en-tête est un bandeau, pas
        // une section à corps : il n'y a rien à faire respirer.
        const nurKopf = s.block.replace(/<div className="(?:[^"]*\s)?sec-h(?:\s[^"]*)?"[\s\S]*?<\/div>\s*<\/section>/, "");
        if (!/<(div|table|section|ul|p|span|button)/.test(nurKopf)) continue;
        fehlend.push(`${rel}:${s.zeile} — ${s.titel || "(sans titre)"}`);
      }
      for (const teil of src.split(/<SecFalte\b/).slice(1)) {
        if (!/className="(?:[^"]*\s)?sec-b(?:\s[^"]*)?"/.test(teil.split("</SecFalte>")[0])) fehlend.push(`${rel} — SecFalte ohne sec-b`);
      }
    }
    expect(fehlend,
      "sans `sec-b`, le contenu commence à 15 px au lieu de 35 — collé au bord")
      .toEqual([]);
  });
});
