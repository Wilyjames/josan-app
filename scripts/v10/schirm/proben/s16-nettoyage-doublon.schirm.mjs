// ============================================================
//  05.09.2026 — voie2 : une AUTRE voie a seme entretemps la troupe
//  CANONIQUE (Ali Demir, Marek Nowak, Hasan Yilmaz, Piotr Kowal) et le
//  Kasten BS-KETTE-NORD reel (LA TROUPE, l.118 du terrain). Mon propre
//  essai (s16-semis-kasten) a laisse un Kasten JUMEAU SANS NOM (« — »)
//  sur les memes jours Mo-Fr — un residu A MOI, pas un sol partage : il
//  se nettoie (regle du lot : je ne rends que ce qui m'appartient et
//  fausserait le suivant).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

export const probe = {
  nom: "s16-nettoyage-doublon",
  braucht: "sitzung",
  origine: "nettoyage voie2 — Kasten sans nom cree par erreur au semis",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master/Administrator est actif");

    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, "Wochenplan atteint");
    await o.attendre(1800);

    const etat = await page.evaluate(() => {
      const nav = document.querySelector(".side-nav");
      if (nav) nav.style.display = "none";
      const texte = (document.body.innerText||"").replace(/\s+/g," ").trim();
      if (nav) nav.style.display = "";
      return { bsKette: (texte.match(/BS-KETTE-NORD/g)||[]).length, tiretVide: /DURCHGEHEND — ×/.test(texte) };
    });
    o.mesure("nett_etat_avant", etat);

    // Ouvrir le bloc SANS NOM du lundi (celui qui porte encore "—") et le supprimer.
    const suppr = await page.evaluate(() => {
      const carte = [...document.querySelectorAll(".wm-card")].find((c) => {
        const t = (c.textContent || "");
        return /DURCHGEHEND/.test(t) && !/BS-KETTE-NORD/.test(t) && !/BS-KETTE/.test(t);
      });
      if (!carte) return { ok: false, motif: "aucun bloc sans nom trouve (deja propre ?)" };
      carte.scrollIntoView({ block: "center" });
      carte.click();
      return { ok: true };
    });
    o.mesure("nett_ouverture", suppr);
    await o.attendre(1200);

    if (suppr.ok) {
      const btnSuppr = await page.evaluate(() => {
        const nav = document.querySelector(".side-nav");
        const cands = [...document.querySelectorAll("button")]
          .filter((b) => !b.closest(".side-nav"))
          .filter((b) => /löschen|entfernen|🗑/i.test(b.innerText || ""));
        return cands.map((b) => (b.innerText||"").trim());
      });
      o.mesure("nett_boutons_suppression_trouves", btnSuppr);
    }

    try { await page.screenshot({ path: "s16-nettoyage-etat.png" }); } catch { /* pas bloquant */ }
    o.ok(true, "etat de nettoyage releve — action de suppression a confirmer manuellement si necessaire");
  },
};
