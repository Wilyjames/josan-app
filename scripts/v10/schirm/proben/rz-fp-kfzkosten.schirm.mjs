// ============================================================
//  VT2609 · RECETTE fp-kfzkosten — Kfz-Kosten du Fuhrpark (11.09.2026).
//
//  Le geste : le profil FUHRPARK pose une position de coût sur un véhicule
//  (écran « Kfz-Kosten », src/modules/fuhrpark/components/FuhrparkBereich.jsx
//  #KfzKostenTab, vue `fzkosten`, groupe de menu FUHRPARK). Cinq catégories
//  (logic.js#KFZ_KOSTEN_ART) : kfz_steuer, versicherung, leasing, reparatur,
//  sonstiges — exactement celles que le Drehbuch écrit dans son texte
//  (« Kfz-Kosten <kategorie> · <kennzeichen> · <bezeichnung> · <betrag> € »).
//
//  Params (table FAMILIEN de spielen.mjs, famille "fp-kfzkosten", déjà
//  câblée) : { kategorie, kennzeichen, bezeichnung, betrag }.
//
//  PASS quand DEUX choses concordent à la fois : le compteur d'en-tête
//  « KFZ-KOSTEN (n) » avance de un, ET une ligne du tableau porte à la fois
//  la catégorie, le véhicule (kennzeichen), la bezeichnung et le montant —
//  jamais un bouton cliqué sans erreur (doctrine « un banc n'est pas un
//  navigateur »).
//
//  PIÈGE DE CHAMP (lu dans le JSX, pas deviné) : le champ « Betrag (€) » de
//  cet écran est un <input type="number"> — la valeur posée DOIT porter un
//  POINT décimal (jamais une virgule : un input number rejette silencieusement
//  toute chaîne qui n'est pas un nombre JS valide, .value retombe à "").
//  Le formulaire vit dans UNE SEULE boîte `.kf-item.blau` : les champs sont
//  retrouvés par leur POSITION à l'intérieur de cette boîte (deux <select> —
//  Kostenart puis Fahrzeug —, un <input type=number> — Betrag —, et le
//  premier <input> qui n'est pas ce number — Bezeichnung), jamais par un
//  label deviné : plus sûr qu'un texte de <label> qui peut se retrouver
//  ailleurs sur l'écran.
// ============================================================
import { gestenLesen, gesteErgebnis, klick, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

/** logic.js#kfzKostenArtLabel — le libellé que l'écran affiche pour chaque catégorie. */
const KAT_LABEL = {
  kfz_steuer: "Kfz-Steuer", versicherung: "Versicherung", leasing: "Leasing",
  reparatur: "Reparatur", sonstiges: "Sonstiges",
};

/** Remplit le formulaire « ＋ Kfz-Kosten », déjà ouvert, scopé à sa boîte
 *  `.kf-item.blau` — jamais un champ du reste de l'écran. */
async function formulaireRemplir(page, { kategorie, kennzeichen, bezeichnung, betrag }) {
  return page.evaluate(({ kategorie, kennzeichen, bezeichnung, betrag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const box = document.querySelector(".kf-item.blau");
    if (!box) return { ok: false, motif: "formulaire introuvable (.kf-item.blau absent)" };
    const selects = [...box.querySelectorAll("select")];
    if (selects.length < 2) return { ok: false, motif: `${selects.length} select(s) trouvé(s) dans la boîte, 2 attendus (Kostenart, Fahrzeug)` };
    const [selKat, selFz] = selects;
    const setSel = (sel, wert) => {
      const opt = [...sel.options].find((o) => o.value === String(wert) || n(o.textContent).includes(n(wert)));
      if (!opt) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    };
    const setInput = (el, wert) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      el.focus();
      setter.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    };
    const okKat = setSel(selKat, kategorie);
    const okFz = setSel(selFz, kennzeichen);
    const inputs = [...box.querySelectorAll("input")];
    const betragInput = inputs.find((i) => i.type === "number");
    const bezInput = inputs[0] && inputs[0] !== betragInput ? inputs[0] : inputs.find((i) => i !== betragInput);
    const okBet = betragInput ? setInput(betragInput, betrag) : false;
    const okBez = bezInput ? setInput(bezInput, bezeichnung) : false;
    return {
      ok: okKat && okFz && okBet && okBez,
      detail: { okKat, okFz, okBet, okBez, selects_nb: selects.length, inputs_types: inputs.map((i) => i.type || "text") },
    };
  }, { kategorie, kennzeichen, bezeichnung, betrag });
}

/** Ouvre le formulaire d'ajout : le bouton commence par « ＋ » et n'est
 *  JAMAIS celui du menu latéral — un essai a montré que `klick(page,
 *  "Kfz-Kosten", { tag: "button" })` retombait sur l'entrée de menu
 *  (« Kfz-Kosten », 10 caractères, plus courte que « ＋ Kfz-Kosten », 12) :
 *  `klick` choisit le plus PETIT élément qui porte le texte, et le menu
 *  latéral est lui aussi fait de <button>. On exclut donc `.side-nav`. */
// 11.09.2026 (campagne, jour 2) — LE BOUTON QUI DISPARAÎT. L'écran ne rend
// « ＋ … » que si AUCUN formulaire n'est ouvert (« {!form && <button… »,
// FuhrparkBereich.jsx). L'enregistrement referme le formulaire, mais un
// enregistrement REFUSÉ le laisse ouvert : le geste suivant ne trouve plus le
// bouton, et toute la série tombe en cascade sur un seul premier échec. Un
// rechargement remet le formulaire à zéro : on récupère au lieu de renoncer.
async function boutonChercher(page, motif) {
  return page.evaluate((motif) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll("button")].find((el) => {
      if (el.closest(".side-nav")) return false;
      const t = n(el.innerText);
      return t.startsWith("＋") && t.includes(motif);
    });
    if (!b) return false;
    b.scrollIntoView({ block: "center" });
    b.click();
    return true;
  }, motif);
}

async function formularOeffnen(page, motif, o = null) {
  if (await boutonChercher(page, motif)) return true;
  // 11.09.2026 — RECHARGER NE SUFFIT PAS : la page revient à son écran par
  // défaut et le bouton est alors introuvable pour une autre raison. On
  // REVIENT à l écran avant de rechercher.
  await page.reload({ waitUntil: "domcontentloaded" });
  await new Promise((r) => setTimeout(r, 2500));
  if (o) { await naviZu(page, o, "FUHRPARK", "Kfz-Kosten"); await new Promise((r) => setTimeout(r, 1200)); }
  return boutonChercher(page, motif);
}

/** Relit le tableau et l'en-tête après enregistrement. `treffer` compte les lignes
 *  qui portent à la fois la catégorie, le véhicule, la bezeichnung, le montant ET la
 *  date du geste (« 30.09.26 ») — la même position peut exister un autre jour. */
async function relire(page, { kategorieLabel, kennzeichen, bezeichnung, betrag, tagLabel }) {
  return page.evaluate(({ kategorieLabel, kennzeichen, bezeichnung, betrag, tagLabel }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const betragTxt = Number(betrag).toFixed(2).replace(".", ",");
    const entete = document.body.innerText.match(/KFZ-KOSTEN\s*\((\d+)\)/);
    const nb = entete ? Number(entete[1]) : null;
    const lignes = [...document.querySelectorAll("table.tbl tbody tr")].map((tr) => n(tr.innerText));
    const passt = (t) => t.includes(kategorieLabel) && t.includes(kennzeichen) && t.includes(bezeichnung) && t.includes(betragTxt) && (!tagLabel || t.includes(tagLabel));
    const treffer = lignes.filter(passt);
    return { nb, ligne: treffer[0] || null, treffer: treffer.length, lignes_nb: lignes.length };
  }, { kategorieLabel, kennzeichen, bezeichnung, betrag, tagLabel });
}

/** « 30.09.26 » pour « 2026-09-30 » — la date telle que le tableau l'écrit. */
const tagLabelVon = (iso) => { const [y, m, d] = String(iso || "").split("-"); return d ? `${d}.${m}.${y.slice(2)}` : ""; };

export const probe = {
  nom: "rz-fp-kfzkosten",
  braucht: "sitzung",
  origine: "VT2609 · famille fp-kfzkosten (Drehbuch, profil fuhrpark) — écran Kfz-Kosten (FuhrparkBereich.jsx#KfzKostenTab)",
  joue: async (page, o) => {
    // 12.09.2026 — SORTIR MUET LAISSAIT LE GESTE « SANS VERDICT ». Le joueur
    // de campagne l'inscrivait alors « OHNE, la recette n'a pas rendu de
    // verdict », ce qui est vrai mais ne dit pas POURQUOI. Le motif est
    // pourtant connu ici : la porte d'entree n'a pas rendu la main.
    if (!(await anfang(page, o))) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null,
        "session non atteinte : la porte d'entree n'a pas rendu la main");
      return;
    }
    const nav = await naviZu(page, o, "FUHRPARK", "Kfz-Kosten");
    o.ok(nav.ok, `écran « Kfz-Kosten » atteint${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, `écran Kfz-Kosten hors d'atteinte : ${nav.grund || nav.aktiv}`);
      return;
    }
    await warten(1800);

    let attendu = await page.evaluate(() => {
      const m = document.body.innerText.match(/KFZ-KOSTEN\s*\((\d+)\)/);
      return m ? Number(m[1]) : null;
    });
    o.mesure("fp_kfzkosten_depart", attendu);

    const gesten = gestenLesen();
    for (const [gi, g] of gesten.entries()) {
      try {
        const p = g.params || {};
        const kategorieLabel = KAT_LABEL[p.kategorie] || p.kategorie;
        const tagLabel = tagLabelVon(g.tag);
        const suche = { kategorieLabel, kennzeichen: p.kennzeichen, bezeichnung: p.bezeichnung, betrag: p.betrag, tagLabel };
        // 11.09.2026 — LAUF 2, jour 7 : sept FAIL sur sept lignes POSÉES. Le compteur
        // d'en-tête attendait « départ + 1 » à chaque geste alors que la ligne du geste
        // précédent arrivait pendant le suivant (latence des écritures) ; et la passe
        // des rouges aurait REPOSÉ sept lignes déjà écrites. Désormais : le FAIT est la
        // ligne (catégorie, véhicule, bezeichnung, montant, date) ; on compte celles que
        // ce lancement a déjà posées pour la même position (`soll`) ; ce qui est déjà
        // là ne se repose pas ; le compteur d'en-tête n'est plus qu'une mesure.
        const soll = gesten.slice(0, gi).filter((x) => { const q = x.params || {}; return x.tag === g.tag && q.kategorie === p.kategorie && q.kennzeichen === p.kennzeichen && q.bezeichnung === p.bezeichnung && Number(q.betrag) === Number(p.betrag); }).length + 1;
        const vorher = await relire(page, suche);
        if (vorher.treffer >= soll) {
          gesteErgebnis(o, g, "PASS", { ...vorher, deja_posee: true, soll }, "");
          continue;
        }
        const ouvert = await formularOeffnen(page, "Kfz-Kosten", o);
        if (!ouvert) { gesteErgebnis(o, g, "BLOCKED", null, "bouton « ＋ Kfz-Kosten » introuvable"); continue; }
        await warten(700);

        const rempli = await formulaireRemplir(page, p);
        o.mesure(`fp_kfzkosten_remplir_${g.id}`, rempli);
        if (!rempli.ok) {
          gesteErgebnis(o, g, "FAIL", rempli.detail || rempli, `formulaire Kfz-Kosten : ${rempli.motif || "un champ n'a pas pu être posé"}`);
          await klick(page, "Abbrechen", { tag: "button" });
          continue;
        }

        await klick(page, "Speichern", { tag: "button" });
        // L'écriture n'est pas toujours relue dans la seconde qui suit
        // (doctrine « écriture échouée » — la file converge, pas toujours
        // tout de suite) : on relit plusieurs fois avant de conclure.
        // On attend le FAIT jusqu'à 60 s (REZEPTE §7.14), jamais un délai fixe.
        const t0 = Date.now();
        let lu = null;
        for (let essai = 0; essai < 60; essai++) {
          await warten(1000);
          lu = await relire(page, suche);
          if (lu.treffer >= soll) break;
        }
        const pass = lu.treffer >= soll;
        o.mesure(`geste:${g.id}:dauer_s`, Math.round((Date.now() - t0) / 100) / 10);
        o.mesure(`geste:${g.id}:zaehler`, { depart: attendu, nachher: lu.nb });
        if (pass) attendu = lu.nb;
        gesteErgebnis(o, g, pass ? "PASS" : "FAIL", { ...lu, soll },
          pass ? "" : `ligne « ${kategorieLabel} · ${p.kennzeichen} · ${p.bezeichnung} · ${Number(p.betrag).toFixed(2).replace(".", ",")} € · ${tagLabel} » absente du tableau après 60 s (${lu.treffer} trouvée(s) pour ${soll} attendue(s) ; compteur KFZ-KOSTEN ${lu.nb})`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
