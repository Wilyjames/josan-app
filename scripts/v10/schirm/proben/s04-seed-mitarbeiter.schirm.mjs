import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";

// LA TROUPE (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md l.118) — seuls les 4
// hommes que S04/S05/S06 nomment. Semis de Stammdaten : le sol manquait
// (mesure : « Gemeldet als » refuse en silence, nameEntgangen/istNamensPraefix,
// verifie par rechargement — voir s04-verif-semis). Semer fait partie de la
// mesure (consigne de la vague de confirmation).
const NOMS = ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal"];

export const probe = {
  nom: "s04-seed-mitarbeiter",
  braucht: "sitzung",
  origine: "S04/S05/S06 — LA TROUPE manquait en Stammdaten (verifie a l'ecran par rechargement : les 4 noms ne persistaient jamais sur le Kasten). Semis des 4 fiches Mitarbeiter nommees par le scenario.",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    const navSt = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navSt.ok, `Stammdaten atteint${navSt.ok ? "" : ` — ${navSt.grund}`}`);
    await o.attendre(2000);

    // Verifie d'abord si les 4 noms existent DEJA (une autre voie a pu les semer).
    const dejaLa = await page.evaluate((noms) => {
      const valeurs = [...document.querySelectorAll('table.tbl-karten td[data-lbl="Name"] input.inp.cell')].map((i) => i.value);
      return { valeurs, manquants: noms.filter((n) => !valeurs.includes(n)) };
    }, NOMS);
    o.mesure("s04_mitarbeiter_deja_la", dejaLa);

    const resultats = [];
    for (const nom of dejaLa.manquants) {
      const avant = await page.evaluate(() => document.querySelectorAll('table.tbl-karten tbody tr').length);
      const btn = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button.btn-addp")].find((x) => /\+ Mitarbeiter/.test(x.innerText || ""));
        if (!b) return false;
        b.scrollIntoView({ block: "center" }); b.click(); return true;
      });
      if (!btn) { resultats.push({ nom, ok: false, raison: "bouton + Mitarbeiter absent" }); continue; }
      await o.attendre(900);
      const pose = await page.evaluate((nom) => {
        const lignes = [...document.querySelectorAll('table.tbl-karten tbody tr')];
        const derniere = lignes[lignes.length - 1];
        const inp = derniere && derniere.querySelector('td[data-lbl="Name"] input.inp.cell');
        if (!inp) return { ok: false };
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, nom);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        inp.dispatchEvent(new Event("change", { bubbles: true }));
        inp.dispatchEvent(new Event("blur", { bubbles: true }));
        return { ok: true, relu: inp.value };
      }, nom);
      await o.attendre(900);
      resultats.push({ nom, ok: pose.ok, avant, relu: pose.relu });
    }
    o.mesure("s04_mitarbeiter_semes", resultats);
    o.ok(resultats.every((r) => r.ok), `4 fiches Mitarbeiter creees/verifiees${resultats.every((r) => r.ok) ? "" : ` — ${JSON.stringify(resultats)}`}`);
    await page.screenshot({ path: "docs/AUTOPILOT/V10/BILDER/2026-09-05/s04c-mitarbeiter-semes.png", fullPage: true }).catch(() => {});
  },
};
