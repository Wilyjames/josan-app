// ============================================================
//  VT2609 · RECETTE « ma-rueckgabe » — le Mitarbeiter rend un article au
//  Lager (intact, ou DEFEKT avec Schaden), avec la photo que l'écran exige.
//
//  Joué sous le profil du Mitarbeiter (profil-vt2609-mNN). Écran :
//  MaterialMaBereich.jsx (barre d'onglets du bas, tab « Material ») —
//  section « NOCH BEI MIR » → carte de l'article/Baustelle → sheet
//  MaMaterialSheet → « ↩ Zurückbringen (ins Lager) ». La photo est Pflicht
//  dans les DEUX cas (intact et defekt) : `!foto` refuse le bouton avant même
//  le clic (repository.js `rueckgabeEinreichen` : « Foto der Rückgabe ist
//  Pflicht »). On dépose une petite image PNG générée localement
//  (elementHandle.uploadFile, comme s51-confirm-voie2.schirm.mjs).
//
//  Params par geste : { maId, menge, artikel, baustelle (clé « B01 »), defekt }.
//
//  ------------------------------------------------------------------------
//  TROUVÉ EN PRÉPARANT CETTE RECETTE (10.09) — LES QUINZE MITARBEITER NE
//  LISENT PAS L'ALLEMAND : `datensatz.json` pose `sprache` par homme (M01 de,
//  M02 tr, M03 fr, M04 en, M05 de, M06 ro, M07 pl, M08 fr, M09 tr, M10 de,
//  M11 en, M12 ro, M13 pl, M14 de, M15 tr — ONZE des QUINZE sur SIX langues,
//  pas seulement M03) et l'écran du Mitarbeiter rend chaque libellé (`tt()`)
//  dans CETTE langue. Mesuré à l'écran (essai sous M03, sprache fr) : la
//  barre du bas rend « Planning · Heures · Chat · Matériel 2 · Demandes ·
//  Profil » — jamais « Material ». Un clic par LIBELLÉ allemand, comme le
//  fait le reste de la campagne côté profils de rôle (Administrator, Material,
//  Lohn… qui restent en allemand, un mesuré sur rz-mat-ausgabe le confirme),
//  ne PEUT pas fonctionner ici. Cette recette clique donc par STRUCTURE —
//  position fixe de la barre du bas (App.jsx l.13155), classe CSS du bouton,
//  et VALEUR interne des <option> (jamais traduite, seul leur texte l'est) —
//  jamais un texte d'écran. Les noms d'article et de Baustelle, eux, sont
//  des DONNÉES (jamais passées à `tt()`) : ils restent lisibles dans toutes
//  les langues, et cette recette continue de s'en servir pour cibler LA
//  bonne carte.
// ------------------------------------------------------------------------
//  SECOND TROUVÉ, à la même mesure — `anfang()` (_vt2609-gemeinsam.mjs) et
//  `aufDerMaison()` (_a9-navi.mjs) ne reconnaissent qu'une session portant
//  `nav.side-nav` (la coquille Administrator/rôles de bureau). Sous un
//  profil mNN, l'app rend `.maapp`/`nav.tabbar` — jamais `.side-nav` — et
//  `aufDerMaison` boucle 25 s puis rend `ok:false`, alors que la session est
//  parfaitement vivante (le titre de page porte « M03 Camille Perrin »).
//  `scripts/v10/gemeinsam.mjs` (schirmLesen/schirmDeutung, l.259-305) a déjà
//  la correction — un état « angemeldet_ma » sur `.maapp`/`nav.tabbar` —
//  mais `_a9-navi.mjs#aufDerMaison` ne l'a pas reçue : consigné dans
//  BEFUNDE.jsonl. `anfangMitarbeiter`, ci-dessous, est la MÊME porte que
//  `aufDerMaison`, élargie à ce deuxième cas — à retirer le jour où
//  `_a9-navi.mjs` porte le correctif, en revenant à `anfang()` (gemeinsam).
// ------------------------------------------------------------------------
import { gestenLesen, gesteErgebnis, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { wahlSetzen } from "./_josan-wahl.mjs";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

// PNG 1×1 valide (signature 89 50 4E 47 0D 0A 1A 0A) — suffisant pour un
// champ qui n'exige qu'un fichier image, jamais une vraie photo de chantier.
const PNG_B64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";
function pngDatei(nom) {
  const dir = join(tmpdir(), "vt2609-rz-fotos");
  mkdirSync(dir, { recursive: true });
  const p = join(dir, nom + ".png");
  writeFileSync(p, Buffer.from(PNG_B64, "base64"));
  return p;
}

/** Voir le second « TROUVÉ » en tête de fichier — la même porte que
 *  `_a9-navi.mjs#aufDerMaison`, élargie à la coquille du Mitarbeiter. */
async function anfangMitarbeiter(page, o, sekunden = 30) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  for (let i = 0; i < sekunden * 2; i++) {
    const etat = await page.evaluate(() => ({
      form: !!document.querySelector("input[type=password]") && !!document.querySelector("input[type=email]"),
      nav: !!document.querySelector(".side-nav") || !!document.querySelector(".maapp") || !!document.querySelector("nav.tabbar"),
      wahl: /Profil w[äa]hlen/i.test((document.body || {}).innerText || ""),
    }));
    if (etat.form) { o.ok(false, "session connectée — formulaire de connexion présent"); return false; }
    if (etat.nav) { o.ok(true, "session connectée (coquille du Mitarbeiter — nav.tabbar/.maapp)"); return true; }
    if (etat.wahl) { o.ok(true, "session connectée — porte « Profil wählen »"); return true; }
    await warten(500);
  }
  o.ok(false, `aucune coquille de travail en ${sekunden}s`);
  return false;
}

/** La barre du bas du Mitarbeiter (App.jsx l.13155) a un ordre FIXE :
 *  Plan(0) · Heures(1) · Chat(2) · MATERIAL(3) · Anträge(4) · Profil(5).
 *  Jamais un libellé — il change avec `sprache` (voir tête de fichier). */
// 08.10.2026, audit du LAUF 3 (lot 6) : l'ordre ci-dessus ne tient plus
// depuis le 30.09. L'onglet « Heute » est entré en tête (App.jsx,
// `nav.tabbar`, heute, plan, stunden, chat, material, antr, profil) : le
// rang 3 ouvrait le CHAT, et aucune carte « Noch bei mir » ne s'y trouvait.
// Chaque onglet porte son ancre tirée de son id (`ma-tab-material`) : on la
// vise, le rang 4 ne reste qu'en repli.
async function ongletMaterialKlick(page) {
  return page.evaluate(() => {
    const btns = [...document.querySelectorAll("nav.tabbar button")];
    const b = document.querySelector('nav.tabbar button[data-anker="ma-tab-material"]') || btns[4];
    if (!b) return false;
    b.click();
    return true;
  });
}

/** La carte « NOCH BEI MIR » de cet article/cette Baustelle — noms de
 *  DONNÉES (jamais traduits par tt()), donc lisibles dans les 6 langues. */
async function carteLire(page, artikel, baustelle) {
  return page.evaluate(({ a, b }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const carte = [...document.querySelectorAll("article.ma-mat-card")]
      .find((k) => nu(k.innerText).includes(a) && nu(k.innerText).includes(b));
    if (!carte) return null;
    const attente = carte.querySelector(".okrow.warte span");
    const enAttente = attente ? (Number(String(attente.textContent || "").trim().match(/^\d+/)?.[0]) || 0) : 0;
    return { texte: nu(carte.innerText).slice(0, 400), enAttente };
  }, { a: artikel, b: baustelle });
}

/** Clique le bouton de retour DE CETTE carte (`.ma-mat-return`, une classe,
 *  jamais son libellé). */
async function carteRetourKlick(page, artikel, baustelle) {
  return page.evaluate(({ a, b }) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const carte = [...document.querySelectorAll("article.ma-mat-card")]
      .find((k) => nu(k.innerText).includes(a) && nu(k.innerText).includes(b));
    if (!carte) return "carte_absente";
    const btn = carte.querySelector("button.ma-mat-return");
    if (!btn) return "bouton_absent";
    if (btn.disabled) return "bouton_desactive:" + nu(btn.innerText);
    btn.click();
    return "ok";
  }, { a: artikel, b: baustelle });
}

/** Dans la fiche neutre (MaMaterialSheet), le bouton « Zurückbringen » est
 *  TOUJOURS `.btn-ghost` dans `.kf-lt-akt` (le bouton « Mitnehmen », lui, est
 *  `.btn-prim` et de toute façon absent : le Mitarbeiter détient déjà
 *  l'article). Jamais son libellé. */
async function modusZurueckKlick(page) {
  return page.evaluate(() => {
    const modal = document.querySelector(".modal.ma-mat-sheet");
    if (!modal) return "modal_absente";
    const btn = modal.querySelector(".kf-lt-akt button.btn-ghost");
    if (!btn) return "bouton_absent";
    if (btn.disabled) return "bouton_desactive";
    btn.click();
    return "ok";
  });
}

/** Remplit le formulaire de Rückgabe PAR STRUCTURE : le 1er <select> du
 *  formulaire est la Baustelle (options VALUÉES par le nom de chantier, une
 *  DONNÉE jamais traduite), le 2e est le Zustand (options VALUÉES par le
 *  code interne "einsatzbereit"/"defekt", jamais traduit non plus — seul
 *  leur TEXTE affiché l'est), le seul <input type=number> est la Menge. */
// 08.10.2026, audit du LAUF 3 (lot 6). Clause 459 : les deux listes du
// formulaire de Rückgabe sont des JosanWahl (MaterialMaBereich.jsx l.606 et
// l.614), PAS des <select>. `form.querySelectorAll("select")` rendait zéro
// élément et le geste tombait en « champs_absents » à chaque fois. Une
// JosanWahl n'a pas de valeur dans le DOM : ses lignes (.jw-blatt .jw-zeile)
// n'existent que feuille ouverte et ne portent que leur TEXTE, traduit pour
// le Zustand. On choisit donc la Baustelle par son texte (une donnée,
// « <Baustelle> (<Menge>) ») et le Zustand par son RANG dans l'ordre du code
// (einsatzbereit 0, gebraucht 1, beschaedigt 2, unvollstaendig 3, defekt 4),
// jamais par un mot. Chaque liste est d'abord marquée pour que l'outil
// partagé `wahlSetzen` vise LA bonne enveloppe.
const ZUSTAND_RANG = { einsatzbereit: 0, defekt: 4 };
async function formulaireRemplir(page, { bsName, menge, defekt }) {
  const marque = await page.evaluate(() => {
    const modal = document.querySelector(".modal.ma-mat-sheet");
    if (!modal) return "modal_absente";
    const form = modal.querySelector(".fp-form");
    if (!form) return "formulaire_absent";
    const listen = [...form.querySelectorAll(".jw")];
    const mengeInput = form.querySelector('input[type="number"]');
    if (listen.length < 2 || !mengeInput) return `champs_absents (${listen.length} listes, menge ${!!mengeInput})`;
    listen[0].setAttribute("data-l3-wahl", "rueck-baustelle");
    listen[1].setAttribute("data-l3-wahl", "rueck-zustand");
    return "ok";
  });
  if (marque !== "ok") return marque;
  const b = await wahlSetzen(page, '[data-l3-wahl="rueck-baustelle"]', bsName);
  if (!b.ok) return "baustelle_absente:" + (b.grund || "") + " " + JSON.stringify(b.optionen || []);
  await warten(250);
  const z = await wahlSetzen(page, '[data-l3-wahl="rueck-zustand"]', ZUSTAND_RANG[defekt ? "defekt" : "einsatzbereit"]);
  if (!z.ok) return "zustand_absent:" + (z.grund || "");
  await warten(250);
  return page.evaluate(({ bsName, menge }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const form = document.querySelector(".modal.ma-mat-sheet .fp-form");
    if (!form) return "formulaire_absent";
    // Relire ce que les deux boutons affichent avant de poser la Menge.
    const bWert = n((form.querySelector('[data-l3-wahl="rueck-baustelle"] .jw-wert') || {}).textContent);
    if (!bWert.includes(bsName)) return `baustelle_non_relue:${bWert}`;
    const mengeInput = form.querySelector('input[type="number"]');
    const setterInp = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setterInp.call(mengeInput, String(menge));
    mengeInput.dispatchEvent(new Event("input", { bubbles: true }));
    mengeInput.dispatchEvent(new Event("change", { bubbles: true }));
    return "ok";
  }, { bsName, menge });
}

/** Le bouton d'envoi est le seul `.btn-prim` du formulaire de Rückgabe
 *  (« Abbrechen », à côté, est `.btn-ghost.sm`). Jamais son libellé. */
async function envoyerKlick(page) {
  return page.evaluate(() => {
    const modal = document.querySelector(".modal.ma-mat-sheet");
    if (!modal) return "modal_absente";
    const form = modal.querySelector(".fp-form");
    const btn = form && form.querySelector("button.btn-prim");
    if (!btn) return "bouton_absent";
    if (btn.disabled) return "bouton_desactive";
    btn.click();
    return "ok";
  });
}

async function modalFermer(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-x");
    if (b) { b.click(); return true; }
    return false;
  });
}

export const probe = {
  nom: "rz-ma-rueckgabe",
  braucht: "sitzung",
  origine: "VT2609 · famille ma-rueckgabe (Drehbuch, profil mNN) — le Mitarbeiter dépose une Rückgabe (intacte ou defekt) à la Prüfung du Material",
  joue: async (page, o) => {
    if (!(await anfangMitarbeiter(page, o))) return;
    const gestes = gestenLesen();
    const onTab = await ongletMaterialKlick(page);
    o.ok(onTab, "onglet « Material » (4e position de la barre du bas) ouvert");
    if (!onTab) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, "barre du bas (nav.tabbar) introuvable chez le Mitarbeiter");
      return;
    }
    await warten(1200);

    for (const g of gestes) {
      const { menge, artikel, baustelle, defekt } = g.params || {};
      try {
        if (!menge || !artikel || !baustelle) throw new Error(`params incomplets : ${JSON.stringify(g.params)}`);
        const bsName = baustelleName(baustelle);
        const avant = await carteLire(page, artikel, bsName);
        if (!avant) {
          gesteErgebnis(o, g, "BLOCKED", null, `carte « ${artikel} · ${bsName} » absente de « Noch bei mir » (l'Ausgabe a-t-elle été jouée avant ce geste ?)`);
          continue;
        }

        // 1. ouvrir la fiche depuis la carte « NOCH BEI MIR ».
        const ouvre = await carteRetourKlick(page, artikel, bsName);
        if (ouvre !== "ok") {
          gesteErgebnis(o, g, "BLOCKED", avant.texte, `carte « ${artikel} · ${bsName} » : ${ouvre}`);
          continue;
        }
        await warten(700);

        // 2. dans la fiche neutre, entrer en mode « zurueck ».
        const zurueck = await modusZurueckKlick(page);
        if (zurueck !== "ok") {
          gesteErgebnis(o, g, "BLOCKED", null, `bouton « Zurückbringen » : ${zurueck}`);
          await modalFermer(page);
          await warten(400);
          continue;
        }
        await warten(500);

        // 3. remplir Baustelle, Zustand, Menge.
        const rempli = await formulaireRemplir(page, { bsName, menge, defekt });
        if (rempli !== "ok") throw new Error(`formulaire de Rückgabe : ${rempli}`);
        await warten(250);

        // 4. la photo (Pflicht, quel que soit le Zustand).
        const fichier = pngDatei(`vt2609-ruckgabe-${artikel}-${baustelle}`.replace(/[^a-z0-9]+/gi, "-").toLowerCase());
        const input = await page.$(".modal.ma-mat-sheet input[type=file]");
        if (!input) throw new Error("champ photo introuvable dans la fiche de Rückgabe");
        await input.uploadFile(fichier);
        await warten(300);

        // 5. envoyer à la Prüfung, puis relire.
        const envoi = await envoyerKlick(page);
        if (envoi !== "ok") {
          gesteErgebnis(o, g, "BLOCKED", null, `bouton d'envoi : ${envoi} (photo/menge refusées ?)`);
          await modalFermer(page);
          await warten(400);
          continue;
        }

        // Mesuré le 10.09 : deux Rückgaben posées coup sur coup dans la MÊME
        // session peuvent voir la seconde carte encore à son compte D'AVANT
        // pendant plus d'une seconde (l'écran ne ment pas — il n'a pas fini de
        // se reposer). On relit donc en scrutant, jamais sur une seule lecture
        // pressée (doctrine « un banc n'est pas un navigateur »).
        const cible = avant.enAttente + Number(menge);
        let apres = null;
        for (let i = 0; i < 12; i++) {
          apres = await carteLire(page, artikel, bsName);
          if (apres && apres.enAttente === cible) break;
          await warten(500);
        }
        const okDelta = !!apres && apres.enAttente === cible;
        // Relecture supplémentaire (traçabilité) — jamais gate du verdict : le
        // premier rang de « Mein Verlauf » peut porter une DÉCISION plus
        // ancienne mais dont l'horodatage (pruefTs) est artificiellement
        // « futur » quand un essai de mise au point a rejoué une horloge
        // compressée postérieure sur la MÊME Rückgabe. La preuve qui compte
        // est celle-ci : le compte « en Prüfung » de LA carte de cet article.
        const verlaufTop = await page.evaluate(() => {
          const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const l = document.querySelector(".ma-mat-history-row");
          if (!l) return null;
          const icone = l.querySelector("span.rein, span.raus");
          return { texte: nu(l.innerText).slice(0, 200), icone: icone ? nu(icone.textContent) : null };
        });
        const lu = JSON.stringify({ carte: apres, verlaufTop });
        gesteErgebnis(o, g, okDelta ? "PASS" : "FAIL", lu.slice(0, 500),
          okDelta ? "" : `la carte « ${artikel} · ${bsName} » ne relit pas ${cible} en Prüfung après l'envoi (lu ${apres && apres.enAttente}, avant ${avant.enAttente})`);

        await warten(800);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
        await modalFermer(page);
        await warten(500);
      }
    }
  },
};
