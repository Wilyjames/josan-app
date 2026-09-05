// ============================================================
//  05.09.2026 — S43, acte central : sur la ligne de Journal de l'Ausgabe
//  (2 unites P-ART-ROTLICHT a P-MA-KOWALSKI sur P-S41-BAHNHOF-NORD), clic
//  sur « 💥 Schaden » pour UNE unite (rendu defekt, ne repart pas en
//  Ausgabe) et sur « ✖ Verlust » pour L'AUTRE (sort de l'inventaire,
//  valeur catalogue). Puis relecture independante du Bestand/Zustand.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { profilWechseln } from "./_s41-42-voie3-gemeinsam.mjs";

const corps = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));

async function frapperInputVisible(page, o, matcherFn, texte) {
  const pos = await page.evaluate((fnSrc) => {
    // eslint-disable-next-line no-eval
    const matcher = eval(fnSrc);
    const el = matcher();
    if (!el) return null;
    el.scrollIntoView({ block: "center" });
    el.focus();
    const r = el.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  }, matcherFn);
  if (!pos) return false;
  await page.mouse.click(pos.x, pos.y);
  await o.attendre(150);
  await page.keyboard.type(texte, { delay: 30 });
  return true;
}

export const probe = {
  nom: "s43-schaden-verlust-voie3",
  braucht: "sitzung",
  origine: "SZENARIEN-100-TERRAIN.md S43 — remise defekt (Schaden) et declaration de Verlust",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `s43 : session connectee${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "s43 : Administrator actif au depart");
    const roleMat = await profilWechseln(page, o, "Material");
    o.ok(roleMat.ok, `s43 : role Material actif${roleMat.ok ? "" : ` — ${roleMat.grund}`}`);
    if (!roleMat.ok) return;
    const navQr = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr.ok, `s43 : Material-QR atteint${navQr.ok ? "" : ` — ${navQr.grund}`}`);
    await o.attendre(1200);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Journal/i.test(x.innerText || "")); if (b) b.click(); });
    await o.attendre(1200);
    const journalAvant = await corps(page);
    o.mesure("s43_journal_avant", journalAvant.slice(journalAvant.indexOf("JOURNAL"), journalAvant.indexOf("JOURNAL") + 500));

    // ---------- (1) SCHADEN sur la ligne d'Ausgabe P-ART-ROTLICHT/Kowalski ----------
    const clicSchaden = await page.evaluate(() => {
      const ligne = [...document.querySelectorAll("tr")].find((tr) => /P-ART-ROTLICHT/.test(tr.textContent || "") && /P-MA-KOWALSKI/.test(tr.textContent || ""));
      if (!ligne) return "ligne_absente";
      const btn = [...ligne.querySelectorAll("button")].find((b) => /Schaden/i.test(b.innerText || ""));
      if (!btn) return "bouton_schaden_absent : " + [...ligne.querySelectorAll("button")].map((b) => b.innerText.trim()).join(" | ");
      btn.click();
      return "clique";
    });
    o.mesure("s43_clic_schaden", clicSchaden);
    o.ok(clicSchaden === "clique", `s43 : le bouton « 💥 Schaden » se clique sur la ligne d'Ausgabe (lu: ${clicSchaden})`);
    await o.attendre(1000);
    o.mesure("s43_boutons_apres_clic_schaden", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 40)));
    o.mesure("s43_corps_sheet_schaden", (await corps(page)).slice(0, 1200));

    // Renseigne Menge=1 dans le sheet (wizard Abbrechen/Weiter — jamais un
    // bouton dont le texte contiendrait "melden" : "Abmelden" (deconnexion)
    // le contient aussi, piege mesure une premiere fois ce passage).
    const inputsSheet = await page.evaluate(() => [...document.querySelectorAll("input")]
      .filter((i) => i.offsetParent !== null)
      .map((i, idx) => ({ idx, type: i.type, value: i.value, placeholder: i.placeholder })));
    o.mesure("s43_schaden_inputs_visibles", inputsSheet);
    let mengeSchaden = false;
    if (inputsSheet.length) {
      const pos = await page.evaluate(() => {
        const i = [...document.querySelectorAll("input")].filter((x) => x.offsetParent !== null)[0];
        if (!i) return null;
        i.scrollIntoView({ block: "center" }); i.focus();
        const r = i.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      });
      if (pos) { await page.mouse.click(pos.x, pos.y); await o.attendre(150); await page.keyboard.type("1", { delay: 40 }); mengeSchaden = true; }
    }
    o.mesure("s43_schaden_menge_pose", mengeSchaden);
    await o.attendre(500);
    // Etape 1/2 du wizard : "Weiter"
    const clicWeiter1 = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Weiter" && x.offsetParent !== null); if (b && !b.disabled) { b.click(); return true; } return b ? `disabled(${b.disabled})` : "absent"; });
    o.mesure("s43_schaden_clic_weiter1", clicWeiter1);
    await o.attendre(1000);
    o.mesure("s43_schaden_corps_etape2", (await corps(page)).slice(0, 900));
    // Etape 2 (motif eventuel) puis validation finale — cherche tout bouton
    // NOMME explicitement (jamais un motif qui engloberait "Abmelden").
    const boutonsEtape2 = await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => b.innerText.trim()).filter((t) => t && t.offsetParent !== null || true));
    o.mesure("s43_schaden_boutons_etape2", boutonsEtape2);
    const inputsEtape2 = await page.evaluate(() => [...document.querySelectorAll("input,textarea")]
      .filter((i) => i.offsetParent !== null).map((i) => ({ type: i.tagName, placeholder: i.placeholder, value: i.value })));
    o.mesure("s43_schaden_inputs_etape2", inputsEtape2);
    if (inputsEtape2.length) {
      const pos2 = await page.evaluate(() => {
        const i = [...document.querySelectorAll("input,textarea")].filter((x) => x.offsetParent !== null)[0];
        if (!i) return null;
        i.scrollIntoView({ block: "center" }); i.focus();
        const r = i.getBoundingClientRect();
        return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      });
      if (pos2) { await page.mouse.click(pos2.x, pos2.y); await o.attendre(150); await page.keyboard.type("Glas zerbrochen (P-KETTE-TEST-S43)", { delay: 20 }); }
    }
    await o.attendre(400);
    const boutonFinalSchaden = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /buchen/i.test(x.innerText || "") && x.offsetParent !== null);
      return b ? { trouve: b.innerText.trim(), disabled: b.disabled } : null;
    });
    o.mesure("s43_schaden_bouton_final_candidat", boutonFinalSchaden);
    if (boutonFinalSchaden && !boutonFinalSchaden.disabled) {
      await page.evaluate((txt) => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === txt); if (b) b.click(); }, boutonFinalSchaden.trouve);
      await o.attendre(1500);
    }
    const corpsApresSchaden = await corps(page);
    o.mesure("s43_corps_apres_valider_schaden", corpsApresSchaden.slice(0, 700));

    // ---------- (2) VERLUST sur la meme ligne (ou la ligne restante) ----------
    await naviZu(page, o, "PLANUNG", "Material");
    await o.attendre(600);
    const navQr2 = await naviZu(page, o, "PLANUNG", "Material-QR");
    o.ok(navQr2.ok, `s43 : retour sur Material-QR${navQr2.ok ? "" : ` — ${navQr2.grund}`}`);
    await o.attendre(1000);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Journal/i.test(x.innerText || "")); if (b) b.click(); });
    await o.attendre(1200);
    const journalApresSchaden = await corps(page);
    const iJ = journalApresSchaden.indexOf("JOURNAL");
    o.mesure("s43_journal_apres_schaden", iJ >= 0 ? journalApresSchaden.slice(iJ, iJ + 700) : journalApresSchaden.slice(0, 700));

    const clicVerlust = await page.evaluate(() => {
      const ligne = [...document.querySelectorAll("tr")].find((tr) => /P-ART-ROTLICHT/.test(tr.textContent || "") && /P-MA-KOWALSKI/.test(tr.textContent || ""));
      if (!ligne) return "ligne_absente";
      const btn = [...ligne.querySelectorAll("button")].find((b) => /Verlust/i.test(b.innerText || ""));
      if (!btn) return "bouton_verlust_absent : " + [...ligne.querySelectorAll("button")].map((b) => b.innerText.trim()).join(" | ");
      btn.click();
      return "clique";
    });
    o.mesure("s43_clic_verlust", clicVerlust);
    o.ok(clicVerlust === "clique", `s43 : le bouton « ✖ Verlust » se clique sur la ligne d'Ausgabe (lu: ${clicVerlust})`);
    await o.attendre(1000);
    o.mesure("s43_boutons_apres_clic_verlust", await page.evaluate(() => [...document.querySelectorAll("button")].map((b) => (b.innerText || "").trim()).filter(Boolean).slice(0, 40)));
    o.mesure("s43_corps_sheet_verlust", (await corps(page)).slice(0, 1200));

    const inputsSheetV = await page.evaluate(() => [...document.querySelectorAll("input")]
      .filter((i) => i.offsetParent !== null).map((i) => ({ type: i.type, placeholder: i.placeholder })));
    o.mesure("s43_verlust_inputs_visibles", inputsSheetV);
    let mengeVerlust = false;
    if (inputsSheetV.length) {
      const pos = await page.evaluate(() => {
        const i = [...document.querySelectorAll("input")].filter((x) => x.offsetParent !== null)[0];
        if (!i) return null; i.scrollIntoView({ block: "center" }); i.focus();
        const r = i.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      });
      if (pos) { await page.mouse.click(pos.x, pos.y); await o.attendre(150); await page.keyboard.type("1", { delay: 40 }); mengeVerlust = true; }
    }
    o.mesure("s43_verlust_menge_pose", mengeVerlust);
    await o.attendre(500);
    const clicWeiterV1 = await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "Weiter" && x.offsetParent !== null); if (b && !b.disabled) { b.click(); return true; } return b ? `disabled(${b.disabled})` : "absent"; });
    o.mesure("s43_verlust_clic_weiter1", clicWeiterV1);
    await o.attendre(1000);
    o.mesure("s43_verlust_corps_etape2", (await corps(page)).slice(0, 900));
    const inputsEtape2V = await page.evaluate(() => [...document.querySelectorAll("input,textarea")]
      .filter((i) => i.offsetParent !== null).map((i) => ({ type: i.tagName, placeholder: i.placeholder })));
    o.mesure("s43_verlust_inputs_etape2", inputsEtape2V);
    if (inputsEtape2V.length) {
      const pos2 = await page.evaluate(() => {
        const i = [...document.querySelectorAll("input,textarea")].filter((x) => x.offsetParent !== null)[0];
        if (!i) return null; i.scrollIntoView({ block: "center" }); i.focus();
        const r = i.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      });
      if (pos2) { await page.mouse.click(pos2.x, pos2.y); await o.attendre(150); await page.keyboard.type("Zwischen zwei Schwellen gefallen (P-KETTE-TEST-S43)", { delay: 20 }); }
    }
    await o.attendre(400);
    const boutonFinalVerlust = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")].find((x) => /buchen/i.test(x.innerText || "") && x.offsetParent !== null);
      return b ? { trouve: b.innerText.trim(), disabled: b.disabled } : null;
    });
    o.mesure("s43_verlust_bouton_final_candidat", boutonFinalVerlust);
    if (boutonFinalVerlust && !boutonFinalVerlust.disabled) {
      await page.evaluate((txt) => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === txt); if (b) b.click(); }, boutonFinalVerlust.trouve);
      await o.attendre(1500);
    }
    const corpsApresVerlust = await corps(page);
    o.mesure("s43_corps_apres_valider_verlust", corpsApresVerlust.slice(0, 700));

    // ---------- Relecture INDEPENDANTE finale du Bestand/Zustand ----------
    await naviZu(page, o, "PLANUNG", "Material");
    await o.attendre(800);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Bestand & Radar/i.test(x.innerText || "")); if (b) b.click(); });
    await o.attendre(1200);
    const cBestand = await corps(page);
    const iB = cBestand.indexOf("P-ART-ROTLICHT");
    o.mesure("s43_bestand_radar_final", iB >= 0 ? cBestand.slice(iB, iB + 200) : "ABSENT");

    const navQr3 = await naviZu(page, o, "PLANUNG", "Material-QR");
    await o.attendre(1000);
    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => (x.innerText || "").trim() === "📦 Artikel"); if (b) b.click(); });
    await o.attendre(1200);
    const cArtikel = await corps(page);
    const iA = cArtikel.indexOf("P-ART-ROTLICHT");
    o.mesure("s43_material_qr_artikel_final", iA >= 0 ? cArtikel.slice(iA, iA + 200) : "ABSENT");

    await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => /Journal/i.test(x.innerText || "")); if (b) b.click(); });
    await o.attendre(1200);
    const cJournalFinal = await corps(page);
    const iJF = cJournalFinal.indexOf("JOURNAL");
    o.mesure("s43_journal_final", iJF >= 0 ? cJournalFinal.slice(iJF, iJF + 900) : cJournalFinal.slice(0, 900));
  },
};
