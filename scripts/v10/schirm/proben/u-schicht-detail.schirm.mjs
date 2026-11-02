// ============================================================
//  01.10.2026 — CLAUSE 310 · U-SONDES, GROUPE 4 : LE SCHICHT-DETAIL.
//
//  « le seitenabdeckung doit etre a 100% verifie les ecran manquant et fait
//  tt pour etre a 100% » (Wortlaut 310). Cette sonde joue les quatre
//  recettes de l'écran `schicht-detail` du registre
//  src/diagnose/schirme-nach-abbildung.json et rend, pour CHACUNE, un verdict
//  par la seule porte prévue (`rezeptErgebnis`, ./_u-beweis.mjs).
//
//  LU DANS LA SOURCE, JAMAIS DEVINÉ (état du 01.10, après la fusion du Kasten
//  allégé) :
//   · src/modules/einsatzsteuerung/components/SchichtDetail.jsx — les ancres
//     `schicht-detail.*`, la classe `sd-telefon` sous 430 px (istTelefon de la
//     largeur LUE au rendu), les deux portes de la phase C désactivées
//     seulement quand `baustelleKey` est vide ;
//   · src/legacy/App.jsx — la bande `wochenplan.zelle.zusatz` de chaque carte
//     de jour (`#k2-detail .k2-day`), le lien `wochenplan.zelle.zusatz.detail`
//     qui ouvre la modale `plan.schicht-detail` ; l'hôte passe TOUJOURS
//     `baustelleKey = weekTag|bi` (l. 9182) et `personen` comme un TABLEAU,
//     jamais `null` (l. 9235) : deux faits que deux recettes contredisent.
//
//  LECTURE D'ABORD. Une seule recette écrit (sd-r2) : elle pose une consigne
//  critique marquée « U310 » puis la RETIRE par `schicht-detail.hinweise.
//  entfernen`, et seulement sur un Kasten dont le titre commence par « U310 ».
//  Sans un tel Kasten dans la semaine affichée, elle rend BLOCKED et nomme le
//  semis. Aucune autre porte d'écriture n'est touchée : le clic sur une carte
//  du plan passe par `element.click()` (jamais par un point de l'écran, la
//  carte porte le bouton « × Schicht löschen »).
//
//  Usage (l'intégratrice seule, un navigateur à la fois) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-SCHICHT-DETAIL.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-schicht-detail
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";

const SCHIRM = "schicht-detail";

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

const MARQUE = "U310 Probe Hinweis";

export const probe = {
  nom: "u-schicht-detail",
  braucht: "sitzung",
  origine: "clause 310 — les quatre recettes de l'écran schicht-detail (registre schirme-nach-abbildung.json), jouées au Wochenplan du staging VT2609",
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

    // UNE lecture de la semaine sert aux recettes de lecture (r1, r3, r4).
    const erh = await erhebung(page, o, { max: 12 });
    const lus = erh.liste.filter((x) => x.sd);
    o.mesure("u_sd_erhebung", { kaesten: erh.kaesten, schichten_lues: lus.length,
      fehler: erh.liste.filter((x) => x.fehler).map((x) => `${x.kasten} : ${x.fehler}`).slice(0, 8) });

    // ---------------------------------------------------------------
    //  sd-r1 · ouvrir le panneau depuis une cellule ; sous 430 px « sd-telefon »
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "sd-r1", async () => {
      if (!lus.length) return { statut: "BLOCKED", grund: `aucun Schicht-Detail n a pu être ouvert sur ${erh.kaesten} Kasten (${JSON.stringify(erh.liste.slice(0, 3))})` };
      const mit = lus.find((x) => x.sd.badges.length > 0) || null;
      if (!mit) {
        return { statut: "BLOCKED", lu: { schichten_lues: lus.length, badges: "aucune pastille sur aucun Schicht-Detail lu" },
          grund: "aucune Schicht de la semaine affichée ne porte de Zusatz (Kontakt, Hinweis, Bemerkung, Einweisung) : semer un Kontakt ou un Hinweis sur une Schicht (Kasten U310) pour lire schicht-detail.badges" };
      }
      const sd = mit.sd;
      const lu = { kasten: mit.kasten, tag: mit.tag.tag, kopf_sub: sd.kopf_sub, badges: sd.badges, zeilen: sd.zeilen };
      const kopfOk = sd.kopf_sub.includes(mit.tag.tag) && (!mit.kasten || sd.kopf_sub.includes(mit.kasten));
      const ids = sd.badges.map((b) => b.id);
      const doppelt = ids.filter((x, i) => ids.indexOf(x) !== i);
      const fehlt = [];
      if (sd.zeilen.kontakte > 0 && !ids.includes("kontakte")) fehlt.push("kontakte");
      if (sd.zeilen.hinweise > 0 && !ids.some((x) => ["hinweise", "kritisch", "vorgeschlagen"].includes(x))) fehlt.push("hinweise");
      if (sd.zeilen.kritisch > 0 && !ids.includes("kritisch")) fehlt.push("kritisch");
      if (sd.zeilen.bemerkungen > 0 && !ids.includes("bemerkungen")) fehlt.push("bemerkungen");

      // Le téléphone : 375 px, le même jour rouvert, la classe et la largeur relues.
      let tel = null;
      try {
        await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1, isMobile: false });
        await warten(page, () => window.innerWidth === 375, [], 10000);
        let auf = await ankerDa(page, "#k2-detail .k2-day", 8000);
        if (!auf.ok) {
          const k = (await kastenListe(page)).find((x) => x.titel === mit.kasten);
          if (k) await kastenOeffnen(page, o, k);
          auf = await ankerDa(page, "#k2-detail .k2-day", 8000);
        }
        if (!auf.ok) tel = { gelesen: false, grund: "à 375 px le détail du Kasten n est plus rendu" };
        else {
          const s = await sdOeffnen(page, o, mit.tag.i);
          if (!s.ok) tel = { gelesen: false, grund: `à 375 px : ${s.grund}` };
          else {
            const w = await warten(page, (sel) => { const e = document.querySelector(sel); return !!(e && e.classList.contains("sd-telefon")); }, [SD_SEL], 8000);
            tel = await page.evaluate((sel) => {
              const e = document.querySelector(sel);
              const doc = document.scrollingElement || document.documentElement;
              const modal = e ? e.closest(".modal") : null;
              return { gelesen: true, klasse: e ? e.className : null, breite: window.innerWidth,
                page_scroll: doc.scrollWidth, page_client: doc.clientWidth,
                sd_scroll: e ? e.scrollWidth : null, sd_client: e ? e.clientWidth : null,
                modal_scroll: modal ? modal.scrollWidth : null, modal_client: modal ? modal.clientWidth : null };
            }, SD_SEL);
            tel.telefon_attendu_s = w.s;
            await sdSchliessen(page);
          }
        }
      } finally {
        await page.setViewport({ width: 1280, height: 900, deviceScaleFactor: 1 });
        await warten(page, () => window.innerWidth === 1280, [], 10000);
      }
      lu.telefon = tel;
      if (!tel || !tel.gelesen) return { statut: "BLOCKED", lu, grund: `la mesure sous 430 px n a pas pu être lue : ${tel ? tel.grund : "inconnu"}` };
      const klasseOk = /(^|\s)sd(\s|$)/.test(tel.klasse || "") && /(^|\s)sd-telefon(\s|$)/.test(tel.klasse || "");
      const breitOk = tel.page_scroll <= tel.page_client + 1 && (tel.sd_scroll == null || tel.sd_scroll <= tel.sd_client + 1)
        && (tel.modal_scroll == null || tel.modal_scroll <= tel.modal_client + 1);
      const maengel = [];
      if (!kopfOk) maengel.push(`schicht-detail.kopf porte « ${sd.kopf_sub} » : le jour « ${mit.tag.tag} » ou le Kasten « ${mit.kasten} » manque`);
      if (doppelt.length) maengel.push(`pastilles en double : ${doppelt.join(", ")}`);
      if (fehlt.length) maengel.push(`famille renseignée sans pastille : ${fehlt.join(", ")}`);
      if (!klasseOk) maengel.push(`à 375 px la section porte « ${tel.klasse} », pas « sd sd-telefon »`);
      if (!breitOk) maengel.push(`défilement horizontal à 375 px (page ${tel.page_scroll}/${tel.page_client}, section ${tel.sd_scroll}/${tel.sd_client}, modale ${tel.modal_scroll}/${tel.modal_client})`);
      return maengel.length ? { statut: "FAIL", lu, grund: maengel.join(" ; ") } : { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  sd-r2 · une consigne critique porte sa pastille (écriture U310, défaite)
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "sd-r2", async () => {
      // 1. La porte fermée sans texte : lisible sur tout panneau écrivable.
      const ecrivable = lus.find((x) => !x.sd.nur_lesen && x.sd.hinzufuegen.da) || null;
      const lu = {};
      if (ecrivable) {
        lu.sans_texte = { kasten: ecrivable.kasten, tag: ecrivable.tag.tag, ...ecrivable.sd.hinzufuegen };
      }
      const sansTexteOk = !!(ecrivable && ecrivable.sd.hinzufuegen.disabled
        && ecrivable.sd.hinzufuegen.title && (!a.deutsch || ecrivable.sd.hinzufuegen.title === "Ein Hinweis braucht einen Text."));
      if (ecrivable && !sansTexteOk) {
        return { statut: "FAIL", lu, grund: `sans texte, schicht-detail.hinweise.hinzufuegen rend disabled=${ecrivable.sd.hinzufuegen.disabled} et title « ${ecrivable.sd.hinzufuegen.title} » (attendu : désactivé, « Ein Hinweis braucht einen Text. »)` };
      }
      // 2. L'écriture : seulement sur un Kasten « U310 ».
      const kaesten = await kastenListe(page);
      const u = kaesten.find((k) => /^U310/i.test(k.titel));
      if (!u) {
        return { statut: "BLOCKED", lu, grund: "aucun Kasten dont le titre commence par « U310 » dans la semaine affichée : semer un Kasten « U310 Probe » avec au moins un jour actif (mois non clos), pour poser puis retirer une consigne critique" };
      }
      const auf = await kastenOeffnen(page, o, u);
      if (!auf.ok) return { statut: "BLOCKED", lu, grund: `Kasten U310 : ${auf.grund}` };
      const tage = await tageLesen(page);
      if (!tage.length) return { statut: "BLOCKED", lu, grund: "le Kasten U310 n a aucun jour actif : y activer un jour (mois non clos)" };
      const s = await sdOeffnen(page, o, tage[0].i);
      if (!s.ok) return { statut: "BLOCKED", lu, grund: `Schicht-Detail du Kasten U310 : ${s.grund}` };
      try {
        const avant = await evaluateGeduldig(page, SD_LESEN, SD_SEL);
        if (avant.nur_lesen) return { statut: "BLOCKED", lu, grund: "le Schicht-Detail du Kasten U310 est en lecture seule (mois clos ?) : semer le Kasten U310 dans un mois ouvert" };
        lu.u310 = { kasten: u.titel, tag: tage[0].tag };
        if (!ecrivable) {
          lu.sans_texte = avant.hinzufuegen;
          if (!(avant.hinzufuegen.disabled && avant.hinzufuegen.title)) {
            return { statut: "FAIL", lu, grund: `sans texte, hinzufuegen rend disabled=${avant.hinzufuegen.disabled}, title « ${avant.hinzufuegen.title} »` };
          }
        }
        // Rejeu : une marque laissée par un tour précédent se retire d'abord.
        const reste = await page.evaluate((sel, m) => [...document.querySelectorAll(`${sel} [data-anker="schicht-detail.hinweise.zeile"]`)]
          .filter((z) => (z.textContent || "").includes(m)).length, SD_SEL, MARQUE);
        if (reste) {
          lu.reste_precedent = reste;
          for (let i = 0; i < reste; i++) {
            const idx = await page.evaluate((sel, m) => [...document.querySelectorAll(`${sel} [data-anker="schicht-detail.hinweise.zeile"]`)]
              .findIndex((z) => (z.textContent || "").includes(m)), SD_SEL, MARQUE);
            if (idx < 0) break;
            await page.evaluate((sel, m) => {
              const z = [...document.querySelectorAll(`${sel} [data-anker="schicht-detail.hinweise.zeile"]`)].find((x) => (x.textContent || "").includes(m));
              const b = z && z.querySelector('[data-anker="schicht-detail.hinweise.entfernen"]');
              if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); }
            }, SD_SEL, MARQUE);
            await warten(page, (sel, m, n) => [...document.querySelectorAll(`${sel} [data-anker="schicht-detail.hinweise.zeile"]`)]
              .filter((z) => (z.textContent || "").includes(m)).length < n, [SD_SEL, MARQUE, reste - i], 10000);
          }
        }
        // Geste 1 : la puce « Kritisch ».
        const k1 = await klick(page, `${SD_SEL} [data-anker="schicht-detail.hinweise.neu.kritisch"]`);
        if (!k1.ok) return { statut: "FAIL", lu, grund: `schicht-detail.hinweise.neu.kritisch : ${k1.grund}` };
        const an = await warten(page, (sel) => { const b = document.querySelector(`${sel} [data-anker="schicht-detail.hinweise.neu.kritisch"]`); return !!(b && b.getAttribute("aria-pressed") === "true"); }, [SD_SEL], 5000);
        if (!an.ok) return { statut: "FAIL", lu, grund: "la puce Kritisch ne passe pas à aria-pressed=true" };
        // Geste 2 : le texte.
        const tx = await setzen(page, '[data-anker="schicht-detail.hinweise.neu"] input.inp', MARQUE, { innerhalb: SD_SEL });
        if (!tx.ok) return { statut: "FAIL", lu, grund: `champ du nouveau Hinweis : ${tx.grund}` };
        const offen = await warten(page, (sel) => { const b = document.querySelector(`${sel} [data-anker="schicht-detail.hinweise.hinzufuegen"]`); return !!(b && !b.disabled); }, [SD_SEL], 5000);
        if (!offen.ok) return { statut: "FAIL", lu, grund: "avec un texte, schicht-detail.hinweise.hinzufuegen reste désactivé" };
        // Geste 3 : ajouter.
        const k3 = await klick(page, `${SD_SEL} [data-anker="schicht-detail.hinweise.hinzufuegen"]`);
        if (!k3.ok) return { statut: "FAIL", lu, grund: `hinzufuegen : ${k3.grund}` };
        const zeile = await warten(page, (sel, m) => {
          const z = [...document.querySelectorAll(`${sel} [data-anker="schicht-detail.hinweise.zeile"]`)].find((x) => (x.textContent || "").includes(m));
          if (!z) return false;
          return { kritisch: z.classList.contains("kritisch"), rouges: z.querySelectorAll(".wchip.red").length,
            pastilles: [...z.querySelectorAll(".wchip")].map((c) => ({ cls: c.className, t: (c.textContent || "").trim() })) };
        }, [SD_SEL, MARQUE], 20000);
        lu.ligne = zeile.ok ? zeile.wert : "la ligne marquée n est pas apparue en 20 s";
        // Retrait (TOUJOURS tenté, même si la lecture a échoué).
        const weg = await page.evaluate((sel, m) => {
          const z = [...document.querySelectorAll(`${sel} [data-anker="schicht-detail.hinweise.zeile"]`)].find((x) => (x.textContent || "").includes(m));
          const b = z && z.querySelector('[data-anker="schicht-detail.hinweise.entfernen"]');
          if (!b) return false;
          b.scrollIntoView({ block: "center", behavior: "instant" });
          b.click();
          return true;
        }, SD_SEL, MARQUE);
        const parti = await warten(page, (sel, m) => ![...document.querySelectorAll(`${sel} [data-anker="schicht-detail.hinweise.zeile"]`)].some((x) => (x.textContent || "").includes(m)), [SD_SEL, MARQUE], 20000);
        lu.retrait = { clic: weg, ligne_partie: parti.ok, s: parti.s };
        if (!parti.ok) {
          return { statut: "FAIL", lu, grund: `la consigne « ${MARQUE} » n a pas pu être retirée du Kasten ${u.titel} : la retirer à la main par schicht-detail.hinweise.entfernen` };
        }
        if (!zeile.ok) return { statut: "FAIL", lu, grund: "la consigne ajoutée ne s est pas relue dans schicht-detail.hinweise" };
        const pastilleOk = zeile.wert.kritisch && zeile.wert.rouges >= 1;
        return pastilleOk ? { statut: "PASS", lu }
          : { statut: "FAIL", lu, grund: `la ligne de la consigne critique ne porte pas sa pastille rouge (classe kritisch=${zeile.wert.kritisch}, pastilles rouges=${zeile.wert.rouges})` };
      } finally {
        await sdSchliessen(page);
      }
    });

    // ---------------------------------------------------------------
    //  sd-r3 · sans chantier, les deux portes de la phase C refusent et le disent
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "sd-r3", async () => {
      const ohne = lus.find((x) => !x.kasten) || null;
      const echantillon = lus.slice(0, 3).map((x) => ({ kasten: x.kasten, phasec: x.sd.phasec }));
      if (!ohne) {
        return { statut: "BLOCKED", lu: { avec_chantier: echantillon },
          grund: "aucun Kasten sans titre dans la semaine affichée ; et la source rend cet état INATTEIGNABLE : App.jsx l. 9182 passe toujours baustelleKey = weekTag|bi, jamais vide, si bien que schicht-detail.phasec.checkliste et .kontrolle ne se désactivent jamais depuis le Wochenplan (constat du registre ou de l hôte)" };
      }
      const p = ohne.sd.phasec;
      const lu = { kasten: "(sans titre)", tag: ohne.tag.tag, phasec: p };
      const attendu = "Ohne Baustelle lässt sich der Schirm nicht öffnen.";
      const ok = [p.checkliste, p.kontrolle].every((b) => b.da && b.disabled && b.title && (!a.deutsch || b.title === attendu));
      return ok ? { statut: "PASS", lu }
        : { statut: "FAIL", lu, grund: `sur un Kasten sans titre, les portes de la phase C rendent ${JSON.stringify(p)} (attendu : désactivées, title « ${attendu} ») — l hôte passe baustelleKey = weekTag|bi même sans titre` };
    });

    // ---------------------------------------------------------------
    //  sd-r4 · le panneau documentaire paraît quand il est câblé
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "sd-r4", async () => {
      const mitPerson = lus.find((x) => x.sd.nachweis.da && x.sd.nachweis.team_zeilen > 0) || null;
      const ohnePerson = lus.find((x) => (x.sd.nachweis.da && x.sd.nachweis.team_leer) || !x.sd.nachweis.da) || null;
      const lu = {
        avec_personne: mitPerson ? { kasten: mitPerson.kasten, tag: mitPerson.tag.tag, section: mitPerson.sd.nachweis.da,
          sous_arbeit: mitPerson.sd.nachweis.nach_arbeit, lignes_equipe: mitPerson.sd.nachweis.team_zeilen } : null,
        sans_personne: ohnePerson ? { kasten: ohnePerson.kasten, tag: ohnePerson.tag.tag, section: ohnePerson.sd.nachweis.da,
          nw_team_leer: ohnePerson.sd.nachweis.team_leer } : null,
      };
      if (!mitPerson) {
        return { statut: "BLOCKED", lu, grund: "aucune Schicht lue ne porte une personne (nw-team-tbl vide partout) : semer une Schicht avec au moins une personne dans la semaine affichée" };
      }
      if (!mitPerson.sd.nachweis.nach_arbeit) {
        return { statut: "FAIL", lu, grund: "la section « Nachweis dieser Schicht » (sd-nachweis) n est pas placée sous schicht-detail.arbeit" };
      }
      if (!ohnePerson) {
        return { statut: "BLOCKED", lu, grund: "aucune Schicht sans personne dans les Kästen lus : la seconde moitié de la recette (sans personne, pas de section) n a pas d objet" };
      }
      if (ohnePerson.sd.nachweis.da) {
        return { statut: "FAIL", lu, grund: "sur une Schicht SANS personne, la section sd-nachweis EXISTE (avec nw-team-leer « niemand eingeteilt ») alors que la recette dit qu elle n existe pas du tout ; la source (SchichtDetail.jsx l. 578-591, App.jsx l. 9235) le veut ainsi : `personen` vaut [] et non null, et seul null cache le panneau. Défaut du registre (la recette confond « non câblé » et « sans personne ») ou de l écran : à trancher" };
      }
      return { statut: "PASS", lu };
    });

    restBlockiert(o, gespielt, "recette non jouée par la sonde (identifiant ajouté au registre après l écriture de la sonde ?)");
  },
};
