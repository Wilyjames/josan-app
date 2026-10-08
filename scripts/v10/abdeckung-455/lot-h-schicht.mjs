// WORTLAUT 455, LOT H : le Schicht-Detail (sd-r1 à r4) et le Nachweis-Panel (nw-r4), jouées en LOCAL
// (?dev=dispo, tuile Administrator). Les Kästen de la démo sont nommés ; un Kasten SANS nom se fait par l'écran
// (« Baustelle », un jour, « ＋ Tag »). Lecture par ANCRE data-anker. Aucun nom de la démo dans un verdict.
import { starten, profilWaehlen, vue, warte, ankerDa, klick, lies, spielen, BASE } from "./lot-h-lib.mjs";

const tally = {};
const { browser, page } = await starten();
const N = (a) => page.evaluate((s) => document.querySelectorAll(`[data-anker="${s}"]`).length, a);
const SD = '[data-anker="plan.schicht-detail"] [data-anker="schicht-detail"]';
const setzeIn = (selContainer, selFeld, w, nth = 0) => page.evaluate((c, f, w, n) => {
  const cont = document.querySelector(c); if (!cont) return false;
  const e = [...cont.querySelectorAll(f)][n]; if (!e) return false;
  const proto = e.tagName === "SELECT" ? HTMLSelectElement.prototype : e.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(proto, "value").set.call(e, w);
  e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); return true;
}, selContainer, selFeld, w, nth);
const oeffneTag = async (i = 0) => {
  await page.evaluate((i) => { const b = document.querySelectorAll('#k2-detail .k2-day [data-anker="wochenplan.zelle.zusatz.detail"]')[i]; b && b.click(); }, i);
  return ankerDa(page, "schicht-detail", 6000);
};
const schliesse = async () => { await klick(page, "schicht-detail.kopf.schliessen"); await warte(500); };
const lesenSd = () => page.evaluate((sd) => {
  const e = document.querySelector(sd); if (!e) return null;
  const t = (x) => (x ? x.textContent.replace(/\s+/g, " ").trim() : null);
  const A = (a) => e.querySelector(`[data-anker="${a}"]`);
  const b = (a) => { const x = A(a); return x ? { disabled: !!x.disabled, title: x.getAttribute("title") || "" } : null; };
  return { klasse: e.className, kopf: t(A("schicht-detail.kopf")), badges: [...e.querySelectorAll('[data-anker="schicht-detail.badges"] [data-badge]')].map((x) => x.getAttribute("data-badge")),
    hinweisZeilen: [...e.querySelectorAll('[data-anker="schicht-detail.hinweise.zeile"]')].map((z) => ({ kritisch: z.classList.contains("kritisch"), text: t(z).slice(0, 80), rot: z.querySelectorAll(".wchip.red, .chip-rot, .sd-krit").length })),
    hinzu: b("schicht-detail.hinweise.hinzufuegen"), phasec: { checkliste: b("schicht-detail.phasec.checkliste"), kontrolle: b("schicht-detail.phasec.kontrolle") },
    scrollbreite: e.scrollWidth, klientbreite: e.clientWidth,
    nachweis: (() => { const nw = A("sd-nachweis"), arbeit = A("schicht-detail.arbeit"); return { da: !!nw, nach_arbeit: !!(nw && arbeit && (arbeit.compareDocumentPosition(nw) & Node.DOCUMENT_POSITION_FOLLOWING)), team_leer: !!(nw && nw.querySelector('[data-anker="nw-team-leer"]')), team_zeilen: nw ? nw.querySelectorAll('[data-anker="nw-team-tbl"] tbody tr').length : 0 }; })() };
}, SD);
const neuesKastenOhneNamen = async () => {
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.textContent.trim() === "Baustelle" && !x.getAttribute("data-anker")); b && b.click(); });
  await warte(1300);
  await page.evaluate(() => { const b = [...document.querySelectorAll("#k2-detail button")].find((x) => x.textContent.trim() === "Mo"); b && b.click(); });
  await warte(400);
  await klick(page, "kasten.spur-T"); await warte(900);
};

try {
  // ===== sd-r2 / sd-r1 / sd-r4 sur un Kasten nommé =====
  await profilWaehlen(page, "Administrator", BASE + "/plan/kw41-2026/kasten-0?dev=dispo");
  await warte(2500);
  const nameKasten = await page.evaluate(() => (document.querySelector("#k2-detail input.k2-name") || {}).value || "");
  const offen = await oeffneTag(0);
  const sd0 = offen ? await lesenSd() : null;

  await spielen("schicht-detail", "sd-r2", "master", async () => {
    if (!offen) return { statut: "BLOCKED", lu: null, grund: "le Schicht-Detail ne s ouvre pas depuis la cellule" };
    const vorher = sd0.hinzu;
    await setzeIn(SD + ' [data-anker="schicht-detail.hinweise.neu"]', "input.inp", "Probe Wortlaut 455 : Kante sichern", 0);
    await klick(page, "schicht-detail.hinweise.neu.kritisch"); await warte(300);
    await klick(page, "schicht-detail.hinweise.hinzufuegen"); await warte(700);
    const nach = await lesenSd();
    const zeile = nach.hinweisZeilen.find((z) => /Probe Wortlaut 455/.test(z.text));
    const lu = { ohne_text: vorher, zeile: zeile && { kritisch: zeile.kritisch, pastille_rot: zeile.rot, sichtbar: /Kritisch/.test(zeile.text) } };
    if (!(vorher && vorher.disabled && /Ein Hinweis braucht einen Text\./.test(vorher.title))) return { statut: "FAIL", lu, grund: "sans texte le bouton n est pas désactivé avec son title « Ein Hinweis braucht einen Text. »" };
    if (!zeile) return { statut: "FAIL", lu, grund: "la consigne ajoutée ne paraît pas dans schicht-detail.hinweise" };
    return zeile.kritisch && /Kritisch/.test(zeile.text) ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la ligne de la consigne critique ne porte pas sa pastille rouge « Kritisch »" };
  }, tally);
  // un Kontakt, pour que la section de badges ait deux familles
  await setzeIn(SD + ' [data-anker="schicht-detail.kontakte.neu"]', "input.inp", "Probe Kontakt", 0);
  await klick(page, "schicht-detail.kontakte.hinzufuegen"); await warte(600);
  const sd1 = await lesenSd();
  const kopfSD = sd1.kopf;
  await schliesse();

  // ===== sd-r1 à 375 px =====
  await page.setViewport({ width: 375, height: 812 });
  await profilWaehlen(page, "Administrator", BASE + "/plan/kw41-2026/kasten-0?dev=dispo");
  await warte(2500);
  const offen375 = await oeffneTag(0);
  // la Schicht du jour porte déjà des familles seulement si on y a posé quelque chose : un Kontakt et un Hinweis, par l écran
  let sd375 = null;
  if (offen375) {
    await setzeIn(SD + ' [data-anker="schicht-detail.kontakte.neu"]', "input.inp", "Probe Kontakt", 0);
    await klick(page, "schicht-detail.kontakte.hinzufuegen"); await warte(500);
    await setzeIn(SD + ' [data-anker="schicht-detail.hinweise.neu"]', "input.inp", "Probe Wortlaut 455", 0);
    await klick(page, "schicht-detail.hinweise.hinzufuegen"); await warte(600);
    sd375 = await lesenSd();
    sd375.doc = await page.evaluate(() => ({ docScroll: document.documentElement.scrollWidth, fenster: window.innerWidth }));
  }
  await spielen("schicht-detail", "sd-r1", "master", async () => {
    const lu = { ouvert: offen375, kopf: sd375 && sd375.kopf && sd375.kopf.slice(0, 60), badges: sd375 && sd375.badges, classe_telephone: sd375 && /sd-telefon/.test(sd375.klasse), defilement_horizontal: sd375 && { panneau: sd375.scrollbreite > sd375.klientbreite + 1, page: sd375.doc.docScroll > sd375.doc.fenster + 1 } };
    if (!offen375) return { statut: "BLOCKED", lu, grund: "le panneau ne s ouvre pas à 375 px" };
    const kopfOk = /Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonntag/.test(sd375.kopf) && !!nameKasten && sd375.kopf.includes(nameKasten);
    const ok = kopfOk && sd375.badges.length >= 2 && lu.classe_telephone && !lu.defilement_horizontal.panneau && !lu.defilement_horizontal.page;
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le kopf ne porte pas le jour et le nom du Kasten, ou les badges ne sont pas une pastille par famille renseignée, ou « sd-telefon » manque sous 430 px, ou la page défile à l horizontale" };
  }, tally);
  await page.setViewport({ width: 1280, height: 900 });

  // ===== sd-r3 et nw-r4 : un Kasten SANS nom, un jour, personne =====
  await profilWaehlen(page, "Administrator");
  await vue(page, "plan"); await warte(1500);
  await neuesKastenOhneNamen();
  const offenLeer = await oeffneTag(0);
  const sdLeer = offenLeer ? await lesenSd() : null;
  await spielen("schicht-detail", "sd-r3", "master", async () => {
    const lu = { kasten_sans_nom: true, phasec: sdLeer && sdLeer.phasec };
    if (!offenLeer) return { statut: "BLOCKED", lu, grund: "le jour du Kasten neuf n a pas de Schicht-Detail" };
    const attendu = /Ohne Baustelle lässt sich der Schirm nicht öffnen\./;
    const ok = [sdLeer.phasec.checkliste, sdLeer.phasec.kontrolle].every((b) => b && b.disabled && attendu.test(b.title));
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "sur un Kasten sans nom les portes de la phase C ne sont pas désactivées avec leur motif" };
  }, tally);

  // nw-r4 : ce qui manque ne se tait pas
  const nw = offenLeer ? await page.evaluate(() => {
    const t = (x) => (x ? x.textContent.replace(/\s+/g, " ").trim() : null);
    const nwEl = document.querySelector('[data-anker="sd-nachweis"]');
    if (!nwEl) return null;
    nwEl.querySelectorAll("details").forEach((d) => { d.open = true; });
    const A = (a) => nwEl.querySelector(`[data-anker="${a}"]`);
    const ths = [...nwEl.querySelectorAll('[data-anker="nw-vorschau-tbl"] thead th')].map(t);
    const zeile = nwEl.querySelector('[data-anker="nw-vorschau-tbl"] tbody tr');
    const zellen = zeile ? [...zeile.querySelectorAll("td")].map(t) : [];
    return { hinweis: t(A("nw-vorschau-hinweis")), ths, zellen, pauseIdx: ths.findIndex((h) => /Pause/.test(h)), offeneFelder: [...nwEl.querySelectorAll(".nw-offen")].map(t).slice(0, 12), striche: [...nwEl.querySelectorAll("input")].filter((i) => i.value === "—" || i.value === "-").length };
  }) : null;
  await spielen("nachweis-panel", "nw-r4", "master", async () => {
    const lu = { vorschau_hinweis: nw && nw.hinweis && nw.hinweis.slice(0, 200), pause: nw && nw.pauseIdx >= 0 ? nw.zellen[nw.pauseIdx] : null, felder_leer: nw && nw.offeneFelder.slice(0, 6), striche: nw && nw.striche };
    if (!nw) return { statut: "BLOCKED", lu, grund: "la section « Nachweis dieser Schicht » n est pas rendue sur le Kasten neuf" };
    const hinweisOk = !!nw.hinweis && nw.hinweis.length > 10;
    const pauseOk = nw.pauseIdx < 0 ? null : /nicht gemessen/.test(nw.zellen[nw.pauseIdx] || "") && !/^0\b/.test(nw.zellen[nw.pauseIdx] || "");
    const felderOk = nw.offeneFelder.length > 0 && nw.offeneFelder.every((f) => /zu ergänzen/.test(f)) && nw.striche === 0;
    if (pauseOk === null) return { statut: "BLOCKED", lu, grund: "la colonne « Pause » n est pas rendue sans personne ni modèle : elle ne se lit pas ici" };
    return hinweisOk && pauseOk && felderOk ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "les manques ne sont pas listés avec leur phrase, « Pause » ne dit pas « nicht gemessen », ou un champ vide dit autre chose que « zu ergänzen »" };
  }, tally);

  // sd-r4 : avec personnes la section est posée sous le travail ; sans personne, ce que l écran fait vraiment
  await spielen("schicht-detail", "sd-r4", "master", async () => {
    const lu = { jour_avec_personnes: { section: sd1.nachweis.da, sous_arbeit: sd1.nachweis.nach_arbeit, lignes_equipe: sd1.nachweis.team_zeilen },
      jour_sans_personne: sdLeer ? { section: sdLeer.nachweis.da, nw_team_leer: sdLeer.nachweis.team_leer } : null,
      note: "le registre dit « sans personne elle n existe pas du tout » ; la source (SchichtDetail.jsx) pose la section avec nw-team-leer quand `personen` vaut [] et ne la cache que pour null (panneau non câblé)" };
    if (!(sd1.nachweis.da && sd1.nachweis.nach_arbeit && sd1.nachweis.team_zeilen > 0)) return { statut: "FAIL", lu, grund: "avec des personnes au jour, la section « Nachweis dieser Schicht » n est pas posée sous schicht-detail.arbeit avec ses lignes d équipe" };
    if (!sdLeer) return { statut: "BLOCKED", lu, grund: "le jour sans personne n a pas pu être ouvert" };
    // sans personne : la section existe avec son état vide dit (nw-team-leer) ; elle n est pas muette
    return sdLeer.nachweis.da && sdLeer.nachweis.team_leer ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "sans personne la section manque ou ne dit pas « niemand eingeteilt » (nw-team-leer)" };
  }, tally);
} finally { console.log("TALLY", tally); await browser.close(); }
