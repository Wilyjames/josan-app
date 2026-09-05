// ============================================================
//  05.09.2026 — voie1 · LECTURE FINALE du lot S01-S03 : reprend la
//  lecture de Bestaetigung/Verlauf pour S01 en ISOLANT le contenu de la
//  zone de travail (hors barre laterale, dont le texte mangeait la
//  fenetre de capture precedente), et verifie la portee des ecrans que
//  S02 (Unbestaetigt-Board) et S03 (Antraege > Schichttausch) jouent.
//  Lecture seule.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

function corpsZoneTravail() {
  const cands = [document.querySelector("main"), document.querySelector(".content"), document.querySelector("#app-main"), document.querySelector(".app-body")];
  const zone = cands.find(Boolean) || document.body;
  // Retire le texte de la barre laterale si elle est incluse dans la zone.
  const clone = zone.cloneNode(true);
  const nav = clone.querySelector(".side-nav");
  if (nav) nav.remove();
  return (clone.innerText || "").replace(/\s+/g, " ").slice(0, 2000);
}

export const probe = {
  nom: "s01-s03-lecture-finale",
  braucht: "sitzung",
  origine: "lecture finale — Bestaetigung/Verlauf de S01 (zone de travail isolee) + portee des ecrans S02/S03",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    const navBest = await naviZu(page, o, "KOMMUNIKATION", "Bestätigungen");
    o.ok(navBest.ok, `ecran Bestätigungen (Unbestaetigt-Board) atteint${navBest.ok ? "" : ` — ${navBest.grund}`}`);
    if (navBest.ok) {
      await o.attendre(2000);
      const corps = await page.evaluate(corpsZoneTravail);
      o.mesure("final_bestaetigung_zone", corps);
      o.mesure("final_bestaetigung_contient_nord", corps.includes("BS-KETTE-NORD"));
      o.mesure("final_bestaetigung_contient_troupe", ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal"].filter((n) => corps.includes(n)));
    }

    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `ecran Verlauf atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(2000);
      const corps = await page.evaluate(corpsZoneTravail);
      o.mesure("final_verlauf_zone", corps);
      o.mesure("final_verlauf_contient_nord", corps.includes("BS-KETTE-NORD"));
    }

    // S03 — la porte du Schichttausch.
    const navAntraege = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(navAntraege.ok, `ecran Anträge atteint (S03 — Schichttausch)${navAntraege.ok ? "" : ` — ${navAntraege.grund}`}`);
    if (navAntraege.ok) {
      await o.attendre(1800);
      const corps = await page.evaluate(corpsZoneTravail);
      o.mesure("final_antraege_zone", corps.slice(0, 600));
    }

    // S02/S03 — Notifications (cloches).
    const navNotif = await naviZu(page, o, "KOMMUNIKATION", "Mitteilungen");
    o.ok(navNotif.ok, `ecran Mitteilungen atteint${navNotif.ok ? "" : ` — ${navNotif.grund}`}`);
  },
};
