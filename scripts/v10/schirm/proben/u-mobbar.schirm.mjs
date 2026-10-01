// ============================================================
//  01.10.2026 · CLAUSE 310 · U-SONDES, GROUPE 1 — LA BARRE MOBILE.
//
//  L ecran : `nav.mobbar` (data-anker `mobbar`), sa place `mobbar-platz`, ses
//  entrees `mobbar-<vue>` et `mobbar-mehr` (src/legacy/App.jsx l.5104-5117).
//  Le DOM la porte a toutes les largeurs : c est la feuille qui la cache au
//  bureau (`.mobbar{display:none}`, styles.js l.9105 ; `.mobbar-platz
//  {display:none}`, l.11829) et la montre sous 430 px (l.9238, l.11832).
//  « N exister qu au telephone » se mesure donc par la BOITE (getClientRects),
//  et la sonde dit en plus si le noeud est dans le DOM.
//
//  LA LARGEUR : `page.setViewport` PUIS un rechargement a cette largeur (la
//  requete media `(max-width:430px)` se lit au montage, App.jsx l.3853), et la
//  largeur d origine est rendue a la fin, rechargement compris.
//
//  COMBIEN DE BOUTONS. Le registre (30.09) dit « cinq boutons ». La decision
//  « Q-barre mobile » du 01.10 (clause 301, App.jsx l.3862-3875) donne DEUX
//  entrees plus « Mehr » jusqu a 430 px. La sonde compte ce que l ecran rend
//  et juge contre la recette du registre ; l ecart est dit en clair.
//
//  Usage (par l integratrice) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-MOBBAR.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-mobbar
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";

const SCHIRM = "mobbar";
const MASTER = "master (Administrator, profil-vt2609-master)";
const A = (a) => `[data-anker="${a}"]`;
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const kurz = (e) => String((e && e.message) || e).slice(0, 240);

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

async function warte(page, fn, arg = null, sek = 40, takt = 300) {
  const t0 = Date.now(); let r = null;
  for (;;) {
    try { r = await evaluateGeduldig(page, fn, arg); } catch (e) { r = { ok: false, fehler: kurz(e) }; }
    const s = Math.round((Date.now() - t0) / 100) / 10;
    if (r && r.ok) return { ...r, s };
    if (Date.now() - t0 > sek * 1000) return { ...(r || {}), ok: false, s };
    await schlaf(takt);
  }
}

async function klick(page, sel) {
  return evaluateGeduldig(page, (s) => {
    const el = document.querySelector(s);
    if (!el) return { ok: false, grund: `${s} absent` };
    if (el.disabled) return { ok: false, grund: `${s} est desactive` };
    el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const r = el.getBoundingClientRect();
    const boite = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
    if (r.width < 1 || r.height < 1) return { ok: false, grund: `${s} n a pas de boite`, boite };
    if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) return { ok: false, grund: `${s} hors de la fenetre`, boite };
    const au = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    if (!au || !(au === el || el.contains(au) || au.contains(el))) return { ok: false, grund: `le centre de ${s} rend ${au ? au.tagName + "." + String(au.className || "").slice(0, 40) : "rien"}`, boite };
    el.click();
    return { ok: true, boite };
  }, sel);
}

/** Pose la largeur, RECHARGE, et attend la maison et le role. */
async function breite(page, o, w, h) {
  await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 });
  await page.reload({ waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  if (!maison.ok) return { ok: false, grund: maison.grund };
  if (!(await assurerAdministrator(page, o))) return { ok: false, grund: "role Administrator non actif" };
  const m = await menuAbwarten(page, o);
  return m.ok ? { ok: true } : { ok: false, grund: m.grund };
}

function barreLesen() {
  const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), b: Math.round(r.bottom), rects: e.getClientRects().length }; };
  const nav = document.querySelector('[data-anker="mobbar"]');
  const platz = document.querySelector('[data-anker="mobbar-platz"]');
  const knoepfe = nav ? [...nav.querySelectorAll(":scope > button")].map((b) => ({ anker: b.getAttribute("data-anker"), view: b.getAttribute("data-view"),
    current: b.getAttribute("aria-current"), on: b.classList.contains("on"), expanded: b.getAttribute("aria-expanded"), h: Math.round(b.getBoundingClientRect().height) })) : [];
  return { fenetre: { w: window.innerWidth, h: window.innerHeight },
    nav: nav ? { dom: true, display: getComputedStyle(nav).display, position: getComputedStyle(nav).position, boite: box(nav) } : { dom: false },
    platz: platz ? { dom: true, display: getComputedStyle(platz).display, boite: box(platz) } : { dom: false },
    knoepfe, tiroir_ouvert: !!document.querySelector("aside.side.open"), vue_active: (document.querySelector(".side-nav [data-view].on") || {}).getAttribute?.("data-view") || null };
}
const barre = (page) => evaluateGeduldig(page, barreLesen);

export const probe = {
  nom: "u-mobbar",
  braucht: "sitzung",
  origine: "clause 310 · schirme-nach-abbildung.json « mobbar » (mobbar-r1, mobbar-r2), clause 219 section 4A regle ⑤, clause 301",
  joue: async (page, o) => {
    const R = richter(o);
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    if (!maison.ok) { R.rest(`la maison n est pas atteinte : ${maison.grund}`); return; }
    if (!(await assurerAdministrator(page, o))) { R.rest("role Administrator non actif"); return; }

    const merk = { tel: null, r2: null, bureau: null };
    try {
      // ---- 375 px ----
      const t = await breite(page, o, 375, 812);
      if (!t.ok) { R.rest(`a 375 px, la maison n est pas revenue : ${t.grund}`); return; }
      const sicht = await warte(page, () => { const n = document.querySelector('[data-anker="mobbar"]'); return { ok: !!n && n.getClientRects().length > 0 }; }, null, 15);
      merk.tel = { ...(await barre(page)), attente_s: sicht.s };

      await rezept(R, "mobbar-r2", async () => {
        // L ecran « Plan » : par le tiroir, comme le pouce le ferait.
        const ouvre = await klick(page, A("menue-oeffnen"));
        if (!ouvre.ok) return { statut: "BLOCKED", grund: `menue-oeffnen a 375 px : ${ouvre.grund}` };
        await warte(page, () => ({ ok: !!document.querySelector("aside.side.open") }), null, 8);
        const plan = await evaluateGeduldig(page, () => {
          const b = document.querySelector('.side-nav [data-anker="menue-eintrag-plan"]');
          if (!b) return { ok: false, grund: "menue-eintrag-plan absent du menu de ce profil" };
          b.scrollIntoView({ block: "center", behavior: "instant" });
          b.click();
          return { ok: true };
        });
        if (!plan.ok) return { statut: "BLOCKED", grund: plan.grund };
        const an = await warte(page, () => ({ ok: !!document.querySelector('.side-nav [data-view="plan"].on') && !document.querySelector("aside.side.open") }), null, 20);
        if (!an.ok) return { statut: "BLOCKED", grund: "l ecran Plan ne s est pas ouvert (ou le tiroir est reste ouvert)" };
        const vor = await barre(page);
        const e = vor.knoepfe.find((k) => k.anker === "mobbar-plan");
        const mehr = await klick(page, A("mobbar-mehr"));
        const auf = mehr.ok ? await warte(page, () => ({ ok: !!document.querySelector("aside.side.open") }), null, 8) : { ok: false };
        const nach = await barre(page);
        const lu = { entree_plan: e || null, mehr: { clic: mehr.ok ? "ok" : mehr.grund, tiroir_ouvert: auf.ok, expanded: (nach.knoepfe.find((k) => k.anker === "mobbar-mehr") || {}).expanded } };
        // Le tiroir se referme (Echap, la garde de l aside).
        await page.keyboard.press("Escape");
        await warte(page, () => ({ ok: !document.querySelector("aside.side.open") }), null, 8);
        if (!e) return { statut: "FAIL", lu, grund: `l ecran Plan est ouvert et la barre ne porte pas mobbar-plan (entrees : ${vor.knoepfe.map((k) => k.anker).join(", ")})` };
        if (e.current !== "page" || !e.on) return { statut: "FAIL", lu, grund: `mobbar-plan ne porte pas aria-current="page" et la classe « on » (${JSON.stringify(e)})` };
        if (!mehr.ok || !auf.ok) return { statut: "FAIL", lu, grund: `mobbar-mehr n ouvre pas le tiroir (${mehr.grund || "tiroir ferme"})` };
        return { statut: "PASS", lu };
      });

      // ---- 1280 px ----
      const d = await breite(page, o, 1280, 900);
      merk.bureau = d.ok ? await barre(page) : { grund: d.grund };
    } finally {
      await page.setViewport({ width: 1280, height: 900 });
      if (!merk.bureau) await page.reload({ waitUntil: "networkidle2" }).catch(() => null);
    }

    await rezept(R, "mobbar-r1", async () => {
      const tel = merk.tel, bur = merk.bureau;
      const lu = { a_375: tel, a_1280: bur };
      if (!tel) return { statut: "BLOCKED", grund: "la lecture a 375 px n a pas eu lieu" };
      if (!tel.nav.dom || !tel.nav.boite || tel.nav.boite.rects === 0) return { statut: "FAIL", lu, grund: "a 375 px, mobbar n est pas rendue" };
      const collee = tel.nav.position === "fixed" && Math.abs(tel.nav.boite.b - tel.fenetre.h) <= 2;
      if (!collee) return { statut: "FAIL", lu, grund: `a 375 px, mobbar n est pas collee en bas (position ${tel.nav.position}, bas ${tel.nav.boite.b} pour ${tel.fenetre.h})` };
      if (!tel.platz.dom || !tel.platz.boite || tel.platz.boite.h < tel.nav.boite.h - 2) return { statut: "FAIL", lu, grund: `mobbar-platz ne reserve pas la hauteur de la barre (${tel.platz.boite ? tel.platz.boite.h : "absente"} pour ${tel.nav.boite.h})` };
      if (!bur || !bur.nav) return { statut: "BLOCKED", lu, grund: `la lecture a 1280 px n a pas eu lieu (${bur && bur.grund})` };
      if ((bur.nav.boite && bur.nav.boite.rects > 0) || (bur.platz.boite && bur.platz.boite.rects > 0)) return { statut: "FAIL", lu, grund: "a 1280 px, la barre ou sa place a encore une boite" };
      if (tel.knoepfe.length !== 5) return { statut: "FAIL", lu,
        grund: `a 375 px la barre porte ${tel.knoepfe.length} boutons (${tel.knoepfe.map((k) => k.anker).join(", ")}), la recette en attend cinq. La decision « Q-barre mobile » du 01.10 (clause 301, App.jsx l.3862-3875 : anzahl 2 sous 430 px, plus « Mehr ») a remplace la regle des quatre ; la recette du registre est a reecrire. Le reste est relu : collee en bas, place reservee (${tel.platz.boite.h} px), aucune boite a 1280 px` };
      return { statut: "PASS", lu };
    });

    R.rest("la sonde s est arretee avant cette recette");
  },
};
