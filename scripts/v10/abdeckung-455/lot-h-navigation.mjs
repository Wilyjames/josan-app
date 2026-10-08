// WORTLAUT 455, LOT H : les six recettes de la navigation (nav-r1 à r3) et du fil d'Ariane (faden-r1 à r3),
// jouées en LOCAL (?dev=dispo). Les clics sont de VRAIS clics de souris (activation de l'utilisateur) :
// un clic JS sans activation trompe le bouton Retour (mémoire « navigation 407 »).
import { starten, profilWaehlen, vue, warte, ankerDa, lies, toasts, toastDa, spielen, BASE } from "./lot-h-lib.mjs";

const tally = {};
const { browser, page } = await starten();
await page.evaluateOnNewDocument(() => {
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async (t) => { window.__kopiert = String(t); } } });
});
const pfad = () => new URL(page.url()).pathname;
const echt = async (sel, nth = 0) => {
  const hs = await page.$$(sel);
  const h = hs[nth]; if (!h) return false;
  await h.evaluate((e) => e.scrollIntoView({ block: "center" }));
  await h.click(); return true;
};
const menu = async (id) => {
  // le groupe du menu peut être replié : on ouvre sa tête si l entrée n a pas de boîte
  const ok = await page.evaluate((v) => {
    const b = document.querySelector(`.side-grp-items [data-view="${v}"]`); if (!b) return false;
    if (b.getClientRects().length === 0) { const h = b.closest(".side-grp")?.querySelector(".side-grp-h"); h && h.click(); }
    return true;
  }, id);
  if (!ok) return false;
  await warte(300);
  await echt(`.side-grp-items [data-view="${id}"]`);
  await warte(900);
  return true;
};
const titel = async () => (await lies(page, "schale-schirm-titel")).text || "";
const faden = async () => (await lies(page, "nav.faden")).text || "";
try {
  await profilWaehlen(page, "Administrator");
  await menu("plan");
  const planPfad = pfad();
  await echt(".wm-card", 0); await warte(1200);
  const kastenPfad = pfad();
  const t1 = await titel();
  await menu("lage");
  const lagePfad = pfad();
  const t2 = await titel();
  await page.goBack(); await warte(1200);
  const zurueck1 = pfad(); const kastenAuf1 = await ankerDa(page, "nav.faden-woche", 1500);
  const f1 = await faden();
  await page.goBack(); await warte(1200);
  const zurueck2 = pfad(); const faden2 = await faden();
  const imApp = new URL(page.url()).origin === BASE;

  await spielen("navigation", "nav-r1", "master", async () => {
    const lu = { wochenplan: planPfad, kasten: kastenPfad, lage: lagePfad, titel_kasten: t1, titel_lage: t2, retour1: { pfad: zurueck1, kasten_offen: kastenAuf1, faden: f1 }, retour2: { pfad: zurueck2, faden: faden2 }, app_nicht_verlassen: imApp };
    const ok = /^\/plan\/kw\d+-\d{4}$/.test(planPfad) && /^\/plan\/kw\d+-\d{4}\/kasten-\d+$/.test(kastenPfad) && lagePfad === "/lage"
      && zurueck1 === kastenPfad && kastenAuf1 && zurueck2 === planPfad && imApp;
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "l adresse ou le Retour ne suit pas le chemin attendu" };
  }, tally);

  // ===== faden-r1 / r2 : un Kasten ouvert =====
  await profilWaehlen(page, "Administrator");
  await menu("plan");
  const fadenWoche0 = await faden();
  await echt(".wm-card", 0); await warte(1200);
  const kPfad = pfad();
  const fadenK = await page.evaluate(() => {
    const f = document.querySelector('[data-anker="nav.faden"]');
    const teile = [...f.querySelectorAll("li, .nav-faden-teil, [aria-current], button, span")].map((e) => e.textContent.trim()).filter(Boolean);
    const cur = f.querySelector('[aria-current="page"]');
    return { text: f.textContent.replace(/\s+/g, " "), cur: cur ? cur.textContent.trim() : null, cur_klickbar: cur ? (cur.tagName === "BUTTON" || cur.tagName === "A" || !!cur.closest("button,a")) : null, teile: teile.length };
  });
  await spielen("navigation", "faden-r1", "master", async () => {
    const lu = { faden: fadenK.text, letztes_stueck: fadenK.cur, aria_current_klickbar: fadenK.cur_klickbar, pfad: kPfad };
    const ok = /PLANUNG\s*›\s*Wochenplan\s*›\s*KW\s*\d+\s*›\s*\S/.test(fadenK.text) && fadenK.cur && fadenK.cur_klickbar === false;
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le fil ne lit pas « PLANUNG › Wochenplan › KW n › Baustelle » avec un dernier morceau aria-current non cliquable" };
  }, tally);

  await spielen("navigation", "faden-r2", "master", async () => {
    const vorher = kPfad;
    await echt('[data-anker="nav.faden-woche"]'); await warte(1000);
    const nach = pfad(); const f = await faden();
    const lu = { pfad_vorher: vorher, pfad_nachher: nach, faden: f, kasten_zu: !(await ankerDa(page, "nav.faden-woche", 500)) };
    const ok = /\/kasten-\d+$/.test(vorher) && !/kasten-/.test(nach) && /PLANUNG\s*›\s*Wochenplan\s*›\s*KW\s*\d+$/.test(f.replace(/☆.*$/, "").replace(/\s+/g, " ").trim().replace(/^‹[^P]*/, ""));
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "toucher la semaine du fil ne referme pas le Kasten ou ne lit pas « PLANUNG › Wochenplan › KW n »" };
  }, tally);

  // ===== faden-r3 : 375 px =====
  await page.setViewport({ width: 375, height: 812 });
  await profilWaehlen(page, "Administrator", BASE + kPfad + "?dev=dispo");
  await warte(1800);
  const zur = await page.evaluate(() => {
    const e = document.querySelector('[data-anker="nav.faden-zurueck"]');
    if (!e) return null; const r = e.getBoundingClientRect();
    return { text: e.textContent.replace(/\s+/g, " ").trim(), hoehe: Math.round(r.height), sichtbar: r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden",
      andere_sichtbar: [...document.querySelectorAll('[data-anker="nav.faden-gruppe"],[data-anker="nav.faden-schirm"],[data-anker="nav.faden-woche"]')].filter((x) => x.getBoundingClientRect().width > 0 && getComputedStyle(x).display !== "none").length };
  });
  const pfad375 = pfad();
  if (zur && zur.sichtbar) { await echt('[data-anker="nav.faden-zurueck"]'); await warte(1000); }
  await spielen("navigation", "faden-r3", "master", async () => {
    const lu = { zurueck: zur, pfad_vorher: pfad375, pfad_nachher: pfad(), viewport: 375 };
    if (!zur) return { statut: "FAIL", lu, grund: "nav.faden-zurueck n existe pas à 375 px" };
    const ok = zur.sichtbar && zur.hoehe >= 44 && /^‹\s*KW\s*\d+/.test(zur.text) && /kasten-/.test(pfad375) && !/kasten-/.test(pfad());
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "au téléphone le seul parent « ‹ KW n » n est pas visible à 44 px ou ne referme pas le Kasten" };
  }, tally);
  await page.setViewport({ width: 1280, height: 900 });

  // ===== nav-r2 : rechargement, puis une adresse n est pas un droit =====
  await profilWaehlen(page, "Administrator");
  await menu("plan");
  await echt(".wm-card", 0); await warte(1200);
  const adr = new URL(page.url()).pathname;
  await page.reload({ waitUntil: "domcontentloaded" });
  // le rechargement redonne la page de choix de profil du harnais : on rechoisit
  await page.waitForSelector(".pw-tile, [data-view]", { timeout: 60000 }).catch(() => {});
  if (await page.$(".pw-tile")) {
    await page.evaluate(() => { const t = [...document.querySelectorAll(".pw-tile")].find((e) => (e.querySelector(".pw-role")?.textContent || "").trim() === "Administrator"); t && t.click(); });
    await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
  }
  await warte(1800);
  const nachReload = { pfad: pfad(), kasten_offen: await ankerDa(page, "nav.faden-woche", 6000) };
  // autre profil, adresse d un écran qu il n a pas (le Wochenplan est ouvert à TOUS les profils : 15 sur 15 le portent)
  const fremdAdr = "/unterkunft";
  let fremd = null;
  {
    const pr = "Materialwirtschaft";
    await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} });
    await page.goto(BASE + fremdAdr + "?dev=dispo", { waitUntil: "domcontentloaded" });
    await page.waitForSelector(".pw-tile", { timeout: 60000 }).catch(() => {});
    await page.evaluate((n) => { const t = [...document.querySelectorAll(".pw-tile")].find((e) => (e.querySelector(".pw-role")?.textContent || "").trim() === n); t && t.click(); }, pr);
    await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
    const avisDa = await toastDa(page, "nicht freigegeben", 8000);
    const tt0 = avisDa ? [avisDa] : await toasts(page);
    fremd = { profil: pr, hatScreen: await page.evaluate(() => !!document.querySelector('.side-grp-items [data-view="unterkunft"]')), pfad: pfad(), titel: await titel(), toasts: tt0, kasten_offen: false };
    // le Verlauf : un Administrator le lit dans la même séance
    await page.evaluate(() => { const k = document.querySelector(".side-wechsel"); k && k.click(); });
    await page.waitForSelector(".pw-tile", { timeout: 20000 }).catch(() => {});
    await page.evaluate(() => { const t = [...document.querySelectorAll(".pw-tile")].find((e) => (e.querySelector(".pw-role")?.textContent || "").trim() === "Administrator"); t && t.click(); });
    await page.waitForSelector("[data-view]", { timeout: 30000 }).catch(() => {});
    await warte(1200);
    await menu("verlauf"); await warte(1500);
    fremd.verlauf = await page.evaluate(() => /Zugriff verweigert|zugriff_verweigert/.test(document.querySelector(".content") ? document.querySelector(".content").textContent : ""));
  }
  await spielen("navigation", "nav-r2", "master", async () => {
    const lu = { adresse: adr, nach_reload: nachReload, anderes_profil: { profil: fremd.profil, adresse_demandee: fremdAdr, ecran_dans_son_menu: fremd.hatScreen, pfad: fremd.pfad, titel: fremd.titel, avis: fremd.toasts.map((t) => t.text), verlauf_zugriff_verweigert: fremd.verlauf },
      bemerkung: "le Wochenplan est ouvert aux 15 profils (DISPO_ALLOW) : le témoin de la recette est joué avec l écran Unterkunft, que Materialwirtschaft n a pas" };
    if (!nachReload.kasten_offen || nachReload.pfad !== adr) return { statut: "FAIL", lu, grund: "le rechargement ne rouvre pas le même Kasten à la même adresse" };
    const avis = fremd.toasts.some((t) => /nicht freigegeben/.test(t.text));
    if (/unterkunft/.test(fremd.pfad)) return { statut: "FAIL", lu, grund: "une adresse a ouvert l écran sous un profil qui n a pas le droit" };
    if (!avis) return { statut: "FAIL", lu, grund: "l écran d arrivée reste mais aucun avis ne nomme l écran et le profil" };
    return fremd.verlauf ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le refus n est pas porté au Verlauf (zugriff_verweigert)" };
  }, tally);

  // ===== nav-r3 : Link kopieren depuis un dossier =====
  await profilWaehlen(page, "Einsatzleitung");
  await menu("plan");
  for (let i = 0; i < 20 && !(await page.$('[data-anker="josan-warum"]')); i++) await warte(500);
  const warum = !!(await page.$('[data-anker="josan-warum"]'));
  let dossierKnopf = false;
  if (warum) {
    await echt('[data-anker="josan-warum"]'); await warte(600);
    dossierKnopf = !!(await page.$('[data-anker="josan-dossier"]'));
    if (dossierKnopf) { await echt('[data-anker="josan-dossier"]'); await warte(1500); }
  }
  const dossierDa = await ankerDa(page, "dossier.tor", 4000);
  const dossierPfad = pfad();
  await echt(dossierDa ? '[data-anker="dossier.link-kopieren"]' : '[data-anker="nav.link-kopieren"]'); await warte(700);
  const kopiert = await page.evaluate(() => window.__kopiert || null);
  const toastKop = (await toasts(page)).find((t) => /Link kopiert/.test(t.text));
  await spielen("navigation", "nav-r3", "master", async () => {
    const lu = { dossier_offen: dossierDa, adresse_im_browser: dossierPfad, kopiert_endet_mit: kopiert ? "/" + kopiert.split("/").slice(-1)[0] : null, avis: toastKop && toastKop.text };
    if (!warum || !dossierKnopf || !dossierDa) return { statut: "BLOCKED", lu, grund: "aucun dossier de décision ne s ouvre depuis la bande (« Warum? ») dans ce monde" };
    const ok = !!toastKop && kopiert && /\/dossier-[0-9a-z]{1,8}$/.test(kopiert);
    const sansNamen = kopiert ? /^https?:\/\/[^/?#]+\/(?:[a-z0-9-]+\/)*(?:dossier-[0-9a-z]{1,8})$/.test(kopiert.replace(/\?.*$/, '')) : false; // seulement hôte et empreinte, aucun nom
    return ok && sansNamen ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le lien copié ne finit pas par /dossier-<empreinte> ou l avis « Link kopiert » manque" };
  }, tally);
} finally { console.log("TALLY", tally); await browser.close(); }
