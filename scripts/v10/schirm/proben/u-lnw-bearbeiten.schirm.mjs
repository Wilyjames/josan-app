// ============================================================
//  01.10.2026 — CLAUSE 310 · U-SONDE DE L ECRAN « lnw-bearbeiten ».
//
//  La correction a la main du Leistungsnachweis (Wortlaut 263 ②,
//  src/modules/ln/components/LnwBearbeiten.jsx), montee par DokumentAnsicht
//  sous `dokument.bearbeiten`. Trois recettes nees apres l Abbildung, jamais
//  jouees ; cette sonde les joue et rend chaque verdict par `rezeptErgebnis`.
//
//  LE CHEMIN, LU DANS LA SOURCE : vue « ln » → onglet LNW-Vorbereitung →
//  VT2609-B01 → « Öffnen » (`[data-testid^="lnwv-oeffnen-"]`) → panneau de la
//  phase C, branche DOKUMENT → `dokument.bearbeiten` → `lnw-bearbeiten`.
//
//  CE QUE LA SONDE N ECRIT PAS. La saisie d un champ ne touche que l etat
//  local `entwurf` (une Map de React) ; RIEN ne part avant
//  `lnw-bearbeiten.speichern`, que la sonde ne presse JAMAIS sur une saisie :
//  elle tape, relit, puis jette par `lnw-bearbeiten.verwerfen`. Le seul appui
//  sur « speichern » est celui de la recette r2, sur un bouton DESACTIVE
//  (rien a enregistrer), et il est mesure avant : un bouton desactive ne
//  part pas. Une recette qui exige une ecriture ou une signature rend
//  BLOCKED avec sa precondition.
//
//  Usage (par l integratrice) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-LNW-BEARBEITEN.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-lnw-bearbeiten
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { ladewacheSchliessen } from "../ladewache.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";
import { wahlSetzen } from "./_josan-wahl.mjs";

const SCHIRM = "lnw-bearbeiten";
const B01 = process.env.JOSAN_U310_BAUSTELLE || "VT2609-B01"; // Wortlaut 455 lot H : la Baustelle se règle, la sonde ne vise plus un seul monde
// La marque de la sonde : jamais une donnee personnelle, jamais enregistree.
const MARQUE = "U310-Probe";
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const kurz = (e) => String((e && e.message) || e).slice(0, 240);
const deutsch = (lang) => !lang || /^de/i.test(String(lang));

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

async function klick(page, sel, wahl = 0) {
  return evaluateGeduldig(page, (s, w) => {
    const alle = [...document.querySelectorAll(s)];
    const b = w === "letzte" ? alle[alle.length - 1] : alle[w];
    if (!b) return { ok: false, grund: `aucun element ${s} (rang ${w})` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const q = b.getBoundingClientRect();
    const boite = { x: Math.round(q.left), y: Math.round(q.top), w: Math.round(q.width), h: Math.round(q.height) };
    const title = b.getAttribute("title") || "";
    if (q.width < 1 || q.height < 1) return { ok: false, grund: `${s} n a pas de surface`, boite };
    if (q.bottom < 0 || q.top > innerHeight || q.right < 0 || q.left > innerWidth) return { ok: false, grund: `${s} reste hors de la fenetre`, boite };
    if (b.disabled) return { ok: false, desactive: true, grund: `${s} est desactive — title « ${title} »`, title, boite };
    const au = document.elementFromPoint(Math.round(q.left + q.width / 2), Math.round(q.top + q.height / 2));
    if (!au || !(au === b || b.contains(au))) return { ok: false, grund: `le centre de ${s} est recouvert`, boite };
    b.click();
    return { ok: true, boite, title };
  }, sel, wahl);
}

async function panelZu(page) {
  const da = await evaluateGeduldig(page, () => !!document.querySelector('[data-anker="phasec.voile"]'));
  if (!da) return { ok: true };
  await evaluateGeduldig(page, () => {
    const b = ["dokument.schliessen", "akte.schliessen", "phasec.schliessen", "phasec.leer-schliessen"]
      .map((a) => document.querySelector(`[data-anker="${a}"]`)).find(Boolean);
    if (b) b.click();
    return !!b;
  });
  const w = await warte(page, () => ({ ok: !document.querySelector('[data-anker="phasec.voile"]') }), null, 10000);
  return w.ok ? { ok: true } : { ok: false, grund: "le voile de la phase C ne s est pas ferme" };
}

const DOK_DA = () => {
  const s = document.querySelector('[data-anker="phasec.panel"] [data-anker="dokument.schirm"]');
  const titel = s && s.querySelector('[data-anker="dokument.kopf"] .dka-titel b');
  const leer = document.querySelector('[data-anker="phasec.leer"]');
  return { ok: !!(titel && (titel.textContent || "").trim()),
    leer: leer ? (leer.textContent || "").replace(/\s+/g, " ").trim().slice(0, 200) : null };
};

async function lnwDokumentOeffnen(page, o) {
  const z = await panelZu(page);
  if (!z.ok) return z;
  const nav = await zuView(page, o, "ln");
  if (!nav.ok) return { ok: false, grund: `vue « ln » non atteinte : ${nav.grund}` };
  // 01.10.2026 · Wortlaut 330 : ON ATTEND LE FAIT. Le bandeau des onglets se
  // monte apres la vue ; chercher l onglet tout de suite rendait « introuvable »
  // sur un ecran encore vide (28 recettes bloquees le 01.10), alors que la sonde
  // voisine u-lnw-vorbereitung, qui attend la semaine d abord, le trouvait.
  const bandeau = await warte(page, () => ({ ok: document.querySelectorAll(".ln-reiter button").length > 0 }), null, 20000);
  if (!bandeau.ok) return { ok: false, grund: "le bandeau des onglets (.ln-reiter) ne s est pas monte en 20 s" };
  const tab = await evaluateGeduldig(page, () => {
    // L onglet ne porte aucune ancre : voisin immediat de `ln-volet-postfach`.
    const post = document.querySelector('[data-anker="ln-volet-postfach"]');
    let b = post && post.previousElementSibling;
    if (!b || b.tagName !== "BUTTON") b = [...document.querySelectorAll(".ln-reiter button")].find((x) => /LNW/i.test(x.textContent || ""));
    if (!b) return { ok: false, grund: "onglet LNW-Vorbereitung introuvable" };
    if (b.classList.contains("on")) return { ok: true, deja: true };
    b.setAttribute("data-u310-ziel", "lnw-tab");
    return { ok: true };
  });
  if (!tab.ok) return tab;
  if (!tab.deja) {
    const k = await klick(page, '[data-u310-ziel="lnw-tab"]');
    await evaluateGeduldig(page, () => { for (const x of document.querySelectorAll("[data-u310-ziel]")) x.removeAttribute("data-u310-ziel"); return true; }).catch(() => null);
    if (!k.ok) return { ok: false, grund: `l onglet LNW-Vorbereitung : ${k.grund}` };
  }
  const sch = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="ln.lnw-vorbereitung"] [data-anker="lnw.baustelle-waehlen"]') }), null, 20000);
  if (!sch.ok) return { ok: false, grund: "lnw.baustelle-waehlen absent 20 s apres l onglet" };
  // Clause 459 : le choix de Baustelle est une JosanWahl (ancre sur le bouton, options feuille ouverte).
  const gew = await wahlSetzen(page, '[data-anker="lnw.baustelle-waehlen"]', B01);
  const mis = gew.ok ? { ok: true } : { ok: false, grund: `${B01} absent du choix de Baustelle (${gew.grund})` };
  if (!mis.ok) return mis;
  // WORTLAUT 473, LOT H2 : monde jetable (démo locale) seulement, la préparation se pose par « Vorbereitung anlegen ».
  if (process.env.JOSAN_U310_JETABLE === "1") {
    const schon = await evaluateGeduldig(page, () => [...document.querySelectorAll('[data-anker="lnw.schirm"] [data-testid^="lnwv-oeffnen-"]')].some((x) => !x.disabled));
    if (!schon) {
      const a = await klick(page, '[data-anker="lnw.schirm"] [data-testid^="lnwv-anlegen-"]:not([disabled])');
      if (!a.ok) return { ok: false, grund: `aucune préparation et « Vorbereitung anlegen » refusé : ${a.grund}` };
      await schlaf(2500);
    }
  }
  const knopf = await warte(page, () => ({ ok: [...document.querySelectorAll('[data-anker="lnw.schirm"] [data-testid^="lnwv-oeffnen-"]')].some((x) => !x.disabled) }), null, 20000);
  if (!knopf.ok) return { ok: false, grund: "aucun « Öffnen » actif pour B01 : la preparation semee n est pas ouvrable" };
  const k = await klick(page, '[data-anker="lnw.schirm"] [data-testid^="lnwv-oeffnen-"]:not([disabled])');
  if (!k.ok) return { ok: false, grund: `le bouton d ouverture : ${k.grund}` };
  const w = await warte(page, DOK_DA, null, 30000);
  if (!w.ok) return { ok: false, grund: `le panneau n a pas rendu le document en 30 s${w.leer ? ` — il dit « ${w.leer} »` : ""}` };
  return { ok: true };
}

/** Ce que l ecran de correction montre, par ses ancres. */
const LIES_B = () => {
  const t = (e) => (e && (e.textContent || "").replace(/\s+/g, " ").trim()) || "";
  const s = document.querySelector('[data-anker="phasec.panel"] [data-anker="dokument.schirm"]');
  if (!s) return { dok: false };
  const b = s.querySelector('[data-anker="dokument.bearbeiten"]');
  const sec = s.querySelector('[data-anker="lnw-bearbeiten"]');
  const zu = s.querySelector('[data-anker="lnw-bearbeiten.gesperrt"]');
  const sp = s.querySelector('[data-anker="lnw-bearbeiten.speichern"]');
  const vw = s.querySelector('[data-anker="lnw-bearbeiten.verwerfen"]');
  const sichtbar = (e) => e.getClientRects().length > 0;
  const zaehler = sec ? t(sec.querySelector(".lnwb-kopf .wchip")) : null;
  return {
    dok: true, lang: document.documentElement.lang || "",
    bearbeiten: b ? { off: !!b.disabled, title: b.getAttribute("title") || "", text: t(b) } : null,
    offen: !!sec, gesperrt: zu ? t(zu).slice(0, 240) : null,
    zaehler, zahl: zaehler ? Number((zaehler.match(/^\d+/) || [NaN])[0]) : null,
    refus: sec ? t(sec.querySelector('[data-anker="lnw-bearbeiten.refus"]')) || null : null,
    felder: sec ? [...sec.querySelectorAll('[data-anker="lnw-bearbeiten.feld"]')].map((i) => ({ label: i.getAttribute("aria-label"), wert: i.value, off: !!i.disabled, sichtbar: sichtbar(i) })) : [],
    zellen: sec ? [...sec.querySelectorAll('[data-anker="lnw-bearbeiten.zelle"]')].map((i) => ({ label: i.getAttribute("aria-label"), wert: i.value, off: !!i.disabled, sichtbar: sichtbar(i) })) : [],
    vonHand: sec ? [...sec.querySelectorAll(".lnwb-feld .wchip.blue")].length : 0,
    zuruecksetzen: sec ? sec.querySelectorAll('[data-anker="lnw-bearbeiten.zelle-zuruecksetzen"], [data-anker="lnw-bearbeiten.feld-zuruecksetzen"]').length : 0,
    buero: sec ? [...sec.querySelectorAll(".lnwb-gesperrt")].map((g) => ({ label: t(g.querySelector(".lnwb-label")), motif: t(g.querySelector(".lnwb-grund")), champs: g.querySelectorAll("input, textarea, select").length })) : [],
    leerzeilen: sec ? [...sec.querySelectorAll('[data-anker="lnw-bearbeiten.zeile"].lnwb-zeile-leer')].map((z) => ({ pastille: t(z.querySelector(".wchip")), phrase: t(z.querySelector(".lnwb-leer")), champs: z.querySelectorAll("input").length })) : [],
    tabellen: sec ? sec.querySelectorAll('[data-anker="lnw-bearbeiten.tabelle-oeffnen"]').length : 0,
    speichern: sp ? { off: !!sp.disabled, title: sp.getAttribute("title") || "", text: t(sp) } : null,
    verwerfen: vw ? { off: !!vw.disabled, title: vw.getAttribute("title") || "" } : null,
  };
};
const lies = (page) => evaluateGeduldig(page, LIES_B);

/** Pose une valeur dans le N-ieme champ d une ancre, par le setter natif (la
 *  fibre de React voit la saisie). UN geste ; la lecture vient apres. */
const SETZE = ({ anker, rang, wert }) => {
  const i = [...document.querySelectorAll(`[data-anker="${anker}"]`)][rang];
  if (!i) return { ok: false, grund: `aucun champ ${anker} au rang ${rang}` };
  if (i.disabled) return { ok: false, grund: `${anker} au rang ${rang} est desactive` };
  i.scrollIntoView({ block: "center", behavior: "instant" });
  const avant = i.value;
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
  setter.call(i, wert);
  i.dispatchEvent(new Event("input", { bubbles: true }));
  return { ok: true, avant, label: i.getAttribute("aria-label") };
};

/** Le document ouvert, puis l ecran de correction ouvert (et seulement lui). */
async function korrekturOffen(page, o, ctx, { neu = false } = {}) {
  if (ctx.kaputt) return { ok: false, grund: ctx.kaputt };
  let d = await lies(page);
  if (!d.dok) {
    const r = await lnwDokumentOeffnen(page, o);
    if (!r.ok) { ctx.kaputt = `le document de ${B01} n a pas ete ouvert par la porte LNW : ${r.grund}`; return { ok: false, grund: ctx.kaputt }; }
    d = await lies(page);
  }
  if (d.offen && neu) {
    // Fermer puis rouvrir : l ecran de correction repart d un brouillon vide.
    await klick(page, '[data-anker="lnw-bearbeiten.schliessen"]');
    await warte(page, () => ({ ok: !document.querySelector('[data-anker="lnw-bearbeiten"]') }), null, 6000);
    d = await lies(page);
  }
  if (d.offen) return { ok: true, d };
  if (!d.bearbeiten) return { ok: false, statut: "FAIL", grund: "dokument.bearbeiten absent sur ce Leistungsnachweis (l hote cable onKorrigieren, le profil ecrit « dateien »)", d };
  if (d.bearbeiten.off) return { ok: false, statut: "BLOCKED", grund: `dokument.bearbeiten est grise : « ${d.bearbeiten.title} »`, d };
  const k = await klick(page, '[data-anker="dokument.bearbeiten"]');
  if (!k.ok) return { ok: false, grund: `dokument.bearbeiten : ${k.grund}`, d };
  const w = await warte(page, () => ({ ok: !!document.querySelector('[data-anker="lnw-bearbeiten"], [data-anker="lnw-bearbeiten.gesperrt"]') }), null, 10000);
  if (!w.ok) return { ok: false, statut: "FAIL", grund: "dokument.bearbeiten clique, mais ni lnw-bearbeiten ni lnw-bearbeiten.gesperrt ne paraissent", d };
  d = await lies(page);
  if (!d.offen) return { ok: false, statut: "FAIL", grund: `l ecran de correction ne s ouvre pas : ${d.gesperrt ? `verrou « ${d.gesperrt} »` : "rien"}`, d };
  return { ok: true, d };
}

async function r1(page, o, ctx) {
  const k = await korrekturOffen(page, o, ctx, { neu: true });
  if (!k.ok) return { statut: k.statut || "BLOCKED", grund: k.grund, lu: k.d ? { bearbeiten: k.d.bearbeiten } : undefined };
  const d0 = k.d;
  const lu = { compteur_avant: d0.zaehler, champs_tete: d0.felder.length, cellules: d0.zellen.length };
  const feld = d0.felder.findIndex((f) => !f.off && f.sichtbar && f.wert !== MARQUE);
  const zellen = d0.zellen.map((z, i) => ({ ...z, i })).filter((z) => !z.off && z.sichtbar && z.wert !== MARQUE).slice(0, 2);
  if (feld < 0) return { statut: "BLOCKED", grund: "aucun champ de tete (lnw-bearbeiten.feld) visible et modifiable", lu };
  if (zellen.length < 2) return { statut: "BLOCKED", grund: `moins de deux cellules (lnw-bearbeiten.zelle) visibles et modifiables (${zellen.length})`, lu };
  const s1 = await evaluateGeduldig(page, SETZE, { anker: "lnw-bearbeiten.feld", rang: feld, wert: MARQUE });
  await schlaf(400);
  const s2 = await evaluateGeduldig(page, SETZE, { anker: "lnw-bearbeiten.zelle", rang: zellen[0].i, wert: MARQUE });
  await schlaf(400);
  const s3 = await evaluateGeduldig(page, SETZE, { anker: "lnw-bearbeiten.zelle", rang: zellen[1].i, wert: MARQUE });
  const w = await warte(page, () => {
    const c = document.querySelector('[data-anker="lnw-bearbeiten"] .lnwb-kopf .wchip');
    const n = c ? Number(((c.textContent || "").match(/^\d+/) || [NaN])[0]) : NaN;
    return { ok: n === 3, n };
  }, null, 6000);
  const d1 = await lies(page);
  Object.assign(lu, { saisies: [s1, s2, s3].map((x) => ({ ok: x.ok, champ: x.label, grund: x.grund })),
    compteur_apres_trois: d1.zaehler, enregistrer: d1.speichern, valeurs_tenues: [d1.felder[feld] && d1.felder[feld].wert === MARQUE, d1.zellen[zellen[0].i] && d1.zellen[zellen[0].i].wert === MARQUE, d1.zellen[zellen[1].i] && d1.zellen[zellen[1].i].wert === MARQUE] });
  // Lot H4 (517), MONDE JETABLE : la correction s'enregistre et se relit (toast, Verlauf, pastille « von Hand »,
  // aperçu). Le monde de démo renaît au chargement : rien ne survit à la sonde.
  if (process.env.JOSAN_U310_JETABLE === "1" && w.ok && [s1, s2, s3].every((x) => x.ok)) {
    const vorL = await page.evaluate(async () => { const st = await import("/src/lib/storage.js"); return ((await st.sGet("state:eventlog", [])) || []).filter((e) => e && e.aktion === "ausgangsdokument_korrigiert").length; });
    const sk = await klick(page, '[data-anker="lnw-bearbeiten.speichern"]');
    const t = await warte(page, () => { const x = [...document.querySelectorAll('[data-testid="toast"]')].map((e) => (e.textContent || "").trim()).find((y) => /Von Hand korrigiert/.test(y)); return { ok: !!x, text: x || null }; }, null, 10000);
    await schlaf(1200);
    const nachL = await page.evaluate(async () => { const st = await import("/src/lib/storage.js"); return ((await st.sGet("state:eventlog", [])) || []).filter((e) => e && e.aktion === "ausgangsdokument_korrigiert").map((e) => ({ details: e.details || null })); });
    const vorschau = await page.evaluate((m) => { const v = document.querySelector('[data-anker="dokument.vorschau"]'); return v ? ((v.textContent || "").split(m).length - 1) : null; }, MARQUE);
    const z2 = await page.evaluate(() => { const c = document.querySelector('[data-anker="lnw-bearbeiten"] .lnwb-kopf .wchip'); return c ? (c.textContent || "").trim() : null; });
    // On rouvre le correcteur : chaque case corrigée porte « von Hand ».
    const offen = await page.evaluate(() => !!document.querySelector('[data-anker="lnw-bearbeiten"]'));
    if (!offen) { await klick(page, '[data-anker="dokument.bearbeiten"]'); await schlaf(1500); }
    const hand = await page.evaluate((m) => [...document.querySelectorAll('[data-anker="lnw-bearbeiten"] .wchip')].filter((c) => /von Hand/.test(c.textContent || "")).length, MARQUE);
    Object.assign(lu, { enregistrement: { klick: sk.ok || sk.grund, toast: t.text, compteur_apres: z2, verlauf_neu: nachL.slice(vorL), vorschau_marques: vorschau, pastilles_von_hand: hand } });
    if (!t.ok) return { statut: "FAIL", lu, grund: "« lnw-bearbeiten.speichern » n a pas rendu « Von Hand korrigiert »" };
    if (nachL.length <= vorL) return { statut: "FAIL", lu, grund: "le Verlauf ne gagne pas « Leistungsnachweis von Hand korrigiert »" };
    if (hand < 3) return { statut: "FAIL", lu, grund: `après l enregistrement, ${hand} case(s) portent « von Hand » pour trois corrigées` };
    if (!vorschau || vorschau < 1) return { statut: "FAIL", lu, grund: "l aperçu dokument.vorschau ne montre pas les nouvelles valeurs" };
    return { statut: "PASS", lu };
  }
  // ON JETTE : rien n a ete enregistre, et rien ne doit survivre a la sonde.
  const vk = await klick(page, '[data-anker="lnw-bearbeiten.verwerfen"]');
  const w0 = await warte(page, () => {
    const c = document.querySelector('[data-anker="lnw-bearbeiten"] .lnwb-kopf .wchip');
    const n = c ? Number(((c.textContent || "").match(/^\d+/) || [NaN])[0]) : NaN;
    return { ok: n === 0, n };
  }, null, 6000);
  const d2 = await lies(page);
  Object.assign(lu, { jete: vk.ok && w0.ok, compteur_apres_verwerfen: d2.zaehler, enregistrer_apres: d2.speichern,
    marque_restante: d2.felder.concat(d2.zellen).filter((x) => x.wert === MARQUE).length });
  await klick(page, '[data-anker="lnw-bearbeiten.schliessen"]').catch(() => null);
  if (![s1, s2, s3].every((x) => x.ok)) return { statut: "BLOCKED", grund: "une des trois saisies n a pas pu etre posee", lu };
  if (!w.ok) return { statut: "FAIL", grund: `trois changements, et le compteur de lnw-bearbeiten dit « ${d1.zaehler} »`, lu };
  if (!lu.valeurs_tenues.every(Boolean)) return { statut: "FAIL", grund: "une valeur saisie ne tient pas dans son champ apres le rendu de React", lu };
  if (!lu.jete || lu.marque_restante) return { statut: "FAIL", grund: `« Verwerfen » ne remet pas l ecran a zero (compteur « ${d2.zaehler} », ${lu.marque_restante} marque(s) restante(s))`, lu };
  return { statut: "BLOCKED", lu,
    grund: "compteur RELU (0 → 3 → 0, saisie jetee) ; lnw-bearbeiten.speichern ecrirait trois valeurs « von Hand » dans la preparation B01 et une ligne au Verlauf : ecriture non reversible (une valeur remise passe encore pour « von Hand »). Precondition : accord de le propriétaire, ou un Leistungsnachweis U310 seme pour etre corrige" };
}

async function r2(page, o, ctx) {
  const k = await korrekturOffen(page, o, ctx, { neu: true });
  if (!k.ok) return { statut: k.statut || "BLOCKED", grund: k.grund, lu: k.d ? { bearbeiten: k.d.bearbeiten } : undefined };
  const d = k.d;
  const lu = { colonnes_bureau: d.buero, lignes_vides: d.leerzeilen, enregistrer: d.speichern, lang: d.lang };
  if (!d.buero.length) return { statut: "BLOCKED", grund: "aucune colonne du bureau du donneur d ordre sur cette feuille (gabarit sans colonne « frei ») : precondition, un Leistungsnachweis InfraGO", lu };
  const mitFeld = d.buero.filter((b) => b.champs > 0 || !b.motif);
  if (mitFeld.length) return { statut: "FAIL", grund: `une colonne du bureau offre un champ ou se tait : ${JSON.stringify(mitFeld.slice(0, 2))}`, lu };
  if (deutsch(d.lang) && !d.buero.every((b) => /Büro des Auftraggebers/.test(b.motif))) return { statut: "FAIL", grund: `le motif d une colonne du bureau ne dit pas « Diese Spalte füllt das Büro des Auftraggebers aus … » : ${JSON.stringify(d.buero.map((b) => b.motif).slice(0, 2))}`, lu };
  if (!d.leerzeilen.length) return { statut: "BLOCKED", grund: "aucune ligne marquee « Leerzeile des Vordrucks » sur cette feuille : precondition, une feuille InfraGO avec ses lignes vides", lu };
  const leerFaux = d.leerzeilen.filter((z) => z.champs > 0 || !z.pastille || !z.phrase);
  if (leerFaux.length) return { statut: "FAIL", grund: `une ligne vide offre un champ ou ne dit pas qu elle appartient au formulaire : ${JSON.stringify(leerFaux.slice(0, 2))}`, lu };
  if (!d.speichern) return { statut: "FAIL", grund: "lnw-bearbeiten.speichern absent", lu };
  const ATTENDU = "Noch nichts geändert — es gibt nichts zu speichern.";
  if (!d.speichern.off) return { statut: "FAIL", grund: "lnw-bearbeiten.speichern est actif alors que rien n a change", lu };
  if (deutsch(d.lang) ? d.speichern.title !== ATTENDU : !d.speichern.title) return { statut: "FAIL", grund: `le title de lnw-bearbeiten.speichern dit « ${d.speichern.title} »`, lu };
  // « Presser speichern sans rien changer » : le geste est tente ; un bouton
  // desactive ne part pas, et rien ne doit changer a l ecran.
  const p = await klick(page, '[data-anker="lnw-bearbeiten.speichern"]');
  await schlaf(800);
  const d2 = await lies(page);
  Object.assign(lu, { appui: { parti: p.ok, refuse_car_desactive: !!p.desactive }, compteur_apres: d2.zaehler, refus_apres: d2.refus });
  await klick(page, '[data-anker="lnw-bearbeiten.schliessen"]').catch(() => null);
  if (p.ok) return { statut: "FAIL", grund: "lnw-bearbeiten.speichern a accepte un appui sans aucun changement", lu };
  if (d2.zahl !== 0) return { statut: "FAIL", grund: `l appui sur un enregistrement vide a change le compteur (« ${d2.zaehler} »)`, lu };
  return { statut: "PASS", lu };
}

async function r3(page, o, ctx) {
  if (ctx.kaputt) return { statut: "BLOCKED", grund: ctx.kaputt };
  let d = await lies(page);
  if (!d.dok) {
    const r = await lnwDokumentOeffnen(page, o);
    if (!r.ok) return { statut: "BLOCKED", grund: `le document de ${B01} n a pas ete ouvert : ${r.grund}` };
    d = await lies(page);
  }
  return { statut: "BLOCKED", lu: { bearbeiten_maintenant: d.bearbeiten, verrou_rendu: d.gesperrt },
    grund: "la recette exige une zone SIGNEE sur ce Leistungsnachweis (dokument.unterschrift-speichern) : une signature au nom d une personne reelle ne se fabrique pas. Precondition : une signature reelle de sa personne sur un Leistungsnachweis du monde. Constat de la source : lnw-bearbeiten.gesperrt ne peut pas paraitre sous DokumentAnsicht (LnwBearbeiten n est monte que si `kannKorrigieren`, et la meme regle korrekturPruefen grise alors dokument.bearbeiten) ; seul le title de dokument.bearbeiten portera le motif" };
}

const SPIEL = [["lnwb-r1", r1], ["lnwb-r2", r2], ["lnwb-r3", r3]];

function rendre(o, profil, id, v) {
  try {
    rezeptErgebnis(o, { schirm: SCHIRM, rezept: id, profil, statut: v.statut, lu: v.lu, grund: v.grund });
  } catch (e) {
    rezeptErgebnis(o, { schirm: SCHIRM, rezept: id, profil, statut: "BLOCKED", lu: v.lu, grund: `verdict refuse par la porte : ${kurz(e)}` });
  }
}

export const probe = {
  nom: "u-lnw-bearbeiten",
  braucht: "sitzung",
  origine: "clause 310 · les 3 recettes de l ecran lnw-bearbeiten (schirme-nach-abbildung.json), une par une, verdict par _u-beweis.mjs",
  joue: async (page, o) => {
    const { rezepte } = rezepteVon(SCHIRM);
    const bekannt = new Set(SPIEL.map(([id]) => id));
    let profil = "master";
    const alle = (grund) => { for (const [id] of SPIEL) rendre(o, profil, id, { statut: "BLOCKED", grund }); };

    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.mesure("u_maison", maison);
    if (!maison.ok) { alle(`session absente : ${maison.grund}`); return; }
    await ladewacheSchliessen(page, o, { wo: "u-lnw-bearbeiten" });
    if (!(await assurerAdministrator(page, o))) { profil = "master (role Administrator non confirme)"; alle("le role Administrator n a pas pu etre active sur le profil du Master"); return; }

    const ctx = {};
    for (const [id, fn] of SPIEL) {
      let v;
      try { v = await fn(page, o, ctx); } catch (e) { v = { statut: "BLOCKED", grund: `la recette est tombee : ${kurz(e)}` }; }
      if (!v || !v.statut) v = { statut: "BLOCKED", grund: "la recette n a rendu aucun verdict" };
      rendre(o, profil, id, v);
    }
    for (const r of rezepte) {
      if (!bekannt.has(r.id)) rendre(o, profil, r.id, { statut: "BLOCKED", grund: "recette inscrite au registre sans geste dans la sonde u-lnw-bearbeiten" });
    }
    await panelZu(page).catch(() => null);
  },
};
