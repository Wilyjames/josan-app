// ============================================================
//  01.10.2026 — CLAUSE 310 · U-SONDE DE L ECRAN « dokument-ansicht ».
//
//  « le seitenabdeckung doit etre a 100% verifie les ecran manquant et fait
//  tt pour etre a 100% » (le propriétaire, clause 310). Les 26 recettes de l ecran
//  DokumentAnsicht (src/modules/dateien/components/DokumentAnsicht.jsx, hote
//  src/modules/phasec/PhaseCSchirme.jsx, branche DOKUMENT) sont nees apres
//  l Abbildung et n avaient jamais ete jouees. Cette sonde les joue l une
//  apres l autre et rend pour CHACUNE un verdict par la seule porte prevue,
//  `rezeptErgebnis` (proben/_u-beweis.mjs).
//
//  LE MONDE. Staging de campagne VT2609, profil Chrome du Master, role
//  Administrator. L objet est la preparation de Leistungsnachweis semee le
//  01.10 par p-saat-lnw sur la Baustelle VT2609-B01 Frankfurt. Deux portes y
//  menent, toutes deux lues dans la source :
//    · LNW : vue « ln » → onglet LNW-Vorbereitung → B01 choisie →
//      `[data-testid^="lnwv-oeffnen-"]` (LnwTab.onOeffnen → phaseCOeffnen) ;
//    · AKTE : vue « postfach » → B01 → bouton Akte de la carte →
//      `akte.dokument-oeffnen` (AkteAnsicht) — exigee par la recette r1, et
//      employee par r15 pour chercher une piece figee.
//
//  CE QUE LA SONDE N ECRIT PAS. Aucune porte d ecriture n est appelee :
//  ni libération, ni correction enregistree, ni demande de correction posee,
//  ni envoi, ni signature, ni nouvelle version, ni archivage, ni depot de
//  retour. Les seuls gestes sont des OUVERTURES, des LECTURES et des etats
//  LOCAUX de React aussitot defaits (une case decochee puis recochee, une
//  boite de question ouverte puis annulee, un pad ouvert puis abandonne,
//  un PDF intercepte AVANT d atteindre le disque). Une recette qui exige une
//  ecriture rend BLOCKED avec la precondition exacte, et `lu` porte ce qui a
//  pu etre relu de sa premiere moitie.
//
//  UNE RECETTE = UN BLOC. Une recette qui tombe rend BLOCKED avec son message
//  et n empeche pas les suivantes. Aucune poignee ne survit a un geste : chaque
//  lecture repart du DOM par ses `data-anker`.
//
//  Usage (par l integratrice, un seul navigateur sur le staging) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-DOKUMENT-ANSICHT.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-dokument-ansicht
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { ladewacheSchliessen } from "../ladewache.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";
import { wahlSetzen, wahlOptionen } from "./_josan-wahl.mjs";

const SCHIRM = "dokument-ansicht";
// Le nom de la Baustelle semee : une DONNEE du monde, pas un mot de l ecran.
const B01 = process.env.JOSAN_U310_BAUSTELLE || "VT2609-B01"; // Wortlaut 455 lot H : la Baustelle se règle, la sonde ne vise plus un seul monde
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const kurz = (e) => String((e && e.message) || e).slice(0, 240);
const deutsch = (lang) => !lang || /^de/i.test(String(lang));

// ------------------------------------------------------------
//  OUTILS DE NAVIGATION ET DE GESTE
// ------------------------------------------------------------

/** Va a un ecran par son `data-view`, le seul nom unique du menu. */
async function zuView(page, o, view) {
  const bereit = await menuAbwarten(page, o);
  if (!bereit.ok) return { ok: false, grund: bereit.grund };
  const r = await evaluateGeduldig(page, (v) => {
    let b = document.querySelector(`.side-nav [data-view="${v}"]`);
    if (!b) {
      for (const h of document.querySelectorAll(".side-nav .side-grp:not(.mvs-grp) .side-grp-h")) {
        const items = h.nextElementSibling && h.nextElementSibling.querySelector("button");
        if (!items || items.getClientRects().length === 0) h.click();
      }
      b = document.querySelector(`.side-nav [data-view="${v}"]`);
      if (!b) return { ok: false, grund: `aucune entree [data-view="${v}"] dans la barre laterale` };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, view);
  if (!r.ok) return r;
  const w = await warte(page, (v) => {
    const b = document.querySelector(`.side-nav [data-view="${v}"]`);
    return { ok: !!(b && b.classList.contains("on")) };
  }, view, 20000);
  return w.ok ? { ok: true } : { ok: false, grund: `l entree « ${view} » n est pas devenue active en 20 s` };
}

/** Attend un FAIT : `fn` rend `{ ok, ... }` ; on relit jusqu a `ok` ou au plafond. */
async function warte(page, fn, arg, ms = 20000, pas = 400) {
  const t0 = Date.now();
  let letzt;
  for (;;) {
    try { letzt = await evaluateGeduldig(page, fn, arg); } catch (e) { letzt = { ok: false, fehler: kurz(e) }; }
    if (letzt && letzt.ok) return { ...letzt, s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > ms) return { ...(letzt || {}), ok: false, s: Math.round((Date.now() - t0) / 100) / 10 };
    await schlaf(pas);
  }
}

/** UN geste : amene l element dans la fenetre, MESURE son rectangle, verifie
 *  que son centre le rend (rien ne le recouvre), refuse un bouton desactive,
 *  puis clique. `wahl` : un rang, ou "letzte". */
async function klick(page, sel, wahl = 0) {
  return evaluateGeduldig(page, (s, w) => {
    const alle = [...document.querySelectorAll(s)];
    const b = w === "letzte" ? alle[alle.length - 1] : alle[w];
    if (!b) return { ok: false, grund: `aucun element ${s} (rang ${w}, ${alle.length} trouve(s))` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const q = b.getBoundingClientRect();
    const boite = { x: Math.round(q.left), y: Math.round(q.top), w: Math.round(q.width), h: Math.round(q.height) };
    const title = b.getAttribute("title") || "";
    if (q.width < 1 || q.height < 1) return { ok: false, grund: `${s} n a pas de surface`, boite };
    if (q.bottom < 0 || q.top > innerHeight || q.right < 0 || q.left > innerWidth) return { ok: false, grund: `${s} reste hors de la fenetre`, boite };
    if (b.disabled) return { ok: false, desactive: true, grund: `${s} est desactive — title « ${title} »`, title, boite };
    const au = document.elementFromPoint(Math.round(q.left + q.width / 2), Math.round(q.top + q.height / 2));
    if (!au || !(au === b || b.contains(au))) {
      return { ok: false, grund: `le centre de ${s} rend « ${au ? au.tagName + "." + String(au.className || "").slice(0, 40) : "rien"} » : recouvert`, boite };
    }
    b.click();
    return { ok: true, boite, title, texte: (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60) };
  }, sel, wahl);
}

/** Ferme le voile de la phase C s il est ouvert, et attend qu il soit parti. */
async function panelZu(page) {
  const da = await evaluateGeduldig(page, () => !!document.querySelector('[data-anker="phasec.voile"]'));
  if (!da) return { ok: true, schon: true };
  const k = await evaluateGeduldig(page, () => {
    const b = ["dokument.schliessen", "akte.schliessen", "phasec.schliessen", "phasec.leer-schliessen"]
      .map((a) => document.querySelector(`[data-anker="${a}"]`)).find(Boolean);
    if (!b) return { ok: false, grund: "voile ouvert sans aucun bouton de fermeture a ancre" };
    b.click();
    return { ok: true, anker: b.getAttribute("data-anker") };
  });
  if (!k.ok) return k;
  const w = await warte(page, () => ({ ok: !document.querySelector('[data-anker="phasec.voile"]') }), null, 10000);
  return w.ok ? { ok: true, anker: k.anker } : { ok: false, grund: "le voile de la phase C ne s est pas ferme en 10 s" };
}

/** Le panneau porte-t-il un document rendu (titre du gabarit dans l en-tete) ? */
const DOK_DA = () => {
  const s = document.querySelector('[data-anker="phasec.panel"] [data-anker="dokument.schirm"]');
  const titel = s && s.querySelector('[data-anker="dokument.kopf"] .dka-titel b');
  const leer = document.querySelector('[data-anker="phasec.leer"]');
  return { ok: !!(titel && (titel.textContent || "").trim()),
    leer: leer ? (leer.textContent || "").replace(/\s+/g, " ").trim().slice(0, 200) : null };
};

/** Porte LNW : vue « ln », onglet LNW-Vorbereitung, B01 choisie. Rend aussi la
 *  semaine affichee (lue dans le titre de la section « zeitraum », avant le
 *  changement d onglet). */
async function zuLnwB01(page, o) {
  const nav = await zuView(page, o, "ln");
  if (!nav.ok) return { ok: false, grund: `vue « ln » non atteinte : ${nav.grund}` };
  // 01.10.2026 · Wortlaut 330 : ON ATTEND LE FAIT. Le bandeau des onglets se
  // monte apres la vue ; chercher l onglet tout de suite rendait « introuvable »
  // sur un ecran encore vide (28 recettes bloquees le 01.10), alors que la sonde
  // voisine u-lnw-vorbereitung, qui attend la semaine d abord, le trouvait.
  const bandeau = await warte(page, () => ({ ok: document.querySelectorAll(".ln-reiter button").length > 0 }), null, 20000);
  if (!bandeau.ok) return { ok: false, grund: "le bandeau des onglets (.ln-reiter) ne s est pas monte en 20 s" };
  const tab = await evaluateGeduldig(page, () => {
    // L onglet « LNW-Vorbereitung » ne porte AUCUNE ancre (LnManagementView,
    // bandeau .ln-reiter) ; il est le voisin immediat de `ln-volet-postfach`.
    const post = document.querySelector('[data-anker="ln-volet-postfach"]');
    let b = post && post.previousElementSibling;
    let wie = "voisin precedent de ln-volet-postfach";
    if (!b || b.tagName !== "BUTTON") {
      b = [...document.querySelectorAll(".ln-reiter button")].find((x) => /LNW/i.test(x.textContent || ""));
      wie = "repli : libelle LNW dans .ln-reiter";
    }
    if (!b) return { ok: false, grund: "onglet LNW-Vorbereitung introuvable (ni voisin de ln-volet-postfach, ni libelle LNW)" };
    if (b.classList.contains("on")) return { ok: true, wie, deja: true };
    b.setAttribute("data-u310-ziel", "lnw-tab");
    return { ok: true, wie };
  });
  if (!tab.ok) return tab;
  if (!tab.deja) {
    const kT = await klick(page, '[data-u310-ziel="lnw-tab"]');
    await evaluateGeduldig(page, () => { for (const x of document.querySelectorAll("[data-u310-ziel]")) x.removeAttribute("data-u310-ziel"); return true; }).catch(() => null);
    if (!kT.ok) return { ok: false, grund: `l onglet LNW-Vorbereitung : ${kT.grund}` };
  }
  const sch = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="ln.lnw-vorbereitung"] [data-anker="lnw.baustelle-waehlen"]') }), null, 20000);
  if (!sch.ok) return { ok: false, grund: "ln.lnw-vorbereitung / lnw.baustelle-waehlen absent 20 s apres l onglet" };
  // Clause 459 : le choix de Baustelle est une JosanWahl (ancre sur le bouton, options feuille ouverte).
  const gew = await wahlSetzen(page, '[data-anker="lnw.baustelle-waehlen"]', B01);
  const mis = gew.ok ? { ok: true, option: String(gew.text || "").replace(/\s+/g, " ").trim().slice(0, 80) }
    : { ok: false, grund: `${B01} absent du choix de Baustelle (${gew.grund})`, options: gew.optionen || [] };
  if (!mis.ok) return mis;
  const vb = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="lnw.schirm"] [data-testid="lnw-vorbereitung"]') }), null, 20000);
  if (!vb.ok) return { ok: false, grund: "la LNW-Vorbereitung de B01 n est pas rendue 20 s apres le choix" };
  return { ok: true, wie: tab.wie, option: mis.option };
}

/** Ouvre le document de B01 par la porte LNW. */
async function lnwDokumentOeffnen(page, o) {
  const z = await panelZu(page);
  if (!z.ok) return { ok: false, grund: z.grund };
  const l = await zuLnwB01(page, o);
  if (!l.ok) return l;
  // WORTLAUT 473, LOT H2 : dans un monde JETABLE (le monde de démo local, qui renaît à chaque chargement),
  // la précondition « une préparation de Leistungsnachweis » se pose par le geste de l'écran lui-même,
  // « Vorbereitung anlegen ». Jamais sur le staging : la variable n'y est pas posée.
  if (process.env.JOSAN_U310_JETABLE === "1") {
    const schon = await evaluateGeduldig(page, () => !![...document.querySelectorAll('[data-anker="lnw.schirm"] [data-testid^="lnwv-oeffnen-"]')].find((x) => !x.disabled));
    if (!schon) {
      const a = await klick(page, '[data-anker="lnw.schirm"] [data-testid^="lnwv-anlegen-"]:not([disabled])');
      if (!a.ok) return { ok: false, grund: `aucune préparation et « Vorbereitung anlegen » refusé : ${a.grund}` };
      await schlaf(2500);
    }
  }
  const knopf = await warte(page, () => {
    const b = [...document.querySelectorAll('[data-anker="lnw.schirm"] [data-testid^="lnwv-oeffnen-"]')].find((x) => !x.disabled);
    return { ok: !!b, n: document.querySelectorAll('[data-anker="lnw.schirm"] [data-testid^="lnwv-oeffnen-"]').length };
  }, null, 15000);
  if (!knopf.ok) return { ok: false, grund: `aucun « Öffnen » actif ([data-testid^="lnwv-oeffnen-"]) pour B01 : la preparation semee n est pas ouvrable (${knopf.n || 0} bouton(s))` };
  const k = await klick(page, '[data-anker="lnw.schirm"] [data-testid^="lnwv-oeffnen-"]:not([disabled])');
  if (!k.ok) return { ok: false, grund: `le bouton d ouverture : ${k.grund}` };
  const w = await warte(page, DOK_DA, null, 30000);
  if (!w.ok) return { ok: false, grund: `le panneau n a pas rendu le document en 30 s${w.leer ? ` — il dit « ${w.leer} »` : ""}` };
  return { ok: true, tuer: "LNW", option: l.option };
}

/** Porte AKTE : vue « postfach », B01, bouton Akte de la carte. Rend la liste
 *  des documents de l Akte (vorlage, etat, piece figee). */
async function akteB01Oeffnen(page, o) {
  const z = await panelZu(page);
  if (!z.ok) return { ok: false, grund: z.grund };
  const nav = await zuView(page, o, "postfach");
  if (!nav.ok) return { ok: false, grund: `vue « postfach » non atteinte : ${nav.grund}` };
  // Lot H2 : le choix de Baustelle du Postfach est une JosanWahl (clause 459) ; on ouvre chaque liste
  // de l ecran, on choisit celle qui porte le chantier (u-akte.schirm.mjs#postfachBaustelle fait de meme).
  let gewaehlt = false;
  for (let essai = 0; essai < 20 && !gewaehlt; essai++) {
    const n = await evaluateGeduldig(page, () => document.querySelectorAll(".content .jw-knopf, .content select").length);
    for (let i = 0; i < n && !gewaehlt; i++) {
      const auf = await evaluateGeduldig(page, (idx) => { const el = document.querySelectorAll(".content .jw-knopf, .content select")[idx]; if (!el || el.tagName === "SELECT") return false; if (el.getAttribute("aria-expanded") !== "true") el.click(); return true; }, i);
      if (!auf) continue;
      await schlaf(250);
      gewaehlt = await evaluateGeduldig(page, (nom) => { const z = [...document.querySelectorAll(".jw-blatt .jw-zeile")].find((x) => (x.textContent || "").includes(nom)); if (!z) return false; z.click(); return true; }, B01);
      if (!gewaehlt) { await page.keyboard.press("Escape").catch(() => null); await schlaf(150); }
    }
    if (!gewaehlt) await schlaf(1000);
  }
  if (!gewaehlt) return { ok: false, grund: `aucun choix de Baustelle qui porte ${B01} dans le Baustellen-Postfach` };
  // Le bouton « Akte » de la carte ne porte AUCUNE ancre (BaustellenPostfach,
  // bloc « LES TROIS PORTES DU DOSSIER ») : c est le premier des trois boutons
  // de la rangee .kf-lt-akt qui en porte exactement trois.
  const AKTE_KNOPF = (nom) => {
    for (const karte of document.querySelectorAll(".ln-card")) {
      if (!(karte.textContent || "").includes(nom)) continue;
      const rangee = [...karte.querySelectorAll(".kf-lt-akt")].find((r) => r.querySelectorAll(":scope > button").length === 3);
      const b = rangee && rangee.querySelector(":scope > button");
      if (b) return { ok: !b.disabled, title: b.getAttribute("title") || "" };
    }
    return { ok: false };
  };
  const porte = await warte(page, AKTE_KNOPF, B01, 20000);
  if (!porte.ok) return { ok: false, grund: "la carte de B01 ne montre pas la rangee de ses trois portes (Akte, Checkliste, Kontrolle)" };
  // Une MARQUE posee sur le bouton trouve, pour que le geste mesure (klick)
  // le vise sans ancre ; elle est retiree juste apres.
  const markiert = await evaluateGeduldig(page, (nom) => {
    for (const karte of document.querySelectorAll(".ln-card")) {
      if (!(karte.textContent || "").includes(nom)) continue;
      const rangee = [...karte.querySelectorAll(".kf-lt-akt")].find((r) => r.querySelectorAll(":scope > button").length === 3);
      const b = rangee && rangee.querySelector(":scope > button");
      if (!b || b.disabled) continue;
      b.setAttribute("data-u310-ziel", "akte");
      return true;
    }
    return false;
  }, B01);
  if (!markiert) return { ok: false, grund: "le bouton Akte de la carte de B01 a disparu entre la mesure et le clic" };
  const kA = await klick(page, '[data-u310-ziel="akte"]');
  await evaluateGeduldig(page, () => { for (const x of document.querySelectorAll("[data-u310-ziel]")) x.removeAttribute("data-u310-ziel"); return true; }).catch(() => null);
  if (!kA.ok) return { ok: false, grund: `le bouton Akte de la carte de B01 : ${kA.grund}` };
  const akte = await warte(page, () => {
    const s = document.querySelector('[data-anker="phasec.panel"] [data-anker="akte.dokumente"]');
    const btn = s ? s.querySelectorAll('[data-anker="akte.dokument-oeffnen"]').length : 0;
    return { ok: btn > 0, sektion: !!s, hinweis: s ? ((s.querySelector(".akt-hinweis") || {}).textContent || "").trim().slice(0, 160) : null };
  }, null, 30000);
  if (!akte.ok) return { ok: false, grund: akte.sektion ? `l Akte de B01 ne liste aucun document (akte.dokumente dit « ${akte.hinweis || ""} »)` : "akte.dokumente absent du panneau 30 s apres le bouton Akte", lu: { hinweis: akte.hinweis } };
  const dokumente = await evaluateGeduldig(page, () => [...document.querySelectorAll('[data-anker="akte.dokument-oeffnen"]')].map((b, i) => ({
    i, vorlage: ((b.querySelector(".akt-d-nr") || {}).textContent || "").trim(),
    zustand: ((b.querySelector(".wchip") || {}).textContent || "").trim(),
    version: ((b.querySelector(".akt-d-v") || {}).textContent || "").trim(),
    fix: !!b.querySelector(".akt-d-fix"),
  })));
  return { ok: true, dokumente };
}

// ------------------------------------------------------------
//  LA LECTURE DE L ECRAN, EN UNE PASSE, PAR SES ANCRES
// ------------------------------------------------------------
const LIES_DOK = () => {
  const t = (e) => (e && (e.textContent || "").replace(/\s+/g, " ").trim()) || "";
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const s = document.querySelector('[data-anker="phasec.panel"] [data-anker="dokument.schirm"]');
  if (!s) { const l = document.querySelector('[data-anker="phasec.leer"]'); return { offen: false, leer: l ? t(l).slice(0, 200) : null }; }
  const q = (sel, r) => (r || s).querySelector(sel);
  const qa = (sel, r) => [...(r || s).querySelectorAll(sel)];
  const chip = (e) => (e ? { text: t(e), tag: e.tagName, klasse: String(e.className || "") } : null);
  const knopf = (a) => { const b = q(`[data-anker="${a}"]`); return b ? { da: true, off: !!b.disabled, title: b.getAttribute("title") || "", text: t(b).slice(0, 90), boite: box(b) } : { da: false }; };
  const vorDem = (a, b) => !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING));
  const ANKER = ["dokument.bearbeiten", "dokument.freigeben", "dokument.korrektur-anfordern", "dokument.pdf-ansehen",
    "dokument.pdf", "dokument.drucken", "dokument.archivieren", "dokument.whatsapp", "dokument.app-senden",
    "dokument.zurueck-an-manager", "dokument.versenden", "dokument.unterschrieben", "dokument.abgelehnt",
    "dokument.neue-version", "dokument.rueckgabe-waehlen", "dokument.schliessen"];
  const kopf = q('[data-anker="dokument.kopf"]');
  const offen = q('[data-anker="dokument.offen"]');
  const syn = q('[data-anker="dokument.synthese"]');
  const dim = q('[data-anker="dokument.dimensionen"]');
  const um = q('[data-anker="dokument.umlauf"]');
  const emp = q('[data-anker="dokument.empfaenger"]');
  const sam = q('[data-anker="dokument.sammelverantwortlicher"]');
  const vor = q('[data-anker="dokument.vorschau"]');
  const uz = q('[data-anker="dokument.unterschriften"]');
  const vers = q('[data-anker="dokument.versionen"]');
  const ka = q('[data-anker="dokument.korrekturanfragen"]');
  const pa = q('[data-anker="dokument.pdf-ansicht"]');
  const wahl = sam && q('[data-anker="dokument.sammelverantwortlicher-waehlen"]', sam);
  return {
    offen: true, lang: document.documentElement.lang || "",
    kopf: kopf ? {
      titel: t(q(".dka-titel b", kopf)), zustand: chip(q('[data-testid="dka-zustand"]', kopf)),
      freigabe: (() => { const f = q('[data-testid="dka-freigabe"]', kopf); return f ? { text: t(f), title: f.getAttribute("title") || "" } : null; })(),
      teilweise: chip(q('[data-testid="dka-teilweise"]', kopf)), verteilt: !!q('[data-testid="dka-verteilt"]', kopf),
      meta: t(q(".dka-meta", kopf)).slice(0, 160),
    } : null,
    knoepfe: Object.fromEntries(ANKER.map((a) => [a, knopf(a)])),
    aktionen: box(q('[data-anker="dokument.aktionen"]')),
    offenListe: offen ? {
      titel: t(q("h4", offen)), leer: t(q(".dka-leer", offen)) || null,
      eintraege: qa("li", offen).map((li) => ({ label: t(q(".dka-e-label", li)), pflicht: li.classList.contains("dka-pflicht"),
        pflichtChip: chip(q(".wchip.red", li)), grund: t(q(".dka-e-grund", li)) })),
    } : null,
    synthese: syn ? {
      vorDerVorschau: vorDem(syn, vor),
      zeilen: qa("li", syn).map((li) => ({ id: li.getAttribute("data-testid"), label: t(q(".dka-e-label", li)), chip: chip(q(".wchip", li)), grund: t(q(".dka-e-grund", li)).slice(0, 160) })),
    } : null,
    dimensionen: dim ? {
      vorDerVorschau: vorDem(dim, vor), satz: t(q('[data-testid="dka-synthese-satz"]', dim)), naechste: t(q('[data-testid="dka-naechste-aktion"]', dim)),
      dims: qa("li[data-dimension]", dim).map((li) => ({ k: li.getAttribute("data-dimension"), lage: li.getAttribute("data-lage"), label: t(q(".dka-e-label", li)), chip: chip(q(".wchip", li)) })),
    } : null,
    umlauf: um ? {
      hinweis: qa(".dka-hinweis", um).map(t), leer: t(q(".dka-leer", um)),
      fakten: qa("li[data-umlauf]", um).map((li) => ({ art: li.getAttribute("data-umlauf"), label: t(q(".dka-e-label", li)), chip: chip(q(".wchip", li)), von: t(q(".dka-e-grund", li)) })),
    } : null,
    empfaenger: emp ? {
      titel: t(q("h4", emp)), leer: t(q(":scope > .dka-leer", emp)) || null,
      personen: qa(".dka-empf > li", emp).map((li) => {
        const c = q('input[data-anker="dokument.empfaenger-waehlen"]', li);
        return { name: t(q(".dka-e-label", li)), kasten: !!c, an: c ? !!c.checked : null, sakra: !!q(".wchip.blue", li),
          team: !!q(".wchip.slate", li), ohneZugang: chip(q(".wchip.amber", li)), funktionen: t(q(".dka-e-grund", li)).slice(0, 80) };
      }),
      sperre: t(q('[data-testid="dka-versandsperre"]', emp)) || null,
    } : null,
    sammel: sam ? {
      hinweis: t(q(".dka-hinweis", sam)) || null, fehlt: t(q('[data-testid="dka-sammel-fehlt"]', sam)) || null,
      wahl: wahl ? (wahl.tagName === "SELECT" ? { wert: wahl.value, optionen: [...wahl.options].map((x) => ({ v: x.value, t: t(x) })) }
        : { wert: (q(".jw-wert", wahl) && q(".jw-wert", wahl).classList.contains("jw-leer")) ? "" : t(q(".jw-wert", wahl)), optionen: null, josanWahl: true }) : null,
    } : null,
    vorschau: vor ? {
      offen: qa(".dka-wert.offen", vor).map(t),
      kaesten: qa(".dka-box", vor).map((b) => ({ html: b.innerHTML, nach: getComputedStyle(b, "::after").content, vor: getComputedStyle(b, "::before").content })),
      signaturBilder: qa("img.dka-sign-bild", vor).length,
      frei: qa("td.dka-frei", vor).map(t), zellen: qa("td", vor).length,
    } : null,
    zonen: uz ? qa('[data-anker="dokument.unterschrift-zone"]', uz).map((li) => ({
      zone: li.getAttribute("data-zone"), label: t(q(".dka-e-label", li)), chip: chip(q(".wchip", li)),
      grund: qa(".dka-e-grund", li).map(t).filter(Boolean), oeffnen: !!q('[data-anker="dokument.unterschrift-oeffnen"]', li),
      kundenmodus: !!q('[data-anker="dokument.kundenmodus-oeffnen"]', li), pad: !!q('[data-anker="dokument.unterschrift-pad"]', li),
    })) : null,
    versionen: vers ? qa("li.dka-version", vers).map((li) => {
      const b = q('[data-anker="dokument.version-oeffnen"]', li);
      return { aktuell: li.classList.contains("aktuell"), id: b ? b.getAttribute("data-testid") : null, chip: chip(q(".wchip", li)) };
    }) : null,
    korrekturanfragen: ka ? qa("li", ka).map((li) => ({ art: li.getAttribute("data-art"), label: t(q(".dka-e-label", li)), texte: qa(".dka-e-grund", li).map(t) })) : [],
    refus: t(q('[data-anker="dokument.refus"]')) || null,
    pdfAnsicht: pa ? (() => { const imgs = qa("img.dka-pdf-seite", pa); return { bilder: imgs.length, gemalt: imgs.filter((i) => i.complete && i.naturalWidth > 0).length, breiten: imgs.map((i) => i.naturalWidth), canvas: qa("canvas", pa).length }; })() : null,
  };
};
// Lot H2 : les options d une JosanWahl (clause 459) n existent que feuille ouverte ; elles se lisent
// en ouvrant la feuille, puis elle se referme sans rien choisir.
const lies = async (page) => {
  const d = await evaluateGeduldig(page, LIES_DOK);
  if (d && d.sammel && d.sammel.wahl && d.sammel.wahl.josanWahl) {
    const opts = await wahlOptionen(page, '[data-anker="dokument.sammelverantwortlicher-waehlen"]');
    d.sammel.wahl.optionen = (opts || []).map((x, i) => ({ v: i === 0 && /^—|wählen|gewählt/i.test(x.text) ? "" : x.text, t: x.text }));
    // l option vide montrée sur le bouton (« Noch nicht gewählt ») vaut « rien de choisi »
    if (d.sammel.wahl.optionen[0] && d.sammel.wahl.optionen[0].v === "" && d.sammel.wahl.wert === d.sammel.wahl.optionen[0].t) d.sammel.wahl.wert = "";
  }
  return d;
};
const signiert = (d) => (d.zonen || []).filter((z) => z.chip && /\bgreen\b/.test(z.chip.klasse)).length;

// ------------------------------------------------------------
//  LE PDF QUI DESCEND, INTERCEPTE AVANT LE DISQUE.
//  `pdfHerunterladen` (src/lib/dokument/geraet.js) pose un <a download
//  href="blob:..."> et l appelle par `a.click()`. Le crochet garde le lien,
//  lit ses octets, et ne laisse pas le clic natif partir : rien n atteint le
//  disque de la machine, et la piece se lit quand meme.
// ------------------------------------------------------------
const HAKEN_AN = () => {
  if (window.__u310Haken) return { ok: true, schon: true };
  window.__u310dl = [];
  window.__u310Haken = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function () {
    if (this.download && /^(blob|data):/.test(this.href || "")) {
      const e = { name: this.download, art: String(this.href).slice(0, 5), t: Date.now(), fertig: false };
      window.__u310dl.push(e);
      fetch(this.href).then((r) => r.arrayBuffer()).then(async (buf) => {
        const u8 = new Uint8Array(buf);
        e.groesse = u8.length;
        e.kopf = String.fromCharCode(...u8.slice(0, 5));
        const h = await crypto.subtle.digest("SHA-256", buf);
        e.sha = [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
        const txt = new TextDecoder("latin1").decode(u8);
        e.seiten = (txt.match(/\/Type\s*\/Page[^s]/g) || []).length;
        e.bilder = [...txt.matchAll(/\/Subtype\s*\/Image[\s\S]{0,400}?\/Width\s+(\d+)[\s\S]{0,120}?\/Height\s+(\d+)/g)].map((m) => `${m[1]}x${m[2]}`);
        e.bilderRoh = (txt.match(/\/Subtype\s*\/Image/g) || []).length;
        e.fertig = true;
      }).catch((err) => { e.fehler = String(err).slice(0, 120); e.fertig = true; });
      return undefined;
    }
    return window.__u310Haken.call(this);
  };
  return { ok: true };
};
const HAKEN_AB = () => {
  if (window.__u310Haken) { HTMLAnchorElement.prototype.click = window.__u310Haken; delete window.__u310Haken; }
  return true;
};
const HAKEN_FERTIG = (n) => {
  const l = window.__u310dl || [];
  return { ok: l.filter((e) => e.fertig).length >= n, liste: l };
};

// ------------------------------------------------------------
//  LES RECETTES
// ------------------------------------------------------------

/** Le document de B01 est-il ouvert par la porte LNW ? Sinon, l ouvrir. Une
 *  porte qui a echoue deux fois n est plus retentee : les recettes suivantes
 *  rendent BLOCKED avec son motif, au lieu de payer 60 s chacune. */
async function sicher(page, o, ctx) {
  if (ctx.lnwKaputt && ctx.lnwVersuche >= 2) return { ok: false, grund: ctx.lnwKaputt };
  if (ctx.tuer === "LNW") {
    const d = await evaluateGeduldig(page, DOK_DA);
    if (d.ok) return { ok: true };
  }
  ctx.lnwVersuche = (ctx.lnwVersuche || 0) + 1;
  const r = await lnwDokumentOeffnen(page, o);
  if (!r.ok) { ctx.lnwKaputt = r.grund; ctx.tuer = null; return r; }
  ctx.lnwKaputt = null; ctx.tuer = "LNW";
  return r;
}
const ohneTuer = (r) => ({ statut: "BLOCKED", grund: `le document de ${B01} n a pas ete ouvert par la porte LNW : ${r.grund}` });

async function r1(page, o, ctx) {
  const a = await akteB01Oeffnen(page, o);
  ctx.tuer = null;
  if (!a.ok) return { statut: "BLOCKED", grund: `l Akte de ${B01} n a pas ete atteinte : ${a.grund}`, lu: a.lu };
  const ln = a.dokumente.find((x) => /^LNW-/i.test(x.vorlage));
  if (!ln) return { statut: "BLOCKED", grund: `l Akte de ${B01} ne liste aucun Leistungsnachweis (vorlage LNW-*)`, lu: { akte_dokumente: a.dokumente } };
  const k = await klick(page, '[data-anker="akte.dokument-oeffnen"]', ln.i);
  if (!k.ok) return { statut: "BLOCKED", grund: `akte.dokument-oeffnen : ${k.grund}`, lu: { akte_dokumente: a.dokumente } };
  const w = await warte(page, DOK_DA, null, 30000);
  if (!w.ok) return { statut: "FAIL", grund: `akte.dokument-oeffnen clique, mais le panneau ne rend pas le document en 30 s${w.leer ? ` : il dit « ${w.leer} »` : ""}`, lu: { akte_dokument: ln } };
  ctx.tuer = "AKTE";
  const d = await lies(page);
  const z = d.kopf && d.kopf.zustand;
  const lu = { tuer: "akte.dokument-oeffnen", akte_dokument: ln, titel: d.kopf && d.kopf.titel, pastille: z, meta: d.kopf && d.kopf.meta };
  if (!d.kopf || !d.kopf.titel) return { statut: "FAIL", grund: "dokument.kopf ne porte pas le titre du gabarit", lu };
  if (!z || !z.text) return { statut: "FAIL", grund: "dokument.kopf ne porte aucune pastille d etat (dka-zustand)", lu };
  if (z.tag !== "SPAN" || !/\bwchip\b/.test(z.klasse)) return { statut: "FAIL", grund: `l etat n est pas porte par une pastille (element ${z.tag}, classe « ${z.klasse} »)`, lu };
  if (ln.zustand && ln.zustand !== z.text) return { statut: "FAIL", grund: `la pastille de l en-tete dit « ${z.text} », la liste de l Akte dit « ${ln.zustand} »`, lu };
  return { statut: "PASS", lu };
}

async function r2(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  const L = d.offenListe;
  if (!L) return { statut: "FAIL", grund: "dokument.offen absent de l ecran", lu: { offen: false } };
  const lu = { titel: L.titel, manques: L.eintraege.length, obligatoires: L.eintraege.filter((e) => e.pflicht).length, exemples: L.eintraege.slice(0, 8) };
  if (!L.eintraege.length) return { statut: "BLOCKED", grund: `aucun manque sur ce document (dokument.offen dit « ${L.leer || ""} ») : la recette n a pas d objet ; precondition : un document avec une valeur « zu ergänzen »`, lu };
  const sansLabel = L.eintraege.filter((e) => !e.label);
  const pflichtFaux = L.eintraege.filter((e) => e.pflicht && (!e.pflichtChip || !e.pflichtChip.text || !e.grund));
  if (!lu.obligatoires) lu.non_exerce = ["aucun manque obligatoire : la pastille « Pflicht » et son motif n ont pas d objet ici"];
  if (sansLabel.length) return { statut: "FAIL", grund: `${sansLabel.length} manque(s) sans libelle`, lu };
  if (pflichtFaux.length) return { statut: "FAIL", grund: `${pflichtFaux.length} manque(s) obligatoire(s) sans pastille Pflicht ou sans motif : ${JSON.stringify(pflichtFaux.slice(0, 3))}`, lu };
  return { statut: "PASS", lu };
}

async function r3(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  const v = d.vorschau;
  if (!v) return { statut: "FAIL", grund: "dokument.vorschau absent", lu: { vorschau: false } };
  const mots = [...new Set(v.offen)];
  const nSig = signiert(d);
  const lu = { valeurs_absentes: v.offen.length, mots_lus: mots, cases: v.kaesten.length, signatures_dessinees: v.signaturBilder, zones_signees: nSig, lang: d.lang, non_exerce: [] };
  if (!v.offen.length) lu.non_exerce.push("aucune valeur absente dans l apercu");
  if (!v.kaesten.length) lu.non_exerce.push("ce gabarit ne porte aucune case a cocher (dka-box)");
  if (!v.offen.length && !v.kaesten.length) return { statut: "BLOCKED", grund: "ni valeur absente ni case a cocher dans l apercu : la recette n a pas d objet sur ce document", lu };
  if (mots.length && !mots.every((m) => /zu erg(ä|ae)nzen/i.test(m))) {
    return deutsch(d.lang) ? { statut: "FAIL", grund: `une valeur absente ne s ecrit pas « zu ergänzen » : ${JSON.stringify(mots.slice(0, 4))}`, lu }
      : { statut: "BLOCKED", grund: `l ecran est en langue « ${d.lang} » : le mot du manque ne se compare qu en allemand`, lu };
  }
  const pleines = v.kaesten.filter((b) => b.html !== "" || !["none", "normal", '""'].includes(b.nach) || !["none", "normal", '""'].includes(b.vor));
  if (pleines.length) return { statut: "FAIL", grund: `${pleines.length} case(s) a cocher ne sont pas vides : ${JSON.stringify(pleines.slice(0, 2))}`, lu };
  if (v.signaturBilder > 0 && nSig === 0) return { statut: "FAIL", grund: `${v.signaturBilder} signature(s) dessinee(s) dans l apercu alors qu aucune zone n est signee`, lu };
  if (v.signaturBilder > 0) return { statut: "BLOCKED", grund: `le document porte deja ${nSig} zone(s) signee(s) : la recette veut une piece sans signature`, lu };
  return { statut: "PASS", lu };
}

async function r4(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  const p = d.knoepfe["dokument.pdf"];
  if (!p.da) return { statut: "FAIL", grund: "dokument.pdf absent de dokument.aktionen", lu: { knopf: p } };
  await evaluateGeduldig(page, HAKEN_AN);
  try {
    const k = await klick(page, '[data-anker="dokument.pdf"]');
    if (!k.ok) return { statut: k.desactive ? "FAIL" : "BLOCKED", grund: `dokument.pdf : ${k.grund}`, lu: { knopf: p } };
    const w = await warte(page, HAKEN_FERTIG, 1, 45000, 600);
    const dl = (w.liste || [])[0] || null;
    const nSig = signiert(d);
    const frei = (d.vorschau && d.vorschau.frei) || [];
    const lu = { knopf: p.text, datei: dl && dl.name, octets: dl && dl.groesse, entete: dl && dl.kopf, sha256: dl && dl.sha && dl.sha.slice(0, 16),
      pages: dl && dl.seiten, images: dl && dl.bilder, images_brutes: dl && dl.bilderRoh, zones_signees: nSig,
      bureau_cellules: frei.length, bureau_cellules_remplies: frei.filter(Boolean).length, non_exerce: [] };
    ctx.pdfSha = dl && dl.sha;
    if (!w.ok || !dl) return { statut: "FAIL", grund: "aucun PDF n est descendu en 45 s apres dokument.pdf (aucun <a download> appele)", lu };
    if (dl.fehler) return { statut: "BLOCKED", grund: `la piece descendue n a pas pu etre relue : ${dl.fehler}`, lu };
    if (dl.kopf !== "%PDF-" || !(dl.groesse > 1000)) return { statut: "FAIL", grund: `la piece descendue n est pas un PDF (entete « ${dl.kopf} », ${dl.groesse} octets)`, lu };
    if (nSig > 0) return { statut: "BLOCKED", grund: `le document porte deja ${nSig} zone(s) signee(s) : la recette veut une piece sans signature`, lu };
    // Le logo de l en-tete (et son masque alpha) est la seule image d un tirage
    // sans signature : deux dimensions distinctes ou plus disent un trait.
    const dims = [...new Set(dl.bilder || [])];
    if (dims.length > 1) return { statut: "FAIL", grund: `le PDF porte ${dims.length} images de dimensions distinctes (${dims.join(", ")}) alors qu aucune zone n est signee`, lu };
    if (!frei.length) lu.non_exerce.push("ce gabarit n a pas de colonne du bureau (td.dka-frei) : le numero de bureau n a pas d objet");
    if (frei.some(Boolean)) return { statut: "FAIL", grund: `une colonne du bureau porte une valeur : ${JSON.stringify(frei.filter(Boolean).slice(0, 3))}`, lu };
    return { statut: "PASS", lu };
  } finally {
    await evaluateGeduldig(page, HAKEN_AB).catch(() => null);
  }
}

async function r5(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  const e = d.empfaenger;
  if (!e) return { statut: "BLOCKED", grund: "dokument.empfaenger n est pas rendu : l hote n a pas lu les personnes (document sans chantier lisible, empfaenger null)", lu: { empfaenger: null } };
  const lu = { titel: e.titel, personnes: e.personen.map((x) => ({ name: x.name, case: x.kasten, sakra: x.sakra, equipe: x.team, sans_acces: !!x.ohneZugang })), non_exerce: [] };
  if (!e.personen.length) return { statut: "BLOCKED", grund: `aucune personne dans le plan pour ce document (« ${e.leer || ""} »)`, lu };
  const sansNom = e.personen.filter((x) => !x.name);
  const sansFiche = e.personen.filter((x) => !x.kasten);
  const faux = e.personen.filter((x) => (x.kasten && x.ohneZugang) || (!x.kasten && !(x.ohneZugang && x.ohneZugang.text)));
  if (!sansFiche.length) lu.non_exerce.push("aucune personne sans fiche : la mention « ohne Zugang zur App » n a pas d objet ici");
  if (sansNom.length) return { statut: "FAIL", grund: `${sansNom.length} destinataire(s) sans nom`, lu };
  if (faux.length) return { statut: "FAIL", grund: `case et mention « ohne Zugang » ne s excluent pas : ${JSON.stringify(faux.slice(0, 3))}`, lu };
  return { statut: "PASS", lu };
}

const SYN_PFLICHT = ["dka-synthese-pflicht", "dka-synthese-funktion", "dka-synthese-feldmeldung", "dka-synthese-zonen"];
function syntheseUrteil(d) {
  const sy = d.synthese;
  if (!sy) return { statut: "FAIL", grund: "dokument.synthese absent sur un Leistungsnachweis", lu: { synthese: null } };
  const lu = { avant_apercu: sy.vorDerVorschau, lignes: sy.zeilen.map((z) => ({ id: z.id, label: z.label, pastille: z.chip && z.chip.text, classe: z.chip && z.chip.klasse })) };
  const fehlt = SYN_PFLICHT.filter((id) => !sy.zeilen.some((z) => z.id === id));
  if (sy.zeilen.length !== 4) lu.remarque = `l ecran porte ${sy.zeilen.length} lignes (la recette en nomme quatre ; la cinquieme est l ecart commande/confirme de la decision 39)`;
  if (fehlt.length) return { statut: "FAIL", grund: `ligne(s) de synthese absente(s) : ${fehlt.join(", ")}`, lu };
  if (!sy.vorDerVorschau) return { statut: "FAIL", grund: "la synthese n est pas AVANT l apercu (dokument.vorschau)", lu };
  const vide = sy.zeilen.filter((z) => !z.chip || !z.chip.text);
  if (vide.length) return { statut: "FAIL", grund: `ligne(s) sans pastille : ${vide.map((z) => z.id).join(", ")}`, lu };
  // Trois etats : un inconnu ne se montre jamais en zero vert, un zero mesure
  // ne se montre jamais en gris.
  const faux = sy.zeilen.filter((z) => (/\bslate\b/.test(z.chip.klasse) && /^0$/.test(z.chip.text))
    || (/nicht gemessen/i.test(z.chip.text) && /\bgreen\b/.test(z.chip.klasse)));
  if (faux.length) return { statut: "FAIL", grund: `une ligne non mesuree se montre comme un fait : ${JSON.stringify(faux.map((z) => [z.id, z.chip.text, z.chip.klasse]))}`, lu };
  return { statut: "PASS", lu };
}
function dimensionenUrteil(d) {
  const D = d.dimensionen;
  if (!D) return { statut: "FAIL", grund: "dokument.dimensionen absent", lu: { dimensionen: null } };
  const lu = { phrase: D.satz, prochaine_action: D.naechste, dimensions: D.dims.map((x) => ({ k: x.k, lage: x.lage, pastille: x.chip && x.chip.text, classe: x.chip && x.chip.klasse })) };
  const noetig = ["inhalt", "unterschriften", "umlauf", "rueckgabe", "kontrolle"];
  const fehlt = noetig.filter((k) => !D.dims.some((x) => x.k === k));
  if (fehlt.length) return { statut: "FAIL", grund: `dimension(s) absente(s) : ${fehlt.join(", ")}`, lu };
  const ohne = D.dims.filter((x) => !x.chip || !x.chip.text);
  if (ohne.length) return { statut: "FAIL", grund: `dimension(s) sans phrase : ${ohne.map((x) => x.k).join(", ")}`, lu };
  const gruenUnbekannt = D.dims.filter((x) => x.lage === "nicht_gemessen" && !/\bslate\b/.test(x.chip.klasse));
  if (gruenUnbekannt.length) return { statut: "FAIL", grund: `une situation non mesuree ne porte pas la pastille neutre : ${JSON.stringify(gruenUnbekannt.map((x) => [x.k, x.chip.klasse]))}`, lu };
  if (!D.satz) return { statut: "FAIL", grund: "la phrase de synthese des dimensions est vide", lu };
  if (!D.naechste) return { statut: "FAIL", grund: "la prochaine action utile n est pas dite", lu };
  return { statut: "PASS", lu };
}
async function r6(page, o, ctx) { const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s); return syntheseUrteil(await lies(page)); }
async function r7(page, o, ctx) { const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s); return dimensionenUrteil(await lies(page)); }
async function r23(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  const a = syntheseUrteil(d); const b = dimensionenUrteil(d);
  const lu = { synthese: a.lu, dimensionen: b.lu };
  if (a.statut !== "PASS") return { statut: a.statut, grund: `synthese : ${a.grund}`, lu };
  if (b.statut !== "PASS") return { statut: b.statut, grund: `dimensions : ${b.grund}`, lu };
  return { statut: "PASS", lu };
}

/** r8 et r21 : la premiere moitie se relit, la seconde ecrit. */
async function freigabeErsteHaelfte(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  const pflicht = ((d.offenListe && d.offenListe.eintraege) || []).filter((e) => e.pflicht);
  const f = d.knoepfe["dokument.freigeben"];
  const lu = { obligatoires_ouvertes: pflicht.map((e) => e.label), freigeben: f, deja_libere: d.kopf && d.kopf.freigabe };
  if (d.kopf && d.kopf.freigabe && ctx.h2Freigabe) return { statut: "PASS", lu: { ...lu, liberee_dans_ce_tour: ctx.h2Freigabe } };
  if (d.kopf && d.kopf.freigabe) return { statut: "BLOCKED", grund: "cette version est deja libéree (« Bereit zur Unterschrift ») : dokument.freigeben n a plus lieu d etre ; precondition : une version non libéree avec une Pflichtangabe ouverte", lu };
  if (!pflicht.length) return { statut: "BLOCKED", grund: "aucune Pflichtangabe ouverte sur ce document : precondition absente", lu };
  if (!f.da) return { statut: "FAIL", grund: "dokument.freigeben absent sur un Leistungsnachweis non libéré (l hote cable onFreigeben, le profil ecrit « dateien »)", lu };
  // WORTLAUT 473, LOT H2 — RECETTE CORRIGEE AU REGISTRE. Decision de le propriétaire du 02.10.2026 (vertrauen.js,
  // freigabePflichtPruefen) : « des que le LN-Manager freigeben, ca doit etre considere comme complet ».
  // Une Pflichtangabe ouverte ne refuse plus la liberation : le bouton reste ACTIF, la Pflichtangabe reste
  // nommee (« Noch zu ergänzen »), et le clic pose « Bereit zur Unterschrift » avec le nom et l heure.
  if (f.off) return { statut: "FAIL", grund: `dokument.freigeben est grise alors que la decision du 02.10 laisse liberer un LN incomplet (title « ${f.title} »)`, lu };
  if (process.env.JOSAN_U310_JETABLE !== "1") return { statut: "BLOCKED", lu, grund: "premiere moitie RELUE (actif, Pflichtangabe nommee) ; la liberation est une decision non reversible : jouee seulement dans le monde jetable" };
  const k = await klick(page, '[data-anker="dokument.freigeben"]');
  if (!k.ok) return { statut: "FAIL", grund: `dokument.freigeben : ${k.grund}`, lu };
  await schlaf(800);
  await evaluateGeduldig(page, () => { const b = document.querySelector(".frage-box .m-actions .btn-prim"); if (b && !b.disabled) b.click(); return true; }).catch(() => null);
  const w = await warte(page, () => { const k2 = document.querySelector('[data-anker="dokument.kopf"] [data-testid="dka-freigabe"]'); return { ok: !!k2, text: k2 ? (k2.textContent || "").replace(/\s+/g, " ").trim() : null }; }, null, 20000);
  const d2 = await lies(page);
  const nochOffen = ((d2.offenListe && d2.offenListe.eintraege) || []).filter((e) => e.pflicht).map((e) => e.label);
  lu.apres = { pastille: w.text, pflicht_toujours_nommee: nochOffen.length > 0 };
  if (!w.ok) return { statut: "FAIL", grund: "apres dokument.freigeben, dokument.kopf ne porte pas « Bereit zur Unterschrift »", lu };
  if (deutsch(d.lang) && !/Bereit zur Unterschrift/.test(w.text || "")) return { statut: "FAIL", grund: `la pastille de liberation dit « ${w.text} »`, lu };
  if (!nochOffen.length) return { statut: "FAIL", grund: "apres la liberation, la Pflichtangabe ouverte n est plus nommee (elle a disparu au lieu de rester « Noch zu ergänzen »)", lu };
  ctx.h2Freigabe = lu.apres;
  return { statut: "PASS", lu };
}
async function freigabeRuecknahme(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  // r9 et r22 sont la MÊME recette (même geste, même lecture) : le second rend le verdict lu par le premier,
  // au lieu de corriger une seconde fois un document dont la libération vient d etre reprise.
  if (ctx.freigabeRuecknahme) return ctx.freigabeRuecknahme;
  if (process.env.JOSAN_U310_JETABLE === "1") {
    ctx.freigabeRuecknahme = await freigabeRuecknahmeJetable(page, d);
    return ctx.freigabeRuecknahme;
  }
  return { statut: "BLOCKED", lu: { libere_maintenant: d.kopf && d.kopf.freigabe, bearbeiten: d.knoepfe["dokument.bearbeiten"] },
    grund: "la recette exige une version libéree PUIS une cellule corrigee et enregistree : deux ecritures non reversibles (decision de libération, valeur « von Hand ») ; « Freigabe zur Unterschrift zurückgenommen » se lit ensuite au Verlauf du systeme (aktionen.js), le Verlauf du document dit « Freigabe zurückgenommen: der Entwurf wurde nach der Freigabe geändert ». Precondition : accord de le propriétaire, ou un document U310 seme et libéré pour cela" };
}

async function freigabeRuecknahmeJetable(page, d) {
  {
    // Lot H4 (517), MONDE JETABLE : libérer, puis corriger une cellule par le bouton de correction, puis relire.
    const zaehle = () => page.evaluate(async () => { const st = await import("/src/lib/storage.js"); return ((await st.sGet("state:eventlog", [])) || []).filter((e) => e && e.aktion === "ausgangsdokument_freigabe_zurueck").length; });
    const lu = { avant: d.kopf && d.kopf.freigabe };
    if (!(d.kopf && d.kopf.freigabe)) {
      const f = await klick(page, '[data-anker="dokument.freigeben"]');
      if (!f.ok) return { statut: "BLOCKED", lu, grund: `la libération ne se pose pas : ${f.grund}` };
      await schlaf(500);
      await evaluateGeduldig(page, () => { const b = [...document.querySelectorAll(".frage-box .m-actions button")]; const x = b[b.length - 1]; if (x && !x.disabled) x.click(); return true; });
      await warte(page, () => ({ ok: !!document.querySelector('[data-testid="dka-freigabe"]') }), null, 8000);
    }
    const d1 = await lies(page);
    lu.liberee = d1.kopf && d1.kopf.freigabe;
    if (!lu.liberee) return { statut: "BLOCKED", lu, grund: "après « Zur Unterschrift freigeben », la pastille de libération n apparaît pas : la précondition n est pas posée" };
    const v0 = await zaehle();
    const offen = await page.evaluate(() => !!document.querySelector('[data-anker="lnw-bearbeiten"]'));
    if (!offen) { const k = await klick(page, '[data-anker="dokument.bearbeiten"]'); if (!k.ok) return { statut: "FAIL", lu, grund: `dokument.bearbeiten : ${k.grund}` }; await schlaf(1500); }
    const gesetzt = await page.evaluate(() => {
      const z = [...document.querySelectorAll('[data-anker="lnw-bearbeiten.zelle"]')].find((e) => !e.disabled && e.offsetParent);
      if (!z) return false;
      const proto = z.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(z, "H4 Korrektur nach Freigabe");
      z.dispatchEvent(new Event("input", { bubbles: true })); z.dispatchEvent(new Event("change", { bubbles: true })); return true;
    });
    if (!gesetzt) return { statut: "BLOCKED", lu, grund: "aucune cellule de correction ouverte après la libération" };
    await schlaf(400);
    const sk = await klick(page, '[data-anker="lnw-bearbeiten.speichern"]');
    const t = await warte(page, () => { const x = [...document.querySelectorAll('[data-testid="toast"]')].map((e) => (e.textContent || "").trim()).find((y) => /Von Hand korrigiert/.test(y)); return { ok: !!x, text: x || null }; }, null, 10000);
    await schlaf(1200);
    const d2 = await lies(page);
    const v1 = await zaehle();
    Object.assign(lu, { correction: { klick: sk.ok || sk.grund, toast: t.text }, apres: d2.kopf && d2.kopf.freigabe, verlauf_freigabe_zurueck: v1 - v0 });
    if (!t.ok) return { statut: "FAIL", lu, grund: "la correction ne s enregistre pas (pas de « Von Hand korrigiert »)" };
    if (d2.kopf && d2.kopf.freigabe) return { statut: "FAIL", lu, grund: `après la correction, la pastille « ${d2.kopf.freigabe.text} » reste dans dokument.kopf` };
    if (v1 <= v0) return { statut: "FAIL", lu, grund: "le Verlauf ne porte pas « Freigabe zur Unterschrift zurückgenommen »" };
    return { statut: "PASS", lu };
  }
}

// ------------------------------------------------------------
//  Lot H4 (517), MONDE JETABLE : l'envoi se JOUE. Sur le staging partagé la sonde
//  s'interdisait « In der App senden » (des personnes réelles l'auraient reçu) ;
//  dans la démo locale les destinataires sont ceux du semis, le monde renaît au
//  chargement. Le responsable de collecte se choisit s'il est demandé, la
//  question se confirme, et le toast de la porte se relit.
// ------------------------------------------------------------
async function jetableSenden(page) {
  const sm = await evaluateGeduldig(page, () => { const k = document.querySelector('[data-anker="dokument.sammelverantwortlicher-waehlen"]'); return k ? { da: true, wert: ((k.querySelector(".jw-wert") || {}).textContent || "").trim(), leer: !!k.querySelector(".jw-leer") } : { da: false }; });
  if (sm.da && sm.leer) { await wahlSetzen(page, '[data-anker="dokument.sammelverantwortlicher-waehlen"]', 1); await schlaf(300); }
  const k = await klick(page, '[data-anker="dokument.app-senden"]');
  if (!k.ok) return { ok: false, grund: `dokument.app-senden : ${k.grund}` };
  await schlaf(500);
  await evaluateGeduldig(page, () => { const b = [...document.querySelectorAll(".frage-box .m-actions button")]; const x = b[b.length - 1]; if (x && !x.disabled) x.click(); return true; });
  const t = await warte(page, () => { const x = [...document.querySelectorAll('[data-testid="toast"]')].map((e) => (e.textContent || "").trim()).find((y) => /In der App gesendet an/.test(y)); return { ok: !!x, text: x || null }; }, null, 10000);
  const refus = await evaluateGeduldig(page, () => { const r = document.querySelector('[data-anker="dokument.refus"]'); return r ? (r.textContent || "").trim() : null; });
  return { ok: t.ok, toast: t.text || null, refus, sammel: sm };
}

async function umlaufUrteil(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  let u = d.umlauf;
  if (!u) return { statut: "FAIL", grund: "dokument.umlauf absent", lu: { umlauf: null } };
  let gesten = null;
  if (!u.fakten.length && process.env.JOSAN_U310_JETABLE === "1" && (!process.env.JOSAN_U_NUR || /dokument-ansicht-r(10|24)\b/.test(process.env.JOSAN_U_NUR))) {
    // Les trois gestes de circulation de l écran : l envoi dans l app, le partage, le téléchargement.
    await page.evaluate(() => { window.open = () => null; });
    const sendung = await jetableSenden(page);
    const wa = await klick(page, '[data-anker="dokument.whatsapp"]'); await schlaf(800);
    const pdf = await klick(page, '[data-anker="dokument.pdf"]'); await schlaf(1200);
    gesten = { app_senden: sendung, whatsapp: wa.ok || wa.grund, pdf: pdf.ok || pdf.grund };
    u = (await lies(page)).umlauf || u;
  }
  const lu = { faits: u.fakten.map((f) => ({ art: f.art, label: f.label, pastille: f.chip && f.chip.text, classe: f.chip && f.chip.klasse })), hinweis: u.hinweis, phrase: u.leer, lang: d.lang, ...(gesten ? { gestes_joues: gesten } : {}) };
  if (!u.fakten.length) return { statut: "BLOCKED", lu,
    grund: `le Umlauf de cette version n a jamais ete releve : l ecran dit « ${u.hinweis.join(" ")} » au lieu des quatre faits. Precondition : une version passee par la porte d envoi (versenden ou partage consigne), ce que la sonde ne fait pas` };
  const arten = ["app_gesendet", "app_geoeffnet", "whatsapp_angefragt", "heruntergeladen"];
  const fehlt = arten.filter((a) => !u.fakten.some((f) => f.art === a));
  if (fehlt.length) return { statut: "FAIL", grund: `fait(s) de circulation absent(s) : ${fehlt.join(", ")}`, lu };
  const grau = u.fakten.filter((f) => f.chip && /\bslate\b/.test(f.chip.klasse));
  if (deutsch(d.lang) && grau.some((f) => !/nicht beobachtet/i.test(f.chip.text))) return { statut: "FAIL", grund: `un fait non observe ne dit pas « nicht beobachtet » : ${JSON.stringify(grau.map((f) => f.chip.text))}`, lu };
  const teilen = u.fakten.find((f) => f.art === "whatsapp_angefragt");
  if (/zugestellt/i.test(teilen.label) || (deutsch(d.lang) && !/angefragt/i.test(teilen.label))) return { statut: "FAIL", grund: `le partage dit « ${teilen.label} »`, lu };
  return { statut: "PASS", lu };
}

async function sammelUrteil(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  if (!d.empfaenger) return { statut: "BLOCKED", grund: "la rangee d envoi (dokument.empfaenger) n est pas rendue : personnes du document non lues", lu: { empfaenger: null } };
  const sm = d.sammel;
  if (!sm) return { statut: "FAIL", grund: "dokument.sammelverantwortlicher absent de la rangee d envoi (l hote cable onAppSenden, le profil a « dokument-senden »)", lu: { sammel: null } };
  const sakras = d.empfaenger.personen.filter((p) => p.sakra).map((p) => p.name);
  const lu = { hinweis: sm.hinweis, fehlt: sm.fehlt, choix: sm.wahl, sakras_du_plan: sakras, non_exerce: [] };
  if (sm.fehlt) { lu.non_exerce.push("aucun candidat admissible : la liste des candidats n a pas d objet"); return { statut: "PASS", lu }; }
  if (!sm.wahl) return { statut: "BLOCKED", grund: `les personnes admissibles n ont pas ete lues (« ${sm.hinweis || ""} ») : sammelKandidaten vaut null`, lu };
  const kand = sm.wahl.optionen.filter((x) => x.v);
  if (sm.wahl.wert !== "") return { statut: "FAIL", grund: `un responsable est preselectionne (« ${sm.wahl.wert} »)`, lu };
  if (!kand.length) return { statut: "FAIL", grund: "le choix est rendu sans aucun candidat et sans la phrase « Zuständige Person fehlt »", lu };
  // Lot H2 : une JosanWahl montre « Nom — Sakra der Schicht » ; le nom ouvre l option.
  const absents = sakras.filter((n) => !kand.some((k) => k.v === n || String(k.v).startsWith(n + " —")));
  if (!sakras.length) lu.non_exerce.push("aucune Sakra de Schicht parmi les destinataires : leur presence parmi les candidats n a pas d objet");
  if (absents.length) return { statut: "FAIL", grund: `Sakra(s) de Schicht absente(s) des candidats : ${absents.join(", ")}`, lu };
  return { statut: "PASS", lu };
}

async function korrekturAnfordernUrteil(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  const kn = d.knoepfe["dokument.korrektur-anfordern"];
  const vorher = d.korrekturanfragen.length;
  const lu = { knopf: kn, demandes_avant: vorher };
  if (!kn.da) return { statut: "FAIL", grund: "dokument.korrektur-anfordern absent sur un Leistungsnachweis (l hote cable onKorrekturAnfordern)", lu };
  const k = await klick(page, '[data-anker="dokument.korrektur-anfordern"]');
  if (!k.ok) return { statut: k.desactive ? "FAIL" : "BLOCKED", grund: `dokument.korrektur-anfordern : ${k.grund}`, lu };
  // La boite de question (components/Bestaetigen.jsx) ne porte aucune ancre :
  // elle se vise par ses classes, `.frage-box` et `.m-actions`.
  const box = await warte(page, () => {
    const b = document.querySelector(".frage-box");
    if (!b) return { ok: false };
    const feld = b.querySelector(".frage-voll");
    const ok = b.querySelector(".m-actions .btn-prim");
    return { ok: true, feld: feld ? { tag: feld.tagName, wert: feld.value } : null, okKnopf: ok ? { off: !!ok.disabled, title: ok.getAttribute("title") || "" } : null,
      titel: ((b.querySelector(".modal-h b") || {}).textContent || "").trim() };
  }, null, 10000);
  if (!box.ok) return { statut: "FAIL", grund: "la boite du motif ne s est pas ouverte en 10 s", lu };
  lu.boite = { titel: box.titel, champ: box.feld, valider: box.okKnopf };
  const ab = await evaluateGeduldig(page, () => {
    const b = document.querySelector(".frage-box .m-actions > .btn-ghost");
    if (!b) return { ok: false };
    b.click();
    return { ok: true };
  });
  const zu = await warte(page, () => ({ ok: !document.querySelector(".frage-box") }), null, 8000);
  const nach = await lies(page);
  lu.annule = ab.ok && zu.ok;
  lu.demandes_apres = nach.korrekturanfragen.length;
  if (!box.feld) return { statut: "FAIL", grund: "la boite ne demande aucun motif", lu };
  if (!box.okKnopf || !box.okKnopf.off) return { statut: "FAIL", grund: "le motif n est pas obligatoire : « Korrektur anfordern » est actif, champ vide", lu };
  if (!lu.annule) return { statut: "BLOCKED", grund: "la boite n a pas pu etre annulee : la sonde s arrete la pour ne rien poser", lu };
  if (lu.demandes_apres !== vorher) return { statut: "FAIL", grund: `annuler a change le nombre de demandes (${vorher} → ${lu.demandes_apres})`, lu };
  // Lot H2 : dans le monde jetable, la demande se POSE avec son motif et se relit au dossier.
  if (process.env.JOSAN_U310_JETABLE === "1") {
    const k2 = await klick(page, '[data-anker="dokument.korrektur-anfordern"]');
    if (!k2.ok) return { statut: "FAIL", grund: `dokument.korrektur-anfordern (second clic) : ${k2.grund}`, lu };
    await warte(page, () => ({ ok: !!document.querySelector(".frage-box .frage-voll") }), null, 8000);
    const feld = await page.$(".frage-box .frage-voll");
    if (feld) await feld.type("H2 Probe: Unterschrift fehlt", { delay: 10 });
    await schlaf(300);
    await evaluateGeduldig(page, () => { const b = document.querySelector(".frage-box .m-actions .btn-prim"); if (b && !b.disabled) b.click(); return true; });
    const w = await warte(page, (v) => ({ ok: !document.querySelector(".frage-box") }), vorher, 10000);
    await schlaf(1500);
    const d3 = await lies(page);
    lu.demandes_apres_pose = d3.korrekturanfragen.length;
    // une demande déjà ouverte (posée par r12 dans ce tour) ne se double pas : elle se relit avec son motif
    lu.motif_relu = JSON.stringify(d3.korrekturanfragen).includes("H2 Probe");
    return w.ok && (d3.korrekturanfragen.length === vorher + 1 || lu.motif_relu) ? { statut: "PASS", lu } : { statut: "FAIL", grund: `la demande posee avec son motif ne se relit pas au dossier (${vorher} → ${d3.korrekturanfragen.length})`, lu };
  }
  return { statut: "BLOCKED", lu,
    grund: "motif obligatoire RELU, boite annulee sans rien poser ; poser la demande ecrit une decision au dossier de la preparation B01, non reversible (« une decision ne s efface pas »). Precondition : accord de le propriétaire, ou un document U310 seme pour recevoir la demande" };
}

async function r13(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  const w = d.knoepfe["dokument.whatsapp"], a = d.knoepfe["dokument.app-senden"], p = d.knoepfe["dokument.pdf"];
  const lu = { blocage: d.empfaenger && d.empfaenger.sperre, whatsapp: w, app_senden: a, pdf: p };
  if (!d.empfaenger || !d.empfaenger.sperre) return { statut: "BLOCKED", grund: "aucune case obligatoire ouverte (dka-versandsperre absent) : precondition absente", lu };
  if (!w.da || !w.off || !w.title) return { statut: "FAIL", grund: "dokument.whatsapp n est pas refuse avec son motif", lu };
  if (!a.da || !a.off || !a.title) return { statut: "FAIL", grund: "dokument.app-senden n est pas refuse avec son motif", lu };
  if (!p.da || p.off) return { statut: "FAIL", grund: "dokument.pdf n est plus offert", lu };
  return { statut: "PASS", lu };
}

async function r14(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  const a = d.knoepfe["dokument.app-senden"];
  const zahl = (txt) => { const m = String(txt || "").match(/\((\d+)\)\s*$/); return m ? Number(m[1]) : 0; };
  const lu = { app_senden: a };
  if (!d.empfaenger) return { statut: "BLOCKED", grund: "la rangee d envoi n est pas rendue", lu };
  if (!a.da) return { statut: "FAIL", grund: "dokument.app-senden absent (l hote cable onAppSenden, le profil a « dokument-senden »)", lu };
  const rang = await evaluateGeduldig(page, () => [...document.querySelectorAll('[data-anker="dokument.empfaenger-waehlen"]')].findIndex((c) => c.checked));
  if (rang < 0) return { statut: "BLOCKED", grund: "aucune personne cochee avec acces a l app : rien a decocher", lu };
  const n0 = zahl(a.text);
  const k1 = await klick(page, '[data-anker="dokument.empfaenger-waehlen"]', rang);
  if (!k1.ok) return { statut: "BLOCKED", grund: `la case : ${k1.grund}`, lu };
  const w1 = await warte(page, (n) => { const b = document.querySelector('[data-anker="dokument.app-senden"]'); const m = String((b && b.textContent) || "").match(/\((\d+)\)\s*$/); const v = m ? Number(m[1]) : 0; return { ok: v !== n, v }; }, n0, 6000);
  const n1 = w1.v != null ? w1.v : n0;
  // On DEFAIT : la case se recoche, le compte revient.
  const k2 = await klick(page, '[data-anker="dokument.empfaenger-waehlen"]', rang);
  const w2 = await warte(page, (n) => { const b = document.querySelector('[data-anker="dokument.app-senden"]'); const m = String((b && b.textContent) || "").match(/\((\d+)\)\s*$/); const v = m ? Number(m[1]) : 0; return { ok: v === n, v }; }, n0, 6000);
  Object.assign(lu, { compte_avant: n0, compte_decoche: n1, compte_recoche: w2.v, recoche: k2.ok && w2.ok });
  if (n1 !== n0 - 1) return { statut: "FAIL", grund: `decocher une personne fait passer le compte de ${n0} a ${n1}, pas a ${n0 - 1}`, lu };
  if (!lu.recoche) return { statut: "BLOCKED", grund: "la case n a pas pu etre recochee : l etat local reste modifie (aucune ecriture pour autant)", lu };
  if (process.env.JOSAN_U310_JETABLE === "1") {
    // Lot H4 : la seconde moitié se joue. On décoche de nouveau, on envoie, et on relit : le toast compte
    // les seules personnes cochées, leur cloche porte le PDF (lue par la porte des notifications, sous
    // l adresse de chacune), et la pastille d état du document dit « gesendet ».
    const namen = await evaluateGeduldig(page, (r) => [...document.querySelectorAll('[data-anker="dokument.empfaenger-waehlen"]')].map((c, i) => ({ i, an: c.checked && i !== r, name: ((c.closest("label") || c.parentElement || {}).textContent || "").replace(/\s+/g, " ").trim().split(" · ")[0].replace(/\(.*$/, "").trim() })), rang);
    await klick(page, '[data-anker="dokument.empfaenger-waehlen"]', rang); await schlaf(400);
    const sendung = await jetableSenden(page);
    await schlaf(800);
    const d2 = await lies(page);
    const gecheckt = namen.filter((x) => x.an).map((x) => x.name);
    const glocken = await page.evaluate(async (ns) => {
      const nr = await import("/src/modules/notifications/repository.js");
      const out = {};
      for (const n of ns) {
        const id = n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const l = (await nr.notificationsRepository.list({ art: "ma", id })) || [];
        out[n] = l.filter((x) => x && x.an === "ma:" + id && /dokument|pdf|leistungsnachweis/i.test(JSON.stringify(x))).length;
      }
      return out;
    }, gecheckt);
    Object.assign(lu, { envoi: sendung, destinataires: gecheckt, cloches: glocken, etat_apres: d2.kopf && d2.kopf.zustand });
    if (!sendung.ok) return { statut: "FAIL", lu, grund: `l envoi n a pas abouti (${sendung.refus || "pas de toast « In der App gesendet an »"})` };
    const anzahl = Number((String(sendung.toast).match(/an (\d+)/) || [])[1] || 0);
    if (anzahl !== gecheckt.length) return { statut: "FAIL", lu, grund: `le toast compte ${anzahl} personne(s) pour ${gecheckt.length} cochée(s)` };
    if (gecheckt.some((n) => !glocken[n])) return { statut: "FAIL", lu, grund: "une personne cochée n a pas de cloche portant le document" };
    if (!/gesendet/i.test(String((d2.kopf && d2.kopf.zustand && d2.kopf.zustand.text) || ""))) return { statut: "FAIL", lu, grund: `après l envoi, la pastille d état dit « ${d2.kopf && d2.kopf.zustand && d2.kopf.zustand.text} » et non « gesendet »` };
    return { statut: "PASS", lu };
  }
  return { statut: "BLOCKED", lu,
    grund: "le compte baisse d une personne (RELU, puis defait) ; cliquer dokument.app-senden sonnerait chez des personnes reelles de la campagne et poserait « gesendet » : envoi interdit a la sonde. Precondition : accord de le propriétaire pour un envoi, ou un document U310 dont les destinataires sont des comptes de test" };
}

async function r15(page, o, ctx) {
  const a = await akteB01Oeffnen(page, o);
  ctx.tuer = null;
  if (!a.ok) return { statut: "BLOCKED", grund: `l Akte de ${B01} n a pas ete atteinte : ${a.grund}` };
  const fix = a.dokumente.find((x) => x.fix);
  if (!fix) return { statut: "BLOCKED", grund: `aucune piece figee (« eingefroren ») dans l Akte de ${B01} : precondition absente (un document signe dans le monde)`, lu: { akte_dokumente: a.dokumente } };
  const k = await klick(page, '[data-anker="akte.dokument-oeffnen"]', fix.i);
  if (!k.ok) return { statut: "BLOCKED", grund: `akte.dokument-oeffnen : ${k.grund}`, lu: { piece: fix } };
  const w = await warte(page, DOK_DA, null, 30000);
  if (!w.ok) return { statut: "FAIL", grund: "la piece figee ne s ouvre pas dans le panneau", lu: { piece: fix } };
  ctx.tuer = "AKTE";
  const d = await lies(page);
  const lu = { piece: fix, versenden: d.knoepfe["dokument.versenden"], neue_version: d.knoepfe["dokument.neue-version"] };
  if (d.knoepfe["dokument.versenden"].da) return { statut: "FAIL", grund: "dokument.versenden existe sur un document fige", lu };
  if (!d.knoepfe["dokument.neue-version"].da) return { statut: "FAIL", grund: "dokument.neue-version n existe pas sur un document fige", lu };
  return { statut: "PASS", lu };
}

async function r16(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  const vs = d.versionen || [];
  if (!vs.length) return { statut: "FAIL", grund: "dokument.versionen ne liste aucune version", lu: { versionen: vs } };
  const ziel = vs[vs.length - 1].id;
  const k = await klick(page, '[data-anker="dokument.version-oeffnen"]', "letzte");
  if (!k.ok) return { statut: "BLOCKED", grund: `dokument.version-oeffnen : ${k.grund}`, lu: { versionen: vs } };
  const w = await warte(page, (id) => {
    const lis = [...document.querySelectorAll('[data-anker="dokument.versionen"] li.dka-version')];
    const akt = lis.filter((li) => li.classList.contains("aktuell"));
    const b = akt[0] && akt[0].querySelector('[data-anker="dokument.version-oeffnen"]');
    return { ok: akt.length === 1 && !!b && b.getAttribute("data-testid") === id, aktuelles: akt.map((li) => (li.querySelector('[data-anker="dokument.version-oeffnen"]') || { getAttribute: () => null }).getAttribute("data-testid")) };
  }, ziel, 15000);
  const lu = { versions: vs.map((v) => v.id), cliquee: ziel, marquee: w.aktuelles };
  if (!w.ok) return { statut: "FAIL", grund: `apres le clic sur ${ziel}, la version marquee courante est ${JSON.stringify(w.aktuelles)}`, lu };
  const ok = await evaluateGeduldig(page, DOK_DA);
  if (!ok.ok) return { statut: "FAIL", grund: "le panneau ne porte plus de document apres la bascule", lu };
  if (vs.length === 1) lu.remarque = "une seule version dans la chaine : la bascule rouvre la meme";
  return { statut: "PASS", lu };
}

const MISS_375 = () => {
  const s = document.querySelector('[data-anker="phasec.panel"] [data-anker="dokument.schirm"]');
  const ak = s && s.querySelector('[data-anker="dokument.aktionen"]');
  if (!ak) return { ok: false };
  const st = getComputedStyle(ak);
  const kn = [...ak.querySelectorAll(":scope > button")].map((b) => b.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.height > 0).map((r) => ({ x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }));
  const doc = document.scrollingElement || document.documentElement;
  const panel = document.querySelector('[data-anker="phasec.panel"]');
  let gestapelt = true;
  for (let i = 1; i < kn.length; i++) if (kn[i].y < kn[i - 1].y + kn[i - 1].h - 1) gestapelt = false;
  return { ok: true, richtung: st.flexDirection, anzeige: st.display, breite: Math.round(ak.getBoundingClientRect().width), knoepfe: kn,
    gestapelt, klein: kn.filter((k) => k.h < 44 || k.w < 44),
    seite: { sw: doc.scrollWidth, cw: doc.clientWidth }, panel: panel ? { sw: panel.scrollWidth, cw: panel.clientWidth } : null };
};
async function r17(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  try {
    await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
    const w0 = await warte(page, MISS_375, null, 8000);
    if (!w0.ok) return { statut: "FAIL", grund: "dokument.aktionen absent a 375 px" };
    // Deux mesures concordantes apres le changement de largeur.
    let m1 = null, m2 = null;
    for (let i = 0; i < 6; i++) {
      await schlaf(500);
      m1 = await evaluateGeduldig(page, MISS_375);
      await schlaf(500);
      m2 = await evaluateGeduldig(page, MISS_375);
      if (JSON.stringify(m1.knoepfe) === JSON.stringify(m2.knoepfe) && m1.richtung === m2.richtung) break;
    }
    const lu = { direction: m2.richtung, empiles: m2.gestapelt, gestes: m2.knoepfe.length, trop_petits: m2.klein, page: m2.seite, panneau: m2.panel, mesures_concordantes: JSON.stringify(m1.knoepfe) === JSON.stringify(m2.knoepfe) };
    if (!lu.mesures_concordantes) return { statut: "BLOCKED", grund: "deux mesures successives ne concordent pas a 375 px (mise en page encore en mouvement)", lu };
    if (!m2.knoepfe.length) return { statut: "FAIL", grund: "aucun geste visible dans dokument.aktionen a 375 px", lu };
    if (m2.richtung !== "column" && !(m2.gestapelt && m2.knoepfe.length > 1)) return { statut: "FAIL", grund: `dokument.aktionen ne passe pas en colonne (flex-direction ${m2.richtung})`, lu };
    if (m2.klein.length) return { statut: "FAIL", grund: `${m2.klein.length} geste(s) sous 44 px : ${JSON.stringify(m2.klein.slice(0, 4))}`, lu };
    if (m2.seite.sw > m2.seite.cw + 1) return { statut: "FAIL", grund: `defilement horizontal de la page (${m2.seite.sw} > ${m2.seite.cw})`, lu };
    if (m2.panel && m2.panel.sw > m2.panel.cw + 1) return { statut: "FAIL", grund: `defilement horizontal du panneau (${m2.panel.sw} > ${m2.panel.cw})`, lu };
    return { statut: "PASS", lu };
  } finally {
    await page.setViewport({ width: 1280, height: 900 });
  }
}

async function r18(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const k = await klick(page, '[data-anker="dokument.pdf-ansehen"]');
  if (!k.ok) return { statut: k.desactive ? "FAIL" : "BLOCKED", grund: `dokument.pdf-ansehen : ${k.grund}` };
  // pdf.js se charge a la demande et peint chaque page : on attend le FAIT
  // (toutes les images de pages chargees, largeur naturelle non nulle).
  const w = await warte(page, () => {
    const p = document.querySelector('[data-anker="dokument.pdf-ansicht"]');
    if (!p) return { ok: false, da: false, refus: ((document.querySelector('[data-anker="dokument.refus"]') || {}).textContent || "").trim() || null };
    const imgs = [...p.querySelectorAll("img.dka-pdf-seite")];
    const gemalt = imgs.filter((i) => i.complete && i.naturalWidth > 0).length;
    return { ok: imgs.length > 0 && gemalt === imgs.length, da: true, bilder: imgs.length, gemalt, canvas: p.querySelectorAll("canvas").length };
  }, null, 90000, 800);
  const lu = { ansicht: { bilder: w.bilder, peintes: w.gemalt, canvas: w.canvas }, refus: w.refus || null };
  if (!w.ok) return { statut: "FAIL", grund: w.da ? `dokument.pdf-ansicht rendu mais ${w.gemalt}/${w.bilder} page(s) peinte(s) en 90 s` : `dokument.pdf-ansicht n a pas paru en 90 s${w.refus ? ` — refus : « ${w.refus} »` : ""}`, lu };
  await evaluateGeduldig(page, HAKEN_AN);
  try {
    await warte(page, () => ({ ok: !!document.querySelector('[data-anker="dokument.pdf-ansicht.herunterladen"]:not([disabled])') }), null, 20000); // lot H2 : le bouton se ferme le temps du rendu
    const k1 = await klick(page, '[data-anker="dokument.pdf-ansicht.herunterladen"]');
    if (!k1.ok) return { statut: "FAIL", grund: `dokument.pdf-ansicht.herunterladen : ${k1.grund}`, lu };
    const w1 = await warte(page, HAKEN_FERTIG, 1, 30000, 500);
    await schlaf(1500);
    await warte(page, () => ({ ok: !!document.querySelector('[data-anker="dokument.pdf-ansicht.herunterladen"]:not([disabled])') }), null, 20000); // lot H2 : le bouton se ferme le temps du rendu
    const k2 = await klick(page, '[data-anker="dokument.pdf-ansicht.herunterladen"]');
    const w2 = k2.ok ? await warte(page, HAKEN_FERTIG, 2, 30000, 500) : w1;
    const l = w2.liste || [];
    const [a, b] = l;
    Object.assign(lu, { tirage_1: a && { octets: a.groesse, entete: a.kopf, sha256: a.sha && a.sha.slice(0, 16), pages: a.seiten },
      tirage_2: b && { octets: b.groesse, sha256: b.sha && b.sha.slice(0, 16) },
      pdf_frais_de_r4: ctx.pdfSha ? ctx.pdfSha.slice(0, 16) : null });
    if (!a) return { statut: "FAIL", grund: "rien n est descendu par dokument.pdf-ansicht.herunterladen en 30 s", lu };
    if (a.kopf !== "%PDF-") return { statut: "FAIL", grund: `la piece descendue n est pas un PDF (entete « ${a.kopf} »)`, lu };
    if (a.seiten !== w.bilder) return { statut: "FAIL", grund: `la piece descendue compte ${a.seiten} page(s), l apercu en a peint ${w.bilder}`, lu };
    if (!b) return { statut: "BLOCKED", grund: "le second tirage n a pas pu etre lu : l identite de la piece n est pas prouvee", lu };
    if (a.sha !== b.sha) return { statut: "FAIL", grund: "deux telechargements depuis l apercu rendent deux pieces differentes : la piece est refabriquee apres coup", lu };
    return { statut: "PASS", lu };
  } finally {
    await evaluateGeduldig(page, HAKEN_AB).catch(() => null);
    await evaluateGeduldig(page, () => { const b = document.querySelector('[data-anker="dokument.pdf-ansicht.schliessen"]'); if (b) b.click(); return true; }).catch(() => null);
  }
}

// ------------------------------------------------------------
//  Lot H4 (517), MONDE JETABLE : la signature se trace au doigt, comme les
//  preuves 507 et 510 (page.touchscreen sur le pad), dans la démo locale qui
//  renaît au chargement. La zone de la Sakra d'abord, sinon la première ouvrable.
// ------------------------------------------------------------
async function jetableSignieren(page, ctx) {
  if (ctx.signatur) return ctx.signatur;
  const rang = await evaluateGeduldig(page, () => {
    const b = [...document.querySelectorAll('[data-anker="dokument.unterschrift-oeffnen"]')];
    const i = b.findIndex((x) => /sakra/i.test(((x.closest('[data-anker="dokument.unterschrift-zone"]') || x.parentElement || {}).textContent || "")) && !x.disabled);
    return i >= 0 ? i : b.findIndex((x) => !x.disabled);
  });
  if (rang < 0) return { ok: false, grund: "aucune zone de signature ouvrable" };
  const k = await klick(page, '[data-anker="dokument.unterschrift-oeffnen"]', rang);
  if (!k.ok) return { ok: false, grund: `dokument.unterschrift-oeffnen : ${k.grund}` };
  const pad = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="dokument.unterschrift-pad"] canvas') }), null, 8000);
  if (!pad.ok) return { ok: false, grund: "le pad ne porte pas de surface de trace" };
  const box = await page.evaluate(() => { const c = document.querySelector('[data-anker="dokument.unterschrift-pad"] canvas'); c.scrollIntoView({ block: "center", behavior: "instant" }); const b = c.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; });
  await schlaf(300);
  const zug = async (punkte) => {
    await page.touchscreen.touchStart(punkte[0][0], punkte[0][1]);
    for (const [x, y] of punkte.slice(1)) { await page.touchscreen.touchMove(x, y); await schlaf(12); }
    await page.touchscreen.touchEnd();
  };
  const P = (fx, fy) => [box.x + box.w * fx, box.y + box.h * fy];
  await zug([P(0.15, 0.6), P(0.25, 0.3), P(0.35, 0.65), P(0.45, 0.35), P(0.55, 0.6), P(0.7, 0.4), P(0.85, 0.55)]);
  await schlaf(300);
  const sp = await warte(page, () => { const b = document.querySelector('[data-anker="dokument.unterschrift-speichern"]'); return { ok: !!b && !b.disabled, title: b ? b.getAttribute("title") || "" : null }; }, null, 6000);
  if (!sp.ok) {
    // repli : la souris, si le pad n entend pas le toucher dans cette fenêtre
    await page.mouse.move(...P(0.15, 0.5)); await page.mouse.down();
    for (const f of [0.3, 0.45, 0.6, 0.75, 0.85]) { await page.mouse.move(...P(f, f % 0.3 > 0.15 ? 0.3 : 0.65), { steps: 4 }); }
    await page.mouse.up(); await schlaf(300);
  }
  const s2 = await klick(page, '[data-anker="dokument.unterschrift-speichern"]');
  if (!s2.ok) return { ok: false, grund: `dokument.unterschrift-speichern : ${s2.grund}` };
  await warte(page, () => ({ ok: !document.querySelector('[data-anker="dokument.unterschrift-pad"]') }), null, 10000);
  await schlaf(1200);
  const d = await lies(page);
  ctx.signatur = { ok: true, zones: (d.zonen || []).map((z) => ({ zone: z.zone, pastille: z.chip && z.chip.text, classe: z.chip && z.chip.klasse, motif: z.grund })) };
  return ctx.signatur;
}

async function r19(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  const zonen = d.zonen || [];
  const lu = { zones: zonen.map((z) => ({ zone: z.zone, label: z.label, pastille: z.chip && z.chip.text, motif: z.grund, ouvrable: z.oeffnen, mode_client: z.kundenmodus })) };
  if (!zonen.length) return { statut: "BLOCKED", grund: "le document ne porte aucune zone de signature (dokument.unterschriften absent)", lu };
  const zu = zonen.filter((z) => !z.oeffnen && !z.kundenmodus && !(z.chip && /\bgreen\b/.test(z.chip.klasse)));
  const stumm = zu.filter((z) => !z.grund.length);
  if (stumm.length) return { statut: "FAIL", grund: `zone(s) fermee(s) SANS motif : ${stumm.map((z) => z.zone).join(", ")}`, lu };
  const rang = await evaluateGeduldig(page, () => document.querySelectorAll('[data-anker="dokument.unterschrift-oeffnen"]').length);
  if (rang > 0) {
    const k = await klick(page, '[data-anker="dokument.unterschrift-oeffnen"]');
    if (k.ok) {
      const pad = await warte(page, () => {
        const p = document.querySelector('[data-anker="dokument.unterschrift-pad"]');
        const sp = p && p.querySelector('[data-anker="dokument.unterschrift-speichern"]');
        return { ok: !!p, speichern: sp ? { off: !!sp.disabled, title: sp.getAttribute("title") || "" } : null };
      }, null, 8000);
      lu.pad = { ouvert: pad.ok, enregistrer_sans_trait: pad.speichern };
      // On ABANDONNE : aucun trait n est trace, rien ne part.
      await evaluateGeduldig(page, () => { const b = document.querySelector('[data-anker="dokument.unterschrift-abbrechen"]'); if (b) b.click(); return true; });
      const weg = await warte(page, () => ({ ok: !document.querySelector('[data-anker="dokument.unterschrift-pad"]') }), null, 6000);
      lu.pad.abandonne = weg.ok;
      if (pad.ok && pad.speichern && !pad.speichern.off) return { statut: "FAIL", grund: "« Unterschrift speichern » est actif alors qu aucun trait n est trace", lu };
    } else lu.pad = { ouvert: false, grund: k.grund };
  }
  if (process.env.JOSAN_U310_JETABLE === "1" || ctx.signatur) {
    const sig = await jetableSignieren(page, ctx);
    lu.signature = sig;
    if (!sig.ok) return { statut: "FAIL", lu, grund: `la signature ne se pose pas : ${sig.grund}` };
    const signee = sig.zones.filter((z) => z.classe && /\bgreen\b/.test(z.classe));
    if (!signee.length) return { statut: "FAIL", lu, grund: "après l enregistrement, aucune zone ne passe au vert" };
    if (!signee.some((z) => /\d{1,2}:\d{2}/.test(String(z.pastille || "") + " " + [].concat(z.motif || []).join(" ")) && /[A-Za-zÄÖÜäöüß]{3,}/.test(String(z.pastille || "") + " " + [].concat(z.motif || []).join(" ")))) return { statut: "FAIL", lu, grund: `la zone signée ne porte pas le nom et l heure (${JSON.stringify(signee.slice(0, 2))})` };
    const zuOhne = sig.zones.filter((z) => !(z.classe && /\bgreen\b/.test(z.classe)) && ![].concat(z.motif || []).join("").trim());
    if (zuOhne.length) return { statut: "FAIL", lu, grund: `une zone qui n est pas la sienne reste fermée SANS motif : ${zuOhne.map((z) => z.zone).join(", ")}` };
    return { statut: "PASS", lu };
  }
  return { statut: "BLOCKED", lu,
    grund: "les zones et leurs motifs sont RELUS (pad ouvert puis abandonne) ; tracer et enregistrer une signature au nom de la personne connectee serait une signature fabriquee : interdit. Precondition : un Leistungsnachweis InfraGO recu par une Sakra reelle, qui signe elle-meme sa zone" };
}

async function r20(page, o, ctx) {
  const s = await sicher(page, o, ctx); if (!s.ok) return ohneTuer(s);
  const d = await lies(page);
  const z = d.knoepfe["dokument.zurueck-an-manager"];
  const nSig = signiert(d);
  const lu = { zurueck_an_manager: z, zones_signees: nSig, lang: d.lang };
  if (!z.da) return { statut: "FAIL", grund: "dokument.zurueck-an-manager absent sur un Leistungsnachweis (l hote cable onZurueckAnManager)", lu };
  if (nSig > 0) return { statut: "BLOCKED", grund: `le document porte deja ${nSig} zone(s) signee(s) : l etat « avant toute signature » n est plus la`, lu };
  const ATTENDU = "Ohne Unterschrift geht nichts an den Leistungsnachweis-Manager zurück.";
  if (!z.off) return { statut: "FAIL", grund: "dokument.zurueck-an-manager est actif avant toute signature", lu };
  if (deutsch(d.lang) && z.title !== ATTENDU) return { statut: "FAIL", grund: `le title dit « ${z.title} »`, lu };
  if (!deutsch(d.lang) && !z.title) return { statut: "FAIL", grund: "dokument.zurueck-an-manager grise sans motif", lu };
  if (process.env.JOSAN_U310_JETABLE === "1") {
    // Lot H4 : la seconde moitié. Signer (au doigt), puis renvoyer, puis lire la cloche de chaque profil de la vue « ln ».
    const sig = await jetableSignieren(page, ctx);
    lu.signature = sig.ok ? "posee" : sig.grund;
    if (!sig.ok) return { statut: "FAIL", lu, grund: `la signature ne se pose pas : ${sig.grund}` };
    const vor = await page.evaluate(async () => { const nr = await import("/src/modules/notifications/repository.js"); const out = {}; for (const r of ["lnb", "master"]) out[r] = ((await nr.notificationsRepository.list({ art: "dispo", drole: r })) || []).map((n) => n.id); return out; });
    const k = await klick(page, '[data-anker="dokument.zurueck-an-manager"]');
    if (!k.ok) return { statut: "FAIL", lu, grund: `après la signature, dokument.zurueck-an-manager ne se presse pas : ${k.grund}` };
    await schlaf(600);
    await evaluateGeduldig(page, () => { const b = [...document.querySelectorAll(".frage-box .m-actions button")]; const x = b[b.length - 1]; if (x && !x.disabled) x.click(); return true; });
    await schlaf(1500);
    const toast = await evaluateGeduldig(page, () => [...document.querySelectorAll('[data-testid="toast"]')].map((e) => (e.textContent || "").trim()).slice(-2));
    const nach = await page.evaluate(async (v) => { const nr = await import("/src/modules/notifications/repository.js"); const out = {}; for (const r of ["lnb", "master"]) out[r] = ((await nr.notificationsRepository.list({ art: "dispo", drole: r })) || []).filter((n) => !v[r].includes(n.id)).map((n) => ({ an: n.an, titel: String(n.titel || "").slice(0, 80) })); return out; }, vor);
    Object.assign(lu, { renvoi: { toasts: toast }, cloches_neues: nach });
    if (!nach.lnb.length) return { statut: "FAIL", lu, grund: "après le renvoi, le profil LN-Management (vue « ln ») ne reçoit aucune cloche" };
    return { statut: "PASS", lu };
  }
  return { statut: "BLOCKED", lu,
    grund: "premiere moitie RELUE (grise, motif exact) ; la seconde exige une signature reelle puis un renvoi qui sonne chez les profils de la vue « ln » : interdit a la sonde. Precondition : un Leistungsnachweis signe par sa personne reelle" };
}

// ------------------------------------------------------------
//  LE TOUR
// ------------------------------------------------------------
const SPIEL = [
  ["dokument-ansicht-r1", r1], ["dokument-ansicht-r15", r15],
  ["dokument-ansicht-r2", r2], ["dokument-ansicht-r3", r3], ["dokument-ansicht-r5", r5],
  ["dokument-ansicht-r6", r6], ["dokument-ansicht-r7", r7], ["dokument-ansicht-r23", r23],
  ["dokument-ansicht-r8", freigabeErsteHaelfte], ["dokument-ansicht-r21", freigabeErsteHaelfte],
  ["dokument-ansicht-r9", freigabeRuecknahme], ["dokument-ansicht-r22", freigabeRuecknahme],
  ["dokument-ansicht-r10", umlaufUrteil], ["dokument-ansicht-r24", umlaufUrteil],
  ["dokument-ansicht-r11", sammelUrteil], ["dokument-ansicht-r25", sammelUrteil],
  ["dokument-ansicht-r13", r13], ["dokument-ansicht-r20", r20], ["dokument-ansicht-r19", r19],
  ["dokument-ansicht-r12", korrekturAnfordernUrteil], ["dokument-ansicht-r26", korrekturAnfordernUrteil],
  ["dokument-ansicht-r14", r14],
  ["dokument-ansicht-r4", r4], ["dokument-ansicht-r18", r18],
  ["dokument-ansicht-r16", r16], ["dokument-ansicht-r17", r17],
];

function rendre(o, profil, id, v) {
  try {
    rezeptErgebnis(o, { schirm: SCHIRM, rezept: id, profil, statut: v.statut, lu: v.lu, grund: v.grund });
  } catch (e) {
    rezeptErgebnis(o, { schirm: SCHIRM, rezept: id, profil, statut: "BLOCKED", lu: v.lu, grund: `verdict refuse par la porte : ${kurz(e)}` });
  }
}

export const probe = {
  nom: "u-dokument-ansicht",
  braucht: "sitzung",
  origine: "clause 310 · les 26 recettes de l ecran dokument-ansicht (schirme-nach-abbildung.json), une par une, verdict par _u-beweis.mjs",
  joue: async (page, o) => {
    const { rezepte } = rezepteVon(SCHIRM);
    const bekannt = new Set(SPIEL.map(([id]) => id));
    let profil = "master";
    const alle = (grund) => { for (const [id] of SPIEL) rendre(o, profil, id, { statut: "BLOCKED", grund }); };

    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.mesure("u_maison", maison);
    if (!maison.ok) { alle(`session absente : ${maison.grund}`); return; }
    await ladewacheSchliessen(page, o, { wo: "u-dokument-ansicht" });
    const admin = await assurerAdministrator(page, o);
    if (!admin) { profil = "master (role Administrator non confirme)"; alle("le role Administrator n a pas pu etre active sur le profil du Master"); return; }
    profil = "master";

    const ctx = {};
    for (const [id, fn] of SPIEL) {
      let v;
      try { v = await fn(page, o, ctx); } catch (e) { v = { statut: "BLOCKED", grund: `la recette est tombee : ${kurz(e)}` }; }
      if (!v || !v.statut) v = { statut: "BLOCKED", grund: "la recette n a rendu aucun verdict" };
      rendre(o, profil, id, v);
    }
    // Une recette nee au registre apres cette sonde n est pas oubliee en silence.
    for (const r of rezepte) {
      if (!bekannt.has(r.id)) rendre(o, profil, r.id, { statut: "BLOCKED", grund: "recette inscrite au registre sans geste dans la sonde u-dokument-ansicht" });
    }
    await panelZu(page).catch(() => null);
  },
};
