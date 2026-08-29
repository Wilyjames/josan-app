// ============================================================
//  V10 · SONDE n°391 (R11, RETEST-QUEUE l.222) — LA CORBEILLE D'UN ARTICLE
//  D'INVENTAIRE NOMME-T-ELLE SA CIBLE ?
//
//  ÉTAT A mesuré le 28.08 (K-0075, docs/AUTOPILOT/V10/R11-L222-INVENTAR-
//  LOESCHEN.json) sur la MÊME ligne, en production :
//      « 🗑 / Artikel wirklich aus dem Inventar entfernen? / × / Abbrechen /
//        OK, löschen »  →  contientNomArticle:false, contientStock:false
//  Vingt-cinq lignes, vingt-cinq corbeilles identiques, et rien pour dire
//  LAQUELLE allait disparaître.
//
//  CE QUE CETTE SONDE JUGE (état B) : la boîte nomme l'article, dit son
//  stock, et énumère ce que le geste emporte — mouvements, retours, et ce
//  qui est encore DEHORS chantier par chantier.
//
//  GESTE STRICTEMENT NON DESTRUCTEUR — comme le tick de mesure : la cible
//  est relevée AVANT le clic, `Abbrechen` est cliqué, JAMAIS « OK, löschen »,
//  et la ligne est relue APRÈS pour prouver que le sol est rendu intact.
//
//  Usage :  node scripts/v10/oeil/r11-n391-inventar-loeschen-nennt-ziel-probe.mjs [--artikel "P-TEST40-Kegel"]
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { ecran, klick, stabil, bild, fehler, schliessen } from "../fahrer.mjs";

const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ZIEL = arg("--artikel", "P-TEST40-Kegel");
// Chaque article mesure a son rapport ET sa capture : deux passes
// successives ne s'ecrasent plus (c'est la CONTRE-EPREUVE qui prouve que
// deux corbeilles voisines ne parlent plus pareil).
const SUFFIX = ZIEL.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const BERICHT = `docs/AUTOPILOT/V10/R11-N391-INVENTAR-LOESCHEN-${SUFFIX}.json`;
const KAPPE = `docs/AUTOPILOT/V10/r11-n391-modale-${SUFFIX}.jpeg`;

const R = { am: new Date().toISOString(), artikel: ZIEL, fehler: null };

/** La ligne du tableau d'inventaire qui porte cet article, telle quelle. */
const zeileLesen = (p, ziel) => p.evaluate((ziel) => {
  const tr = [...document.querySelectorAll("tr")]
    .find((t) => (t.innerText || "").includes(ziel) && (t.innerText || "").includes("🗑"));
  return tr ? tr.innerText.replace(/\n/g, "\t") : null;
}, ziel);

try {
  const p = await ecran();

  // Material → Bestand & Radar → section INVENTAR – LAGERBESTAND
  R.klickMaterial = await klick("Material");
  R.klickBestand = await klick("Bestand & Radar");
  await stabil(p);

  R.inventaireTitre = await p.evaluate(() => {
    const t = [...document.querySelectorAll("*")]
      .map((e) => (e.childElementCount ? "" : (e.innerText || "")).trim())
      .find((x) => /INVENTAR\s*[—–-]\s*LAGERBESTAND/i.test(x));
    return { trouve: !!t, titre: t || null };
  });

  R.cibleAvant = await zeileLesen(p, ZIEL);
  if (!R.cibleAvant) throw new Error(`ligne « ${ZIEL} » absente de l'inventaire`);

  // La corbeille de CETTE ligne, jamais une autre.
  R.clicCorbeille = await p.evaluate((ziel) => {
    const tr = [...document.querySelectorAll("tr")]
      .find((t) => (t.innerText || "").includes(ziel) && (t.innerText || "").includes("🗑"));
    if (!tr) return false;
    const b = [...tr.querySelectorAll("button")].find((x) => (x.innerText || "").includes("🗑"));
    if (!b) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, ZIEL);
  await stabil(p);

  R.modale = await p.evaluate(() => {
    const m = document.querySelector(".modal");
    if (!m) return null;
    return {
      texteComplet: (m.innerText || "").trim(),
      inputs: [...m.querySelectorAll("input, textarea")].map((i) => i.getAttribute("aria-label") || i.type),
      boutons: [...m.querySelectorAll("button")].map((b) => (b.innerText || "").trim()),
    };
  });
  if (!R.modale) throw new Error("aucune modale apres le clic sur la corbeille");

  const T = R.modale.texteComplet;
  R.verdict = {
    // Ce que l'etat A n'avait PAS.
    contientNomArticle: T.includes(ZIEL),
    contientStock: /Bestand\s+\d/.test(T),
    contientBewegungen: /\d+\s+(Bewegung|mouvement|movement|hareket|ruch|mișcare)/i.test(T),
    contientRueckgaben: /\d+\s+(Rückgabe|retour|return|iade|zwrot|retur)/i.test(T),
    // Le cout reel du geste : ce qui est encore dehors, nomme par chantier.
    nenntDraussen: /draußen|dehors|still out|dışarıda|zewnątrz|afară/i.test(T),
    nenntBackup: /Backup|sauvegarde|yedek|kopii|copie/i.test(T),
  };

  await bild(KAPPE);

  // SOL RENDU — on annule, on ne supprime jamais.
  R.clicAbbrechen = await klick("Abbrechen");
  await stabil(p);
  R.cibleApres = await zeileLesen(p, ZIEL);
  R.solRenduIntact = R.cibleApres === R.cibleAvant;
  R.kappe = KAPPE;
  R.erreursConsole = fehler.slice(0, 10);
  R.gruen = !!(R.verdict.contientNomArticle && R.verdict.contientStock
    && R.verdict.contientBewegungen && R.verdict.contientRueckgaben
    && R.solRenduIntact && R.erreursConsole.length === 0);
} catch (e) {
  R.fehler = String((e && e.message) || e);
  R.gruen = false;
} finally {
  await schliessen();
  fs.writeFileSync(BERICHT, JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
  process.exit(R.gruen ? 0 : 1);
}
