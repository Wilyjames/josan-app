// ============================================================
//  01.10.2026 — CLAUSE 310 · U-SONDES, GROUPE 4 : LE LEISTUNGSNACHWEIS-
//  POSTFACH (PLANUNG > Leistungsnachweise > volet « Postfach »).
//
//  Joue les neuf recettes de l'écran `ln-postfach` du registre et rend un
//  verdict par recette par `rezeptErgebnis` (./_u-beweis.mjs).
//
//  LU DANS LA SOURCE (src/modules/ln/components/LnPostfach.jsx, 01.10) : les
//  trois lectures (`ln-postfach.sicht-zutun|zeitraum|deckung`), les quatre
//  axes (`ln-postfach.achse-tag|woche|monat|jahr`), la ligne
//  (`ln-postfach.zeile`, son titre `ln-postfach.waehlen`, ses pastilles de
//  situation `ln-postfach.lage`, ses gestes dans `.lnp-akt`), la référence
//  d'une pièce à cheval (`ln-postfach.referenz`, un SEUL bouton
//  `ln-postfach.referenz-waehlen`), le compte d'un groupe (première pastille
//  de `.lnp-g-kopf`), `ln-postfach.fortsetzungen`, la barre des comptes
//  (`ln-postfach.zahlen`), le radar (`ln-postfach.erwartung`, `.erw-grund`,
//  `.erw-bestaetigen`, `.erw-zuruecknehmen`), la file (`ln-postfach.aufgabe`,
//  `.prio`, `.prio-form`, `.archivieren`).
//
//  LECTURE D'ABORD. La plupart des gestes de cet écran n'ont PAS de porte de
//  retour : une Zuordnung ne se défait pas (zu-speichern refuse sans Baustelle
//  ni période), un Papier-LN déposé ne s'efface pas, une acceptation ne se
//  retire pas, une priorité posée par le manager ne redevient pas
//  automatique. Les recettes qui les exigent (lnp-r1, r3 pour le dépôt, r4,
//  r8, r9) lisent ce qui se lit sans écrire et rendent BLOCKED en nommant le
//  semis ou l'autorisation qu'il faudrait. Une seule écriture est faite, parce
//  que la recette porte elle-même son retour : lnp-r7 confirme une attente
//  PUIS retire la confirmation avec un motif, et seulement sur une Schicht
//  d'un Kasten dont le titre commence par « U310 ».
//
//  LES MOTS. Les pastilles de situation et les marques de période ne portent
//  aucune ancre propre (LageChip rend `tt(teil.text)` seul) : les recettes qui
//  les lisent comparent le texte ALLEMAND, et seulement quand la page est en
//  allemand (`document.documentElement.lang`) ; sinon elles rendent BLOCKED.
//
//  Usage (l'intégratrice seule) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-LN-POSTFACH.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-ln-postfach
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";

const SCHIRM = "ln-postfach";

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

const LNP = '[data-anker="ln-postfach"]';

async function postfachOeffnen(page, o) {
  const nav = await zuView(page, o, "ln");
  if (!nav.ok) return nav;
  const v = await ankerDa(page, '[data-anker="ln-volet-postfach"]', 30000);
  if (!v.ok) return { ok: false, grund: "la porte ln-volet-postfach n est pas rendue en 30 s" };
  const k = await klick(page, '[data-anker="ln-volet-postfach"]');
  if (!k.ok) return { ok: false, grund: `ln-volet-postfach : ${k.grund}` };
  const da = await ankerDa(page, LNP, 30000);
  if (!da.ok) return { ok: false, grund: "ln-postfach absent 30 s après le clic sur le volet" };
  const voll = await ankerWeg(page, '[data-anker="ln-postfach.quellen"]', 40000);
  const quellen = voll.ok ? null : await page.evaluate(() => { const q = document.querySelector('[data-anker="ln-postfach.quellen"]'); return q ? (q.textContent || "").replace(/\s+/g, " ").trim() : null; });
  return { ok: true, lesung_vollstaendig: voll.ok, quellen };
}

/** La lecture d'une vue du Postfach : barre des comptes, groupes, lignes,
 *  références, file. Les dates s'écrivent par `dateLabel` (texte). */
const SICHT_LESEN = (lnp) => {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const root = document.querySelector(lnp);
  if (!root) return null;
  const zeile = (z) => ({
    titel: t(z.querySelector('[data-anker="ln-postfach.waehlen"]')),
    nr: t(z.querySelector(".lnp-nr")),
    meta: [...z.querySelectorAll(".lnp-meta .wchip")].map(t),
    marken: [...z.querySelectorAll(".lnp-meta .wchip")].map(t).slice(4),
    lage: [...z.querySelectorAll('[data-anker="ln-postfach.lage"] .wchip')].map(t),
    naechste: t(z.querySelector(".lnp-naechste .fns")),
    aufgabe: z.querySelector('[data-anker="ln-postfach.aufgabe"]') ? t(z.querySelector('[data-anker="ln-postfach.aufgabe"]')) : null,
    knoepfe: [...z.querySelectorAll("button[data-anker]")].map((b) => ({ a: b.getAttribute("data-anker"), disabled: !!b.disabled, title: b.getAttribute("title") || "" })),
  });
  const ref = (r) => ({
    marke: t(r.querySelector(".wchip")),
    titel: t(r.querySelector('[data-anker="ln-postfach.referenz-waehlen"]')),
    zeitraum: t(r.querySelector(".fns")),
    knoepfe: [...r.querySelectorAll("button")].map((b) => b.getAttribute("data-anker") || "(sans ancre)"),
  });
  const gruppen = [...root.querySelectorAll('[data-anker="ln-postfach.gruppe"]')].map((g) => {
    const kopf = g.querySelector(".lnp-g-kopf");
    const erste = kopf ? kopf.querySelector(":scope > .wchip") : null;
    return {
      schluessel: t(kopf && kopf.querySelector("h5")),
      gesamt: erste ? parseInt(t(erste), 10) : null,
      fortsetzungen: t(g.querySelector('[data-anker="ln-postfach.fortsetzungen"]')),
      eintraege: [...g.children].filter((c) => c.matches('[data-anker="ln-postfach.zeile"], [data-anker="ln-postfach.referenz"]'))
        .map((c) => (c.matches('[data-anker="ln-postfach.zeile"]') ? { art: "zeile", ...zeile(c) } : { art: "ref", ...ref(c) })),
    };
  });
  const ohne = root.querySelector('[data-anker="ln-postfach.ohne-zeitraum"]');
  const zutun = root.querySelector('[data-anker="ln-postfach.zutun"]');
  return {
    zahlen: [...root.querySelectorAll('[data-anker="ln-postfach.zahlen"] .lnp-zahl b')].map(t),
    gruppen,
    ohne_zeitraum: ohne ? [...ohne.querySelectorAll('[data-anker="ln-postfach.zeile"]')].map(zeile) : [],
    zutun: zutun ? [...zutun.querySelectorAll(':scope > [data-anker="ln-postfach.zeile"]')].map(zeile) : null,
    aufgaben_erwartung: zutun ? [...zutun.querySelectorAll('[data-anker="ln-postfach.aufgabe-erwartung"]')].map(t) : null,
    zeitraum_leer: (() => { const z = root.querySelector('[data-anker="ln-postfach.zeitraum"] > .empty'); return z ? t(z) : null; })(),
  };
};

async function sichtWaehlen(page, sicht) {
  const k = await klick(page, `[data-anker="ln-postfach.sicht-${sicht}"]`, { innerhalb: LNP });
  if (!k.ok) return k;
  const an = await warten(page, (lnp, s) => { const b = document.querySelector(`${lnp} [data-anker="ln-postfach.sicht-${s}"]`); return !!(b && b.getAttribute("aria-selected") === "true"); }, [LNP, sicht], 8000);
  return an.ok ? { ok: true } : { ok: false, grund: `la vue ${sicht} ne devient pas active` };
}

async function achseWaehlen(page, achse) {
  const k = await klick(page, `[data-anker="ln-postfach.achse-${achse}"]`, { innerhalb: LNP });
  if (!k.ok) return k;
  const an = await warten(page, (lnp, x) => { const b = document.querySelector(`${lnp} [data-anker="ln-postfach.achse-${x}"]`); return !!(b && b.getAttribute("aria-pressed") === "true"); }, [LNP, achse], 8000);
  if (!an.ok) return { ok: false, grund: `l axe ${achse} ne devient pas actif` };
  await schlaf(250);
  return { ok: true, lesung: await evaluateGeduldig(page, SICHT_LESEN, LNP) };
}

/** La clé d'un dossier : son titre et sa période, telles que l'écran les écrit. */
const periode = (s) => String(s || "").split(" · ")[0].trim();
const dossierKey = (e) => `${e.titel}|${periode(e.art === "zeile" ? e.meta[0] : e.zeitraum)}`;
const tageDer = (s) => {
  const d = [...String(s || "").matchAll(/(\d{2})\.(\d{2})\.(\d{4})/g)].map((m) => new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])));
  return d.length === 2 ? Math.round((d[1] - d[0]) / 86400000) + 1 : null;
};

/** Où vit chaque dossier dans une lecture par axe : ses groupes, ligne ou
 *  référence, dans l'ordre de l'écran. */
function verteilung(lesung) {
  const m = new Map();
  (lesung ? lesung.gruppen : []).forEach((g, gi) => {
    for (const e of g.eintraege) {
      const k = dossierKey(e);
      const l = m.get(k) || [];
      l.push({ gi, gruppe: g.schluessel, art: e.art, e, gesamt: g.gesamt, fortsetzungen: g.fortsetzungen });
      m.set(k, l);
    }
  });
  return m;
}

/** Les comptes : une référence ne compte jamais. */
function kontoPruefen(lesung) {
  const maengel = [];
  for (const g of lesung.gruppen) {
    const zeilen = g.eintraege.filter((e) => e.art === "zeile").length;
    if (g.gesamt !== zeilen) maengel.push(`le groupe ${g.schluessel} dit ${g.gesamt} et porte ${zeilen} ligne(s) (les références comptées ?)`);
  }
  const zeilenKeys = new Set();
  let refs = 0;
  for (const g of lesung.gruppen) for (const e of g.eintraege) { if (e.art === "zeile") zeilenKeys.add(dossierKey(e)); else refs += 1; }
  const total = parseInt(lesung.zahlen[0], 10);
  if (Number.isFinite(total) && refs > 0 && total === zeilenKeys.size + lesung.ohne_zeitraum.length + refs) {
    maengel.push(`la barre du haut dit ${total} : elle compte aussi les ${refs} références`);
  }
  return { maengel, total: lesung.zahlen[0], lignes: zeilenKeys.size, references: refs, sans_periode: lesung.ohne_zeitraum.length };
}

const MOTIF = "U310 Probe Erwartung";

export const probe = {
  nom: "u-ln-postfach",
  braucht: "sitzung",
  origine: "clause 310 — les neuf recettes de l'écran ln-postfach (registre schirme-nach-abbildung.json), lues au volet Postfach des Leistungsnachweise du staging VT2609",
  joue: async (page, o) => {
    const gespielt = new Set();
    const a = await ankommen(page, o);
    if (!a.ok) { restBlockiert(o, gespielt, a.grund); return; }
    const pf = await postfachOeffnen(page, o);
    o.mesure("u_lnp_ouvert", pf);
    if (!pf.ok) { restBlockiert(o, gespielt, `Leistungsnachweis-Postfach non atteint : ${pf.grund}`); return; }
    const deutsch = a.deutsch;
    const nurDeutsch = { statut: "BLOCKED", grund: `la page est en « ${a.sprache} » : les pastilles de situation n ont pas d ancre, la recette lit leur texte allemand` };

    // La file « Zu tun » d'abord (vue d'entrée), puis les axes.
    await sichtWaehlen(page, "zutun");
    const zutun = await evaluateGeduldig(page, SICHT_LESEN, LNP);
    o.mesure("u_lnp_zutun", { zahlen: zutun && zutun.zahlen, lignes: zutun && zutun.zutun ? zutun.zutun.length : null });

    // ---------------------------------------------------------------
    //  lnp-r1 · l'osmose : rangé ici, rangé là-bas
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "lnp-r1", async () => {
      const lignes = (zutun && zutun.zutun) || [];
      const mitZuordnen = lignes.findIndex((z) => z.knoepfe.some((b) => b.a === "ln-postfach.zuordnen" && !b.disabled));
      const lu = { lignes_zu_tun: lignes.length };
      if (mitZuordnen >= 0) {
        const k = await klick(page, `${LNP} [data-anker="ln-postfach.zutun"] > [data-anker="ln-postfach.zeile"] [data-anker="ln-postfach.zuordnen"]`, { index: mitZuordnen });
        if (k.ok) {
          const form = await ankerDa(page, `${LNP} [data-anker="ln-postfach.zuordnen-form"]`, 5000);
          lu.formulaire = form.ok ? await page.evaluate((lnp) => {
            const f = document.querySelector(`${lnp} [data-anker="ln-postfach.zuordnen-form"]`);
            const A = (x) => f.querySelector(`[data-anker="${x}"]`);
            const s = A("ln-postfach.zu-speichern");
            return { baustellen: A("ln-postfach.zu-baustelle") ? (A("ln-postfach.zu-baustelle").options ? A("ln-postfach.zu-baustelle").options.length : "JosanWahl") : null,
              von: !!A("ln-postfach.zu-von"), bis: !!A("ln-postfach.zu-bis"), modell: !!A("ln-postfach.zu-modell"), grund: !!A("ln-postfach.zu-grund"),
              speichern: s ? { disabled: s.disabled, title: s.getAttribute("title") || "" } : null };
          }, LNP) : "le formulaire de Zuordnung ne s est pas ouvert";
          await klick(page, `${LNP} [data-anker="ln-postfach.zu-abbrechen"]`);
        } else lu.formulaire = k.grund;
      }
      return { statut: "BLOCKED", lu, grund: "la Zuordnung n a pas de porte de retour (zu-speichern refuse sans Baustelle ni période : on ne « désattribue » pas) : la sonde ouvre le formulaire, le lit et l annule. Pour jouer la recette : semer un scan U310 « nicht zugeordnet » et un Kasten U310, et AUTORISER une Zuordnung à sens unique de ce scan (puis lire le Baustellen-Postfach du Kasten U310 et le Verlauf « Leistungsnachweis zugeordnet »)" };
    });

    // Les lectures par axe (r2, r3, r6).
    const zs = await sichtWaehlen(page, "zeitraum");
    const proTag = zs.ok ? await achseWaehlen(page, "tag") : zs;
    const proWoche = zs.ok ? await achseWaehlen(page, "woche") : zs;
    const proMonat = zs.ok ? await achseWaehlen(page, "monat") : zs;
    o.mesure("u_lnp_axes", { tag: proTag.ok ? proTag.lesung.gruppen.length : proTag.grund,
      woche: proWoche.ok ? proWoche.lesung.gruppen.length : proWoche.grund, monat: proMonat.ok ? proMonat.lesung.gruppen.length : proMonat.grund });

    // ---------------------------------------------------------------
    //  lnp-r2 · un LN de plusieurs jours se lit sous chacun, et compte UNE fois
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "lnp-r2", async () => {
      if (!proTag.ok || !proWoche.ok) return { statut: "BLOCKED", grund: `les axes Pro Tag / Pro Woche ne se lisent pas : ${proTag.grund || proWoche.grund}` };
      const vt = verteilung(proTag.lesung);
      const vw = verteilung(proWoche.lesung);
      let kand = null;
      for (const [k, l] of vt) {
        const z = l.filter((x) => x.art === "zeile");
        const r = l.filter((x) => x.art === "ref");
        if (z.length === 1 && r.length >= 1) {
          const w = vw.get(k) || [];
          const quer = w.filter((x) => x.art === "zeile").length === 1 && w.some((x) => x.art === "ref");
          if (!kand || (quer && !kand.quer)) kand = { k, l, z: z[0], r, w, quer };
          if (quer) break;
        }
      }
      if (!kand) {
        return { statut: "BLOCKED", lu: { groupes_pro_tag: proTag.lesung.gruppen.length },
          grund: "aucun Leistungsnachweis de plusieurs jours (une ligne et des références en « Pro Tag ») : semer un LN U310 du 27.09 au 01.10 (rangé sur un Kasten U310, période confirmée)" };
      }
      const tage = tageDer(kand.z.e.meta[0]);
      const kt = kontoPruefen(proTag.lesung);
      const kw = kontoPruefen(proWoche.lesung);
      const lu = { dossier: kand.k, jours_de_la_periode: tage,
        pro_tag: kand.l.map((x) => `${x.gruppe} : ${x.art}`), pro_woche: kand.w.map((x) => `${x.gruppe} : ${x.art}${x.art === "zeile" ? ` [${x.e.marken.join(", ")}]` : ` « ${x.e.marke} »`}`),
        comptes_tag: kt, comptes_woche: kw };
      const maengel = [...kt.maengel, ...kw.maengel];
      if (tage != null && kand.l.length !== tage) maengel.push(`en « Pro Tag » le dossier vit dans ${kand.l.length} groupe(s) pour ${tage} jour(s) de période`);
      if (kand.r.some((x) => x.gi < kand.z.gi)) maengel.push("en « Pro Tag » une référence précède la ligne : la ligne n est pas dans le groupe du début");
      if (kand.r.some((x) => !x.e.zeitraum.includes(periode(kand.z.e.meta[0]).split(" – ")[0]))) maengel.push("une référence ne montre pas la période entière");
      if (!kand.quer) {
        if (maengel.length) return { statut: "FAIL", lu, grund: maengel.join(" ; ") };
        return { statut: "BLOCKED", lu, grund: "le dossier de plusieurs jours ne traverse pas deux semaines : la moitié « Pro Woche » (ligne « bis …-KWnn », référence de la semaine suivante) n a pas d objet ; semer un LN U310 du 27.09 au 01.10" };
      }
      const zw = kand.w.find((x) => x.art === "zeile");
      const letzte = kand.w.filter((x) => x.art === "ref").sort((x, y) => y.gi - x.gi)[0];
      if (!zw.e.marken.some((m) => m.endsWith(letzte.gruppe))) maengel.push(`en « Pro Woche » la ligne ne porte pas « bis ${letzte.gruppe} » (marques lues : ${JSON.stringify(zw.e.marken)})`);
      if (deutsch && kand.w.filter((x) => x.art === "ref").some((x) => x.gi === zw.gi + 1 && x.e.marke !== "In der Vorwoche begonnen")) maengel.push("la référence de la semaine suivante ne dit pas « In der Vorwoche begonnen »");
      return maengel.length ? { statut: "FAIL", lu, grund: maengel.join(" ; ") } : { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  lnp-r3 · un scan sans période se range sous sa réception, marqué
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "lnp-r3", async () => {
      if (!deutsch) return nurDeutsch;
      const lu = {};
      // Le dépôt (papier-anlegen) écrit un document qui ne s'efface pas : la
      // sonde lit le formulaire puis le referme, et cherche un scan existant.
      const k = await klick(page, `${LNP} [data-anker="ln-postfach.papier-anlegen"]`);
      if (k.ok) {
        const f = await ankerDa(page, `${LNP} [data-anker="ln-postfach.papier-form"]`, 5000);
        lu.formulaire = f.ok ? await page.evaluate((lnp) => ({
          herkunft: !!document.querySelector(`${lnp} [data-anker="ln-postfach.papier-herkunft"]`),
          datei: (() => { const i = document.querySelector(`${lnp} [data-anker="ln-postfach.papier-datei"]`); return i ? i.getAttribute("accept") : null; })(),
        }), LNP) : "le formulaire ne s est pas ouvert";
        await klick(page, `${LNP} [data-anker="ln-postfach.papier-anlegen"]`);
      } else lu.formulaire = k.grund;
      if (!proTag.ok) return { statut: "BLOCKED", lu, grund: `l axe Pro Tag ne se lit pas : ${proTag.grund}` };
      const lignes = [];
      proTag.lesung.gruppen.forEach((g) => g.eintraege.filter((e) => e.art === "zeile").forEach((e) => lignes.push({ g, e })));
      const scan = lignes.find(({ e }) => e.lage.includes("Nicht zugeordnet") && e.meta.includes("Leistungszeitraum ungeklärt"));
      if (!scan) {
        return { statut: "BLOCKED", lu, grund: "aucun scan « Nicht zugeordnet » sans période dans le Postfach, et le dépôt n a pas de porte de retour (un Papier-LN déposé ne s efface pas) : semer un scan U310 (papier-anlegen, provenance « U310 Probe ») ou autoriser ce dépôt à sens unique" };
      }
      const e = scan.e;
      Object.assign(lu, { groupe: scan.g.schluessel, titre: e.titel, lage: e.lage, meta: e.meta, marques: e.marken, prochaine: e.naechste });
      const maengel = [];
      if (!e.marken.some((m) => /Empfangsdatum/.test(m) && /Leistungszeitraum ungeklärt/.test(m))) maengel.push(`la ligne ne porte pas la marque « Empfangsdatum — Leistungszeitraum ungeklärt » (marques : ${JSON.stringify(e.marken)})`);
      if (!e.meta.includes("Vorlage unbekannt")) maengel.push("la ligne ne dit pas « Vorlage unbekannt »");
      if (!/Zuordnen/.test(e.naechste)) maengel.push(`la prochaine action n est pas « Zuordnen … » : « ${e.naechste} »`);
      if (!/^\d{2}\.\d{2}\.\d{4}$/.test(scan.g.schluessel)) maengel.push(`en « Pro Tag » le scan vit sous « ${scan.g.schluessel} », pas sous une date`);
      lu.note = "scan EXISTANT lu, non déposé par la sonde (le dépôt est irréversible)";
      return maengel.length ? { statut: "FAIL", lu, grund: maengel.join(" ; ") } : { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  lnp-r4 · réaffecter un LN accepté conserve son PDF et rouvre le réexamen
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "lnp-r4", async () => {
      const lu = {};
      if (proTag.ok && deutsch) {
        const lignes = [];
        proTag.lesung.gruppen.forEach((g) => g.eintraege.filter((e) => e.art === "zeile").forEach((e) => lignes.push(e)));
        const ang = lignes.find((e) => e.lage.includes("Angenommen"));
        if (ang) {
          const an = ang.knoepfe.find((b) => b.a === "ln-postfach.annehmen");
          lu.ligne_acceptee = { titre: ang.titel, lage: ang.lage, annehmen: an };
          if (an && (!an.disabled || !/bereits angenommen/.test(an.title))) {
            return { statut: "FAIL", lu, grund: `sur un LN accepté, ln-postfach.annehmen rend ${JSON.stringify(an)} (attendu : grisé, « Diese Fassung ist bereits angenommen … »)` };
          }
        }
      }
      return { statut: "BLOCKED", lu, grund: "la réaffectation d un LN accepté est une Zuordnung, sans porte de retour : semer un LN U310 accepté (avec PDF et A-Nummer) sur un Kasten U310 et un second Kasten U310, et AUTORISER cette réaffectation à sens unique" };
    });

    // ---------------------------------------------------------------
    //  lnp-r6 · décision 30 : une pièce à cheval vit dans le groupe de son début
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "lnp-r6", async () => {
      if (!proMonat.ok) return { statut: "BLOCKED", grund: `l axe Pro Monat ne se lit pas : ${proMonat.grund}` };
      const vm = verteilung(proMonat.lesung);
      let kand = null;
      for (const [k, l] of vm) {
        const z = l.filter((x) => x.art === "zeile");
        const r = l.filter((x) => x.art === "ref");
        if (z.length === 1 && r.length >= 1 && (!kand || r.length > kand.r.length)) kand = { k, l, z: z[0], r };
      }
      if (!kand) return { statut: "BLOCKED", grund: "aucun Leistungsnachweis à cheval sur deux mois : semer un LN U310 du 28.09 au 02.11" };
      const km = kontoPruefen(proMonat.lesung);
      const lu = { dossier: kand.k, pro_monat: kand.l.map((x) => `${x.gruppe} : ${x.art}${x.art === "ref" ? ` « ${x.e.marke} » · ${x.fortsetzungen} · ${x.gesamt}` : ` [${x.e.marken.join(", ")}]`}`), comptes: km };
      const maengel = [...km.maengel];
      const letzte = kand.r.slice().sort((x, y) => y.gi - x.gi)[0];
      if (!kand.z.e.marken.some((m) => m.endsWith(letzte.gruppe))) maengel.push(`la ligne ne porte pas « bis ${letzte.gruppe} » (marques : ${JSON.stringify(kand.z.e.marken)})`);
      for (const x of kand.r) {
        if (x.gi < kand.z.gi) maengel.push(`une référence (${x.gruppe}) précède la ligne`);
        const nur = proMonat.lesung.gruppen[x.gi].eintraege.filter((e) => e.art === "ref").length;
        if (!x.fortsetzungen || parseInt(x.fortsetzungen, 10) !== nur) maengel.push(`le groupe ${x.gruppe} ne dit pas « ${nur} Verweise … nicht mitgezählt » (lu : « ${x.fortsetzungen} »)`);
        if (x.e.knoepfe.some((b) => b !== "ln-postfach.referenz-waehlen")) maengel.push(`la référence de ${x.gruppe} porte un bouton d action : ${JSON.stringify(x.e.knoepfe)}`);
        if (deutsch) {
          const erwartet = x.gi === kand.z.gi + 1 ? "Im Vormonat begonnen" : "In einer früheren Periode begonnen";
          if (x.e.marke !== erwartet) maengel.push(`la référence de ${x.gruppe} dit « ${x.e.marke} », pas « ${erwartet} »`);
        }
      }
      // Le clic sur la référence du dernier groupe ouvre l'aperçu du même dossier.
      const idx = await page.evaluate((lnp, gi) => {
        const alle = [...document.querySelectorAll(`${lnp} [data-anker="ln-postfach.referenz-waehlen"]`)];
        const g = document.querySelectorAll(`${lnp} [data-anker="ln-postfach.gruppe"]`)[gi];
        const b = g ? g.querySelector('[data-anker="ln-postfach.referenz-waehlen"]') : null;
        return b ? alle.indexOf(b) : -1;
      }, LNP, letzte.gi);
      if (idx >= 0) {
        const k = await klick(page, `${LNP} [data-anker="ln-postfach.referenz-waehlen"]`, { index: idx });
        const v = k.ok ? await ankerDa(page, `${LNP} [data-anker="ln-postfach.vorschau"]`, 8000) : { ok: false };
        lu.apercu = v.ok ? await page.evaluate((lnp) => (document.querySelector(`${lnp} [data-anker="ln-postfach.vorschau"] .lnp-v-kopf b`) || {}).textContent || "", LNP) : (k.grund || "l aperçu ne s est pas ouvert");
        if (v.ok) await klick(page, `${LNP} [data-anker="ln-postfach.vorschau-schliessen"]`);
        const baustelle = kand.k.split("|")[0].split(" · ")[0].trim();
        if (!v.ok) maengel.push(`le clic sur la référence n ouvre pas l aperçu : ${lu.apercu}`);
        else if (baustelle && !String(lu.apercu).includes(baustelle)) maengel.push(`l aperçu ouvert nomme « ${lu.apercu} », pas « ${baustelle} »`);
      }
      return maengel.length ? { statut: "FAIL", lu, grund: maengel.join(" ; ") } : { statut: "PASS", lu };
    });

    // Le radar (r5, r7).
    const ds = await sichtWaehlen(page, "deckung");
    const DECK_LESEN = (lnp) => {
      const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
      const d = document.querySelector(`${lnp} [data-anker="ln-postfach.deckung"]`);
      if (!d) return null;
      const kw = d.querySelector('[data-anker="ln-postfach.kw-schliessen"]');
      return {
        leer: (() => { const e = d.querySelector(":scope > .empty"); return e ? t(e) : null; })(),
        zahlen: [...d.querySelectorAll(".lnp-zahlen .lnp-zahl b")].map(t),
        quote: t(d.querySelector('[data-anker="ln-postfach.deckung-quote"]')),
        quote_da: !!d.querySelector('[data-anker="ln-postfach.deckung-quote"]'),
        kw: kw ? { disabled: !!kw.disabled, title: kw.getAttribute("title") || "", texte: t(kw) } : null,
        erwartungen: [...d.querySelectorAll('[data-anker="ln-postfach.erwartung"]')].map((e) => ({
          texte: t(e), bestaetigen: (() => { const b = e.querySelector('[data-anker="ln-postfach.erw-bestaetigen"]'); return b ? { disabled: !!b.disabled, title: b.getAttribute("title") || "" } : null; })(),
          zuruecknehmen: !!e.querySelector('[data-anker="ln-postfach.erw-zuruecknehmen"]'),
        })),
      };
    };

    // ---------------------------------------------------------------
    //  lnp-r5 · un inconnu ne s'écrit jamais zéro ; la clôture ne se fait pas seule
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "lnp-r5", async () => {
      if (!ds.ok) return { statut: "BLOCKED", grund: `la vue Deckung ne s ouvre pas : ${ds.grund}` };
      const avant = await evaluateGeduldig(page, DECK_LESEN, LNP);
      const montag = (() => { const h = new Date(); const m = new Date(h.getFullYear(), h.getMonth(), h.getDate() - ((h.getDay() + 6) % 7)); return `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}-${String(m.getDate()).padStart(2, "0")}`; })();
      const s = await setzen(page, '[data-anker="ln-postfach.filter-von"]', montag, { innerhalb: LNP });
      await schlaf(400);
      const nach = await evaluateGeduldig(page, DECK_LESEN, LNP);
      await setzen(page, '[data-anker="ln-postfach.filter-von"]', "", { innerhalb: LNP });
      const lu = { avant: avant && { leer: avant.leer, zahlen: avant.zahlen, quote: avant.quote }, filtre_von: s.ok ? montag : s.grund,
        apres: nach && { leer: nach.leer, zahlen: nach.zahlen, quote: nach.quote, kw_schliessen: nach.kw } };
      const maengel = [];
      if (nach && nach.quote_da && /%|\d+\s*,\s*\d+/.test(nach.quote)) maengel.push(`ln-postfach.deckung-quote montre un pourcentage : « ${nach.quote} »`);
      if (nach && nach.quote_da && deutsch && !/nicht gemessen/.test(nach.quote)) maengel.push(`ln-postfach.deckung-quote ne dit pas « nicht gemessen » : « ${nach.quote} »`);
      if (nach && nach.leer == null) {
        if (!nach.kw) maengel.push("ln-postfach.kw-schliessen est absent");
        else if (!nach.kw.disabled) maengel.push(`avec une semaine posée, ln-postfach.kw-schliessen est ACTIF (title « ${nach.kw.title} ») : la recette le veut grisé`);
        else {
          if (!nach.kw.title) maengel.push("ln-postfach.kw-schliessen est grisé sans motif");
          if (deutsch && !/weder eine Freigabe zur Rechnung noch ein Monatsabschluss/.test(nach.kw.title)) maengel.push(`grisé, ln-postfach.kw-schliessen dit « ${nach.kw.title} » et ne rappelle PAS que la clôture n est ni une Freigabe zur Rechnung ni un Monatsabschluss : la source (LnPostfach.jsx l. 1040-1046) ne porte ce rappel que dans le title du bouton ACTIF (constat du registre ou de l écran)`);
        }
      } else if (nach && nach.leer != null && !nach.kw) {
        maengel.push("quand le radar n est pas lu, ln-postfach.kw-schliessen n est pas rendu du tout (il vit dans la branche « mesuré ») : la recette le veut grisé avec son motif");
      }
      if (maengel.length) return { statut: "FAIL", lu, grund: maengel.join(" ; ") };
      if (nach && nach.leer == null) {
        return { statut: "BLOCKED", lu, grund: "les Schichten du radar SONT lues sur ce monde (le Postfach les tire du plan, App.jsx ne passe pas `schichten`) : la précondition « sans que les Schichten aient été lues » ne se produit pas à l écran ; le pourcentage absent et la porte de clôture ont été lus" };
      }
      if (deutsch && !/nicht gemessen/.test(nach.leer)) return { statut: "FAIL", lu, grund: `le radar non lu dit « ${nach.leer} » et non « nicht gemessen »` };
      return { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  lnp-r7 · le radar : confirmer avec motif, puis retirer (U310, défait)
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "lnp-r7", async () => {
      if (!ds.ok) return { statut: "BLOCKED", grund: `la vue Deckung ne s ouvre pas : ${ds.grund}` };
      await setzen(page, '[data-anker="ln-postfach.erw-grund"]', "", { innerhalb: LNP });
      const d0 = await evaluateGeduldig(page, DECK_LESEN, LNP);
      if (!d0 || d0.leer != null) return { statut: "BLOCKED", lu: d0 ? { leer: d0.leer } : undefined, grund: "le radar n est pas mesuré : aucune attente à confirmer" };
      const lu = {};
      const ohneGrund = d0.erwartungen.find((e) => e.bestaetigen) || null;
      if (ohneGrund) {
        lu.sans_motif = ohneGrund.bestaetigen;
        if (!ohneGrund.bestaetigen.disabled || !ohneGrund.bestaetigen.title) {
          return { statut: "FAIL", lu, grund: `sans motif, ln-postfach.erw-bestaetigen rend ${JSON.stringify(ohneGrund.bestaetigen)} (attendu : grisé, title qui le dit)` };
        }
      }
      // Lot H2 : dans le monde jetable (démo locale), toute attente du semis se joue ; sur le staging, seule une attente U310.
      const iU = d0.erwartungen.findIndex((e) => (process.env.JOSAN_U310_JETABLE === "1" || /U310/.test(e.texte)) && e.bestaetigen && !e.zuruecknehmen);
      if (iU < 0) {
        return { statut: "BLOCKED", lu, grund: "aucune attente « Zu bestätigen » sur une Schicht d un Kasten U310 : semer un Kasten U310 avec une Schicht planifiée dans une semaine passée, sans constat de Durchführung (le Postfach la tirera du plan)" };
      }
      lu.u310 = d0.erwartungen[iU].texte;
      lu.noch_offen_avant = d0.zahlen[1];
      const posieren = async () => {
        const g = await setzen(page, '[data-anker="ln-postfach.erw-grund"]', MOTIF, { innerhalb: LNP });
        if (!g.ok) return g;
        return warten(page, (lnp, i) => { const b = document.querySelectorAll(`${lnp} [data-anker="ln-postfach.erwartung"]`)[i]; const k = b && b.querySelector('[data-anker="ln-postfach.erw-bestaetigen"], [data-anker="ln-postfach.erw-zuruecknehmen"]'); return !!(k && !k.disabled); }, [LNP, iU], 5000);
      };
      const p1 = await posieren();
      if (!p1.ok) return { statut: "FAIL", lu, grund: "avec un motif, ln-postfach.erw-bestaetigen reste grisé" };
      const zeileSel = `${LNP} [data-anker="ln-postfach.erwartung"]`;
      const k1 = await evaluateGeduldig(page, (sel, i) => { const z = document.querySelectorAll(sel)[i]; const b = z && z.querySelector('[data-anker="ln-postfach.erw-bestaetigen"]'); if (!b || b.disabled) return false; b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true; }, zeileSel, iU);
      if (!k1) return { statut: "FAIL", lu, grund: "le bouton erw-bestaetigen de l attente U310 n a pas pu être pressé" };
      const best = await warten(page, (sel, i) => { const z = document.querySelectorAll(sel)[i]; return !!(z && z.querySelector('[data-anker="ln-postfach.erw-zuruecknehmen"]')); }, [zeileSel, iU], 20000);
      const d1 = await evaluateGeduldig(page, DECK_LESEN, LNP);
      lu.apres_confirmation = d1 ? { attente: d1.erwartungen[iU] && d1.erwartungen[iU].texte, noch_offen: d1.zahlen[1] } : null;
      // La file « Zu tun » porte-t-elle la tâche ? (vue locale, aller-retour)
      await sichtWaehlen(page, "zutun");
      const zt = await evaluateGeduldig(page, SICHT_LESEN, LNP);
      lu.zu_tun_aufgaben_erwartung = zt ? zt.aufgaben_erwartung : null;
      await sichtWaehlen(page, "deckung");
      // LE RETRAIT : toujours tenté.
      let zurueck = { ok: false };
      if (best.ok) {
        const p2 = await posieren();
        if (p2.ok) {
          await evaluateGeduldig(page, (sel, i) => { const z = document.querySelectorAll(sel)[i]; const b = z && z.querySelector('[data-anker="ln-postfach.erw-zuruecknehmen"]'); if (b && !b.disabled) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); } }, zeileSel, iU);
          zurueck = await warten(page, (sel, i) => { const z = document.querySelectorAll(sel)[i]; return !!(z && z.querySelector('[data-anker="ln-postfach.erw-bestaetigen"]') && !z.querySelector('[data-anker="ln-postfach.erw-zuruecknehmen"]')); }, [zeileSel, iU], 20000);
        }
      }
      const d2 = await evaluateGeduldig(page, DECK_LESEN, LNP);
      lu.apres_retrait = d2 ? { attente: d2.erwartungen[iU] && d2.erwartungen[iU].texte, noch_offen: d2.zahlen[1] } : null;
      if (best.ok && !zurueck.ok) return { statut: "FAIL", lu, grund: `la confirmation de l attente U310 n a pas pu être retirée : la retirer à la main (ln-postfach.erw-zuruecknehmen avec un motif) — attente « ${lu.u310} »` };
      if (!best.ok) return { statut: "FAIL", lu, grund: "après erw-bestaetigen avec motif, l attente ne passe pas à « Vom Manager bestätigt » (pas de erw-zuruecknehmen en 20 s) ; vérifier à la main que l attente U310 n est pas restée confirmée" };
      const maengel = [];
      const t1 = (lu.apres_confirmation && lu.apres_confirmation.attente) || "";
      const t2 = (lu.apres_retrait && lu.apres_retrait.attente) || "";
      if (deutsch) {
        if (!/Vom Manager bestätigt/.test(t1)) maengel.push(`après confirmation l attente dit « ${t1} » sans « Vom Manager bestätigt »`);
        if (!/Leistungsnachweis fehlt/.test(t1)) maengel.push("après confirmation l attente ne dit pas « Leistungsnachweis fehlt »");
        if (!/Zu bestätigen/.test(t2)) maengel.push(`après le retrait l attente dit « ${t2} », pas « Zu bestätigen »`);
      }
      const vorherAufg = ((zutun && zutun.aufgaben_erwartung) || []).length;
      const nachAufg = lu.zu_tun_aufgaben_erwartung || [];
      lu.zu_tun_aufgaben_erwartung_avant = vorherAufg;
      if (!(nachAufg.some((x) => /U310/.test(x)) || nachAufg.length > vorherAufg)) maengel.push(`aucune ligne ln-postfach.aufgabe-erwartung neuve dans « Zu tun » après la confirmation (avant ${vorherAufg}, après ${nachAufg.length})`);
      if (maengel.length) return { statut: "FAIL", lu, grund: maengel.join(" ; ") };
      // Le Verlauf : la confirmation PUIS son retrait, avec le motif.
      const v = await zuView(page, o, "verlauf");
      if (!v.ok) return { statut: "BLOCKED", lu, grund: `geste joué et défait, mais le Verlauf ne s ouvre pas : ${v.grund}` };
      const spur = await warten(page, (m) => { const c = document.querySelector(".content"); const n = c ? ((c.textContent || "").split(m).length - 1) : 0; return n >= 2 ? n : false; }, [MOTIF], 20000);
      lu.verlauf_occurrences_du_motif = spur.ok ? spur.wert : 0;
      if (!spur.ok) return { statut: "BLOCKED", lu, grund: `geste joué et défait, mais le Verlauf ne montre pas deux fois le motif « ${MOTIF} » (confirmation puis retrait) dans son premier écran` };
      return { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  lnp-r8 · la file du Postfach : priorité motivée, aucune échéance inventée
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "lnp-r8", async () => {
      const re = await postfachOeffnen(page, o);
      if (!re.ok) return { statut: "BLOCKED", grund: `le Postfach ne se rouvre pas : ${re.grund}` };
      await sichtWaehlen(page, "zutun");
      const lu = {};
      const idx = await page.evaluate((lnp) => [...document.querySelectorAll(`${lnp} [data-anker="ln-postfach.zutun"] > [data-anker="ln-postfach.zeile"]`)]
        .findIndex((z) => !!z.querySelector('[data-anker="ln-postfach.aufgabe"]')), LNP);
      if (idx < 0) return { statut: "BLOCKED", grund: "aucune ligne de « Zu tun » ne porte de tâche de la file (ln-postfach.aufgabe)" };
      const zeileSel = `${LNP} [data-anker="ln-postfach.zutun"] > [data-anker="ln-postfach.zeile"]`;
      const vor = await page.evaluate((sel, i) => {
        const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
        const z = document.querySelectorAll(sel)[i];
        const ar = z.querySelector('[data-anker="ln-postfach.archivieren"]');
        return { aufgabe: t(z.querySelector('[data-anker="ln-postfach.aufgabe"]')), archivieren: ar ? { disabled: !!ar.disabled, title: ar.getAttribute("title") || "" } : null };
      }, zeileSel, idx);
      Object.assign(lu, vor);
      const k = await evaluateGeduldig(page, (sel, i) => { const z = document.querySelectorAll(sel)[i]; const b = z.querySelector('[data-anker="ln-postfach.prio"]'); if (!b || b.disabled) return b ? { ok: false, title: b.getAttribute("title") } : { ok: false }; b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return { ok: true }; }, zeileSel, idx);
      if (k.ok) {
        const f = await warten(page, (sel, i) => { const z = document.querySelectorAll(sel)[i]; return !!(z && z.querySelector('[data-anker="ln-postfach.prio-form"]')); }, [zeileSel, idx], 5000);
        lu.formulaire = f.ok ? await page.evaluate((sel, i) => {
          const z = document.querySelectorAll(sel)[i];
          const s = z.querySelector('[data-anker="ln-postfach.prio-speichern"]');
          const st = z.querySelector('[data-anker="ln-postfach.prio-stufe"]');
          return { stufen: st ? (st.options ? [...st.options].map((x) => x.value) : "JosanWahl") : null, grund: !!z.querySelector('[data-anker="ln-postfach.prio-grund"]'),
            speichern: s ? { disabled: !!s.disabled, title: s.getAttribute("title") || "" } : null };
        }, zeileSel, idx) : "le formulaire de priorité ne s est pas ouvert";
        await evaluateGeduldig(page, (sel, i) => { const z = document.querySelectorAll(sel)[i]; const b = z && z.querySelector('[data-anker="ln-postfach.prio"]'); if (b) b.click(); }, zeileSel, idx);
      } else lu.formulaire = `ln-postfach.prio fermé : ${JSON.stringify(k)}`;
      const maengel = [];
      if (deutsch && !/Keine Frist bekannt/.test(vor.aufgabe)) maengel.push("la tâche ne dit pas « Keine Frist bekannt »");
      if (vor.archivieren && (!vor.archivieren.disabled || !vor.archivieren.title)) maengel.push(`ln-postfach.archivieren rend ${JSON.stringify(vor.archivieren)} (attendu : grisé, title qui nomme l empêchement)`);
      if (lu.formulaire && lu.formulaire.speichern && (!lu.formulaire.speichern.disabled || !lu.formulaire.speichern.title)) maengel.push(`sans motif, prio-speichern rend ${JSON.stringify(lu.formulaire.speichern)}`);
      if (maengel.length) return { statut: "FAIL", lu, grund: maengel.join(" ; ") };
      return { statut: "BLOCKED", lu, grund: "une priorité posée par le manager ne redevient pas automatique (pas de porte de retour) et la file de la Geschäftsführung se lit sous un autre profil : semer une tâche du Postfach sur un dossier U310 et AUTORISER une priorité à sens unique ; « Keine Frist bekannt », archivieren grisé avec motif et prio-speichern refusé sans motif ont été lus" };
    });

    // ---------------------------------------------------------------
    //  lnp-r9 · la scène du §13, rejouée sur un monde inventé
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "lnp-r9", async () => ({
      statut: "BLOCKED",
      grund: "la scène enchaîne quatre écritures sans porte de retour (dépôt d un scan, Zuordnung, acceptation, réaffectation) : la jouer exige un monde inventé semé exprès (Kästen « Baustelle Muster A » et « Baustelle Beispiel B », Kunde InfraGO, Schichten du 27.09 au 01.10) et l autorisation de le consommer ; la sonde ne la joue pas sur le monde de campagne",
    }));

    restBlockiert(o, gespielt, "recette non jouée par la sonde (identifiant ajouté au registre après l écriture de la sonde ?)");
  },
};
