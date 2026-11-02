// ============================================================
//  04.09.2026 (nuit) — S26/S27/S28/S30 · COTE DISPOSITION : verifie ce
//  que la sonde MA (s2630-ma-seite.schirm.mjs) a semé, mesure l'effet
//  a l'ecran (badges, Verlauf), puis REND LE SOL (Papierkorb — seule
//  porte de retrait offerte a la Disposition pour ces Antraege).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsLire = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

export async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton « Profil wechseln » introuvable" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

export const probe = {
  nom: "s2630-dispo-verifie-nettoie",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S26/S27/S28/S30 — verification Dispo + rendu du sol",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `la session arrive connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif");

    // ---- (1) Anträge (Tausch/Vorschuss) — ce que P-KETTE a semé.
    const navAntr = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(navAntr.ok, `ecran « Anträge » atteint${navAntr.ok ? "" : ` — ${navAntr.grund}`}`);
    if (navAntr.ok) {
      await o.attendre(2000);
      const corps = await corpsLire(page);
      o.mesure("s2630v_antraege_corps", corps.slice(0, 900));
      o.mesure("s30_trace_vorschuss", /P-KETTE-S30/.test(corps));
      o.mesure("s28_trace_tausch", /P-KETTE-S28/.test(corps));
      const badge = (corps.match(/\((\d+)\s*offen\)/gi) || []);
      o.mesure("s2630v_badges_offen", badge);

      // Nettoyage : chaque carte P-KETTE-S28/S30 -> corbeille via son Antrag
      // (le motif du refus/retrait est requis par la maison ; on le donne).
      // On procède par ABLEHNEN (motif) plutôt que par un genehmigen/abzug
      // réel : on ne veut PAS que le Vorschuss coupe un vrai euro de paie.
      for (let essai = 0; essai < 6; essai++) {
        const notizChamps = await page.$$("textarea");
        // Cherche une carte visible portant P-KETTE dans son texte, avec un bouton Ablehnen actif.
        const cible = await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".kf-item")];
          for (const c of cartes) {
            if (!/P-KETTE-S(28|30)/.test(c.innerText || "")) continue;
            const ta = c.querySelector("textarea");
            const ablehnen = [...c.querySelectorAll("button")].find((b) => /Ablehnen/i.test(b.innerText || ""));
            if (ta && ablehnen) return true;
          }
          return false;
        });
        if (!cible) break;
        // Remplit la Notiz de la PREMIERE carte P-KETTE trouvée, puis clique Ablehnen.
        const rempli = await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".kf-item")];
          for (const c of cartes) {
            if (!/P-KETTE-S(28|30)/.test(c.innerText || "")) continue;
            const ta = c.querySelector("textarea");
            if (!ta) continue;
            const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
            setter.call(ta, "P-KETTE — rendu du sol (mesure terrain voie1, 04.09.2026)");
            ta.dispatchEvent(new Event("input", { bubbles: true }));
            return true;
          }
          return false;
        });
        o.mesure(`s2630v_nettoyage_notiz_${essai}`, rempli);
        await o.attendre(400);
        const ablehnenClic = await page.evaluate(() => {
          const cartes = [...document.querySelectorAll(".kf-item")];
          for (const c of cartes) {
            if (!/P-KETTE-S(28|30)/.test(c.innerText || "")) continue;
            const ablehnen = [...c.querySelectorAll("button")].find((b) => /Ablehnen/i.test(b.innerText || "") && !b.disabled);
            if (ablehnen) { ablehnen.click(); return true; }
          }
          return false;
        });
        o.mesure(`s2630v_nettoyage_ablehnen_${essai}`, ablehnenClic);
        if (!ablehnenClic) break;
        await o.attendre(1500);
        // Une boite « Bist du sicher ? » peut suivre — on confirme.
        const boite = await page.evaluate(() => !!document.querySelector("[role=dialog]"));
        if (boite) { await klickText(page, "Ablehnen"); await o.attendre(1200); }
      }
      const corpsApresNettoyage = await corpsLire(page);
      o.mesure("s2630v_antraege_corps_apres_nettoyage", corpsApresNettoyage.slice(0, 900));
    }

    // ---- (2) Abwesenheiten (Urlaub/Krank) — nettoyage par « ablehnen » (motif).
    const navAbw = await naviZu(page, o, "KOMMUNIKATION", "Abwesenheiten");
    o.ok(navAbw.ok, `ecran « Abwesenheiten » atteint${navAbw.ok ? "" : ` — ${navAbw.grund}`}`);
    if (navAbw.ok) {
      await o.attendre(2000);
      const corps = await corpsLire(page);
      o.mesure("s26_trace_krank", /P-KETTE-S26/.test(corps));
      o.mesure("s27_trace_urlaub", /P-KETTE-S27/.test(corps));
      o.mesure("s2630v_abwesenheiten_corps", corps.slice(0, 900));
      for (let essai = 0; essai < 4; essai++) {
        const cible = await page.evaluate(() => {
          const rows = [...document.querySelectorAll(".antrag-row")];
          return rows.some((r) => /P-KETTE-S(26|27)/.test(r.innerText || ""));
        });
        if (!cible) break;
        const clic = await page.evaluate(() => {
          const rows = [...document.querySelectorAll(".antrag-row")];
          for (const r of rows) {
            if (!/P-KETTE-S(26|27)/.test(r.innerText || "")) continue;
            const btn = [...r.querySelectorAll("button")].find((b) => /Ablehnen/i.test(b.innerText || "") && !b.disabled);
            if (btn) { btn.click(); return true; }
          }
          return false;
        });
        o.mesure(`s2630v_abw_nettoyage_${essai}`, clic);
        if (!clic) break;
        await o.attendre(1200);
        const boite = await page.evaluate(() => !!document.querySelector("[role=dialog]"));
        if (boite) {
          const ta = await page.$("[role=dialog] textarea");
          if (ta) await ta.type("P-KETTE — rendu du sol (mesure terrain voie1)", { delay: 5 });
          await klickText(page, "Ablehnen") || await klickText(page, "OK") || await klickText(page, "Ja");
          await o.attendre(1000);
        }
      }
      const corpsApres = await corpsLire(page);
      o.mesure("s2630v_abwesenheiten_corps_apres_nettoyage", corpsApres.slice(0, 900));
    }

    // ---- (3) Verlauf — trace des actes P-KETTE.
    const navV = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navV.ok, `ecran « Verlauf » atteint${navV.ok ? "" : ` — ${navV.grund}`}`);
    if (navV.ok) {
      await o.attendre(2000);
      const corps = await corpsLire(page);
      o.mesure("s2630v_verlauf_corps", corps.slice(0, 900));
    }
  },
};
