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
//  RELECTURE DE L'INSTRUMENT — 03.09.2026, tick d'adaptation « oeil-72 ».
//  L'état B est toujours celui que rend `App.jsx invLoeschen` (le calcul de
//  portée `artikelLoeschreichweite`, la boîte `frage()`), relu cette nuit.
//  Quatre cécités de la SONDE — aucune de l'application — sont corrigées :
//
//  ① LES CHEMINS ÉTAIENT RELATIFS. `docs/AUTOPILOT/V10/…` n'est le bon
//     dossier que si le tick lance la sonde depuis la racine du dépôt. Un
//     lancement d'ailleurs écrivait le rapport et la capture À CÔTÉ — c'est
//     très exactement le geste qui avait fabriqué `R08/` et
//     `UserswilfrJosanV10profil/` à la racine (K-0997). Les deux chemins
//     dérivent maintenant de `import.meta.url`, donc absolus, toujours.
//  ② `.modal` PRENAIT LA PREMIÈRE BOÎTE VENUE. L'écran Material en rend
//     d'autres (le formulaire d'article `invForm`, l'aperçu de document) et
//     elles portent la même classe. La boîte de la maison — et elle seule —
//     est `src/components/Bestaetigen.jsx` : `<div class="modal-bg"
//     role="dialog">` autour de `<div class="modal">`. On la vise par là.
//  ③ LE SOL N'ÉTAIT RENDU QUE SI TOUT ALLAIT BIEN. `Abbrechen` était le
//     dernier geste du `try` : une capture qui échoue (disque, dossier
//     absent) laissait la boîte OUVERTE et `solRenduIntact` jamais mesuré.
//     L'annulation est passée dans le `finally`, avant la fermeture.
//  ④ TOUTE LIGNE DE CONSOLE ROUGISSAIT. Le refus du canal temps réel
//     `app_state_rt` est souscrit UNE FOIS par `src/supabase.js`, donc par
//     tout écran authentifié : il tombait dans la sonde qui passait par là
//     (K-0071). `konsoleSortieren` + `RAHMEN_KONSOLE_ERWARTET` (gemeinsam.mjs)
//     existent pour ça — rien n'est jeté, les lignes absorbées restent au
//     rapport avec leur motif, et une ligne NON déclarée rougit comme avant.
//
//  Et `process.exit()` dans un `finally` est devenu `process.exitCode` : il
//  coupait sur Windows le JSON que la sonde venait d'écrire sur stdout.
// ============================================================
import fs from "node:fs";
import process from "node:process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ecran, klick, stabil, bild, fehler, schliessen } from "../fahrer.mjs";
import { konsoleSortieren, RAHMEN_KONSOLE_ERWARTET } from "../gemeinsam.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : d; };
const ZIEL = arg("--artikel", "P-TEST40-Kegel");
// Chaque article mesure a son rapport ET sa capture : deux passes
// successives ne s'ecrasent plus (c'est la CONTRE-EPREUVE qui prouve que
// deux corbeilles voisines ne parlent plus pareil).
const SUFFIX = ZIEL.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// 03.09 (voir ① en tête) : absolus, jamais dépendants du dossier courant.
const BERICHT = join(repo, "docs", "AUTOPILOT", "V10", `R11-N391-INVENTAR-LOESCHEN-${SUFFIX}.json`);
const KAPPE = join(repo, "docs", "AUTOPILOT", "V10", `r11-n391-modale-${SUFFIX}.jpeg`);

// La boîte de la maison, jamais une autre (voir ② en tête).
const HAUSBOX = "[role=dialog] .modal";

const R = { am: new Date().toISOString(), artikel: ZIEL, fehler: null };
// Un nom d'article porte des tirets et des points : il est CITÉ, jamais
// interprété, quand il entre dans une expression régulière.
const zitiert = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** La ligne du tableau d'inventaire qui porte cet article, telle quelle. */
const zeileLesen = (p, ziel) => p.evaluate((ziel) => {
  const tr = [...document.querySelectorAll("tr")]
    .find((t) => (t.innerText || "").includes(ziel) && (t.innerText || "").includes("🗑"));
  return tr ? tr.innerText.replace(/\n/g, "\t") : null;
}, ziel);

let page = null;
try {
  const p = await ecran();
  page = p;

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

  R.modale = await p.evaluate((sel) => {
    const m = document.querySelector(sel);
    if (!m) return null;
    return {
      texteComplet: (m.innerText || "").trim(),
      inputs: [...m.querySelectorAll("input, textarea")].map((i) => i.getAttribute("aria-label") || i.type),
      boutons: [...m.querySelectorAll("button")].map((b) => (b.innerText || "").trim()),
    };
  }, HAUSBOX);
  if (!R.modale) throw new Error(`aucune boîte « ${HAUSBOX} » apres le clic sur la corbeille`);

  const T = R.modale.texteComplet;
  R.verdict = {
    // Ce que l'etat A n'avait PAS.
    contientNomArticle: T.includes(ZIEL),
    // 03.09 — le stock est rendu par `invLoeschen` comme
    // `${nom} · ${tt("Bestand")} ${bestand}` : le MOT passe par tt (six
    // langues), le nombre non. On lit donc la FORME de la ligne, pas le mot
    // allemand — sans quoi une session en français ferait rougir un écran
    // parfaitement correct. Le mot allemand reste relevé, à part.
    contientStock: new RegExp(zitiert(ZIEL) + "\\s*·\\s*\\S+\\s+\\d").test(T),
    contientStockDeutsch: /Bestand\s+\d/.test(T),
    contientBewegungen: /\d+\s+(Bewegung|mouvement|movement|hareket|ruch|mișcare)/i.test(T),
    contientRueckgaben: /\d+\s+(Rückgabe|retour|return|iade|zwrot|retur)/i.test(T),
    // Le cout reel du geste : ce qui est encore dehors, nomme par chantier.
    // `invLoeschen` ne pose cette ligne QUE si `r.draussen > 0` : son absence
    // ne juge donc RIEN tant que l'article choisi n'a rien dehors. La sonde
    // le dit ici au lieu de le taire — et `gruen` ne s'appuie pas dessus.
    nenntDraussen: /draußen|dehors|still out|dışarıda|zewnątrz|afară/i.test(T),
    nenntBackup: /Backup|sauvegarde|yedek|kopii|copie/i.test(T),
  };

  await bild(KAPPE, p);
} catch (e) {
  R.fehler = String((e && e.message) || e);
} finally {
  // ③ SOL RENDU — on annule, on ne supprime jamais, et on annule MÊME si le
  // `try` s'est interrompu la boîte ouverte. Sans page (l'écran n'a jamais
  // ouvert), il n'y a rien à rendre.
  if (page) {
    try {
      const boxDa = await page.evaluate((sel) => !!document.querySelector(sel), HAUSBOX);
      // `null` = aucune boîte à annuler ; `false` = le bouton n'a pas répondu.
      R.clicAbbrechen = boxDa ? await klick("Abbrechen", { p: page }) : null;
      if (boxDa) await stabil(page);
      R.cibleApres = await zeileLesen(page, ZIEL);
      R.solRenduIntact = !!R.cibleAvant && R.cibleApres === R.cibleAvant;
      R.boiteEncoreOuverte = await page.evaluate((sel) => !!document.querySelector(sel), HAUSBOX);
    } catch (e2) {
      // JAMAIS silencieux : ne pas pouvoir rendre le sol est un fait mesuré.
      R.solFehler = String((e2 && e2.message) || e2);
      R.solRenduIntact = false;
    }
  }

  // ④ Les lignes du cadre (K-0071) sont absorbées AVEC leur motif, pas jetées.
  const tri = konsoleSortieren(fehler.slice(), RAHMEN_KONSOLE_ERWARTET);
  R.erreursConsole = tri.erreurs.slice(0, 10);
  R.konsoleAbsorbiert = tri.absorbiert.slice(0, 10);
  R.konsoleUeberzaehlig = tri.ueberzaehlig.slice(0, 10);

  R.kappe = KAPPE;
  R.gruen = !!(!R.fehler && R.verdict && R.verdict.contientNomArticle && R.verdict.contientStock
    && R.verdict.contientBewegungen && R.verdict.contientRueckgaben
    && R.solRenduIntact && R.boiteEncoreOuverte === false
    && R.erreursConsole.length === 0 && R.konsoleUeberzaehlig.length === 0);

  await schliessen();
  fs.writeFileSync(BERICHT, JSON.stringify(R, null, 1));
  console.log(JSON.stringify(R, null, 1));
  process.exitCode = R.gruen ? 0 : 1;
}
