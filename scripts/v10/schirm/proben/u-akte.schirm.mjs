// ============================================================
//  01.10.2026 ; CLAUSE 310 · U-SONDES, GROUPE 3 · L ECRAN « AKTE ».
//
//  POURQUOI. Le registre des 191 pages compte les onze recettes de l AKTE
//  (src/diagnose/schirme-nach-abbildung.json, ecran « akte ») comme
//  « nicht gespielt » : aucune sonde ne les jouait. Cette sonde les joue
//  l une apres l autre et rend pour CHACUNE un verdict par la seule porte
//  prevue (`rezeptErgebnis`, ./_u-beweis.mjs).
//
//  LA PORTE EMPRUNTEE N EST PAS CELLE DU REGISTRE. Le registre nomme
//  « Wochenplan > Schicht-Details > Akte » ; SchichtDetail.jsx ne porte que
//  deux portes de la phase C (Checkliste, Kontrolle), aucune vers l AKTE.
//  La seule porte vers l AKTE dans la source est la carte du chantier du
//  Baustellen-Postfach (BaustellenPostfach.jsx, trois boutons sans ancre :
//  Akte, Checkliste, Kontrolle). La sonde y passe, comme p-lese-akte-b01,
//  et le DIT dans chaque `lu.tuer`. Les trois boutons se visent par leur
//  place (le seul groupe de trois boutons `.btn-ghost` de la carte), et le
//  verdict de la porte se lit par l ANCRE qui s ouvre, jamais par un mot.
//
//  LECTURE SEULE. Aucune recette de cet ecran n ecrit : la probe et le
//  Nachweis-Paket se calculent dans l ecran (lib/audit/probe.js,
//  lib/dokument/nachweisPaket.js, aucun sSet). Le paquet DESCEND : la sonde
//  retient le Blob et le nom que la porte fabrique (URL.createObjectURL et
//  le lien `download`), et refuse le depot sur le disque (CDP
//  Browser.setDownloadBehavior « deny », rendu a « default » ensuite).
//
//  CE FICHIER PORTE AUSSI LES AIDES DES DEUX AUTRES ECRANS DE LA PHASE C
//  (u-baustellen-checkliste, u-kontrolle-vorbereiten) et la bascule de
//  role (u-kunden) : un seul chemin vers le Postfach, pas trois copies.
//
//  Usage (l integratrice, un seul navigateur sur le staging) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-AKTE.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-akte
//  Le chantier vise se regle par JOSAN_U310_BAUSTELLE (motif, defaut
//  « VT2609-B01 »).
// ============================================================
import { aufDerMaison, assurerAdministrator, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";

export const BAUSTELLE = process.env.JOSAN_U310_BAUSTELLE || "VT2609-B01";
export const PROFIL_ADMIN = "master · Administrator";
export const IKON = Object.freeze({ master: "👑", statistiker: "📊", verwaltung: "🪪" });
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const kurz = (e) => String((e && e.message) || e).slice(0, 220);

// ------------------------------------------------------------
//  LE JUGE D UN ECRAN : chaque recette du registre recoit UN verdict, une
//  recette qui tombe rend BLOCKED avec son message et n empeche pas la
//  suivante, et celles que la sonde n a pas atteintes sont dites a la fin.
// ------------------------------------------------------------
export function urteiler(o, schirm) {
  const { rezepte } = rezepteVon(schirm);
  const ids = new Set(rezepte.map((r) => r.id));
  const fertig = new Set();
  const gib = (rezept, { statut, lu = null, grund = "", profil = PROFIL_ADMIN }) => {
    if (!ids.has(rezept)) throw new Error(`recette ${rezept} absente du registre pour ${schirm}`);
    rezeptErgebnis(o, { schirm, rezept, profil, statut, lu, grund });
    fertig.add(rezept);
  };
  const spiele = async (rezept, fn, profil = PROFIL_ADMIN) => {
    if (fertig.has(rezept)) return;
    try {
      const r = await fn();
      gib(rezept, { profil, ...r });
    } catch (e) {
      try { gib(rezept, { profil, statut: "BLOCKED", grund: `la sonde est tombee pendant la recette : ${kurz(e)}` }); }
      catch (e2) { o.ok(false, `${rezept} : verdict impossible a rendre ; ${kurz(e2)}`); }
    }
  };
  const rest = (grund) => {
    for (const r of rezepte) {
      if (fertig.has(r.id)) continue;
      try { gib(r.id, { statut: "BLOCKED", grund }); } catch (e) { o.ok(false, `${r.id} : ${kurz(e)}`); }
    }
  };
  return { rezepte, gib, spiele, rest, fertig };
}

/** Attend un FAIT : `fn` est evaluee dans la page jusqu a rendre `{ ok:true }`. */
export async function warte(page, fn, arg = null, { sekunden = 40, pas = 400 } = {}) {
  const t0 = Date.now();
  let v = null;
  for (;;) {
    try { v = await evaluateGeduldig(page, fn, arg); }
    catch (e) { v = { ok: false, fehler: kurz(e) }; }
    const s = Math.round((Date.now() - t0) / 100) / 10;
    if (v && v.ok) return { ...v, s };
    if (Date.now() - t0 > sekunden * 1000) return { ...(v || {}), ok: false, s, abgelaufen: true };
    await schlaf(pas);
  }
}

/** Un clic sur un element nomme par un selecteur, mesure APRES un defilement
 *  instantane : rectangle, place dans la fenetre, et qui repond au point. */
export async function klick(page, sel, { index = 0, wurzel = null } = {}) {
  return evaluateGeduldig(page, ({ sel, index, wurzel }) => {
    const r0 = wurzel ? document.querySelector(wurzel) : document;
    if (!r0) return { ok: false, grund: `conteneur ${wurzel} absent` };
    const els = [...r0.querySelectorAll(sel)];
    const el = els[index];
    if (!el) return { ok: false, grund: `${sel} n°${index} absent (${els.length} trouve(s))` };
    if (el.disabled) return { ok: false, refuse: true, title: el.getAttribute("title") || "", grund: `${sel} n°${index} est refuse (disabled), title « ${el.getAttribute("title") || ""} »` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const b = el.getBoundingClientRect();
    const dansFenetre = b.width > 0 && b.height > 0 && b.top >= 0 && b.left >= 0 && b.bottom <= window.innerHeight + 1 && b.right <= window.innerWidth + 1;
    const top = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
    const atteint = !!top && (top === el || el.contains(top));
    el.click();
    return { ok: true, rect: { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) },
      dansFenetre, atteint, fenetre: [window.innerWidth, window.innerHeight] };
  }, { sel, index, wurzel });
}

/** Pose une valeur dans un champ React (setter natif puis evenements). */
export async function setzeWert(page, sel, wert, { index = 0, wurzel = null } = {}) {
  return evaluateGeduldig(page, ({ sel, wert, index, wurzel }) => {
    const r0 = wurzel ? document.querySelector(wurzel) : document;
    const el = r0 ? [...r0.querySelectorAll(sel)][index] : null;
    if (!el) return { ok: false, grund: `${sel} n°${index} absent` };
    if (el.disabled) return { ok: false, grund: `${sel} n°${index} est refuse (disabled)` };
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype
      : el.tagName === "SELECT" ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, wert);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { sel, wert, index, wurzel });
}

/** Le role courant est-il l Administrator ? Le groupe SYSTEM (System-Health,
 *  vue `diagnose`) n existe que dans son menu (roles.js, DISPO_ALLOW) ; son
 *  en-tete porte l ancre `menue-gruppe-kopf-SYSTEM` (App.jsx), qui ne se
 *  traduit pas. */
export async function istMaster(page) {
  return evaluateGeduldig(page, () => !!document.querySelector('[data-anker="menue-gruppe-kopf-SYSTEM"]'));
}

/** Change de role par la porte « Profil wählen ». La tuile se vise par son
 *  pictogramme (`.pw-ic`, DROLE_IC de roles.js), jamais par son libelle. */
export async function rolleWaehlen(page, o, ikon) {
  const norm = (s) => String(s || "").replace(/\uFE0F/g, "").trim();
  const surPorte = await evaluateGeduldig(page, () => !!document.querySelector(".pw-tile"));
  if (!surPorte) {
    const k = await evaluateGeduldig(page, () => {
      let b = document.querySelector(".side-wechsel");
      if (!b) b = [...document.querySelectorAll("button")].find((x) => (x.textContent || "").includes("🔀"));
      if (!b) return { ok: false, grund: "aucune bascule de profil (.side-wechsel, 🔀) : le compte du profil Master ne porte qu un role" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true };
    });
    if (!k.ok) return k;
    const w = await warte(page, () => ({ ok: !!document.querySelector(".pw-tile") }), null, { sekunden: 20 });
    if (!w.ok) return { ok: false, grund: "la porte « Profil wählen » (.pw-tile) n est pas venue en 20 s" };
  }
  const r = await evaluateGeduldig(page, (ik) => {
    const n = (s) => String(s || "").replace(/\uFE0F/g, "").trim();
    const tiles = [...document.querySelectorAll(".pw-tile")];
    const vus = tiles.map((t) => n((t.querySelector(".pw-ic") || {}).textContent));
    const t = tiles.find((x) => n((x.querySelector(".pw-ic") || {}).textContent) === n(ik));
    if (!t) return { ok: false, vus, grund: `aucune tuile ${ik} sur la porte « Profil wählen » (tuiles vues : ${vus.join(" ") || "aucune"})` };
    t.scrollIntoView({ block: "center", behavior: "instant" });
    t.click();
    return { ok: true, vus };
  }, ikon);
  if (!r.ok) {
    // On ne reste pas sur la porte : retour a l Administrator.
    if (norm(ikon) !== norm(IKON.master)) {
      await evaluateGeduldig(page, (ik) => {
        const n = (s) => String(s || "").replace(/\uFE0F/g, "").trim();
        const t = [...document.querySelectorAll(".pw-tile")].find((x) => n((x.querySelector(".pw-ic") || {}).textContent) === n(ik));
        if (t) t.click();
        return !!t;
      }, IKON.master).catch(() => null);
      await menuAbwarten(page, o, 60);
    }
    return r;
  }
  const m = await menuAbwarten(page, o, 120);
  if (!m.ok) return { ok: false, grund: `apres la tuile ${ikon} : ${m.grund}` };
  const master = await istMaster(page);
  const gewollt = norm(ikon) === norm(IKON.master);
  if (master !== gewollt) {
    return { ok: false, grund: `apres la tuile ${ikon}, le menu ${master ? "porte" : "ne porte pas"} le groupe SYSTEM : le role n est pas celui vise` };
  }
  return { ok: true, vus: r.vus };
}

/** La maison, connectee, sous le role Administrator. */
export async function maisonAdmin(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  if (!maison.ok) return { ok: false, grund: maison.grund };
  if (maison.maApp || maison.maOhneAkte) return { ok: false, grund: `le profil arrive sur ${maison.wo} : ce n est pas le profil Master` };
  const nav = await evaluateGeduldig(page, () => !!document.querySelector(".side-nav"));
  if (!nav || !(await istMaster(page))) {
    const r = await rolleWaehlen(page, o, IKON.master);
    if (!r.ok) {
      // Repli : le geste de la maison (libelle « Administrator »).
      const repli = await assurerAdministrator(page, o).catch(() => false);
      if (!repli || !(await istMaster(page))) return { ok: false, grund: `le role Administrator n est pas actif : ${r.grund}` };
    }
  }
  const m = await menuAbwarten(page, o);
  if (!m.ok) return { ok: false, grund: m.grund };
  return { ok: true, wo: maison.wo };
}

/** Une vue du menu par son `data-view` (le seul nom unique du menu). */
export async function zuView(page, o, view) {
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
      if (!b) return { ok: false, grund: `aucune entree data-view="${v}" dans ce menu`, vues: [...document.querySelectorAll(".side-nav [data-view]")].map((x) => x.getAttribute("data-view")).slice(0, 80) };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, view);
  if (!r.ok) return r;
  const on = await warte(page, (v) => {
    const b = document.querySelector(`.side-nav [data-view="${v}"]`);
    return { ok: !!b && b.classList.contains("on") };
  }, view, { sekunden: 20 });
  if (!on.ok) return { ok: false, grund: `l entree data-view="${view}" n est pas devenue active en 20 s` };
  return { ok: true };
}

/** Change la largeur, puis attend deux mesures concordantes de la fenetre. */
export async function breite(page, o, largeur, hauteur) {
  await page.setViewport({ width: largeur, height: hauteur, deviceScaleFactor: 1 });
  let vorher = null;
  for (let i = 0; i < 20; i++) {
    await o.attendre(300);
    const w = await evaluateGeduldig(page, () => [window.innerWidth, window.innerHeight]).catch(() => null);
    if (w && w[0] === largeur && vorher && vorher[0] === w[0] && vorher[1] === w[1]) return { ok: true, fenetre: w };
    vorher = w;
  }
  return { ok: false, fenetre: vorher };
}

/** Ferme le panneau de la phase C s il est ouvert (sa croix, jamais un mot). */
export async function voileZu(page, o) {
  const da = await evaluateGeduldig(page, () => !!document.querySelector('[data-anker="phasec.voile"]'));
  if (!da) return { ok: true, war: false };
  await evaluateGeduldig(page, () => {
    const v = document.querySelector('[data-anker="phasec.voile"]');
    if (!v) return false;
    const b = v.querySelector('[data-anker="akte.schliessen"], [data-anker="checkliste.schliessen"], [data-anker="kontrolle.schliessen"], [data-anker="dokument.schliessen"], [data-anker="phasec.schliessen"], [data-anker="phasec.leer-schliessen"]');
    if (!b) return false;
    b.click();
    return true;
  });
  const w = await warte(page, () => ({ ok: !document.querySelector('[data-anker="phasec.voile"]') }), null, { sekunden: 10 });
  o.mesure("u_voile_zu", { ok: w.ok, s: w.s });
  return { ok: w.ok, war: true };
}

/** Le Baustellen-Postfach, le chantier choisi, et sa carte prete. */
export async function postfachBaustelle(page, o, muster = BAUSTELLE) {
  await voileZu(page, o);
  const nav = await zuView(page, o, "postfach");
  if (!nav.ok) return { ok: false, grund: `Baustellen-Postfach non atteint : ${nav.grund}` };
  // Lot H2 (08.10.2026) : le choix de chantier est une JosanWahl (clause 459), plus un <select>.
  // Ses options n'existent que feuille ouverte : chaque liste de l'écran est ouverte, lue, puis
  // choisie si elle porte le chantier, sinon refermée.
  const wahl = await (async () => {
    const t0 = Date.now();
    while (Date.now() - t0 < 40000) {
      const n = await page.evaluate(() => document.querySelectorAll(".ln-mgmt .jw-knopf, .ln-mgmt select").length);
      for (let i = 0; i < n; i++) {
        const r = await page.evaluate((idx, m) => {
          const re = new RegExp(m);
          const el = document.querySelectorAll(".ln-mgmt .jw-knopf, .ln-mgmt select")[idx];
          if (!el) return { ok: false };
          if (el.tagName === "SELECT") {
            const opt = [...el.options].find((x) => re.test(x.textContent || ""));
            if (!opt) return { ok: false };
            Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, opt.value);
            el.dispatchEvent(new Event("change", { bubbles: true }));
            return { ok: true, option: (opt.textContent || "").replace(/\s+/g, " ").trim().slice(0, 120), wert: opt.value };
          }
          if (el.getAttribute("aria-expanded") !== "true") el.click();
          return { offen: true };
        }, i, muster);
        if (r.ok) return r;
        if (!r.offen) continue;
        await new Promise((res) => setTimeout(res, 250));
        const g = await page.evaluate((m) => {
          const re = new RegExp(m);
          const z = [...document.querySelectorAll(".jw-blatt .jw-zeile")].find((x) => re.test(x.textContent || ""));
          if (!z) return { ok: false };
          const t = (z.textContent || "").replace(/\s+/g, " ").trim().slice(0, 120);
          z.click();
          return { ok: true, option: t, wert: t };
        }, muster);
        if (g.ok) return g;
        await page.keyboard.press("Escape").catch(() => null);
        await new Promise((res) => setTimeout(res, 150));
      }
      await new Promise((res) => setTimeout(res, 1000));
    }
    return { ok: false, selects: await page.evaluate(() => document.querySelectorAll(".ln-mgmt .jw-knopf, .ln-mgmt select").length) };
  })();
  if (!wahl.ok) return { ok: false, grund: `aucun chantier « ${muster} » dans le choix du Postfach (${wahl.selects || 0} liste(s) lue(s))` };
  const karte = await warte(page, (m) => {
    const re = new RegExp(m);
    const titel = document.querySelector(".ln-mgmt .ln-card .ln-card-t");
    const t = titel ? (titel.textContent || "").replace(/\s+/g, " ").trim() : "";
    let trio = 0;
    for (const c of document.querySelectorAll(".ln-mgmt .ln-card")) {
      for (const d of c.querySelectorAll(":scope > .kf-lt-akt")) {
        const b = [...d.querySelectorAll(":scope > button")];
        if (b.length === 3 && b.every((x) => x.classList.contains("btn-ghost"))) trio += 1;
      }
    }
    return { ok: re.test(t) && trio === 1, titel: t.slice(0, 120), trio };
  }, muster, { sekunden: 30 });
  if (!karte.ok) return { ok: false, grund: `la carte du chantier n est pas prete (titre « ${karte.titel || ""} », groupes de trois portes : ${karte.trio || 0})` };
  return { ok: true, option: wahl.option, titel: karte.titel };
}

/** Une des trois portes de la carte (0 = Akte, 1 = Checkliste, 2 = Kontrolle),
 *  jugee par l ancre qui s ouvre. */
export async function karteTuer(page, o, index, zielAnker) {
  const k = await evaluateGeduldig(page, (i) => {
    for (const c of document.querySelectorAll(".ln-mgmt .ln-card")) {
      for (const d of c.querySelectorAll(":scope > .kf-lt-akt")) {
        const b = [...d.querySelectorAll(":scope > button")];
        if (b.length === 3 && b.every((x) => x.classList.contains("btn-ghost"))) {
          const el = b[i];
          if (el.disabled) return { ok: false, grund: `la porte n°${i} de la carte est refusee, title « ${el.getAttribute("title") || ""} »` };
          el.scrollIntoView({ block: "center", behavior: "instant" });
          const r = el.getBoundingClientRect();
          el.click();
          return { ok: true, rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } };
        }
      }
    }
    return { ok: false, grund: "le groupe des trois portes de la carte est absent" };
  }, index);
  if (!k.ok) return k;
  const w = await warte(page, (a) => {
    const ziel = document.querySelector(`[data-anker="${a}"]`);
    const leer = document.querySelector('[data-anker="phasec.leer"]');
    const fehler = document.querySelector(".ln-mgmt .ln-warn[role=alert]");
    return { ok: !!ziel || !!leer, ziel: !!ziel,
      leer: leer ? (leer.textContent || "").replace(/\s+/g, " ").trim().slice(0, 240) : null,
      fehler: fehler ? (fehler.textContent || "").trim().slice(0, 200) : null };
  }, zielAnker, { sekunden: 40 });
  if (!w.ok) return { ok: false, grund: `la porte n°${index} n a ouvert ni ${zielAnker} ni phasec.leer en 40 s${w.fehler ? ` ; refus affiche : ${w.fehler}` : ""}` };
  return { ok: w.ziel, leer: w.leer, s: w.s, grund: w.ziel ? "" : `phasec.leer a la place de ${zielAnker} : « ${w.leer} »` };
}

/** Attend que l AKTE ait fini de lire (plus aucune ligne « wird geladen »). */
export async function akteGeladen(page) {
  return warte(page, () => {
    const LADE = /Wird geladen|Chargement|Loading|Yükleniyor|Wczytywanie|Se încarcă|Se incarca/i;
    const s = document.querySelector('[data-anker="akte.schirm"]');
    if (!s) return { ok: false, grund: "akte.schirm absent" };
    const laedt = [...s.querySelectorAll(".akt-hinweis")].map((e) => (e.textContent || "").trim()).filter((h) => LADE.test(h));
    return { ok: !!document.querySelector('[data-anker="akte.kopf"]') && laedt.length === 0, laedt: laedt.length };
  }, null, { sekunden: 40 });
}

/** L AKTE du chantier, ouverte depuis la carte du Baustellen-Postfach.
 *  `ohneNavigation` : la carte est DEJA a l ecran (le Postfach reste sous le
 *  voile) ; sous 900 px la barre laterale se replie et le menu ne se
 *  traverse plus, on rouvre donc depuis la carte sans passer par lui. */
export async function akteOeffnen(page, o, muster = BAUSTELLE, { ohneNavigation = false } = {}) {
  let pf;
  if (ohneNavigation) {
    await voileZu(page, o);
    const karte = await warte(page, (m) => {
      const re = new RegExp(m);
      const titel = document.querySelector(".ln-mgmt .ln-card .ln-card-t");
      return { ok: !!titel && re.test(titel.textContent || ""), titel: titel ? (titel.textContent || "").trim().slice(0, 120) : "" };
    }, muster, { sekunden: 15 });
    if (!karte.ok) return { ok: false, grund: `la carte de « ${muster} » n est plus a l ecran (titre lu : « ${karte.titel || ""} »)` };
    pf = { ok: true, titel: karte.titel };
  } else {
    pf = await postfachBaustelle(page, o, muster);
  }
  if (!pf.ok) return pf;
  const t = await karteTuer(page, o, 0, "akte.schirm");
  if (!t.ok) return { ok: false, grund: `porte « Akte » de la carte : ${t.grund}` };
  const g = await akteGeladen(page);
  if (!g.ok) return { ok: false, grund: `l AKTE ne finit pas de lire en 40 s (${g.laedt || 0} section(s) encore « wird geladen »)` };
  return { ok: true, karte: pf.titel, s: g.s };
}

/** La Checkliste ouverte DEPUIS l AKTE (akte.checkliste-oeffnen). Si le
 *  chantier porte plusieurs A-Nummern, la premiere est choisie (etat local,
 *  aucune ecriture) et c est dit. */
export async function checklisteOeffnen(page, o, muster = BAUSTELLE, { ohneNavigation = false } = {}) {
  const a = await akteOeffnen(page, o, muster, { ohneNavigation });
  if (!a.ok) return a;
  const k = await klick(page, '[data-anker="akte.checkliste-oeffnen"]');
  if (!k.ok) return { ok: false, grund: `akte.checkliste-oeffnen : ${k.grund}` };
  const w = await warte(page, () => {
    const q = (x) => document.querySelector(`[data-anker="${x}"]`);
    const leer = q("phasec.leer");
    return { ok: !!q("checkliste.abgleich") || !!q("phasec.anr-wahl") || !!leer || !!q("akte.fehler"),
      ckl: !!q("checkliste.abgleich"), anr: !!q("phasec.anr-wahl"),
      leer: leer ? (leer.textContent || "").replace(/\s+/g, " ").trim().slice(0, 240) : null,
      fehler: q("akte.fehler") ? (q("akte.fehler").textContent || "").trim().slice(0, 200) : null };
  }, null, { sekunden: 40 });
  if (!w.ok) return { ok: false, grund: "ni checkliste.schirm, ni le choix d A-Nummer, ni phasec.leer en 40 s" };
  if (w.fehler) return { ok: false, grund: `akte.fehler : ${w.fehler}` };
  if (w.leer) return { ok: false, leer: w.leer, grund: `phasec.leer : « ${w.leer} »` };
  let anrGewaehlt = null;
  if (!w.ckl && w.anr) {
    const c = await klick(page, '[data-anker="phasec.anr-waehlen"]');
    if (!c.ok) return { ok: false, grund: `phasec.anr-waehlen : ${c.grund}` };
    anrGewaehlt = "premiere A-Nummer du choix";
    const w2 = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="checkliste.abgleich"]') }), null, { sekunden: 20 });
    if (!w2.ok) return { ok: false, grund: "la Checkliste ne vient pas apres le choix de l A-Nummer" };
  }
  return { ok: true, anrGewaehlt, karte: a.karte };
}

/** La Kontrolle, ouverte depuis l AKTE (defaut) ou depuis la carte. */
export async function kontrolleOeffnen(page, o, { ueber = "akte", muster = BAUSTELLE } = {}) {
  if (ueber === "karte") {
    const pf = await postfachBaustelle(page, o, muster);
    if (!pf.ok) return pf;
    const t = await karteTuer(page, o, 2, "kontrolle.schirm");
    if (!t.ok) return { ok: false, leer: t.leer, grund: `porte « Kontrolle » de la carte : ${t.grund}` };
  } else {
    const a = await akteOeffnen(page, o, muster);
    if (!a.ok) return a;
    const k = await klick(page, '[data-anker="akte.kontrolle-vorbereiten"]');
    if (!k.ok) return { ok: false, grund: `akte.kontrolle-vorbereiten : ${k.grund}` };
    const w = await warte(page, () => {
      const leer = document.querySelector('[data-anker="phasec.leer"]');
      return { ok: !!document.querySelector('[data-anker="kontrolle.schirm"]') || !!leer,
        leer: leer ? (leer.textContent || "").replace(/\s+/g, " ").trim().slice(0, 240) : null };
    }, null, { sekunden: 40 });
    if (!w.ok) return { ok: false, grund: "kontrolle.schirm n apparait pas en 40 s" };
    if (w.leer) return { ok: false, leer: w.leer, grund: `phasec.leer : « ${w.leer} »` };
  }
  // La QM-Freigabe se lit a son magasin : on attend la fin de « Wird gelesen ».
  const g = await warte(page, () => {
    const s = document.querySelector('[data-testid="kvb-freigabe-stand"]');
    const t = s ? (s.textContent || "").trim() : "";
    return { ok: !!s && !/gelesen|lecture|reading|okunuyor|odczyt|citire/i.test(t), t };
  }, null, { sekunden: 40 });
  return { ok: true, freigabeGelesen: g.ok };
}

// ------------------------------------------------------------
//  LA LECTURE DE L AKTE ; tout ce que les ancres `akte.*` rendent.
// ------------------------------------------------------------
const akteLesen = (page) => evaluateGeduldig(page, () => {
  const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const q = (a) => document.querySelector(`[data-anker="${a}"]`);
  const LADE = /Wird geladen|Chargement|Loading|Yükleniyor|Wczytywanie|Se încarcă|Se incarca/i;
  const kopf = q("akte.kopf");
  const h3 = kopf && kopf.querySelector("h3");
  const nr = kopf && kopf.querySelector(".akt-nr");
  const ident = q("akte.identitaet");
  const paare = ident ? [...ident.querySelectorAll(".akt-paar")].map((p) => ({
    dt: T(p.querySelector("dt")), dd: T(p.querySelector("dd")), offen: !!p.querySelector(".akt-offen") })) : null;
  const sch = q("akte.schichten");
  const zeilen = sch ? [...sch.querySelectorAll("tbody tr")].map((tr) => [...tr.children].map((td) => ({ t: T(td), offen: !!td.querySelector(".akt-offen") }))) : null;
  const dok = q("akte.dokumente");
  const doks = dok ? [...dok.querySelectorAll('[data-anker="akte.dokument-oeffnen"]')].map((b) => ({
    vorlage: T(b.querySelector(".akt-d-nr")), zustand: T(b.querySelector(".wchip")),
    version: (T(b.querySelector(".akt-d-v")).match(/\d+/) || [""])[0], zeit: T(b.querySelector(".akt-d-zeit")) })) : null;
  const ent = q("akte.entscheidungen");
  const entL = ent ? {
    ul: !!ent.querySelector("ul.akt-liste"), li: ent.querySelectorAll("ul.akt-liste > li").length,
    eintraege: [...ent.querySelectorAll("ul.akt-liste > li")].map((li) => T(li)).slice(0, 12),
    hinweis: [...ent.querySelectorAll(".akt-hinweis")].map(T), laedt: [...ent.querySelectorAll(".akt-hinweis")].some((e) => LADE.test(T(e))) } : null;
  const audit = q("akte.audit-schirm");
  const offenWort = T(document.querySelector('[data-anker="akte.schirm"] .akt-offen'));
  return {
    schirm: !!q("akte.schirm"), leer: T(q("akte.leer")) || null,
    kopf: kopf ? { h3: T(h3), nr: T(nr), sub: T(kopf.querySelector(".akt-kopf-sub")) } : null,
    paare, zeilen, sch_hinweis: sch ? [...sch.querySelectorAll(":scope > .akt-hinweis")].map(T) : null,
    doks, dok_hinweis: dok ? [...dok.querySelectorAll(":scope > .akt-hinweis")].map(T) : null,
    ent: entL, offenWort,
    audit: audit ? {
      nochNicht: T(q("akte.audit-noch-nicht")) || null, zeilen: !!q("akte.audit-zeilen"),
      gruen: audit.querySelectorAll(".wchip.green").length, aktionen: !!q("akte.audit-aktionen"),
    } : null,
    aktionen: !!q("akte.aktionen"), fehler: T(q("akte.fehler")) || null,
  };
});

const LEER_ODER_STRICH = /^[\s\-–—0]*$/;

export const probe = {
  nom: "u-akte",
  braucht: "sitzung",
  origine: "clause 310 · src/diagnose/schirme-nach-abbildung.json, ecran « akte » (onze recettes, clauses 219, 228, 232) ; source AkteAnsicht.jsx",
  joue: async (page, o) => {
    const U = urteiler(o, "akte");
    const tuer = `Baustellen-Postfach > « ${BAUSTELLE} » > porte « Akte » de la carte (la porte Schicht-Details > Akte du registre n existe pas dans SchichtDetail.jsx)`;
    try {
      const m = await maisonAdmin(page, o);
      if (!m.ok) { U.rest(`la maison n est pas atteinte sous Administrator : ${m.grund}`); return; }
      let A = await akteOeffnen(page, o);
      o.mesure("u_akte_tuer", A);
      if (!A.ok) { U.rest(`l AKTE ne s ouvre pas : ${A.grund}`); return; }
      let L = await akteLesen(page);
      o.mesure("u_akte_lecture", L);

      // ---- r1 : la zone akte.kopf porte « Akte » et un numero, ou « zu ergänzen »
      await U.spiele("akte-r1", async () => {
        const k = L.kopf;
        if (!k) return { statut: "FAIL", lu: { tuer, ancres: L }, grund: "akte.kopf absent alors que akte.schirm est rendu" };
        const lu = { tuer, h3: k.h3, nummer_ou_offen: k.nr, sous_titre: k.sub };
        if (!k.nr) return { statut: "FAIL", lu, grund: `akte.kopf rend un numero VIDE (titre lu : « ${k.h3} »)` };
        if (k.h3.replace(k.nr, "").trim() === "") return { statut: "FAIL", lu, grund: "le titre de akte.kopf ne porte que le numero, sans le mot du dossier" };
        return { statut: "PASS", lu };
      });

      // ---- r2 : six paires, une valeur absente dit « zu ergänzen », jamais 0 ni un tiret
      await U.spiele("akte-r2", async () => {
        const p = L.paare;
        if (!p) return { statut: "FAIL", lu: { tuer }, grund: "akte.identitaet absent" };
        const lu = { tuer, paires: p, mot_offen: L.offenWort || null };
        if (p.length !== 6) return { statut: "FAIL", lu, grund: `akte.identitaet porte ${p.length} paire(s), la recette en attend six` };
        const faux = p.filter((x) => LEER_ODER_STRICH.test(x.dd));
        if (faux.length) return { statut: "FAIL", lu, grund: `valeur vide, 0 ou tiret pour : ${faux.map((x) => x.dt).join(", ")}` };
        return { statut: "PASS", lu };
      });

      // ---- r3 : chaque ligne de akte.schichten porte date, semaine, horaire, statut
      await U.spiele("akte-r3", async () => {
        const z = L.zeilen;
        if (!z) return { statut: "FAIL", lu: { tuer }, grund: "akte.schichten absent" };
        if (!z.length) return { statut: "BLOCKED", lu: { tuer, hinweis: L.sch_hinweis }, grund: `l AKTE de ${BAUSTELLE} ne porte aucune Schicht (« ${(L.sch_hinweis || []).join(" ")} ») ; semis : une Schicht planifiee sur ce chantier` };
        const lu = { tuer, lignes: z.length, echantillon: z.slice(0, 5).map((r) => r.map((c) => c.t)), cellules_zu_ergaenzen: z.flat().filter((c) => c.offen).length };
        const kaputt = z.map((r, i) => ({ i, r })).filter(({ r }) => r.length !== 4 || r.some((c) => LEER_ODER_STRICH.test(c.t)));
        if (kaputt.length) {
          return { statut: "FAIL", lu: { ...lu, fautives: kaputt.slice(0, 5).map(({ i, r }) => ({ ligne: i, cellules: r.map((c) => c.t) })) },
            grund: `${kaputt.length} ligne(s) avec une colonne vide, 0 ou tiret au lieu de « zu ergänzen » (premiere : n°${kaputt[0].i}, « ${kaputt[0].r.map((c) => c.t).join(" | ")} »)` };
        }
        return { statut: "PASS", lu };
      });

      // ---- r6 : « Nichts offen » ou une liste, jamais une liste vide sans phrase
      await U.spiele("akte-r6", async () => {
        const e = L.ent;
        if (!e) return { statut: "FAIL", lu: { tuer }, grund: "akte.entscheidungen absent" };
        const lu = { tuer, liste: e.ul, entrees: e.li, echantillon: e.eintraege, phrase: e.hinweis };
        if (e.laedt) return { statut: "BLOCKED", lu, grund: "akte.entscheidungen dit encore « wird geladen » apres 40 s d attente" };
        if (e.ul && e.li === 0) return { statut: "FAIL", lu, grund: "une liste VIDE sans phrase dans akte.entscheidungen" };
        if (!e.ul && !(e.hinweis || []).some((h) => h)) return { statut: "FAIL", lu, grund: "akte.entscheidungen ne porte ni liste ni phrase" };
        return { statut: "PASS", lu };
      });

      // ---- r8 : sans rien cliquer, akte.audit-noch-nicht, aucune ligne verte
      await U.spiele("akte-r8", async () => {
        const a = L.audit;
        if (!a) return { statut: "FAIL", lu: { tuer }, grund: "akte.audit-schirm absent" };
        const lu = { tuer, audit_noch_nicht: a.nochNicht, audit_zeilen_present: a.zeilen, pastilles_vertes: a.gruen };
        if (!a.nochNicht) return { statut: "FAIL", lu, grund: "akte.audit-noch-nicht absent ou vide avant tout geste" };
        if (a.zeilen || a.gruen > 0) return { statut: "FAIL", lu, grund: `avant tout geste, l examen montre deja ${a.zeilen ? "akte.audit-zeilen" : ""} ${a.gruen} pastille(s) verte(s)` };
        return { statut: "PASS", lu };
      });

      // ---- r7 : a 375 px, une colonne, akte.aktionen en bas, deux gestes pleine largeur
      await U.spiele("akte-r7", async () => {
        const b = await breite(page, o, 375, 812);
        try {
          const mesure = () => evaluateGeduldig(page, () => {
            const q = (a) => document.querySelector(`[data-anker="${a}"]`);
            const s = q("akte.schirm");
            const gitter = s && s.querySelector(".akt-gitter");
            const spalten = gitter ? getComputedStyle(gitter).gridTemplateColumns.trim().split(/\s+/).filter(Boolean).length : null;
            const ak = q("akte.aktionen");
            if (!ak) return { aktionen: false, spalten };
            const cs = getComputedStyle(ak);
            const innen = ak.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            const knoepfe = [...ak.querySelectorAll(":scope > button")].map((x) => Math.round(x.getBoundingClientRect().width));
            const kinder = [...s.children];
            const letzteSek = kinder.map((x, i) => (x.classList.contains("akt-sek") ? i : -1)).filter((i) => i >= 0).pop();
            const panel = q("phasec.panel");
            return {
              aktionen: true, spalten, richtung: cs.flexDirection, innen: Math.round(innen), knoepfe,
              unten: kinder.indexOf(ak) > letzteSek,
              doc_h: document.documentElement.scrollWidth > window.innerWidth + 1,
              panel_h: panel ? panel.scrollWidth > panel.clientWidth + 1 : null,
              fenetre: [window.innerWidth, window.innerHeight],
            };
          });
          const m1 = await mesure();
          await o.attendre(500);
          const m2 = await mesure();
          const lu = { tuer, fenetre_concordante: b.ok, mesure1: m1, mesure2: m2 };
          if (JSON.stringify(m1) !== JSON.stringify(m2)) return { statut: "BLOCKED", lu, grund: "deux mesures a 375 px ne concordent pas (la mise en page bouge encore)" };
          if (!m2.aktionen) return { statut: "FAIL", lu, grund: "akte.aktionen absent a 375 px" };
          const fehler = [];
          if (m2.spalten !== 1) fehler.push(`la grille d identite a ${m2.spalten} colonne(s)`);
          if (!m2.unten) fehler.push("akte.aktionen n est pas apres la derniere section");
          if (m2.richtung !== "column") fehler.push(`akte.aktionen en ${m2.richtung}, pas en colonne`);
          if (m2.knoepfe.length !== 2 || m2.knoepfe.some((w) => w < m2.innen - 2)) fehler.push(`gestes de ${m2.knoepfe.join(" / ")} px pour ${m2.innen} px de large`);
          if (m2.doc_h || m2.panel_h) fehler.push("defilement horizontal (page ou panneau)");
          if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
          return { statut: "PASS", lu };
        } finally {
          await breite(page, o, 1280, 900);
        }
      });

      // ---- r9 : la probe : SIX lignes, chacune sa pastille, le non evalue nomme sa source
      let probeZeilen = null;
      await U.spiele("akte-r9", async () => {
        const k = await klick(page, '[data-anker="akte.audit-probe-starten"]');
        if (!k.ok) return { statut: "FAIL", lu: { tuer, clic: k }, grund: `akte.audit-probe-starten : ${k.grund}` };
        const w = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="akte.audit-zeilen"]') || !!document.querySelector('[data-anker="akte.fehler"]') }), null, { sekunden: 20 });
        const r = await evaluateGeduldig(page, () => {
          const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
          const tab = document.querySelector('[data-anker="akte.audit-zeilen"]');
          const zeilen = tab ? [...tab.querySelectorAll("tbody tr")].map((tr) => {
            const tds = [...tr.children];
            const chip = tr.querySelector(".wchip");
            const kl = chip ? ["green", "amber", "slate"].find((c) => chip.classList.contains(c)) || String(chip.className) : null;
            return { punkt: tr.getAttribute("data-punkt"), bezeichnung: T(tds[0]), klasse: kl, pastille: T(chip),
              ergebnis: T(tds[2]), nur_offen: !!(tds[2] && tds[2].querySelector(".akt-offen")) && tds[2].children.length === 1 };
          }) : null;
          return { zeilen, bilanz: T(document.querySelector('[data-anker="akte.audit-bilanz"]')), fehler: T(document.querySelector('[data-anker="akte.fehler"]')) || null };
        });
        probeZeilen = r.zeilen;
        const lu = { tuer, attente_s: w.s, clic: { dansFenetre: k.dansFenetre, atteint: k.atteint }, lignes: r.zeilen, bilanz: r.bilanz };
        if (r.fehler) return { statut: "FAIL", lu, grund: `akte.fehler apres le geste : ${r.fehler}` };
        if (!r.zeilen) return { statut: "FAIL", lu, grund: "akte.audit-zeilen n apparait pas apres le geste" };
        if (r.zeilen.length !== 6) return { statut: "FAIL", lu, grund: `akte.audit-zeilen porte ${r.zeilen.length} ligne(s), la recette en attend six` };
        const ohne = r.zeilen.filter((z) => !["green", "amber", "slate"].includes(z.klasse) || !z.pastille);
        if (ohne.length) return { statut: "FAIL", lu, grund: `ligne(s) sans pastille des trois etats : ${ohne.map((z) => z.punkt).join(", ")}` };
        const stumm = r.zeilen.filter((z) => z.klasse === "slate" && (!z.ergebnis || z.nur_offen));
        if (stumm.length) return { statut: "FAIL", lu, grund: `« nicht bewertet » sans nommer la source manquante : ${stumm.map((z) => z.punkt).join(", ")}` };
        return { statut: "PASS", lu: { ...lu, nicht_bewertet: r.zeilen.filter((z) => z.klasse === "slate").map((z) => z.punkt) } };
      });

      // ---- r10 : un point OUVERT et un point NON EVALUE ne portent pas le meme mot
      await U.spiele("akte-r10", async () => {
        const r = await evaluateGeduldig(page, () => {
          const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
          const ul = document.querySelector('[data-anker="akte.audit-maengel"]');
          if (!ul) return null;
          return [...ul.querySelectorAll(":scope > li")].map((li) => {
            const g = li.querySelector(".akt-e-grund");
            const erst = g && g.firstChild && g.firstChild.nodeType === 3 ? g.firstChild.textContent.trim() : T(g).split("·")[0].trim();
            return { art: li.classList.contains("akt-pflicht") ? "offen" : "nicht_bewertet", label: T(li.querySelector(".akt-e-label")), wort: erst, grund: T(g).slice(0, 160) };
          });
        });
        const lu = { tuer, maengel: r, lignes_de_la_probe: probeZeilen ? probeZeilen.map((z) => `${z.punkt}:${z.klasse}`) : null };
        if (!r) return { statut: "BLOCKED", lu, grund: "akte.audit-maengel absent : la probe ne porte aucun manque sur ce dossier (semis : une AKTE avec au moins un point ouvert ET un point non evalue)" };
        const wo = r.filter((x) => x.art === "offen").map((x) => x.wort);
        const wn = r.filter((x) => x.art === "nicht_bewertet").map((x) => x.wort);
        if (!wo.length || !wn.length) return { statut: "BLOCKED", lu, grund: `akte.audit-maengel ne porte qu une sorte de manque (${wo.length} ouvert(s), ${wn.length} non evalue(s)) : la comparaison des deux mots demande les deux (semis a decider)` };
        const commun = wo.filter((w) => wn.includes(w));
        if (commun.length || wo.some((w) => !w) || wn.some((w) => !w)) return { statut: "FAIL", lu, grund: `un point ouvert et un point non evalue portent le meme mot (« ${commun[0] || "vide"} »)` };
        return { statut: "PASS", lu: { ...lu, mot_ouvert: [...new Set(wo)], mot_non_evalue: [...new Set(wn)] } };
      });

      // ---- r11 : le Nachweis-Paket : pieces, lacunes, « nicht vollständig », la phrase, et le fichier
      await U.spiele("akte-r11", async () => {
        let cdp = null;
        try {
          cdp = typeof page.createCDPSession === "function" ? await page.createCDPSession() : await page.target().createCDPSession();
          await cdp.send("Browser.setDownloadBehavior", { behavior: "deny" });
        } catch { cdp = null; }
        try {
          const haken = await evaluateGeduldig(page, () => {
            if (window.__u310Haken) { window.__u310Download = null; return { ok: true, schon: true }; }
            const merk = { blob: null };
            const orig = URL.createObjectURL.bind(URL);
            URL.createObjectURL = (b) => { if (b instanceof Blob) merk.blob = b; return orig(b); };
            const klickOrig = HTMLAnchorElement.prototype.click;
            HTMLAnchorElement.prototype.click = function () {
              if (this.download && String(this.href || "").indexOf("blob:") === 0) {
                window.__u310Download = { name: String(this.download), bytes: merk.blob ? merk.blob.size : null, type: merk.blob ? merk.blob.type : null };
              }
              return klickOrig.call(this);
            };
            window.__u310Haken = true;
            window.__u310Download = null;
            return { ok: true };
          });
          const k = await klick(page, '[data-anker="akte.audit-paket-vorbereiten"]');
          if (!k.ok) return { statut: "FAIL", lu: { tuer, clic: k }, grund: `akte.audit-paket-vorbereiten : ${k.grund}` };
          const w = await warte(page, () => {
            const st = document.querySelector('[data-anker="akte.audit-paket-stand"]');
            const f = document.querySelector('[data-anker="akte.fehler"]');
            return { ok: !!st || !!f };
          }, null, { sekunden: 90 });
          const r = await evaluateGeduldig(page, () => {
            const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
            const st = document.querySelector('[data-anker="akte.audit-paket-stand"]');
            const aus = document.querySelector('[data-anker="akte.audit-paket-aussage"]');
            const stand = st ? T(st).replace(T(aus), "").trim() : null;
            return { stand, zahlen: stand ? (stand.match(/\d+/g) || []).map(Number) : [], amber: st ? !!st.querySelector(".wchip.amber") : false,
              pastille: st ? T(st.querySelector(".wchip.amber")) : null, aussage: T(aus) || null,
              fehler: T(document.querySelector('[data-anker="akte.fehler"]')) || null, download: window.__u310Download || null };
          });
          const lu = { tuer, attente_s: w.s, crochet: haken, ...r };
          if (r.fehler) return { statut: "FAIL", lu, grund: `akte.fehler : ${r.fehler}` };
          if (!r.stand) return { statut: "FAIL", lu, grund: "akte.audit-paket-stand n apparait pas en 90 s" };
          const fehler = [];
          if (r.zahlen.length < 2) fehler.push(`le nombre de pieces et celui des lacunes ne se lisent pas (« ${r.stand} »)`);
          if (!r.amber || !r.pastille) fehler.push("pas de pastille ambre « nicht vollständig »");
          if (!r.aussage) fehler.push("akte.audit-paket-aussage vide ou absent");
          if (!r.download || !r.download.name || !r.download.bytes) fehler.push("aucun fichier n a ete rendu par la porte (Blob et lien download)");
          if (fehler.length) return { statut: "FAIL", lu, grund: fehler.join(" ; ") };
          return { statut: "PASS", lu };
        } finally {
          if (cdp) { try { await cdp.send("Browser.setDownloadBehavior", { behavior: "default" }); } catch { /* le navigateur dira */ } }
        }
      });

      // ---- r4 : le premier akte.dokument-oeffnen ouvre CE document
      await U.spiele("akte-r4", async () => {
        L = await akteLesen(page);
        if (!L.doks) return { statut: "FAIL", lu: { tuer }, grund: "akte.dokumente absent" };
        if (!L.doks.length) return { statut: "BLOCKED", lu: { tuer, hinweis: L.dok_hinweis }, grund: `l AKTE de ${BAUSTELLE} ne porte aucun document (« ${(L.dok_hinweis || []).join(" ")} ») ; semis : un document rattache a ce chantier ou a son numero d AKTE` };
        const vorher = L.doks[0];
        const k = await klick(page, '[data-anker="akte.dokument-oeffnen"]');
        if (!k.ok) return { statut: "FAIL", lu: { tuer, vorher, clic: k }, grund: `akte.dokument-oeffnen : ${k.grund}` };
        const w = await warte(page, () => {
          const T = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
          const kopf = document.querySelector('[data-anker="dokument.kopf"]');
          const leer = document.querySelector('[data-anker="phasec.leer"]');
          if (!kopf && !leer) return { ok: false };
          const meta = kopf ? [...kopf.querySelectorAll(".dka-meta > span")].map(T) : [];
          return { ok: true, kopf: !!kopf, leer: leer ? T(leer).slice(0, 200) : null,
            zustand: kopf ? T(kopf.querySelector('[data-testid="dka-zustand"]')) : null, meta,
            // .dka-meta : « Vorlage … », puis « Version N » (DokumentAnsicht.jsx).
            version: meta[1] ? (meta[1].match(/\d+/) || [""])[0] : "" };
        }, null, { sekunden: 40 });
        const lu = { tuer, document_de_l_akte: vorher, clic: { dansFenetre: k.dansFenetre, atteint: k.atteint }, dokument_kopf: w };
        if (!w.ok) return { statut: "FAIL", lu, grund: "ni dokument.kopf ni phasec.leer en 40 s apres le clic" };
        if (!w.kopf) return { statut: "FAIL", lu, grund: `la Dokument-Ansicht ne s ouvre pas : phasec.leer « ${w.leer} »` };
        if (w.zustand !== vorher.zustand || w.version !== vorher.version) {
          return { statut: "FAIL", lu, grund: `dokument.kopf (etat « ${w.zustand} », version ${w.version}) ne parle pas du document clique (etat « ${vorher.zustand} », version ${vorher.version})` };
        }
        return { statut: "PASS", lu };
      });

      // ---- r5 : revenir, akte.checkliste-oeffnen -> checkliste.schirm ; puis akte.kontrolle-vorbereiten -> kontrolle.schirm
      await U.spiele("akte-r5", async () => {
        const c = await checklisteOeffnen(page, o);
        const cklSchirm = c.ok ? await evaluateGeduldig(page, () => !!document.querySelector('[data-anker="checkliste.schirm"]')) : false;
        const k = await kontrolleOeffnen(page, o, { ueber: "akte" });
        const kvbSchirm = k.ok ? await evaluateGeduldig(page, () => !!document.querySelector('[data-anker="kontrolle.schirm"]')) : false;
        await voileZu(page, o);
        const lu = { tuer, checkliste: { ok: c.ok, schirm: cklSchirm, anr: c.anrGewaehlt || null, grund: c.grund || null },
          kontrolle: { ok: k.ok, schirm: kvbSchirm, grund: k.grund || null } };
        if (c.leer) return { statut: "BLOCKED", lu, grund: `la Checkliste rend phasec.leer (« ${c.leer} ») ; semis : une A-Nummer sur un jour de ${BAUSTELLE}` };
        if (!cklSchirm) return { statut: "FAIL", lu, grund: `checkliste.schirm n apparait pas depuis akte.checkliste-oeffnen : ${c.grund || "ancre absente"}` };
        if (k.leer) return { statut: "BLOCKED", lu, grund: `la Kontrolle rend phasec.leer (« ${k.leer} »)` };
        if (!kvbSchirm) return { statut: "FAIL", lu, grund: `kontrolle.schirm n apparait pas depuis akte.kontrolle-vorbereiten : ${k.grund || "ancre absente"}` };
        return { statut: "PASS", lu };
      });
    } finally {
      try { await page.setViewport({ width: 1280, height: 900 }); } catch { /* la page est partie */ }
      try { await voileZu(page, o); } catch { /* idem */ }
      U.rest("la sonde s est arretee avant cette recette");
    }
  },
};
