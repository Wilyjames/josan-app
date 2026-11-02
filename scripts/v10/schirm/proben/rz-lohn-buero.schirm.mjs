// ============================================================
//  VT2609 · RECETTE — BÜRO DU LOHN : SAISIR PUIS CONTRÔLER UN BÜROTAG.
//
//  Bloc 15 (BueroTab.jsx) : le Lohn-Manager SAISIT le Bürotag d'un
//  Mitarbeiter (Mitarbeiter, Datum, von/bis) dans la carte « Büro-Tag
//  erfassen », puis le CONTRÔLE (bouton « Validieren » sur la ligne du
//  mois) — deux gestes distincts à l'écran, jamais confondus (doctrine du
//  fichier : « SAISIR, CORRIGER, VALIDER »). Cette recette pose les deux à
//  la suite pour CHAQUE geste du lauf, puis relit la ligne : PASS seulement
//  si le Mitarbeiter, la date, les heures ET l'état contrôlé (chip verte
//  « ✓ ») se lisent ENSEMBLE à l'écran (doctrine « un banc n'est pas un
//  navigateur »).
//
//  params : { maId, von, bis } — la DATE du Bürotag est `g.tag` (le jour du
//  geste dans le Drehbuch), jamais un paramètre séparé (table FAMILIEN de
//  scripts/v10/kampagne/spielen.mjs, famille « lohn-buero »).
//
//  Chaque champ se pose par un appel SÉPARÉ (comme `feld()` du module
//  partagé) : React ne rend l'état posé visible au geste suivant qu'après
//  avoir flushé son rendu entre deux appels `page.evaluate` — tout faire
//  dans UN seul bloc synchrone ferait lire à chaque `onChange` le `form`
//  d'AVANT les poses précédentes (fermeture React périmée), et seul le
//  DERNIER champ posé survivrait.
// ============================================================
import { gestenLesen, gesteErgebnis, maName, klick } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";

/** Le début de la sonde, SOUS LE COMPTE DU LOHN — jamais l'Administrator
 *  (contrat §1.3 : un geste de campagne se pose sous son propre compte).
 *  Le compte de campagne ne porte qu'un seul rôle : la porte
 *  « Profil wählen » (multi-profils par compte, App.jsx) ne devrait pas se
 *  poser ici ; si l'écran la montre quand même, on choisit
 *  « Lohnbuchhaltung » (DROLE_LABEL.lohn) et rien d'autre. */
async function anfangLohn(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `session connectée${maison.ok ? "" : " — " + maison.grund}`);
  if (!maison.ok) return false;
  const surChoix = await page.evaluate(() => /Profil w[äa]hlen/i.test((document.body || {}).innerText || ""));
  if (surChoix) { await klick(page, "Lohnbuchhaltung"); await o.attendre(1500); }
  return true;
}

/** Pose UN champ de la carte « Büro-Tag erfassen », par le texte DIRECT de
 *  son label (Mitarbeiter, von, bis, Notiz) ou par `input[type=date]`
 *  (Datum, sans label utile — DatumFeld peint son propre texte dessus).
 *  Rend { ok, grund? } : jamais une devinette, le motif nomme ce qui manque.
 *
 *  « texte DIRECT » : les seuls nœuds texte d'un élément, jamais ceux d'un
 *  enfant. Sans ça, le label « Mitarbeiter » (qui enveloppe un <select>
 *  portant les quinze options) rend un textContent qui concatène les
 *  quinze noms : une égalité stricte sur ce texte ne matche jamais. */
function bueroKarteChamp(page, { labelExact = null, dateInput = false, wert }) {
  return page.evaluate(({ labelExact, dateInput, wert }) => {
    const directText = (el) => [...el.childNodes].filter((no) => no.nodeType === 3)
      .map((no) => no.textContent).join(" ").replace(/\s+/g, " ").trim();
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const karte = [...document.querySelectorAll(".uk-karte")]
      .find((k) => { const h = k.querySelector(".uk-name"); return h && /Büro-Tag erfassen/.test(h.innerText || ""); });
    if (!karte) return { ok: false, grund: "carte « Büro-Tag erfassen » absente — droit refusé (domaine buero) ou mois clos" };
    let el = null;
    if (dateInput) {
      el = karte.querySelector('input[type="date"]');
    } else {
      const lab = [...karte.querySelectorAll(".fgrid > label")].find((l) => n(directText(l)) === n(labelExact));
      el = lab && lab.querySelector("input, select");
    }
    if (!el) return { ok: false, grund: `champ « ${labelExact || "Datum"} » absent de la carte` };
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    if (el.tagName === "SELECT") {
      const opt = [...el.options].find((o) => o.value === wert);
      if (!opt) {
        return { ok: false, grund: `Mitarbeiter « ${wert} » absent du select (options : ${[...el.options].map((o) => o.value).filter(Boolean).join(", ") || "aucune"})` };
      }
      const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
      setter.call(el, wert);
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return { ok: true, texte: opt.text };
    }
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(el, wert);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { labelExact, dateInput, wert });
}

/** 08.10.2026, audit du lot 5 (LAUF 3) : LE CHAMP « Mitarbeiter » N'EST PLUS
 *  UN <select>. BueroTab.jsx le rend par une JosanWahl (clause 459) : un
 *  bouton `.jw-knopf` dans le label, et des lignes `.jw-blatt .jw-zeile` qui
 *  n'existent que feuille ouverte, posées dans le corps du document. La
 *  recette cherchait `input, select` dans le label, ne trouvait rien, et
 *  rendait BLOCKED « champ Mitarbeiter absent » sur CHAQUE geste. La ligne se
 *  choisit par le NOM affiché (l'option porte `m.name`, sa valeur `m.id`
 *  n'est pas dans le DOM), et le choix se relit sur le bouton. */
async function mitarbeiterWaehlen(page, { maId, nom }) {
  const etat = await page.evaluate(() => {
    const directText = (el) => [...el.childNodes].filter((no) => no.nodeType === 3)
      .map((no) => no.textContent).join(" ").replace(/\s+/g, " ").trim().toLowerCase();
    const karte = [...document.querySelectorAll(".uk-karte")]
      .find((k) => { const h = k.querySelector(".uk-name"); return h && /Büro-Tag erfassen/.test(h.innerText || ""); });
    if (!karte) return { ok: false, grund: "carte « Büro-Tag erfassen » absente : droit refusé (domaine buero) ou mois clos" };
    const lab = [...karte.querySelectorAll(".fgrid > label")].find((l) => directText(l) === "mitarbeiter");
    if (!lab) return { ok: false, grund: "champ « Mitarbeiter » absent de la carte" };
    if (lab.querySelector("select")) return { ok: true, nativ: true };
    const k = lab.querySelector(".jw-knopf");
    if (!k) return { ok: false, grund: "champ « Mitarbeiter » sans liste (ni <select> ni JosanWahl)" };
    if (k.getAttribute("aria-expanded") !== "true") k.click();
    return { ok: true, nativ: false };
  });
  if (!etat.ok) return etat;
  if (etat.nativ) return bueroKarteChamp(page, { labelExact: "Mitarbeiter", wert: maId });
  let r = null;
  for (let i = 0; i < 8 && !r; i++) {
    await new Promise((res) => setTimeout(res, 250));
    r = await page.evaluate((nom) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const zeilen = [...document.querySelectorAll(".jw-blatt .jw-zeile")];
      if (!zeilen.length) return null;
      const z = zeilen.find((x) => n((x.querySelector(".jw-zeile-t") || x).textContent) === nom);
      if (!z) return { ok: false, grund: `Mitarbeiter « ${nom} » absent de la liste (lignes : ${zeilen.map((x) => n(x.textContent)).slice(0, 16).join(", ")})` };
      if (z.disabled) return { ok: false, grund: `Mitarbeiter « ${nom} » gesperrt dans la liste` };
      z.click();
      return { ok: true };
    }, nom);
  }
  if (!r) return { ok: false, grund: "la liste « Mitarbeiter » ne s'est pas ouverte" };
  if (!r.ok) { await page.keyboard.press("Escape").catch(() => null); return r; }
  await new Promise((res) => setTimeout(res, 300));
  const lu = await page.evaluate(() => {
    const karte = [...document.querySelectorAll(".uk-karte")]
      .find((k) => { const h = k.querySelector(".uk-name"); return h && /Büro-Tag erfassen/.test(h.innerText || ""); });
    const w = karte && karte.querySelector(".jw-knopf .jw-wert");
    return w ? String(w.textContent || "").replace(/\s+/g, " ").trim() : null;
  });
  return lu === nom ? { ok: true, texte: lu } : { ok: false, grund: `la liste « Mitarbeiter » montre « ${lu} » après le choix de « ${nom} »` };
}

/** 08.10.2026, audit du lot 5 : le tableau BÜRO-STUNDEN ne montre que le mois
 *  de son champ `input[type=month]` (BueroTab.jsx, `monat`, posé au montage
 *  sur le mois de l'horloge). Un geste d'un autre mois (rejeu, ou jour
 *  joué après minuit le 1er) relisait un tableau qui ne pouvait pas porter sa
 *  ligne. On pose le mois du geste avant de lire. */
const monatSetzen = (page, ym) => page.evaluate((ym) => {
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /BÜRO-STUNDEN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  const el = sec && sec.querySelector('input[type="month"]');
  if (!el) return { ok: false };
  if (el.value === ym) return { ok: true, schon: true };
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(el, ym);
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
  return { ok: el.value === ym };
}, ym);

/** Diagnostic : ce que la carte « Büro-Tag erfassen » affiche EN CE MOMENT
 *  dans ses champs (le `.value` réel des éléments du DOM) — pour distinguer
 *  un champ mal posé d'une porte qui refuse en silence (toast). */
function bueroKarteLire(page) {
  return page.evaluate(() => {
    const karte = [...document.querySelectorAll(".uk-karte")]
      .find((k) => { const h = k.querySelector(".uk-name"); return h && /Büro-Tag erfassen/.test(h.innerText || ""); });
    if (!karte) return { ok: false };
    const sel = karte.querySelector("select");
    const jw = karte.querySelector(".jw-knopf .jw-wert");
    const dateInp = karte.querySelector('input[type="date"]');
    const textInps = [...karte.querySelectorAll('input:not([type="date"])')];
    return {
      ok: true,
      maId: sel ? sel.value : (jw ? String(jw.textContent || "").trim() : null),
      datum: dateInp ? dateInp.value : null,
      texteInputs: textInps.map((i) => i.value),
    };
  });
}

/** Clique « Erfassen » dans la carte « Büro-Tag erfassen ». */
function bueroErfassenKlick(page) {
  return page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const karte = [...document.querySelectorAll(".uk-karte")]
      .find((k) => { const h = k.querySelector(".uk-name"); return h && /Büro-Tag erfassen/.test(h.innerText || ""); });
    if (!karte) return { ok: false, grund: "carte « Büro-Tag erfassen » absente" };
    const btn = [...karte.querySelectorAll("button")].find((b) => n(b.textContent) === "erfassen");
    if (!btn) return { ok: false, grund: "bouton « Erfassen » absent de la carte" };
    btn.click();
    return { ok: true };
  });
}

/** Les toasts visibles à l'instant (« .toast », App.jsx) — un message
 *  d'erreur de la porte (`bueroRepository.eintragen`) ne jette jamais
 *  jusqu'ici, il passe par un toast que le clic seul ne peut pas voir. */
const toastsLire = (page) => page.evaluate(() => [...document.querySelectorAll(".toast")].map((t) => t.textContent || ""));

/** Les lignes du tableau du mois (BÜRO-STUNDEN) qui portent CE datum et CE
 *  Mitarbeiter — dans l'ordre du DOM (l'ordre de stockage : buero.js#eintragen
 *  APPEND toujours en fin de liste, donc la dernière ligne d'un même jour est
 *  la plus récente saisie). Chaque ligne porte ses colonnes, si elle est déjà
 *  contrôlée (chip verte) et si elle offre encore le bouton « Validieren ». */
const bueroLignesLire = (page, { maNom, datum }) => page.evaluate(({ maNom, datum }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /BÜRO-STUNDEN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return { section: false, lignes: [] };
  const table = [...sec.querySelectorAll("table")]
    .find((t) => /Validiert/i.test((t.querySelector("thead") || {}).innerText || ""));
  if (!table) {
    return {
      section: true, table: false, lignes: [],
      diagnostic: n((sec.innerText || "").slice(0, 1200)),
      tablesDansSection: [...sec.querySelectorAll("table")].map((t) => n((t.querySelector("thead") || {}).innerText || "").slice(0, 120)),
    };
  }
  const rows = [...table.querySelectorAll("tbody > tr")].filter((tr) => tr.querySelectorAll("td").length >= 6);
  // 08.10.2026, audit du lot 5 : la colonne Datum s'écrit par `berlinDatum`
  // (« 26.11.2026 », lib/dates.js), jamais en ISO. L'égalité avec « 2026-11-26 »
  // ne tenait jamais : la ligne déjà contrôlée n'était pas vue (un rejeu
  // RESAISISSAIT le Bürotag, doublant la paie), et la ligne fraîche non plus.
  const [y, m, d] = String(datum).split("-");
  const datumDe = d ? `${d}.${m}.${y}` : datum;
  const candidats = rows.filter((tr) => {
    const tds = tr.querySelectorAll("td");
    const t0 = n(tds[0].innerText);
    return (t0 === datum || t0 === datumDe) && n(tds[1].innerText).includes(maNom);
  });
  return {
    section: true, table: true,
    lignes: candidats.map((tr) => {
      const tds = [...tr.querySelectorAll("td")].map((td) => n(td.innerText));
      const chip = tr.querySelector(".wchip.green");
      const aBoutonValider = [...tr.querySelectorAll("button")].some((b) => n(b.textContent) === "Validieren");
      return { tds, valide: !!chip, chipTexte: chip ? n(chip.innerText) : null, aBoutonValider };
    }),
  };
}, { maNom, datum });

/** Clique « Validieren » sur la DERNIÈRE ligne (datum, Mitarbeiter) qui
 *  offre encore ce bouton — la plus récente saisie, pas encore contrôlée. */
const bueroValidierenKlick = (page, { maNom, datum }) => page.evaluate(({ maNom, datum }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => /BÜRO-STUNDEN/.test((s.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return { ok: false, grund: "section BÜRO-STUNDEN absente" };
  const table = [...sec.querySelectorAll("table")]
    .find((t) => /Validiert/i.test((t.querySelector("thead") || {}).innerText || ""));
  if (!table) return { ok: false, grund: "tableau des écritures du mois absent" };
  const rows = [...table.querySelectorAll("tbody > tr")].filter((tr) => tr.querySelectorAll("td").length >= 6);
  const [y, m, d] = String(datum).split("-");
  const datumDe = d ? `${d}.${m}.${y}` : datum;
  const candidats = rows.filter((tr) => {
    const tds = tr.querySelectorAll("td");
    const t0 = n(tds[0].innerText);
    return (t0 === datum || t0 === datumDe) && n(tds[1].innerText).includes(maNom);
  });
  const nonValidees = candidats.filter((tr) => [...tr.querySelectorAll("button")].some((b) => n(b.textContent) === "Validieren"));
  const cible = nonValidees[nonValidees.length - 1];
  if (!cible) {
    return { ok: false, grund: candidats.length ? "toutes les lignes de ce jour pour ce Mitarbeiter sont déjà contrôlées" : "aucune ligne à contrôler" };
  }
  const btn = [...cible.querySelectorAll("button")].find((b) => n(b.textContent) === "Validieren");
  btn.click();
  return { ok: true };
}, { maNom, datum });

/** Les heures nettes d'un Bürotag von→bis — même Pausenregel PAR DÉFAUT que
 *  netMinutes()/lib/lohn.js (ab 5h→30, ab 9h→45, ab 10h→60 min). Sert
 *  seulement à savoir QUOI CHERCHER à l'écran, jamais à décider seul du
 *  verdict : le PASS reste conditionné à ce que l'écran affiche réellement. */
function heuresNettesAttendues(von, bis) {
  const m = (s) => { const r = /^(\d{1,2}):(\d{2})$/.exec(String(s || "").trim()); return r ? (+r[1]) * 60 + (+r[2]) : null; };
  const a = m(von); const b = m(bis);
  if (a == null || b == null) return null;
  let d = b - a; if (d === 0) return 0; if (d < 0) d += 1440;
  const gh = d / 60;
  const regeln = [{ h: 5, min: 30 }, { h: 9, min: 45 }, { h: 10, min: 60 }];
  let p = 0; for (const r of regeln) if (gh >= r.h) p = r.min;
  return Math.round(Math.max(0, d - p)) / 60;
}

export const probe = {
  nom: "rz-lohn-buero",
  braucht: "sitzung",
  origine: "VT2609 · famille lohn-buero (Drehbuch, profil lohn) — Bloc 15 : Bürotag saisi puis contrôlé (BueroTab.jsx)",
  joue: async (page, o) => {
    if (!(await anfangLohn(page, o))) return;
    const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
    o.ok(nav.ok, `écran Lohn (automatisch) atteint${nav.ok ? "" : " — " + nav.grund}`);
    if (!nav.ok) return;
    await o.attendre(1500);

    const ongletBuero = await klick(page, "Büro", { genau: true });
    o.ok(ongletBuero, `onglet « Büro » ${ongletBuero ? "cliqué" : "introuvable"} sur l'écran Lohn (automatisch)`);
    if (!ongletBuero) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, "onglet « Büro » introuvable sur l'écran Lohn (automatisch)");
      return;
    }
    await o.attendre(1500);

    for (const g of gestenLesen()) {
      try {
        const { maId, von, bis } = g.params;
        const datum = g.tag;
        const nom = maName(maId);
        const mon = await monatSetzen(page, String(datum).slice(0, 7));
        o.mesure(`monat_${g.id}`, mon);
        if (mon.ok && !mon.schon) await o.attendre(1200);

        // 11.09.2026 (LAUF 2) — UN BÜROTAG NE SE SAISIT PAS DEUX FOIS. La saisie
        // AJOUTE une ligne : rejouer le geste après un faux rouge doublerait les
        // heures de bureau de cet homme, donc sa paie. On relit donc D'ABORD le
        // tableau du mois : une ligne du jour, de cet homme, déjà CONTRÔLÉE (chip
        // verte) EST le fait que le geste devait poser — on ne repose rien.
        // 11.09.2026 (LAUF 2) — LE TABLEAU N'EST PAS LÀ AU PREMIER REGARD. Lu trop
        // tôt, il rend « pas de table » ; la recette croyait la journée absente, la
        // resaisissait, et n'aurait jamais vu qu'elle était déjà contrôlée. On attend
        // que la table du mois soit RENDUE (jusqu'à 30 s) avant de juger.
        let dejaLa = null;
        for (let tour = 0; tour < 60; tour++) {
          dejaLa = await bueroLignesLire(page, { maNom: nom, datum });
          if (dejaLa && dejaLa.table) break;
          await o.attendre(500);
        }
        if (dejaLa && dejaLa.table && !(dejaLa.lignes || []).length) { await o.attendre(1500); dejaLa = await bueroLignesLire(page, { maNom: nom, datum }); }
        o.mesure(`vorher_${g.id}`, dejaLa);
        const dejaValide = (dejaLa.lignes || []).find((l) => l.valide);
        if (dejaValide) {
          gesteErgebnis(o, g, "PASS", { ligne: dejaValide.tds, controle: dejaValide.chipTexte, deja_erfasst: true }, "");
          continue;
        }
        // Saisie faite mais pas encore contrôlée : on ne resaisit pas non plus, on
        // va directement au contrôle (le bouton « Validieren » de la ligne).
        const dejaOffen = (dejaLa.lignes || []).find((l) => l.aBoutonValider);

        const pMa = dejaOffen ? { ok: true, saute: true } : await mitarbeiterWaehlen(page, { maId, nom });
        o.mesure(`champ_mitarbeiter_${g.id}`, pMa);
        if (!pMa.ok) { gesteErgebnis(o, g, "BLOCKED", null, pMa.grund); continue; }
        await o.attendre(300);

        const pDatum = dejaOffen ? { ok: true, saute: true } : await bueroKarteChamp(page, { dateInput: true, wert: datum });
        o.mesure(`champ_datum_${g.id}`, pDatum);
        if (!pDatum.ok) { gesteErgebnis(o, g, "BLOCKED", null, pDatum.grund); continue; }
        await o.attendre(300);

        const pVon = dejaOffen ? { ok: true, saute: true } : await bueroKarteChamp(page, { labelExact: "von", wert: von });
        if (!pVon.ok) { gesteErgebnis(o, g, "BLOCKED", null, pVon.grund); continue; }
        await o.attendre(300);

        const pBis = dejaOffen ? { ok: true, saute: true } : await bueroKarteChamp(page, { labelExact: "bis", wert: bis });
        if (!pBis.ok) { gesteErgebnis(o, g, "BLOCKED", null, pBis.grund); continue; }
        await o.attendre(300);

        // Notiz : traçabilité, jamais bloquant si le champ manquait.
        await bueroKarteChamp(page, { labelExact: "Notiz", wert: "VT2609" });
        await o.attendre(300);

        const avantClic = await bueroKarteLire(page);
        o.mesure(`avant_clic_${g.id}`, avantClic);

        const clicErfassen = dejaOffen ? { ok: true, saute: true } : await bueroErfassenKlick(page);
        o.mesure(`clic_erfassen_${g.id}`, clicErfassen);
        if (!clicErfassen.ok) { gesteErgebnis(o, g, "BLOCKED", null, clicErfassen.grund); continue; }

        const toastsApresErfassen = await toastsLire(page);
        o.mesure(`toasts_erfassen_${g.id}`, toastsApresErfassen);

        // Le succès de l'écriture (toast) n'est pas le succès du REFETCH — la
        // requête invalidée relit le dépôt en tâche de fond, avec sa latence
        // réseau propre. On relit le tableau en sondant jusqu'à 8 s, pas sur
        // une seule attente fixe : la latence réelle varie d'un tour à l'autre.
        // 11.09.2026 (LAUF 2) — HUIT SECONDES NE SUFFISENT PLUS. Chaque acte
        // réécrit state:eventlog (250 Ko) et son archive : le refetch du tableau
        // arrive derrière. On attend la LIGNE ELLE-MÊME (celle qui offre encore
        // « Validieren »), jusqu'à 60 s, avec un rechargement à mi-course quand
        // l'écran ne se rafraîchit pas de lui-même (REZEPTE §7.14).
        let apresSaisie = null;
        for (let tour = 0; tour < 120; tour++) {
          await o.attendre(500);
          if (tour === 50) {
            try { await page.reload({ waitUntil: "networkidle2" }); await o.attendre(3000); await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)"); await o.attendre(1500); await klick(page, "Büro", { genau: true }); await o.attendre(1500); await monatSetzen(page, String(datum).slice(0, 7)); await o.attendre(1200); } catch { /* la relecture dira */ }
          }
          apresSaisie = await bueroLignesLire(page, { maNom: nom, datum });
          if ((apresSaisie.lignes || []).some((l) => l.aBoutonValider || l.valide)) break;
        }
        o.mesure(`apres_saisie_${g.id}`, apresSaisie);
        const ligneFraiche = (apresSaisie.lignes || []).filter((l) => l.aBoutonValider).slice(-1)[0];
        if (!ligneFraiche) {
          const motifToast = toastsApresErfassen.length ? ` — toast(s) : ${JSON.stringify(toastsApresErfassen)}` : " — aucun toast visible";
          gesteErgebnis(o, g, "FAIL", apresSaisie, `la ligne ${datum} / ${nom} n'apparaît pas dans le tableau du mois après « Erfassen »${motifToast}`);
          continue;
        }
        const attendu = heuresNettesAttendues(von, bis);
        const luStunden = Number(String(ligneFraiche.tds[2] || "").replace(",", "."));
        if (attendu != null && Number.isFinite(luStunden) && Math.abs(luStunden - attendu) > 0.02) {
          gesteErgebnis(o, g, "FAIL", ligneFraiche, `heures lues « ${ligneFraiche.tds[2]} » — attendu ${attendu} h pour ${von}-${bis}`);
          continue;
        }

        const clicValider = await bueroValidierenKlick(page, { maNom: nom, datum });
        o.mesure(`clic_validieren_${g.id}`, clicValider);
        if (!clicValider.ok) { gesteErgebnis(o, g, "BLOCKED", ligneFraiche, clicValider.grund); continue; }

        let apresControle = null;
        for (let tour = 0; tour < 16; tour++) {
          await o.attendre(500);
          apresControle = await bueroLignesLire(page, { maNom: nom, datum });
          if ((apresControle.lignes || []).some((l) => l.valide)) break;
        }
        o.mesure(`apres_controle_${g.id}`, apresControle);
        let controlee = (apresControle.lignes || []).filter((l) => l.valide).slice(-1)[0];
        // 11.09.2026 — LAUF 2, jour 2 (M11, 7e validation de la session) : la chip verte
        // n'apparaissait pas en 8 s alors que les six précédentes passaient. Une écriture
        // refusée (version périmée) ne se rejoue pas toute seule : on clique « Validieren »
        // une seconde fois si la ligne l'offre encore, et on relit.
        if (!controlee) {
          const clic2 = await bueroValidierenKlick(page, { maNom: nom, datum });
          o.mesure(`clic_validieren_wiederholt_${g.id}`, clic2);
          if (clic2.ok) {
            for (let tour = 0; tour < 16; tour++) {
              await o.attendre(500);
              apresControle = await bueroLignesLire(page, { maNom: nom, datum });
              if ((apresControle.lignes || []).some((l) => l.valide)) break;
            }
            controlee = (apresControle.lignes || []).filter((l) => l.valide).slice(-1)[0];
          }
        }
        if (!controlee) {
          gesteErgebnis(o, g, "FAIL", apresControle, `le contrôle (chip verte) n'apparaît pas après « Validieren » (deux clics) pour ${datum} / ${nom}`);
          continue;
        }
        gesteErgebnis(o, g, "PASS", { ligne: controlee.tds, controle: controlee.chipTexte }, "");
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
