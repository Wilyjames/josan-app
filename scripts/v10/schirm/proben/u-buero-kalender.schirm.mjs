// ============================================================
//  01.10.2026 · CLAUSE 310 · U-SONDES, GROUPE 1 — LE BUERO-KALENDER.
//
//  L ecran : src/modules/lohn/components/BueroKalender.jsx, monte par
//  BueroTab.jsx (l.547) sous l onglet « Buero » de LohnBereich.jsx (l.2249),
//  vue `lohnauto` (« Lohn (automatisch) », VERWALTUNG). Le volet
//  « Monatskalender » est `buero-erfassung-kalender` (BueroTab l.541).
//
//  CE QUI SE CLIQUE ICI NE S ENREGISTRE PAS. Un clic de case ne vit que dans
//  l etat de la session (`klicks`, BueroKalender l.89) ; rien ne part avant
//  « Monat uebernehmen » et son OK. La sonde clique des cases, lit, puis
//  defait par `bk-zuruecknehmen`. Elle ouvre la question de « Monat
//  uebernehmen » pour la LIRE, et l ANNULE : l ecriture dans state:buero d un
//  salarie reel ne se defait que par la corbeille, et la sonde ne la pose pas.
//  Elle ne cloture jamais un mois.
//
//  DEUX ANCRES MANQUENT A LA SOURCE, et la sonde le dit : l onglet « Buero »
//  de la barre du Lohn (LohnBereich l.2249) et la carte « Buero-Tag
//  erfassen » (BueroTab l.561) n ont pas de data-anker. L onglet se vise par
//  son rang dans `.lohn-bar .seg2` et son libelle dans les six langues ; la
//  carte se reconnait a sa grille de saisie `.fgrid` hors de la carte du
//  calendrier.
//
//  Usage (par l integratrice) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-BUERO-KALENDER.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-buero-kalender
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";
import { wahlSetzen, wahlOptionen } from "./_josan-wahl.mjs";

const SCHIRM = "buero-kalender";
const MASTER = "master (Administrator, profil-vt2609-master)";
const A = (a) => `[data-anker="${a}"]`;
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const kurz = (e) => String((e && e.message) || e).slice(0, 240);
const zahl = (s) => { const m = String(s || "").replace(/\./g, "").replace(",", ".").match(/-?\d+(\.\d+)?/); return m ? Number(m[0]) : null; };

function richter(o) {
  const { rezepte } = rezepteVon(SCHIRM);
  const ids = rezepte.map((r) => r.id);
  const fait = new Set();
  const urteil = (rezept, statut, { lu = null, grund = "", profil = MASTER } = {}) => {
    if (fait.has(rezept)) return;
    fait.add(rezept);
    try { rezeptErgebnis(o, { schirm: SCHIRM, rezept, profil, statut, lu, grund }); }
    catch (e) { o.ok(false, `${rezept} : verdict non ecrit — ${kurz(e)}`); }
  };
  const rest = (grund) => { for (const id of ids) if (!fait.has(id)) urteil(id, "BLOCKED", { grund }); };
  return { ids, urteil, rest };
}

async function rezept(R, id, fn) {
  try {
    const v = await fn();
    if (!v) R.urteil(id, "BLOCKED", { grund: "la recette n a rendu aucun verdict" });
    else R.urteil(id, v.statut, v);
  } catch (e) { R.urteil(id, "BLOCKED", { grund: `la recette est tombee avant de juger : ${kurz(e)}` }); }
}

async function warte(page, fn, arg = null, sek = 40, takt = 400) {
  const t0 = Date.now(); let r = null;
  for (;;) {
    try { r = await evaluateGeduldig(page, fn, arg); } catch (e) { r = { ok: false, fehler: kurz(e) }; }
    const s = Math.round((Date.now() - t0) / 100) / 10;
    if (r && r.ok) return { ...r, s };
    if (Date.now() - t0 > sek * 1000) return { ...(r || {}), ok: false, s };
    await schlaf(takt);
  }
}
const ankerDa = (page, anker, sek = 40) => warte(page, (a) => ({ ok: !!document.querySelector(`[data-anker="${a}"]`) }), anker, sek);

async function klick(page, sel) {
  return evaluateGeduldig(page, (s) => {
    const el = document.querySelector(s);
    if (!el) return { ok: false, grund: `${s} absent` };
    if (el.disabled) return { ok: false, gesperrt: true, grund: `${s} est desactive`, title: el.getAttribute("title") || "" };
    el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const r = el.getBoundingClientRect();
    const boite = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
    if (r.width < 1 || r.height < 1) return { ok: false, grund: `${s} sans boite`, boite };
    if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth)
      return { ok: false, grund: `${s} hors de la fenetre`, boite };
    const au = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    if (!au || !(au === el || el.contains(au) || au.contains(el)))
      return { ok: false, grund: `le centre de ${s} rend ${au ? au.tagName + "." + String(au.className || "").slice(0, 40) : "rien"}`, boite };
    el.click();
    return { ok: true, boite };
  }, sel);
}

const frageLesen = (page) => evaluateGeduldig(page, () => {
  const bg = document.querySelector(".frage-bg");
  if (!bg) return { offen: false };
  const t = (s) => { const e = bg.querySelector(s); return e ? (e.textContent || "").replace(/\s+/g, " ").trim() : null; };
  const ok = bg.querySelector(".m-actions .btn-prim");
  return { offen: true, titel: t(".modal-h b"), text: t(".frage-t"), details: t(".frage-det"), eingabe: t(".frage-lbl"),
    ok_text: ok ? (ok.textContent || "").trim() : null, ok_aus: ok ? !!ok.disabled : null };
});
const frageDa = (page, sek = 15) => warte(page, () => ({ ok: !!document.querySelector(".frage-bg") }), null, sek);
const frageWeg = (page, sek = 15) => warte(page, () => ({ ok: !document.querySelector(".frage-bg") }), null, sek);
const frageAbbrechen = (page) => klick(page, ".frage-bg .m-actions .btn-ghost");

async function zuView(page, o, view) {
  const bereit = await menuAbwarten(page, o);
  if (!bereit.ok) return { ok: false, grund: bereit.grund };
  const r = await evaluateGeduldig(page, (v) => {
    const b = document.querySelector(`.side-nav .side-grp:not(.mvs-grp) [data-view="${v}"]`);
    if (!b) return { ok: false, grund: `aucune entree data-view="${v}"` };
    b.click();
    return { ok: true };
  }, view);
  if (!r.ok) return r;
  const an = await warte(page, (v) => ({ ok: !!document.querySelector(`.side-nav [data-view="${v}"].on`) }), view, 20);
  return an.ok ? { ok: true } : { ok: false, grund: `l entree « ${view} » n est pas devenue active` };
}

async function masterBereit(page, o, { neu = false } = {}) {
  if (neu) await page.reload({ waitUntil: "networkidle2" });
  else await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  if (!maison.ok) return { ok: false, grund: maison.grund };
  return (await assurerAdministrator(page, o)) ? { ok: true } : { ok: false, grund: "role Administrator non actif" };
}

/** Tout ce que le calendrier montre, par ancres et attributs (data-art,
 *  data-quelle, data-datum) — aucun mot de l ecran n entre dans un jugement. */
function bkLesen() {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : null);
  const q = (a) => document.querySelector(`[data-anker="${a}"]`);
  const knopf = (e) => (e ? { aus: !!e.disabled, title: e.getAttribute("title") || "", text: t(e), an: e.getAttribute("aria-pressed") } : null);
  const karte = q("buero-kalender-karte");
  const sec = q("buero-erfassungsart") ? q("buero-erfassungsart").closest("section") : document.querySelector(".kf-lt section.sec");
  // La carte « Buero-Tag erfassen » n a pas d ancre : elle est la carte qui
  // suit IMMEDIATEMENT le choix de la saisie quand le mode « Tag » est actif
  // (BueroTab l.560). La carte des Konditionen porte aussi une `.fgrid` :
  // on ne la confond pas, on lit la position.
  const art = q("buero-erfassungsart");
  const nach = art ? art.nextElementSibling : null;
  const tagKarte = art ? !!(nach && nach.classList.contains("uk-karte") && nach.getAttribute("data-anker") !== "buero-kalender-karte") : null;
  const tage = [...document.querySelectorAll('[data-anker^="bk-tag-"]')].map((b) => ({
    datum: b.getAttribute("data-datum"), art: b.getAttribute("data-art"), quelle: b.getAttribute("data-quelle"),
    aus: !!b.disabled, title: b.getAttribute("title") || "", geklickt: b.classList.contains("bk-geklickt"),
    chip: t(b.querySelector(".wchip")), std: t(b.querySelector(".bk-tag-std")), q: t(b.querySelector(".bk-tag-q")),
    wt: t(b.querySelector(".bk-tag-wt")) }));
  const sz = (a) => { const e = q(a); return e ? t(e.querySelector("b")) : null; };
  const doc = document.scrollingElement || document.documentElement;
  const mi = q("bk-mitarbeiter");
  const monat = sec ? (sec.querySelector('input[type="month"]') || {}).value || null : null;
  return { ok: true, karte: !!karte, bk: !!q("bk"), gitter: !!q("bk-gitter"), tagKarte,
    erfassungTag: !!q("buero-erfassung-tag"), erfassungsart: !!q("buero-erfassungsart"),
    geschlossen: !q("buero-erfassungsart") && !!sec,
    monat, ma: !mi ? null : mi.tagName === "SELECT" ? { wert: mi.value, name: mi.value ? t(mi.selectedOptions[0]) : null, n: mi.options.length }
      : (() => { const w = mi.querySelector(".jw-wert"); const leer = !w || w.classList.contains("jw-leer"); return { wert: leer ? "" : t(w), name: leer ? null : t(w), n: null }; })(),
    leer: ["bk-leer-mitarbeiter", "bk-leer-antraege", "bk-leer-eintraege"].filter((a) => q(a)),
    fehlt: [...document.querySelectorAll('[data-anker^="bk-fehlt-"]')].map((e) => ({ a: e.getAttribute("data-anker"), t: t(e) })),
    fehler: t(q("bk-fehler")), verworfen: t(q("bk-verworfen")),
    tage, summe: { vertrag: sz("bk-summe-vertrag"), erfasst: sz("bk-summe-erfasst"), abwesend: sz("bk-summe-abwesend"), stunden: sz("bk-summe-stunden") },
    uebernehmen: knopf(q("bk-uebernehmen")), zuruecknehmen: knopf(q("bk-zuruecknehmen")), halb: knopf(q("bk-halb")),
    arten: [...document.querySelectorAll('[data-anker^="bk-art-"]')].map((b) => ({ a: b.getAttribute("data-anker"), an: b.getAttribute("aria-pressed") === "true" })),
    seite: { sw: doc.scrollWidth, cw: doc.clientWidth } };
}
const bk = (page) => evaluateGeduldig(page, bkLesen);

/** Lohn (automatisch) > Buero > Monatskalender. */
async function zumKalender(page, o) {
  const nav = await zuView(page, o, "lohnauto");
  if (!nav.ok) return { ok: false, grund: `Lohn (automatisch) non atteint : ${nav.grund}` };
  const bar = await warte(page, () => ({ ok: document.querySelectorAll(".lohn-bar .seg2 button").length > 0 }), null, 60);
  if (!bar.ok) return { ok: false, grund: "la barre du Lohn (.lohn-bar .seg2) n est pas rendue en 60 s (morceau charge a la demande)" };
  const tab = await evaluateGeduldig(page, () => {
    const bs = [...document.querySelectorAll(".lohn-bar .seg2 button")];
    const re = /^(Büro|Bureau|Office|Biuro|Ofis|Birou)$/i;
    let b = bs.find((x) => re.test((x.textContent || "").trim()));
    const par = b ? "libelle" : "rang";
    if (!b && bs.length >= 4) b = bs[3];
    if (!b) return { ok: false, grund: "onglet Buero introuvable (ni par libelle ni par rang)", libelles: bs.map((x) => (x.textContent || "").trim()) };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, par, libelle: (b.textContent || "").trim() };
  });
  if (!tab.ok) return { ok: false, grund: tab.grund };
  const da = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="buero-erfassungsart"]') || !!document.querySelector(".kf-lt .sec-h") }), null, 30);
  if (!da.ok) return { ok: false, grund: "l onglet Buero ne rend pas sa section en 30 s" };
  const art = await ankerDa(page, "buero-erfassungsart", 5);
  if (!art.ok) return { ok: false, geschlossen: true, grund: "le choix de la saisie (buero-erfassungsart) n est pas rendu : mois clos, ou profil sans droit `buero`" };
  const k = await klick(page, A("buero-erfassung-kalender"));
  if (!k.ok) return { ok: false, grund: `buero-erfassung-kalender : ${k.grund}` };
  const bkDa = await ankerDa(page, "bk", 20);
  return bkDa.ok ? { ok: true, tab } : { ok: false, grund: "la zone bk n apparait pas apres le clic sur Monatskalender" };
}

/** Le salarie de bureau : celui que l ecran choisit seul, sinon le premier
 *  dont le mois se dessine (des cases « nach Vertrag »). Le choix est local. */
async function personWaehlen(page, wunsch = null) {
  const l0 = await bk(page);
  if (l0.gitter && l0.tage.some((x) => x.art === "nach_vertrag") && (!wunsch || l0.ma.wert === wunsch)) return { ok: true, auto: !wunsch, ma: l0.ma };
  // Lot H2 : bk-mitarbeiter est une JosanWahl (clause 459) : options lues feuille ouverte, choix par le texte.
  let opts = await evaluateGeduldig(page, () => {
    const s = document.querySelector('[data-anker="bk-mitarbeiter"]');
    return s && s.tagName === "SELECT" ? [...s.options].filter((x) => x.value).map((x) => ({ v: x.value, t: (x.textContent || "").trim() })) : null;
  });
  const jw = opts === null;
  if (jw) opts = ((await wahlOptionen(page, '[data-anker="bk-mitarbeiter"]')) || []).filter((x) => x.text && !/^—|wählen/i.test(x.text)).map((x) => ({ v: x.text, t: x.text }));
  const reihe = wunsch ? opts.filter((x) => x.v === wunsch) : [...opts.filter((x) => /^U310\b/i.test(x.t)), ...opts.filter((x) => !/^U310\b/i.test(x.t))];
  const essais = [];
  for (const op of reihe.slice(0, 40)) {
    if (jw) await wahlSetzen(page, '[data-anker="bk-mitarbeiter"]', op.v);
    else await evaluateGeduldig(page, (v) => {
      const s = document.querySelector('[data-anker="bk-mitarbeiter"]');
      Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set.call(s, v);
      s.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    }, op.v);
    const r = await warte(page, () => {
      const g = document.querySelector('[data-anker="bk-gitter"]');
      const f = document.querySelector('[data-anker^="bk-fehlt-"], [data-anker="bk-fehler"]');
      const v = document.querySelectorAll('[data-anker^="bk-tag-"][data-art="nach_vertrag"]').length;
      return { ok: !!(g && v) || !!f, gitter: !!g, vertrag: v, fehlt: !!f };
    }, null, 8);
    essais.push([op.t, r.gitter ? r.vertrag : (r.fehlt ? "manque" : "rien")]);
    if (r.gitter && r.vertrag) return { ok: true, auto: false, ma: { wert: op.v, name: op.t }, essais };
  }
  return { ok: false, essais, grund: `aucun salarie dont le mois se dessine avec des journees « nach Vertrag » (${essais.length} essayes)` };
}

async function monatSetzen(page, mk) {
  return evaluateGeduldig(page, (m) => {
    const sec = document.querySelector('[data-anker="buero-erfassungsart"]')?.closest("section") || document.querySelector(".kf-lt section.sec");
    const i = sec ? sec.querySelector('input[type="month"]') : null;
    if (!i) return { ok: false, grund: "aucun champ de mois" };
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set.call(i, m);
    i.dispatchEvent(new Event("input", { bubbles: true }));
    i.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, mk);
}
const monatPlus = (mk, n) => { const [y, m] = mk.split("-").map(Number); const d = new Date(Date.UTC(y, m - 1 + n, 1)); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`; };
const tageImMonat = (mk) => { const [y, m] = mk.split("-").map(Number); return new Date(Date.UTC(y, m, 0)).getUTCDate(); };

/** Un clic de case : un geste, puis le FAIT (la case a change d art). */
async function caseKlick(page, datum) {
  const k = await klick(page, A(`bk-tag-${datum}`));
  return k;
}

export const probe = {
  nom: "u-buero-kalender",
  braucht: "sitzung",
  origine: "clause 310 · schirme-nach-abbildung.json « buero-kalender » (U-BK-01 a U-BK-05), clauses 227 et 228",
  joue: async (page, o) => {
    const R = richter(o);
    const b = await masterBereit(page, o);
    if (!b.ok) { R.rest(`la maison n est pas atteinte : ${b.grund}`); return; }
    const weg = await zumKalender(page, o);
    o.mesure("u_bk_weg", weg);
    let wahl = null;
    if (weg.ok) wahl = await personWaehlen(page);
    o.mesure("u_bk_person", wahl);
    const bereit = weg.ok && wahl && wahl.ok;
    const pourquoi = !weg.ok ? weg.grund : (wahl && !wahl.ok ? `${wahl.grund} — semer un salarie « U310 Buero » avec des Buero-Konditionen (Soll-Stunden je Tag) sur un mois ouvert` : "");
    const merk = { startMonat: null };

    await rezept(R, "U-BK-01", async () => {
      if (!bereit) return { statut: "BLOCKED", grund: pourquoi };
      const l = await bk(page);
      merk.startMonat = l.monat;
      const vertragZellen = l.tage.filter((x) => x.art === "nach_vertrag");
      const stdSumme = Math.round(vertragZellen.reduce((s, x) => s + (zahl(x.std) || 0), 0) * 100) / 100;
      const lu = { monat: l.monat, salarie: wahl.ma, carte_calendrier: l.karte, zone_bk: l.bk, carte_jour_retiree: l.tagKarte === false,
        choix_jour_present: l.erfassungTag, cases: l.tage.length, jours_du_mois: l.monat ? tageImMonat(l.monat) : null,
        summe: l.summe, cases_nach_vertrag: vertragZellen.length, heures_des_cases: stdSumme };
      if (!l.karte || !l.bk) return { statut: "FAIL", lu, grund: "buero-kalender-karte ou bk absent apres le clic" };
      if (l.tagKarte !== false || !l.erfassungTag) return { statut: "FAIL", lu, grund: "la carte « Buero-Tag erfassen » ne s est pas retiree, ou son choix a disparu" };
      if (!l.monat || l.tage.length !== tageImMonat(l.monat)) return { statut: "FAIL", lu, grund: `bk-gitter dessine ${l.tage.length} case(s) pour ${l.monat ? tageImMonat(l.monat) : "?"} jours` };
      if (zahl(l.summe.vertrag) !== vertragZellen.length) return { statut: "FAIL", lu, grund: `bk-summe-vertrag dit ${l.summe.vertrag}, la grille porte ${vertragZellen.length} cases « nach Vertrag »` };
      if (l.summe.stunden == null) return { statut: "FAIL", lu, grund: "bk-summe-stunden ne rend rien" };
      return { statut: "PASS", lu };
    });

    await rezept(R, "U-BK-02", async () => {
      if (!bereit) return { statut: "BLOCKED", grund: pourquoi };
      const start = (await bk(page)).monat;
      let ft = null, ur = null; const vus = [];
      for (const n of [0, 1, -1, 2, -2, 3]) {
        const mk = monatPlus(start, n);
        if (n !== 0) {
          const s = await monatSetzen(page, mk);
          if (!s.ok) break;
          await warte(page, (m) => ({ ok: !!document.querySelector(`[data-anker="bk-tag-${m}-01"]`) }), mk, 15);
        }
        const l = await bk(page);
        vus.push([mk, l.tage.length]);
        if (!ft) ft = l.tage.find((x) => x.art === "feiertag" && x.quelle === "feiertag") || null;
        if (!ur) ur = l.tage.find((x) => x.art === "urlaub" && x.quelle === "antrag") || null;
        if (ft && ur) break;
      }
      await monatSetzen(page, start);
      await warte(page, (m) => ({ ok: !!document.querySelector(`[data-anker="bk-tag-${m}-01"]`) }), start, 15);
      const lu = { salarie: wahl.ma, mois_lus: vus, feiertag: ft, urlaub: ur };
      if (ft && (ft.geklickt || zahl(ft.std) !== 0 || !ft.title)) return { statut: "FAIL", lu, grund: `le ferie ${ft.datum} ne porte pas « 0 h » et un title, ou il est marque clique` };
      if (ur && ur.geklickt) return { statut: "FAIL", lu, grund: `l Urlaub ${ur.datum} est marque comme un clic` };
      if (!ft || !ur) return { statut: "BLOCKED", lu, grund: `${!ft ? "aucun jour ferie de la maison (sd.zuschlaege.feiertage)" : ""}${!ft && !ur ? " ; " : ""}${!ur ? `aucun Urlaub approuve (Antrag genehmigt) pour ${wahl.ma.name}` : ""} sur six mois autour de ${start} : semer ${!ur ? `un Antrag Urlaub genehmigt pour « ${wahl.ma.name} »` : "un ferie de la maison"} dans un mois ouvert` };
      return { statut: "PASS", lu };
    });

    await rezept(R, "U-BK-03", async () => {
      if (!bereit) return { statut: "BLOCKED", grund: pourquoi };
      const l0 = await bk(page);
      const frei = l0.tage.filter((x) => x.art === "nach_vertrag" && !x.aus);
      if (frei.length < 5) return { statut: "BLOCKED", lu: { libres: frei.length }, grund: `il faut cinq journees « nach Vertrag » cliquables dans le mois (${frei.length})` };
      const lu = { salarie: wahl.ma, avant: l0.summe };
      try {
        // ① trois Krank
        const ka = await klick(page, A("bk-art-krank"));
        if (!ka.ok) return { statut: "FAIL", lu, grund: `bk-art-krank : ${ka.grund}` };
        await warte(page, () => ({ ok: document.querySelector('[data-anker="bk-art-krank"]')?.getAttribute("aria-pressed") === "true" }), null, 5);
        const drei = frei.slice(0, 3).map((x) => x.datum);
        for (const d of drei) {
          const k = await caseKlick(page, d);
          if (!k.ok) return { statut: "FAIL", lu, grund: `case ${d} : ${k.grund}` };
          await warte(page, (dd) => ({ ok: document.querySelector(`[data-anker="bk-tag-${dd}"]`)?.getAttribute("data-art") === "krank" }), d, 8);
        }
        const l1 = await bk(page);
        const c3 = drei.map((d) => l1.tage.find((x) => x.datum === d));
        lu.trois = { cases: c3.map((x) => ({ datum: x.datum, art: x.art, quelle: x.quelle, chip: x.chip })), summe: l1.summe };
        // ② Unbezahlt : la question du motif, puis l annuler
        const u = frei[3].datum;
        await klick(page, A("bk-art-unbezahlt"));
        await warte(page, () => ({ ok: document.querySelector('[data-anker="bk-art-unbezahlt"]')?.getAttribute("aria-pressed") === "true" }), null, 5);
        await caseKlick(page, u);
        const fd = await frageDa(page, 10);
        const f = fd.ok ? await frageLesen(page) : null;
        if (fd.ok) { await frageAbbrechen(page); await frageWeg(page); }
        const l2 = await bk(page);
        const cu = l2.tage.find((x) => x.datum === u);
        lu.unbezahlt = { question: f, case_apres: { art: cu.art, quelle: cu.quelle }, summe: l2.summe };
        // ③ demi-journee Krank
        const h = frei[4];
        // 01.10.2026 · Wortlaut 330 : « bk-halb » est FERME, avec son motif, tant que
        // les Soll-Stunden du salarie ne sont pas rangees (le calendrier n invente
        // pas d heures). La sonde cliquait un bouton ferme, n attendait rien, et
        // accusait ensuite l ecran de ne pas ecrire « Krank ½ ». C est une
        // precondition qui manque, pas un defaut : elle se dit BLOCKED, avec le semis.
        const halbZu = await evaluateGeduldig(page, () => {
          const b = document.querySelector('[data-anker="bk-halb"]');
          return { da: !!b, zu: !!b && b.disabled, title: b ? b.getAttribute("title") || "" : "" };
        });
        if (!halbZu.da || halbZu.zu) return { statut: "BLOCKED", lu: { ...lu, halb: halbZu },
          grund: `la demi-journee n est pas jouable : bk-halb est ferme (« ${halbZu.title} ») ; semis : des Soll-Stunden par jour ou par semaine pour « ${wahl.ma} »` };
        await klick(page, A("bk-halb"));
        await warte(page, () => ({ ok: document.querySelector('[data-anker="bk-halb"]')?.getAttribute("aria-pressed") === "true" }), null, 5);
        await klick(page, A("bk-art-krank"));
        await warte(page, () => ({ ok: document.querySelector('[data-anker="bk-art-krank"]')?.getAttribute("aria-pressed") === "true" }), null, 5);
        await caseKlick(page, h.datum);
        await warte(page, (dd) => ({ ok: document.querySelector(`[data-anker="bk-tag-${dd}"]`)?.getAttribute("data-art") === "krank" }), h.datum, 8);
        const l3 = await bk(page);
        const ch = l3.tage.find((x) => x.datum === h.datum);
        lu.demi = { datum: h.datum, avant_std: h.std, apres: { art: ch.art, chip: ch.chip, std: ch.std } };
        // Le verdict, sur ce qui a ete relu.
        if (c3.some((x) => x.art !== "krank" || x.quelle !== "klick")) return { statut: "FAIL", lu, grund: "les trois cases cliquees ne portent pas toutes « Krank » (data-art krank, source klick)" };
        if (zahl(l1.summe.abwesend) !== zahl(l0.summe.abwesend) + 3 || zahl(l1.summe.vertrag) !== zahl(l0.summe.vertrag) - 3)
          return { statut: "FAIL", lu, grund: `abwesend ${l0.summe.abwesend} -> ${l1.summe.abwesend}, vertrag ${l0.summe.vertrag} -> ${l1.summe.vertrag} : la balance n a pas bouge de trois` };
        if (!f || !f.offen) return { statut: "FAIL", lu, grund: "« Unbezahlt » : la question du motif ne s est pas ouverte" };
        if (cu.art !== "nach_vertrag" || l2.summe.abwesend !== l1.summe.abwesend) return { statut: "FAIL", lu, grund: "annuler la question a quand meme change la case ou la balance" };
        const halbe = Math.round((zahl(h.std) / 2) * 100) / 100;
        if (ch.art !== "krank" || !/½/.test(ch.chip || "") || zahl(ch.std) !== halbe) return { statut: "FAIL", lu, grund: `la demi-journee ne porte pas « Krank ½ » et ${halbe} h (lu : ${JSON.stringify(lu.demi.apres)})` };
        return { statut: "PASS", lu };
      } finally {
        // Les clics de la session se retirent ; le demi-jour se rend.
        const l = await bk(page).catch(() => null);
        if (l && l.halb && l.halb.an === "true") await klick(page, A("bk-halb"));
        if (l && l.zuruecknehmen && !l.zuruecknehmen.aus) await klick(page, A("bk-zuruecknehmen"));
        await klick(page, A("bk-art-urlaub"));
      }
    });

    await rezept(R, "U-BK-04", async () => {
      if (!bereit) return { statut: "BLOCKED", grund: pourquoi };
      const l0 = await bk(page);
      const frei = l0.tage.filter((x) => x.art === "nach_vertrag" && !x.aus);
      if (!frei.length) return { statut: "BLOCKED", grund: "aucune journee « nach Vertrag » cliquable" };
      // ① un clic, puis « Klicks zuruecknehmen »
      await klick(page, A("bk-art-krank"));
      await warte(page, () => ({ ok: document.querySelector('[data-anker="bk-art-krank"]')?.getAttribute("aria-pressed") === "true" }), null, 5);
      await caseKlick(page, frei[0].datum);
      await warte(page, (dd) => ({ ok: document.querySelector(`[data-anker="bk-tag-${dd}"]`)?.getAttribute("data-art") === "krank" }), frei[0].datum, 8);
      const z = await klick(page, A("bk-zuruecknehmen"));
      await warte(page, (dd) => ({ ok: document.querySelector(`[data-anker="bk-tag-${dd}"]`)?.getAttribute("data-art") === "nach_vertrag" }), frei[0].datum, 8);
      await klick(page, A("bk-art-urlaub"));
      const l1 = await bk(page);
      const gleich = l1.tage.every((x) => { const v = l0.tage.find((y) => y.datum === x.datum); return v && v.art === x.art && v.quelle === x.quelle; });
      const lu = { zuruecknehmen: { clic: z.ok, cases_revenues: gleich, bouton: l1.zuruecknehmen } };
      // ② « Monat uebernehmen » : la question est LUE, puis ANNULEE
      let f = null;
      if (l1.uebernehmen && !l1.uebernehmen.aus) {
        const k = await klick(page, A("bk-uebernehmen"));
        if (k.ok && (await frageDa(page, 10)).ok) { f = await frageLesen(page); await frageAbbrechen(page); await frageWeg(page); }
      }
      lu.uebernehmen = { bouton: l1.uebernehmen, question: f };
      if (!z.ok || !gleich) return { statut: "FAIL", lu, grund: "« Klicks zuruecknehmen » n a pas ramene toutes les cases a leur proposition" };
      if (!l1.zuruecknehmen || !l1.zuruecknehmen.aus || !l1.zuruecknehmen.title) return { statut: "FAIL", lu, grund: "apres la reprise, bk-zuruecknehmen n est pas desactive avec son motif" };
      if (f && !/\d+\s+\S+\s*·\s*[\d.,]+\s*h/.test(f.details || "")) return { statut: "FAIL", lu, grund: `la question ne dit pas le nombre de jours et le total d heures (« ${f.details} »)` };
      return { statut: "BLOCKED", lu,
        grund: `premiere lecture faite${f ? " ; la question de « Monat uebernehmen » est lue puis ANNULEE" : ` ; « Monat uebernehmen » est ferme (« ${l1.uebernehmen ? l1.uebernehmen.title : "?"} »)`}. La suite (OK, lignes « erfasst », volet « Tag fuer Tag », seconde passe refusee) ECRIT dans state:buero et ne se defait que par la corbeille : a jouer sur un salarie « U310 Buero » seme pour cela, avec l accord d ecrire puis de mettre ses lignes a la corbeille` };
    });

    await rezept(R, "U-BK-05", async () => {
      if (!weg.ok && !weg.geschlossen) return { statut: "BLOCKED", grund: weg.grund };
      const lu = {};
      if (bereit) {
        const l = await bk(page);
        const erfasst = l.tage.find((x) => x.art === "erfasst" || (x.aus && /Hand/i.test(x.title)));
        lu.jour_erfasst = erfasst ? { datum: erfasst.datum, aus: erfasst.aus, title: erfasst.title, std: erfasst.std, chip: erfasst.chip } : null;
        // 375 px : rechargement a la largeur, puis la meme porte.
        try {
          await page.setViewport({ width: 375, height: 812, deviceScaleFactor: 1 });
          const b2 = await masterBereit(page, o, { neu: true });
          const w2 = b2.ok ? await zumKalender(page, o) : b2;
          const p2 = w2.ok ? await personWaehlen(page, wahl.ma.wert) : w2;
          if (p2.ok) {
            lu.telephone = await evaluateGeduldig(page, () => {
              const cs = [...document.querySelectorAll('[data-anker^="bk-tag-"]')].filter((b3) => b3.getClientRects().length);
              const xs = [...new Set(cs.map((c) => Math.round(c.getBoundingClientRect().left)))];
              const doc = document.scrollingElement || document.documentElement;
              return { cases: cs.length, colonnes: xs.length, hauteur_min: Math.min(...cs.map((c) => Math.round(c.getBoundingClientRect().height))),
                jour_de_semaine: cs.filter((c) => { const w = c.querySelector(".bk-tag-wt"); return w && w.getClientRects().length && (w.textContent || "").trim(); }).length,
                page: { sw: doc.scrollWidth, cw: doc.clientWidth } };
            });
          } else lu.telephone = { grund: p2.grund };
        } finally {
          await page.setViewport({ width: 1280, height: 900 });
          await masterBereit(page, o, { neu: true }).catch(() => null);
        }
      } else lu.porte = weg;
      const t = lu.telephone;
      if (t && t.cases && (t.colonnes !== 1 || t.hauteur_min < 44 || t.jour_de_semaine !== t.cases || t.page.sw > t.page.cw + 1))
        return { statut: "FAIL", lu, grund: `a 375 px : ${t.colonnes} colonne(s), cible min ${t.hauteur_min} px, ${t.jour_de_semaine}/${t.cases} cases portant leur jour, page ${t.page.sw}/${t.page.cw}` };
      if (lu.jour_erfasst && (!lu.jour_erfasst.aus || !lu.jour_erfasst.title)) return { statut: "FAIL", lu, grund: "le jour saisi a la main n est pas ferme avec son motif" };
      return { statut: "BLOCKED", lu,
        grund: `lectures faites : telephone ${t && t.cases ? "oui" : "non"}, jour saisi a la main ${lu.jour_erfasst ? "oui" : "non (aucun jour « erfasst » dans le mois : semer une ecriture Buero a la main pour le salarie U310)"}. `
          + "Non jouables par une sonde : « clore le mois puis le rouvrir » (la sonde ne cloture jamais un mois) ; « un profil sans droit d ecriture » : BueroTab ne monte pas le calendrier sans `darfBuchen` (l.547), donc bk-uebernehmen et son title « Lohnbuchhaltung » n existent pas a cette porte" };
    });

    R.rest("la sonde s est arretee avant cette recette");
  },
};
