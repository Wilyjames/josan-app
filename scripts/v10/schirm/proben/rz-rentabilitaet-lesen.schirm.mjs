// ============================================================
//  VT2609 · SONDE DE LECTURE rz-rentabilitaet-lesen. N'ECRIT RIEN.
//
//  13.09.2026. Elle lit la ligne « Summe » de « Rentabilität je Baustelle »
//  SOUS LE PROFIL QU'ON LUI DONNE, pour repondre a une question que la sonde
//  du statistiker ne pouvait pas poser toute seule : la colonne LOHN vaut-elle
//  zero POUR TOUT LE MONDE, ou seulement pour qui n'a pas le droit de voir les
//  salaires ?
//
//  Le depart est acquis : le Lohn-Monat porte 15 paies chiffrees pour
//  septembre (52 348,74 €) comme pour octobre (52 631,06 €). La paie existe.
//  Si `master`, qui voit tout, lit un Lohn non nul la ou `statistiker` lit
//  zero, alors l'ecran REND UN CHIFFRE FAUX au lieu de dire qu'il ne sait pas
//  — et une marge calculee sans la main d'oeuvre part a la direction.
// ============================================================
import { warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

export const probe = {
  nom: "rz-rentabilitaet-lesen",
  braucht: "sitzung",
  origine: "VT2609 · departage du befund « la colonne Lohn de la rentabilite est a zero »",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) { o.ok(false, "session absente"); return; }
    // AUDIT 8, 08.10.2026 : la ligne « Summe » à étiquettes `data-lbl` vit
    // dans `RentabilitaetTab` (StatistikBereich.jsx l.1220), que le menu
    // ouvre par STATISTIK › « Rentabilität je Baustelle » (App.jsx l.3383,
    // vue `rentab`). L'ancien chemin, STEUERUNG › « Monat & Statistik », puis
    // le premier bouton qui porte « Rentabilit », ouvrait l'onglet « renta »
    // de l'écran legacy (App.jsx l.16983) : des tables PRO FUNKTION, PRO
    // KUNDE, PRO BAUSTELLE, sans ligne « Summe » ni `data-lbl`. La lecture
    // rendait toujours « ligne absente ». Le vieux chemin reste en repli, et
    // le chemin pris est mesuré.
    let nav = await naviZu(page, o, "STATISTIK", "Rentabilität je Baustelle");
    let weg = "STATISTIK › Rentabilität je Baustelle";
    if (!nav.ok) { nav = await naviZu(page, o, "STEUERUNG", "Monat & Statistik"); weg = "STEUERUNG › Monat & Statistik"; }
    if (!nav.ok) { nav = await naviZu(page, o, "FINANZEN", "Monat & Statistik"); weg = "FINANZEN › Monat & Statistik"; }
    o.mesure("weg", weg);
    o.ok(nav.ok, `ecran Statistik atteint${nav.ok ? ` (${weg})` : " — " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) return;
    await warten(2500);

    const vu = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      // La ligne se cherche DANS la table de rentabilité (son en-tête porte
      // Erlös, Lohn et Kraftstoff, comme `rentabilitaetLesen`), jamais dans
      // le premier `tr` de la page qui commence par « Summe ».
      const re = /Baustelle.*Erl.s.*Lohn.*Kraftstoff/i;
      const t = [...document.querySelectorAll("table")]
        .find((x) => re.test(((x.querySelector("thead") || {}).innerText) || ""));
      const tr = t && [...t.querySelectorAll("tr")]
        .find((x) => /^Summe/i.test(n((x.querySelector("td") || {}).innerText || "")));
      const cellules = tr ? [...tr.querySelectorAll("td")].map((td) => ({
        lbl: td.getAttribute("data-lbl"), texte: n(td.innerText) })) : null;
      const el = document.querySelector(".content") || document.body;
      return { cellules, onglets: [...document.querySelectorAll(".seg2 button")].map((b) => n(b.innerText)).slice(0, 10),
        extrait: n(el.innerText).slice(0, 200) };
    });
    o.mesure("summe_row", vu.cellules);
    o.mesure("onglets", vu.onglets);
    o.ok(!!vu.cellules, `la ligne « Summe » de la rentabilite est a l'ecran${vu.cellules ? "" : " — extrait : " + vu.extrait}`);
    if (!vu.cellules) return;
    const par = Object.fromEntries(vu.cellules.filter((c) => c.lbl).map((c) => [c.lbl, c.texte]));
    o.mesure("par_colonne", par);
    const lohn = par.Lohn || par.lohn || null;
    o.ok(true, `Lohn lu : ${lohn} · Erlös : ${par["Erlös"] || "?"} · Kosten : ${par.Kosten || "?"}`);
  },
};
