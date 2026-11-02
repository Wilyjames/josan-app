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
//  (kennzeichen), la description, le montant et la date du geste.
//
//  PIÈGE DE CHAMP : l'écran porte AUSSI un filtre « Filter Fahrzeug » hors
//  du formulaire, affiché AVANT lui : un repérage global l'aurait pris pour
//  le champ Fahrzeug. La recherche reste donc DANS le formulaire.
//
//  AUDIT LOT 7 (08.10.2026). (1) Le formulaire cherchait « deux <select> »
//  (Fahrzeug, Ereignistyp) : deux JosanWahl depuis la clause 459, le geste
//  sortait FAIL « 0 select(s) ». Elles se choisissent par `waehlen()` sur
//  leur libellé (« N-VT 2606 · Sprinter Nürnberg », « Panne »), dans le
//  formulaire marqué, et le véhicule choisi se RELIT. (2) Les champs se
//  trouvent par étiquette exacte (« Kosten (€) », Beschreibung, Datum,
//  posée au jour du geste) et se relisent. (3) La relecture cherchait le
//  texte par sous-chaîne dans toute la carte, et une panne identique du
//  LAUF 2 (même véhicule, même texte, même montant) suffisait au PASS si le
//  compteur avançait pour une autre raison. Chaque partie se compare dans
//  SON élément (titre, 📅 date du geste, pastille du montant entière,
//  description), et le nombre de ces cartes doit monter d'une unité.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { labelFeld, labelWaehlen, knopfIn } from "./_rz-lot7-gemeinsam.mjs";

/** logic.js#ereignisTypLabel — le libellé que l'écran affiche pour chaque type. */
const TYP_LABEL = {
  panne: "Panne", unfall: "Unfall", wartung: "Wartung", tuev: "TÜV / HU", sonstiges: "Sonstiges",
};

/** « 01.12.26 » pour « 2026-12-01 » (tagLbl, année sur deux chiffres). */
const tagLabelVon = (iso) => { const [y, m, d] = String(iso || "").split("-"); return d ? `${d}.${m}.${y.slice(2)}` : ""; };

/** Marque la section « EREIGNISSE (n) » et, s'il est ouvert, son formulaire. */
async function sektionMarkieren(page) {
  return page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    for (const x of document.querySelectorAll('[data-sonde="lot7-er"],[data-sonde="lot7-er-form"]')) x.removeAttribute("data-sonde");
    const sek = [...document.querySelectorAll("section.sec")].find((s) => /^EREIGNISSE \(\d+\)$/i.test(n((s.querySelector(".sec-t") || {}).innerText)));
    if (!sek) return { sek: false, form: false };
    sek.setAttribute("data-sonde", "lot7-er");
    const f = sek.querySelector(".kf-item.blau .fp-form");
    if (f) f.closest(".kf-item.blau").setAttribute("data-sonde", "lot7-er-form");
    return { sek: true, form: !!f };
  });
}

async function formularOeffnen(page) {
  let m = await sektionMarkieren(page);
  if (!m.sek) return { ok: false, grund: "section « EREIGNISSE » absente de l'écran" };
  if (!m.form) {
    const k = await knopfIn(page, '[data-sonde="lot7-er"] .sec-h', "＋ Ereignis", { genau: true });
    if (!k.ok) return k;
  }
  for (let i = 0; i < 12 && !m.form; i++) { await warten(300); m = await sektionMarkieren(page); }
  return m.form ? { ok: true } : { ok: false, grund: "le formulaire « ＋ Ereignis » ne s'ouvre pas" };
}

async function formulaireRemplir(page, o, { art, kennzeichen, text, betrag }, datum) {
  const F = '[data-sonde="lot7-er-form"]';
  const detail = {};
  const fz = await labelWaehlen(page, o, "Fahrzeug", kennzeichen, { innerhalb: F, genau: false });
  detail.fahrzeug = fz.ok ? fz.relu : fz.grund;
  if (!fz.ok) return { ok: false, motif: `Fahrzeug : ${fz.grund}`, detail };
  if (!(fz.relu === kennzeichen || String(fz.relu || "").startsWith(kennzeichen + " "))) return { ok: false, motif: `la liste Fahrzeug affiche « ${fz.relu} » et non « ${kennzeichen} »`, detail };
  const typ = await labelWaehlen(page, o, "Ereignistyp", TYP_LABEL[art] || art, { innerhalb: F });
  detail.typ = typ.ok ? typ.relu : typ.grund;
  if (!typ.ok) return { ok: false, motif: `Ereignistyp : ${typ.grund}`, detail };
  const felder = [["Datum", datum], ["Beschreibung", text]];
  if (Number(betrag) > 0) felder.push(["Kosten (€)", String(betrag)]);
  for (const [l, v] of felder) {
    const r = await labelFeld(page, l, v, { innerhalb: F });
    detail[l] = r.ok ? r.relu : r.grund;
    if (!r.ok) return { ok: false, motif: `${l} : ${r.grund}`, detail };
  }
  return { ok: true, detail };
}

/** Relit la liste de la section : le compteur, et le nombre de cartes dont
 *  chaque partie vaut ce qu'on attend. */
async function relire(page, { typLabel, kennzeichen, text, betrag, tagLabel }) {
  await sektionMarkieren(page);
  return page.evaluate(({ typLabel, kennzeichen, text, betrag, tagLabel }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sek = document.querySelector('[data-sonde="lot7-er"]');
    if (!sek) return { nb: null, carte: null, treffer: 0, sektion: false };
    const nb = Number((/\((\d+)\)/.exec(n((sek.querySelector(".sec-t") || {}).innerText)) || [])[1]);
    const betragRe = Number(betrag) > 0 ? new RegExp("^" + Number(betrag).toFixed(2).replace(".", ",") + "\\s*€$") : null;
    const cartes = [...sek.querySelectorAll(".kf-liste > .kf-item")].map((el) => {
      const chips = [...el.querySelectorAll(".kf-item-h .kf-chip")].map((c) => n(c.innerText));
      return { titel: n((el.querySelector(".kf-item-t") || {}).innerText), chips, text: n((el.querySelector(".kf-item-g") || {}).innerText) };
    });
    const passt = (c) => (c.titel.includes(` ${typLabel} · ${kennzeichen} ·`) || c.titel.endsWith(` ${typLabel} · ${kennzeichen}`))
      && c.text === text && c.chips.includes("📅 " + tagLabel) && (!betragRe || c.chips.some((x) => betragRe.test(x)));
    const t = cartes.filter(passt);
    return { nb: Number.isFinite(nb) ? nb : null, carte: t[0] ? `${t[0].titel} | ${t[0].chips.join(" ")} | ${t[0].text}` : null, treffer: t.length, sektion: true };
  }, { typLabel, kennzeichen, text, betrag, tagLabel });
}

export const probe = {
  nom: "rz-fp-ereignis",
  braucht: "sitzung",
  origine: "VT2609 · famille fp-ereignis (Drehbuch, profil fuhrpark) — écran Ereignisse (FuhrparkBereich.jsx#EreignisseTab)",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null,
        "session non atteinte : la porte d'entree n'a pas rendu la main");
      return;
    }
    const nav = await naviZu(page, o, "FUHRPARK", "Ereignisse");
    o.ok(nav.ok, `écran « Ereignisse » atteint${nav.ok ? "" : " : " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, `écran Ereignisse hors d'atteinte : ${nav.grund || nav.aktiv}`);
      return;
    }
    await warten(1800);

    for (const g of gestenLesen()) {
      try {
        const p = g.params || {};
        const typLabel = TYP_LABEL[p.art] || p.art;
        const suche = { typLabel, kennzeichen: p.kennzeichen, text: p.text, betrag: p.betrag, tagLabel: tagLabelVon(g.tag) };
        const vorher = await relire(page, suche);
        if (!vorher.sektion) { gesteErgebnis(o, g, "BLOCKED", vorher, "section « EREIGNISSE » non rendue : rien n'est posé"); continue; }

        const ouvert = await formularOeffnen(page);
        if (!ouvert.ok) { gesteErgebnis(o, g, "BLOCKED", ouvert, `formulaire « ＋ Ereignis » : ${ouvert.grund}`); continue; }

        const rempli = await formulaireRemplir(page, o, p, g.tag);
        o.mesure(`fp_ereignis_remplir_${g.id}`, rempli);
        if (!rempli.ok) {
          gesteErgebnis(o, g, "FAIL", rempli.detail || rempli, `formulaire Ereignis : ${rempli.motif || "un champ n'a pas pu être posé"}`);
          await knopfIn(page, '[data-sonde="lot7-er-form"]', "Abbrechen", { genau: true });
          continue;
        }

        const sauve = await knopfIn(page, '[data-sonde="lot7-er-form"]', "Speichern", { genau: true });
        if (!sauve.ok) { gesteErgebnis(o, g, "FAIL", rempli.detail, `Speichern : ${sauve.grund}`); continue; }
        let lu = null;
        for (let essai = 0; essai < 15; essai++) {
          await warten(1000);
          lu = await relire(page, suche);
          if (lu.treffer === vorher.treffer + 1 && (vorher.nb == null || lu.nb === vorher.nb + 1)) break;
        }
        const pass = lu.treffer === vorher.treffer + 1 && (vorher.nb == null || lu.nb === vorher.nb + 1);
        gesteErgebnis(o, g, pass ? "PASS" : "FAIL", { ...lu, vorher: { nb: vorher.nb, treffer: vorher.treffer } },
          pass ? "" : `compteur EREIGNISSE ${vorher.nb} → ${lu.nb} (un de plus attendu) ; cartes « ${typLabel} · ${p.kennzeichen} · ${suche.tagLabel} » au texte et au montant du geste : ${vorher.treffer} → ${lu.treffer}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
