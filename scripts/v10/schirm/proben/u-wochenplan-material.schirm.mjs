// ============================================================
//  01.10.2026 — CLAUSE 310 · U-SONDES, GROUPE 4 : LA TABLE DE MATERIAL D'UN
//  JOUR DU WOCHENPLAN.
//
//  Joue l'unique recette de l'écran `wochenplan-material` du registre (ma-r1)
//  et rend son verdict par `rezeptErgebnis` (./_u-beweis.mjs).
//
//  LU DANS LA SOURCE (01.10) :
//   · src/legacy/App.jsx l. 9049-9102 — `wochenplan.material` (la table, rendue
//     seulement quand le jour porte au moins une ligne), `wochenplan.material.
//     zeile`, `.name` (un NamensWahl : la valeur vit dans son input), `.menge`,
//     `.einheit`, `.box` : la CELLULE Box ne porte un champ que pour un ATWS
//     (`istAtws`, src/lib/atws.js : identifiant, catégorie, groupe ou le mot
//     « ATWS » dans le nom), vide sinon — jamais un zéro grisé ;
//   · src/styles.js l. 10184 (`.k2-mat td.num, .k2-mat th.num` : à droite,
//     chiffres tabulaires) et l. 1011 / 10169 (`.mat-mg` : le champ à droite,
//     chiffres tabulaires).
//
//  LECTURE D'ABORD. La recette dit « poser une ligne non ATWS, puis un ATWS ».
//  Poser une ligne écrit le plan d'un dossier de la campagne ; la sonde
//  CHERCHE donc dans la semaine affichée un jour qui porte déjà les deux
//  sortes (ou deux jours qui en portent chacun une) et mesure. Sans elles,
//  BLOCKED, avec le semis exact.
//
//  Usage (l'intégratrice seule) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-WP-MATERIAL.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-wochenplan-material
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";

const SCHIRM = "wochenplan-material";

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

/** Les tables de matériel du Kasten ouvert : en-têtes chiffrés, cellules et
 *  champs, avec leur style CALCULÉ (le style est ce que l'oeil voit). */
const MATERIAL_LESEN = () => {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const rechts = (v) => v === "right" || v === "end";
  const zelle = (td) => {
    if (!td) return null;
    const cs = getComputedStyle(td);
    const inp = td.querySelector("input");
    const ci = inp ? getComputedStyle(inp) : null;
    return { rechts: rechts(cs.textAlign), tab: /tabular-nums/.test(cs.fontVariantNumeric),
      champ: !!inp, champ_rechts: ci ? rechts(ci.textAlign) : null, champ_tab: ci ? /tabular-nums/.test(ci.fontVariantNumeric) : null,
      wert: inp ? inp.value : t(td) };
  };
  return [...document.querySelectorAll('#k2-detail [data-anker="wochenplan.material"]')].map((tab) => {
    const tag = tab.closest(".k2-day");
    return {
      tag: tag ? t(tag.querySelector(".k2-dn")) : "",
      en_tetes_num: [...tab.querySelectorAll("thead th.num")].map((th) => {
        const cs = getComputedStyle(th);
        return { t: t(th), rechts: rechts(cs.textAlign), tab: /tabular-nums/.test(cs.fontVariantNumeric) };
      }),
      lignes: [...tab.querySelectorAll('[data-anker="wochenplan.material.zeile"]')].map((tr) => {
        const nameTd = tr.querySelector('[data-anker="wochenplan.material.name"]');
        const nameIn = nameTd ? nameTd.querySelector("input") : null;
        const name = nameIn ? nameIn.value : t(nameTd);
        const boxTd = tr.querySelector('[data-anker="wochenplan.material.box"]');
        return {
          name,
          atws_nom: /(^|[^a-z0-9])atws([^a-z0-9]|$)/i.test(String(name || "").toLowerCase()),
          menge: zelle(tr.querySelector('[data-anker="wochenplan.material.menge"]')),
          einheit: zelle(tr.querySelector('[data-anker="wochenplan.material.einheit"]')),
          box: zelle(boxTd),
          box_texte: t(boxTd),
        };
      }),
    };
  });
};

export const probe = {
  nom: "u-wochenplan-material",
  braucht: "sitzung",
  origine: "clause 310 — la recette ma-r1 de l'écran wochenplan-material (registre schirme-nach-abbildung.json), lue au Wochenplan du staging VT2609",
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

    await spielen(o, gespielt, "ma-r1", async () => {
      const kaesten = await kastenListe(page);
      let ohneAtws = null, mitAtws = null, kopf = null;
      const vus = [];
      for (const k of kaesten.slice(0, 16)) {
        const auf = await kastenOeffnen(page, o, k);
        if (!auf.ok) continue;
        await warten(page, () => document.querySelectorAll("#k2-detail .k2-day").length > 0, [], 5000);
        const tabellen = await evaluateGeduldig(page, MATERIAL_LESEN);
        for (const tab of tabellen) {
          if (!kopf && tab.en_tetes_num.length) kopf = { kasten: k.titel, tag: tab.tag, en_tetes: tab.en_tetes_num };
          for (const l of tab.lignes) {
            vus.push(`${k.titel} · ${tab.tag} · ${l.name || "(sans nom)"}`);
            if (l.atws_nom && !mitAtws) mitAtws = { kasten: k.titel, tag: tab.tag, ...l };
            if (!l.atws_nom && l.name && !ohneAtws) ohneAtws = { kasten: k.titel, tag: tab.tag, ...l };
          }
        }
        if (ohneAtws && mitAtws) break;
      }
      const lu = { en_tetes: kopf, ligne_non_atws: ohneAtws, ligne_atws: mitAtws, lignes_vues: vus.slice(0, 12) };
      if (!kopf) {
        return { statut: "BLOCKED", lu, grund: `aucune table wochenplan.material dans les ${kaesten.length} Kasten de la semaine « ${plan.semaine} » : semer, sur un jour d un Kasten U310, une ligne non ATWS (ex. Sh2 ×2) et une ligne ATWS (ex. « ATWS » 130 m, 4 Box)` };
      }
      const maengel = [];
      const kopfNoms = kopf.en_tetes.map((x) => x.t);
      if (kopf.en_tetes.length !== 3) maengel.push(`la table porte ${kopf.en_tetes.length} en-tête(s) chiffré(s) (th.num) : ${JSON.stringify(kopfNoms)} (attendu : Menge, Einheit, Box)`);
      const krumm = kopf.en_tetes.filter((x) => !x.rechts || !x.tab);
      if (krumm.length) maengel.push(`en-tête(s) non alignés à droite en chiffres tabulaires : ${JSON.stringify(krumm)}`);
      const pruefZelle = (l, wer) => {
        for (const f of ["menge", "einheit", "box"]) {
          const z = l[f];
          if (!z) { maengel.push(`${wer} : cellule ${f} absente`); continue; }
          if (!z.rechts || !z.tab) maengel.push(`${wer} : la cellule ${f} n est pas à droite en chiffres tabulaires`);
          if (z.champ && (z.champ_rechts === false || z.champ_tab === false)) maengel.push(`${wer} : le champ ${f} n est pas à droite en chiffres tabulaires`);
        }
      };
      if (ohneAtws) {
        pruefZelle(ohneAtws, `ligne non ATWS « ${ohneAtws.name} »`);
        if (ohneAtws.box && ohneAtws.box.champ) maengel.push(`la ligne non ATWS « ${ohneAtws.name} » porte un champ Box (seul un ATWS en a un ; à moins que son article soit classé ATWS par identifiant ou catégorie)`);
        if (ohneAtws.box_texte) maengel.push(`la cellule Box de la ligne non ATWS « ${ohneAtws.name} » n est pas vide : « ${ohneAtws.box_texte} »`);
      }
      if (mitAtws) {
        pruefZelle(mitAtws, `ligne ATWS « ${mitAtws.name} »`);
        if (!mitAtws.box || !mitAtws.box.champ) maengel.push(`la ligne ATWS « ${mitAtws.name} » ne porte pas de champ Box`);
      }
      if (maengel.length) return { statut: "FAIL", lu, grund: maengel.join(" ; ") };
      if (!ohneAtws || !mitAtws) {
        return { statut: "BLOCKED", lu, grund: `la semaine affichée ne porte pas les deux sortes de ligne (non ATWS : ${ohneAtws ? "oui" : "non"}, ATWS : ${mitAtws ? "oui" : "non"}) : semer sur un Kasten U310 ${mitAtws ? "une ligne non ATWS (ex. Sh2 ×2)" : "une ligne ATWS (ex. « ATWS » 130 m, 4 Box)"}` };
      }
      return { statut: "PASS", lu };
    });

    restBlockiert(o, gespielt, "recette non jouée par la sonde (identifiant ajouté au registre après l écriture de la sonde ?)");
  },
};
