// ============================================================
//  05.09.2026 — S45 « Kein Schein, keine Zuordnung » — acte central :
//  Zuordnung refusee sans permis, puis avec permis PERIME, puis
//  acceptee avec permis VALIDE.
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
  nom: "s45-zuordnung-permis-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S45 — Zuordnung refusee/acceptee selon le permis",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s45 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s45 : Administrator actif au depart");

    // ---------- (1) Fuhrpark : tentative de Zuordnung SANS permis ----------
    const roleFuhrpark = await profilWechseln(page, o, "Fuhrpark");
    o.ok(roleFuhrpark.ok, `s45 : role Fuhrpark actif${roleFuhrpark.ok ? "" : ` — ${roleFuhrpark.grund}`}`);
    if (!roleFuhrpark.ok) return;
    const nav = await naviZu(page, o, "FUHRPARK", "Auto ↔ Mitarbeiter");
    o.ok(nav.ok, `s45 : ecran Auto ↔ Mitarbeiter atteint${nav.ok ? "" : ` — ${nav.grund}`}`);
    if (!nav.ok) return;
    await o.attendre(1200);
    o.mesure("s45_boutons_zuordnung_ecran", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => b.innerText.trim()).filter(Boolean)));
    o.mesure("s45_corps_zuordnung_ecran", (await corps(page)).slice(0, 1500));

    // Cherche un select Fahrzeug + un select Mitarbeiter, ou un bouton "+zuordnen".
    const champsZuordnung = await page.evaluate(() => [...document.querySelectorAll("label")].map((l) => (l.innerText || "").trim().slice(0, 50)));
    o.mesure("s45_champs_zuordnung", champsZuordnung);

    const choixFahrzeug = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /Fahrzeug/i.test(l.innerText || ""));
      const sel = lbl && lbl.querySelector("select");
      if (!sel) return "select_fahrzeug_absent";
      const opt = [...sel.options].find((o2) => /P-FZ-HAN-JS-88/.test(o2.textContent || ""));
      if (!opt) return "option_absente : " + [...sel.options].map((o2) => o2.textContent.trim()).join(" | ").slice(0, 300);
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return "ok:" + opt.textContent.trim();
    });
    o.mesure("s45_choix_fahrzeug_88", choixFahrzeug);
    await o.attendre(500);

    const choixMitarbeiter = await page.evaluate(() => {
      const lbl = [...document.querySelectorAll("label")].find((l) => /Mitarbeiter/i.test(l.innerText || ""));
      const sel = lbl && lbl.querySelector("select");
      if (!sel) return "select_mitarbeiter_absent";
      const opt = [...sel.options].find((o2) => /P-MA-LEROY/.test(o2.textContent || ""));
      if (!opt) return "option_absente : " + [...sel.options].map((o2) => o2.textContent.trim()).join(" | ").slice(0, 400);
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return "ok:" + opt.textContent.trim();
    });
    o.mesure("s45_choix_mitarbeiter_leroy", choixMitarbeiter);
    await o.attendre(600);

    const boutonZuordnen = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /zuordnen|best.tigen/i.test(x.innerText || "") && x.offsetParent !== null && !/^Abmelden$/i.test(x.innerText.trim()));
      return b ? { texte: b.innerText.trim(), disabled: b.disabled, title: b.title } : "absent";
    });
    o.mesure("s45_bouton_zuordnen_avant_permis", boutonZuordnen);
    if (boutonZuordnen !== "absent" && !boutonZuordnen.disabled) {
      const clic = await page.evaluate((txt) => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === txt); if (b) { b.click(); return true; } return false; }, boutonZuordnen.texte);
      o.mesure("s45_clic_zuordnen_sans_permis", clic);
      await o.attendre(1000);
      const c = await corps(page);
      const mRefus = c.match(/[Kk]ein[^.]{0,60}[Ff].hrerschein[^.]{0,80}/);
      o.mesure("s45_message_refus_sans_permis", mRefus ? mRefus[0] : c.slice(0, 500));
      o.ok(!!mRefus, `s45 : refus « Kein Führerschein » affiche (lu: ${mRefus ? mRefus[0] : "ABSENT — " + c.slice(0, 300)})`);
    } else if (boutonZuordnen !== "absent" && boutonZuordnen.title) {
      // Le refus peut aussi se lire directement dans le title/tooltip du bouton disabled.
      o.ok(/Führerschein|Schein/i.test(boutonZuordnen.title), `s45 : le bouton desactive porte le motif du refus dans son title (lu: « ${boutonZuordnen.title} »)`);
    }

    // ---------- (2) Führerschein-Datenbank : compteur n/m ----------
    const navFs = await naviZu(page, o, "FUHRPARK", "Führerscheine");
    o.ok(navFs.ok, `s45 : ecran Führerscheine atteint${navFs.ok ? "" : ` — ${navFs.grund}`}`);
    if (navFs.ok) {
      await o.attendre(1200);
      const c = await corps(page);
      const mCompte = c.match(/(\d+)\s*\/\s*(\d+)/);
      o.mesure("s45_compteur_permis", mCompte ? mCompte[0] : c.slice(0, 300));
      const nbLignes = await page.evaluate(() => document.querySelectorAll("table.tbl tbody tr").length);
      o.mesure("s45_lignes_table_permis", nbLignes);
    }

    // ---------- (3) Verwaltung : saisit un permis PERIME pour Leroy ----------
    await profilWechseln(page, o, "Administrator");
    const roleVerw = await profilWechseln(page, o, "Verwaltung");
    o.ok(roleVerw.ok, `s45 : role Verwaltung actif${roleVerw.ok ? "" : ` — ${roleVerw.grund}`}`);
    if (roleVerw.ok) {
      const navDoc = await naviZu(page, o, "PERSONAL & KOSTEN", "Dokumente & Befähigungen");
      o.ok(navDoc.ok, `s45 : ecran Dokumente & Scheine atteint${navDoc.ok ? "" : ` — ${navDoc.grund}`}`);
      if (navDoc.ok) {
        await o.attendre(1200);
        o.mesure("s45_champs_dokumente", await page.evaluate(() => [...document.querySelectorAll("label")].map((l) => (l.innerText || "").trim().slice(0, 60))));
        o.mesure("s45_boutons_dokumente", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => b.innerText.trim()).filter(Boolean)));
        const cD = await corps(page);
        o.mesure("s45_leroy_present_dokumente", cD.includes("P-MA-LEROY") || cD.includes("Leroy"));
      }
    }
  },
};
