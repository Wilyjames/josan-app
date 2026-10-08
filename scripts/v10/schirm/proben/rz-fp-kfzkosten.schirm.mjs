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
//  PASS quand une ligne du tableau porte à la fois la catégorie, le
//  véhicule (kennzeichen), la bezeichnung, le montant ET la date du geste,
//  jamais sur un bouton cliqué sans erreur (doctrine « un banc n'est pas un
//  navigateur »).
//
//  PIÈGE DE CHAMP (lu dans le JSX, pas deviné) : le champ « Betrag (€) » de
//  cet écran est un <input type="number"> — la valeur posée DOIT porter un
//  POINT décimal (jamais une virgule : un input number rejette silencieusement
//  toute chaîne qui n'est pas un nombre JS valide, .value retombe à "").
//
//  AUDIT LOT 7 (08.10.2026) · LES 23 GESTES DU 30.11 PASSENT PAR ICI.
//  (1) La boîte cherchait « deux <select> (Kostenart, Fahrzeug) » : ce sont
//      deux JosanWahl depuis la clause 459, la recette rendait FAIL « 0
//      select(s) trouvé(s) » à chaque geste. Elles se choisissent par
//      `waehlen()`, sur leur libellé : « Kfz-Steuer » (kfzKostenArtLabel),
//      « KA-VT 2603 · Kombi Karlsruhe » (fahrzeugAuswahlLabel), et la liste
//      RELIT le véhicule choisi avant tout enregistrement.
//  (2) Les champs se trouvaient par leur rang dans la boîte ; ils se
//      trouvent par leur étiquette exacte (Bezeichnung, « Betrag (€) »,
//      Datum), et chaque valeur posée se relit.
//  (3) La date n'était pas posée : la position prenait la date de
//      l'horloge de la page. Elle est posée au jour du geste, la date que
//      la relecture exige déjà.
//  (4) La relecture cherchait « 80,00 » par sous-chaîne dans la ligne
//      (« 180,00 € » le contient) et le Kennzeichen n'importe où. Chaque
//      cellule se compare désormais entière : Kostenart, Fahrzeug (« 🚗
//      KA-VT 2603 · … »), Bezeichnung, Datum (« 30.11.26 », tagLbl),
//      Betrag. « Speichern » et « Abbrechen » se cliquent DANS la boîte.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { labelFeld, labelWaehlen, knopfIn } from "./_rz-lot7-gemeinsam.mjs";

/** logic.js#kfzKostenArtLabel — le libellé que l'écran affiche pour chaque catégorie. */
const KAT_LABEL = {
  kfz_steuer: "Kfz-Steuer", versicherung: "Versicherung", leasing: "Leasing",
  reparatur: "Reparatur", sonstiges: "Sonstiges",
};

/** Marque la section « KFZ-KOSTEN (n) » et, s'il est ouvert, son formulaire. */
async function sektionMarkieren(page) {
  return page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    for (const x of document.querySelectorAll('[data-sonde="lot7-kk"],[data-sonde="lot7-kk-form"]')) x.removeAttribute("data-sonde");
    const sek = [...document.querySelectorAll("section.sec")].find((s) => /^KFZ-KOSTEN \(\d+\)$/i.test(n((s.querySelector(".sec-t") || {}).innerText)));
    if (!sek) return { sek: false, form: false };
    sek.setAttribute("data-sonde", "lot7-kk");
    const f = sek.querySelector(".kf-item.blau");
    if (f) f.setAttribute("data-sonde", "lot7-kk-form");
    return { sek: true, form: !!f };
  });
}

/** Ouvre le formulaire d'ajout par le « ＋ Kfz-Kosten » de la SECTION
 *  (jamais l'entrée du menu latéral, qui porte le même mot). */
async function formularOeffnen(page) {
  let m = await sektionMarkieren(page);
  if (!m.sek) return { ok: false, grund: "section « KFZ-KOSTEN » absente de l'écran" };
  if (!m.form) {
    const k = await knopfIn(page, '[data-sonde="lot7-kk"] .sec-h', "＋ Kfz-Kosten", { genau: true });
    if (!k.ok) return k;
  }
  for (let i = 0; i < 12 && !m.form; i++) { await warten(300); m = await sektionMarkieren(page); }
  return m.form ? { ok: true } : { ok: false, grund: "le formulaire « ＋ Kfz-Kosten » ne s'ouvre pas" };
}

/** Remplit le formulaire ouvert, champ par champ, chacun relu. */
async function formulaireRemplir(page, o, { kategorie, kennzeichen, bezeichnung, betrag }, datum) {
  const F = '[data-sonde="lot7-kk-form"]';
  const detail = {};
  const kat = await labelWaehlen(page, o, "Kostenart", KAT_LABEL[kategorie] || kategorie, { innerhalb: F });
  detail.kostenart = kat.ok ? kat.relu : kat.grund;
  if (!kat.ok) return { ok: false, motif: `Kostenart : ${kat.grund}`, detail };
  // L'option porte « <Kennzeichen> · <Name> » (et « — ⚠ … » si le TÜV est
  // échu) : on choisit par le Kennzeichen, puis on EXIGE que la ligne
  // affichée commence par lui, suivi d'une espace ou de rien.
  const fz = await labelWaehlen(page, o, "Fahrzeug", kennzeichen, { innerhalb: F, genau: false });
  detail.fahrzeug = fz.ok ? fz.relu : fz.grund;
  if (!fz.ok) return { ok: false, motif: `Fahrzeug : ${fz.grund}`, detail };
  if (!(fz.relu === kennzeichen || String(fz.relu || "").startsWith(kennzeichen + " "))) return { ok: false, motif: `la liste Fahrzeug affiche « ${fz.relu} » et non « ${kennzeichen} »`, detail };
  for (const [l, v] of [["Bezeichnung", bezeichnung], ["Betrag (€)", String(betrag)], ["Datum", datum]]) {
    const r = await labelFeld(page, l, v, { innerhalb: F });
    detail[l] = r.ok ? r.relu : r.grund;
    if (!r.ok) return { ok: false, motif: `${l} : ${r.grund}`, detail };
  }
  return { ok: true, detail };
}

/** Relit le tableau de la section : `treffer` compte les lignes dont CHAQUE
 *  cellule vaut ce qu'on attend (catégorie, véhicule, bezeichnung, date du
 *  geste, montant entier). */
async function relire(page, { kategorieLabel, kennzeichen, bezeichnung, betrag, tagLabel }) {
  await sektionMarkieren(page);
  return page.evaluate(({ kategorieLabel, kennzeichen, bezeichnung, betrag, tagLabel }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = document.querySelector('[data-sonde="lot7-kk"]');
    if (!sek) return { nb: null, ligne: null, treffer: 0, lignes_nb: 0, sektion: false };
    const nb = Number((/\((\d+)\)/.exec(n((sek.querySelector(".sec-t") || {}).innerText)) || [])[1]);
    const betragRe = new RegExp("^" + Number(betrag).toFixed(2).replace(".", ",") + "\\s*€$");
    const zeilen = [...sek.querySelectorAll("table.tbl tbody tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => n(td.innerText)));
    const passt = (c) => c[0] === kategorieLabel
      && (c[1] === "🚗 " + kennzeichen || (c[1] || "").startsWith("🚗 " + kennzeichen + " "))
      && c[2] === bezeichnung && c[3] === tagLabel && betragRe.test(c[4] || "");
    const treffer = zeilen.filter(passt);
    return { nb: Number.isFinite(nb) ? nb : null, ligne: treffer[0] ? treffer[0].join(" | ") : null, treffer: treffer.length, lignes_nb: zeilen.length, sektion: true };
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
    o.ok(nav.ok, `écran « Kfz-Kosten » atteint${nav.ok ? "" : " : " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, `écran Kfz-Kosten hors d'atteinte : ${nav.grund || nav.aktiv}`);
      return;
    }
    await warten(1800);

    const depart = await relire(page, { kategorieLabel: "", kennzeichen: "", bezeichnung: "", betrag: 0, tagLabel: "" });
    o.mesure("fp_kfzkosten_depart", depart.nb);

    const gesten = gestenLesen();
    for (const [gi, g] of gesten.entries()) {
      try {
        const p = g.params || {};
        const kategorieLabel = KAT_LABEL[p.kategorie] || p.kategorie;
        const tagLabel = tagLabelVon(g.tag);
        const suche = { kategorieLabel, kennzeichen: p.kennzeichen, bezeichnung: p.bezeichnung, betrag: p.betrag, tagLabel };
        // Combien de lignes identiques ce jour doit porter APRÈS ce geste :
        // les gestes identiques du même jour qui le précèdent, plus lui.
        const soll = gesten.slice(0, gi).filter((x) => { const q = x.params || {}; return x.tag === g.tag && q.kategorie === p.kategorie && q.kennzeichen === p.kennzeichen && q.bezeichnung === p.bezeichnung && Number(q.betrag) === Number(p.betrag); }).length + 1;
        const vorher = await relire(page, suche);
        if (!vorher.sektion) { gesteErgebnis(o, g, "BLOCKED", vorher, "section « KFZ-KOSTEN » non rendue : rien n'est posé"); continue; }
        if (vorher.treffer >= soll) {
          gesteErgebnis(o, g, "PASS", { ...vorher, deja_posee: true, soll }, "");
          continue;
        }
        const ouvert = await formularOeffnen(page);
        if (!ouvert.ok) { gesteErgebnis(o, g, "BLOCKED", ouvert, `formulaire « ＋ Kfz-Kosten » : ${ouvert.grund}`); continue; }

        const rempli = await formulaireRemplir(page, o, p, g.tag);
        o.mesure(`fp_kfzkosten_remplir_${g.id}`, rempli);
        if (!rempli.ok) {
          gesteErgebnis(o, g, "FAIL", rempli.detail || rempli, `formulaire Kfz-Kosten : ${rempli.motif || "un champ n'a pas pu être posé"}`);
          await knopfIn(page, '[data-sonde="lot7-kk-form"]', "Abbrechen", { genau: true });
          continue;
        }

        const sauve = await knopfIn(page, '[data-sonde="lot7-kk-form"]', "Speichern", { genau: true });
        if (!sauve.ok) { gesteErgebnis(o, g, "FAIL", rempli.detail, `Speichern : ${sauve.grund}`); continue; }
        const t0 = Date.now();
        let lu = null;
        for (let essai = 0; essai < 60; essai++) {
          await warten(1000);
          lu = await relire(page, suche);
          if (lu.treffer >= soll) break;
        }
        const pass = lu.treffer >= soll;
        o.mesure(`geste:${g.id}:dauer_s`, Math.round((Date.now() - t0) / 100) / 10);
        o.mesure(`geste:${g.id}:zaehler`, { depart: depart.nb, nachher: lu.nb });
        gesteErgebnis(o, g, pass ? "PASS" : "FAIL", { ...lu, soll },
          pass ? "" : `ligne « ${kategorieLabel} · ${p.kennzeichen} · ${p.bezeichnung} · ${Number(p.betrag).toFixed(2).replace(".", ",")} € · ${tagLabel} » absente du tableau après 60 s (${lu.treffer} trouvée(s) pour ${soll} attendue(s) ; compteur KFZ-KOSTEN ${lu.nb})`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
