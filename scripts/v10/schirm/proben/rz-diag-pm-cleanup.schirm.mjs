// Nettoyage jetable (11.09.2026) — retire le Projekt de diagnostic
// « VT2609-B01 Frankfurt (diag) » créé par rz-diag-pm.schirm.mjs pendant la
// mise au point. N'est pas un des 26 gestes de la campagne.
import { texte, warten } from "./_vt2609-kampagne.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";

async function klickTxt(page, txt) {
  return page.evaluate((txt) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const cible = n(txt);
    const els = [...document.querySelectorAll("button")].filter((e) => n(e.innerText).includes(cible) && e.getBoundingClientRect().width > 0);
    els.sort((a, b) => n(a.innerText).length - n(b.innerText).length);
    const el = els[0];
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, txt);
}
async function ariaFeld(page, aria, wert) {
  return page.evaluate(({ aria, wert }) => {
    const els = [...document.querySelectorAll("input, textarea")].filter((e) => (e.getAttribute("aria-label") || "").includes(aria));
    const el = els[0];
    if (!el) return false;
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { aria, wert });
}
async function projektOuvrirParNom(page, nomPartiel) {
  return page.evaluate((nomPartiel) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const items = [...document.querySelectorAll(".kf-item.klickbar")];
    const el = items.find((e) => n(e.innerText).includes(nomPartiel));
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, nomPartiel);
}

export const probe = {
  nom: "rz-diag-pm-cleanup",
  braucht: "sitzung",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectée");
    if (!maison.ok) return;
    const nav = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
    o.ok(nav.ok, "écran Projekte atteint");
    await warten(1000);
    let avant = await texte(page);
    o.mesure("avant", avant.slice(0, 200));
    let tours = 0;
    while (/\(diag\)/.test(avant) && tours < 5) {
      tours++;
      const ouvert = await projektOuvrirParNom(page, "(diag)");
      o.mesure(`ouvert_${tours}`, ouvert);
      if (!ouvert) break;
      await warten(800);
      const del = await klickTxt(page, "Löschen");
      o.mesure(`bouton_loeschen_clique_${tours}`, del);
      await warten(600);
      await ariaFeld(page, "Grund", "Testdaten de mise au point (sonde VT2609, à retirer)");
      await ariaFeld(page, "Zum Bestätigen dieses Wort eingeben", "LÖSCHEN");
      await warten(300);
      const confirm = await klickTxt(page, "OK, löschen");
      o.mesure(`confirm_clique_${tours}`, confirm);
      await warten(1200);
      avant = await texte(page);
    }
    if (tours === 0) { o.ok(true, "rien à nettoyer — aucun Projekt (diag)"); return; }
    await page.reload({ waitUntil: "networkidle2" });
    await warten(1200);
    const apres = await texte(page);
    o.mesure("apres_reload", apres.slice(0, 200));
    o.ok(!/\(diag\)/.test(apres), "le Projekt de diagnostic ne se relit plus après nettoyage");
  },
};
