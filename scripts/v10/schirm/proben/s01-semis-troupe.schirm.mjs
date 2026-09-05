// ============================================================
//  05.09.2026 — voie1, lot S01-S03 · SEMIS de la troupe minimale (les
//  quatre hommes que S01-S03 jouent reellement : Ali Demir, Marek
//  Nowak, Hasan Yilmaz, Piotr Kowal) dans Stammdaten > MITARBEITER, par
//  le vrai bouton "+ Mitarbeiter" (App.jsx l.11099). Verifie l'absence
//  d'abord (jamais de doublon), seme un par un, verifie la persistance
//  par un reload.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const TROUPE = ["Ali Demir", "Marek Nowak", "Hasan Yilmaz", "Piotr Kowal"];

export const probe = {
  nom: "s01-semis-troupe",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md lot S01-S03 — semis de la troupe P-KETTE (4 hommes necessaires a S01/S02/S03)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif au depart");

    const nav = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(nav.ok, `ecran Stammdaten atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(1800);

    const dejaPresents = await page.evaluate((noms) => {
      const corps = document.body.innerText || "";
      return noms.filter((n) => corps.includes(n));
    }, TROUPE);
    o.mesure("semis_troupe_deja_presents", dejaPresents);

    const aSemer = TROUPE.filter((n) => !dejaPresents.includes(n));
    const semes = [];
    for (const nom of aSemer) {
      const avant = await page.evaluate(() => document.querySelectorAll(".tbl.tbl-karten tbody tr").length);
      const clicAdd = await klickText(page, "+ Mitarbeiter");
      if (!clicAdd) { o.mesure(`semis_troupe_echec_${nom}`, "bouton + Mitarbeiter introuvable"); continue; }
      await o.attendre(1000);
      const rempli = await page.evaluate(({ avant, nom }) => {
        const rows = [...document.querySelectorAll(".tbl.tbl-karten tbody tr")];
        if (rows.length <= avant) return { ok: false, motif: "aucune ligne ajoutee" };
        const row = rows[rows.length - 1];
        const inp = row.querySelector("input.inp.cell");
        if (!inp) return { ok: false, motif: "champ nom introuvable dans la nouvelle ligne" };
        const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
        setter.call(inp, nom);
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        inp.dispatchEvent(new Event("change", { bubbles: true }));
        inp.blur();
        return { ok: true };
      }, { avant, nom });
      o.mesure(`semis_troupe_rempli_${nom.replace(/\s+/g, "_")}`, rempli);
      semes.push({ nom, rempli });
      await o.attendre(1200);
    }

    // Persistance : reload et relecture plein texte.
    await page.reload({ waitUntil: "networkidle2" });
    await o.attendre(2500);
    const maison2 = await aufDerMaison(page, o);
    o.ok(maison2.ok, `session encore vivante apres reload${maison2.ok ? "" : ` — ${maison2.grund}`}`);
    if (maison2.ok) {
      await assurerAdministrator(page, o);
      const nav2 = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
      if (nav2.ok) {
        await o.attendre(1800);
        const corpsApres = await page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
        const presents = TROUPE.filter((n) => corpsApres.includes(n));
        o.mesure("semis_troupe_presents_apres_reload", presents);
        o.ok(presents.length === TROUPE.length,
          `les 4 hommes de la troupe (Ali Demir, Marek Nowak, Hasan Yilmaz, Piotr Kowal) sont dans Stammdaten apres reload (trouves: ${JSON.stringify(presents)})`);
      }
    }
  },
};
