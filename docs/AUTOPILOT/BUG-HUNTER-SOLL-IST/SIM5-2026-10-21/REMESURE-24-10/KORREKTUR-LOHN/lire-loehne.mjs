// ============================================================
//  SIM5 · LIGNE KORREKTUR-LOHN · RE-MESURE 24.10.2026
//  LE LECTEUR DE L'ÉCRAN /loehne — un seul, pour la contre-épreuve, pour la
//  vérification après chaque geste et pour la re-mesure finale. Deux lectures
//  écrites par deux codes différents finiraient par diverger ; c'est
//  exactement ce que la campagne reproche aux chiffres qu'elle mesure.
//
//  LECTURE SEULE. Les gestes d'écriture vivent dans `geste-correctif.mjs`.
//
//  CE QU'IL LIT, ET POURQUOI CES TROIS CHOSES :
//   · le `build_servi` lu SUR LA PAGE (jamais supposé — journal des bascules) ;
//   · le catalogue global `FUNKTIONSZUSATZ` (1re table `.tbl.loehne`), qui
//     porte l'écart ① ;
//   · la table `STUNDENLÖHNE … JE MITARBEITER & FUNKTION` (3e et dernière
//     table `.tbl.loehne`) : Grundlohn, valeur explicite ET `title` de chaque
//     cellule de fonction des 5 sujets. Le `title` est la seule chose à
//     l'écran qui DIT la composition (`fest` / `geerbt` + `eigen`) —
//     c'est lui qui porte l'écart ② (App.jsx l.14215-14219, `satzHerkunft`).
//   · la ligne `± Zusätze` individuelle de chaque sujet quand elle est
//     dépliée (`tr.lm-det` qui suit la ligne du sujet).
//
//  Masquage : on ne lit QUE les 5 sujets du jeu, nommés. Aucune ligne d'un
//  tiers n'entre dans un fichier de preuve.
// ============================================================

export const SUJETS = ["Alice Muster", "Benoit Muster", "Cem Muster", "Daria Muster", "Elena Beispiel"];

/** L'ordre des colonnes de fonction, tel que `src/lib/funktionen.js` le pose.
 *  Il n'est PAS recopié à la main dans l'assertion : le lecteur relit les
 *  en-têtes de la page et les rend, pour que la preuve montre elle-même que
 *  la colonne lue est bien celle qu'on croit. */
export const FONCTION_ACTIVE = {
  "Alice Muster": "150 SA", "Benoit Muster": "100 SI", "Cem Muster": "150 SA",
  "Daria Muster": "100 SI", "Elena Beispiel": "150 SA",
};

/** Le SOLL, mot pour mot `paket/03-FIXTURE-5-MA.json#payment_parameters.
 *  function_bonus_sources` : « global 150 SA +2 EUR et 100 SI +1 EUR ;
 *  M05 surcharge individuelle 150 SA +3 EUR ; aucun taux explicite de
 *  fonction ne doit masquer cette composition ». */
export const SOLL = {
  catalogue_global: { "100 SI": 1, "150 SA": 2 },
  par_sujet: {
    "Alice Muster": { grundlohn: 20, fonction: "150 SA", zusatz: 2, zusatz_source: "global", total: 22, art: "zusammengesetzt" },
    "Benoit Muster": { grundlohn: 18, fonction: "100 SI", zusatz: 1, zusatz_source: "global", total: 19, art: "zusammengesetzt" },
    "Cem Muster": { grundlohn: 19, fonction: "150 SA", zusatz: 2, zusatz_source: "global", total: 21, art: "zusammengesetzt" },
    "Daria Muster": { grundlohn: 17, fonction: "100 SI", zusatz: 1, zusatz_source: "global", total: 18, art: "zusammengesetzt" },
    "Elena Beispiel": { grundlohn: 20, fonction: "150 SA", zusatz: 3, zusatz_source: "eigen", total: 23, art: "zusammengesetzt" },
  },
};

/** Attend que l'écran /loehne soit VRAIMENT posé : la table du catalogue ET
 *  la table par Mitarbeiter présentes, et le nom du premier sujet visible.
 *  Sans cela, une lecture « null » serait muette sur sa vraie cause (adresse
 *  fausse, écran encore vide, droit manquant) — la faute que les consignes
 *  §0 appellent « un blanc qui se lit plus tard comme un vert ». */
export async function attendreLoehne(page, { timeoutMs = 90000 } = {}) {
  const t0 = Date.now();
  let dernier = null;
  while (Date.now() - t0 < timeoutMs) {
    dernier = await page.evaluate(() => ({
      chemin: location.pathname,
      tables: document.querySelectorAll("table.tbl.loehne").length,
      sujets: [...document.querySelectorAll("table.tbl.loehne td.b")].map((td) => (td.textContent || "").trim()).filter((t) => /Muster|Beispiel/.test(t)).length,
    }));
    if (/\/loehne/.test(dernier.chemin) && dernier.tables >= 3 && dernier.sujets >= 5) {
      return { pose: true, apres_ms: Date.now() - t0, ...dernier };
    }
    await page.waitForTimeout(500);
  }
  return { pose: false, apres_ms: Date.now() - t0, ...dernier };
}

/** Déplie la ligne `± Zusätze` de TOUS les Mitarbeiter d'un seul geste — le
 *  bouton que l'écran offre pour cela (« ± Zusätze aller Mitarbeiter
 *  einstellen », App.jsx l.14147). C'est un geste d'AFFICHAGE : il n'écrit
 *  rien, et le lecteur en a besoin pour voir où vit la surcharge
 *  individuelle. Rend `true` si la ligne est dépliée après le clic. */
export async function deplierZusaetze(page) {
  const b = page.locator("button.btn-ghost.sm", { hasText: "Zusätze" }).first();
  if (!(await b.count())) return { deplie: false, grund: "bouton « ± Zusätze … » introuvable" };
  const avant = await page.evaluate(() => document.querySelectorAll("table.tbl.loehne tr.lm-det").length);
  await b.click();
  await page.waitForTimeout(1500);
  const apres = await page.evaluate(() => document.querySelectorAll("table.tbl.loehne tr.lm-det").length);
  return { deplie: apres > avant, lignes_det_avant: avant, lignes_det_apres: apres };
}

/** Une lecture complète de l'écran. Rien n'est écrit. */
export async function lireLoehne(page, { etiquette = null } = {}) {
  return await page.evaluate(({ sujets, etiquette }) => {
    const build = (() => {
      const s = [...document.scripts].map((x) => x.src).find((u) => /index-.*\.js$/.test(u || ""));
      return s ? s.split("/").pop() : null;
    })();
    const tables = [...document.querySelectorAll("table.tbl.loehne")];
    const entetes = (t) => [...t.querySelectorAll("thead th")].map((th) => th.getAttribute("title") || th.textContent.trim());

    // ① Catalogue global : 1re table, sa PREMIÈRE ligne de tbody (la seconde
    //    ligne `.lm-det` compte les « n× eigen », elle ne porte pas d'input).
    let catalogue = null, catalogue_eigen = null;
    if (tables[0]) {
      const h = entetes(tables[0]);
      const inputs = [...tables[0].querySelectorAll("tbody tr:first-child input.inp.cell.lohn")];
      catalogue = h.map((f, i) => ({ fonction: f, valeur: inputs[i] ? inputs[i].value : null, desactive: inputs[i] ? !!inputs[i].disabled : null }));
      const det = tables[0].querySelector("tbody tr.lm-det");
      if (det) catalogue_eigen = h.map((f, i) => ({ fonction: f, texte: (det.children[i] || {}).textContent ? det.children[i].textContent.trim() : null }));
    }

    // ② Table par Mitarbeiter : la DERNIÈRE `.tbl.loehne`. Colonnes :
    //    0 Mitarbeiter · 1 Vertrag · 2 StKl. · 3 Std. · 4..16 les fonctions.
    const parSujet = {};
    const tMa = tables[tables.length - 1];
    const entetesMa = tMa ? entetes(tMa) : null;
    if (tMa) {
      const lignes = [...tMa.querySelectorAll("tbody > tr")];
      for (let i = 0; i < lignes.length; i++) {
        const tr = lignes[i];
        const nomCell = tr.querySelector("td.b");
        if (!nomCell) continue;
        // La cellule du nom porte aussi le bouton « ± Zusätze » et le chip
        // « ±n » : on prend le premier nœud texte, pas le textContent entier.
        const nom = [...nomCell.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").trim();
        if (!sujets.includes(nom)) continue;
        const tds = [...tr.children];
        const cellule = (td) => {
          const inp = td && td.querySelector("input");
          return inp ? { valeur: inp.value, title: inp.getAttribute("title"), placeholder: inp.getAttribute("placeholder"), desactive: !!inp.disabled } : null;
        };
        const fonctions = [];
        for (let c = 4; c < tds.length; c++) {
          const cel = cellule(tds[c]);
          if (cel) fonctions.push({ colonne: c, fonction_entete: entetesMa[c] || null, ...cel });
        }
        // La ligne `± Zusätze` de CE sujet, si elle est dépliée : c'est la
        // `tr.lm-det` qui suit immédiatement.
        let zusaetze = null;
        const suiv = lignes[i + 1];
        if (suiv && suiv.classList.contains("lm-det")) {
          const tdsZ = [...suiv.children];
          zusaetze = [];
          for (let c = 1; c < tdsZ.length; c++) {
            const cel = cellule(tdsZ[c]);
            // La 1re cellule de la ligne dépliée est le libellé (colSpan 5) :
            // la colonne de fonction n°k y est donc en position k-4+1.
            if (cel) zusaetze.push({ fonction_entete: entetesMa[c + 3] || null, ...cel });
          }
        }
        parSujet[nom] = {
          chip_eigen: (nomCell.querySelector("span.wchip") || {}).textContent || null,
          fonctions_hinterlegt: (nomCell.querySelector(".fn-liste") || {}).textContent || null,
          vertrag: tds[1] ? tds[1].textContent.trim() : null,
          grundlohn_std: cellule(tds[3]) ? cellule(tds[3]).valeur : null,
          cellules_fonction: fonctions,
          ligne_zusaetze_depliee: zusaetze,
        };
      }
    }

    return {
      etiquette, t: new Date().toISOString(), chemin: location.pathname, build_servi: build,
      // La bannière du verrou d'écriture : si elle est là, p-rolle-lohn n'a
      // pas le droit `lohnsaetzeSetzen` et AUCUN geste d'écriture n'est tenté
      // (App.jsx l.14106, `useSchreibWache("lohn","lohnsaetzeSetzen")`).
      verrou_lecture_seule: (() => { const d = document.querySelector('[data-anker="loehne-nur-lesen"]'); return d ? d.textContent.trim() : null; })(),
      nb_tables_tbl_loehne: tables.length,
      entetes_catalogue: tables[0] ? entetes(tables[0]) : null,
      entetes_table_ma: entetesMa,
      catalogue_global_lu: catalogue,
      catalogue_combien_eigen: catalogue_eigen,
      par_sujet_lu: parSujet,
      toasts: [...document.querySelectorAll(".toast, [class*='toast']")].map((t) => t.textContent.trim()).filter(Boolean).slice(0, 8),
    };
  }, { sujets: SUJETS, etiquette });
}

/** Le verdict d'une lecture contre le SOLL — calculé ICI, jamais recopié à la
 *  main dans un RENDU. Rend une ligne par sujet, plus le catalogue. */
export function juger(lu) {
  const nombre = (v) => (v === "" || v == null ? null : Number(v));
  const cat = {};
  for (const [fn, attendu] of Object.entries(SOLL.catalogue_global)) {
    const trouve = (lu.catalogue_global_lu || []).find((c) => c.fonction === fn);
    const val = trouve ? nombre(trouve.valeur) : undefined;
    cat[fn] = { attendu, lu: val === undefined ? "COLONNE ABSENTE" : val, verdict: val === attendu ? "PASS" : "FAILED" };
  }
  const sujets = {};
  for (const [nom, s] of Object.entries(SOLL.par_sujet)) {
    const v = lu.par_sujet_lu && lu.par_sujet_lu[nom];
    if (!v) { sujets[nom] = { verdict: "BLANC", grund: "ligne du sujet absente de l'écran" }; continue; }
    const cel = (v.cellules_fonction || []).find((c) => c.fonction_entete === s.fonction);
    const grund = nombre(v.grundlohn_std);
    // Le `title` DIT la composition. On ne le reconstruit pas : on le lit.
    const title = cel ? cel.title : null;
    const art = title == null ? null : /· fest$/.test(title) ? "fest" : /geerbt/.test(title) ? "zusammengesetzt" : "autre";
    const source = title == null ? null : /eigen$/.test(title) ? "eigen" : /Ausgangswert$/.test(title) ? "global" : null;
    // Le taux total que l'écran annonce, lu en tête du `title` (« 23,00 €/h · … »).
    const m = title && title.match(/^(-?[\d.,]+)\s*€\/h/);
    const total = m ? Number(m[1].replace(/\./g, "").replace(",", ".")) : null;
    const zu = (v.ligne_zusaetze_depliee || []).find((z) => z.fonction_entete === s.fonction);
    const ecarts = [];
    if (grund !== s.grundlohn) ecarts.push(`Grundlohn ${grund} ≠ ${s.grundlohn}`);
    if (art !== s.art) ecarts.push(`composition « ${art} » ≠ « ${s.art} »`);
    if (total !== s.total) ecarts.push(`taux total ${total} ≠ ${s.total}`);
    if (source !== s.zusatz_source) ecarts.push(`source du Zusatz « ${source} » ≠ « ${s.zusatz_source} »`);
    if (cel && cel.valeur !== "" && cel.valeur != null) ecarts.push(`un taux EXPLICITE (${cel.valeur}) masque la composition`);
    sujets[nom] = {
      attendu: s, grundlohn_lu: grund, cellule_valeur_explicite: cel ? cel.valeur : null, cellule_title: title,
      zusatz_individuel_lu: zu ? zu.valeur : null, zusatz_individuel_placeholder: zu ? zu.placeholder : null,
      taux_total_lu: total, composition_lue: art, source_zusatz_lue: source,
      verdict: ecarts.length ? "FAILED" : "PASS", ecarts,
    };
  }
  return { catalogue: cat, sujets };
}
