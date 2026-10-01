// Inventaire AVANT du redessin (clause 311) pour la région de la fenêtre 2.
// Ce que l'étalon demande de savoir avant de toucher un écran : les ancres (qui
// ne bougent pas), les classes visées par des sondes (des prises, elles aussi),
// et l'état des interdits dans mes propres blocs de style.
import fs from "node:fs";
import path from "node:path";

const R = "C:/Users/wilfr/AppData/Local/Temp/josan-269";
const ECRANS = {
  "unterkunft-entscheidung": ["src/modules/unterkunft/components/UnterkunftEntscheidung.jsx"],
  "unterkunft-bereich": ["src/modules/unterkunft/components/UnterkunftBereich.jsx",
    "src/modules/unterkunft/components/UnterkunftUebersicht.jsx"],
  "tankgeld": ["src/modules/kraftstoff/components/LeitstandAnfragen.jsx"],
};

const lire = (p) => fs.readFileSync(path.join(R, p), "utf8");

// Les sondes de la maison, pour savoir quel NOM est une prise.
const dirSondes = path.join(R, "scripts/v10/schirm/proben");
const sondes = fs.existsSync(dirSondes)
  ? fs.readdirSync(dirSondes).filter((f) => f.endsWith(".mjs"))
    .map((f) => ({ f, s: fs.readFileSync(path.join(dirSondes, f), "utf8") }))
  : [];

const classesDe = (src) => {
  const out = new Set();
  // className="a b c" et className={"a "+(x?"b":"c")}
  for (const m of src.matchAll(/className=\{?["'`]([^"'`]+)["'`]/g))
    for (const c of m[1].split(/\s+/)) if (c && !c.includes("$")) out.add(c);
  for (const m of src.matchAll(/["'`]([a-z][a-z0-9-]{2,})["'`]\s*(?:\+|:)/g)) {
    const c = m[1];
    if (/^(uke|uk|kf|wchip|btn|sec|tbl|drow|w150|grow|chip|num|hint|card)/.test(c)) out.add(c);
  }
  return [...out].sort();
};

const ancresDe = (src) => [...src.matchAll(/data-anker=\{?["'`]([^"'`{]+)/g)]
  .map((m) => m[1]).filter(Boolean);

console.log("# Inventaire AVANT du redessin (clause 311) — région fenêtre 2\n");
console.log(`Sondes lues : ${sondes.length} fichiers dans scripts/v10/schirm/proben.\n`);

for (const [ecran, fichiers] of Object.entries(ECRANS)) {
  const src = fichiers.map(lire).join("\n");
  const ancres = ancresDe(src);
  const classes = classesDe(src);
  const prises = [];
  for (const c of classes) {
    const vise = sondes.filter((s) => s.s.includes("." + c)).map((s) => s.f);
    if (vise.length) prises.push({ c, n: vise.length });
  }
  prises.sort((a, b) => b.n - a.n);
  console.log(`## ${ecran}`);
  console.log(`Fichiers : ${fichiers.join(", ")}`);
  console.log(`Ancres (fixes, ne bougent pas) : ${ancres.length} dont ${new Set(ancres).size} distinctes`);
  console.log(`Classes relevées : ${classes.length}`);
  console.log(`Classes VISÉES par au moins une sonde (donc des noms intouchables) : ${prises.length}`);
  for (const p of prises.slice(0, 14)) console.log(`  .${p.c} — ${p.n} sonde(s)`);
  console.log("");
}

// Les interdits, dans MES blocs de style seulement.
const styles = lire("src/styles.js").split("\n");
const bornes = [];
styles.forEach((l, i) => {
  const m = l.match(/== (ANKER-[A-Z0-9-]*(?:UNTERKUNFT|TANKGELD)[A-Z0-9-]*) ==/);
  if (m) bornes.push({ nom: m[1], debut: i });
  const f = l.match(/fin (ANKER-[A-Z0-9-]*(?:UNTERKUNFT|TANKGELD)[A-Z0-9-]*)/);
  if (f && bornes.length) {
    const b = bornes.find((x) => x.nom === f[1] && x.fin == null);
    if (b) b.fin = i;
  }
});
console.log("## Les interdits de l'étalon, dans mes blocs de style");
for (const b of bornes) {
  const brut = styles.slice(b.debut, (b.fin ?? b.debut) + 1);
  // UN COMMENTAIRE N'EST PAS DU CODE, ET LA TRANCHE COMMENCE DEDANS.
  //
  // Deux erreurs de suite, les deux dans le même sens, et la seconde pendant
  // que je corrigeais la première. ① Le premier relevé comptait « 1 !important »
  // par bloc : les deux lignes étaient des COMMENTAIRES qui disent « aucun
  // !important ». ② Le correctif retirait bien les commentaires, mais la
  // tranche d'un bloc COMMENCE au milieu du commentaire d'en-tête (le titre
  // `== ANKER-… ==` est lui-même dedans), donc tout le corps de cet en-tête
  // repassait pour du code et le même « 1 » revenait.
  //
  // L'état « dans un commentaire » à l'entrée de la tranche ne se devine pas :
  // il se CALCULE depuis le début du fichier.
  const dansComAu = (ligne) => {
    let dedans = false;
    for (let i = 0; i < ligne; i++) {
      let t = styles[i];
      for (;;) {
        if (dedans) { const f = t.indexOf("*/"); if (f < 0) { t = ""; break; } t = t.slice(f + 2); dedans = false; }
        const o = t.indexOf("/*");
        if (o < 0) break;
        t = t.slice(o + 2); dedans = true;
      }
    }
    return dedans;
  };
  const corps = (() => {
    const out = []; let dansCom = dansComAu(b.debut);
    for (const l of brut) {
      let t = l;
      if (dansCom) { const f = t.indexOf("*/"); if (f < 0) continue; t = t.slice(f + 2); dansCom = false; }
      for (;;) {
        const o = t.indexOf("/*");
        if (o < 0) break;
        const f = t.indexOf("*/", o + 2);
        if (f < 0) { t = t.slice(0, o); dansCom = true; break; }
        t = t.slice(0, o) + t.slice(f + 2);
      }
      if (t.trim()) out.push(t);
    }
    return out;
  })();
  const dur = corps.filter((l) => /#[0-9a-fA-F]{3,8}\b|rgba?\(/.test(l) && !/\$\{/.test(l));
  const important = corps.filter((l) => /!important/.test(l));
  const degrade = corps.filter((l) => /gradient\(/.test(l));
  const outline = corps.filter((l) => /outline\s*:\s*none/.test(l));
  console.log(`### ${b.nom} (lignes ${b.debut + 1} à ${(b.fin ?? b.debut) + 1}, ${corps.length} lignes)`);
  console.log(`  couleurs en dur hors jeton : ${dur.length}${dur.length ? " → " + dur.map((l) => l.trim().slice(0, 50)).join(" | ") : ""}`);
  console.log(`  !important : ${important.length}   dégradés : ${degrade.length}   outline:none : ${outline.length}`);
}
