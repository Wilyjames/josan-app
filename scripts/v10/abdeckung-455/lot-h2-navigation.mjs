// WORTLAUT 473, LOT H2 : la loupe (lupe-r1 à r3), les favoris (fav-r1, r2) et la feuille des
// raccourcis (tasten-r1, r2), jouées en LOCAL (?dev=dispo), lecture par ancre data-anker.
// Usage : LOTH_BASE=http://localhost:5251 node scripts/v10/abdeckung-455/lot-h2-navigation.mjs
import { starten, profilWaehlen, warte, ankerDa, klick, lies, spielen, toastDa } from "./lot-h-lib.mjs";

const tally = {};
const { browser, page } = await starten();
const titel = () => page.evaluate(() => (document.querySelector('[data-anker="schale-schirm-titel"]')?.textContent || "").trim());
const pfad = () => page.evaluate(() => location.pathname);
const tippen = async (txt) => { await page.focus('[data-anker="schale-suche-feld"]'); await page.keyboard.type(txt, { delay: 30 }); await warte(900); };
const treffer = () => page.evaluate(() => [...document.querySelectorAll('[data-anker^="schale-suche-treffer-"]')].map((b) => b.textContent.replace(/\s+/g, " ").trim().slice(0, 120)));
const lupeAuf = async () => { await klick(page, "schale-suche-oeffnen"); return ankerDa(page, "schale-suche-feld", 8000); };

try {
  // ================= LA LOUPE =================
  await profilWaehlen(page, "Administrator");
  await spielen("nav-lupe", "lupe-r1", "master", async () => {
    if (!(await lupeAuf())) return { statut: "FAIL", grund: "schale-suche-oeffnen n ouvre pas le champ schale-suche-feld" };
    await tippen("lohn");
    const t = await treffer();
    const ersteSchirme = t.slice(0, 3);
    const alleBildschirm = ersteSchirme.every((x) => /Bildschirm/.test(x));
    const lohnNamen = ersteSchirme.filter((x) => /Lohn/i.test(x)).length;
    await page.keyboard.press("Enter"); await warte(1500);
    const lu = { treffer_premiers: ersteSchirme, n: t.length, apres_entree: { titel: await titel(), pfad: await pfad() }, loupe_fermee: !(await lies(page, "schale-suche")).da };
    const ok = alleBildschirm && lohnNamen >= 2 && /lohn/i.test(lu.apres_entree.pfad + lu.apres_entree.titel) && lu.loupe_fermee;
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "les premières lignes ne sont pas des écrans « Bildschirm » du Lohn, ou Entrée n ouvre pas le premier" };
  }, tally);

  await spielen("nav-lupe", "lupe-r2", "master", async () => {
    const name = await page.evaluate(() => (window.__josanDemoName = null));
    void name;
    const { demoData } = await import("../../../src/lib/demoData.js");
    const ma = demoData().stammdaten.mitarbeiter.find((m) => m.name && m.name.split(" ").length >= 2);
    if (!(await lupeAuf())) return { statut: "FAIL", grund: "la loupe ne s ouvre pas" };
    const nachname = ma.name.split(" ").slice(-1)[0];
    await tippen(nachname);
    const t = await treffer();
    const i = t.findIndex((x) => /Mitarbeiter/.test(x));
    if (i < 0) return { statut: "FAIL", lu: { treffer: t.length }, grund: "aucune ligne « Mitarbeiter » pour un nom de la démo" };
    await klick(page, "schale-suche-treffer-" + i); await warte(2000);
    const p1 = await pfad(); const t1 = await titel();
    await page.reload({ waitUntil: "domcontentloaded" }); await page.waitForSelector('[data-anker="schale-schirm-titel"]', { timeout: 120000 }); await warte(2500);
    const p2 = await pfad(); const t2 = await titel();
    const sansNom = !p1.toLowerCase().includes(nachname.toLowerCase());
    const lu = { pfad_form: p1.replace(/person-[^/]+/, "person-<empreinte>"), titel: t1, nom_absent_de_l_adresse: sansNom, apres_rechargement: { meme_pfad: p1 === p2, titel: t2 } };
    const ok = /^\/bestaetigungen\/person-/.test(p1) && sansNom && p1 === p2 && /Best/i.test(t1);
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la personne ne s ouvre pas sur /bestaetigungen/person-<empreinte>, le nom passe dans l adresse, ou le rechargement perd la personne" };
  }, tally);

  await spielen("nav-lupe", "lupe-r3", "master", async () => {
    if (!(await lupeAuf())) return { statut: "FAIL", grund: "la loupe ne s ouvre pas" };
    await tippen("wer hat morgen frei");
    const zeile = await lies(page, "schale-suche-josan");
    if (!zeile.da) return { statut: "FAIL", lu: { treffer: (await treffer()).length }, grund: "la ligne schale-suche-josan n est pas offerte" };
    await klick(page, "schale-suche-josan"); await warte(2500);
    const feld = await page.evaluate(() => { const f = [...document.querySelectorAll("textarea, input")].find((e) => /wer hat morgen frei/.test(e.value || "")); return f ? f.value : null; });
    const lu = { zeile: zeile.text, titel: await titel(), pfad: await pfad(), champ_rempli: feld };
    const ok = /Josan fragen\s*:\s*wer hat morgen frei/.test(zeile.text) && /assistent/.test(lu.pfad) && feld === "wer hat morgen frei";
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la phrase ne passe pas à l écran Josan-Assistent avec son texte dans le champ" };
  }, tally);

  // ================= LES FAVORIS =================
  await profilWaehlen(page, "Einsatzleitung");
  const menueAuf = async () => { const off = await lies(page, "menue-gruppe-SMART"); if (!off.da || off.hoehe === 0) { await klick(page, "menue-oeffnen"); await warte(700); } };
  let fav1 = null;
  await spielen("nav-favoriten", "fav-r1", "einsatzleiter", async () => {
    await page.evaluate(() => document.querySelector('[data-view="plan"]')?.click()); await warte(2500);
    // un Kasten : le premier bouton qui ouvre un Kasten du Wochenplan (ancre de la maison)
    const kastenOffen = await klick(page, "planung.kasten-oeffnen");
    await warte(1500);
    const vorher = await pfad();
    if (!(await ankerDa(page, "nav.favorit", 5000))) return { statut: "FAIL", lu: { pfad: vorher }, grund: "nav.favorit absent du fil" };
    await klick(page, "nav.favorit"); await warte(800);
    await menueAuf();
    const reihenfolge = await page.evaluate(() => [...document.querySelectorAll('.side-grp[data-anker^="menue-"]')].map((e) => e.getAttribute("data-anker")).slice(0, 3));
    const f0 = await lies(page, "menue-favorit-0");
    const wpImPlan = await lies(page, "menue-eintrag-plan");
    fav1 = { pfad: vorher, titel: f0.text };
    const lu = { kasten_ouvert: kastenOffen, adresse_retenue: vorher, premiers_groupes: reihenfolge, favori_0: f0.text, entree_plan_reste: wpImPlan.da ? wpImPlan.text : null };
    const ok = reihenfolge[0] === "menue-favoriten" && /Wochenplan/.test(f0.text || "") && /KW\s*\d+\s*·\s*\S/.test(f0.text || "") && /\/kasten-\d+/.test(vorher) && wpImPlan.da && /Wochenplan/.test(wpImPlan.text);
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "menue-favoriten n est pas le premier groupe, le favori ne lit pas « Wochenplan · KW … », ou l entrée d origine a quitté PLANUNG" };
  }, tally);

  await spielen("nav-favoriten", "fav-r2", "einsatzleiter", async () => {
    if (!fav1) return { statut: "BLOCKED", grund: "fav-r1 n a retenu aucun endroit" };
    await page.evaluate(() => document.querySelector('[data-view="lage"]')?.click()); await warte(1500);
    await menueAuf();
    await klick(page, "menue-favorit-0"); await warte(2000);
    const zurueck = await pfad();
    // sept autres endroits : les écrans du menu de ce profil
    const views = await page.evaluate(() => [...new Set([...document.querySelectorAll('.side-grp-items [data-view]')].map((b) => b.getAttribute("data-view")))]);
    const gesetzt = [];
    let avis = null;
    for (const v of views) {
      if (v === "plan") continue;
      await page.evaluate((x) => document.querySelector(`.side-grp-items [data-view="${x}"]`)?.click(), v); await warte(1200);
      if (!(await ankerDa(page, "nav.favorit", 2500))) continue;
      const an = await page.evaluate(() => document.querySelector('[data-anker="nav.favorit"]').className.includes(" an"));
      if (an) continue;
      const vorN = await page.evaluate(() => document.querySelectorAll('[data-anker^="menue-favorit-"]:not([data-anker*="hoch"])').length);
      await klick(page, "nav.favorit"); await warte(500);
      const t = await toastDa(page, "Höchstens sieben Favoriten", 1500);
      const nachN = await page.evaluate(() => document.querySelectorAll('[data-anker^="menue-favorit-"]:not([data-anker*="hoch"])').length);
      gesetzt.push({ v, vorN, nachN });
      if (t) { avis = { text: t.text, vorN, nachN }; break; }
    }
    const lu = { rouvert: { pfad: zurueck === fav1.pfad }, essais: gesetzt.length, huitieme: avis };
    const ok = zurueck === fav1.pfad && avis && avis.vorN === 7 && avis.nachN === 7;
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le favori ne rouvre pas le Kasten, ou le huitième ne dit pas « Höchstens sieben Favoriten » en laissant la liste à sept" };
  }, tally);

  // ================= LA FEUILLE DES RACCOURCIS =================
  await profilWaehlen(page, "Einsatzleitung");
  await spielen("nav-tasten", "tasten-r1", "einsatzleiter", async () => {
    await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
    await page.keyboard.type("?"); await warte(800);
    const blatt = await lies(page, "nav.tasten");
    if (!blatt.da) return { statut: "FAIL", grund: "« ? » n ouvre pas nav.tasten" };
    const zeilen = await page.evaluate(() => [...document.querySelectorAll('[data-anker="nav.tasten"] .tasten-zeile')].map((z) => z.textContent.replace(/\s+/g, " ").trim()));
    const allow = await page.evaluate(() => [...new Set([...document.querySelectorAll(".side-grp-items [data-view]")].map((b) => b.getAttribute("data-view")))]);
    const gZeilen = zeilen.filter((z) => /^G[A-Z]/.test(z.replace(/\s/g, "")));
    await page.keyboard.press("Escape"); await warte(500);
    const zuNachEsc = !(await lies(page, "nav.tasten")).da;
    await page.keyboard.type("?"); await warte(600);
    await klick(page, "nav.tasten-schliessen"); await warte(500);
    const zuNachKnopf = !(await lies(page, "nav.tasten")).da;
    const ohneDatencenter = !allow.includes("datencenter") ? !zeilen.some((z) => /Datencenter/.test(z)) : true;
    const lu = { zeilen, g_zeilen: gZeilen.length, profil_hat_datencenter: allow.includes("datencenter"), escape_ferme: zuNachEsc, bouton_ferme: zuNachKnopf };
    const ok = zeilen.some((z) => /CtrlK/.test(z.replace(/\s/g, ""))) && zeilen.some((z) => /^\?/.test(z)) && ohneDatencenter && zuNachEsc && zuNachKnopf;
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la feuille ne liste pas Ctrl+K et « ? », montre un écran hors du profil, ou ne se ferme pas par Échap ou ×" };
  }, tally);

  await spielen("nav-tasten", "tasten-r2", "einsatzleiter", async () => {
    await page.evaluate(() => document.querySelector('[data-view="lage"]')?.click()); await warte(1500);
    await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
    await page.keyboard.type("g"); await page.keyboard.type("w"); await warte(2000);
    const t1 = await titel();
    await page.evaluate(() => document.querySelector('[data-view="lage"]')?.click()); await warte(1500);
    await lupeAuf();
    await page.keyboard.type("gw", { delay: 60 }); await warte(800);
    const feld = await page.evaluate(() => document.querySelector('[data-anker="schale-suche-feld"]')?.value);
    const t2 = await titel();
    await page.keyboard.press("Escape"); await warte(300);
    const lu = { apres_g_w: t1, champ: feld, titre_pendant_le_champ: t2 };
    const ok = /Wochenplan/.test(t1) && feld === "gw" && !/Wochenplan/.test(t2);
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "« G puis W » n ouvre pas le Wochenplan, ou la frappe dans le champ déclenche un saut" };
  }, tally);
} catch (e) { console.log("ABBRUCH", e.stack); }
finally { await browser.close(); console.log(JSON.stringify(tally)); }
