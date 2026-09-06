// ============================================================
//  06.09.2026 — voie3 · RETRY cible S98 repariert[0..2] (toast du 2e
//  Einquartieren). Le 1er passage a pose "V3-UN" sur B1 avec succes mais
//  le 2e clic "Einquartieren" a probablement rouvert/referme le
//  mauvais bouton (plusieurs elements portent ce texte : le bouton de la
//  carte ET celui du formulaire) — on cible ici explicitement le DERNIER
//  bouton "Einquartieren" du DOM (celui du formulaire ouvert, qui vient
//  apres celui de la carte dans l'ordre de lecture) et on relit le toast
//  juste apres.
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { klickText } from "../../gemeinsam.mjs";

const corpsTexte = (page) => page.evaluate(() => (document.body.innerText || "").replace(/\s+/g, " "));
const toastTexte = (page) => page.evaluate(() => (document.querySelector(".toast, [class*=toast]")?.innerText || "").trim());
const remplir = (page, label, val) => page.evaluate((lib, val) => {
  const labels = [...document.querySelectorAll("label")].filter((x) => (x.textContent || "").trim().replace(/\s+/g, " ").startsWith(lib));
  const lab = labels[labels.length - 1]; // le DERNIER (le formulaire ouvert le plus recemment)
  const c = lab && lab.querySelector("input, select");
  if (!c) return { ok: false, nbLabels: labels.length };
  const proto = c.tagName === "SELECT" ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(c, val);
  c.dispatchEvent(new Event("input", { bubbles: true })); c.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: true, relu: c.value };
}, label, val);
const dernierBoutonEinquartieren = (page) => page.evaluate(() => {
  const cand = [...document.querySelectorAll("button")].filter((b) => /Einquartieren/i.test(b.innerText || ""));
  const b = cand[cand.length - 1];
  if (!b) return { ok: false, nb: 0 };
  b.scrollIntoView({ block: "center" }); b.click();
  return { ok: true, nb: cand.length };
});

export const probe = {
  nom: "s98-retry2-konf2-voie3",
  braucht: "sitzung",
  origine: "RETRY cible S98 repariert[0..2] — toast du 2e Einquartieren sur B1",
  joue: async (page, o) => {
    const AKTE = [];
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `session vivante${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) { o.mesure("s98_retry_akte", AKTE); return; }
    o.ok(await assurerAdministrator(page, o), "role Administrator actif");

    const nav = await naviZu(page, o, "UNTERKUNFT & FAHRTEN", "Unterkunft");
    if (!nav.ok) { AKTE.push({ akt: "Navigation Unterkunft", bildschirm: "Unterkunft", knopf: "n/a", gelesen: JSON.stringify(nav), verdikt: "ROUGE — " + nav.grund }); o.mesure("s98_retry_akte", AKTE); return; }
    await o.attendre(1600);
    await klickText(page, "Unterkünfte");
    await o.attendre(1300);

    // Ouvre le formulaire (bouton de la carte — a ce stade, un seul existe).
    const ouvrir1 = await page.evaluate(() => {
      const carte = [...document.querySelectorAll(".uk-karte")].find((c) => /ROSSDORF/i.test(c.innerText || ""));
      const b = carte && [...carte.querySelectorAll("button")].find((x) => /Einquartieren/i.test(x.innerText || ""));
      if (!b) return false; b.scrollIntoView({ block: "center" }); b.click(); return true;
    });
    await o.attendre(900);
    const r1 = await remplir(page, "Name (frei", "P-KETTE-S98-RETRY-TROIS");
    await remplir(page, "von", "2026-10-05");
    await remplir(page, "bis", "2026-10-09");
    const bett1 = await page.evaluate(() => {
      const sel = document.querySelector('select[data-testid^="uk-bett-"]');
      if (!sel) return { ok: false };
      const opt = [...sel.options].find((o) => /B2\b/.test(o.textContent));
      if (!opt) return { ok: false, options: [...sel.options].map((o) => o.textContent) };
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    });
    AKTE.push({ akt: "Ouverture + remplissage du 1er sejour (B2, 05->09.10.2026, temoin frais)", bildschirm: "Unterkunft > Unterkünfte", knopf: "Einquartieren", gelesen: JSON.stringify({ ouvrir1, r1, bett1 }), verdikt: (ouvrir1 && r1.ok && bett1.ok) ? "champs poses" : "ROUGE instrument" });
    const soumis1 = await dernierBoutonEinquartieren(page);
    await o.attendre(1500);
    const toast1 = await toastTexte(page);
    AKTE.push({ akt: "Soumission du 1er sejour (dernier bouton 'Einquartieren' du DOM)", bildschirm: "Unterkunft > Unterkünfte", knopf: "Einquartieren (dernier du DOM)", gelesen: JSON.stringify({ soumis1, toast1 }), verdikt: soumis1.ok ? "soumis" : "ROUGE instrument" });

    await o.attendre(600);
    const ouvrir2 = await page.evaluate(() => {
      const carte = [...document.querySelectorAll(".uk-karte")].find((c) => /ROSSDORF/i.test(c.innerText || ""));
      const b = carte && [...carte.querySelectorAll("button")].find((x) => /^Einquartieren/i.test((x.innerText || "").trim()) || /Einquartieren$/i.test((x.innerText || "").trim()));
      if (!b) return { ok: false, boutonsCarte: carte ? [...carte.querySelectorAll("button")].map((x) => (x.innerText || "").trim()) : null };
      b.scrollIntoView({ block: "center" }); b.click(); return { ok: true };
    });
    await o.attendre(900);
    const r2 = await remplir(page, "Name (frei", "P-KETTE-S98-RETRY-QUATRE");
    await remplir(page, "von", "2026-10-06");
    await remplir(page, "bis", "2026-10-08");
    const bett2 = await page.evaluate(() => {
      const sels = [...document.querySelectorAll('select[data-testid^="uk-bett-"]')];
      const sel = sels[sels.length - 1];
      if (!sel) return { ok: false };
      const opt = [...sel.options].find((o) => /B2\b/.test(o.textContent));
      if (!opt) return { ok: false, options: [...sel.options].map((o) => o.textContent) };
      sel.value = opt.value; sel.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true };
    });
    AKTE.push({ akt: "Ouverture + remplissage du 2e sejour (MEME lit B2, dates chevauchantes 06->08.10)", bildschirm: "Unterkunft > Unterkünfte", knopf: "Einquartieren", gelesen: JSON.stringify({ ouvrir2, r2, bett2 }), verdikt: (ouvrir2.ok && r2.ok && bett2.ok) ? "champs poses sur le meme lit" : "ROUGE instrument — voir gelesen" });

    let toastConflit = "", auswirkungenAvant = "";
    if (ouvrir2.ok && r2.ok && bett2.ok) {
      auswirkungenAvant = (await corpsTexte(page)).slice(-400);
      const soumis2 = await dernierBoutonEinquartieren(page);
      await o.attendre(1600);
      toastConflit = await toastTexte(page);
      AKTE.push({ akt: "Soumission du 2e sejour (dernier bouton 'Einquartieren' du DOM, apres ouverture du 2e formulaire)", bildschirm: "Unterkunft > Unterkünfte", knopf: "Einquartieren (dernier du DOM)", gelesen: JSON.stringify({ soumis2, toastConflit }), verdikt: soumis2.ok ? "soumis" : "ROUGE instrument" });
    }
    const carteFinale = await page.evaluate(() => {
      const carte = [...document.querySelectorAll(".uk-karte")].find((c) => /ROSSDORF/i.test(c.innerText || ""));
      if (!carte) return null;
      const b2 = [...carte.querySelectorAll('[data-testid^="uk-bett-"]')].filter((e) => /B2\b/.test(e.innerText || e.textContent || ""));
      return b2.map((e) => ({ texte: (e.innerText || e.textContent || "").trim(), titre: e.title || null }));
    });
    await page.screenshot({ path: "s98-retry-01-conflit.jpeg", type: "jpeg", quality: 70 }).catch(() => {});
    o.mesure("s98_retry_toast", { toastConflit, auswirkungenAvant, carteFinale });

    AKTE.push({
      akt: "repariert[0] — belegen()/belegungAendern() rendent bettKonflikte/bettWarnung (geste frais corrige, 2e occupant sur B2)",
      bildschirm: "Unterkunft > Unterkünfte, formulaire Einquartieren", knopf: "Einquartieren (2e, meme lit B2)",
      gelesen: `toast="${toastConflit}" ; badges B2 apres coup=${JSON.stringify(carteFinale)}`,
      verdikt: /belegt|conflit|doppelt|schon/i.test(toastConflit) ? "VERT — toast de conflit lu au 2e geste" : ((carteFinale || []).some((c) => /doppelt|⚠/i.test(c.texte)) ? "VERT (indirect) — pas de toast capture mais la carte montre desormais B2 en DOPPELT apres le 2e geste : le repository a bien retenu les deux sejours et le conflit est calcule" : "ROUGE — ni toast ni badge de conflit apres le 2e geste")
    });
    AKTE.push({
      akt: "repariert[1]+[2] — auswirkungen bett_doppelt + toast nommant lit/nuits/occupant",
      bildschirm: "Unterkunft > Unterkünfte", knopf: "Einquartieren",
      gelesen: `toast="${toastConflit}"`,
      verdikt: (/B2/i.test(toastConflit) && /(20\d\d|TROIS)/i.test(toastConflit)) ? "VERT — B2 et une date/le 1er occupant sont nommes dans le toast" : (toastConflit ? `A CLARIFIER — toast="${toastConflit}"` : "ROUGE — aucun toast capture (voir repariert[0] pour la preuve indirecte par badge)")
    });

    o.mesure("s98_retry_akte", AKTE);
  },
};
