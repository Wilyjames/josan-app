// ============================================================
//  06.09.2026 (nuit) — S76 · CONFIRMATION KONF2 (voie5). Ordre de le propriétaire
//  (05.09, 19h50) : confirmer LA correction a l'ecran, pas rejouer le
//  scenario ni lire son tableau d'impact entier.
//
//  UNE SEULE ligne repariert[] dans docs/AUTOPILOT/SZENARIEN-100-LAUF/
//  2026-09-04/S76.fix.json : le PeriodSwitch (tag/woche/monat/jahr) de
//  STATISTIK > Rentabilität je Baustelle survit desormais a un
//  rechargement complet — sessionStorage `PERIODE_MERK_KEY`
//  (src/modules/statistik/logic.js + StatistikBereich.jsx). Deja confirme
//  VERT une fois (2026-09-04/S76.confirm.json, voie4, 17/17). le propriétaire
//  demande de RETESTER MEME les correctifs deja confirmes : ce passage
//  rejoue la situation MINIMALE qui declenche cette ligne — rien de plus
//  (aucune reconnaissance des ecrans voisins du tableau d'impact).
//
//  AUCUN SEMIS : c'est un reglage d'affichage par onglet (sessionStorage),
//  jamais une ecriture en base — rien a rendre (le fix.json le dit lui-
//  meme : « il vit dans l'onglet de celui qui regarde »).
// ============================================================
import {
  preambule, atteindre, roleOuAdmin, corpsTexte,
} from "./_s75-77-89-voie5-terrain-gemeinsam.mjs";
import { assurerAdministrator } from "./_a9-navi.mjs";

const lirePeriodSwitch = `() => {
  const seg = document.querySelector(".st-period .seg");
  if (!seg) return null;
  const boutons = [...seg.querySelectorAll("button")].map((b) => ({ texte: b.textContent.trim(), actif: b.className.includes("on") }));
  const actif = boutons.find((b) => b.actif);
  return { boutons, actif: actif ? actif.texte : null };
}`;

export const probe = {
  nom: "s76-konf2-voie5-confirmation",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-04/S76.fix.json — confirmation KONF2, ordre de le propriétaire 19h50 (situation minimale de l'UNIQUE ligne repariert, pas le tableau d'impact)",
  joue: async (page, o) => {
    if (!(await preambule(page, o, "S76-KONF2"))) return;

    const rS = await roleOuAdmin(page, o, "s76konf2", "Statistiker");
    const rentab = await atteindre(page, o, "s76konf2_rentab_avant", "STATISTIK", "Rentabilität je Baustelle", rS.role);
    if (!rentab.ok) {
      o.ok(false, "s76konf2 : ecran STATISTIK > Rentabilität je Baustelle inatteignable — la ligne repariert ne peut pas etre confirmee");
      return;
    }

    const avant = await page.evaluate((f) => (new Function(`return (${f})()`))(), lirePeriodSwitch);
    o.mesure("s76konf2_periode_avant", avant);
    o.ok(!!(avant && avant.boutons && avant.boutons.length === 4), `s76konf2 : le PeriodSwitch porte ses 4 boutons (tag/woche/monat/jahr) — lus : ${JSON.stringify(avant && avant.boutons)}`);

    // Clique « Woche » — pas la periode par defaut.
    const clicWoche = await page.evaluate(() => {
      const seg = document.querySelector(".st-period .seg");
      const btn = seg && [...seg.querySelectorAll("button")].find((b) => /^Woche$/i.test(b.textContent.trim()));
      if (!btn) return false;
      btn.click();
      return true;
    });
    o.mesure("s76konf2_clic_woche", clicWoche);
    await o.attendre(600);

    const apresClic = await page.evaluate((f) => (new Function(`return (${f})()`))(), lirePeriodSwitch);
    o.mesure("s76konf2_periode_apres_clic", apresClic);
    o.ok(!!(apresClic && apresClic.actif === "Woche"), `s76konf2 : apres le clic, « Woche » est active (lu : « ${apresClic && apresClic.actif} »)`);

    // Rechargement COMPLET (F5), pas une navigation SPA — meme onglet, donc
    // meme sessionStorage.
    await page.goto(o.base, { waitUntil: "networkidle2" });
    await o.attendre(1200);
    const revenu = await assurerAdministrator(page, o);
    o.ok(revenu, `s76konf2 : apres F5, le role Administrator est de nouveau actif (session survit au rechargement)${revenu ? "" : " — SESSION NON RETROUVEE apres F5"}`);
    if (!revenu) return;

    const rS2 = await roleOuAdmin(page, o, "s76konf2_apres_f5", "Statistiker");
    const rentab2 = await atteindre(page, o, "s76konf2_rentab_apres_f5", "STATISTIK", "Rentabilität je Baustelle", rS2.role);
    if (!rentab2.ok) {
      o.ok(false, "s76konf2 : ecran STATISTIK > Rentabilität je Baustelle inatteignable APRES F5 — la ligne repariert ne peut pas etre relue");
      return;
    }

    const apresF5 = await page.evaluate((f) => (new Function(`return (${f})()`))(), lirePeriodSwitch);
    o.mesure("s76konf2_periode_apres_f5", apresF5);
    const periodeSurvit = !!(apresF5 && apresF5.actif === "Woche");
    o.ok(periodeSurvit, `s76konf2 : LA LIGNE REPARIERT — apres un F5 (rechargement complet), le PeriodSwitch affiche toujours « Woche », il n'est PAS retombe sur « Jahr » (lu : « ${apresF5 && apresF5.actif} »)${periodeSurvit ? "" : " — REGRESSION : retombe sur une autre periode, exactement la signature d'echec de S76"}`);

    // Remise a « Jahr » par proprete (pas une exigence de sol : aucune
    // ecriture en base n'a eu lieu — le fix.json le dit lui-meme).
    await page.evaluate(() => {
      const seg = document.querySelector(".st-period .seg");
      const btn = seg && [...seg.querySelectorAll("button")].find((b) => /^Jahr$/i.test(b.textContent.trim()));
      if (btn) btn.click();
    });
    await o.attendre(400);

    o.mesure("s76konf2_bilan", { avant: avant && avant.actif, apres_clic: apresClic && apresClic.actif, apres_f5: apresF5 && apresF5.actif, periode_survit_au_f5: periodeSurvit });
  },
};
