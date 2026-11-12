// SIM5-2026-10-21 · TRAIN QM (reprise) · lecture de la Baustellen-Checkliste
// (ajout de le propriétaire) sur une Baustelle KW45, sous p-rolle-qm. Lecture seule :
// aucun clic d ecriture. But : voir l etat reel (abgleich, auftrag, teil A/B,
// personal, offen, versions, boutons presents) avant toute decision d ecrire.
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { hausInDerSeite } from "./aides.mjs";

const cklLire = (page) => page.evaluate(() => {
  const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const q = (a) => document.querySelector(`[data-anker="${a}"]`);
  const ab = q("checkliste.abgleich");
  const abChip = ab && ab.querySelector(".ckl-zeile > .wchip");
  const au = q("checkliste.auftrag");
  const auChip = au && au.querySelector(".ckl-zeile .wchip");
  return {
    schirm: !!q("checkliste.schirm"),
    leer: T(q("checkliste.leer")) || null,
    abgleich: ab ? { pastille: T(abChip), akte: T(ab.querySelector(".ckl-akte")) || null, akte_anlegen_bouton: !!q("checkliste.akte-anlegen") } : null,
    auftrag: au ? { pastille: T(auChip), hinweis: T(au.querySelector(":scope > .ckl-hinweis")) } : null,
    personal_lignes: q("checkliste.personal") ? [...q("checkliste.personal").querySelectorAll("tbody tr")].length : null,
    offen_pflicht: q("checkliste.offen") ? q("checkliste.offen").querySelectorAll("li.ckl-pflicht").length : null,
    offen_total_affiche: q("checkliste.offen") ? q("checkliste.offen").querySelectorAll("ul.ckl-liste > li").length : null,
    alle_anzeigen_bouton: !!q("checkliste.alle-anzeigen"),
    alle_anzeigen_texte: T(q("checkliste.alle-anzeigen")) || null,
    versions_count: q("checkliste.versionen") ? q("checkliste.versionen").querySelectorAll('[data-anker="checkliste.version-oeffnen"]').length : null,
    versions_zone_texte: T(q("checkliste.versionen")) ? T(q("checkliste.versionen")).slice(0, 120) : null,
    aktionen_zone_presente: !!q("checkliste.aktionen"),
    entwurf_speichern_bouton: !!q("checkliste.entwurf-speichern"),
    entwurf_speichern_texte: T(q("checkliste.entwurf-speichern")) || null,
    ok_boxes_count: document.querySelectorAll(".ckl-box").length,
    ok_boxes_ont_onclick_ou_input: [...document.querySelectorAll(".ckl-box")].some(b => b.tagName === "INPUT" || b.onclick || b.getAttribute("role") !== "img"),
  };
});

(async () => {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  let c;
  const resultats = {};
  try {
    c = await ouvrirCompte(browser, "p-rolle-qm", { pfad: "/postfach" });
    let h = await c.page.evaluate(hausInDerSeite);
    let deadline = Date.now() + 60000;
    while (!h.haus && !h.formular && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    await c.page.waitForTimeout(500);

    const champ = c.page.locator('input[placeholder*="Baustelle"]').first();
    await champ.fill("KUNDE-MUSTER");
    await c.page.waitForTimeout(800);

    // La Baustelle "A" est auto-selectionnee par le select natif (premiere trouvee).
    const select = c.page.locator('select, [role="combobox"]').filter({ hasText: "" }).first();
    resultats.baustelle_selectionnee = await c.page.locator("body").innerText().then(t => (t.match(/Musterstadt [ABC][^·]*·[^·]*·[^\n]*/) || [null])[0]);

    const akteBtn = c.page.locator('[data-anker="bau-postfach.akte"]');
    resultats.akte_bouton_disabled = await akteBtn.isDisabled().catch(() => null);
    await akteBtn.click();
    await c.page.waitForTimeout(1500);
    resultats.apres_clic_akte_url_ou_voile = await c.page.locator('[data-anker="akte.schirm"]').count();

    const cklBtn = c.page.locator('[data-anker="akte.checkliste-oeffnen"]');
    resultats.checkliste_oeffnen_bouton_present = await cklBtn.count();
    await cklBtn.click();
    await c.page.waitForTimeout(1500);

    resultats.lecture_1 = await cklLire(c.page);

    // Persistance par rechargement complet
    await c.page.reload({ waitUntil: "load" });
    await c.page.waitForTimeout(2000);
    h = await c.page.evaluate(hausInDerSeite);
    deadline = Date.now() + 30000;
    while (!h.haus && Date.now() < deadline) { await c.page.waitForTimeout(1000); h = await c.page.evaluate(hausInDerSeite); }
    resultats.apres_reload_checkliste_visible_directement = await c.page.locator('[data-anker="checkliste.schirm"]').count();

    console.log(JSON.stringify(resultats, null, 2));
  } finally {
    if (c) await fermerCompte(c).catch(() => {});
    await browser.close().catch(() => {});
  }
})().catch((e) => { console.error("ERREUR:", e.message); process.exit(1); });
