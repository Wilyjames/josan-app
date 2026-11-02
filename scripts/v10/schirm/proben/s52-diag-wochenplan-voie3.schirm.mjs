import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { boutons, corps } from "./_s52-54-gemeinsam-voie3.mjs";

export const probe = {
  nom: "s52-diag-wochenplan-voie3",
  braucht: "sitzung",
  origine: "diagnostic — pourquoi + Baustelle echoue",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");
    const nav = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(nav.ok, `Wochenplan atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    await o.attendre(1500);
    o.mesure("boutons_visibles", await boutons(page));
    o.mesure("corps_extrait", (await corps(page)).slice(0, 600));
    o.mesure("a_bahnhof_nord", (await corps(page)).includes("P-S41-BAHNHOF-NORD"));
    o.mesure("a_bruecke_sued", (await corps(page)).includes("P-S41-BRUECKE-SUED"));
  },
};
