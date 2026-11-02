// ============================================================
//  05.09.2026 — voie1 · DIAGNOSTIC du flux de creation d'un Kasten
//  (Baustellenblock) dans Wochenplan : clic sur le bouton toolbar
//  "Baustelle" (App.jsx l.5391, fonction addB), puis dump de ce que
//  l'ecran montre ensuite (titre a saisir, jours, boutons d'equipe).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export const probe = {
  nom: "s01-diag-kasten-flow",
  braucht: "sitzung",
  origine: "diagnostic — comprendre le flux reel de creation d'un Kasten dans Wochenplan avant de jouer S01",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `ecran Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(2000);

    // Assure qu'on est sur KW37 (07.-13.09.26) — lit le selecteur de semaine actif.
    const semaineAvant = await page.evaluate(() => (document.body.innerText.match(/KW ?3[0-9]/) || [])[0] || null);
    o.mesure("diag_kasten_semaine_avant", semaineAvant);

    const avantBlocs = await page.evaluate(() => document.querySelectorAll("[class*=wm-card], [class*=block]").length);
    const clic = await page.evaluate(() => {
      const btn = [...document.querySelectorAll("button.btn-dark")].find((b) => /Baustelle/.test(b.innerText || ""));
      if (!btn) return { ok: false, motif: "bouton toolbar « Baustelle » (btn-dark) introuvable" };
      btn.click();
      return { ok: true };
    });
    o.mesure("diag_kasten_clic_baustelle_toolbar", clic);
    await o.attendre(1500);

    const dom = await page.evaluate(() => ({
      corpsExtrait: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 2500),
      inputs: [...document.querySelectorAll("input, textarea, select")].map((el) => ({
        tag: el.tagName, type: el.type || null, value: el.value != null ? String(el.value).slice(0, 30) : null,
        placeholder: el.placeholder || null, classe: String(el.className || "").slice(0, 40),
      })).slice(0, 40),
      boutonsProches: [...document.querySelectorAll("button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean),
    }));
    o.mesure("diag_kasten_dom_apres_clic", dom);
  },
};
