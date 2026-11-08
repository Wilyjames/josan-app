#!/usr/bin/env node
// ============================================================
//  MA-DESIGN-2b · md- → mx- (Palette, coord/uebergabe : maquettes/palette/).
//
//  Die Struktur der Rohkonvertierung bleibt ; nur die Klassen wechseln auf
//  ihre Entsprechung der Palette, durch dieses Skript, nicht von Hand :
//   · md-X  → mx-X, wenn die Palette .mx-X kennt (Blockklasse) ;
//   · md-X  → X, sonst (Modifikator : die Palette schreibt .mx-btn.gold) ;
//   · Bereich "mad" → "maapp" (die Palette hängt alles an .maapp) ;
//   · Farbvariablen des Prototyps → Jetons der Maison (ma-app-tokens.json,
//     Tabellen « farben » und « js_farbzuordnung ») ; Avatar-Hex → Jetons.
//  Aufruf : node scripts/maquette/md-zu-mx.mjs <palette-dir> <datei.jsx>…
//  (palette-dir = maquettes/palette/files aus origin/coord/uebergabe)
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [dir, ...dateien] = process.argv.slice(2);
if (!dir || !dateien.length) {
  console.error("Aufruf : md-zu-mx.mjs <palette-dir> <datei>…");
  process.exit(2);
}
const css = readFileSync(join(dir, "ma-app-komponenten.css"), "utf8");
const bloecke = new Set([...css.matchAll(/\.mx-([a-zA-Z0-9_-]+)/g)].map((m) => m[1]));
const tok = JSON.parse(readFileSync(join(dir, "ma-app-tokens.json"), "utf8"));
const vars = new Map();
for (const f of tok.farben || []) if (f.prototyp && f.prototyp.startsWith("--") && f.jeton) vars.set(f.prototyp, f.jeton);
// Avatarfarben des Prototyps (Kollegen) : keine Zeile in der Tabelle — auf
// die Kanalfarben der Palette gelegt (js_farbzuordnung « kanal … »).
const HEX = { "#5b6bd6": "--st-info", "#3d7a9c": "--mx-nacht3", "#00897b": "--st-ok", "#c87fd5": "--lila", "#8d6e63": "--st-warn" };

// Modifikatoren : Namen, die in der Palette an einer mx-Klasse kleben (.mx-btn.gold).
const mods = new Set([...css.matchAll(/\.mx-[a-zA-Z0-9_-]+((?:\.[a-zA-Z0-9_-]+)+)/g)]
  .flatMap((m) => m[1].split(".").filter(Boolean)));
// … und an nackten Elementen (.mx-ubar i.pl, .mx-cmp div.on)
for (const m of css.matchAll(/(?:^|[\s>,(~+])[a-z]+((?:\.[a-zA-Z0-9_-]+)+)/g)) m[1].split(".").filter(Boolean).forEach((x) => mods.add(x));
// erste Klasse = Block, folgende = Modifikator, wenn die Palette ihn so kennt
const klasse = (k, erste) => {
  if (k === "mad") return "maapp";
  if (!k.startsWith("md-")) return k;
  const x = k.slice(3);
  if (!erste && mods.has(x)) return x;
  return bloecke.has(x) ? "mx-" + x : x;
};
let summe = 0;
for (const d of dateien) {
  let s = readFileSync(d, "utf8");
  const vor = s;
  // Klassen in Stringliteralen : jedes Wort md-… oder das Wort mad
  s = s.replace(/(["'`])((?:(?!\1)[^\n\\$])*)\1/g, (m, q, inhalt, pos, ganz) => {
    if (!/\bmd-|(^|\s)mad(\s|$)/.test(inhalt)) return m;
    // Kontext (MA-DESIGN-2b) : manche Namen sind in der Palette Block UND Modifikator
    // (.mx-on / div.on, .mx-pl / i.pl, .mx-r / .mx-kpi.r). Daher :
    //  · ein Zweig eines Ternärs (« ? "md-g" : "md-r" ») ist ein Modifikator ;
    //  · eine einzelne Klasse an einem nackten Element (<i className="md-pl">) ist ein
    //    Modifikator, wenn die Palette « i.pl » schreibt.
    const davor = ganz.slice(Math.max(0, pos - 80), pos);
    // Ternär-Zweig, an eine Blockklasse angehängt (« "mx-kpi " + (a ? "md-g" : "md-r") ») ;
    // ein Ternär, der die ganze Klasse ist (« {a ? "md-pl" : "md-b"} »), folgt der Element-Regel.
    const ternaer = /\+\s*\([^"'`]*[?:]\s*$/.test(davor) || /\+\s*\([^"'`]*\?\s*["'`][^"'`]*["'`]\s*:\s*$/.test(davor);
    const tag = (davor.match(/<([a-z]+)\s[^<>]*className=\{?[^"'`<>{}]*$/) || [])[1];
    const einzeln = /^md-[a-zA-Z0-9_-]+$/.test(inhalt);
    const amElement = einzeln && tag && new RegExp(`(^|[\\s,>~+(]|\\})${tag}\\.${inhalt.slice(3)}(?![a-zA-Z0-9_-])`).test(css);
    const erste = /^(md-|mad\b)/.test(inhalt) && !ternaer && !amElement;   // " md-on" (angehängt) ist ein Modifikator
    let n = 0;
    return q + inhalt.replace(/(^|[\s+])(md-[a-zA-Z0-9_-]+|mad)(?=$|[\s+])/g, (_, v, k) => v + klasse(k, erste && n++ === 0)) + q;
  });
  s = s.replace(/var\((--[a-z0-9-]+)\)/g, (m, v) => (vars.has(v) ? `var(${vars.get(v)})` : m));
  s = s.replace(/"(#[0-9a-fA-F]{6})"/g, (m, h) => (HEX[h.toLowerCase()] ? `"var(${HEX[h.toLowerCase()]})"` : m));
  if (s !== vor) { writeFileSync(d, s); summe++; }
  const rest = (s.match(/\bmd-[a-zA-Z]/g) || []).length;
  console.log(`${d} : ${rest ? rest + " md- übrig" : "ok"}`);
}
console.log(`${summe} Datei(en) umgeschrieben · ${bloecke.size} Blockklassen der Palette`);
