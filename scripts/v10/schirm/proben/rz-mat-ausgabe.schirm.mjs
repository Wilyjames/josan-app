// ============================================================
//  VT2609 · RECETTE « mat-ausgabe » — l'Ausgabe d'un article de l'inventaire
//  du Lager à un Mitarbeiter, pour une Baustelle, au jour g.tag.
//
//  Le cahier dit « par QR », mais l'écran Material-QR (MaterialVerfolgung.jsx,
//  onglet « Artikel ») offre TROIS portes vers la même fiche d'action
//  (MaterialAktionSheet) : la caméra (BarcodeDetector), la saisie manuelle du
//  code court « M-XXXXXX » (MaterialScan.jsx), et la SÉLECTION dans la liste
//  des articles — le bouton « Ausgeben / Zurücknehmen » sur la carte de
//  l'article (MaterialVerfolgung.jsx l.1548). Une recette sans caméra ne
//  bloque donc PAS : elle passe par la liste, filtrée par le nom de
//  l'article (le champ « Artikel / Code suchen … » de ce même onglet).
//
//  Joué sous le profil material (Material-Manager). Params par geste :
//  { menge, artikel, baustelle (clé courte « B01 »), maId (« m03 ») }.
//
//  PASS seulement quand le Journal RELIT la ligne posée : Aktion « ➡
//  Ausgabe », l'article, la Menge, la Baustelle (nom complet) et le
//  Mitarbeiter (nom complet) — jamais seulement « le clic n'a pas fait
//  d'erreur ».
// ============================================================
import { gestenLesen, gesteErgebnis, klick, klickGeduldig, feld, modalTexte, maName, baustelleName, warten } from "./_vt2609-kampagne.mjs";
import { anfang, tabelleAbwarten } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { wahlSetzen } from "./_josan-wahl.mjs";

/** Clique un onglet du segment (.plan-toolbar .seg2) de MaterialVerfolgung —
 *  jamais un klick() de pleine page : « Artikel » et « Journal » peuvent
 *  aussi apparaître ailleurs dans le texte de l'écran. */
async function tabKlick(page, label) {
  return page.evaluate((label) => {
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".plan-toolbar .seg2 button")]
      .find((x) => nu(x.innerText).includes(label));
    if (!b) return false;
    b.click();
    return true;
  }, label);
}

/** Ferme une fiche modale ouverte (MaterialAktionSheet, MaterialScan) si le
 *  geste précédent a échoué à mi-chemin — jamais un « × » de pleine page,
 *  qui pourrait viser une corbeille de tableau. */
async function modalFermer(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".modal-bg .m-x");
    if (b) { b.click(); return true; }
    return false;
  });
}

// ============================================================
//  08.10.2026, AUDIT DU LAUF 3 (lot 6). CE QUE LA RECETTE CROYAIT REMPLIR.
//
//  Clause 459 : la Baustelle du formulaire d'Ausgabe est une JosanWahl
//  (MaterialAktionSheet.jsx l.268), plus un <select>. `feld()` ne cherche que
//  input, textarea et select : il rendait false, la recette ne le lisait
//  pas, et l'Ausgabe partait sur la Baustelle PRÉREMPLIE par la fiche
//  (`vorgabe?.baustelle || baustellen[0]`), la première de la liste. Les
//  champs se visent désormais DANS la fiche ouverte (`.mat-aktion-sheet
//  .fp-form`), chacun par le début du texte de SON label : la Baustelle par
//  l'outil partagé `wahlSetzen` et relue sur son bouton (`.jw-wert`), la
//  Menge, le destinataire (un <select> natif quand la Baustelle a des
//  eingeplante, sinon un champ libre), puis le motif s'il est demandé.
//
//  La carte de l'article se vise aussi par SON titre : `klick("Ausgeben /
//  Zurücknehmen")` prenait le premier bouton de la grille, celui d'un autre
//  article dès que la recherche en laissait deux (« … Bohrhammer » et
//  « … Bohrhammer XL »). Et la fiche ouverte est relue avant d'écrire.
// ============================================================
async function carteOuvrir(page, artikel) {
  const r = await page.evaluate((artikel) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cartes = [...document.querySelectorAll(".mat-qr-karte")];
    const k = cartes.find((c) => n((c.querySelector("b") || {}).textContent) === artikel);
    if (!k) return { ok: false, grund: `aucune carte dont le titre est exactement « ${artikel} » (${cartes.length} cartes : ${cartes.map((c) => n((c.querySelector("b") || {}).textContent)).slice(0, 6).join(" | ")})` };
    const b = [...k.querySelectorAll("button")].find((x) => n(x.innerText).includes("Ausgeben / Zurücknehmen"));
    if (!b) return { ok: false, grund: "bouton « Ausgeben / Zurücknehmen » absent de la carte" };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  }, artikel);
  if (!r.ok) return r;
  let titel = null;
  for (let i = 0; i < 12 && !titel; i++) {
    await warten(300);
    titel = await page.evaluate(() => { const h = document.querySelector(".mat-aktion-sheet .modal-h b"); return h ? h.textContent.replace(/\s+/g, " ").trim() : null; });
  }
  if (!titel || !titel.includes(artikel)) return { ok: false, grund: `fiche ouverte sur « ${titel || "rien"} », pas sur « ${artikel} » : rien n'est écrit` };
  return { ok: true, titel };
}

async function ausgabeFormular(page, { bsName, menge, maNameStr, grund }) {
  const marque = await page.evaluate(() => {
    const l = [...document.querySelectorAll(".mat-aktion-sheet .fp-form label.lbl")]
      .find((x) => (x.textContent || "").replace(/\s+/g, " ").trim().startsWith("Baustelle (aus der Einsatzplanung)"));
    const jw = l && l.querySelector(".jw");
    if (!jw) return false;
    jw.setAttribute("data-l3-wahl", "ausgabe-baustelle");
    return true;
  });
  if (!marque) return { ok: false, grund: "liste « Baustelle (aus der Einsatzplanung) » introuvable dans la fiche" };
  const w = await wahlSetzen(page, '[data-l3-wahl="ausgabe-baustelle"]', bsName);
  if (!w.ok) return { ok: false, grund: `Baustelle « ${bsName} » : ${w.grund} ${JSON.stringify(w.optionen || [])}` };
  await warten(300);
  const r = await page.evaluate(({ bsName, menge, maNameStr }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const lbl = (debut) => [...document.querySelectorAll(".mat-aktion-sheet .fp-form label.lbl")].find((l) => n(l.textContent).startsWith(debut));
    const bWert = n((document.querySelector('[data-l3-wahl="ausgabe-baustelle"] .jw-wert') || {}).textContent);
    if (!bWert.includes(bsName)) return { ok: false, grund: `la liste Baustelle affiche « ${bWert} » après le choix de « ${bsName} »` };
    const setze = (el, v) => {
      // Clause 459 : une liste de la maison (JosanWahl) n'est pas un champ ; le
      // setter rendrait vrai sur un bouton que personne ne lit. On lève.
      if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
        throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
          + "Appeler wahlSetzen() ou waehlen() de scripts/v10/schirm/proben/_hauswahl.mjs.");
      }
      const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, String(v));
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const m = lbl("Menge");
    const mIn = m && m.querySelector("input");
    if (!mIn) return { ok: false, grund: "champ « Menge » introuvable dans la fiche" };
    setze(mIn, menge);
    const e = lbl("Wer nimmt es mit");
    const eSel = e && e.querySelector("select");
    const eIn = e && e.querySelector("input");
    if (eSel) {
      const opts = [...eSel.options].filter((o) => o.value);
      const o = opts.find((x) => n(x.text) === maNameStr) || opts.find((x) => n(x.text).includes(maNameStr));
      if (!o) return { ok: false, grund: `« ${maNameStr} » absent de « Wer nimmt es mit? » (options : ${opts.map((x) => n(x.text)).slice(0, 8).join(" | ")})` };
      setze(eSel, o.value);
      return { ok: true, empfaenger: n(o.text) };
    }
    if (eIn) { setze(eIn, maNameStr); return { ok: true, empfaenger: maNameStr }; }
    return { ok: false, grund: "champ « Wer nimmt es mit? » introuvable dans la fiche" };
  }, { bsName, menge, maNameStr });
  if (!r.ok) return r;
  await warten(400);
  // n°310 : un destinataire qui n'est pas « eingeplant » exige un motif ; le
  // champ ne paraît qu'après le choix du destinataire.
  const g = await page.evaluate((grund) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const l = [...document.querySelectorAll(".mat-aktion-sheet .fp-form label.lbl")].find((x) => n(x.textContent).startsWith("Warum NICHT ein Eingeplanter"));
    const el = l && l.querySelector("input");
    if (!el) return false;
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, grund);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, grund);
  await warten(250);
  return { ...r, grundPose: g };
}

/** Le Journal, ligne par ligne, avec l'état storné lu par la classe. */
const journalZeilen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const t = document.querySelector("table.mv-journal");
  if (!t) return null;
  return [...t.querySelectorAll("tbody tr")].map((tr) => ({
    cells: [...tr.querySelectorAll("td")].map((td) => n(td.innerText)),
    storniert: !!tr.querySelector(".mv-storno"),
  }));
});
/** Colonnes du Journal (MaterialVerfolgung.jsx) : Wann, Aktion, Material,
 *  Menge, Baustelle, Empfänger. La Menge s'ÉGALE : « 26.11.2026, 06:00 »
 *  contient « 1 », « 2 » et « 6 ». */
const ausgabeZeile = ({ artikel, bsName, menge, maNameStr, wann }) => (z) => !z.storniert
  && /Ausgabe/.test(z.cells[1] || "") && (z.cells[2] || "").includes(artikel)
  && (z.cells[3] || "") === String(menge) && (z.cells[4] || "").includes(bsName)
  && (z.cells[5] || "").includes(maNameStr) && (!wann || (z.cells[0] || "").includes(wann));

export const probe = {
  nom: "rz-mat-ausgabe",
  braucht: "sitzung",
  origine: "VT2609 · famille mat-ausgabe (Drehbuch, profil material) — Ausgabe d'un article de l'inventaire à un Mitarbeiter pour une Baustelle",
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
    const gestes = gestenLesen();
    const nav = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(nav.ok, `écran Material-QR atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, `écran Material-QR non atteint — ${nav.grund}`);
      return;
    }
    await warten(1200);
    const onArtikel = await tabKlick(page, "Artikel");
    o.ok(onArtikel, "onglet « Artikel » ouvert");
    if (!onArtikel) {
      for (const g of gestes) gesteErgebnis(o, g, "BLOCKED", null, "onglet « Artikel » introuvable sur l'écran Material-QR");
      return;
    }
    await warten(900);

    for (const g of gestes) {
      const { menge, artikel, baustelle, maId } = g.params || {};
      try {
        if (!menge || !artikel || !baustelle || !maId)
          throw new Error(`params incomplets : ${JSON.stringify(g.params)}`);
        const bsName = baustelleName(baustelle);
        const maNameStr = maName(maId);

        // 0. 08.10.2026, audit lot 6 : la garde avant d'écrire. Une Ausgabe
        // vivante qui porte l'article, le chantier, la Menge exacte, l'homme
        // et le jour EST ce geste, déjà joué (même règle que rz-mat-ausgabe-qr
        // depuis le 12.09) : on ne la double pas.
        const wann = g.tag ? String(g.tag).split("-").reverse().join(".") : null;
        const passt = ausgabeZeile({ artikel, bsName, menge, maNameStr, wann });
        await tabKlick(page, "Journal");
        await warten(900);
        const vorher = ((await journalZeilen(page)) || []).filter(passt);
        o.mesure(`journal:${g.id}:deja`, vorher.length);
        if (vorher.length) {
          gesteErgebnis(o, g, vorher.length === 1 ? "PASS" : "FAIL", { schonDa: true, lignes: vorher.map((z) => z.cells.join(" · ")).slice(0, 3) },
            vorher.length === 1 ? "" : `${vorher.length} Ausgaben vivantes identiques déjà au Journal avant ce geste : rien n'est écrit`);
          await tabKlick(page, "Artikel"); await warten(600);
          continue;
        }
        await tabKlick(page, "Artikel");
        await warten(700);

        // 1. filtrer la liste des articles.
        const okRecherche = await feld(page, "Artikel / Code suchen", artikel);
        if (!okRecherche) throw new Error("champ « Artikel / Code suchen » introuvable");
        await warten(600);

        // 2. ouvrir la fiche de CET article (sa carte, par son titre exact).
        const ouvre = await carteOuvrir(page, artikel);
        if (!ouvre.ok) {
          gesteErgebnis(o, g, "BLOCKED", (await modalTexte(page)).slice(0, 300), `carte « ${artikel} » : ${ouvre.grund}`);
          await modalFermer(page);
          continue;
        }
        await warten(400);

        // 3. entrer en mode Ausgabe.
        // 11.09.2026 — clic PATIENT (klickGeduldig) : la fiche rend son bouton un
        // instant après son titre (26.09|material|2, BLOCKED puis PASS au rejeu).
        const okStart = await klickGeduldig(page, "Materialausgabe starten", { sekunden: 6 });
        if (!okStart) {
          const t = await modalTexte(page);
          gesteErgebnis(o, g, "BLOCKED", t.slice(0, 300),
            "bouton « Materialausgabe starten » introuvable ou désactivé pendant 6 s — la fiche n'a pas rendu son bouton, ou une règle d'unité (einheitFehler) le tient");
          await modalFermer(page);
          await warten(400);
          continue;
        }
        await warten(500);

        // 4. remplir le formulaire, DANS la fiche (voir le bloc du 08.10).
        const form = await ausgabeFormular(page, { bsName, menge, maNameStr, grund: "VT2609 Kampagne · Material-Ausgabe" });
        if (!form.ok) {
          const t = await modalTexte(page);
          gesteErgebnis(o, g, "BLOCKED", t.slice(0, 300), `formulaire d'Ausgabe : ${form.grund}`);
          await modalFermer(page);
          await warten(400);
          continue;
        }

        const avant = await modalTexte(page);
        const sperre = /Fehlt: [^\n.]+|Nicht genügend Bestand[^\n.]*|existiert nicht mehr[^\n.]*/i.exec(avant);

        // 5. buchen, puis relire.
        const okBuchen = await klick(page, "Ausgabe verbindlich buchen");
        if (!okBuchen) {
          gesteErgebnis(o, g, "BLOCKED", avant.slice(0, 300),
            `bouton « Ausgabe verbindlich buchen » absent ou désactivé${sperre ? " — " + sperre[0] : ""}`);
          await modalFermer(page);
          await warten(400);
          continue;
        }
        // La fiche se ferme quand la Buchung est faite (MaterialAktionSheet,
        // `onClose()` après `bewegungBuchen`) ; restée ouverte, son toast ou
        // son bandeau disent pourquoi.
        let ficheReste = true;
        for (let i = 0; i < 20 && ficheReste; i++) {
          await warten(500);
          ficheReste = await page.evaluate(() => !!document.querySelector(".mat-aktion-sheet"));
        }
        if (ficheReste) {
          const t = await modalTexte(page);
          gesteErgebnis(o, g, "FAIL", t.slice(0, 300), "la fiche reste ouverte après « Ausgabe verbindlich buchen » : la Buchung n'a pas abouti");
          await modalFermer(page); await warten(400);
          continue;
        }

        const onJournal = await tabKlick(page, "Journal");
        if (!onJournal) throw new Error("onglet « Journal » introuvable après la Buchung");
        await warten(1000);
        // 11.09.2026 — LE JOURNAL SE RELIT AVEC PATIENCE (doctrine B), sur le tuple
        // COMPLET et DATÉ. 08.10.2026 : Menge ÉGALE dans sa colonne, et UNE ligne.
        let zeilen = [];
        const t0 = Date.now();
        for (let i = 0; i < 30; i++) {
          zeilen = ((await journalZeilen(page)) || []).filter(passt);
          if (zeilen.length) break;
          await warten(500);
        }
        const gewartet_s = Math.round((Date.now() - t0) / 100) / 10;
        const ligne = zeilen.length === 1 ? zeilen[0].cells : null;
        const lu = ligne ? ligne.join(" · ") : `Journal lu en ${gewartet_s} s : ${zeilen.length} ligne(s) ${menge} × ${artikel}/${bsName}/${maNameStr}${wann ? " du " + wann : ""}`;
        const ok = !!ligne;
        o.mesure(`journal:${g.id}:gewartet_s`, gewartet_s);
        gesteErgebnis(o, g, ok ? "PASS" : "FAIL", lu,
          ok ? "" : `le Journal ne relit pas l'Ausgabe posée (attendu ${menge} × ${artikel} → ${bsName} / ${maNameStr})`);

        await tabKlick(page, "Artikel");
        await warten(600);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
        await modalFermer(page);
        await tabKlick(page, "Artikel").catch(() => {});
        await warten(500);
      }
    }
  },
};
