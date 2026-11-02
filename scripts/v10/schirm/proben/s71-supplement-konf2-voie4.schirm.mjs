// ============================================================
//  06.09.2026 — SUPPLEMENT, mesureur KONF2 voie4, S71 repariert[6]
//  (« Kraftstoff — proposé 34,80 € / libéré 33,50 €, les DEUX affichés »,
//  verifiee au banc par le correcteur, jamais a l'ecran).
//
//  Le premier lauf (s69-70-71-konf2-voie4, phase 1) a lu un extrait de
//  body.innerText tronque a 500 caracteres juste apres le clic sur
//  « Belege & Konten » : cet extrait montre le MENU LATERAL (identique
//  quel que soit l'onglet actif), pas le contenu de l'onglet — lecture
//  non concluante, PAS une preuve d'echec de navigation. Ce supplement
//  lit directement `.kf-liste`/`.kf-lt-betraege` (le contrat d'ecran du
//  module), lecture seule, sans toucher au reglage SCHREIBRECHTE.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s71-73-74-jouer-voie4-gemeinsam.mjs";
import { klickText } from "../../gemeinsam.mjs";

const setVal = (page, sel, v, evt = "change") => page.evaluate((sel2, v2, evt2) => {
  const el = document.querySelector(sel2);
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
  setter.call(el, v2);
  el.dispatchEvent(new Event(evt2, { bubbles: true }));
  return true;
}, sel, v, evt);

async function reposerAllemand(page, o) {
  const avant = await page.evaluate(() => (document.querySelector("select.lang-sel") || {}).value || null);
  if (avant && avant !== "de") { await setVal(page, "select.lang-sel", "de"); await o.attendre(1200); }
}

export const probe = {
  nom: "s71-supplement-konf2-voie4",
  braucht: "sitzung",
  origine: "Supplement KONF2 voie4 — S71 repariert[6], lecture seule de .kf-lt-betraege sous Belege & Konten (contrat d'ecran, pas un extrait de menu)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o, 30);
    o.ok(maison.ok, `session arrivee connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    const admin = await assurerAdministrator(page, o);
    o.ok(admin, "role Administrator actif au depart");
    if (!admin) return;
    await reposerAllemand(page, o);

    const hat = await profilWechseln(page, o, "Kraftstoff");
    o.ok(!!(hat && hat.ok), `hat « Kraftstoff » actif${hat && hat.ok ? "" : ` — ${hat && hat.grund}`}`);
    const fuel = await naviZu(page, o, "PLANUNG", "Kraftstoff");
    o.ok(fuel.ok, `Leitstand Kraftstoff atteint${fuel.ok ? "" : ` — ${fuel.grund}`}`);
    if (!fuel.ok) return;
    await o.attendre(1200);

    const segAvant = await page.evaluate(() => (document.body.innerText || "").match(/⛽ Anfragen\d*|🧾 Belege[^\n]{0,20}|🛠 Zuordnung|↩ Rückzahlungen/g));
    o.mesure("s71supp_segments_lus", segAvant);

    const ongletClic = await klickText(page, "Belege");
    o.mesure("s71supp_onglet_belege_clic", ongletClic);
    await o.attendre(1200);

    const etat = await page.evaluate(() => ({
      segmentActifTexte: (document.querySelector(".seg.on, .tab.on, button.on") || {}).textContent || null,
      kfListeExiste: !!document.querySelector(".kf-liste"),
      nbCartes: document.querySelectorAll(".kf-liste .kf-item, .kf-liste > div").length,
      betragesPaires: [...document.querySelectorAll(".kf-lt-betraege")].map((e) => (e.textContent || "").replace(/\s+/g, " ").trim()),
      revisionBoutons: [...document.querySelectorAll("button")].map((b) => (b.textContent || "").trim()).filter((t) => /revidieren|korrig|zurücknehmen|revision/i.test(t)),
      verrouTextes: [...document.querySelectorAll("*")].filter((e) => e.childElementCount === 0).map((e) => e.textContent || "").filter((t) => /Kein Schreibrecht/i.test(t)),
      corpsPrincipalExtrait: (document.querySelector(".sec-b, main, .content") || document.body).textContent.replace(/\s+/g, " ").slice(0, 700),
    }));
    o.mesure("s71supp_belege_etat", etat);

    o.ok(etat.kfListeExiste, `l'onglet Belege & Konten est bien atteint (.kf-liste presente)${etat.kfListeExiste ? "" : " — ABSENTE, navigation a revoir"}`);
    if (etat.betragesPaires.length) {
      o.ok(true, `exemple(s) DEJA VIVANT(S) a deux montants trouve(s) : ${JSON.stringify(etat.betragesPaires.slice(0, 3))}`);
    } else {
      o.mesure("s71supp_aucun_exemple_deux_montants", "aucune carte .kf-lt-betraege peuplee des deux cotes n'est visible en ce moment sur Belege & Konten (lecture seule, rien tente pour en fabriquer un)");
    }
  },
};
