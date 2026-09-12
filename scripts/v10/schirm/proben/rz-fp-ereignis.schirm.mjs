// ============================================================
//  VT2609 · RECETTE fp-ereignis — Ereignis (panne) du Fuhrpark (11.09.2026).
//
//  Le geste : le profil FUHRPARK pose un Ereignis avec son coût (écran
//  « Ereignisse », src/modules/fuhrpark/components/FuhrparkBereich.jsx
//  #EreignisseTab, vue `fzereignis`, groupe de menu FUHRPARK). Le catalogue
//  (logic.js#EREIGNIS_TYPEN) porte cinq types : panne, unfall, wartung,
//  tuev, sonstiges — le Drehbuch n'écrit que « panne » AVEC un montant
//  (l'unique fuhrparkEreignisse à coût > 0 du sol) ; un « tuev » sans coût
//  existe aussi au sol (kosten:0) mais sort du texte régi par cette famille
//  (« l'Ereignis … avec SON COÛT ») et reste un geste « frei ».
//
//  Params (table FAMILIEN de spielen.mjs, famille "fp-ereignis", déjà
//  câblée) : { art, kennzeichen, fahrzeug, text, betrag }.
//
//  PASS quand le compteur d'en-tête « EREIGNISSE (n) » avance de un ET
//  qu'une carte de la liste porte à la fois le type, le véhicule
//  (kennzeichen), la description et le montant.
//
//  PIÈGE DE CHAMP : ce formulaire vit dans la MÊME boîte `.kf-item.blau`,
//  mais l'écran porte AUSSI un filtre « Filter Fahrzeug » (un <select> hors
//  de cette boîte, affiché AVANT le formulaire) — un repérage par texte de
//  label global l'aurait pris pour le champ Fahrzeug du formulaire. On
//  scope donc TOUJOURS la recherche à `.kf-item.blau` : les deux <select>
//  qu'elle contient sont, dans l'ordre du JSX, Fahrzeug puis Ereignistyp ;
//  le <input type=number> est Kosten ; le <textarea> est Beschreibung.
// ============================================================
import { gestenLesen, gesteErgebnis, klick, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

/** logic.js#ereignisTypLabel — le libellé que l'écran affiche pour chaque type. */
const TYP_LABEL = {
  panne: "Panne", unfall: "Unfall", wartung: "Wartung", tuev: "TÜV / HU", sonstiges: "Sonstiges",
};

/** Remplit le formulaire « ＋ Ereignis », déjà ouvert, scopé à sa boîte
 *  `.kf-item.blau` — jamais le filtre « Filter Fahrzeug » qui vit à côté. */
async function formulaireRemplir(page, { art, kennzeichen, text, betrag }) {
  return page.evaluate(({ art, kennzeichen, text, betrag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const box = document.querySelector(".kf-item.blau");
    if (!box) return { ok: false, motif: "formulaire introuvable (.kf-item.blau absent)" };
    const selects = [...box.querySelectorAll("select")];
    if (selects.length < 2) return { ok: false, motif: `${selects.length} select(s) trouvé(s) dans la boîte, 2 attendus (Fahrzeug, Ereignistyp)` };
    const [selFz, selTyp] = selects;
    const setSel = (sel, wert) => {
      const opt = [...sel.options].find((o) => o.value === String(wert) || n(o.textContent).includes(n(wert)));
      if (!opt) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(sel, opt.value);
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    };
    const setChamp = (el, wert) => {
      const proto = el.tagName === "TEXTAREA" ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      el.focus();
      setter.call(el, String(wert));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    };
    const okFz = setSel(selFz, kennzeichen);
    const okTyp = setSel(selTyp, art);
    const inputs = [...box.querySelectorAll("input")];
    const kostenInput = inputs.find((i) => i.type === "number");
    const textarea = box.querySelector("textarea");
    const okKosten = betrag > 0 ? (kostenInput ? setChamp(kostenInput, betrag) : false) : true;
    const okText = textarea ? setChamp(textarea, text) : false;
    return {
      ok: okFz && okTyp && okKosten && okText,
      detail: { okFz, okTyp, okKosten, okText, selects_nb: selects.length, a_textarea: !!textarea, a_kostenInput: !!kostenInput },
    };
  }, { art, kennzeichen, text, betrag });
}

/** Ouvre le formulaire d'ajout : le bouton commence par « ＋ » et n'est
 *  JAMAIS celui du menu latéral (même piège que rz-fp-kfzkosten, mesuré à
 *  l'écran le 11.09 — le menu latéral est lui aussi fait de <button>, et
 *  `klick` choisit le plus PETIT élément qui porte le texte demandé). */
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
  if (o) { await naviZu(page, o, "FUHRPARK", "Ereignisse"); await new Promise((r) => setTimeout(r, 1200)); }
  return boutonChercher(page, motif);
}

/** Relit la liste et l'en-tête après enregistrement. */
async function relire(page, { typLabel, kennzeichen, text, betrag }) {
  return page.evaluate(({ typLabel, kennzeichen, text, betrag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const betragTxt = Number(betrag) > 0 ? Number(betrag).toFixed(2).replace(".", ",") : null;
    const entete = document.body.innerText.match(/EREIGNISSE\s*\((\d+)\)/);
    const nb = entete ? Number(entete[1]) : null;
    const cartes = [...document.querySelectorAll(".kf-liste .kf-item")].map((el) => n(el.innerText));
    const carte = cartes.find((t) => t.includes(typLabel) && t.includes(kennzeichen) && t.includes(text) && (!betragTxt || t.includes(betragTxt))) || null;
    return { nb, carte, cartes_nb: cartes.length };
  }, { typLabel, kennzeichen, text, betrag });
}

export const probe = {
  nom: "rz-fp-ereignis",
  braucht: "sitzung",
  origine: "VT2609 · famille fp-ereignis (Drehbuch, profil fuhrpark) — écran Ereignisse (FuhrparkBereich.jsx#EreignisseTab)",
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
    const nav = await naviZu(page, o, "FUHRPARK", "Ereignisse");
    o.ok(nav.ok, `écran « Ereignisse » atteint${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, `écran Ereignisse hors d'atteinte : ${nav.grund || nav.aktiv}`);
      return;
    }
    await warten(1800);

    let attendu = await page.evaluate(() => {
      const m = document.body.innerText.match(/EREIGNISSE\s*\((\d+)\)/);
      return m ? Number(m[1]) : null;
    });
    o.mesure("fp_ereignis_depart", attendu);

    for (const g of gestenLesen()) {
      try {
        const p = g.params || {};
        const ouvert = await formularOeffnen(page, "Ereignis", o);
        if (!ouvert) { gesteErgebnis(o, g, "BLOCKED", null, "bouton « ＋ Ereignis » introuvable"); continue; }
        await warten(700);

        const rempli = await formulaireRemplir(page, p);
        o.mesure(`fp_ereignis_remplir_${g.id}`, rempli);
        if (!rempli.ok) {
          gesteErgebnis(o, g, "FAIL", rempli.detail || rempli, `formulaire Ereignis : ${rempli.motif || "un champ n'a pas pu être posé"}`);
          await klick(page, "Abbrechen", { tag: "button" });
          continue;
        }

        await klick(page, "Speichern", { tag: "button" });
        // Voir rz-fp-kfzkosten : l'écriture n'est pas toujours relue tout de
        // suite, on relit plusieurs fois avant de conclure.
        const typLabel = TYP_LABEL[p.art] || p.art;
        let lu = null;
        for (let essai = 0; essai < 6; essai++) {
          await warten(1000);
          lu = await relire(page, { typLabel, kennzeichen: p.kennzeichen, text: p.text, betrag: p.betrag });
          if (lu.carte && (attendu == null || lu.nb === attendu + 1)) break;
        }
        const compteurOk = attendu == null || lu.nb === attendu + 1;
        const pass = compteurOk && !!lu.carte;
        if (pass) attendu = lu.nb;
        gesteErgebnis(o, g, pass ? "PASS" : "FAIL", lu,
          pass ? "" : `compteur EREIGNISSE attendu ${attendu != null ? attendu + 1 : "?"}, lu ${lu.nb} ; carte ${lu.carte ? "trouvée" : "absente"}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
