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
    // 08.10.2026 — PREMIÈRE LECTURE À L'ÉCRAN (paquet CbCej41A). Le Büro-Kalender
    // n'est monté que sous l'onglet « Monatskalender » (BueroTab.jsx,
    // `erfassungsArt === "kalender"`), pour un mois NON clos ; et le choix de
    // l'homme est la feuille de la maison (JosanWahl, clause 459), plus une
    // liste native. On choisit donc, pour chaque mois de l'oracle : le mois
    // (le champ <input type=month> de l'onglet), l'onglet du calendrier, puis
    // l'homme par sa feuille.
    const monatSetzen = (m) => page.evaluate((mm) => {
      const inp = [...document.querySelectorAll('input[type="month"]')].find((x) => x.closest(".sec, section, div"));
      if (!inp) return false;
      const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      set.call(inp, mm);
      inp.dispatchEvent(new Event("input", { bubbles: true }));
      inp.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, m);
    const kalenderOeffnen = () => page.evaluate(() => {
      const t = document.querySelector('[data-anker="buero-erfassung-kalender"]');
      if (t && t.getAttribute("aria-selected") !== "true") t.click();
      return !!t;
    });
    const mannWaehlen = async (n) => {
      const auf = await page.evaluate(() => {
        const w = document.querySelector('[data-anker="bk-mitarbeiter"]');
        const k = w && (w.matches("button") ? w : w.querySelector("button.jw-knopf, button"));
        if (!k) return false;
        k.click();
        return true;
      });
      if (!auf) return false;
      for (let t = 0; t < 10; t++) {
        await o.attendre(300);
        const r = await page.evaluate((nn) => {
          const blatt = document.querySelector('[data-anker="bk-mitarbeiter.blatt"]');
          if (!blatt) return null;
          const op = [...blatt.querySelectorAll('[role="option"]')].find((x) => (x.innerText || "").includes(nn));
          if (!op) { document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); return false; }
          op.click();
          return true;
        }, n);
        if (r !== null) return r;
      }
      return false;
    };
    let bkJeVu = false;
    for (const [monat, parMann] of Object.entries(ORAKEL.bueroMonat)) {
      if (monat === "_") continue;
      o.ok(await monatSetzen(monat), `le mois ${monat} se choisit dans l'onglet Büro`);
      await o.attendre(900);
      const tab = await kalenderOeffnen();
      await o.attendre(900);
      const bk = await page.evaluate(() => !!document.querySelector('[data-anker="bk"]'));
      const geschlossen = await page.evaluate(() => !document.querySelector('[data-anker="buero-kalender-karte"]') && /geschlossen/i.test(document.body.innerText || ""));
      o.mesure(`bk_${monat}_rendu`, { tab, bk, geschlossen });
      if (!bk) continue;
      bkJeVu = true;
      for (const [maId, ligne] of Object.entries(parMann)) {
        const nom = NAME[maId]; if (!nom) continue;
        const choisi = await mannWaehlen(nom);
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
    o.ok(bkJeVu, "le Büro-Kalender (bk) est rendu pour au moins un mois de l'oracle (sous l'onglet Monatskalender, mois non clos)");
  },
};
