// ============================================================
//  06.09.2026 — SUPPLEMENT, mesureur KONF2 voie4, S69 repariert[3].
//
//  CORRECTION DE PROTOCOLE DE MESURE (pas de l'app) : le premier lauf
//  (s69-70-71-konf2-voie4) a lu le champ « Tag » PRE-REMPLI par le
//  navigateur avec la date du jour (2026-09-06) et a compare son compte
//  filtre (34) au total (500), concluant a tort a un defaut. Or le texte
//  du fix.json est precis : « un champ de periode vide (l'ouvrier EFFACE
//  la date) » — un geste actif, jamais un etat de depart. Ce supplement
//  EFFACE reellement le champ (valeur "") et relit.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const setVal = (page, sel, v, evt = "change") => page.evaluate((sel2, v2, evt2) => {
  const el = document.querySelector(sel2);
  if (!el) return false;
  // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
  // HTMLInputElement y poserait une propriete "value" que personne ne lit,
  // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
  // avec le motif et le bon outil (_hauswahl.mjs).
  if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
    throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
      + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
      + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
  }
  const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
  setter.call(el, v2);
  el.dispatchEvent(new Event(evt2, { bubbles: true }));
  return true;
}, sel, v, evt);

async function reposerAllemand(page, o) {
  const avant = await page.evaluate(() => (document.querySelector("select.lang-sel") || {}).value || null);
  if (avant && avant !== "de") { await setVal(page, "select.lang-sel", "de"); await o.attendre(1200); }
}

export const probe = {
  nom: "s69-supplement-konf2-voie4",
  braucht: "sitzung",
  origine: "Supplement KONF2 voie4 — S69 repariert[3], geste EFFACER reellement joue (protocole de mesure corrige)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o, 30);
    o.ok(maison.ok, `session arrivee connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    const admin = await assurerAdministrator(page, o);
    o.ok(admin, "role Administrator actif au depart");
    if (!admin) return;
    await reposerAllemand(page, o);

    const nav = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(nav.ok, `ecran PROTOKOLL > Verlauf atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(1200);

    const baseline = await page.evaluate(() => (document.querySelector(".vlf-zahl b") || {}).textContent || null);
    o.mesure("s69supp_baseline_alle", baseline);

    await setVal(page, "select.vlf-einheit", "tag");
    await o.attendre(700);
    const preRempli = await page.evaluate(() => { const el = document.querySelector(".vlf-wann input"); return el ? el.value : null; });
    o.mesure("s69supp_tag_pre_rempli_par_le_navigateur", preRempli);
    const compteAvantEffacement = await page.evaluate(() => (document.querySelector(".vlf-zahl b") || {}).textContent || null);
    o.mesure("s69supp_compte_avant_effacement", compteAvantEffacement);

    // Le geste EXACT du fix.json : « l'ouvrier efface la date ».
    const efface = await page.evaluate(() => {
      const el = document.querySelector(".vlf-wann input");
      if (!el) return false;
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(el, "");
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    });
    o.mesure("s69supp_geste_effacer", efface);
    await o.attendre(900);
    const valeurApresEffacement = await page.evaluate(() => { const el = document.querySelector(".vlf-wann input"); return el ? el.value : null; });
    o.mesure("s69supp_valeur_input_apres_effacement", valeurApresEffacement);
    const compteApresEffacement = await page.evaluate(() => (document.querySelector(".vlf-zahl b") || {}).textContent || null);
    o.mesure("s69supp_compte_apres_effacement", compteApresEffacement);
    const etatVide = await page.evaluate(() => !document.querySelector(".empty"));
    o.mesure("s69supp_pas_ecran_vide_apres_effacement", etatVide);

    o.ok(efface, "le champ Tag accepte le geste « effacer » (valeur mise a vide)");
    o.ok(valeurApresEffacement === "", `le champ affiche bien vide apres le geste${valeurApresEffacement === "" ? "" : ` — lu « ${valeurApresEffacement} »`}`);
    o.ok(compteApresEffacement === baseline, `un champ de periode EFFACE ne pose AUCUNE borne — le compte revient a « alles » (alles=${baseline}, tag efface=${compteApresEffacement})${compteApresEffacement === baseline ? "" : " — DIFFERENT : une borne residuelle s'applique a tort"}`);
    o.ok(etatVide, "le journal ne devient pas un ecran vide (« Keine Einträge ») apres effacement d'un champ de periode");

    // Remet l'ecran propre.
    await setVal(page, "select.vlf-einheit", "alle");
    await o.attendre(500);
  },
};
