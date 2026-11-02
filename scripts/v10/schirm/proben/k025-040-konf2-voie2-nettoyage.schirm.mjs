// Nettoyage cible : supprime les deux Mitarbeiter P-KETTE-K2V2-* residuels
// laisses par k025-040-konf2-voie2.schirm.mjs (nettoyage en finally echoue
// aux deux passages). Hors scenario, sonde dediee de fin de lot.
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const NOMS = ["P-KETTE-K2V2-7pkk9", "P-KETTE-K2V2-7vmlz"];

export const probe = {
  nom: "k025-040-konf2-voie2-nettoyage",
  braucht: "sitzung",
  origine: "Nettoyage de fin de lot K025-K040, voie2",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif au depart");

    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `ecran Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    if (!navStamm.ok) return;
    await o.attendre(1200);

    for (const nom of NOMS) {
      const cc = await page.$(".inp.search");
      if (cc) { await cc.click({ clickCount: 3 }); await cc.type(nom, { delay: 8 }); await o.attendre(900); }
      const diag = await page.evaluate((n) => {
        const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => (r.innerText || "").includes(n));
        if (!tr) return { trouve: false };
        const boutons = [...tr.querySelectorAll("button")].map((b) => (b.innerText || "").trim());
        return { trouve: true, boutons };
      }, nom);
      o.mesure(`diag_ligne_${nom}`, diag);
      if (diag.trouve) {
        const clicSuppr = await page.evaluate((n) => {
          const tr = [...document.querySelectorAll("table.tbl tbody tr")].find((r) => (r.innerText || "").includes(n));
          const b = tr && [...tr.querySelectorAll("button")].find((x) => /🗑/.test(x.innerText || ""));
          if (!b) return false; b.click(); return true;
        }, nom);
        await o.attendre(700);
        const boiteTxt = await page.evaluate(() => {
          const box = document.querySelector(".modal-bg[role=dialog]");
          return box ? (box.innerText || "").replace(/\s+/g, " ").trim().slice(0, 300) : null;
        });
        o.mesure(`boite_${nom}`, { clicSuppr, boiteTxt });
        if (clicSuppr && boiteTxt) {
          const champ = await page.$(".modal-bg[role=dialog] input.inp");
          if (champ) await champ.type("LÖSCHEN", { delay: 10 });
          await o.attendre(400);
          const clicOk = await page.evaluate(() => {
            const b = [...document.querySelectorAll(".modal-bg[role=dialog] button")].find((x) => !x.disabled && /Ja|L.schen/i.test(x.innerText || "") && !/Abbrechen/i.test(x.innerText || ""));
            if (!b) return false; b.click(); return true;
          });
          await o.attendre(1200);
          o.mesure(`clic_confirmer_${nom}`, clicOk);
        }
      }
      await o.attendre(500);
    }
    const relecture = await page.evaluate((noms) => noms.map((n) => ({ n, present: (document.body.innerText || "").includes(n) })), NOMS);
    o.mesure("relecture_apres_nettoyage", relecture);
    for (const r of relecture) o.ok(!r.present, `${r.n} absent apres nettoyage`);
  },
};
