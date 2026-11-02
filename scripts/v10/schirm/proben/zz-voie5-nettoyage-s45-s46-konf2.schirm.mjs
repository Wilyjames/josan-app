// ============================================================
//  05→06.09.2026 (nuit) — voie5, NETTOYAGE apres 4 passages successifs de
//  s44-45-46-konf2-voie5 (une race condition d'ecriture, puis son diagnostic,
//  puis sa reparation par ecriture ATOMIQUE, ont fait echouer prematurement
//  les passages 1 a 3 AVANT leur propre `finally` de rendu). Ce fichier ne
//  mesure RIEN pour le lot S44/S45/S46 : il balaie Stammdaten et Fahrzeugliste
//  a la recherche de tout nom/plaque commencant par « P-KETTE-S45- » ou
//  « P-KETTE-S46- » (prefixe exclusif a cette voie, ce lot, cette nuit) et
//  le supprime. Prefixe `zz-voie5-` : ecarte par defaut par schirm.mjs sans
//  --filtre explicite (meme regle que les sondes de nettoyage citees dans
//  3339d8bc), donc invoque UNIQUEMENT via --filtre zz-voie5-nettoyage.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const champPoser = (page, sel, val) => page.evaluate((s, v) => {
  const el = document.querySelector(s);
  if (!el) return false;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(el, v);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return true;
}, sel, val);

export const probe = {
  nom: "zz-voie5-nettoyage-s45-s46-konf2",
  braucht: "sitzung",
  origine: "nettoyage de fin de lot — aucune mesure de scenario",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    // ---- Stammdaten : balaie et supprime tout « P-KETTE-S45-…» ou reste ----
    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `ecran Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    let supprimesMa = [];
    if (navStamm.ok) {
      await o.attendre(1200);
      for (let garde = 0; garde < 8; garde++) {
        const cible = await page.evaluate(() => {
          const inputs = [...document.querySelectorAll('td[data-lbl="Name"] input')];
          const trouve = inputs.find((i) => /P-KETTE-S45-|P-KETTE-S46-/i.test(i.value || ""));
          return trouve ? trouve.value : null;
        });
        if (!cible) break;
        const ouvreDel = await page.evaluate((nom) => {
          const inp = [...document.querySelectorAll('td[data-lbl="Name"] input')].find((i) => i.value === nom);
          if (!inp) return false;
          const tr = inp.closest("tr");
          const btn = tr && tr.querySelector("button.edp-del");
          if (!btn) return false;
          btn.scrollIntoView({ block: "center" }); btn.click(); return true;
        }, cible);
        if (!ouvreDel) { o.mesure("nettoyage_ma_bouton_absent", cible); break; }
        await o.attendre(600);
        await champPoser(page, ".modal-bg[role=dialog] input.frage-voll", "LÖSCHEN");
        await o.attendre(300);
        const clicOk = await page.evaluate(() => {
          const b = document.querySelector(".modal-bg[role=dialog] .btn-prim");
          if (!b || b.disabled) return false; b.click(); return true;
        });
        await o.attendre(1500);
        supprimesMa.push({ nom: cible, clicOk });
      }
    }
    o.mesure("nettoyage_mitarbeiter_supprimes", supprimesMa);
    o.ok(true, `nettoyage Stammdaten : ${supprimesMa.length} fiche(s) P-KETTE-S45/46 balayee(s) et supprimee(s) (${JSON.stringify(supprimesMa)})`);

    // ---- Fahrzeugliste : balaie et supprime tout « P-KETTE-S46-…» restant ----
    const navFz = await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    o.ok(navFz.ok, `ecran Fahrzeugliste atteint${navFz.ok ? "" : ` — ${navFz.grund}`}`);
    let supprimesFz = [];
    if (navFz.ok) {
      await o.attendre(1200);
      for (let garde = 0; garde < 8; garde++) {
        const plaque = await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".kf-item-t")];
          const c = cartes.find((e) => /P-KETTE-S46-/i.test(e.innerText || ""));
          return c ? (c.innerText || "").trim() : null;
        });
        if (!plaque) break;
        const ouvre = await page.evaluate((txt) => {
          const cartes = [...document.querySelectorAll(".kf-item")];
          const carte = cartes.find((c) => (c.innerText || "").includes("P-KETTE-S46-"));
          if (!carte) return false;
          const btn = [...carte.querySelectorAll("button")].find((b) => /🗑/.test(b.innerText || ""));
          if (!btn) return false;
          btn.scrollIntoView({ block: "center" }); btn.click(); return true;
        }, plaque);
        if (!ouvre) { o.mesure("nettoyage_fz_bouton_absent", plaque); break; }
        await o.attendre(700);
        await champPoser(page, ".modal-bg[role=dialog] input.frage-voll", "LÖSCHEN");
        await o.attendre(300);
        const clicOk = await page.evaluate(() => {
          const b = document.querySelector(".modal-bg[role=dialog] .btn-prim");
          if (!b || b.disabled) return false; b.click(); return true;
        });
        await o.attendre(1500);
        supprimesFz.push({ plaque, clicOk });
      }
    }
    o.mesure("nettoyage_fahrzeuge_supprimes", supprimesFz);
    o.ok(true, `nettoyage Fahrzeugliste : ${supprimesFz.length} vehicule(s) P-KETTE-S46 balaye(s) et supprime(s) (${JSON.stringify(supprimesFz)})`);

    // ---- Verification finale : plus rien de P-KETTE-S45/46 sur les deux ecrans ----
    await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    await o.attendre(1000);
    const resteMa = await page.evaluate(() => (document.body.innerText || "").match(/P-KETTE-S4[56]-\S+/g) || []);
    o.mesure("nettoyage_reste_stammdaten", resteMa);
    o.ok(resteMa.length === 0, `Stammdaten : plus aucune trace P-KETTE-S45/46 (reste : ${JSON.stringify(resteMa)})`);

    await naviZu(page, o, "FUHRPARK", "Fahrzeugliste");
    await o.attendre(1000);
    const resteFz = await page.evaluate(() => (document.body.innerText || "").match(/P-KETTE-S46-\S+/g) || []);
    o.mesure("nettoyage_reste_fahrzeugliste", resteFz);
    o.ok(resteFz.length === 0, `Fahrzeugliste : plus aucune trace P-KETTE-S46 (reste : ${JSON.stringify(resteFz)})`);
  },
};
