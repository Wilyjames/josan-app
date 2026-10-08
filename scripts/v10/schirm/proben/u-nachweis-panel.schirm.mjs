// ============================================================
//  01.10.2026 — CLAUSE 310 · U-SONDES, GROUPE 4 : LE PANNEAU « NACHWEIS DIESER
//  SCHICHT » (NachweisPanel, au Schicht-Detail).
//
//  Joue les quatre recettes de l'écran `nachweis-panel` du registre
//  src/diagnose/schirme-nach-abbildung.json et rend un verdict par recette
//  par `rezeptErgebnis` (./_u-beweis.mjs).
//
//  LU DANS LA SOURCE (01.10, Kasten allégé fusionné) :
//   · src/modules/einsatzsteuerung/components/NachweisPanel.jsx — `nw`,
//     `nw-kasten` (qui porte KastenAuftrag, ancres `kasten-auftrag.*`),
//     `nw-material-tbl` (lignes `nw-material-z<i>` avec `data-quelle`), la
//     pastille du jour (Aufbau / Vorhaltung / Abbau, écrite SANS tt : elle ne
//     dépend pas de la langue), `nw-vorschau-tbl` (en-têtes fixes puis les
//     colonnes du gabarit, puis « Bemerkungen »), `nw-vorschau-sakra`,
//     `nw-vorschau-bemerkung`, `nw-vorschau-offen` (la LISTE des manques) et
//     `nw-vorschau-hinweis` (une phrase fixe) ;
//   · src/modules/einsatzsteuerung/components/KastenAuftrag.jsx — le Kunde
//     (`kasten-auftrag.kunde.InfraGO|FWD|FSG|sonstiges`), l'A-Nummer (champ
//     `kasten-auftrag.anr.f`), les numéros (`div.kauf-feld[data-anker^=
//     "kasten-auftrag.kopf."]`, le champ porte la MÊME ancre que sa case) ;
//   · src/lib/lnwMaterial.js — les colonnes InfraGO sont GSM-R, EG, Sh2.
//
//  LECTURE SEULE. Les recettes nw-r1 et nw-r2 décrivent un plan à poser
//  (Sh2 ×2 sur six jours ; Kunde InfraGO et quatre matériels) : la sonde ne le
//  pose pas, elle CHERCHE dans la semaine affichée un Kasten qui le porte
//  déjà, et rend BLOCKED avec le semis exact quand il n'y en a pas. Choisir le
//  Kunde ou planifier du matériel écrirait le plan d'un dossier réel de la
//  campagne, et le retour au Kunde d'origine n'a pas de porte simple.
//
//  Usage (l'intégratrice seule) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-NACHWEIS-PANEL.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-nachweis-panel
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";

const SCHIRM = "nachweis-panel";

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

/** Les lignes de matériel d'un Kasten, rangées par article et période, jour
 *  après jour (ordre des cartes de jour = ordre des jours). */
function materialVerlauf(lus) {
  const proKasten = new Map();
  for (const x of lus) {
    if (!x.sd || !x.sd.nachweis.da) continue;
    const k = proKasten.get(x.kasten) || new Map();
    for (const m of x.sd.nachweis.material) {
      const cle = `${m.art}|${m.zeitraum}`;
      const l = k.get(cle) || [];
      l.push({ tag: x.tag.tag, i: x.tag.i, heute: m.heute, bemerkung: x.sd.nachweis.vorschau_bemerkung, menge: m.menge });
      k.set(cle, l);
    }
    proKasten.set(x.kasten, k);
  }
  return proKasten;
}

const ZU_ERGAENZEN = "zu ergänzen";
const NICHT_GEMESSEN = "nicht gemessen";

export const probe = {
  nom: "u-nachweis-panel",
  braucht: "sitzung",
  origine: "clause 310 — les quatre recettes de l'écran nachweis-panel (registre schirme-nach-abbildung.json), lues au Schicht-Detail du Wochenplan du staging VT2609",
  joue: async (page, o) => {
    const gespielt = new Set();
    const a = await ankommen(page, o);
    if (!a.ok) { restBlockiert(o, gespielt, a.grund); return; }
    const plan = await planOeffnen(page, o);
    o.mesure("u_plan", plan);
    if (!plan.ok) { restBlockiert(o, gespielt, `Wochenplan non atteint : ${plan.grund}`); return; }
    if (plan.karten <= 0) {
      restBlockiert(o, gespielt, `la semaine affichée (« ${plan.semaine} ») ne porte aucune carte de Kasten : semer une Schicht dans la semaine courante`);
      return;
    }
    const erh = await erhebung(page, o, { max: 14 });
    const lus = erh.liste.filter((x) => x.sd && x.sd.nachweis && x.sd.nachweis.da);
    o.mesure("u_nw_erhebung", { semaine: plan.semaine, kaesten: erh.kaesten, panneaux_lus: lus.length,
      fehler: erh.liste.filter((x) => x.fehler).map((x) => `${x.kasten} : ${x.fehler}`).slice(0, 8) });
    const leer = (grund) => ({ statut: "BLOCKED", grund: `${grund} (semaine « ${plan.semaine} », ${lus.length} panneau(x) lu(s) sur ${erh.kaesten} Kasten)` });

    // ---------------------------------------------------------------
    //  nw-r1 · le statut du matériel en séjour : Aufbau, Vorhaltung, Abbau
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "nw-r1", async () => {
      if (!lus.length) return leer("aucun panneau documentaire n a pu être lu");
      const verlauf = materialVerlauf(lus);
      let treffer = null;
      const vorhaltungen = [];
      for (const [kasten, arten] of verlauf) {
        for (const [cle, tage] of arten) {
          const folge = tage.slice().sort((x, y) => x.i - y.i);
          const h = folge.map((t) => t.heute);
          if (h.includes("Vorhaltung")) vorhaltungen.push({ kasten, cle, folge: h });
          const iA = h.indexOf("Aufbau"), iV = h.indexOf("Vorhaltung"), iB = h.lastIndexOf("Abbau");
          if (iA >= 0 && iV > iA && iB > iV) { treffer = { kasten, cle, folge, mitte: folge[iV] }; break; }
        }
        if (treffer) break;
      }
      if (!treffer) {
        return { statut: "BLOCKED", lu: { vorhaltung_vue: vorhaltungen.slice(0, 5) },
          grund: `aucun matériel planifié en séjour (Aufbau → Vorhaltung → Abbau) dans un même Kasten de la semaine affichée (« ${plan.semaine} ») : semer, sur un Kasten U310 de la semaine courante, Sh2 ×2 planifié sur au moins trois jours consécutifs (idéalement lundi à samedi)` };
      }
      const lu = { kasten: treffer.kasten, materiel: treffer.cle,
        jours: treffer.folge.map((t) => `${t.tag} : ${t.heute}`), bemerkung_du_milieu: treffer.mitte.bemerkung };
      const bemOk = /Vorhaltung/.test(treffer.mitte.bemerkung) && /\d+\s*x\s*\S+/.test(treffer.mitte.bemerkung);
      return bemOk ? { statut: "PASS", lu }
        : { statut: "FAIL", lu, grund: `le jour de Vorhaltung (${treffer.mitte.tag}), nw-vorschau-bemerkung porte « ${treffer.mitte.bemerkung} » : ni « <n> x <article> » ni « Vorhaltung »` };
    });

    // ---------------------------------------------------------------
    //  nw-r2 · la colonne InfraGO est GSM-R, et GSM-R n'entre pas dans la remarque
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "nw-r2", async () => {
      if (!lus.length) return leer("aucun panneau documentaire n a pu être lu");
      const infra = lus.filter((x) => x.sd.nachweis.vorlage === "InfraGO");
      if (!infra.length) {
        return leer("aucune Schicht dont la Vorlage est InfraGO : semer un Kasten U310 au Kunde « DB InfraGO AG » avec Sh2 ×2, EG ×2, FA 1 × 350 m et GSM-R ×1 planifiés le même jour");
      }
      const kopfe = infra[0].sd.nachweis.vorschau_spalten;
      const lu = { kasten: infra[0].kasten, tag: infra[0].tag.tag, en_tetes_du_gabarit: kopfe, toutes_en_tetes: infra[0].sd.nachweis.vorschau_th };
      const kopfOk = JSON.stringify(kopfe) === JSON.stringify(["GSM-R", "EG", "Sh2"]);
      if (!kopfOk) return { statut: "FAIL", lu, grund: `nw-vorschau-tbl porte les colonnes de gabarit ${JSON.stringify(kopfe)}, pas « GSM-R | EG | Sh2 » et rien d autre` };
      const mitGsm = infra.find((x) => x.sd.nachweis.material.some((m) => /GSM/i.test(m.art))) || null;
      if (!mitGsm) {
        return { statut: "BLOCKED", lu, grund: "les en-têtes InfraGO sont justes, mais aucune Schicht InfraGO ne planifie GSM-R : la seconde moitié (GSM-R hors de la remarque) n a pas d objet ; semer GSM-R ×1 avec Sh2 ×2, EG ×2 et FA 1 × 350 m sur un Kasten U310 InfraGO" };
      }
      const n = mitGsm.sd.nachweis;
      lu.avec_gsmr = { kasten: mitGsm.kasten, tag: mitGsm.tag.tag, materiel: n.material.map((m) => `${m.art} ${m.menge}`), bemerkung: n.vorschau_bemerkung, buendel: mitGsm.sd.buendel };
      const andere = n.material.filter((m) => !/GSM/i.test(m.art) && m.art).map((m) => m.art);
      const fehlend = andere.filter((art) => !n.vorschau_bemerkung.includes(art));
      const maengel = [];
      if (/GSM/i.test(n.vorschau_bemerkung)) maengel.push(`nw-vorschau-bemerkung porte GSM-R : « ${n.vorschau_bemerkung} »`);
      if (fehlend.length) maengel.push(`la remarque ne nomme pas ${fehlend.join(", ")}`);
      if (mitGsm.sd.buendel) maengel.push("une section montre « Bündelmaßnahme »");
      return maengel.length ? { statut: "FAIL", lu, grund: maengel.join(" ; ") } : { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  nw-r3 · rien ne se ressaisit : le panneau lit le Kasten
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "nw-r3", async () => {
      if (!lus.length) return leer("aucun panneau documentaire n a pu être lu");
      const kundeDa = (n) => n.kunde_knoepfe.some((b) => b.an) || !!(n.kunde_name && n.kunde_name.trim());
      const anrDa = (n) => (n.anr.eingabe ? !!(n.anr.wert || "").trim() : false);
      const kand = lus.find((x) => !x.sd.nur_lesen && x.sd.nachweis.material.length > 0 && kundeDa(x.sd.nachweis) && anrDa(x.sd.nachweis)) || null;
      if (!kand) {
        return leer("aucune Schicht (mois ouvert) dont le plan porte à la fois du matériel, un Kunde et une A-Nummer : semer un Kasten U310 avec Kunde, A-Nummer et une ligne de matériel le même jour");
      }
      const n = kand.sd.nachweis;
      const lu = { kasten: kand.kasten, tag: kand.tag.tag,
        kunde: n.kunde_knoepfe.filter((b) => b.an).map((b) => b.a.replace("kasten-auftrag.kunde.", "")).concat(n.kunde_name ? [n.kunde_name] : []),
        anr: n.anr, numeros: n.kopf_felder, materiel: n.material.map((m) => ({ art: m.art, quelle: m.quelle, weg: m.weg })),
        champs_dans_materiel: n.material_eingaben };
      const maengel = [];
      const typen = ["InfraGO", "FWD", "FSG", "sonstiges"];
      if (!n.kunde_knoepfe.some((b) => b.an && typen.includes(b.a.replace("kasten-auftrag.kunde.", "")))) maengel.push("nw-kasten ne désigne aucun des quatre Kunden (InfraGO, FWD, FSG, Sonstiges)");
      if (!n.anr.eingabe || n.anr.disabled || !(n.anr.wert || "").trim()) maengel.push(`l A-Nummer du jour n est pas lue dans un champ saisissable (${JSON.stringify(n.anr)})`);
      if (!n.kopf_felder.length || n.kopf_felder.some((f) => !f.eingabe || f.disabled)) maengel.push(`les numéros du donneur d ordre ne sont pas tous saisissables (${JSON.stringify(n.kopf_felder)})`);
      if (n.material.some((m) => m.quelle !== "plan")) maengel.push(`une ligne de nw-material-tbl ne vient pas du plan (data-quelle ${JSON.stringify(n.material.map((m) => m.quelle))})`);
      if (n.material.some((m) => m.weg)) maengel.push("une ligne de matériel porte son ✕ (nw-material-weg)");
      if (n.material_eingaben) maengel.push(`la section nw-material porte ${n.material_eingaben} champ(s) de saisie : un formulaire de matériel existe`);
      return maengel.length ? { statut: "FAIL", lu, grund: maengel.join(" ; ") } : { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  nw-r4 · ce qui manque ne se tait pas
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "nw-r4", async () => {
      if (!lus.length) return leer("aucun panneau documentaire n a pu être lu");
      const ohneKunde = (n) => !n.kunde_knoepfe.some((b) => b.an) && !(n.kunde_name || "").trim();
      const ohnePeriode = (n) => n.material_leer || n.material.some((m) => m.zeitraum.includes(ZU_ERGAENZEN) || !/\d/.test(m.zeitraum));
      const kands = lus.filter((x) => !x.sd.nachweis.vorlage && ohneKunde(x.sd.nachweis) && ohnePeriode(x.sd.nachweis));
      // La pause ne se juge que sur un jour SANS horaire (von vide) : avec un
      // horaire, la source la CALCULE, et la recette n'a pas d'objet.
      const kand = kands.find((x) => x.sd.nachweis.vorschau_sakra[3] && x.sd.nachweis.vorschau_sakra[3].offen) || kands[0] || null;
      if (!kand) {
        return leer("aucune Schicht sans Vorlage, sans Kunde et sans période de matériel : semer un jour de Kasten U310 avec une A-Nummer seule (ni Uhrzeit, ni Kunde, ni matériel)");
      }
      const n = kand.sd.nachweis;
      const s = n.vorschau_sakra;
      const lu = { kasten: kand.kasten, tag: kand.tag.tag, manques_nw_vorschau_offen: n.vorschau_offen,
        nw_vorschau_hinweis: n.vorschau_hinweis, ligne_sakra: s.map((c) => c.t), pause: s[5] ? s[5].t : null };
      const maengel = [];
      if (!n.vorschau_offen.length) maengel.push("aucune liste de manques (nw-vorschau-offen) alors que Vorlage, Kunde et période manquent");
      const benannt = [0, 1, 3, 4, 6].map((i) => s[i]).filter(Boolean);
      const strich = s.filter((c) => /^[—–-]$/.test(c.t));
      if (strich.length) maengel.push(`une case de nw-vorschau-sakra porte un tiret : ${JSON.stringify(strich.map((c) => c.t))}`);
      const stumm = benannt.filter((c) => !c.t);
      if (stumm.length) maengel.push(`${stumm.length} case(s) vide(s) sans « zu ergänzen » dans nw-vorschau-sakra`);
      if (a.deutsch) {
        const falsch = benannt.filter((c) => c.offen && c.t !== ZU_ERGAENZEN);
        if (falsch.length) maengel.push(`une case ouverte ne dit pas « zu ergänzen » : ${JSON.stringify(falsch.map((c) => c.t))}`);
      }
      const ohneZeit = s[3] && s[3].offen;
      if (ohneZeit) {
        const p = s[5] ? s[5].t : "";
        if (!p || p === "0" || (a.deutsch && p !== NICHT_GEMESSEN)) maengel.push(`sans horaire, la colonne Pause dit « ${p} » au lieu de « nicht gemessen »`);
      }
      if (maengel.length) return { statut: "FAIL", lu, grund: maengel.join(" ; ") };
      if (!ohneZeit) {
        return { statut: "BLOCKED", lu, grund: "les manques sont nommés et aucun champ ne porte de tiret, mais le seul jour trouvé a un horaire : la pause s y calcule et la ligne « Pause nicht gemessen » n a pas d objet ; semer un jour de Kasten U310 sans Uhrzeit" };
      }
      lu.note_registre = "la LISTE des manques vit dans nw-vorschau-offen ; nw-vorschau-hinweis (que la recette nomme) est une phrase fixe sur les champs du Büro";
      return { statut: "PASS", lu };
    });

    restBlockiert(o, gespielt, "recette non jouée par la sonde (identifiant ajouté au registre après l écriture de la sonde ?)");
  },
};
