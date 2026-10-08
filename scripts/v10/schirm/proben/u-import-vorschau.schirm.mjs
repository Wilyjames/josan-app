// ============================================================
//  01.10.2026 — CLAUSE 310 · U-SONDES, GROUPE 4 : L'IMPORT-VORSCHAU.
//
//  Joue les trois recettes de l'écran `import-vorschau` du registre et rend
//  un verdict par recette par `rezeptErgebnis` (./_u-beweis.mjs).
//
//  L'IMPORT ÉCRASE LE PLAN : CETTE SONDE NE CONFIRME JAMAIS. Elle dépose un
//  classeur FABRIQUÉ ici, à la grammaire de la Dispo, s'arrête à l'aperçu et
//  presse « Abbrechen » (`import-vorschau.fuss.abbrechen`). Le bouton
//  `import-vorschau.fuss.bestaetigen` n'est jamais cliqué, nulle part.
//
//  LU DANS LA SOURCE AVANT DE DÉPOSER QUOI QUE CE SOIT (src/legacy/App.jsx
//  `loadFile`, l. 2408-2510) : un classeur dont un onglet porte la grammaire
//  de la Dispo (`dispoErkennen`, motif DISPO_BLATT_MUSTER de
//  src/lib/dispoImport.js l. 65) ouvre l'aperçu et RIEN ne s'écrit avant la
//  confirmation ; un classeur qui ne la porte pas part dans `parseWorkbook`,
//  qui ÉCRIT sans aperçu s'il trouve des onglets « JJ.MM-JJ.MM.AA ». Les
//  onglets fabriqués ici portent donc l'année ENTIÈRE des deux côtés
//  (« 28.09.2026-04.10.2026 ») : reconnus par la Dispo, inconnus du Baukasten,
//  sans onglet « Stammdaten ». La sonde le VÉRIFIE avant de déposer et
//  refuse de déposer sinon. Le champ de fichier est le `fileRef` d'App.jsx
//  (`input[type=file][accept=".xlsx"]` hors de tout label), et lui seul.
//
//  CE QUE L'ÉCRAN PEUT MONTRER, LU DANS LA SOURCE : `laedt` est posé puis
//  remplacé dans le MÊME tour synchrone (React les regroupe, l'état ne se
//  peint jamais) ; `ergebnis` absent n'arrive que si la lecture rend un objet
//  sans `wochen`, ce que `dispoLesen` ne fait pas ; `fehler` n'arrive que si
//  `dispoLesen` lève. Deux des quatre états de iv-r1 sont donc inatteignables
//  depuis l'écran : la sonde le DIT (BLOCKED), elle ne l'invente pas.
//
//  Usage (l'intégratrice seule) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-IMPORT-VORSCHAU.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-import-vorschau
// ============================================================
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as XLSX from "xlsx";
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";

const SCHIRM = "import-vorschau";

// ---- les outils communs du groupe 4 (recopiés dans chaque sonde u-*) ------
const PROFIL = "master";
const LADEN_RE = "Wird geladen|Chargement|Loading|Yükleniyor|Wczytywanie|Se încarcă";
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const fehlerText = (e) => String((e && e.message) || e).replace(/\s+/g, " ").slice(0, 240);

/** Attend un FAIT lu dans la page (valeur vraie rendue par `fn`), au plus `ms`. */
async function warten(page, fn, args = [], ms = 40000, pas = 400) {
  const t0 = Date.now();
  let wert = null;
  for (;;) {
    try { wert = await evaluateGeduldig(page, fn, ...args); } catch { wert = null; }
    if (wert) return { ok: true, wert, s: Math.round((Date.now() - t0) / 100) / 10 };
    if (Date.now() - t0 > ms) return { ok: false, wert, s: Math.round((Date.now() - t0) / 100) / 10 };
    await schlaf(pas);
  }
}
const ankerDa = (page, sel, ms = 40000) => warten(page, (s) => !!document.querySelector(s), [sel], ms);
const ankerWeg = (page, sel, ms = 20000) => warten(page, (s) => !document.querySelector(s), [sel], ms);

/** Va à une vue par son `data-view` (le seul nom unique du menu) et attend que
 *  l'entrée soit ACTIVE puis que `.content` ne dise plus « Wird geladen ». */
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
      if (!b) return { ok: false, vues: [...document.querySelectorAll(".side-nav [data-view]")].map((x) => x.getAttribute("data-view")).slice(0, 80) };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, view);
  if (!r.ok) return { ok: false, grund: `aucune entrée data-view="${view}" dans le menu (vues lues : ${JSON.stringify(r.vues || [])})` };
  const aktiv = await warten(page, (v) => {
    const b = document.querySelector(`.side-nav [data-view="${v}"]`);
    return !!(b && b.classList.contains("on"));
  }, [view], 20000);
  if (!aktiv.ok) return { ok: false, grund: `l entrée data-view="${view}" n est pas devenue active en 20 s` };
  const inhalt = await warten(page, (re) => {
    const c = document.querySelector(".content");
    if (!c) return false;
    const t = (c.textContent || "").replace(/\s+/g, " ").trim();
    return t.length > 0 && !new RegExp(re, "i").test(t.slice(0, 400));
  }, [LADEN_RE], 40000);
  return { ok: true, inhalt_bereit: inhalt.ok, s: inhalt.s };
}

/** Clique l'élément `sel` (n° `index`, dans `innerhalb`), après un défilement
 *  INSTANTANÉ et la mesure de sa boîte : le point central doit le rendre. */
async function klick(page, sel, opt = {}) {
  return evaluateGeduldig(page, (s, idx, innerhalb) => {
    const wurzel = innerhalb ? document.querySelector(innerhalb) : document;
    if (!wurzel) return { ok: false, grund: `conteneur ${innerhalb} absent` };
    const alle = [...wurzel.querySelectorAll(s)];
    const el = alle[idx || 0];
    if (!el) return { ok: false, grund: `${s} absent (${alle.length} trouvé(s))` };
    if (el.disabled) return { ok: false, desactive: true, title: el.getAttribute("title") || "", grund: `${s} désactivé — title « ${el.getAttribute("title") || ""} »` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const q = el.getBoundingClientRect();
    const boite = { x: Math.round(q.left), y: Math.round(q.top), w: Math.round(q.width), h: Math.round(q.height) };
    if (q.width < 1 || q.height < 1) return { ok: false, boite, grund: `${s} sans boîte (${boite.w}×${boite.h})` };
    if (q.bottom < 0 || q.top > window.innerHeight || q.right < 0 || q.left > window.innerWidth) {
      return { ok: false, boite, grund: `${s} hors de la fenêtre (${boite.x},${boite.y} dans ${window.innerWidth}×${window.innerHeight})` };
    }
    const au = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
    if (!au || !(au === el || el.contains(au) || au.contains(el))) {
      return { ok: false, boite, grund: `le point central de ${s} rend ${au ? `${au.tagName}.${String(au.className || "").slice(0, 40)}` : "null"} : recouvert` };
    }
    el.click();
    return { ok: true, boite };
  }, sel, opt.index || 0, opt.innerhalb || null);
}

/** Pose une valeur dans un champ par le setter natif (React voit l'événement). */
async function setzen(page, sel, wert, opt = {}) {
  return evaluateGeduldig(page, (s, w, idx, innerhalb, fokus) => {
    const wurzel = innerhalb ? document.querySelector(innerhalb) : document;
    const el = wurzel ? [...wurzel.querySelectorAll(s)][idx || 0] : null;
    if (!el) return { ok: false, grund: `${s} absent` };
    if (el.disabled) return { ok: false, grund: `${s} désactivé` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    if (fokus) el.focus();
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype
      : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const vorher = el.value;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, w);
    el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true }));
    return { ok: true, vorher, nachher: el.value };
  }, sel, wert, opt.index || 0, opt.innerhalb || null, !!opt.fokus);
}

/** Rend le verdict d'une recette ; si la porte BEWEIS-U le refuse, BLOCKED. */
function urteilen(o, rezept, v) {
  try {
    return rezeptErgebnis(o, { schirm: SCHIRM, rezept, profil: PROFIL, ...v });
  } catch (e) {
    return rezeptErgebnis(o, { schirm: SCHIRM, rezept, profil: PROFIL, statut: "BLOCKED",
      grund: `verdict refusé par la porte BEWEIS-U : ${fehlerText(e)}`, lu: v && v.lu ? v.lu : undefined });
  }
}

/** Une recette = un bloc : une recette qui tombe n'empêche pas les suivantes. */
async function spielen(o, gespielt, rezept, fn) {
  gespielt.add(rezept);
  let v;
  try { v = await fn(); } catch (e) { v = { statut: "BLOCKED", grund: `la recette est tombée : ${fehlerText(e)}` }; }
  if (!v || !v.statut) v = { statut: "BLOCKED", grund: "la recette n a rendu aucun verdict" };
  urteilen(o, rezept, v);
}

function restBlockiert(o, gespielt, grund) {
  for (const r of rezepteVon(SCHIRM).rezepte) {
    if (gespielt.has(r.id)) continue;
    gespielt.add(r.id);
    urteilen(o, r.id, { statut: "BLOCKED", grund });
  }
}

/** La session vivante, le rôle Administrator (master), la langue lue. */
async function ankommen(page, o) {
  await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 });
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  if (!maison.ok) return { ok: false, grund: `session : ${maison.grund}` };
  const admin = await assurerAdministrator(page, o);
  if (!admin) return { ok: false, grund: "le rôle Administrator (master) n a pas pu être activé" };
  const sprache = await page.evaluate(() => document.documentElement.lang || "");
  o.mesure("u_sprache", sprache);
  return { ok: true, sprache, deutsch: /^de/i.test(sprache) };
}

// ---- le Wochenplan : semaine affichée, Kästen, cartes de jour, Schicht-Detail ----
const SD_SEL = '[data-anker="plan.schicht-detail"] [data-anker="schicht-detail"]';

async function planOeffnen(page, o) {
  const nav = await zuView(page, o, "plan");
  if (!nav.ok) return nav;
  const karten = await warten(page, () => document.querySelectorAll(".wm-card").length || (document.querySelector(".wm") ? -1 : 0), [], 40000);
  if (!karten.ok) return { ok: false, grund: "le Wochenplan ne rend ni sa grille (.wm) ni une carte en 40 s" };
  const semaine = await page.evaluate(() => {
    const h = document.querySelector(".wm-head");
    return h ? (h.textContent || "").replace(/\s+/g, " ").trim().slice(0, 120) : "";
  });
  return { ok: true, semaine, karten: karten.wert };
}

/** Les Kästen de la semaine affichée, par le titre de leur PREMIÈRE carte. */
const kastenListe = (page) => evaluateGeduldig(page, () => {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const out = [];
  const gesehen = new Set();
  [...document.querySelectorAll(".wm-card")].forEach((c, i) => {
    const titel = t(c.querySelector(".wm-name"));
    if (gesehen.has(titel)) return;
    gesehen.add(titel);
    out.push({ titel, karte: i });
  });
  return out;
});

/** Ouvre le détail d'un Kasten par `element.click()` sur sa carte, et attend
 *  que le détail porte son nom. */
async function kastenOeffnen(page, o, k) {
  const r = await evaluateGeduldig(page, (i) => {
    const c = document.querySelectorAll(".wm-card")[i];
    if (!c) return false;
    c.scrollIntoView({ block: "center", behavior: "instant" });
    c.click();
    return true;
  }, k.karte);
  if (!r) return { ok: false, grund: `la carte n° ${k.karte} du plan est absente` };
  const auf = await warten(page, (titel) => {
    const i = document.querySelector("#k2-detail input.k2-name");
    if (!i) return false;
    return (i.value || "").replace(/\s+/g, " ").trim() === titel ? "nom" : false;
  }, [k.titel], 15000);
  if (auf.ok) return { ok: true };
  const da = await ankerDa(page, "#k2-detail .k2-head", 5000);
  if (!da.ok) return { ok: false, grund: `le détail du Kasten « ${k.titel} » ne s est pas ouvert en 20 s` };
  const name = await page.evaluate(() => { const i = document.querySelector("#k2-detail input.k2-name"); return i ? i.value : null; });
  return { ok: true, nom_lu: name, ecart: `le détail porte « ${name} », la carte « ${k.titel} »` };
}

const tageLesen = (page) => evaluateGeduldig(page, () => {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  return [...document.querySelectorAll("#k2-detail .k2-day")].map((d, i) => ({
    i, tag: t(d.querySelector(".k2-dn")),
    leer: !!d.querySelector('[data-anker="wochenplan.zelle.zusatz.leer"]'),
    badges: [...d.querySelectorAll('[data-anker="wochenplan.zelle.zusatz"] [data-badge]')].map((b) => b.getAttribute("data-badge")),
    detail: !!d.querySelector('[data-anker="wochenplan.zelle.zusatz.detail"]'),
  }));
});

async function sdOeffnen(page, o, i) {
  const k = await klick(page, '#k2-detail .k2-day [data-anker="wochenplan.zelle.zusatz.detail"]', { index: i });
  if (!k.ok) return k;
  const da = await ankerDa(page, SD_SEL, 15000);
  return da.ok ? { ok: true, boite: k.boite } : { ok: false, grund: "le Schicht-Detail ne s est pas ouvert en 15 s après le clic" };
}

async function sdSchliessen(page) {
  if (!(await page.evaluate((s) => !!document.querySelector(s), SD_SEL))) return { ok: true };
  const k = await klick(page, '[data-anker="schicht-detail.kopf.schliessen"]');
  if (!k.ok) return k;
  const weg = await ankerWeg(page, '[data-anker="plan.schicht-detail"]', 10000);
  return weg.ok ? { ok: true } : { ok: false, grund: "le Schicht-Detail ne s est pas fermé en 10 s" };
}

/** TOUT ce que le Schicht-Detail ouvert porte, en une lecture (textContent :
 *  les `<details>` fermés du panneau documentaire ne rendent pas innerText). */
const SD_LESEN = (sdSel) => {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const sd = document.querySelector(sdSel);
  if (!sd) return null;
  const A = (a) => sd.querySelector(`[data-anker="${a}"]`);
  const knopf = (a) => { const b = A(a); return b ? { da: true, disabled: !!b.disabled, title: b.getAttribute("title") || "" } : { da: false }; };
  const nw = A("sd-nachweis");
  const N = (a) => (nw ? nw.querySelector(`[data-anker="${a}"]`) : null);
  const arbeit = A("schicht-detail.arbeit");
  const ths = nw ? [...nw.querySelectorAll('[data-anker="nw-vorschau-tbl"] thead th')].map((x) => t(x)) : [];
  const sakra = nw ? [...nw.querySelectorAll('[data-anker="nw-vorschau-sakra"] td')].map((td) => ({ t: t(td), offen: !!td.querySelector(".nw-offen") })) : [];
  const kunde = N("kasten-auftrag.kunde");
  const anrFeld = N("kasten-auftrag.anr");
  const anrInput = anrFeld ? anrFeld.querySelector("input") : null;
  const materialSek = N("nw-material");
  return {
    klasse: sd.className,
    kopf_sub: t(sd.querySelector('[data-anker="schicht-detail.kopf"] .sd-kopf-sub')),
    nur_lesen: !A("schicht-detail.hinweise.neu"),
    badges: [...sd.querySelectorAll('[data-anker="schicht-detail.badges"] [data-badge]')].map((b) => ({ id: b.getAttribute("data-badge"), t: t(b) })),
    zeilen: {
      kontakte: sd.querySelectorAll('[data-anker="schicht-detail.kontakte.zeile"]').length,
      hinweise: sd.querySelectorAll('[data-anker="schicht-detail.hinweise.zeile"]').length,
      kritisch: sd.querySelectorAll('[data-anker="schicht-detail.hinweise.zeile"].kritisch').length,
      bemerkungen: sd.querySelectorAll('[data-anker="schicht-detail.bemerkungen.zeile"]').length,
    },
    eigentum: (() => { const e = A("schicht-detail.eigentum.stand"); return e ? e.getAttribute("data-wert") : null; })(),
    phasec: { checkliste: knopf("schicht-detail.phasec.checkliste"), kontrolle: knopf("schicht-detail.phasec.kontrolle") },
    hinzufuegen: knopf("schicht-detail.hinweise.hinzufuegen"),
    nachweis: {
      da: !!nw,
      nach_arbeit: !!(nw && arbeit && (arbeit.compareDocumentPosition(nw) & Node.DOCUMENT_POSITION_FOLLOWING)),
      team_leer: !!N("nw-team-leer"),
      team_zeilen: nw ? nw.querySelectorAll('[data-anker="nw-team-tbl"] tbody tr').length : 0,
      material_leer: !!N("nw-material-leer"),
      material: nw ? [...nw.querySelectorAll('[data-anker="nw-material-tbl"] tbody tr')].map((tr) => {
        const td = tr.querySelectorAll("td");
        return { quelle: tr.getAttribute("data-quelle") || "", art: t(td[0] && td[0].querySelector(".nw-art")),
          menge: t(td[1]), zeitraum: t(td[2]), heute: t(td[3] && td[3].querySelector(".wchip")),
          weg: !!tr.querySelector('[data-anker^="nw-material-weg"]') };
      }) : [],
      material_eingaben: materialSek ? materialSek.querySelectorAll("input, select, textarea").length : null,
      kunde_knoepfe: kunde ? [...kunde.querySelectorAll('button[data-anker^="kasten-auftrag.kunde."]')].map((b) => ({ a: b.getAttribute("data-anker"), an: b.getAttribute("aria-pressed") === "true" })) : [],
      kunde_text: t(kunde),
      kunde_name: (() => { const i = kunde && kunde.querySelector("input"); return i ? i.value : null; })(),
      anr: anrInput ? { eingabe: true, wert: anrInput.value, disabled: !!anrInput.disabled } : { eingabe: false, text: t(anrFeld) },
      kopf_felder: nw ? [...nw.querySelectorAll('div.kauf-feld[data-anker^="kasten-auftrag.kopf."]')].map((f) => {
        const i = f.querySelector("input");
        return { a: f.getAttribute("data-anker"), eingabe: !!i, disabled: i ? !!i.disabled : null };
      }) : [],
      vorlage: (() => { const b = nw && nw.querySelector('button[data-anker^="kasten-auftrag.vorlage."][aria-pressed="true"]'); return b ? t(b) : ""; })(),
      vorlage_quelle: (() => { const q = N("kasten-auftrag.vorlage-quelle"); return q ? q.getAttribute("data-quelle") : null; })(),
      vorschau_th: ths,
      vorschau_spalten: ths.length > 8 ? ths.slice(7, -1) : [],
      vorschau_sakra: sakra,
      vorschau_offen: nw ? [...nw.querySelectorAll('[data-anker="nw-vorschau-offen"] li')].map((li) => t(li)) : [],
      vorschau_bemerkung: t(N("nw-vorschau-bemerkung")),
      vorschau_hinweis: t(N("nw-vorschau-hinweis")),
      vorschau_kopf: t(N("nw-vorschau-kopf")),
    },
    buendel: (sd.textContent || "").includes("Bündelmaßnahme"),
  };
};

/** Parcourt les Kästen de la semaine et ouvre le Schicht-Detail de chaque
 *  jour, au plus `max` Kästen ; s'arrête dès que `assez(liste)` est vrai. */
async function erhebung(page, o, { max = 10, assez = null } = {}) {
  const liste = [];
  const kaesten = await kastenListe(page);
  for (const k of kaesten.slice(0, max)) {
    const auf = await kastenOeffnen(page, o, k);
    if (!auf.ok) { liste.push({ kasten: k.titel, fehler: auf.grund }); continue; }
    const tage = await tageLesen(page);
    for (const tg of tage) {
      if (!tg.detail) continue;
      const s = await sdOeffnen(page, o, tg.i);
      if (!s.ok) { liste.push({ kasten: k.titel, tag: tg, fehler: s.grund }); continue; }
      const sd = await evaluateGeduldig(page, SD_LESEN, SD_SEL);
      liste.push({ kasten: k.titel, karte: k.karte, tag: tg, sd });
      await sdSchliessen(page);
      if (assez && assez(liste)) return { liste, kaesten: kaesten.length };
    }
  }
  return { liste, kaesten: kaesten.length };
}

// Recopiés de la source pour la garde d'avant dépôt (src/lib/dispoImport.js
// l. 65 ; src/lib/excel.js l. 45) : un onglet doit passer le premier et
// échouer au second, sinon rien ne part.
const DISPO_MUSTER = /^(\d{2})\.(\d{2})(?:\.(\d{2,4}))?(?:\s*[-–—]\s*|\s+)(\d{2})\.(\d{2})\.(\d{2,4})$/;
const BAUKASTEN_MUSTER = /^\d\d\.\d\d-\d\d\.\d\d\.\d\d$/;
const zwei = (n) => String(n).padStart(2, "0");
const plusTage = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const blattName = (mo) => {
  const so = plusTage(mo, 6);
  return `${zwei(mo.getDate())}.${zwei(mo.getMonth() + 1)}.${mo.getFullYear()}-${zwei(so.getDate())}.${zwei(so.getMonth() + 1)}.${so.getFullYear()}`;
};

/** Le lundi de la semaine AFFICHÉE, lu dans `.wm-head` (« … 28.09 – … 04.10.2026 »). */
function montagAusKopf(text) {
  const t = [...String(text || "").matchAll(/(\d{1,2})\.(\d{1,2})\.?(\d{4})?/g)];
  if (t.length < 2) return null;
  const so = t[t.length - 1];
  if (!so[3]) return null;
  const jahrSo = Number(so[3]);
  const monMo = Number(t[0][2]);
  const jahrMo = t[0][3] ? Number(t[0][3]) : (monMo > Number(so[2]) ? jahrSo - 1 : jahrSo);
  const d = new Date(jahrMo, monMo - 1, Number(t[0][1]));
  return Number.isNaN(d.getTime()) || d.getDay() !== 1 ? null : d;
}

/** Un classeur sans une cellule, aux onglets de la grammaire Dispo, écrit
 *  dans le dossier temporaire. Refusé si un onglet pourrait passer pour un
 *  onglet Baukasten (qui écrirait sans aperçu). */
function mappeSchreiben(art, montage) {
  const wb = XLSX.utils.book_new();
  for (const mo of montage) XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([[]]), blattName(mo));
  const namen = wb.SheetNames.slice();
  const sicher = namen.length > 0 && !namen.includes("Stammdaten")
    && namen.every((n) => DISPO_MUSTER.test(n) && !BAUKASTEN_MUSTER.test(n));
  if (!sicher) return { ok: false, namen, grund: "un onglet du classeur fabriqué ne passe pas la garde (Dispo oui, Baukasten non) : rien n est déposé" };
  const pfad = join(tmpdir(), `u310-import-vorschau-${art}-${Date.now()}.xlsx`);
  writeFileSync(pfad, XLSX.write(wb, { type: "buffer", bookType: "xlsx" }));
  return { ok: true, pfad, namen };
}

const IV = '[data-anker="plan.import-vorschau"] [data-anker="import-vorschau"]';

/** Tout ce que l'aperçu montre : ses états, sa porte, sa table des comptes. */
const IV_LESEN = (sel) => {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const iv = document.querySelector(sel);
  if (!iv) return null;
  const A = (a) => iv.querySelector(`[data-anker="${a}"]`);
  const b = A("import-vorschau.fuss.bestaetigen");
  const rechts = (v) => v === "right" || v === "end";
  const tab = iv.querySelector('[data-anker="import-vorschau.summe"] table');
  const summe = tab ? {
    kopf: [...tab.querySelectorAll("thead th")].map((th, i) => { const cs = getComputedStyle(th); return { i, t: t(th), num: th.classList.contains("num"), rechts: rechts(cs.textAlign), tab: /tabular-nums/.test(cs.fontVariantNumeric) }; }),
    zeilen: [...tab.querySelectorAll("tbody tr")].map((tr) => ({
      summe: tr.classList.contains("iv-summe"),
      gewicht: Number(getComputedStyle(tr.querySelector("td") || tr).fontWeight) || 0,
      zellen: [...tr.querySelectorAll("td")].map((td, i) => { const cs = getComputedStyle(td); return { i, t: t(td), num: td.classList.contains("num"), rechts: rechts(cs.textAlign), tab: /tabular-nums/.test(cs.fontVariantNumeric) }; }),
    })),
  } : null;
  return {
    zustaende: ["import-vorschau.fehler", "import-vorschau.laedt", "import-vorschau.ungelesen", "import-vorschau.leer", "import-vorschau.summe"].filter((x) => !!A(x)),
    fehler: t(A("import-vorschau.fehler")),
    leer: t(A("import-vorschau.leer")),
    kopf: t(A("import-vorschau.kopf")),
    bestaetigen: b ? { disabled: !!b.disabled, title: b.getAttribute("title") || "" } : null,
    warnung: A("import-vorschau.fuss.warnung") ? t(A("import-vorschau.fuss.warnung")) : null,
    summe,
  };
};

/** Le champ de classeur d'App.jsx (`fileRef`) : le SEUL `accept=".xlsx"` qui
 *  ne vit pas dans un label (celui du Register en vit dans un). */
async function hochladen(page, pfad) {
  const kandidaten = await page.$$('input[type="file"][accept=".xlsx"]');
  const frei = [];
  for (const h of kandidaten) {
    const imLabel = await h.evaluate((el) => !!el.closest("label"));
    if (imLabel) await h.dispose(); else frei.push(h);
  }
  if (frei.length !== 1) {
    for (const h of frei) await h.dispose();
    return { ok: false, grund: `${frei.length} champ(s) de classeur .xlsx hors label à l écran (attendu : exactement 1, le fileRef d App.jsx) : rien n est déposé` };
  }
  await frei[0].uploadFile(pfad);
  await frei[0].dispose();
  return { ok: true };
}

/** Ferme l'aperçu par « Abbrechen » — JAMAIS par la confirmation. */
async function abbrechen(page) {
  if (!(await page.evaluate((s) => !!document.querySelector(s), '[data-anker="plan.import-vorschau"]'))) return { ok: true, offen: false };
  const k = await klick(page, '[data-anker="import-vorschau.fuss.abbrechen"]');
  if (!k.ok) {
    // Repli : le bouton par son élément, sans mesure (fermer prime ici).
    await page.evaluate(() => { const b = document.querySelector('[data-anker="import-vorschau.fuss.abbrechen"]'); if (b) b.click(); });
  }
  const weg = await ankerWeg(page, '[data-anker="plan.import-vorschau"]', 10000);
  return { ok: weg.ok, klick: k.ok ? "mesuré" : `repli (${k.grund})` };
}

/** Dépose un classeur, attend l'aperçu, le lit, l'annule. */
async function spielenMitMappe(page, art, montage) {
  const m = mappeSchreiben(art, montage);
  if (!m.ok) return { ok: false, grund: m.grund, namen: m.namen };
  const h = await hochladen(page, m.pfad);
  if (!h.ok) return { ok: false, grund: h.grund, namen: m.namen };
  let lesung = null, ohne = null, zu = null;
  try {
    const da = await ankerDa(page, IV, 20000);
    if (!da.ok) ohne = "l aperçu (plan.import-vorschau) ne s est pas ouvert en 20 s après le dépôt";
    else {
      const fest = await warten(page, (sel) => { const iv = document.querySelector(sel); return !!(iv && !iv.querySelector('[data-anker="import-vorschau.laedt"]')); }, [IV], 15000);
      lesung = await evaluateGeduldig(page, IV_LESEN, IV);
      if (lesung) lesung.attente_s = fest.s;
    }
  } finally {
    zu = await abbrechen(page);
  }
  if (lesung) lesung.annule = zu;
  if (!zu.ok) return { ok: false, namen: m.namen, lesung, grund: "l aperçu n a pas pu être fermé par Abbrechen : le fermer à la main, SANS confirmer" };
  if (ohne || !lesung) return { ok: false, namen: m.namen, grund: ohne || "l aperçu s est refermé avant d être lu" };
  return { ok: true, namen: m.namen, lesung };
}

export const probe = {
  nom: "u-import-vorschau",
  braucht: "sitzung",
  origine: "clause 310 — les trois recettes de l'écran import-vorschau (registre schirme-nach-abbildung.json), jouées au Wochenplan du staging VT2609 avec un classeur fabriqué, jamais confirmé",
  joue: async (page, o) => {
    const gespielt = new Set();
    const a = await ankommen(page, o);
    if (!a.ok) { restBlockiert(o, gespielt, a.grund); return; }
    const plan = await planOeffnen(page, o);
    o.mesure("u_plan", plan);
    if (!plan.ok) { restBlockiert(o, gespielt, `Wochenplan non atteint : ${plan.grund}`); return; }

    // 1. Un classeur DANS la semaine affichée (la fenêtre de lecture est la
    //    semaine sélectionnée, App.jsx l. 2432) : il doit rendre la table.
    const mo = montagAusKopf(plan.semaine);
    const heute = new Date();
    const lundi = plusTage(heute, -((heute.getDay() + 6) % 7));
    const montage = mo ? [plusTage(mo, -7), mo, plusTage(mo, 7)]
      : Array.from({ length: 53 }, (_, i) => plusTage(lundi, (i - 26) * 7));
    const innen = await spielenMitMappe(page, "semaine", montage);
    o.mesure("u_iv_semaine", { lundi_lu: mo ? mo.toDateString() : null, onglets: innen.namen ? innen.namen.length : 0, ...innen });
    // 2. Un classeur HORS de toute fenêtre (2015) : il doit rendre « leer ».
    const aussen = await spielenMitMappe(page, "hors-fenetre", [new Date(2015, 0, 5)]);
    o.mesure("u_iv_hors_fenetre", aussen);

    const lesungen = [innen.lesung, aussen.lesung].filter(Boolean);
    const zustand = (z) => lesungen.find((l) => l.zustaende.includes(z)) || null;

    // ---------------------------------------------------------------
    //  iv-r1 · les quatre états, un par écran
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "iv-r1", async () => {
      if (!lesungen.length) return { statut: "BLOCKED", grund: `aucun aperçu n a pu être ouvert : ${innen.grund || ""} ${aussen.grund || ""}`.trim() };
      const lu = { etats_vus: lesungen.map((l) => l.zustaende), leer: zustand("import-vorschau.leer") ? zustand("import-vorschau.leer").leer : null,
        fehler: zustand("import-vorschau.fehler") ? zustand("import-vorschau.fehler").fehler : null };
      const maengel = [];
      for (const l of lesungen) {
        const premiers = l.zustaende.filter((z) => z !== "import-vorschau.summe");
        if (premiers.length > 1) maengel.push(`plusieurs états à la fois : ${premiers.join(" + ")}`);
        if (l.zustaende.some((z) => ["import-vorschau.fehler", "import-vorschau.laedt", "import-vorschau.ungelesen"].includes(z))
          && /keine einzige Zelle/.test(`${l.leer}`)) maengel.push("un des trois premiers états prononce « enthalten keine einzige Zelle »");
      }
      if (maengel.length) return { statut: "FAIL", lu, grund: maengel.join(" ; ") };
      const fehlend = ["import-vorschau.fehler", "import-vorschau.laedt", "import-vorschau.ungelesen", "import-vorschau.leer"].filter((z) => !zustand(z));
      if (fehlend.length) {
        return { statut: "BLOCKED", lu, grund: `états non atteints depuis l écran : ${fehlend.join(", ")}. La source les rend inatteignables par le chemin de l app : laedt est posé puis remplacé dans le même tour synchrone (App.jsx l. 2446-2449, jamais peint), ergebnis absent exige une lecture sans « wochen » que dispoLesen ne rend jamais, fehler exige que dispoLesen lève. La recette est une recette de COMPOSANT (props) : elle se prouve au banc, pas à l écran` };
      }
      return { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  iv-r2 · la porte refuse et dit pourquoi (trois premiers états)
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "iv-r2", async () => {
      const erste = lesungen.filter((l) => l.zustaende.some((z) => ["import-vorschau.fehler", "import-vorschau.laedt", "import-vorschau.ungelesen"].includes(z)));
      const leerL = zustand("import-vorschau.leer");
      const lu = { premiers_etats: erste.map((l) => ({ etats: l.zustaende, bestaetigen: l.bestaetigen, warnung: l.warnung })),
        etat_leer: leerL ? { bestaetigen: leerL.bestaetigen, warnung: leerL.warnung } : null };
      const maengel = erste.filter((l) => !l.bestaetigen || !l.bestaetigen.disabled || !l.bestaetigen.title || l.bestaetigen.title !== l.warnung);
      if (maengel.length) {
        return { statut: "FAIL", lu, grund: `dans un des trois premiers états, import-vorschau.fuss.bestaetigen n est pas désactivé avec le même motif que la ligne d avertissement : ${JSON.stringify(maengel.map((l) => ({ etats: l.zustaende, bestaetigen: l.bestaetigen, warnung: l.warnung })))}` };
      }
      const offen = leerL && leerL.bestaetigen && !leerL.bestaetigen.disabled
        ? " CONSTAT : dans l état « leer » (lecture faite, zéro semaine), import-vorschau.fuss.bestaetigen est ACTIF (darfBestaetigen([], {}) rend true) — la sonde ne l a pas cliqué." : "";
      if (!erste.length) {
        return { statut: "BLOCKED", lu, grund: `aucun des trois premiers états (fehler, laedt, ungelesen) n est atteignable depuis l écran (voir iv-r1) : la porte ne s y vise pas.${offen}` };
      }
      return { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  iv-r3 · les comptes s'alignent à droite
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "iv-r3", async () => {
      const l = zustand("import-vorschau.summe");
      if (!l || !l.summe) {
        return { statut: "BLOCKED", lu: innen.lesung ? { etats: innen.lesung.zustaende, fehler: innen.lesung.fehler, leer: innen.lesung.leer } : undefined,
          grund: `le classeur de la semaine affichée (« ${plan.semaine} ») n a pas rendu de table des comptes : ${innen.ok ? `états lus ${JSON.stringify(innen.lesung.zustaende)}` : innen.grund}` };
      }
      const s = l.summe;
      const lu = { en_tetes: s.kopf, lignes: s.zeilen.map((z) => ({ total: z.summe, gras: z.gewicht, cellules: z.zellen.map((c) => c.t) })) };
      const maengel = [];
      const zahlKopf = s.kopf.slice(1);
      if (s.kopf.length !== 5) maengel.push(`la table porte ${s.kopf.length} colonnes (attendu : la semaine puis quatre comptes)`);
      if (s.kopf[0] && (s.kopf[0].num || s.kopf[0].rechts)) maengel.push("la première colonne (semaine) n est pas à gauche");
      if (zahlKopf.some((k) => !k.rechts || !k.tab)) maengel.push(`en-têtes de comptes non alignés à droite en chiffres tabulaires : ${JSON.stringify(zahlKopf)}`);
      for (const z of s.zeilen) {
        if (z.zellen[0] && z.zellen[0].rechts) maengel.push("une cellule de la première colonne est à droite");
        if (z.zellen.slice(1).some((c) => !c.rechts || !c.tab)) maengel.push(`une ligne porte un compte non aligné à droite en chiffres tabulaires : ${JSON.stringify(z.zellen.map((c) => c.t))}`);
      }
      const total = s.zeilen.find((z) => z.summe);
      if (!total) maengel.push("aucune ligne de total (iv-summe)");
      else if (total.gewicht < 600) maengel.push(`la ligne de total n est pas en gras (font-weight ${total.gewicht})`);
      return maengel.length ? { statut: "FAIL", lu, grund: [...new Set(maengel)].join(" ; ") } : { statut: "PASS", lu };
    });

    restBlockiert(o, gespielt, "recette non jouée par la sonde (identifiant ajouté au registre après l écriture de la sonde ?)");
  },
};
