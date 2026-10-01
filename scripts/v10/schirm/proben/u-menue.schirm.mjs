// ============================================================
//  01.10.2026 · CLAUSE 310 · U-SONDES, GROUPE 1 — LE MENU (tiroir).
//
//  L ecran : la barre laterale de src/legacy/App.jsx (l.4421-4515) — groupes
//  `menue-gruppe-<GRP>`, titre `menue-gruppe-kopf-<GRP>`, cadenas
//  `menue-gruppe-pin-<GRP>`, entrees `menue-eintrag-<vue>`, interrupteur
//  `menue-ordnung-schalter` au pied, porte `menue-oeffnen` (l.4643).
//
//  AU BUREAU (1280 px), LE TIROIR EST TOUJOURS OUVERT : `.burger` vaut
//  `display:none` au-dela de 1020 px (styles.js l.1519 et l.1576). La sonde
//  mesure le bouton ☰ ; s il n a pas de boite, elle le DIT dans `lu` et lit le
//  menu deja visible, sans cliquer un bouton hors ecran.
//
//  CE QU ELLE CHANGE, ET REMET : le repli voulu d un groupe et l ordre par
//  l usage sont des reglages de CET appareil (`josan:anzeige`, champ `menue`,
//  lib/ui-schrift.js l.262) — donc du profil Chrome du master. La sonde lit
//  l etat de depart, joue, puis le REMET ; si elle n y parvient pas, le
//  verdict est FAIL et le motif dit quel geste le remet a la main.
//
//  Usage (par l integratrice) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-MENUE.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-menue
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";

const SCHIRM = "menue";
const MASTER = "master (Administrator, profil-vt2609-master)";
const A = (a) => `[data-anker="${a}"]`;
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
const kurz = (e) => String((e && e.message) || e).slice(0, 240);
const TITEL_UNGEMESSEN = "Nicht gemessen — dieser Bildschirm hat die Quellen dieses Moduls nicht gelesen.";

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
    if (el.disabled) return { ok: false, grund: `${s} est desactive`, title: el.getAttribute("title") || "" };
    el.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const r = el.getBoundingClientRect();
    const boite = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
    if (r.width < 1 || r.height < 1) return { ok: false, ohneBoite: true, grund: `${s} n a pas de boite (display:none ?)`, boite };
    if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) return { ok: false, grund: `${s} hors de la fenetre`, boite };
    const au = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    if (!au || !(au === el || el.contains(au) || au.contains(el))) return { ok: false, grund: `le centre de ${s} rend ${au ? au.tagName + "." + String(au.className || "").slice(0, 40) : "rien"}`, boite };
    el.click();
    return { ok: true, boite };
  }, sel);
}

async function masterBereit(page, o, { neu = false } = {}) {
  if (neu) await page.reload({ waitUntil: "networkidle2" });
  else await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  if (!maison.ok) return { ok: false, grund: maison.grund };
  if (!(await assurerAdministrator(page, o))) return { ok: false, grund: "role Administrator non actif" };
  const m = await menuAbwarten(page, o);
  return m.ok ? { ok: true } : { ok: false, grund: m.grund };
}

/** Le tiroir : visible au bureau, sinon ouvert par ☰ (rectangle mesure). */
async function tiroirOffen(page) {
  const b = await evaluateGeduldig(page, () => {
    const e = document.querySelector('[data-anker="menue-oeffnen"]');
    if (!e) return { da: false };
    const r = e.getBoundingClientRect();
    return { da: true, boite: { w: Math.round(r.width), h: Math.round(r.height) }, display: getComputedStyle(e).display };
  });
  if (!b.da) return { ok: false, grund: "menue-oeffnen absent de la barre du haut", bouton: b };
  if (b.boite.w < 1) return { ok: true, bouton: b, wie: "tiroir toujours ouvert a cette largeur (☰ en display:none)" };
  const k = await klick(page, A("menue-oeffnen"));
  if (!k.ok) return { ok: false, grund: `menue-oeffnen : ${k.grund}`, bouton: b };
  const o2 = await warte(page, () => ({ ok: !!document.querySelector("aside.side.open") }), null, 8);
  return o2.ok ? { ok: true, bouton: b, wie: "ouvert par ☰" } : { ok: false, grund: "le tiroir ne s ouvre pas", bouton: b };
}

/** L etat d un groupe : replie voulu, ouvert, cadenas. */
const gruppeLesen = (page, g) => evaluateGeduldig(page, (grp) => {
  const d = document.querySelector(`[data-anker="menue-gruppe-${grp}"]`);
  const p = document.querySelector(`[data-anker="menue-gruppe-pin-${grp}"]`);
  const h = document.querySelector(`[data-anker="menue-gruppe-kopf-${grp}"]`);
  return { da: !!d, zu: d ? d.classList.contains("zu") : null, offen: d ? d.classList.contains("gopen") : null,
    pin: p ? { pressed: p.getAttribute("aria-pressed"), text: (p.textContent || "").trim() } : null,
    expanded: h ? h.getAttribute("aria-expanded") : null };
}, g);

const gruppenOrdnung = (page) => evaluateGeduldig(page, () => [...document.querySelectorAll('.side-nav [data-anker^="menue-gruppe-"][data-gruppe]')].map((d) => d.getAttribute("data-gruppe")));

export const probe = {
  nom: "u-menue",
  braucht: "sitzung",
  origine: "clause 310 · schirme-nach-abbildung.json « menue » (menue-r1 a menue-r3), clause 219 section 4A, regles ① ② ③",
  joue: async (page, o) => {
    const R = richter(o);
    const b = await masterBereit(page, o);
    if (!b.ok) { R.rest(`la maison n est pas atteinte : ${b.grund}`); return; }

    await rezept(R, "menue-r1", async () => {
      const t = await tiroirOffen(page);
      if (!t.ok) return { statut: "BLOCKED", grund: t.grund };
      const alle = await gruppenOrdnung(page);
      const G = alle.includes("PLANUNG") ? "PLANUNG" : alle[0];
      if (!G) return { statut: "BLOCKED", grund: "aucun groupe menue-gruppe-* dans le tiroir" };
      const lu = { tiroir: t.wie, groupe: G, depart: await gruppeLesen(page, G) };
      const depart = lu.depart.pin && lu.depart.pin.pressed === "true";
      const pinKlick = async () => {
        const vor = (await gruppeLesen(page, G)).pin.pressed;
        const k = await klick(page, A(`menue-gruppe-pin-${G}`));
        if (!k.ok) return k;
        const w = await warte(page, ({ g, v }) => ({ ok: (document.querySelector(`[data-anker="menue-gruppe-pin-${g}"]`) || {}).getAttribute?.("aria-pressed") !== v }), { g: G, v: vor }, 8);
        return w.ok ? { ok: true } : { ok: false, grund: "aria-pressed du cadenas n a pas change" };
      };
      let restore = null;
      try {
        if (depart) { const u = await pinKlick(); if (!u.ok) return { statut: "BLOCKED", lu, grund: `le groupe etait deja replie et le cadenas ne s ouvre pas : ${u.grund}` }; }
        const p = await pinKlick();
        if (!p.ok) return { statut: "FAIL", lu, grund: `menue-gruppe-pin-${G} : ${p.grund}` };
        lu.apres_cadenas = await gruppeLesen(page, G);
        // Le rechargement : la seule preuve qu un reglage survit.
        const b2 = await masterBereit(page, o, { neu: true });
        if (!b2.ok) return { statut: "BLOCKED", lu, grund: `apres le rechargement : ${b2.grund}` };
        await tiroirOffen(page);
        lu.apres_rechargement = await gruppeLesen(page, G);
        // Un second groupe, ouvert par son titre.
        const ordre = await gruppenOrdnung(page);
        let G2 = null;
        for (const g of ordre) {
          if (g === G) continue;
          const s = await gruppeLesen(page, g);
          if (s.pin && s.pin.pressed !== "true" && !s.offen) { G2 = g; break; }
        }
        if (G2) {
          const k = await klick(page, A(`menue-gruppe-kopf-${G2}`));
          await warte(page, (g) => ({ ok: !!document.querySelector(`[data-anker="menue-gruppe-${g}"].gopen`) }), G2, 8);
          lu.second = { groupe: G2, clic: k.ok ? "ok" : k.grund, etat: await gruppeLesen(page, G2) };
          lu.premier_apres_second = await gruppeLesen(page, G);
        }
        const r = lu.apres_rechargement;
        if (!r.zu || !r.pin || r.pin.pressed !== "true" || r.pin.text !== "▸") return { statut: "FAIL", lu, grund: `apres le rechargement, ${G} n est pas replie avec son cadenas presse (${JSON.stringify(r)})` };
        if (!G2) return { statut: "BLOCKED", lu, grund: "aucun second groupe non replie a ouvrir" };
        if (!lu.second.etat.offen) return { statut: "FAIL", lu, grund: `le second groupe ${G2} ne s ouvre pas par son titre` };
        if (!lu.premier_apres_second.zu || lu.premier_apres_second.pin.pressed !== "true") return { statut: "FAIL", lu, grund: `ouvrir ${G2} a change le repli voulu de ${G}` };
        return { statut: "PASS", lu };
      } finally {
        // Le reglage de l appareil se REMET a son etat de depart.
        try {
          const jetzt = await gruppeLesen(page, G);
          const pressed = jetzt.pin && jetzt.pin.pressed === "true";
          if (pressed !== depart) { const u = await pinKlick(); restore = u.ok ? "remis" : `NON remis : ${u.grund}`; }
          else restore = "deja a l etat de depart";
        } catch (e) { restore = `NON remis : ${kurz(e)}`; }
        lu.remise = restore;
        if (/^NON/.test(restore)) R.urteil("menue-r1", "FAIL", { lu, grund: `le repli de ${G} n a pas pu etre remis a son etat de depart (${restore}) : cliquer menue-gruppe-pin-${G} a la main sur ce profil` });
      }
    });

    await rezept(R, "menue-r2", async () => {
      const t = await tiroirOffen(page);
      if (!t.ok) return { statut: "BLOCKED", grund: t.grund };
      const m = await evaluateGeduldig(page, () => {
        const tx = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : null);
        const eintraege = [...document.querySelectorAll('.side-nav [data-anker^="menue-eintrag-"]')].map((b) => {
          const badge = b.querySelector(".badge");
          return { vue: b.getAttribute("data-view"), title: b.getAttribute("title") || "", badge: badge ? { text: tx(badge), stumm: badge.classList.contains("badge-stumm") } : null };
        });
        const koepfe = [...document.querySelectorAll('.side-nav [data-anker^="menue-gruppe-kopf-"]')].map((h) => {
          const a = h.querySelector(".grp-alert");
          return { anker: h.getAttribute("data-anker"), alert: a ? { text: tx(a), stumm: a.classList.contains("grp-alert-stumm"), title: a.getAttribute("title") || "", farbe: getComputedStyle(a).color } : null };
        });
        return { eintraege, koepfe };
      });
      const ungemessen = m.eintraege.filter((e) => e.title.startsWith("Nicht gemessen"));
      const nullen = [...m.eintraege.filter((e) => e.badge && /^0$/.test(e.badge.text)), ...m.koepfe.filter((k) => k.alert && /^0$/.test(k.alert.text))];
      const stummPastillen = [...m.eintraege.filter((e) => e.badge && e.badge.stumm), ...m.koepfe.filter((k) => k.alert && k.alert.stumm)];
      const lu = { tiroir: t.wie, entrees_non_mesurees: ungemessen.map((e) => ({ vue: e.vue, title: e.title, badge: e.badge })),
        pastilles_tiret: stummPastillen, zeros_ecrits: nullen.length };
      if (nullen.length) return { statut: "FAIL", lu, grund: `un compteur ecrit « 0 » (${JSON.stringify(nullen.slice(0, 3))})` };
      if (!ungemessen.length) return { statut: "BLOCKED", lu, grund: "aucune entree du menu ne se dit « Nicht gemessen » sur cet ecran : chaque module a ete lu" };
      const titreFaux = ungemessen.filter((e) => e.title !== TITEL_UNGEMESSEN);
      if (titreFaux.length) return { statut: "FAIL", lu, grund: `une entree non mesuree porte un autre title (« ${titreFaux[0].title} »)` };
      const tiret = stummPastillen.find((p) => (p.badge || p.alert) && /^[—–-]$/.test((p.badge || p.alert).text));
      if (!tiret) return { statut: "FAIL", lu,
        grund: `aucun compteur ne porte de tiret gris : ${ungemessen.length} entree(s) disent « Nicht gemessen » dans leur title et aucun zero n est ecrit, mais la pastille « — » n existe plus depuis le Wortlaut 294 du 01.10 (lib/menue.js, zaehlerAnzeige rend null pour un compte inconnu). La recette du registre decrit l ecran d avant : a reecrire` };
      return { statut: "PASS", lu };
    });

    await rezept(R, "menue-r3", async () => {
      const t = await tiroirOffen(page);
      if (!t.ok) return { statut: "BLOCKED", grund: t.grund };
      const schalter = () => evaluateGeduldig(page, () => {
        const s = document.querySelector('[data-anker="menue-ordnung-schalter"]');
        const h = document.querySelector('[data-anker="menue-ordnung"] .side-ordnung-h');
        return { da: !!s, pressed: s ? s.getAttribute("aria-pressed") : null, title: s ? s.getAttribute("title") || "" : null, hinweis: h ? (h.textContent || "").trim() : null };
      });
      const s0 = await schalter();
      if (!s0.da) return { statut: "FAIL", grund: "menue-ordnung-schalter absent du pied du tiroir" };
      const lu = { depart: s0 };
      const umschalten = async () => {
        const vor = (await schalter()).pressed;
        const k = await klick(page, A("menue-ordnung-schalter"));
        if (!k.ok) return k;
        const w = await warte(page, (v) => ({ ok: (document.querySelector('[data-anker="menue-ordnung-schalter"]') || {}).getAttribute?.("aria-pressed") !== v }), vor, 8);
        return w.ok ? { ok: true } : { ok: false, grund: "aria-pressed ne change pas" };
      };
      try {
        if (s0.pressed === "true") { const u = await umschalten(); if (!u.ok) return { statut: "FAIL", lu, grund: `eteindre : ${u.grund}` }; }
        lu.eteint = { schalter: await schalter(), ordre: await gruppenOrdnung(page) };
        const u2 = await umschalten();
        if (!u2.ok) return { statut: "FAIL", lu, grund: `allumer : ${u2.grund}` };
        lu.allume = { schalter: await schalter(), ordre: await gruppenOrdnung(page) };
        // « Sans journal lu » : le journal se relit au MONTAGE de la Disposition.
        // On le provoque sans rien ecrire : entrer dans la Mitarbeiter-Ansicht
        // puis en sortir remonte la Disposition, et l instant avant la reponse
        // du journal se releve toutes les 50 ms.
        const transit = await ordnungImTransit(page, o);
        lu.allume_sans_journal = transit;
        if (lu.eteint.schalter.pressed !== "false") return { statut: "FAIL", lu, grund: "l interrupteur ne s eteint pas" };
        if (!transit.ok) return { statut: "BLOCKED", lu,
          grund: `l etat « allume sans journal lu » n a pas ete releve (${transit.grund}) ; ${lu.allume.schalter.hinweis ? `l ecran dit « ${lu.allume.schalter.hinweis} »` : "le journal de ce profil est mesure, l ordre suit l usage"}` };
        if (!/nicht gemessen/i.test(transit.hinweis || "")) return { statut: "FAIL", lu, grund: `allume sans journal lu, menue-ordnung dit « ${transit.hinweis} »` };
        if (JSON.stringify(transit.ordre) !== JSON.stringify(lu.eteint.ordre)) return { statut: "FAIL", lu, grund: "allume sans journal lu, l ordre des groupes differe de l ordre du code (celui de l interrupteur eteint)" };
        return { statut: "PASS", lu };
      } finally {
        const jetzt = await schalter().catch(() => null);
        if (jetzt && jetzt.pressed !== s0.pressed) {
          const u = await umschalten().catch((e) => ({ ok: false, grund: kurz(e) }));
          lu.remise = u.ok ? "remis" : `NON remis : ${u.grund}`;
          if (!u.ok) R.urteil("menue-r3", "FAIL", { lu, grund: `l ordre par l usage n a pas pu etre remis a son etat de depart (${s0.pressed}) : basculer menue-ordnung-schalter a la main` });
        } else lu.remise = "deja a l etat de depart";
      }
    });

    R.rest("la sonde s est arretee avant cette recette");
  },
};

/** Remonte la Disposition (aller-retour dans la Mitarbeiter-Ansicht, lecture
 *  seule) et releve l ordre des groupes et le mot du pied pendant que le
 *  journal n a pas encore repondu. */
async function ordnungImTransit(page, o) {
  const r = await evaluateGeduldig(page, () => {
    const grp = document.querySelector(".side-nav .mvs-grp");
    const b = grp ? grp.querySelector(".side-grp-items button") : null;
    if (!b) return { ok: false, grund: "aucune entree dans la Mitarbeiter-Ansicht" };
    b.click();
    return { ok: true, nom: (b.textContent || "").replace(/\s+/g, " ").trim() };
  });
  if (!r.ok) return r;
  const ma = await warte(page, () => ({ ok: !!document.querySelector(".maapp .mahead-r > button.iconbtn") }), null, 20, 200);
  if (!ma.ok) return { ok: false, grund: "la vue du Mitarbeiter ne s est pas montee" };
  await evaluateGeduldig(page, () => { const bs = [...document.querySelectorAll(".maapp .mahead-r > button.iconbtn")]; const b = bs[bs.length - 1]; if (b) b.click(); return true; });
  const t0 = Date.now();
  let vu = null;
  while (Date.now() - t0 < 15000) {
    const s = await evaluateGeduldig(page, () => {
      const h = document.querySelector('[data-anker="menue-ordnung"] .side-ordnung-h');
      const ordre = [...document.querySelectorAll('.side-nav [data-anker^="menue-gruppe-"][data-gruppe]')].map((d) => d.getAttribute("data-gruppe"));
      return { nav: ordre.length > 0, hinweis: h ? (h.textContent || "").trim() : null, ordre };
    }).catch(() => null);
    if (s && s.nav && s.hinweis) { vu = s; break; }
    if (s && s.nav && Date.now() - t0 > 6000) break;
    await schlaf(50);
  }
  await menuAbwarten(page, o, 40);
  return vu ? { ok: true, via: r.nom, hinweis: vu.hinweis, ordre: vu.ordre } : { ok: false, grund: "le mot « nicht gemessen » n est pas apparu au remontage (le journal a repondu avant la premiere lecture)" };
}
