// ============================================================
//  01.10.2026 — CLAUSE 310 · U-SONDES, GROUPE 4 : WIRTSCHAFT
//  (STATISTIK > « Wirtschaft », vue `defizit`).
//
//  Joue les trois recettes de l'écran `wirtschaft` du registre et rend un
//  verdict par recette par `rezeptErgebnis` (./_u-beweis.mjs).
//
//  LU DANS LA SOURCE (src/modules/statistik/components/Wirtschaft.jsx, 01.10) :
//  `wirtschaft.baustelle-wahl` (un select dont la valeur est le NOM de la
//  Baustelle), `wirtschaft.vollstaendigkeit` rendu AVANT `wirtschaft.urteil`
//  (qui porte `data-urteil`), `wirtschaft.luecke` et son `data-luecke-art`
//  (« rechnung_fehlt » pour une facture qui manque, src/modules/statistik/
//  wirtschaft.js l. 1246), les trois cartes `wirtschaft.erloes.fakturiert|
//  eingegangen|erbracht`, `wirtschaft.beitrag` et son `data-beitrag-art`
//  (« hypothese » pour l'écart à la médiane), `wirtschaft.beitrag.vorschlagen`
//  (remplit le formulaire, n'écrit rien), `wirtschaft.befund.ursache` (classe
//  `wis-art-hypothese|bestaetigt`), `wirtschaft.befund.anlegen` (désactivé
//  avec son motif tant que `befundFehler` refuse), le simulateur
//  (`wirtschaft.simulator.*`, calcul local `szenarioRechnen`).
//
//  LECTURE SEULE. Le seul acte qui écrirait est `wirtschaft.befund.anlegen`
//  (un Befund, sa tâche, sa cloche) : il n'est JAMAIS pressé ; la troisième
//  ligne de wi-r2 (la cloche du seul propriétaire) se lit d'ailleurs sous un
//  autre profil que le master. Le simulateur est joué en relevant les
//  requêtes réseau qui ne sont pas des lectures pendant le geste.
//
//  Usage (l'intégratrice seule) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-WIRTSCHAFT.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-wirtschaft
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";
import { wahlSetzen, wahlOptionen } from "./_josan-wahl.mjs";

const SCHIRM = "wirtschaft";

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

const WI = '[data-anker="wirtschaft.schirm"]';

// Lot H2 : wirtschaft.baustelle-wahl est une JosanWahl (clause 459) ; ses options se lisent feuille ouverte.
const wiLesen = async (page) => {
  const st = await evaluateGeduldig(page, WI_LESEN, WI);
  if (st && st.schirm && st.optionen === null) {
    const o = await wahlOptionen(page, '[data-anker="wirtschaft.schirm"] [data-anker="wirtschaft.baustelle-wahl"]');
    st.optionen = (o || []).map((x) => x.text).filter(Boolean);
  }
  return st;
};
const WI_LESEN = (sel) => {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const s = document.querySelector(sel);
  if (!s) {
    return { schirm: false, ungelesen: !!document.querySelector('[data-anker="wirtschaft.ungelesen"]'), leer: !!document.querySelector('[data-anker="wirtschaft.leer"]') };
  }
  const A = (a) => s.querySelector(`[data-anker="${a}"]`);
  const w = A("wirtschaft.baustelle-wahl");
  const v = A("wirtschaft.vollstaendigkeit");
  const u = A("wirtschaft.urteil");
  const an = A("wirtschaft.befund.anlegen");
  const ur = A("wirtschaft.befund.ursache");
  const art = ur ? ur.querySelector(".wis-art") : null;
  return {
    schirm: true,
    baustelle: !w ? null : w.tagName === "SELECT" ? w.value : ((w.querySelector(".jw-wert") && w.querySelector(".jw-wert").classList.contains("jw-leer")) ? "" : t(w.querySelector(".jw-wert"))),
    optionen: !w ? [] : w.tagName === "SELECT" ? [...w.options].map((o) => o.value) : null,
    voll: t(v), voll_y: v ? Math.round(v.getBoundingClientRect().top) : null,
    urteil: u ? u.getAttribute("data-urteil") : null, urteil_t: t(u), urteil_y: u ? Math.round(u.getBoundingClientRect().top) : null,
    voll_vor_urteil: !!(v && u && (v.compareDocumentPosition(u) & Node.DOCUMENT_POSITION_FOLLOWING)),
    luecken: [...s.querySelectorAll('[data-anker="wirtschaft.luecke"]')].map((l) => ({ art: l.getAttribute("data-luecke-art"), t: t(l) })),
    erloes: ["fakturiert", "eingegangen", "erbracht"].map((k) => { const e = A(`wirtschaft.erloes.${k}`); return { k, da: !!e, t: t(e).slice(0, 140) }; }),
    beitraege: [...s.querySelectorAll('[data-anker="wirtschaft.beitrag"]')].map((b) => ({ art: b.getAttribute("data-beitrag-art"), t: t(b).slice(0, 160), vorschlagen: !!b.querySelector('[data-anker="wirtschaft.beitrag.vorschlagen"]') })),
    anlegen: an ? { disabled: !!an.disabled, title: an.getAttribute("title") || "" } : null,
    ursache: ur ? { klasse: art ? art.className : "", t: t(ur) } : null,
    titel_formulaire: (() => { const i = A("wirtschaft.befund.form"); const x = i ? i.querySelector('input[data-anker="wirtschaft.befund.titel"]') : null; return x ? x.value : null; })(),
  };
};

async function wirtschaftOeffnen(page, o) {
  const nav = await zuView(page, o, "defizit");
  if (!nav.ok) return nav;
  const da = await warten(page, () => !!(document.querySelector('[data-anker="wirtschaft.schirm"]') || document.querySelector('[data-anker="wirtschaft.ungelesen"]')), [], 40000);
  if (!da.ok) return { ok: false, grund: "ni wirtschaft.schirm ni wirtschaft.ungelesen en 40 s sous statistik.wirtschaft" };
  const st = await wiLesen(page);
  if (!st.schirm) return { ok: false, grund: st.ungelesen ? "l écran dit « nicht gemessen » (wirtschaft.ungelesen : la Rentabilität n est pas construite)" : "wirtschaft.schirm absent" };
  return { ok: true, stand: st };
}

async function baustelleWaehlen(page, name) {
  const s = await wahlSetzen(page, '[data-anker="wirtschaft.schirm"] [data-anker="wirtschaft.baustelle-wahl"]', name);
  if (!s.ok) return s;
  const w = await warten(page, (sel, n) => { const x = document.querySelector(`${sel} [data-anker="wirtschaft.baustelle-wahl"]`); if (!x) return false; const v = x.tagName === "SELECT" ? x.value : (x.querySelector(".jw-wert") || x).textContent.trim(); return v === n; }, [WI, name], 5000);
  await schlaf(300);
  return w.ok ? { ok: true, stand: await wiLesen(page) } : { ok: false, grund: `la Baustelle « ${name} » ne se choisit pas` };
}

/** Les requêtes qui pourraient écrire (tout ce qui n'est pas GET/HEAD/OPTIONS) ;
 *  l'appelant juge. */
function netzHoeren(page) {
  const liste = [];
  const hoer = (req) => {
    const m = req.method();
    if (m === "GET" || m === "HEAD" || m === "OPTIONS") return;
    const u = req.url().replace(/\?.*$/, "");
    if (/\.(js|css|png|svg|woff2?)$/.test(u)) return;
    liste.push(`${m} ${u.replace(/^https?:\/\/[^/]+/, "")}`);
  };
  page.on("request", hoer);
  return { liste, stop: () => page.off("request", hoer) };
}
const SCHREIBVERDACHT = (x) => /^(PATCH|PUT|DELETE) /.test(x)
  || (/^POST /.test(x) && /\/rest\/v1\//.test(x) && !/\/rest\/v1\/rpc\//.test(x))
  || (/^POST /.test(x) && /\/rpc\/[^/]*(setzen|schreib|ablegen|speicher|upsert|insert|_set|set_|put|write|log|spur|ereignis)/i.test(x));

export const probe = {
  nom: "u-wirtschaft",
  braucht: "sitzung",
  origine: "clause 310 — les trois recettes de l'écran wirtschaft (registre schirme-nach-abbildung.json), lues sous STATISTIK > Wirtschaft du staging VT2609",
  joue: async (page, o) => {
    const gespielt = new Set();
    const a = await ankommen(page, o);
    if (!a.ok) { restBlockiert(o, gespielt, a.grund); return; }
    const w = await wirtschaftOeffnen(page, o);
    if (!w.ok) { restBlockiert(o, gespielt, `Wirtschaft non atteint : ${w.grund}`); return; }
    const anfang = w.stand.baustelle;
    let gefunden = null;

    // ---------------------------------------------------------------
    //  wi-r1 · la complétude se lit AVANT le verdict
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "wi-r1", async () => {
      const optionen = w.stand.optionen.slice(0, 60);
      let ersatz = null;
      const gesehen = [];
      for (const name of optionen) {
        const r = name === anfang ? { ok: true, stand: await wiLesen(page) } : await baustelleWaehlen(page, name);
        if (!r.ok) continue;
        const st = r.stand;
        const fehlt = st.luecken.some((l) => l.art === "rechnung_fehlt");
        gesehen.push(`${name} : ${st.urteil}${fehlt ? " · rechnung_fehlt" : ""}`);
        if (fehlt && ["defizit_vermutet", "defizit_bestaetigt"].includes(st.urteil)) { gefunden = st; break; }
        if (fehlt && !ersatz) ersatz = st;
      }
      const st = gefunden || ersatz;
      if (!st) return { statut: "BLOCKED", lu: { baustellen_lues: gesehen.slice(0, 15) }, grund: "aucune Baustelle de la Rentabilität ne porte une lacune « rechnung_fehlt » : semer, sur un Kasten U310 d un mois passé, une Leistung erbracht sans facture au Rechnungsregister" };
      if (!gefunden) gefunden = st;
      if (st.baustelle !== (await wiLesen(page)).baustelle) await baustelleWaehlen(page, st.baustelle);
      const lu = { baustelle: st.baustelle, vollstaendigkeit: st.voll, urteil: st.urteil, urteil_texte: st.urteil_t,
        positions: { vollstaendigkeit_y: st.voll_y, urteil_y: st.urteil_y, ordre_dom: st.voll_vor_urteil },
        luecken: st.luecken, erloes: st.erloes, baustellen_lues: gesehen.slice(0, 10) };
      const maengel = [];
      if (!st.voll_vor_urteil || (st.voll_y != null && st.urteil_y != null && st.voll_y > st.urteil_y)) maengel.push("wirtschaft.vollstaendigkeit n est pas rendu plus haut que wirtschaft.urteil");
      if (st.urteil === "defizit_bestaetigt") maengel.push("sur une base trouée (facture manquante), wirtschaft.urteil porte data-urteil=\"defizit_bestaetigt\"");
      if (st.luecken.some((l) => !l.art)) maengel.push("une wirtschaft.luecke ne porte pas sa nature (data-luecke-art vide)");
      if (st.erloes.some((e) => !e.da)) maengel.push(`les trois niveaux d Erlös ne sont pas tous rendus : ${JSON.stringify(st.erloes.map((e) => `${e.k}:${e.da}`))}`);
      if (maengel.length) return { statut: "FAIL", lu, grund: maengel.join(" ; ") };
      if (st.urteil !== "defizit_vermutet") {
        return { statut: "BLOCKED", lu, grund: `la seule Baustelle à facture manquante a un verdict « ${st.urteil} » (résultat non négatif) : le mot « defizit_vermutet » n a pas d objet ; semer une Baustelle U310 à facture manquante et coûts supérieurs à l Erlös` };
      }
      return { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  wi-r2 · « Befund anlegen » refuse en le disant ; une corrélation n'est pas une cause
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "wi-r2", async () => {
      let st = await wiLesen(page);
      const lu = { baustelle: st.baustelle, anlegen_formulaire_vide: st.anlegen };
      if (!st.anlegen) return { statut: "FAIL", lu, grund: "wirtschaft.befund.anlegen est absent" };
      if (!st.anlegen.disabled || !st.anlegen.title) {
        return { statut: "FAIL", lu, grund: `formulaire vide, wirtschaft.befund.anlegen rend ${JSON.stringify(st.anlegen)} (attendu : désactivé, motif dans title)` };
      }
      // Un écart à la médiane : sur cette Baustelle, sinon sur une autre.
      let hyp = st.beitraege.findIndex((b) => b.art === "hypothese" && b.vorschlagen);
      if (hyp < 0) {
        for (const name of st.optionen.slice(0, 60)) {
          const r = await baustelleWaehlen(page, name);
          if (!r.ok) continue;
          const i = r.stand.beitraege.findIndex((b) => b.art === "hypothese" && b.vorschlagen);
          if (i >= 0) { st = r.stand; hyp = i; break; }
        }
      }
      if (hyp < 0) return { statut: "BLOCKED", lu, grund: "aucun écart à la médiane proposé (wirtschaft.beitrag data-beitrag-art=\"hypothese\") sur les Baustellen de la Rentabilität : semer une Baustelle U310 aux coûts par Einsatztag au-dessus de la médiane" };
      lu.ecart = { baustelle: st.baustelle, beitrag: st.beitraege[hyp].t };
      const k = await evaluateGeduldig(page, (sel, i) => {
        const b = [...document.querySelectorAll(`${sel} [data-anker="wirtschaft.beitrag"]`)].filter((x) => x.getAttribute("data-beitrag-art") === "hypothese")[0];
        const v = b && b.querySelector('[data-anker="wirtschaft.beitrag.vorschlagen"]');
        if (!v) return false;
        v.scrollIntoView({ block: "center", behavior: "instant" });
        v.click();
        return i >= 0;
      }, WI, hyp);
      if (!k) return { statut: "FAIL", lu, grund: "wirtschaft.beitrag.vorschlagen de l écart ne se presse pas" };
      const nach = await warten(page, (sel) => { const x = document.querySelector(`${sel} [data-anker="wirtschaft.befund.titel"]`); return !!(x && x.value); }, [WI], 5000);
      const st2 = await wiLesen(page);
      lu.apres_proposition = { titre: st2.titel_formulaire, ursache: st2.ursache, anlegen: st2.anlegen };
      if (!nach.ok) return { statut: "FAIL", lu, grund: "la proposition ne remplit pas le formulaire du Befund" };
      if (!st2.ursache || !/wis-art-hypothese/.test(st2.ursache.klasse)) return { statut: "FAIL", lu, grund: `une cause issue d une comparaison ne revient pas à « Hypothese » (wirtschaft.befund.ursache : ${JSON.stringify(st2.ursache)})` };
      if (!st2.anlegen.disabled || !st2.anlegen.title) return { statut: "FAIL", lu, grund: `sans propriétaire confirmé ni délai, anlegen rend ${JSON.stringify(st2.anlegen)}` };
      if (process.env.JOSAN_U310_JETABLE !== "1") return { statut: "BLOCKED", lu, grund: "les deux premières lignes sont lues ; la troisième (« un Befund posé sonne chez son seul propriétaire et crée une seule tâche ») exige de POSER un Befund, sans porte de retour depuis cet écran, et de lire la cloche du propriétaire sous SON profil : à autoriser sur une Baustelle U310, avec un second profil" };
      // Lot H4 (517), MONDE JETABLE : la troisième ligne se joue. Délai et preuve de correction posés par le
      // formulaire, « Befund anlegen », puis « Aufgabe anlegen » ; la cloche et la file se lisent au magasin de
      // l'app (module servi par Vite, la même instance que l'écran).
      const iso = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
      await setzen(page, '[data-anker="wirtschaft.befund.frist"]', iso, { innerhalb: WI });
      const nf = await page.$(`${WI} [data-anker="wirtschaft.befund.nachweis"]`);
      if (nf) { await nf.click({ clickCount: 3 }); await nf.type("Lot H4 Probe: Kosten je Einsatztag nach der Korrektur", { delay: 4 }); await page.keyboard.press("Tab"); }
      await schlaf(600);
      // Une feuille JosanWahl restée ouverte (lue par elementFromPoint) recouvrait le bouton : on la referme.
      const offen = await page.evaluate(() => { const b = document.querySelector(".jw-blatt"); return b ? (b.getAttribute("data-anker") || "jw-blatt") : null; });
      if (offen) { await page.keyboard.press("Escape"); await schlaf(300); }
      lu.feuille_refermee = offen;
      // La cloche de la démo vit dans la mémoire du module des notifications (backend « demo ») : on la lit
      // par sa porte de lecture, sous CHAQUE profil propriétaire possible ; une seule adresse doit la recevoir.
      const glocken = () => page.evaluate(async (t) => {
        const nr = await import("/src/modules/notifications/repository.js");
        const alle = [];
        for (const r of ["verwaltung", "lohn", "kraftstoff", "material", "fuhrpark", "einsatzleiter", "teamleiter", "lnb", "statistiker"]) {
          const l = (await nr.notificationsRepository.list({ art: "dispo", drole: r })) || [];
          for (const n of l) if (n && n.typ === "statistik_befund" && String(n.titel || "").includes(t)) alle.push({ id: n.id, an: n.an, empfangen_von: r });
        }
        return alle;
      }, st2.titel_formulaire || "");
      if (process.env.H4_SPUR) console.log("H4 wi-r2 :", 'const g0 = await glocken();');
      const g0 = await glocken();
      const st3 = await wiLesen(page);
      lu.formulaire_rempli = { anlegen: st3.anlegen };
      if (st3.anlegen.disabled) return { statut: "FAIL", lu, grund: `titre, cause, effet, propriétaire et délai posés, anlegen reste fermé (${st3.anlegen.title})` };
      const n0 = await page.evaluate((sel) => document.querySelectorAll(`${sel} [data-anker="wirtschaft.befund"]`).length, WI);
      // La lecture du formulaire ouvre la feuille du choix de Baustelle pour en lire les options (wahlOptionen) et
      // l Escape ne la referme pas quand le bouton n a pas le focus : elle recouvrait « Befund anlegen ». On la
      // referme par son bouton, comme une main le ferait.
      lu.feuille_refermee = await page.evaluate(() => { const k = document.querySelector('.jw-knopf[aria-expanded="true"]'); if (!k) return null; k.click(); return k.getAttribute("data-anker") || "jw-knopf"; });
      await schlaf(300);
      if (process.env.H4_SPUR) console.log("H4 wi-r2 :", 'const kA = await klick(page,');
      const kA = await klick(page, `${WI} [data-anker="wirtschaft.befund.anlegen"]`);
      lu.klick_anlegen = kA;
      if (!kA.ok) return { statut: "FAIL", lu, grund: `wirtschaft.befund.anlegen ne se presse pas : ${kA.grund}` };
      if (process.env.H4_SPUR) console.log("H4 wi-r2 :", 'const neu = await warten(page,');
      const neu = await warten(page, (sel, n) => document.querySelectorAll(`${sel} [data-anker="wirtschaft.befund"]`).length > n, [WI, n0], 8000);
      const meldungen = await page.evaluate(() => [...document.querySelectorAll('[data-testid="toast"]')].map((t) => (t.textContent || "").trim().slice(0, 160)));
      if (process.env.H4_SPUR) console.log("H4 wi-r2 :", 'const g1 = await glocken();');
      const g1 = await glocken();
      const vorIds = new Set(g0.map((x) => x.id));
      const glocke = g1.filter((x) => !vorIds.has(x.id));
      if (process.env.H4_SPUR) console.log("H4 wi-r2 :", 'const aufg = await evaluateGed');
      const aufg = await evaluateGeduldig(page, (sel) => { const l = [...document.querySelectorAll(`${sel} [data-anker="wirtschaft.befund"]`)]; const b = l[l.length - 1]; const k = b && b.querySelector('[data-anker="wirtschaft.befund.aufgabe"]'); if (!k) return false; k.click(); return true; }, WI);
      if (process.env.H4_SPUR) console.log("H4 wi-r2 :", 'const id1 = await warten(page,');
      const id1 = await warten(page, (sel) => { const l = [...document.querySelectorAll(`${sel} [data-anker="wirtschaft.befund"]`)]; const b = l[l.length - 1]; const e = b && b.querySelector('[data-anker="wirtschaft.befund.aufgabe-id"]'); return e ? (e.textContent || "").trim() : false; }, [WI], 8000);
      const zweiter = await page.evaluate((sel) => { const l = [...document.querySelectorAll(`${sel} [data-anker="wirtschaft.befund"]`)]; const b = l[l.length - 1]; return !!(b && b.querySelector('[data-anker="wirtschaft.befund.aufgabe"]')); }, WI);
      lu.pose = { befunde: [n0, n0 + (neu.ok ? 1 : 0)], toasts: meldungen, cloche: glocke, aufgabe: aufg ? (id1.ok ? id1.wert : null) : "bouton absent", second_bouton_aufgabe: zweiter };
      if (!neu.ok) return { statut: "FAIL", lu, grund: "« Befund anlegen » n ajoute aucun Befund à la liste" };
      const an = [...new Set(glocke.map((x) => x.an))];
      const ids = [...new Set(glocke.map((x) => x.id))];
      const leser = [...new Set(glocke.map((x) => x.empfangen_von))];
      if (ids.length !== 1 || an.length !== 1 || !/^dispo:/.test(an[0] || "") || leser.length !== 1 || an[0] !== "dispo:" + leser[0]) return { statut: "FAIL", lu, grund: `le Befund posé sonne ${ids.length} fois, à ${JSON.stringify(an)}, lu par ${JSON.stringify(leser)} (attendu : une cloche, chez son seul propriétaire)` };
      if (!aufg || !id1.ok) return { statut: "FAIL", lu, grund: "« Aufgabe anlegen » ne rend pas l identifiant de la tâche" };
      if (zweiter) return { statut: "FAIL", lu, grund: "après la tâche, « Aufgabe anlegen » reste offert : une seconde tâche pourrait naître" };
      return { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  wi-r3 · le simulateur calcule au bouton et n'écrit rien
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "wi-r3", async () => {
      const netz = netzHoeren(page);
      const lu = {};
      try {
        for (const [anker, wert] of [["naechte", "10"], ["preis-nacht", "80"], ["fahrten", "20"], ["kosten-fahrt", "45"]]) {
          const s = await setzen(page, `[data-anker="wirtschaft.simulator.${anker}"]`, wert, { innerhalb: WI });
          if (!s.ok) return { statut: "FAIL", lu, grund: `wirtschaft.simulator.${anker} : ${s.grund}` };
        }
        const k1 = await klick(page, `${WI} [data-anker="wirtschaft.simulator.rechnen"]`);
        if (!k1.ok) return { statut: "FAIL", lu, grund: `wirtschaft.simulator.rechnen : ${k1.grund}` };
        const e1 = await warten(page, (sel) => { const e = document.querySelector(`${sel} [data-anker="wirtschaft.simulator.ergebnis"]`); return e ? (e.textContent || "").replace(/\s+/g, " ").trim() : false; }, [WI], 8000);
        lu.resultat = e1.ok ? e1.wert : null;
        lu.etapes = await page.evaluate((sel) => [...document.querySelectorAll(`${sel} [data-anker="wirtschaft.simulator.schritt"]`)].map((x) => ({ texte: (x.textContent || "").replace(/\s+/g, " ").trim(), formel: ((x.querySelector(".wis-formel") || {}).textContent || "").trim() })), WI);
        // Une entrée manquante : le calcul doit la nommer au lieu de compter zéro.
        const s0 = await setzen(page, '[data-anker="wirtschaft.simulator.naechte"]', "", { innerhalb: WI });
        if (!s0.ok) return { statut: "FAIL", lu, grund: `vider wirtschaft.simulator.naechte : ${s0.grund}` };
        const k2 = await klick(page, `${WI} [data-anker="wirtschaft.simulator.rechnen"]`);
        if (!k2.ok) return { statut: "FAIL", lu, grund: `second calcul : ${k2.grund}` };
        const e2 = await warten(page, (sel) => document.querySelectorAll(`${sel} [data-anker="wirtschaft.simulator.abgelehnt"]`).length > 0, [WI], 8000);
        lu.refus = await page.evaluate((sel) => [...document.querySelectorAll(`${sel} [data-anker="wirtschaft.simulator.abgelehnt"]`)].map((x) => (x.textContent || "").replace(/\s+/g, " ").trim()), WI);
        lu.etapes_apres_entree_vide = await page.evaluate((sel) => [...document.querySelectorAll(`${sel} [data-anker="wirtschaft.simulator.schritt"]`)].map((x) => (x.textContent || "").replace(/\s+/g, " ").trim()), WI);
        await schlaf(800);
        lu.requetes_non_lecture = netz.liste.slice(0, 20);
        const verdacht = netz.liste.filter(SCHREIBVERDACHT);
        const maengel = [];
        if (!e1.ok) maengel.push("wirtschaft.simulator.ergebnis n apparaît pas après « Szenario rechnen »");
        if (!lu.etapes.length || lu.etapes.some((x) => !x.formel)) maengel.push(`le résultat ne dit pas sa formule (étapes : ${JSON.stringify(lu.etapes)})`);
        if (!e2.ok || !lu.refus.length || lu.refus.some((x) => !x)) maengel.push("avec une entrée vide, wirtschaft.simulator.abgelehnt ne nomme pas ce qui manque");
        if (verdacht.length) maengel.push(`requêtes d écriture pendant le calcul : ${JSON.stringify(verdacht)}`);
        return maengel.length ? { statut: "FAIL", lu, grund: maengel.join(" ; ") } : { statut: "PASS", lu };
      } finally {
        netz.stop();
        for (const anker of ["naechte", "preis-nacht", "fahrten", "kosten-fahrt"]) await setzen(page, `[data-anker="wirtschaft.simulator.${anker}"]`, "", { innerhalb: WI });
      }
    });

    restBlockiert(o, gespielt, "recette non jouée par la sonde (identifiant ajouté au registre après l écriture de la sonde ?)");
  },
};
