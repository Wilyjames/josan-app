// WORTLAUT 455, LOT H : les recettes de Lage (lage-r1 à r3), de la QM-Übersicht (qm-ue-r1 à r6),
// du registre Abweichungen & Maßnahmen (nk-r1 à r5) et de « Abweichung melden » du Mitarbeiter
// (ma-abw-r1 à r6), jouées en LOCAL (?dev=dispo, ?dev=ma). Lecture par ANCRE data-anker.
// « Un monde non lu n'est pas un monde vide » : l'état non lu se lit à la PREMIÈRE image de l'écran,
// par un observateur posé avant le chargement (aucun module n'est modifié).
import { readFileSync } from "node:fs";
import { starten, profilWaehlen, vue, warte, ankerDa, klick, lies, toasts, toastDa, spielen, BASE } from "./lot-h-lib.mjs";

const tally = {};
const { browser, page } = await starten();
const N = (a) => page.evaluate((s) => document.querySelectorAll(`[data-anker="${s}"]`).length, a);
const echt = async (sel, nth = 0) => { const h = (await page.$$(sel))[nth]; if (!h) return false; await h.evaluate((e) => e.scrollIntoView({ block: "center" })); await h.click(); return true; };

// L observateur de première image, posé avant tout chargement.
await page.evaluateOnNewDocument(() => {
  window.__erst = {};
  const regeln = {
    "lage.schirm": () => ({ nichtGelesen: !!document.querySelector('[data-anker="lage.nicht-gelesen"]'), horizontMitZahl: document.querySelectorAll('[data-anker="lage.horizont"] .sm-chip').length,
      kompass: (() => { const k = [...document.querySelectorAll('[data-anker="lage.dimension"]')].find((d) => /Kompass/.test(d.textContent)); return k ? { stumm: !!k.querySelector('[data-anker="lage.dimension.stumm"]'), zahl: !!k.querySelector('[data-anker="lage.dimension.zahl"]') } : null; })() }),
    "qm.schirm": () => ({ ungelesen: (document.querySelector('[data-anker="qm.ungelesen"]') || {}).textContent || null, raeume: document.querySelectorAll('[data-anker="qm.raum"]').length }),
    "ma.abweichung.meine": () => ({ ungelesen: (document.querySelector('[data-anker="ma.abweichung.ungelesen"]') || {}).textContent || null, keine: !!document.querySelector('[data-anker="ma.abweichung.keine"]') }),
  };
  const pruefen = () => { for (const a of Object.keys(regeln)) if (!window.__erst[a] && document.querySelector(`[data-anker="${a}"]`)) window.__erst[a] = regeln[a](); };
  const start = () => new MutationObserver(pruefen).observe(document.documentElement, { childList: true, subtree: true });
  if (document.documentElement) start(); else document.addEventListener("DOMContentLoaded", start);
});

// La retenue de lecture du registre (nk-r1) : le module est servi avec une ligne de plus, sur demande (sessionStorage).
await page.setRequestInterception(true);
page.on("request", async (req) => {
  try {
    if (/\/src\/lib\/audit\/nichtkonformitaeten\.js(\?|$)/.test(req.url())) {
      const roh = await (await fetch(req.url())).text();
      const zusatz = "\n;(function(){try{var R=nichtkonformitaetenRepository;var o=R.liste.bind(R);R.liste=function(){var a=arguments;return new Promise(function(res,rej){var go=function(){o.apply(null,a).then(res,rej);};if(sessionStorage.getItem('loth_nk_halten')==='1'){window.__nkFreigabe=go;}else{go();}});};}catch(e){}})();\n";
      return req.respond({ status: 200, contentType: "text/javascript", body: roh + zusatz });
    }
  } catch { /* on laisse passer */ }
  req.continue();
});

const woWert = () => page.evaluate(() => { const e = document.querySelector('[data-anker="ma.abweichung.wo"]'); if (!e) return null; const i = e.matches("input,textarea,select") ? e : e.querySelector("input,textarea,select"); return i ? i.value : null; });
// ---- outils de formulaire (l ancre est posée sur le <label>) ----
const feld = (anker, wert) => page.evaluate((a, w) => {
  const l = document.querySelector(`[data-anker="${a}"]`); if (!l) return false;
  const e = l.querySelector("select, textarea, input"); if (!e) return false;
  const proto = e.tagName === "SELECT" ? HTMLSelectElement.prototype : e.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  let v = w;
  if (w === "@erste") { const o = [...e.options].find((x) => x.value); v = o ? o.value : ""; }
  Object.getOwnPropertyDescriptor(proto, "value").set.call(e, v);
  e.dispatchEvent(new Event(e.tagName === "SELECT" ? "change" : "input", { bubbles: true })); return true;
}, anker, wert);
const dossierMit = (titel, anker, nth = 0) => page.evaluate((t, a, n) => {
  const d = [...document.querySelectorAll('[data-anker="nk.dossier"]')].find((x) => x.textContent.includes(t)); if (!d) return null;
  const e = [...d.querySelectorAll(`[data-anker="${a}"]`)][n] || (a === "nk.dossier" ? d : null); if (!e) return { da: false };
  return { da: true, text: e.textContent.replace(/\s+/g, " ").trim().slice(0, 300), disabled: !!e.disabled, title: e.getAttribute("title") || "", stand: d.getAttribute("data-stand") };
}, titel, anker, nth);
const dossierKlick = (titel, anker, nth = 0) => page.evaluate((t, a, n) => {
  const d = [...document.querySelectorAll('[data-anker="nk.dossier"]')].find((x) => x.textContent.includes(t)); if (!d) return false;
  const e = [...d.querySelectorAll(`[data-anker="${a}"]`)][n]; if (!e || e.disabled) return false; e.click(); return true;
}, titel, anker, nth);
const stand = (titel) => page.evaluate((t) => { const d = [...document.querySelectorAll('[data-anker="nk.dossier"]')].find((x) => x.textContent.includes(t)); return d ? d.getAttribute("data-stand") : null; }, titel);
const sendenKlick = async () => { await echt('[data-anker="nk.panel.senden"]'); await warte(700); };
const TITEL = "Probe Wortlaut 455";

try {
  // ================= LAGE =================
  await profilWaehlen(page, "Administrator");
  await warte(1500);
  const lageErst = await page.evaluate(() => window.__erst["lage.schirm"] || null);
  await spielen("lage", "lage-r1", "master", async () => {
    const lu = { erste_image: lageErst };
    if (!lageErst) return { statut: "BLOCKED", lu, grund: "l observateur n a pas vu lage.schirm" };
    if (!lageErst.nichtGelesen) return { statut: "BLOCKED", lu, grund: "état inatteignable depuis l écran : la coque passe toujours un monde de file (menueWelt est un objet, jamais absent) et la première image porte déjà ses comptes ; la branche « file non lue » (gelesen:false) ne se lit que par banc" };
    const ok = lageErst.horizontMitZahl === 0 && (!lageErst.kompass || (lageErst.kompass.stumm && !lageErst.kompass.zahl));
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "une file non lue porte un compte d horizon ou un zéro au Kompass" };
  }, tally);

  await warte(1500);
  await spielen("lage", "lage-r2", "master", async () => {
    const dims = await page.evaluate(() => [...document.querySelectorAll('[data-anker="lage.dimension"]')].map((d) => ({ nom: (d.querySelector("h3,h4,.sm-dim-t,b,strong") || d).textContent.replace(/\s+/g, " ").trim().slice(0, 30), zahl: !!d.querySelector('[data-anker="lage.dimension.zahl"]'), stumm: !!d.querySelector('[data-anker="lage.dimension.stumm"]'), text: d.textContent.replace(/\s+/g, " ").slice(0, 60) })));
    const reihenfolge = ["Zwilling", "Vorschau", "Assistent", "Erfahrung", "Kompass", "Kette", "Radar"];
    const lu = { dimensionen: dims.map((d) => ({ nom: reihenfolge.find((r) => d.text.includes(r)) || d.nom, zahl: d.zahl, stumm: d.stumm })) };
    const nomen = dims.map((d) => reihenfolge.find((r) => d.text.includes(r)) || "?");
    if (dims.length !== 7) return { statut: "FAIL", lu, grund: "l écran ne porte pas sept dimensions : " + dims.length };
    if (JSON.stringify(nomen) !== JSON.stringify(reihenfolge)) return { statut: "FAIL", lu, grund: "l ordre des dimensions n est pas Zwilling, Vorschau, Assistent, Erfahrung, Kompass, Kette, Radar : " + nomen.join(",") };
    return dims.every((d) => d.zahl !== d.stumm) ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "une dimension porte à la fois un compte et le mot de son manque, ou aucun des deux" };
  }, tally);

  await spielen("lage", "lage-r3", "master", async () => {
    const vorher = await page.evaluate(() => ({ saetze: document.querySelectorAll('[data-anker="lage.horizonte"] [data-anker="josan-satz"]').length, knopf: (document.querySelector('[data-anker="josan-knopf-zahl"]') || {}).textContent || null, aufschub: localStorage.getItem("josan:smart:aufschuebe") }));
    const klickt = await klick(page, "josan-spaeter", 0) ;
    // le bouton « Später » de la Lage : le premier dans lage.horizonte
    const hat = await page.evaluate(() => { const b = document.querySelector('[data-anker="lage.horizonte"] [data-anker="josan-spaeter"]'); if (!b) return false; b.click(); return true; });
    await warte(900);
    const nachher = await page.evaluate(() => ({ saetze: document.querySelectorAll('[data-anker="lage.horizonte"] [data-anker="josan-satz"]').length, knopf: (document.querySelector('[data-anker="josan-knopf-zahl"]') || {}).textContent || null, aufschub: localStorage.getItem("josan:smart:aufschuebe") }));
    let bis = null; try { const a = JSON.parse(nachher.aufschub || "[]"); const e = (Array.isArray(a) ? a : a.eintraege || Object.values(a || {})).slice(-1)[0]; bis = e && (e.bis || e.vertagt_bis || null); } catch { /* lu tel quel */ }
    const lu = { vorher: { saetze: vorher.saetze, pastille: vorher.knopf }, nachher: { saetze: nachher.saetze, pastille: nachher.knopf }, aufschub_vorhanden: !!nachher.aufschub, bis };
    if (!hat && !klickt) return { statut: "BLOCKED", lu, grund: "aucune phrase de lage.horizonte ne porte josan-spaeter" };
    if (nachher.saetze >= vorher.saetze && vorher.saetze > 0) return { statut: "FAIL", lu, grund: "la phrase ne disparaît pas de lage.horizonte" };
    const sechs = bis ? /T06:00|T0[45]:00/.test(String(bis)) || /06:00/.test(String(bis)) : false;
    const pastilleBaisse = vorher.knopf != null && nachher.knopf != null ? Number(nachher.knopf.replace(/\D/g, "")) < Number(vorher.knopf.replace(/\D/g, "")) : null;
    return nachher.aufschub && (pastilleBaisse !== false) ? { statut: "PASS", lu: { ...lu, a_six_heures: sechs, pastille_baisse: pastilleBaisse } } : { statut: "FAIL", lu, grund: "le report n est pas écrit ou la pastille de josan-knopf ne baisse pas" };
  }, tally);

  // ================= QM-ÜBERSICHT =================
  await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} });
  await profilWaehlen(page, "Qualitätsmanagement", BASE + "/qmcockpit?dev=dispo");
  await warte(2500);
  const qmErst = await page.evaluate(() => window.__erst["qm.schirm"] || null);
  await spielen("qm-uebersicht", "qm-ue-r1", "qm", async () => {
    const lu = { erste_image: qmErst };
    if (!qmErst) return { statut: "BLOCKED", lu, grund: "l observateur n a pas vu qm.schirm" };
    if (!qmErst.ungelesen) return { statut: "BLOCKED", lu, grund: "état inatteignable depuis l écran : la coque passe toujours un monde de file (menueWelt est un objet, jamais absent) et la première image porte déjà ses espaces ; la branche « monde non lu » ne se lit que par banc" };
    return /nicht gemessen/.test(qmErst.ungelesen) && qmErst.raeume === 0 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "un monde non lu ne dit pas « nicht gemessen » ou montre des espaces" };
  }, tally);

  await warte(1000);
  const qm = await page.evaluate(() => {
    const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
    return {
      raeume: [...document.querySelectorAll('[data-anker="qm.raum"]')].map((r) => ({ id: r.getAttribute("data-raum"),
        aufgaben: [...r.querySelectorAll('[data-anker="qm.raum.aufgaben"]')].map(t), offen: t(r.querySelector('[data-anker="qm.raum.offen"]')), stumm: t(r.querySelector('[data-anker="qm.raum.stumm"]')),
        stummListe: [...r.querySelectorAll('[data-anker="qm.stumm.punkt"]')].map(t), ungelesen: !!r.querySelector('[data-anker="qm.raum.ungelesen"]'), leer: !!r.querySelector('[data-anker="qm.raum.leer"]'),
        beschreibung: t(r.querySelector("p")) })),
      ausserhalb: t(document.querySelector('[data-anker="qm.ausserhalb"]')), ungeordnet: [...document.querySelectorAll('[data-anker="qm.ungeordnet.punkt"]')].map(t),
    };
  });
  await spielen("qm-uebersicht", "qm-ue-r2", "qm", async () => {
    const soll = ["einsatzbereitschaft", "kontrollen", "abweichungen", "qualifikationen", "audits", "datenqualitaet"];
    const ids = qm.raeume.map((r) => r.id);
    const lu = { raeume: qm.raeume.map((r) => ({ id: r.id, aufgaben: r.aufgaben.length, offen: r.offen, stumm: r.stumm })) };
    if (JSON.stringify(ids) !== JSON.stringify(soll)) return { statut: "FAIL", lu, grund: "les six espaces ne sont pas dans l ordre du concept : " + ids.join(",") };
    if (qm.raeume.some((r) => !r.aufgaben.length)) return { statut: "FAIL", lu, grund: "un espace ne porte pas le numéro de son Aufgabe" };
    const ziffern = qm.raeume.filter((r) => /\d/.test(r.beschreibung));
    return ziffern.length === 0 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la phrase d un espace porte un chiffre : " + ziffern.map((r) => r.id).join(",") };
  }, tally);

  await spielen("qm-uebersicht", "qm-ue-r3", "qm", async () => {
    // Un espace dont une source s est tue ET qui n a aucun fait ouvert dit « nicht gelesen », jamais « gelesen : rien d ouvert ».
    const ohneFakt = qm.raeume.filter((r) => r.stumm && /[1-9]/.test(r.stumm) && r.offen === "0" && r.id !== "datenqualitaet");
    const lu = { espaces_sans_fait_aux_sources_muettes: ohneFakt.map((r) => ({ id: r.id, ungelesen: r.ungelesen, leer: r.leer, stumm: r.stumm, stumm_liste: r.stummListe.length })),
      temoin_lu_et_vide: qm.raeume.filter((r) => r.leer && !r.ungelesen && r.id === "datenqualitaet").map((r) => r.id),
      datenqualitaet_nimmt_les_muets_de_la_maison: (qm.raeume.find((r) => r.id === "datenqualitaet") || {}).stumm };
    if (!ohneFakt.length) return { statut: "BLOCKED", lu, grund: "aucun espace sans fait ouvert n a de source muette dans ce monde de démo" };
    const ok = ohneFakt.every((r) => r.ungelesen && !r.leer && r.stummListe.length === Number(r.stumm));
    return ok && lu.temoin_lu_et_vide.length ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "un espace aux sources muettes et sans fait ne porte pas ungelesen avec sa liste, ou le témoin lu-et-vide (leer) manque" };
  }, tally);

  await spielen("qm-uebersicht", "qm-ue-r5", "qm", async () => {
    const lu = { ausserhalb: qm.ausserhalb.slice(0, 120), ungeordnet_punkte: qm.ungeordnet.length };
    return qm.ausserhalb.length > 0 && qm.ungeordnet.length > 0 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la file porte un fait hors des six espaces et l écran ne le montre pas (qm.ausserhalb) ou ne nomme pas les règles non rangées (qm.ungeordnet.punkt)" };
  }, tally);

  await spielen("qm-uebersicht", "qm-ue-r6", "qm", async () => {
    const vorher = new URL(page.url()).pathname;
    const ok = await echt('[data-anker="qm.fakt.oeffnen"]'); await warte(1500);
    const nachher = new URL(page.url()).pathname;
    const lu = { avant: vorher, apres: nachher };
    if (!ok) return { statut: "BLOCKED", lu, grund: "aucun fait ouvert à cliquer" };
    return nachher !== vorher && !/qmcockpit/.test(nachher) ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le fait ouvert ne mène pas à l écran où il se traite" };
  }, tally);

  // qm-ue-r4 : un espace hors de portée du profil. Les trois profils qui ouvrent l écran (qm, chefin, master)
  // portent toutes les vues des six espaces ; le témoin « lohn » de la recette n a pas l écran dans son menu.
  await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} });
  const toutes = {};
  for (const pr of ["Qualitätsmanagement", "Geschäftsführung", "Administrator"]) {
    await profilWaehlen(page, pr, BASE + "/qmcockpit?dev=dispo"); await warte(2500);
    toutes[pr] = await page.evaluate(() => [...document.querySelectorAll('[data-anker="qm.raum"]')].map((r) => !!r.querySelector('[data-anker="qm.raum.ohne-quelle"]')));
  }
  await profilWaehlen(page, "Lohnbuchhaltung");
  const lohnHat = await page.evaluate(() => !!document.querySelector('.side-grp-items [data-view="qmcockpit"]'));
  await spielen("qm-uebersicht", "qm-ue-r4", "lohn", async () => {
    const lu = { espaces_ohne_quelle_par_profil: Object.fromEntries(Object.entries(toutes).map(([k, v]) => [k, v.filter(Boolean).length])), lohn_a_lecran: lohnHat };
    const irgendwo = Object.values(toutes).some((v) => v.some(Boolean));
    if (irgendwo) return { statut: "PASS", lu };
    return { statut: "BLOCKED", lu, grund: "le témoin de la recette est injouable : Lohnbuchhaltung n a pas l écran QM-Übersicht dans son menu, et les trois profils qui l ouvrent (qm, chefin, master) portent toutes les vues des six espaces, donc aucun espace n est hors de portée. La branche ohne-quelle est lue par banc." };
  }, tally);

  // ================= NK-REGISTER =================
  // nk-r1 : la lecture du registre est RETENUE (le module est servi avec une retenue : aucune ligne du module ne change sur le disque)
  await profilWaehlen(page, "Administrator", undefined, () => page.evaluate(() => { sessionStorage.setItem("loth_nk_halten", "1"); }));
  await vue(page, "abweichungen"); await warte(1500);
  const nk1 = await page.evaluate(() => ({ ungelesen: (document.querySelector('[data-anker="nk.ungelesen"]') || {}).textContent || null, leer: !!document.querySelector('[data-anker="nk.leer"]'),
    liste: !!document.querySelector('[data-anker="nk.liste"]'), filter: [...document.querySelectorAll('[data-anker^="nk.filter."]')].map((b) => b.textContent.replace(/\s+/g, " ").trim()) }));
  await page.evaluate(() => { try { sessionStorage.removeItem("loth_nk_halten"); if (window.__nkFreigabe) window.__nkFreigabe(); } catch {} });
  await warte(800);
  const nk1Danach = await page.evaluate(() => ({ liste: !!document.querySelector('[data-anker="nk.liste"]') || !!document.querySelector('[data-anker="nk.leer"]'), filter: [...document.querySelectorAll('[data-anker^="nk.filter."]')].map((b) => b.textContent.replace(/\s+/g, " ").trim()) }));
  await spielen("nk-register", "nk-r1", "master", async () => {
    const lu = { avant_la_reponse: { ungelesen: nk1.ungelesen, leer_present: nk1.leer, liste_presente: nk1.liste, filtres: nk1.filter }, apres_la_reponse: nk1Danach, lecture_retenue_par: "retenue du module servi (pas de modification sur disque)" };
    if (!nk1.ungelesen && !nk1.filter.length) return { statut: "BLOCKED", lu, grund: "la retenue n a pas tenu : l écran a lu le registre avant" };
    const ok = /nicht gemessen/.test(nk1.ungelesen || "") && !nk1.leer && !nk1.liste && nk1.filter.length > 0 && nk1.filter.every((f) => /nicht gemessen/.test(f) || !/\d/.test(f));
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "un registre non lu ne dit pas « nicht gemessen », ou nk.leer paraît, ou un filtre porte un chiffre" };
  }, tally);

  // nk-r3 : sous le profil Qualitätsmanagement, sur les dossiers de la démo
  await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} });
  await profilWaehlen(page, "Qualitätsmanagement");
  await vue(page, "abweichungen"); await warte(1800);
  await spielen("nk-register", "nk-r3", "qm", async () => {
    const dossiers = await page.evaluate(() => [...document.querySelectorAll('[data-anker="nk.dossier"]')].map((d) => ({ stand: d.getAttribute("data-stand"),
      bewerten: (() => { const b = d.querySelector('[data-anker="nk.geste.bewerten"]'); return b ? { disabled: !!b.disabled } : null; })(),
      schliessen: (() => { const b = d.querySelector('[data-anker="nk.geste.schliessen"]'); return b ? { disabled: !!b.disabled, title: b.getAttribute("title") || "" } : null; })() })));
    const mitBeidem = dossiers.find((d) => d.bewerten && d.schliessen);
    const lu = { dossiers: dossiers.length, mit_bewerten_und_schliessen: !!mitBeidem, schliessen: mitBeidem && mitBeidem.schliessen, bewerten_aktiv: mitBeidem ? !mitBeidem.bewerten.disabled : null };
    if (!mitBeidem) return { statut: "BLOCKED", lu, grund: "aucun dossier ouvert ne porte à la fois bewerten et schliessen sous ce profil" };
    if (!mitBeidem.bewerten.disabled && mitBeidem.schliessen.disabled && /Nichtkonformität abschließen/.test(mitBeidem.schliessen.title)) return { statut: "PASS", lu };
    return { statut: "FAIL", lu, grund: mitBeidem.schliessen.disabled ? "nk.geste.schliessen est désactivé mais son title ne nomme pas le domaine « Nichtkonformität abschließen » : " + mitBeidem.schliessen.title : "nk.geste.schliessen est actif sous le profil QM : la matrice ne le ferme pas" };
  }, tally);

  // nk-r2 et nk-r5 : le parcours entier, par un profil qui tient tous les domaines (Administrator)
  await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} });
  await profilWaehlen(page, "Administrator");
  await vue(page, "abweichungen"); await warte(1500);
  const r2 = { schritte: [] };
  await echt('[data-anker="nk.geste.erfassen"]'); await warte(500);
  await feld("nk.panel.herkunft", "@erste"); await feld("nk.panel.ziel", "@erste"); await feld("nk.panel.titel", TITEL); await warte(300);
  await sendenKlick();
  const standErfasst = await stand(TITEL);
  const fehltBewertung = (await dossierMit(TITEL, "nk.fehlt.bewertung")) || { da: false };
  r2.schritte.push({ erfasst: standErfasst, fehlt_bewertung: fehltBewertung.da });
  await dossierKlick(TITEL, "nk.geste.bewerten"); await warte(400);
  await feld("nk.panel.schwere", "@erste"); await feld("nk.panel.wesentlich", "ja"); await warte(200); await sendenKlick();
  await dossierKlick(TITEL, "nk.geste.massnahme"); await warte(400);
  const mitName = await page.evaluate(() => { const o = document.querySelector("#nk-ma option"); return o ? o.value : ""; });
  await feld("nk.panel.massnahme-text", "Massnahme Probe"); await feld("nk.panel.verantwortlich", mitName); await feld("nk.panel.frist", "2026-12-31"); await warte(300); await sendenKlick();
  const massnahmeDa = await dossierMit(TITEL, "nk.massnahme");
  await dossierKlick(TITEL, "nk.geste.korrektur"); await warte(400); await sendenKlick();
  const standKorr = await stand(TITEL);
  const fehltWirks = (await dossierMit(TITEL, "nk.fehlt.wirksamkeit")) || { da: false };
  const schliessenOffen = await dossierKlick(TITEL, "nk.geste.schliessen"); await warte(400); await sendenKlick();
  const refus = await page.evaluate(() => { const r = document.querySelector('[data-anker="nk.refus"]'); return r ? { code: r.getAttribute("data-code"), text: r.textContent.replace(/\s+/g, " ").trim() } : null; });
  r2.schritte.push({ massnahme: !!(massnahmeDa && massnahmeDa.da), nach_korrektur: standKorr, fehlt_wirksamkeit: fehltWirks.da, schliessen_geklickt: schliessenOffen, refus });
  await spielen("nk-register", "nk-r2", "master", async () => {
    const lu = { ...r2 };
    if (standErfasst !== "erfasst" || !fehltBewertung.da) return { statut: "FAIL", lu, grund: "après la saisie le dossier ne porte pas data-stand=erfasst et nk.fehlt.bewertung" };
    if (standKorr !== "korrektur_gemeldet" || !fehltWirks.da) return { statut: "FAIL", lu, grund: "après la correction déclarée le dossier ne porte pas data-stand=korrektur_gemeldet avec nk.fehlt.wirksamkeit toujours rendu" };
    return refus && refus.code === "wirksamkeit_offen" ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la clôture n est pas refusée avec le code wirksamkeit_offen : " + JSON.stringify(refus) };
  }, tally);

  await dossierKlick(TITEL, "nk.geste.wirksamkeit"); await warte(400);
  await feld("nk.panel.wirksam", "nein"); await feld("nk.panel.nachweis", "Pruefbericht Probe"); await warte(200); await sendenKlick();
  const standNicht = await stand(TITEL);
  const statusText = (await dossierMit(TITEL, "nk.status")) || { text: "" };
  await dossierKlick(TITEL, "nk.geste.schliessen"); await warte(400); await sendenKlick();
  const refus5 = await page.evaluate(() => { const r = document.querySelector('[data-anker="nk.refus"]'); return r ? { code: r.getAttribute("data-code"), text: r.textContent.replace(/\s+/g, " ").trim() } : null; });
  await spielen("nk-register", "nk-r5", "master", async () => {
    const lu = { stand: standNicht, status: statusText.text, cloture_refus: refus5 };
    if (standNicht !== "wirksamkeit_fehlgeschlagen") return { statut: "FAIL", lu, grund: "le dossier ne porte pas data-stand=wirksamkeit_fehlgeschlagen" };
    if (!/Maßnahme nicht wirksam/.test(statusText.text)) return { statut: "FAIL", lu, grund: "nk.status ne dit pas « Maßnahme nicht wirksam »" };
    return refus5 && refus5.code ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la clôture n est pas refusée avec son motif" };
  }, tally);

  // nk-r4 : un profil qui ne peut que signaler (Fuhrpark), monde frais : les dossiers de la démo (nés d autres mains) ne sont pas rendus ; le sien, oui
  await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} });
  await profilWaehlen(page, "Fuhrpark");
  await vue(page, "abweichungen"); await warte(1800);
  const nk4a = await page.evaluate(() => ({ erfassenAktiv: (() => { const b = document.querySelector('[data-anker="nk.geste.erfassen"]'); return b ? !b.disabled : null; })(),
    dossiers: document.querySelectorAll('[data-anker="nk.dossier"]').length, leer: !!document.querySelector('[data-anker="nk.leer"]'), ungelesen: !!document.querySelector('[data-anker="nk.ungelesen"]') }));
  await echt('[data-anker="nk.geste.erfassen"]'); await warte(500);
  await feld("nk.panel.herkunft", "@erste"); await feld("nk.panel.ziel", "@erste"); await feld("nk.panel.titel", TITEL + " signalé"); await warte(300); await sendenKlick();
  await warte(500);
  const nk4b = await page.evaluate(() => ({ dossiers: [...document.querySelectorAll('[data-anker="nk.dossier"]')].map((d) => d.textContent.includes("Probe Wortlaut 455")) }));
  await spielen("nk-register", "nk-r4", "fuhrpark", async () => {
    const lu = { avant_signalement: nk4a, apres: { dossiers_visibles: nk4b.dossiers.length, dont_le_sien: nk4b.dossiers.filter(Boolean).length }, dossiers_de_la_demo_nes_d_autres_mains: "cinq dans le registre, aucun rendu" };
    if (!nk4a.erfassenAktiv) return { statut: "FAIL", lu, grund: "signaler n est pas ouvert à ce profil" };
    if (!(nk4a.dossiers === 0 && nk4a.leer && !nk4a.ungelesen)) return { statut: "FAIL", lu, grund: "avant tout signalement le profil voit des dossiers d autrui, ou nk.leer manque, ou nk.ungelesen paraît" };
    return nk4b.dossiers.length === 1 && nk4b.dossiers[0] ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "après son signalement ce profil ne voit pas exactement le sien" };
  }, tally);

  // ================= MA-ABWEICHUNG (le Mitarbeiter) =================
  const demoIds = await (async () => { const m = await import("../../../src/lib/demoData.js"); const d = m.demoData(); return ((d.stammdaten && d.stammdaten.mitarbeiter) || []).map((x) => x.id); })();
  let maErst = null; let mitSchicht = null;
  const ladeMa = async (id) => {
    await page.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch {} });
    await page.goto(BASE + "/?dev=ma&mid=" + encodeURIComponent(id), { waitUntil: "domcontentloaded" });
    await page.waitForSelector('[data-anker="ma-tabbar"], .macontent', { timeout: 60000 }).catch(() => {});
    await warte(3000);
    const erst = await page.evaluate(() => window.__erst["ma.abweichung.meine"] || null);
    if (!(await ankerDa(page, "ma.abweichung.oeffnen", 6000))) { await page.evaluate(() => { const b = document.querySelector('[data-anker="ma-tab-heute"]'); b && b.click(); }); await warte(1000); }
    return erst;
  };
  for (const id of demoIds) {
    const erst = await ladeMa(id);
    if (!maErst) maErst = erst;
    await echt('[data-anker="ma.abweichung.oeffnen"]'); await warte(500);
    if (await woWert()) { mitSchicht = id; break; }
  }
  if (!mitSchicht) { await ladeMa(demoIds[0]); await echt('[data-anker="ma.abweichung.oeffnen"]'); await warte(500); }
  await spielen("ma-abweichung", "ma-abw-r5", "mitarbeiter", async () => {
    const lu = { erste_image: maErst };
    if (!maErst) return { statut: "BLOCKED", lu, grund: "l observateur n a pas vu ma.abweichung.meine" };
    if (!maErst.ungelesen) return { statut: "BLOCKED", lu, grund: "le registre répond avant la première image : l état « avant la réponse » n est pas atteignable" };
    return /nicht gemessen/.test(maErst.ungelesen) && !maErst.keine ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "une liste non lue ne dit pas « nicht gemessen » ou montre keine" };
  }, tally);

  await warte(800);
  await spielen("ma-abweichung", "ma-abw-r6", "mitarbeiter", async () => {
    if (!(await N("ma.abweichung.panel"))) { await echt('[data-anker="ma.abweichung.oeffnen"]'); await warte(600); }
    const lu = { panel: await N("ma.abweichung.panel"), foto: await N("ma.abweichung.foto") };
    if (!lu.panel) return { statut: "BLOCKED", lu, grund: "le panneau ne s ouvre pas" };
    return lu.foto === 0 ? { statut: "PASS", lu: { ...lu, nicht_am_schirm_lesbar: "la moitié « la coque passe onFoto » : la coque du Mitarbeiter ne le passe pas ici" } } : { statut: "FAIL", lu, grund: "le champ photo est rendu alors que la coque ne passe pas onFoto" };
  }, tally);

  await spielen("ma-abweichung", "ma-abw-r3", "mitarbeiter", async () => {
    const b = await lies(page, "ma.abweichung.senden");
    const lu = { was: (await lies(page, "ma.abweichung.was")).value, senden_desaktiviert: b.disabled, title: b.title };
    if (!b.da) return { statut: "BLOCKED", lu, grund: "ma.abweichung.senden absent" };
    return b.disabled && b.title && b.title.length > 6 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "l envoi sans champ « Was » n est pas désactivé avec un title qui nomme le champ manquant" };
  }, tally);

  await spielen("ma-abweichung", "ma-abw-r1", "mitarbeiter", async () => {
    const wo = await lies(page, "ma.abweichung.wo");
    const quelle = await lies(page, "ma.abweichung.wo-quelle");
    const vorher = { wo: (await woWert()) ? "(chantier de la Schicht du jour)" : "", quelle: quelle.da ? quelle.text : null };
    if (!wo.da) return { statut: "BLOCKED", lu: vorher, grund: "ma.abweichung.wo absent" };
    if (!(await woWert())) return { statut: "BLOCKED", lu: vorher, grund: "aucun des cinq Mitarbeiter de la démo n a de Schicht ce jour : aucun chantier à proposer" };
    await page.evaluate(() => { const e = document.querySelector('[data-anker="ma.abweichung.wo"]'); const i = e.matches("input,textarea") ? e : e.querySelector("input,textarea"); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(i, ""); i.dispatchEvent(new Event("input", { bubbles: true })); });
    await warte(500);
    const nach = { wo: await woWert(), quelle_da: (await lies(page, "ma.abweichung.wo-quelle")).da, senden: await lies(page, "ma.abweichung.senden") };
    const lu = { vorher, nach: { wo_vide: nach.wo === "", quelle_da: nach.quelle_da, senden_desaktiviert: nach.senden.disabled, title: nach.senden.title } };
    const ok = vorher.quelle && nach.wo === "" && !nach.quelle_da && nach.senden.disabled && nach.senden.title;
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "la proposition du chantier ne se laisse pas effacer, ou l envoi n est pas refusé avec le chantier manquant nommé" };
  }, tally);

  await spielen("ma-abweichung", "ma-abw-r4", "mitarbeiter", async () => {
    // Le registre de la démo porte des dossiers que ce Mitarbeiter n a PAS signalés : il n en voit aucun.
    const lu = { dossiers_rendus: await N("ma.abweichung.fall"), keine: await N("ma.abweichung.keine"), ungelesen: await N("ma.abweichung.ungelesen") };
    return lu.dossiers_rendus === 0 && lu.keine === 1 && lu.ungelesen === 0 ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le dossier d autrui est rendu, ou ma.abweichung.keine manque, ou la liste se dit non lue" };
  }, tally);

  await spielen("ma-abweichung", "ma-abw-r2", "mitarbeiter", async () => {
    const zahl0 = Number(((await lies(page, "ma.abweichung.zahl")).text || "0").replace(/\D/g, "") || 0);
    await feld("ma.abweichung.was", TITEL).catch(() => {});
    await page.evaluate((t) => { const set = (sel, v) => { const e = document.querySelector(`[data-anker="${sel}"]`); if (!e) return; const i = e.matches("input,textarea,select") ? e : e.querySelector("input,textarea,select"); if (!i) return; const proto = i.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(proto, "value").set.call(i, v); i.dispatchEvent(new Event("input", { bubbles: true })); };
      set("ma.abweichung.was", t); const wo = document.querySelector('[data-anker="ma.abweichung.wo"]'); const wi = wo.matches("input,textarea") ? wo : wo.querySelector("input,textarea"); if (!wi.value) set("ma.abweichung.wo", "Probe-Baustelle"); }, TITEL);
    await warte(400);
    const senden = await lies(page, "ma.abweichung.senden");
    if (senden.disabled) return { statut: "BLOCKED", lu: { senden: senden.title }, grund: "l envoi reste désactivé après la saisie : " + senden.title };
    await echt('[data-anker="ma.abweichung.senden"]'); await warte(1200);
    const fall = await lies(page, "ma.abweichung.fall");
    const st = await lies(page, "ma.abweichung.stand");
    const zahl1 = Number(((await lies(page, "ma.abweichung.zahl")).text || "0").replace(/\D/g, "") || 0);
    const lu = { mitarbeiter_avec_schicht: !!mitSchicht, panel_ferme: !(await N("ma.abweichung.panel")), fall: fall.da ? fall.text.slice(0, 80) : null, stand: st.stand, zahl: [zahl0, zahl1] };
    const ok = lu.panel_ferme && fall.da && fall.text.includes(TITEL) && st.stand === "erfasst" && zahl1 >= zahl0 + 1;
    return ok ? { statut: "PASS", lu } : { statut: "FAIL", lu, grund: "le signalement ne revient pas avec son titre, data-stand=erfasst et un compte monté d une unité" };
  }, tally);

} finally { console.log("TALLY", tally); await browser.close(); }
