// ============================================================
//  05.09.2026 — S44 « Der abgelaufene TÜV sagt nein bis an die
//  Tanksäule » — lot voie3, JEU REEL des actes de bureau (le sol des 3
//  vehicules P-FZ-HAN-JS-207/412/88 est deja pose par
//  s44-creation-precise.schirm.mjs, meme session).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function frapperVisible(page, o, elGetterSrc, texte, effacerAvant) {
  const pos = await page.evaluate((fnSrc) => {
    const el = eval(fnSrc)();
    if (!el) return null;
    el.scrollIntoView({ block: "center" }); el.focus();
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, elGetterSrc);
  if (!pos) return false;
  await page.mouse.click(pos.x, pos.y);
  await o.attendre(150);
  if (effacerAvant) { await page.keyboard.down("Control"); await page.keyboard.press("KeyA"); await page.keyboard.up("Control"); await page.keyboard.press("Backspace"); }
  await page.keyboard.type(texte, { delay: 25 });
  return true;
}

export const probe = {
  nom: "s44-jouer-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S44 — actes de bureau (marquage TÜV, Kraftstoff, Fahrgemeinschaft)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s44 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s44 : Administrator actif au depart");

    // ---------- (1) fzkosten : le <select> des vehicules marque-t-il P-207 ? ----------
    const roleFuhrpark = await profilWechseln(page, o, "Fuhrpark");
    o.ok(roleFuhrpark.ok, `s44 : role Fuhrpark actif${roleFuhrpark.ok ? "" : ` — ${roleFuhrpark.grund}`}`);
    if (roleFuhrpark.ok) {
      const navKosten = await naviZu(page, o, "FUHRPARK", "Kfz-Kosten");
      o.ok(navKosten.ok, `s44 : ecran Kfz-Kosten atteint${navKosten.ok ? "" : ` — ${navKosten.grund}`}`);
      if (navKosten.ok) {
        await o.attendre(1200);
        const optionTexte = await page.evaluate(() => {
          const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || "")));
          if (!sel) return "select_absent";
          const opt = [...sel.options].find((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || ""));
          return opt.textContent.trim();
        });
        o.mesure("s44_fzkosten_option_207", optionTexte);
        o.ok(/T.V|abgelaufen|⚠/i.test(optionTexte), `s44 : le <select> de Kfz-Kosten marque P-207 comme TÜV expire (lu: « ${optionTexte} »)`);
      }
      const navVers = await naviZu(page, o, "FUHRPARK", "Versicherung");
      if (navVers.ok) {
        await o.attendre(1000);
        const optTxt = await page.evaluate(() => {
          const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || "")));
          const opt = sel && [...sel.options].find((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || ""));
          return opt ? opt.textContent.trim() : "select_ou_option_absent";
        });
        o.mesure("s44_fzversicherung_option_207", optTxt);
      }
      const navEreignis = await naviZu(page, o, "FUHRPARK", "Ereignisse");
      if (navEreignis.ok) {
        await o.attendre(1000);
        const optTxt = await page.evaluate(() => {
          const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || "")));
          const opt = sel && [...sel.options].find((o2) => /P-FZ-HAN-JS-207/.test(o2.textContent || ""));
          return opt ? opt.textContent.trim() : "select_ou_option_absent";
        });
        o.mesure("s44_fzereignis_option_207", optTxt);
      }
    }

    // ---------- (2) Kraftstoff : Anfrage citant P-207 (refus attendu), puis P-412 (accepte) ----------
    await profilWechseln(page, o, "Administrator");
    const roleKraft = await profilWechseln(page, o, "Kraftstoff");
    o.ok(roleKraft.ok, `s44 : role Kraftstoff actif${roleKraft.ok ? "" : ` — ${roleKraft.grund}`}`);
    let navKraftEcran = null;
    if (roleKraft.ok) {
      navKraftEcran = await naviZu(page, o, "PLANUNG", "Kraftstoff");
      o.ok(navKraftEcran.ok, `s44 : ecran Kraftstoff atteint${navKraftEcran.ok ? "" : ` — ${navKraftEcran.grund}`}`);
      if (navKraftEcran.ok) {
        await o.attendre(1200);
        o.mesure("s44_kraftstoff_boutons", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => b.innerText.trim()).filter(Boolean)));
      }
    }

    // ---------- (3) Fahrgemeinschaft ----------
    await profilWechseln(page, o, "Administrator");
    const roleFg = await profilWechseln(page, o, "Fahrgemeinschaft");
    o.ok(roleFg.ok, `s44 : role Fahrgemeinschaft actif${roleFg.ok ? "" : ` — ${roleFg.grund}`}`);
    if (roleFg.ok) {
      const navFg = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Fahrgemeinschaft");
      o.ok(navFg.ok, `s44 : ecran Fahrgemeinschaft atteint${navFg.ok ? "" : ` — ${navFg.grund}`}`);
      if (navFg.ok) {
        await o.attendre(1200);
        const c = await corps(page);
        o.mesure("s44_fahrgemeinschaft_corps", c.slice(0, 900));
        o.mesure("s44_fahrgemeinschaft_mentionne_tuv", /T.V|nicht einsatzbereit|nicht aktuell/i.test(c));
      }
    }

    // ---------- (4) Wochenplan — inchange, colonne vehicule ----------
    await profilWechseln(page, o, "Administrator");
    const navPlan = await naviZu(page, o, "PLANUNG", "Wochenplan");
    o.ok(navPlan.ok, `s44 : Wochenplan atteint${navPlan.ok ? "" : ` — ${navPlan.grund}`}`);

    // ---------- (5) Verlauf ----------
    const navVerlauf = await naviZu(page, o, "PROTOKOLL", "Verlauf (wer hat was getan)");
    o.ok(navVerlauf.ok, `s44 : Verlauf atteint${navVerlauf.ok ? "" : ` — ${navVerlauf.grund}`}`);
    if (navVerlauf.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      o.mesure("s44_verlauf_contient_207", c.includes("P-FZ-HAN-JS-207"));
      o.mesure("s44_verlauf_extrait", c.slice(0, 700));
    }
  },
};
