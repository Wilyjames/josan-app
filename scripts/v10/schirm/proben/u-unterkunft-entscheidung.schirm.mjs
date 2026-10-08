// ============================================================
//  01.10.2026 — CLAUSE 310 · U-SONDES, GROUPE 4 : L'UNTERKUNFT-ENTSCHEIDUNG
//  (UNTERKUNFT > onglet « Entscheidung »).
//
//  Joue les deux recettes de l'écran `unterkunft-entscheidung` du registre et
//  rend un verdict par recette par `rezeptErgebnis` (./_u-beweis.mjs).
//
//  LU DANS LA SOURCE (01.10) :
//   · src/modules/unterkunft/components/UnterkunftBereich.jsx — la porte
//     `unterkunft.seg-entscheidung` ;
//   · src/modules/unterkunft/components/UnterkunftEntscheidung.jsx — un
//     squelette tant que règles et dossiers ne sont pas lus, puis
//     `unterkunft-entscheidung` ; chaque cas est un `article`
//     `unterkunft-entscheidung.fall` (toujours déplié : il n'y a rien à
//     « ouvrir ») ; `fall.entfernung` (km, minutes si connues, source
//     `.uke-quelle` : berechnet / geschätzt / unbekannt, bouton `fall.messen`
//     quand les km sont inconnus), `fall.fahrt` (montant + `.uke-formel`),
//     `fall.naechte`, `fall.ersparnis`, `fall.dringlichkeit` ; les sept
//     paramètres `unterkunft-entscheidung.parameter.<champ>` derrière un
//     bouton `.uke-param-auf` SANS ancre ; les choix
//     `fall.wahl.unterkunft|fahrt|offen` (et NON haus/lokal/fix comme le dit
//     le gabarit du registre) ; `fall.festhalten`, `fall.festgehalten`,
//     `fall.grund`, `fall.zuruecknehmen`, et `fall.zuordnen`, RENDU dès qu'une
//     décision est tenue, grisé avec son motif quand l'offre n'est pas une
//     maison de JOSAN.
//
//  LECTURE D'ABORD. `fall.messen` n'est pas pressé (il calcule une route par
//  un service hors de la maison). ue-r2 écrit, et défait dans le même tour :
//  une décision tenue puis REPRISE avec un motif (`entscheidungZuruecknehmen`),
//  deux fois (maison de JOSAN, puis offre externe), seulement sur un cas dont
//  le chantier ou la personne porte « U310 ». `fall.zuordnen` n'est JAMAIS
//  pressé (il écrit une Zuordnung).
//
//  Usage (l'intégratrice seule) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-UNTERKUNFT-ENTSCHEIDUNG.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-unterkunft-entscheidung
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";
import { wahlSetzen, wahlOptionen } from "./_josan-wahl.mjs";

const SCHIRM = "unterkunft-entscheidung";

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

const UE = '[data-anker="unterkunft-entscheidung"]';
const FALL = `${UE} [data-anker="unterkunft-entscheidung.fall"]`;
const MOTIF = "U310 Probe";

/** Les cas de la liste, tels que l'écran les écrit. */
const FAELLE_LESEN = (sel) => {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const knopf = (b) => (b ? { disabled: !!b.disabled, title: b.getAttribute("title") || "" } : null);
  return [...document.querySelectorAll(sel)].map((f, i) => {
    const A = (a) => f.querySelector(`[data-anker="unterkunft-entscheidung.fall.${a}"]`);
    const ent = A("entfernung");
    const fahrt = A("fahrt");
    return {
      i, wer: t(f.querySelector(".uke-fall-wer")), wo: t(f.querySelector(".uke-fall-wo")), stand: t(A("stand")),
      ancres: ["naechte", "fahrt", "ersparnis", "dringlichkeit", "entfernung"].filter((a) => !!A(a)),
      entfernung: t(ent && ent.querySelector("dd")), quelle: t(ent && ent.querySelector(".uke-quelle")), messen: !!A("messen"),
      fahrt_betrag: t(fahrt && fahrt.querySelector(".num")), fahrt_formel: t(fahrt && fahrt.querySelector(".uke-formel")),
      naechte: t(A("naechte") && A("naechte").querySelector("dd")), ersparnis: t(A("ersparnis") && A("ersparnis").querySelector("dd")),
      dringlichkeit: t(A("dringlichkeit") && A("dringlichkeit").querySelector("dd")),
      unterkunft_hinweise: A("unterkunft") ? [...A("unterkunft").querySelectorAll(".hint")].map(t) : [],
      festgehalten: A("festgehalten") ? t(A("festgehalten")) : null,
      wahl: [...f.querySelectorAll('[data-anker^="unterkunft-entscheidung.fall.wahl."]')].map((b) => ({ a: b.getAttribute("data-anker"), an: b.getAttribute("aria-pressed") === "true" })),
      festhalten: knopf(A("festhalten")), zuordnen: knopf(A("zuordnen")), zuruecknehmen: knopf(A("zuruecknehmen")),
      haeuser: (() => { const h = A("angebot.haus"); const s = h && h.querySelector("select"); if (s) return [...s.options].map((o) => o.value).filter(Boolean); return h && h.querySelector(".jw-knopf") ? "JW" : null; })(),
      fehler: A("fehler") ? t(A("fehler")) : null,
    };
  });
};

async function entscheidungOeffnen(page, o) {
  const nav = await zuView(page, o, "unterkunft");
  if (!nav.ok) return nav;
  const tor = await ankerDa(page, '[data-anker="unterkunft.seg-entscheidung"]', 40000);
  if (!tor.ok) return { ok: false, grund: "la porte unterkunft.seg-entscheidung n est pas rendue en 40 s" };
  const k = await klick(page, '[data-anker="unterkunft.seg-entscheidung"]');
  if (!k.ok) return { ok: false, grund: `unterkunft.seg-entscheidung : ${k.grund}` };
  const da = await ankerDa(page, UE, 40000);
  return da.ok ? { ok: true } : { ok: false, grund: "unterkunft-entscheidung absent 40 s après la porte (squelette encore là ?)" };
}

/** L'index courant du cas U310 (la liste se re-rend après chaque geste). */
const u310Index = (page) => page.evaluate((sel) => [...document.querySelectorAll(sel)].findIndex((f) => {
  const k = f.querySelector(".uke-fall-kopf");
  return f.dataset.u310 === "1" || /U310/.test(k ? k.textContent || "" : "");
}), FALL);

/** Un champ patient (GeduldigesFeld) : focus et valeur, PUIS sortie du champ
 *  dans un second appel (le commit lit l'état du rendu suivant). */
async function feld(page, i, anker, wert) {
  const s = await evaluateGeduldig(page, (sel, idx, a, w) => {
    const f = document.querySelectorAll(sel)[idx];
    const el = f && f.querySelector(`[data-anker="unterkunft-entscheidung.fall.${a}"] input, [data-anker="unterkunft-entscheidung.fall.${a}"] textarea`);
    if (!el) return { ok: false, grund: `champ fall.${a} absent` };
    el.scrollIntoView({ block: "center", behavior: "instant" });
    el.focus();
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, "value").set.call(el, w);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  }, FALL, i, anker, wert);
  if (!s.ok) return s;
  await schlaf(150);
  await evaluateGeduldig(page, (sel, idx, a) => {
    const f = document.querySelectorAll(sel)[idx];
    const el = f && f.querySelector(`[data-anker="unterkunft-entscheidung.fall.${a}"] input, [data-anker="unterkunft-entscheidung.fall.${a}"] textarea`);
    if (el) el.blur();
  }, FALL, i, anker);
  await schlaf(250);
  return { ok: true };
}

async function imFall(page, i, anker) {
  return evaluateGeduldig(page, (sel, idx, a) => {
    const f = document.querySelectorAll(sel)[idx];
    const b = f && f.querySelector(`[data-anker="unterkunft-entscheidung.fall.${a}"]`);
    if (!b) return { ok: false, grund: `fall.${a} absent` };
    if (b.disabled) return { ok: false, grund: `fall.${a} désactivé — « ${b.getAttribute("title") || ""} »` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true };
  }, FALL, i, anker);
}

/** Tient une décision « unterkunft » sur le cas U310, maison `haus` ("" = offre externe). */
async function festhalten(page, haus) {
  let i = await u310Index(page);
  if (i < 0) return { ok: false, grund: "le cas U310 a disparu de la liste" };
  const w = await imFall(page, i, "wahl.unterkunft");
  if (!w.ok) return w;
  await schlaf(250);
  let h = await evaluateGeduldig(page, (sel, idx, v) => {
    const f = document.querySelectorAll(sel)[idx];
    const s = f && f.querySelector('[data-anker="unterkunft-entscheidung.fall.angebot.haus"] select');
    if (!s) return false;
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, v);
    s.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, FALL, i, haus);
  if (!h) {
    // Lot H2 : le choix de maison est une JosanWahl (clause 459) : « externes Angebot » est la premiere
    // option, une maison de JOSAN se choisit par son nom.
    await evaluateGeduldig(page, (sel, idx) => { document.querySelectorAll("[data-h2-fall]").forEach((x) => x.removeAttribute("data-h2-fall")); const f = document.querySelectorAll(sel)[idx]; if (f) f.setAttribute("data-h2-fall", "1"); return !!f; }, FALL, i);
    const g = await wahlSetzen(page, '[data-h2-fall="1"] [data-anker="unterkunft-entscheidung.fall.angebot.haus"]', haus === "" ? 0 : haus);
    h = !!g.ok;
  }
  if (!h) return { ok: false, grund: "le choix de maison (fall.angebot.haus) est absent" };
  await schlaf(300);
  i = await u310Index(page);
  for (const [a, v] of [["angebot.name", `${MOTIF} Angebot`], ["angebot.quelle", MOTIF], ["angebot.preis", "50"], ["fahrt-grund", `${MOTIF} Grund`]]) {
    if (haus && (a === "angebot.name" || a === "angebot.quelle")) continue;
    const r = await feld(page, i, a, v);
    if (!r.ok) return r;
  }
  i = await u310Index(page);
  const offen = await warten(page, (sel, idx) => { const f = document.querySelectorAll(sel)[idx]; const b = f && f.querySelector('[data-anker="unterkunft-entscheidung.fall.festhalten"]'); return !!(b && !b.disabled); }, [FALL, i], 8000);
  if (!offen.ok) {
    const st = (await evaluateGeduldig(page, FAELLE_LESEN, FALL))[i];
    return { ok: false, grund: `fall.festhalten reste grisé : « ${st && st.festhalten ? st.festhalten.title : "?"} »` };
  }
  const k = await imFall(page, i, "festhalten");
  if (!k.ok) return k;
  const fest = await warten(page, (sel) => [...document.querySelectorAll(sel)].some((f) => (f.dataset.u310 === "1" || /U310/.test((f.querySelector(".uke-fall-kopf") || {}).textContent || "")) && f.querySelector('[data-anker="unterkunft-entscheidung.fall.festgehalten"]')), [FALL], 20000);
  return fest.ok ? { ok: true } : { ok: false, grund: "la décision n apparaît pas (fall.festgehalten) 20 s après fall.festhalten" };
}

/** Reprend la décision tenue sur le cas U310 : d'abord SANS motif (lu), puis avec. */
async function zuruecknehmen(page) {
  let i = await u310Index(page);
  const vor = (await evaluateGeduldig(page, FAELLE_LESEN, FALL))[i];
  // ARBITRAGE DE LA COORDINATION (lot H3, 08.10.2026) : « un refus exige son motif, et un bouton grisé ne dit
  // rien ». fall.zuruecknehmen reste ACTIF sans motif ; le clic REFUSE et le dit par fall.fehler, la décision reste tenue.
  const ohne = vor && vor.zuruecknehmen ? { ...vor.zuruecknehmen } : null;
  if (ohne && !ohne.disabled) {
    await imFall(page, i, "zuruecknehmen");
    await schlaf(900);
    i = await u310Index(page);
    const nach = (await evaluateGeduldig(page, FAELLE_LESEN, FALL))[i];
    ohne.refus = nach ? nach.fehler : null;
    ohne.toujours_tenue = !!(nach && nach.festgehalten);
  }
  const g = await feld(page, i, "grund", `${MOTIF} Rücknahme`);
  if (!g.ok) return { ok: false, ohne, grund: g.grund };
  i = await u310Index(page);
  const offen = await warten(page, (sel, idx) => { const f = document.querySelectorAll(sel)[idx]; const b = f && f.querySelector('[data-anker="unterkunft-entscheidung.fall.zuruecknehmen"]'); return !!(b && !b.disabled); }, [FALL, i], 8000);
  if (!offen.ok) return { ok: false, ohne, grund: "avec un motif, fall.zuruecknehmen reste grisé" };
  const k = await imFall(page, i, "zuruecknehmen");
  if (!k.ok) return { ok: false, ohne, grund: k.grund };
  const weg = await warten(page, (sel) => [...document.querySelectorAll(sel)].some((f) => (f.dataset.u310 === "1" || /U310/.test((f.querySelector(".uke-fall-kopf") || {}).textContent || "")) && !f.querySelector('[data-anker="unterkunft-entscheidung.fall.festgehalten"]')), [FALL], 20000);
  return weg.ok ? { ok: true, ohne } : { ok: false, ohne, grund: "la décision U310 est encore tenue 20 s après fall.zuruecknehmen" };
}

const BUCHUNG_HOSTS = /booking|airbnb|expedia|hrs\.|trivago|hotels?\.com|agoda/i;

export const probe = {
  nom: "u-unterkunft-entscheidung",
  braucht: "sitzung",
  origine: "clause 310 — les deux recettes de l'écran unterkunft-entscheidung (registre schirme-nach-abbildung.json), jouées sous UNTERKUNFT > Entscheidung du staging VT2609",
  joue: async (page, o) => {
    const gespielt = new Set();
    const a = await ankommen(page, o);
    if (!a.ok) { restBlockiert(o, gespielt, a.grund); return; }
    const auf = await entscheidungOeffnen(page, o);
    if (!auf.ok) { restBlockiert(o, gespielt, `Unterkunft-Entscheidung non atteinte : ${auf.grund}`); return; }

    // ---------------------------------------------------------------
    //  ue-r1 · un cas montre sa formule, sa source, son économie et son urgence
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "ue-r1", async () => {
      const faelle = await evaluateGeduldig(page, FAELLE_LESEN, FALL);
      if (!faelle.length) {
        const leer = await page.evaluate(() => !!document.querySelector('[data-anker="unterkunft-entscheidung.leer"]'));
        return { statut: "BLOCKED", grund: leer ? "unterkunft-entscheidung.leer : aucun Einsatz planifié à examiner ; semer un Kasten U310 éloigné (> seuil km) sur plusieurs jours consécutifs" : "aucun cas lu dans unterkunft-entscheidung.liste" };
      }
      // Les paramètres : le bouton qui les déplie n'a pas d'ancre (constat).
      const pk = await klick(page, `[data-anker="unterkunft-entscheidung.parameter"] > button.uke-param-auf`);
      const pl = pk.ok ? await warten(page, () => document.querySelectorAll('[data-anker^="unterkunft-entscheidung.parameter."]').length > 0, [], 5000) : { ok: false };
      const parameter = pl.ok ? await page.evaluate(() => [...document.querySelectorAll('li[data-anker^="unterkunft-entscheidung.parameter."]')].map((li) => ({
        feld: li.getAttribute("data-anker").replace("unterkunft-entscheidung.parameter.", ""),
        wert: ((li.querySelector(".uke-param-wert") || {}).textContent || "").replace(/\s+/g, " ").trim(),
        marke: (li.querySelector(".wchip") || {}).className || "", marke_texte: ((li.querySelector(".wchip") || {}).textContent || "").trim(),
      }))) : null;
      const mitBetrag = faelle.find((f) => /€/.test(f.fahrt_betrag)) || faelle[0];
      const lu = { cas_lus: faelle.length, cas: { wer: mitBetrag.wer, wo: mitBetrag.wo, ancres: mitBetrag.ancres, entfernung: mitBetrag.entfernung, quelle: mitBetrag.quelle,
        fahrt: `${mitBetrag.fahrt_betrag} · ${mitBetrag.fahrt_formel}`, naechte: mitBetrag.naechte, ersparnis: mitBetrag.ersparnis, dringlichkeit: mitBetrag.dringlichkeit },
        avec_bouton_messen: faelle.filter((f) => f.messen).map((f) => ({ wo: f.wo, quelle: f.quelle })).slice(0, 5),
        parametres: parameter || (pk.ok ? "la liste des paramètres ne s est pas dépliée" : `bouton .uke-param-auf : ${pk.grund}`) };
      const maengel = [];
      const fehlend = ["naechte", "fahrt", "ersparnis", "dringlichkeit", "entfernung"].filter((x) => !mitBetrag.ancres.includes(x));
      if (fehlend.length) maengel.push(`le cas ne rend pas fall.${fehlend.join(", fall.")}`);
      if (/€/.test(mitBetrag.fahrt_betrag) && !/\d{1,3}(\.\d{3})*,\d{2}\s*€/.test(mitBetrag.fahrt_betrag)) maengel.push(`le montant des trajets n est pas au format de la maison : « ${mitBetrag.fahrt_betrag} »`);
      if (a.deutsch && faelle.some((f) => f.messen && f.quelle === "berechnet")) maengel.push("un cas dit « berechnet » alors que sa distance est encore à mesurer (fall.messen présent)");
      const kmOhneMin = faelle.filter((f) => /\d+\s*km/.test(f.entfernung) && !/\d+\s*min/.test(f.entfernung));
      if (a.deutsch && kmOhneMin.length && kmOhneMin.every((f) => !/unbekannt/.test(f.entfernung.replace(f.quelle, "")))) {
        maengel.push(`sur ${kmOhneMin.length} cas aux km connus et à la durée inconnue, fall.entfernung ne dit RIEN de la durée (ni minutes ni « unbekannt ») : la source n écrit les minutes que si elles sont connues (UnterkunftEntscheidung.jsx l. 643-646) — constat du registre ou de l écran`);
      }
      if (parameter) {
        if (parameter.some((p) => !p.marke)) maengel.push("un paramètre ne porte pas de marque (confirmé / proposé)");
        const max = parameter.find((p) => p.feld === "maxProNachtEuro");
        if (max && /\d+[.,]\d{2}\s*€|€\s*\d/.test(max.wert) && !/green/.test(max.marke)) maengel.push(`un plafond par nuit est affiché (« ${max.wert} ») sans être confirmé par JOSAN`);
      }
      if (maengel.length) return { statut: "FAIL", lu, grund: maengel.join(" ; ") };
      if (!parameter) return { statut: "BLOCKED", lu, grund: "les paramètres n ont pas pu être dépliés (bouton .uke-param-auf, sans ancre)" };
      return { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  ue-r2 · rien ne se réserve seul : tenir, reprendre avec motif ; l'offre externe ne fabrique pas de maison
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "ue-r2", async () => {
      const faelle = await evaluateGeduldig(page, FAELLE_LESEN, FALL);
      const lu = {};
      const frei = faelle.find((f) => !f.festgehalten && f.festhalten) || null;
      if (frei) {
        lu.sans_choix = frei.festhalten;
        if (!frei.festhalten.disabled || !frei.festhalten.title) return { statut: "FAIL", lu, grund: `sans choix, fall.festhalten rend ${JSON.stringify(frei.festhalten)} (attendu : grisé avec motif)` };
      }
      // Lot H2 : dans le monde jetable (démo locale), le premier cas sans décision devient le cas joué ;
      // il est marqué dans le DOM (data-u310) pour que la sonde le retrouve après chaque rendu.
      if (process.env.JOSAN_U310_JETABLE === "1") await page.evaluate((sel) => { const f = [...document.querySelectorAll(sel)].find((x) => !x.querySelector('[data-anker="unterkunft-entscheidung.fall.festgehalten"]')); if (f) f.dataset.u310 = "1"; }, FALL);
      const i0 = await u310Index(page);
      if (i0 < 0) return { statut: "BLOCKED", lu, grund: "aucun cas U310 (chantier ou personne « U310 ») dans la liste : semer un Kasten U310 éloigné sur plusieurs jours consécutifs avec une personne, et une maison de JOSAN (Unterkunft U310) pour la moitié « Zuordnung »" };
      const c0 = faelle[i0];
      if (c0.festgehalten) return { statut: "BLOCKED", lu: { ...lu, cas: c0.wo, deja: c0.festgehalten }, grund: "le cas U310 porte déjà une décision tenue (reste d un tour précédent ?) : la reprendre à la main (fall.grund puis fall.zuruecknehmen) avant de rejouer" };
      const netz = [];
      const hoer = (req) => { try { const h = new URL(req.url()).host; if (BUCHUNG_HOSTS.test(h)) netz.push(h); } catch { /* url illisible */ } };
      page.on("request", hoer);
      try {
        const maengel = [];
        // 1. Une maison de JOSAN (si la liste en offre une).
        let hl = c0.haeuser;
        if (hl === "JW") {
          await page.evaluate((sel, idx) => { document.querySelectorAll("[data-h2-fall]").forEach((x) => x.removeAttribute("data-h2-fall")); const f = document.querySelectorAll(sel)[idx]; if (f) f.setAttribute("data-h2-fall", "1"); }, FALL, i0);
          const o = await wahlOptionen(page, '[data-h2-fall="1"] [data-anker="unterkunft-entscheidung.fall.angebot.haus"]');
          hl = (o || []).slice(1).map((x) => x.text).filter(Boolean);
        }
        const haus = (Array.isArray(hl) ? hl : [])[0] || "";
        lu.maison = haus || "aucune maison de JOSAN proposée";
        if (haus) {
          const f1 = await festhalten(page, haus);
          if (!f1.ok) return { statut: "FAIL", lu, grund: `décision avec une maison de JOSAN : ${f1.grund}` };
          const s1 = (await evaluateGeduldig(page, FAELLE_LESEN, FALL))[await u310Index(page)];
          lu.tenue_maison = { festgehalten: s1.festgehalten, zuordnen: s1.zuordnen };
          if (!s1.zuordnen || s1.zuordnen.disabled) maengel.push(`avec une maison de JOSAN, fall.zuordnen n est pas offert (${JSON.stringify(s1.zuordnen)})`);
          const z1 = await zuruecknehmen(page);
          lu.reprise_maison = z1;
          if (!z1.ok) return { statut: "FAIL", lu, grund: `la décision U310 (maison) n a pas pu être reprise : ${z1.grund} — la reprendre à la main` };
        }
        // 2. Une offre externe.
        const f2 = await festhalten(page, "");
        if (!f2.ok) return { statut: "FAIL", lu, grund: `décision avec une offre externe : ${f2.grund}` };
        const s2 = (await evaluateGeduldig(page, FAELLE_LESEN, FALL))[await u310Index(page)];
        lu.tenue_externe = { festgehalten: s2.festgehalten, zuordnen: s2.zuordnen, zuruecknehmen_sans_motif: s2.zuruecknehmen };
        const z2 = await zuruecknehmen(page);
        lu.reprise_externe = z2;
        if (!z2.ok) return { statut: "FAIL", lu, grund: `la décision U310 (offre externe) n a pas pu être reprise : ${z2.grund} — la reprendre à la main` };
        lu.reservations_externes = netz;
        const ft = s2.festgehalten || "";
        if (!ft.includes(`${MOTIF} Angebot`)) maengel.push(`fall.festgehalten ne nomme pas l offre choisie : « ${ft} »`);
        if (a.deutsch && !/entschieden von \S/.test(ft)) maengel.push("fall.festgehalten ne nomme pas l acteur (« entschieden von … »)");
        if (a.deutsch && !/Buchung: unbekannt|Buchung: nicht erfolgt/.test(ft)) maengel.push(`la décision tenue se dit réservée : « ${ft} »`);
        if (netz.length) maengel.push(`des requêtes sont parties vers des sites de réservation : ${JSON.stringify(netz)}`);
        const ohne = z2.ohne;
        if (!ohne || ohne.disabled || !/Grund/.test(ohne.refus || "") || !ohne.toujours_tenue) maengel.push(`sans motif, fall.zuruecknehmen rend ${JSON.stringify(ohne)} (attendu : actif ; le clic refuse avec sa phrase dans fall.fehler et la décision reste tenue)`);
        if (s2.zuordnen && !s2.zuordnen.disabled) maengel.push("pour une offre externe, fall.zuordnen est ACTIF");
        if (s2.zuordnen && s2.zuordnen.disabled && !s2.zuordnen.title) maengel.push("pour une offre externe, fall.zuordnen est grisé sans motif");
        if (maengel.length) return { statut: "FAIL", lu, grund: maengel.join(" ; ") };
        lu.note_registre = "pour une offre externe, fall.zuordnen est RENDU grisé avec son motif (règle S38), et non absent comme le dit la recette";
        if (!haus) return { statut: "BLOCKED", lu, grund: "l offre externe et la reprise sont lues ; aucune maison de JOSAN n est proposée au cas U310 : la moitié « fall.zuordnen pour une maison de JOSAN » n a pas d objet (semer une Unterkunft U310)" };
        return { statut: "PASS", lu };
      } finally {
        page.off("request", hoer);
      }
    });

    restBlockiert(o, gespielt, "recette non jouée par la sonde (identifiant ajouté au registre après l écriture de la sonde ?)");
  },
};
