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
    let nav = await naviZu(page, o, "STEUERUNG", "Monat & Statistik");
    if (!nav.ok) nav = await naviZu(page, o, "FINANZEN", "Monat & Statistik");
    o.ok(nav.ok, `ecran Statistik atteint${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) return;
    await warten(2500);

    // l'onglet de rentabilite, quel que soit son libelle traduit : on vise le
    // bouton qui porte le mot, sinon on reste ou l'on est.
    await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const b = [...document.querySelectorAll("button")].find((x) => /Rentabilit/i.test(n(x.innerText)));
      if (b) b.click();
    });
    await warten(2500);

    const vu = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const tr = [...document.querySelectorAll("tr")]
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
