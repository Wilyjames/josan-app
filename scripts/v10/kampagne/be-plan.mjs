// ============================================================
//  LE PLAN DU BLOC BE : une ligne par fonction des 191 pages.
//
//  POURQUOI. L ecran Diagnose > SEITEN-ABDECKUNG rend 469 fonctions, et le
//  registre qui les colore est bati sur un RAPPROCHEMENT DE MOTS entre le
//  titre de la fonction et le texte des gestes de la campagne. Ce
//  rapprochement rate deux fois : il laisse grises des fonctions REELLEMENT
//  jouees (kraftstoff-ablehnen a quatre gestes PASS par la recette
//  rz-ks-ablehnen, et se lit « nicht gespielt » parce que « ablehnen »,
//  « anfragen » et « leitstand » sont trop communs), et douze titres n ont
//  aucun mot assez rare pour etre rapproches de quoi que ce soit : ils
//  resteraient gris meme joues cent fois.
//
//  CE FICHIER ne mesure rien. Il dresse la LISTE DE TRAVAIL : pour chacune
//  des 469 fonctions, son ancre, son profil, sa page du PDF, les composants
//  et les portes de repository que sa fiche nomme dans « Sources », et le
//  genre du geste (lecture ou ecriture) lu dans « Etapes ». C est sur cette
//  liste que se batit la couverture par ANCRE, ou chaque vert porte le nom
//  de la recette qui l a joue.
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..", "..");
const HTML = join(RACINE, "docs", "AUTOPILOT", "V10", "ABBILDUNG-JOSAN-COCKPIT-2026-09-05.html");
const KARTE = join(RACINE, "src", "diagnose", "abbildung-seiten.json");
const ZIEL = join(RACINE, "docs", "AUTOPILOT", "VT2609", "BE-PLAN.json");

const PROFIL_VON_ANKER = {
  mitarbeiter: "mitarbeiter", einsatzleiter: "einsatzleiter", chefin: "gf", teamleiter: "teamleiter",
  lohn: "lohn", verwaltung: "verwaltung", material: "material", fuhrpark: "fuhrpark",
  kraftstoff: "kraftstoff", unterkunft: "unterkunft", fg: "fahrgemeinschaft",
  statistiker: "statistiker", lnb: "lnb", pm: "projektmanager", master: "master",
};

const text = (h) => String(h || "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'").replace(/&quot;/g, '"')
  .replace(/\s+/g, " ").trim();

const html = readFileSync(HTML, "utf8");
const karte = existsSync(KARTE) ? JSON.parse(readFileSync(KARTE, "utf8")) : { funktionen: {} };

const re = /<article class="fn" id="([^"]+)">\s*<h4>([\s\S]*?)<\/h4>([\s\S]*?)<\/article>/g;
const zeilen = [];
let m;
while ((m = re.exec(html))) {
  const anker = m[1], rumpf = m[3];
  const felder = {};
  const reDl = /<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g;
  let d;
  while ((d = reDl.exec(rumpf))) felder[text(d[1])] = text(d[2]);
  const quellen = felder["Sources"] || "";
  const etappen = felder["Étapes"] || felder["Etapes"] || "";
  const roh = text(rumpf);
  // Les composants nommes par la fiche : c est l ecran ou le geste se pose.
  const komponenten = [...new Set((quellen.match(/src\/[A-Za-z0-9_\-/]+\.(?:jsx|js)/g) || []))];
  // Les portes de repository : `xRepository.y(` ou `y()` dans repository.js.
  const tore = [...new Set((roh.match(/[a-zA-Z]+Repository\.[a-zA-Z0-9_]+/g) || []))];
  // Lecture ou ecriture : une fiche qui n a ni clic ni porte est une lecture.
  const schreibt = /clic|clique|bouton|→|saisit|tape|coche|choisit|envoie|valide/i.test(etappen) || tore.length > 0;
  zeilen.push({
    anker,
    profil: PROFIL_VON_ANKER[anker.split("-")[0]] || "unbekannt",
    pdf: karte.funktionen[anker] || null,
    titel: text(m[2]),
    art: schreibt ? "geste" : "lesung",
    komponenten,
    tore,
    quand: felder["Quand"] || "",
    etappen,
  });
}

const summe = {
  funktionen: zeilen.length,
  gesten: zeilen.filter((z) => z.art === "geste").length,
  lesungen: zeilen.filter((z) => z.art === "lesung").length,
  profile: [...new Set(zeilen.map((z) => z.profil))].length,
};
writeFileSync(ZIEL, JSON.stringify({ erzeugtAm: new Date().toISOString(), quelle: "scripts/v10/kampagne/be-plan.mjs", summe, zeilen }, null, 1), "utf8");
console.log("BE-PLAN ecrit :", ZIEL);
console.log(JSON.stringify(summe));
const parProfil = {};
for (const z of zeilen) { parProfil[z.profil] = parProfil[z.profil] || { n: 0, geste: 0, lesung: 0 }; parProfil[z.profil].n++; parProfil[z.profil][z.art]++; }
for (const [p, v] of Object.entries(parProfil).sort((a, b) => b[1].n - a[1].n))
  console.log("  ", p.padEnd(18), String(v.n).padStart(4), "geste", String(v.geste).padStart(4), "lesung", String(v.lesung).padStart(3));
