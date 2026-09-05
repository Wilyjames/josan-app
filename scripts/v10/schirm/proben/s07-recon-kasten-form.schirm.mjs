// Recon voie1 (S07-S09) : etat de la troupe P-KETTE, et structure du
// formulaire de creation de Kasten (Wochenplan) pour comprendre comment
// ajouter des hommes/jours/heures avant de semer le sol de S07-S09.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

const TROUPE = ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal", "Elena Marin", "Ionut Rusu", "Sabine Klar"];

export const probe = {
  nom: "s07-recon-kasten-form",
  braucht: "sitzung",
  origine: "recon voie1 avant semis S07/S08/S09",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "administrator actif");

    const navS = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navS.ok, "Stammdaten atteint");
    if (navS.ok) {
      await o.attendre(1800);
      const corps = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
      const presents = TROUPE.filter((n) => corps.includes(n));
      o.mesure("troupe_presente", presents);
      o.mesure("troupe_absente", TROUPE.filter((n) => !presents.includes(n)));
    }

    const navW = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navW.ok, "Wochenplan atteint");
    if (navW.ok) {
      await o.attendre(2000);
      const semaineLabel = await page.evaluate(() => {
        const el = document.querySelector(".wk-nav, .week-label, h2, h1");
        return (document.body.innerText || "").slice(0, 400);
      });
      o.mesure("wochenplan_entete", semaineLabel);
      const boutons = await page.evaluate(() =>
        [...document.querySelectorAll("button")].map(b => (b.innerText||"").trim()).filter(Boolean).slice(0,60));
      o.mesure("wochenplan_boutons", boutons);

      const clic = await page.evaluate(() => {
        const btn = [...document.querySelectorAll("button.btn-dark")].find((b) => /Baustelle/.test(b.innerText || ""));
        if (!btn) return { ok: false };
        btn.click();
        return { ok: true };
      });
      o.mesure("clic_baustelle", clic);
      await o.attendre(1500);
      const html = await page.evaluate(() => {
        const panel = document.querySelector(".k2, [class*=k2-]")?.closest("div[class]");
        // fallback: find the largest newly-visible modal-like container
        const all = [...document.querySelectorAll("div")].filter(d => d.className && /k2|panel|modal|drawer/i.test(d.className));
        return { count: all.length, sample: all.slice(0,3).map(d => ({cls: d.className, html: d.outerHTML.slice(0, 4000)})) };
      });
      o.mesure("kasten_form_html", html);
    }
    o.ok(true, "recon terminee");
  },
};
