// ============================================================
//  05.09.2026 — S45 « Kein Schein, keine Zuordnung » — SOL : Mitarbeiter
//  P-MA-LEROY (Michel Leroy, FR, sans permis au dossier).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export const probe = {
  nom: "s45-semis-sol-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S45 — sol : P-MA-LEROY",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s45 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s45 : Administrator actif au depart");

    const navStamm = await naviZu(page, o, "VERWALTUNG", "Stammdaten");
    o.ok(navStamm.ok, `s45 : Stammdaten atteint${navStamm.ok ? "" : ` — ${navStamm.grund}`}`);
    if (!navStamm.ok) return;
    await o.attendre(1200);
    let c = await corps(page);
    const dejaLa = c.includes("P-MA-LEROY");
    o.mesure("s45_leroy_deja_seme", dejaLa);
    if (!dejaLa) {
      const MA_TABLE_JS = `(() => {
        const titre = [...document.querySelectorAll(".sec-t")].find((e) => /^MITARBEITER\\s*\\(/.test((e.textContent||"").trim()));
        const sec = titre && titre.closest("section.sec");
        return sec ? sec.querySelector("table.tbl") : null;
      })()`;
      const compteLignes = () => page.evaluate((sel) => { const t = eval(sel); return t ? t.querySelectorAll("tbody tr").length : -1; }, MA_TABLE_JS);
      const avant = await compteLignes();
      const clicPlus = await klickText(page, "+ Mitarbeiter");
      o.ok(clicPlus, "s45 : « + Mitarbeiter » se clique");
      await o.attendre(900);
      const apres = await compteLignes();
      o.mesure("s45_ligne_creee", { avant, apres });
      if (apres > avant) {
        const rempli = await page.evaluate((nom, sel) => {
          const t = eval(sel);
          const rows = t.querySelectorAll("tbody tr");
          const derniere = rows[rows.length - 1];
          const input = derniere && derniere.querySelector("td input.inp.cell");
          if (!input) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(input, nom);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
          input.dispatchEvent(new Event("blur", { bubbles: true }));
          return true;
        }, "P-MA-LEROY (Michel Leroy)", MA_TABLE_JS);
        o.ok(rempli, "s45 : nom « P-MA-LEROY (Michel Leroy) » saisi");
        await o.attendre(1200);
      }
    }
    await o.attendre(1000);
    c = await corps(page);
    o.ok(c.includes("P-MA-LEROY"), `s45 : « P-MA-LEROY » lisible dans Stammdaten apres semis (lu present=${c.includes("P-MA-LEROY")})`);

    // Baustelle P-S41-TUNNEL-OST
    const navPlan = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navPlan.ok, `s45 : Wochenplan atteint${navPlan.ok ? "" : ` — ${navPlan.grund}`}`);
    if (navPlan.ok) {
      await o.attendre(1200);
      const cp = await corps(page);
      const dejaB = cp.includes("P-S41-TUNNEL-OST");
      o.mesure("s45_tunnel_ost_deja_seme", dejaB);
      if (!dejaB) {
        const clicPlusB = await klickText(page, "+ Baustelle");
        o.ok(clicPlusB, "s45 : « + Baustelle » se clique");
        await o.attendre(700);
        const nomPose = await page.evaluate((val) => {
          const input = document.querySelector("input[placeholder*=austell], input[placeholder*=Name]");
          if (!input) return false;
          const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
          setter.call(input, val);
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
          return true;
        }, "P-S41-TUNNEL-OST");
        o.mesure("s45_tunnel_ost_nom_pose", nomPose);
        await o.attendre(1200);
      }
      const cp2 = await corps(page);
      o.ok(cp2.includes("P-S41-TUNNEL-OST"), `s45 : « P-S41-TUNNEL-OST » lisible apres semis (lu present=${cp2.includes("P-S41-TUNNEL-OST")})`);
    }
  },
};
