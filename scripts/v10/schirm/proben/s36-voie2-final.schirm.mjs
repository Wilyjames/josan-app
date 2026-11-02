import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

export async function profilWechseln(page, o, roleLabel) {
  const bascule = await klickText(page, "Profil wechseln");
  if (!bascule) return { ok: false, grund: "bouton absent" };
  await o.attendre(1200);
  const clic = await klickText(page, roleLabel);
  if (!clic) return { ok: false, grund: `tuile « ${roleLabel} » absente` };
  await o.attendre(1500);
  return { ok: true };
}

async function setNativ(page, handle, valeur) {
  await page.evaluate((el, v) => {
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    setter.call(el, v);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  }, handle, valeur);
}

export const probe = {
  nom: "s36-voie2-final",
  braucht: "sitzung",
  origine: "S36 — depot bureau Adem Kılıç, selection par index (contournement unicode), + decision",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, "session connectee");
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "Administrator actif");

    // Existe-t-il deja un Antrag Kılıç (tentative precedente reussie) ?
    const nav0 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    o.ok(nav0.ok, "Anträge atteint (verif initiale)");
    let dejaLa = false;
    if (nav0.ok) {
      await o.attendre(1200);
      const rows = await page.evaluate(() => [...document.querySelectorAll(".antrag-row")].map((r) => (r.innerText || "").replace(/\s+/g, " ")));
      dejaLa = rows.some((t) => /K.l.[cç]|Kilic/i.test(t) && /05\.10|09\.10|2026-10/.test(t));
      o.mesure("s36_deja_dépose_avant", { dejaLa, echantillon: rows.filter((t) => /K/.test(t)).slice(0, 5) });
    }

    if (!dejaLa) {
      const rV = await profilWechseln(page, o, "Verwaltung");
      o.ok(rV.ok, `rôle Verwaltung actif${rV.ok ? "" : ` — ${rV.grund}`}`);
      const nav1 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
      if (nav1.ok) {
        await o.attendre(1000);
        const ouvrir = await klickText(page, "Abwesenheit erfassen");
        o.ok(!!ouvrir, "« ☎ Abwesenheit erfassen » se clique");
        await o.attendre(800);
        // Sélection par INDEX d'option (contourne toute divergence unicode
        // de forme normalisée entre le fichier source et le DOM rendu).
        const selMitarbeiter = await page.$(".tel-form select");
        const indexOptions = await page.evaluate((sel) => [...sel.options].map((o2, i) => ({ i, t: o2.textContent })), selMitarbeiter);
        const idxKilic = indexOptions.find((x) => /Adem/i.test(x.t));
        o.mesure("s36_option_adem_trouvee", idxKilic || null);
        if (idxKilic) {
          await page.evaluate((sel, i) => { sel.selectedIndex = i; sel.dispatchEvent(new Event("change", { bubbles: true })); }, selMitarbeiter, idxKilic.i);
        }
        await o.attendre(300);
        const selects = await page.$$(".tel-form select");
        if (selects[1]) await setNativ(page, selects[1], "urlaub");
        await o.attendre(300);
        const dates = await page.$$(".tel-form input[type=date]");
        if (dates[0]) await setNativ(page, dates[0], "2026-10-05");
        if (dates[1]) await setNativ(page, dates[1], "2026-10-09");
        await o.attendre(300);
        const notizInput = await page.$(".tel-notiz input");
        if (notizInput) await setNativ(page, notizInput, "S36 — test terrain voie2 (concurrence non littérale)");
        await o.attendre(400);
        const clic = await klickText(page, "Erfassen");
        o.ok(!!clic, "« ☎ Erfassen » se clique");
        await o.attendre(1500);
        const corps = await page.evaluate(() => (document.querySelector("main.main") || document.body).innerText.replace(/\s+/g, " "));
        o.mesure("s36_corps_apres_erfassen", corps.slice(0, 600));
      }
    }

    // Décision, sous Administrator.
    const rA = await profilWechseln(page, o, "Administrator");
    const nav2 = await naviZu(page, o, "KOMMUNIKATION", "Anträge");
    if (nav2.ok) {
      await o.attendre(1200);
      const trouverLigne = async () => {
        const rows = await page.$$(".antrag-row");
        for (const r of rows) {
          const txt = await page.evaluate((el) => el.innerText || "", r);
          if (/Adem|K.l.[cç]/i.test(txt) && /05\.10|2026-10-05/.test(txt)) return { handle: r, texte: txt.replace(/\s+/g, " ") };
        }
        return null;
      };
      const l1 = await trouverLigne();
      o.mesure("s36_ligne_avant_decision", l1 ? l1.texte.slice(0, 400) : null);
      if (l1) {
        await page.evaluate((el) => { const b = [...el.querySelectorAll("button")].find((x) => /in Prüfung/i.test(x.innerText || "")); if (b) b.click(); }, l1.handle);
        await o.attendre(1200);
      }
      const l2 = await trouverLigne();
      if (l2) {
        await page.evaluate((el) => { const b = [...el.querySelectorAll("button")].find((x) => /genehmigen/i.test(x.innerText || "")); if (b) b.click(); }, l2.handle);
        await o.attendre(1500);
      }
      const l3 = await trouverLigne();
      o.mesure("s36_ligne_apres_decision", l3 ? l3.texte.slice(0, 400) : null);
      // Double-clic tardif (bord 2) : re-genehmigen sur une ligne déjà décidée.
      if (l3) {
        const aBoutonGenehmigenEncore = await page.evaluate((el) => [...el.querySelectorAll("button")].some((b) => /^genehmigen$/i.test((b.innerText || "").trim())), l3.handle);
        o.mesure("s36_bouton_genehmigen_encore_present_apres_decision", aBoutonGenehmigenEncore);
      }
    }

    // Konto Kılıç après décision (genommen a-t-il bougé de 5, une seule fois ?).
    const navU = await naviZu(page, o, "PERSONAL & KOSTEN", "Urlaub");
    if (navU.ok) {
      await o.attendre(1200);
      const ligneK = await page.evaluate(() => {
        const rows = [...document.querySelectorAll("table.tbl tbody tr")];
        const r = rows.find((tr) => /Adem K/i.test(tr.innerText || ""));
        return r ? (r.innerText || "").replace(/\s+/g, " ") : null;
      });
      o.mesure("s36_konto_kilic_apres", ligneK);
    }

    // Unterkunft — inchangé (le lit reste), lu tel quel.
    const rU = await profilWechseln(page, o, "Unterkunft");
    if (rU.ok) {
      const navUk = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
      if (navUk.ok) {
        await o.attendre(1200);
        const corps = await page.evaluate(() => (document.querySelector("main.main") || document.body).innerText.replace(/\s+/g, " "));
        o.mesure("s36_unterkunft_corps", corps.slice(0, 500));
      }
    }
  },
};
