// ============================================================
//  04.09.2026 — RONDE 8 (mesureur) · R08 / K-1678, rubrique clause28/K-0358.
//
//  CE QUE K-0358 A TRACE AU CODE, PAS A L'ECRAN : entree 28 du Wortlaut,
//  « au clic sur la croix de la miniature d'une Schicht, un message doit
//  apparaitre pour s'assurer de l'intention ; si OK, alors la Schicht est
//  supprimee. » Le code montre `delSchicht` -> `setLoeschFrage` -> le
//  composant <Bestaetigen> (JAMAIS `confirm()` natif), `onAbbrechen` qui
//  ne mute rien, `onOk` qui appelle `delSchichtAusfuehren`. UNE APPARITION
//  SE CONSTATE, ELLE NE SE DEDUIT PAS D'UN APPEL DE FONCTION (K-1678) :
//  cette sonde clique reellement la croix « × » (`.wm-del`) d'une
//  miniature, LIT que la boite `.modal-bg` apparait, clique Abbrechen et
//  lit que rien n'a change, puis rouvre et clique OK et lit la
//  suppression.
//
//  SECURITE DES DONNEES : joue exclusivement dans le magasin MEM/DEMO
//  (src/lib/storage.js — « aucune ecriture reseau vers Supabase » une fois
//  actif). Rien de ce que cette sonde pose ou supprime ne touche la
//  production, quel que soit le compte connecte par le coffre.
// ============================================================
import { aufDerMaison, assurerAdministrator, naviZu } from "./_a9-navi.mjs";

async function activerDemo(page, o) {
  await page.evaluate(() => { try { sessionStorage.setItem("josan_demo", "1"); } catch { /* noop */ } });
  await page.reload({ waitUntil: "networkidle2" });
  await o.attendre(1200);
  const actif = await page.evaluate(() => {
    try { return sessionStorage.getItem("josan_demo") === "1"; } catch { return false; }
  });
  return { ok: actif };
}

/** Une croix `.wm-del` NON « kaskade » (donc pas le dernier jour du Kasten,
 *  qui route vers la boite `delB`, plus stricte et hors rubrique) portant
 *  une Schicht NOMMEE (au moins un titre de chantier sur sa case). Rend
 *  l'index de la croix pour pouvoir la re-cliquer identiquement au second
 *  tour, et le libelle lu pour verifier ensuite qu'il n'a pas change. */
const trouverCroix = (page) => page.evaluate(() => {
  const croix = [...document.querySelectorAll("button.wm-del")]
    .filter((b) => !b.className.includes("kaskade"));
  const out = croix.map((b, i) => {
    const carte = b.closest("[class*=wm-], .wm-card, div");
    return { i, texte: (carte ? carte.innerText : "").replace(/\s+/g, " ").trim().slice(0, 60) };
  }).filter((c) => c.texte.length > 0);
  return { total: croix.length, candidates: out.slice(0, 20) };
});

export const probe = {
  nom: "m8-k0358-clause28-loeschbestaetigung",
  braucht: "sitzung",
  origine: "K-1678/K-0358 (R08) — clause 28 du Wortlaut : la croix d'une miniature Schicht ouvre TOUJOURS une confirmation avant de supprimer",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;

    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const demo = await activerDemo(page, o);
    o.mesure("k0358_demo", demo);
    o.ok(demo.ok, `le magasin MEM/DEMO est actif — aucune ecriture reseau vers la production n'est possible pendant cette sonde`);
    if (!demo.ok) return;

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.mesure("k0358_navigation", nav);
    o.ok(nav.ok, `l'ecran « Wochenplan » se rend${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(1000);

    const trouve = await trouverCroix(page);
    o.mesure("k0358_croix_candidates", trouve);
    o.ok(trouve.total > 0, `au moins une croix de suppression (.wm-del) se rend sur la mosaique (lu : ${trouve.total})`);
    if (!trouve.total) return;

    // PREMIER TOUR — Abbrechen : rien ne doit changer.
    const avant = trouve.candidates[0];
    await page.evaluate((i) => {
      const croix = [...document.querySelectorAll("button.wm-del")].filter((b) => !b.className.includes("kaskade"));
      const b = croix[i]; if (b) { b.scrollIntoView({ block: "center" }); b.click(); }
    }, avant.i);
    await o.attendre(900);

    const boite1 = await page.evaluate(() => {
      const m = document.querySelector(".modal-bg .modal");
      return m ? { present: true, titre: (m.querySelector(".modal-h b")?.innerText || "").trim(),
        texte: (m.querySelector("p")?.innerText || "").trim() } : { present: false };
    });
    o.mesure("k0358_boite_premier_clic", boite1);
    o.ok(boite1.present, `UNE APPARITION REELLE — cliquer la croix ouvre bien la boite <Bestaetigen> (jamais confirm() natif)`
      + `${boite1.present ? ` : titre lu « ${boite1.titre} »` : ", rien n'est apparu"}`);
    if (!boite1.present) return;

    const abbrechenOk = await page.evaluate(() => {
      const btns = [...document.querySelectorAll(".modal-bg .m-actions button")];
      const b = btns.find((x) => !x.className.includes("btn-prim"));
      if (!b) return false; b.click(); return true;
    });
    o.ok(abbrechenOk, "le bouton « Abbrechen » se trouve et se clique");
    await o.attendre(500);

    const fermeApresAbbrechen = await page.evaluate(() => !document.querySelector(".modal-bg"));
    o.ok(fermeApresAbbrechen, "la boite se ferme apres Abbrechen");

    const inchangee = await trouverCroix(page);
    o.mesure("k0358_apres_abbrechen", inchangee);
    o.ok(inchangee.total === trouve.total
      && (inchangee.candidates[0] || {}).texte === avant.texte,
      `RIEN N'A CHANGE apres Abbrechen — meme nombre de croix (${inchangee.total}/${trouve.total}),`
      + ` meme libelle de la premiere carte (« ${(inchangee.candidates[0] || {}).texte}» vs « ${avant.texte} »)`);

    // SECOND TOUR — OK : la suppression doit se produire, apres la meme boite.
    await page.evaluate((i) => {
      const croix = [...document.querySelectorAll("button.wm-del")].filter((b) => !b.className.includes("kaskade"));
      const b = croix[i] || croix[0]; if (b) { b.scrollIntoView({ block: "center" }); b.click(); }
    }, avant.i);
    await o.attendre(900);
    const boite2 = await page.evaluate(() => !!document.querySelector(".modal-bg .modal"));
    o.ok(boite2, "la meme boite reapparait au second clic sur la croix");
    if (!boite2) return;

    const okClique = await page.evaluate(() => {
      const b = document.querySelector(".modal-bg .m-actions button.btn-prim");
      if (!b || b.disabled) return false; b.click(); return true;
    });
    o.ok(okClique, "le bouton « OK, löschen » se trouve, n'est pas desactive, et se clique");
    await o.attendre(1200);

    const fermeApresOk = await page.evaluate(() => !document.querySelector(".modal-bg"));
    o.ok(fermeApresOk, "la boite se ferme apres OK");

    const apresOk = await trouverCroix(page);
    o.mesure("k0358_apres_ok", apresOk);
    const supprimee = apresOk.total < trouve.total
      || !apresOk.candidates.some((c) => c.texte === avant.texte);
    o.ok(supprimee, `LA SUPPRESSION S'EST PRODUITE apres OK — la carte visee (« ${avant.texte} ») n'est plus`
      + ` listee a l'identique parmi les croix restantes (${apresOk.total} contre ${trouve.total} avant)`);
  },
};
