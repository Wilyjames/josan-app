// Diagnostic jetable (11.09.2026) — pourquoi un Projekt créé côté
// projektmanager ne se relit plus après un reload. À supprimer une fois le
// probleme compris (n'est pas un des 26 gestes de la campagne).
import { gesteErgebnis, gestenLesen, texte, warten } from "./_vt2609-kampagne.mjs";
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
async function feldTxt(page, marque, wert) {
  return page.evaluate(({ marque, wert }) => {
    // innerText rend le texte APRÈS text-transform:uppercase de la feuille de
    // style — « Maßnahme » s'y lit « MASSNAHME » (ß → SS) : sans ce nivellement,
    // aucune comparaison avec le libellé en casse mixte ne matche jamais.
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const m = n(marque);
    const champs = [...document.querySelectorAll("input, textarea")].filter((el) => {
      const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
      const lab = el.closest("label");
      const textes = [el.placeholder, el.getAttribute("aria-label"), lab && lab.innerText];
      return textes.some((t) => t && n(t).includes(m));
    });
    const el = champs[0];
    if (!el) return { ok: false, trouve: 0 };
    el.scrollIntoView({ block: "center" });
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, trouve: champs.length, valeurApres: el.value };
  }, { marque, wert });
}

export const probe = {
  nom: "rz-diag-pm",
  braucht: "sitzung",
  joue: async (page, o) => {
    const erreurs = [];
    page.on("pageerror", (e) => erreurs.push("pageerror: " + String(e && e.message || e).slice(0, 200)));
    page.on("console", (m) => { erreurs.push(m.type() + ": " + m.text().slice(0, 300)); });
    page.on("requestfailed", (r) => erreurs.push("requestfailed: " + r.url().slice(0, 150) + " — " + (r.failure() && r.failure().errorText)));
    page.on("response", (r) => { if (r.status() >= 400 && /supabase|rpc|rest/i.test(r.url())) erreurs.push("http" + r.status() + ": " + r.url().slice(0, 200)); });
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectée");
    if (!maison.ok) return;
    const nav = await naviZu(page, o, "PROJEKTMANAGEMENT", "Projekte & Nachträge");
    o.ok(nav.ok, "écran Projekte atteint");
    await warten(1000);
    o.mesure("diag_avant_texte", (await texte(page)).slice(0, 150));

    const ouvert = await klickTxt(page, "Neues Projekt");
    o.mesure("diag_neues_projekt_clique", ouvert);
    await warten(700);

    const titel = await feldTxt(page, "Titel (Maßnahme)", "VT2609-B01 Frankfurt (diag)");
    o.mesure("diag_titel", titel);
    const kunde = await feldTxt(page, "Kunde", "DB InfraGO · RB Mitte");
    o.mesure("diag_kunde", kunde);
    const anr = await feldTxt(page, "A-Nummern (Komma)", "A-VT2609-9001");
    o.mesure("diag_anr", anr);
    await warten(400);
    o.mesure("diag_texte_avant_anlegen", (await texte(page)).slice(0, 400));
    await page.screenshot({ path: "v10-diag-pm-formulaire-rempli.jpeg" });

    const posee = await klickTxt(page, "Anlegen");
    o.mesure("diag_anlegen_clique", posee);
    await warten(1800);
    const apresTexte = (await texte(page));
    o.mesure("diag_texte_apres_anlegen", apresTexte.slice(0, 400));
    await page.screenshot({ path: "v10-diag-pm-apres-anlegen.jpeg" });
    o.mesure("diag_console_erreurs", erreurs.slice(0, 40));

    // Sans reload — l'écran garde-t-il le Projekt tout de suite ?
    const aBaustelleAvantReload = /VT2609-B01 Frankfurt/.test(apresTexte);
    o.mesure("diag_a_baustelle_avant_reload", aBaustelleAvantReload);

    await page.reload({ waitUntil: "networkidle2" });
    await warten(1500);
    const apresReload = await texte(page);
    o.mesure("diag_texte_apres_reload", apresReload.slice(0, 400));
    o.mesure("diag_a_baustelle_apres_reload", /VT2609-B01 Frankfurt/.test(apresReload));
    o.ok(true, "diagnostic terminé");
  },
};
