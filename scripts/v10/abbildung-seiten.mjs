// ============================================================
//  LA PAGE DE CHAQUE FONCTION DANS LE PDF DE 191 PAGES.
//
//  POURQUOI CE FICHIER EXISTE (ordre de le propriétaire, 11.09.2026). Le bloc BE du
//  cahier V10 demande, pour chaque fonction des 191 pages, une ligne de
//  couverture dont le PREMIER champ est « PDF : page 118 ». Le document est
//  docs/AUTOPILOT/V10/ABBILDUNG-JOSAN-COCKPIT-2026-09-05.pdf : c'est le seul
//  du dépôt qui fasse exactement 191 pages (mesuré ; les quatorze manuels de
//  l'Academy vont de 5 à 60 pages, le cahier lui-même en fait 38).
//
//  POURQUOI CE N'EST PAS LE BANC QUI LIT LE PDF. Le PDF pèse 13 Mo et son
//  dépouillement coûte plusieurs secondes : dans une suite de ~19 800 cas
//  jouée à quatre ouvriers, ce prix se paierait à chaque course, pour une
//  donnée qui ne change que si le document change. Ce script le fait UNE
//  fois et dépose la table dans src/diagnose/abbildung-seiten.json ; le banc
//  src/__tests__/seiten-abdeckung.test.js la relit et EXIGE qu'elle couvre
//  chaque fonction du HTML — si le document bouge, le banc rougit et la
//  table se régénère ici. Personne ne peut donc la laisser vieillir en
//  silence.
//
//  LA SOURCE DES TITRES est le HTML jumeau du PDF (même génération du
//  05.09) : `<article class="fn" id="…"><h4>…</h4><dl>…</dl>`, 469 fois.
//  Le HTML donne l'identité et l'ordre, le PDF donne la page.
//
//  Usage : node scripts/v10/abbildung-seiten.mjs
// ============================================================
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, "..", "..");
export const HTML_PFAD = join(RACINE, "docs", "AUTOPILOT", "V10", "ABBILDUNG-JOSAN-COCKPIT-2026-09-05.html");
export const PDF_PFAD = join(RACINE, "docs", "AUTOPILOT", "V10", "ABBILDUNG-JOSAN-COCKPIT-2026-09-05.pdf");
const ZIEL = join(RACINE, "src", "diagnose", "abbildung-seiten.json");

/** Les 469 fonctions du document : identifiant d'ancre, titre, ordre. */
export function funktionenAusHtml(html) {
  const raus = [];
  const re = /<article class="fn" id="([^"]+)">\s*<h4>([\s\S]*?)<\/h4>/g;
  let m;
  while ((m = re.exec(html))) {
    raus.push({
      id: m[1],
      titel: m[2].replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim(),
      pos: m.index,
    });
  }
  return raus;
}

// ============================================================
//  QUAND LE HTML A ÉTÉ RÉÉCRIT ET LE PDF NON (01.10.2026).
//
//  Le HTML et le PDF sont jumeaux du 05.09. Depuis, une fiche a été RÉÉCRITE
//  dans le HTML sans que le PDF de 13 Mo soit refabriqué : son titre n'est
//  plus celui que le document imprimé porte, et la recherche par titre ne la
//  trouve plus nulle part. Sans cette table, la fonction tombe en « sans
//  page » et la couverture passe de 469 à 468 : une fiche qui EXISTE et qui
//  est IMPRIMÉE page 22 se lirait comme absente.
//
//  La table ne devine rien. Pour chaque identifiant, elle porte le titre tel
//  que le PDF du 05.09 l'écrit encore, relevé dans le texte de la page. Le
//  jour où le PDF sera refabriqué, la ligne disparaîtra d'elle-même : le titre
//  du HTML se retrouvera, et la table ne servira plus. Elle NOMME donc une
//  divergence au lieu de la cacher, et le script la compte à part.
// ============================================================
const PDF_ALTE_FASSUNG = Object.freeze({
  "mitarbeiter-neue-version":
    "Neue Version — le bandeau de mise à jour quand un déploiement de l app arrive pendant que",
});

const flach = (s) => String(s).replace(/\s+/g, " ").replace(/[›»«"'`]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
const nurBuchstaben = (s) => String(s).toLowerCase().replace(/[^a-zà-ÿ0-9]+/g, "");

async function seitenTexte() {
  const require = createRequire(join(RACINE, "package.json"));
  const pdfjs = await import(pathToFileURL(require.resolve("pdfjs-dist/legacy/build/pdf.mjs")).href);
  const doc = await pdfjs.getDocument({ data: new Uint8Array(readFileSync(PDF_PFAD)) }).promise;
  const raus = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const p = await doc.getPage(i);
    const tc = await p.getTextContent();
    raus.push(tc.items.map((it) => ("str" in it ? it.str : "")).join(" "));
  }
  return raus;
}

async function schreiben() {
  const html = readFileSync(HTML_PFAD, "utf8");
  const fns = funktionenAusHtml(html);
  const seiten = await seitenTexte();
  const flachSeiten = seiten.map(flach);
  const buchstabenSeiten = seiten.map(nurBuchstaben);

  const karte = {};
  const fehlend = [];
  const alteFassung = [];
  let cursor = 0;          // le document est lu dans l'ordre : une fonction ne recule pas
  for (const f of fns) {
    const ziel = flach(f.titel);
    let gefunden = -1;
    for (let i = cursor; i < flachSeiten.length && gefunden < 0; i++) if (flachSeiten[i].includes(ziel)) gefunden = i;
    if (gefunden < 0) for (let i = 0; i < flachSeiten.length && gefunden < 0; i++) if (flachSeiten[i].includes(ziel)) gefunden = i;
    // Repli : le titre sans ses émojis ni sa ponctuation. Deux titres du
    // document portent un émoji que la police du PDF coupe autrement.
    if (gefunden < 0) {
      const b = nurBuchstaben(f.titel);
      for (let i = cursor; i < buchstabenSeiten.length && gefunden < 0; i++) if (buchstabenSeiten[i].includes(b)) gefunden = i;
      if (gefunden < 0) for (let i = 0; i < buchstabenSeiten.length && gefunden < 0; i++) if (buchstabenSeiten[i].includes(b)) gefunden = i;
    }
    // Le PDF porte encore l'ancienne rédaction de cette fiche : on la cherche
    // par le titre IMPRIMÉ, nommé dans la table, jamais par approximation.
    if (gefunden < 0 && PDF_ALTE_FASSUNG[f.id]) {
      const alt = flach(PDF_ALTE_FASSUNG[f.id]);
      for (let i = 0; i < flachSeiten.length && gefunden < 0; i++) if (flachSeiten[i].includes(alt)) gefunden = i;
      if (gefunden >= 0) alteFassung.push(`${f.id} (page ${gefunden + 1}) : le PDF écrit encore « ${PDF_ALTE_FASSUNG[f.id]} »`);
    }
    if (gefunden < 0) { fehlend.push(f.titel); continue; }
    karte[f.id] = gefunden + 1;
    cursor = gefunden;
  }

  mkdirSync(dirname(ZIEL), { recursive: true });
  writeFileSync(ZIEL, JSON.stringify({
    erzeugtAm: new Date().toISOString(),
    quelle: "scripts/v10/abbildung-seiten.mjs",
    pdf: "docs/AUTOPILOT/V10/ABBILDUNG-JOSAN-COCKPIT-2026-09-05.pdf",
    seiten: seiten.length,
    funktionen: karte,
  }, null, 1) + "\n", "utf8");
  console.log(`pages: ${seiten.length} · fonctions: ${fns.length} · placées: ${Object.keys(karte).length}`);
  if (alteFassung.length) console.log("placées par l'ancienne rédaction du PDF : " + alteFassung.join(" · "));
  if (fehlend.length) console.log("sans page :\n  " + fehlend.join("\n  "));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await schreiben();
