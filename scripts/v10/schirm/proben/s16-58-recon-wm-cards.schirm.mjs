// RECON JETABLE — voie2, confirmation S16/S58/S18 (05.09.2026). Dump l'etat
// reel du Wochenplan (cartes .wm-card) pour comprendre pourquoi kastenOeffnen
// ne retrouve plus les Kasten P-KETTE-S58-* apres leur (re)creation.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false };
  await o.attendre(1200);
  await klickText(page, roleLabel);
  await o.attendre(1500);
  return { ok: true };
}

export const probe = {
  nom: "s16-58-recon-wm-cards",
  braucht: "sitzung",
  origine: "RECON jetable — dump .wm-card du Wochenplan",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session arrivee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    await profilWechseln(page, o, "Einsatzleitung");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(2000);
    const dump = await page.evaluate(() => {
      const cartes = [...document.querySelectorAll(".wm-card")].map((c) => ({
        nom: ((c.querySelector(".wm-name") || {}).textContent || "").trim(),
        html_debut: (c.innerHTML || "").slice(0, 120),
      }));
      const semaineLabel = (document.querySelector(".wk-label, .week-label, .wm-week, h2, h1") || {}).innerText || null;
      const boutonsEnTete = [...document.querySelectorAll("button")].filter(b=>/Woche|Vorherige|Naechste|Heute|KW/i.test(b.innerText||"")).map(b=>b.innerText.trim()).slice(0,10);
      return { total: cartes.length, cartes: cartes.slice(0, 40), texteContient_BAHNHOF: document.body.innerText.includes("P-KETTE-S58-BAHNHOF"), texteContient_BRUECKE: document.body.innerText.includes("P-KETTE-S58-BRUECKE"), boutonsEnTete };
    });
    o.mesure("recon_wm_cards", dump);
    o.ok(true, "recon jouee");
  },
};
