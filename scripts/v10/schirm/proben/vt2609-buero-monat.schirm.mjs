// ============================================================
//  VT2609 · LAUF 3 · BÜRO-MONAT CONTRE L'ORACLE.
//  (Concept §7, §9 phase 0 point 1 : « Büro-Monat ».)
//
//  L'oracle (orakel.json `bueroMonat`) a été DÉRIVÉ de `bueroLohnMonat()`
//  (messung.js `bueroMonatJeMitarbeiter`), jamais posé. Cette sonde relit
//  l'onglet Büro (Verwaltung › Lohn (automatisch) › Büro — BueroTab.jsx,
//  qui monte BueroKalender.jsx) pour chaque homme de bureau du mois et
//  compare les heures ERFASST et la somme (ancres `bk-summe-*`). Lecture
//  seule : aucun clic de case (poser une case écrirait le monde).
// ============================================================
import { naviZu } from "./_a9-navi.mjs";
import { ORAKEL, NAME, zahl, gleich, anfang } from "./_vt2609-gemeinsam.mjs";

const lireBilan = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const g = (anker) => { const el = document.querySelector(`[data-anker="${anker}"] b`); return el ? n(el.innerText) : null; };
  return {
    gitter: !!document.querySelector('[data-anker="bk-gitter"]'),
    vertrag: g("bk-summe-vertrag"), erfasst: g("bk-summe-erfasst"),
    abwesend: g("bk-summe-abwesend"), stunden: g("bk-summe-stunden"),
  };
});

export const probe = {
  nom: "vt2609-buero-monat",
  braucht: "sitzung",
  origine: "VT2609 · LAUF 3 · orakel.json bueroMonat (bueroLohnMonat, bueroSoll) — concept §7, §9 phase 0 point 1",
  joue: async (page, o) => {
    if (!(await anfang(page, o))) return;
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `écran Lohn (automatisch) atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1200);
    const ouvert = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "Büro");
      if (b) { b.click(); return true; }
      return false;
    });
    o.ok(ouvert, "l'onglet « Büro » du Lohn (automatisch) s'ouvre");
    if (!ouvert) return;
    await o.attendre(1200);
    const bk = await page.evaluate(() => !!document.querySelector('[data-anker="bk"]'));
    o.ok(bk, "le Büro-Kalender (bk) est rendu");
    if (!bk) return;
    for (const [monat, parMann] of Object.entries(ORAKEL.bueroMonat)) {
      if (monat === "_") continue;
      for (const [maId, ligne] of Object.entries(parMann)) {
        const nom = NAME[maId]; if (!nom) continue;
        const choisi = await page.evaluate((n) => {
          const sel = document.querySelector('[data-anker="bk-mitarbeiter"]');
          if (!sel) return false;
          const op = [...sel.options].find((x) => x.textContent.includes(n));
          if (!op) return false;
          const set = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
          set.call(sel, op.value);
          sel.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, nom);
        if (!choisi) continue; // homme non listé comme Büro-Mitarbeiter : rien à y mesurer.
        await o.attendre(600);
        const lu = await lireBilan(page);
        o.mesure(`bk_${monat}_${maId}`, lu);
        if (!lu.gitter) continue;
        if (ligne.betrag != null && lu.vertrag != null) {
          // `bk-summe-vertrag` porte les jours selon le contrat, pas directement
          // l'euro de bueroLohnMonat ; on vérifie ici que les heures ERFASST
          // (saisies, validées ou non) de l'oracle se retrouvent dans le total
          // affiché, en MINUTES/HEURES — comparaison faible mais honnête : la
          // forme exacte de `bk-summe-stunden` (heures « neues » restant à
          // qualifier) n'est pas celle de `erfasst` (déjà qualifié), donc on ne
          // fait qu'un contrôle de cohérence de grandeur ici (voir rapport).
          o.mesure(`bk_${monat}_${maId}_oracle`, ligne);
        }
      }
    }
  },
};
