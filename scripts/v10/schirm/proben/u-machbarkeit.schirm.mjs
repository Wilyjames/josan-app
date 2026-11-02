// ============================================================
//  01.10.2026 — CLAUSE 310 · U-SONDES, GROUPE 4 : « MACHBARKEIT PRÜFEN »
//  (PROJEKTE > un projet > section MACHBARKEIT PRÜFEN).
//
//  Joue les trois recettes de l'écran `machbarkeit` du registre et rend un
//  verdict par recette par `rezeptErgebnis` (./_u-beweis.mjs).
//
//  LU DANS LA SOURCE (01.10) :
//   · src/modules/projekte/components/ProjekteBereich.jsx — un projet s'ouvre
//     par sa carte `.kf-item.klickbar[role=button]` (état local, rien
//     n'écrit) ; la section vit sous `machbarkeit.tor` ;
//   · src/modules/projekte/components/MachbarkeitPanel.jsx — le formulaire
//     `machbarkeit.anfrage` dont les CHAMPS n'ont pas d'ancre (constat : ils se
//     visent par leur place, dans l'ordre du JSX : Baustelle, von, bis,
//     Uhrzeit, puis par fonction un select et un nombre `input.w-kurz`) ;
//     `machbarkeit.pruefen` ne fait que poser l'Anfrage dans l'état local
//     (`setLauf`) : la simulation monte alors et LIT ses sources, sans rien
//     écrire ; `machbarkeit.stand` (pastilles « Nicht gelesen: <source> » et
//     la phrase « Simulation — es wird nichts geschrieben. »),
//     `machbarkeit.zeile-<i>`, `machbarkeit.option-A|B|C` ;
//     `machbarkeit.variante.speichern` et `machbarkeit.annehmen-<i>` écrivent
//     au projet et au Verlauf, et sonnent chez le Teamleiter.
//   · src/lib/zwilling/machbarkeit.js — les phrases (OPTION_A_KEIN_ERSATZ,
//     PREIS_FEHLT, SIMULATION, NICHT_BEURTEILBAR).
//
//  LECTURE SEULE. mb-r1 demande 40 personnes par vacation pour être SÛR
//  qu'une nuit reste découverte ; mb-r2 coupe le réseau de la page
//  (`page.setOfflineMode`) le temps du clic, pour que les sources lues au
//  montage de la simulation restent muettes, puis le rend, dans un `finally`.
//  mb-r3 (variante, acceptation, cloche du Teamleiter) écrit sans retour :
//  BLOCKED, et la sonde ne lit que ce qui se lit sans écrire.
//
//  Usage (l'intégratrice seule) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-MACHBARKEIT.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-machbarkeit
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";
import { wahlSetzen } from "./_josan-wahl.mjs";

const SCHIRM = "machbarkeit";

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

const ANF = '[data-anker="machbarkeit.anfrage"]';
const SIM = '[data-anker="machbarkeit.simulation"]';
const PROJEKT_KARTE = '.kf-item.klickbar[role="button"]';

/** Ouvre PROJEKTE, puis un projet (U310 d'abord, sinon le premier). */
async function projektOeffnen(page, o) {
  const nav = await zuView(page, o, "projekte");
  if (!nav.ok) return nav;
  const liste = await warten(page, (sel) => document.querySelectorAll(`.content ${sel} .kf-item-t`).length, [PROJEKT_KARTE], 40000);
  if (!liste.ok) return { ok: false, grund: "aucune carte de projet en 40 s sous PROJEKTE (morceau chargé à la demande encore en squelette, ou aucun projet)" };
  const wahl = await page.evaluate((sel) => {
    const karten = [...document.querySelectorAll(`.content ${sel}`)].filter((k) => k.querySelector(".kf-item-t") && (k.textContent || "").includes("📁"));
    const titel = karten.map((k) => (k.querySelector(".kf-item-t").textContent || "").trim());
    const i = titel.findIndex((x) => /^U310/i.test(x));
    return { titel: titel.slice(0, 12), index: i >= 0 ? i : 0, u310: i >= 0 };
  }, PROJEKT_KARTE);
  const k = await evaluateGeduldig(page, (sel, i) => {
    const karten = [...document.querySelectorAll(`.content ${sel}`)].filter((x) => x.querySelector(".kf-item-t") && (x.textContent || "").includes("📁"));
    const c = karten[i];
    if (!c) return false;
    c.scrollIntoView({ block: "center", behavior: "instant" });
    c.click();
    return true;
  }, PROJEKT_KARTE, wahl.index);
  if (!k) return { ok: false, grund: "la carte du projet choisi a disparu" };
  const p = await ankerDa(page, '[data-anker="machbarkeit.panel"]', 20000);
  if (!p.ok) return { ok: false, grund: "machbarkeit.panel absent 20 s après l ouverture du projet" };
  return { ok: true, projekt: wahl.titel[wahl.index], u310: wahl.u310 };
}

const isoIn = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

/** Remplit l'Anfrage : période (si vide), horaire, une fonction × 40. */
async function anfrageFuellen(page) {
  const lu = {};
  const daten = await page.evaluate((s) => [...document.querySelectorAll(`${s} input[type="date"]`)].map((i) => i.value), ANF);
  lu.periode_du_projet = daten;
  if (!daten[0]) { const r = await setzen(page, 'input[type="date"]', isoIn(14), { innerhalb: ANF, index: 0 }); if (!r.ok) return { ok: false, grund: `von : ${r.grund}`, lu }; }
  if (!daten[1]) { const r = await setzen(page, 'input[type="date"]', isoIn(16), { innerhalb: ANF, index: 1 }); if (!r.ok) return { ok: false, grund: `bis : ${r.grund}`, lu }; }
  // Lot H4 (517) : le formulaire a changé depuis le 01.10 (Uhrzeit en deuxième place, la fonction est une
  // JosanWahl depuis la clause 459). Le champ d'heure se vise par son exemple, la fonction par sa liste.
  const u = await setzen(page, 'input[placeholder="22:00-06:00"]', "22:00-06:00", { innerhalb: ANF });
  if (!u.ok) return { ok: false, grund: `Uhrzeit : ${u.grund}`, lu };
  const w = await wahlSetzen(page, `${ANF} .mbk-funktion .jw-knopf`, 1);
  if (!w.ok) return { ok: false, grund: `Funktion : ${w.grund}`, lu };
  const code = String(w.text || "").split(" ")[0];
  await schlaf(200);
  const n = await setzen(page, "input.w-kurz", "40", { innerhalb: ANF });
  if (!n.ok) return { ok: false, grund: `Anzahl : ${n.grund}`, lu };
  await schlaf(200);
  lu.anfrage = await page.evaluate((s) => ({
    dates: [...document.querySelectorAll(`${s} input[type="date"]`)].map((i) => i.value),
    uhrzeit: (document.querySelector(`${s} input[placeholder="22:00-06:00"]`) || {}).value,
    funktion: ((document.querySelector(`${s} .mbk-funktion .jw-wert`) || {}).textContent || "").trim(), anzahl: (document.querySelector(`${s} input.w-kurz`) || {}).value,
  }), ANF);
  return { ok: true, lu, code };
}

const SIM_LESEN = (sel) => {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const s = document.querySelector(sel);
  if (!s) return null;
  const A = (a) => s.querySelector(`[data-anker="${a}"]`);
  const st = A("machbarkeit.stand");
  return {
    stand: t(st), nicht_gelesen: st ? [...st.querySelectorAll(".kf-chip.orange")].map(t) : [],
    hinweis: st ? t(st.querySelector(".kf-chip.grau")) : "",
    kein_ergebnis: !A("machbarkeit.tabelle"),
    zeilen: [...s.querySelectorAll('[data-anker^="machbarkeit.zeile-"]')].map((z) => {
      const td = z.querySelectorAll("td");
      return { anker: z.getAttribute("data-anker"), titel: t(td[0] && td[0].querySelector("b")), status: t(td[1] && td[1].querySelector(".kf-chip")),
        texte: t(td[1]), vorbehalt: !!(td[1] && td[1].querySelector(".fns")),
        fehlt: td[2] ? [...td[2].querySelectorAll(".kf-chip.rot")].map(t) : [],
        ausgeschlossen: td[2] ? [...td[2].querySelectorAll("details")].map((d) => t(d)).slice(0, 4) : [] };
    }),
    option_a: A("machbarkeit.option-A") ? { texte: t(A("machbarkeit.option-A")).slice(0, 600), puces_rouges: [...A("machbarkeit.option-A").querySelectorAll(".kf-chip.rot")].map(t), puces_orange: [...A("machbarkeit.option-A").querySelectorAll(".kf-chip.orange")].map(t) } : null,
    option_b: A("machbarkeit.option-B") ? { texte: t(A("machbarkeit.option-B")).slice(0, 400), preis_fehlt: [...A("machbarkeit.option-B").querySelectorAll(".kf-chip.orange")].map(t), lignes: A("machbarkeit.option-B").querySelectorAll(".fns").length } : null,
    variante: A("machbarkeit.variante") ? (() => { const b = A("machbarkeit.variante.speichern"); return { speichern: b ? { disabled: !!b.disabled } : null }; })() : null,
  };
};

async function pruefen(page) {
  const k = await klick(page, '[data-anker="machbarkeit.pruefen"]');
  if (!k.ok) return k;
  const da = await ankerDa(page, SIM, 10000);
  return da.ok ? { ok: true } : { ok: false, grund: "machbarkeit.simulation ne monte pas 10 s après machbarkeit.pruefen" };
}

// ------------------------------------------------------------
//  Lot H4 (517), MONDE JETABLE : mb-r3 se joue entière. La variante est
//  enregistrée sous l'Administrator, l'acceptation sous la Geschäftsführung
//  (changement de tuile, page non rechargée : le monde de démo survit), le
//  Wochenplan et la cloche du Teamleiter se lisent au magasin de l'app (module
//  servi par Vite, la même instance que l'écran).
// ------------------------------------------------------------
const MAGAZIN = (was) => (async (w) => {
  const st = await import("/src/lib/storage.js");
  const M = st.MEM || {};
  if (w === "plan") return Object.keys(M).filter((k) => /^plan:/.test(k)).sort().map((k) => k + JSON.stringify(M[k]).length + ":" + JSON.stringify(M[k]).split("").reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)).join("|");
  if (w === "verlauf") return ((await st.sGet("state:eventlog", [])) || []).filter((e) => e && /variante|machbarkeit/i.test(String(e.aktion))).map((e) => String(e.aktion));
  // La cloche de la démo vit dans la mémoire du module des notifications : on la lit sous le profil du Teamleiter.
  const nr = await import("/src/modules/notifications/repository.js");
  const l = (await nr.notificationsRepository.list({ art: "dispo", drole: "teamleiter" })) || [];
  return l.filter((n) => n && /unter Bedingungen angenommen/i.test(String(n.titel || "") + String(n.text || ""))).map((n) => ({ an: n.an || null, titel: String(n.titel || "").slice(0, 80), text: String(n.text || "").slice(0, 160) }));
})(was);
async function kachel(page, name) {
  await page.evaluate(() => { const k = document.querySelector(".side-wechsel"); if (k) k.click(); });
  await warten(page, () => !!document.querySelector(".pw-tile"), [], 20000);
  const ok = await page.evaluate((n) => { const t = [...document.querySelectorAll(".pw-tile")].find((e) => (e.querySelector(".pw-role")?.textContent || "").trim() === n); if (!t) return false; t.click(); return true; }, name);
  await schlaf(2500);
  return ok;
}
async function mb3Jetable(page, o, lu) {
  if (!(await page.$('[data-anker="machbarkeit.variante"]'))) {
    const f = await anfrageFuellen(page); if (!f.ok) return { statut: "BLOCKED", lu, grund: `Anfrage : ${f.grund}` };
    const p = await pruefen(page); if (!p.ok) return { statut: "BLOCKED", lu, grund: p.grund };
    await schlaf(1500);
  }
  if (!(await page.$('[data-anker="machbarkeit.variante"]'))) return { statut: "BLOCKED", lu, grund: "le formulaire de variante (machbarkeit.variante) n est pas offert à ce profil" };
  const plan0 = await page.evaluate(MAGAZIN, "plan");
  const v0 = await page.evaluate(MAGAZIN, "verlauf");
  const w = await wahlSetzen(page, '[data-anker="machbarkeit.variante"] .jw-knopf', 1);
  if (!w.ok) return { statut: "BLOCKED", lu, grund: `aucune option de variante : ${w.grund}` };
  const grund = "Lot H4 Probe: Nachtschichten auf zwei Teams verteilen";
  await setzen(page, '[data-anker="machbarkeit.variante"] input.inp', grund);
  await schlaf(300);
  const n0 = await page.evaluate(() => document.querySelectorAll('[data-anker="machbarkeit.varianten"] .kf-item').length);
  await klick(page, '[data-anker="machbarkeit.variante.speichern"]');
  const gespeichert = await warten(page, (n) => document.querySelectorAll('[data-anker="machbarkeit.varianten"] .kf-item').length > n, [n0], 10000);
  const liste = () => page.evaluate(() => [...document.querySelectorAll('[data-anker="machbarkeit.varianten"] .kf-item')].map((x) => (x.textContent || "").replace(/\s+/g, " ").trim().slice(0, 300)));
  const nachSpeichern = (await liste()).slice(-1)[0] || null;
  lu.variante = { option: w.text, gespeichert: gespeichert.ok, ligne: nachSpeichern };
  if (!gespeichert.ok) return { statut: "FAIL", lu, grund: "« Variante speichern » n ajoute aucune variante à machbarkeit.varianten" };
  // L'acceptation, second geste, sous la Geschäftsführung.
  const gf = await kachel(page, "Geschäftsführung");
  if (!gf) return { statut: "BLOCKED", lu, grund: "la tuile Geschäftsführung n a pas pu être choisie" };
  const pr2 = await projektOeffnen(page, o);
  if (!pr2.ok) return { statut: "BLOCKED", lu, grund: `projet non rouvert sous la Geschäftsführung : ${pr2.grund}` };
  await warten(page, () => !!document.querySelector('[data-anker^="machbarkeit.annehmen-"]'), [], 15000);
  const idx = await page.evaluate(() => { const b = [...document.querySelectorAll('[data-anker^="machbarkeit.annehmen-"]')]; const x = b[b.length - 1]; return x ? x.getAttribute("data-anker") : null; });
  if (!idx) return { statut: "FAIL", lu, grund: "sous la Geschäftsführung, la variante enregistrée n offre pas « Unter Bedingungen annehmen »" };
  await page.evaluate((a) => { const b = document.querySelector(`[data-anker="${a}"]`); const it = b.closest(".kf-item"); const ta = it.querySelector("textarea"); const ins = it.querySelectorAll("input.inp");
    const set = (e, v, p) => { Object.getOwnPropertyDescriptor(p, "value").set.call(e, v); e.dispatchEvent(new Event("input", { bubbles: true })); };
    set(ta, "Zweites Team bis Freitag bestätigt\nUnterkunft für drei Nächte gebucht", HTMLTextAreaElement.prototype); set(ins[ins.length - 1], "Lot H4 Probe: Kunde akzeptiert Bedingungen", HTMLInputElement.prototype); }, idx);
  await schlaf(300);
  await klick(page, `[data-anker="${idx}"]`);
  const ang = await warten(page, () => [...document.querySelectorAll('[data-anker="machbarkeit.varianten"] .kf-item')].some((x) => /Angenommen von/.test(x.textContent || "")), [], 10000);
  await schlaf(1200);
  const nachAnnahme = (await liste()).find((x) => /Angenommen von/.test(x)) || null;
  const plan1 = await page.evaluate(MAGAZIN, "plan");
  const v1 = await page.evaluate(MAGAZIN, "verlauf");
  const glocke = await page.evaluate(MAGAZIN, "glocke");
  lu.annahme = { ligne: nachAnnahme, verlauf_neu: v1.slice(v0.length), plan_inchange: plan0 === plan1, cloche: glocke };
  const fehlt = [];
  if (!/Grund: Lot H4 Probe/.test(nachSpeichern || "") || !/ · \d/.test(nachSpeichern || "")) fehlt.push("la variante ne porte pas son auteur, son heure et son motif");
  if (!ang.ok || !/Bedingungen: Zweites Team/.test(nachAnnahme || "")) fehlt.push("la variante ne passe pas à « Angenommen » avec ses conditions");
  if (lu.annahme.verlauf_neu.length < 2) fehlt.push(`le Verlauf ne gagne pas les deux lignes (lu : ${JSON.stringify(lu.annahme.verlauf_neu)})`);
  if (!lu.annahme.plan_inchange) fehlt.push("le Wochenplan a bougé");
  if (!glocke.some((g) => /teamleiter/i.test(String(g.an)) && /nicht|noch/i.test(g.text + g.titel))) fehlt.push(`la cloche du Teamleiter « Auftrag unter Bedingungen angenommen » qui dit que le plan n est pas encore modifié manque (lu : ${JSON.stringify(glocke)})`);
  await kachel(page, "Administrator");
  return fehlt.length ? { statut: "FAIL", lu, grund: fehlt.join(" ; ") } : { statut: "PASS", lu };
}

export const probe = {
  nom: "u-machbarkeit",
  braucht: "sitzung",
  origine: "clause 310 — les trois recettes de l'écran machbarkeit (registre schirme-nach-abbildung.json), jouées dans la fiche d'un projet du staging VT2609, en simulation",
  joue: async (page, o) => {
    const gespielt = new Set();
    const a = await ankommen(page, o);
    if (!a.ok) { restBlockiert(o, gespielt, a.grund); return; }
    let pr = await projektOeffnen(page, o);
    o.mesure("u_mb_projet", pr);
    if (!pr.ok) { restBlockiert(o, gespielt, `projet non ouvert : ${pr.grund}`); return; }

    // ---------------------------------------------------------------
    //  mb-r1 · le tableau du §1, les nuits découvertes, les options A et B
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "mb-r1", async () => {
      const f = await anfrageFuellen(page);
      if (!f.ok) return { statut: "FAIL", lu: f.lu, grund: f.grund };
      const p = await pruefen(page);
      if (!p.ok) return { statut: "FAIL", lu: f.lu, grund: p.grund };
      // Les sources se lisent au montage : on attend qu'elles aient répondu.
      const ruhig = await warten(page, (sel) => { const s = document.querySelector(`${sel} [data-anker="machbarkeit.stand"]`); return !!(s && !s.querySelector(".kf-chip.orange")); }, [SIM], 30000);
      const s = await evaluateGeduldig(page, SIM_LESEN, SIM);
      const lu = { projet: pr.projekt, ...f.lu, sources_lues: ruhig.ok, stand: s.stand, zeilen: s.zeilen.map((z) => ({ titel: z.titel, status: z.status, fehlt: z.fehlt, ausgeschlossen: z.ausgeschlossen })), option_a: s.option_a, option_b: s.option_b };
      if (s.kein_ergebnis) return { statut: "FAIL", lu, grund: "après « Machbarkeit prüfen », aucune machbarkeit.tabelle (Kein Ergebnis : Zeitraum, Funktionen, Wochenplan ou Stammdaten manquent)" };
      if (!ruhig.ok) return { statut: "BLOCKED", lu, grund: `des sources restent « Nicht gelesen » 30 s après le clic (${JSON.stringify(s.nicht_gelesen)}) : le tableau n est pas jugeable` };
      const maengel = [];
      const fn = s.zeilen.filter((z) => !["Material", "Unterkunft", "Wirtschaft"].includes(z.titel));
      if (fn.length !== 1) maengel.push(`machbarkeit.tabelle porte ${fn.length} ligne(s) de fonction pour une fonction demandée`);
      if (a.deutsch) {
        const fin = s.zeilen.slice(-3).map((z) => z.titel);
        if (JSON.stringify(fin) !== JSON.stringify(["Material", "Unterkunft", "Wirtschaft"])) maengel.push(`les trois dernières lignes sont ${JSON.stringify(fin)}, pas Material, Unterkunft, Wirtschaft`);
      }
      const nacht = fn[0] && fn[0].fehlt.find((x) => /fehlt/.test(x) || /\d/.test(x));
      if (!nacht) maengel.push("avec 40 personnes par vacation, aucune nuit ne se lit « fehlt »");
      if (fn[0] && fn[0].ausgeschlossen.some((x) => !/:/.test(x))) maengel.push("un exclu ne porte pas son motif (« Nom: motif »)");
      if (!s.option_a) maengel.push("machbarkeit.option-A absent alors qu une nuit est découverte");
      else if (a.deutsch && s.option_a.puces_rouges.length && !s.option_a.puces_rouges.every((x) => /Am Ursprung ist kein Ersatz in Sicht/.test(x))) maengel.push(`une pastille rouge de l option A ne dit pas « Am Ursprung ist kein Ersatz in Sicht » : ${JSON.stringify(s.option_a.puces_rouges)}`);
      if (!s.option_b) maengel.push("machbarkeit.option-B absent");
      else if (a.deutsch && (!s.option_b.preis_fehlt.length || s.option_b.preis_fehlt.some((x) => x !== "Preis fehlt"))) maengel.push(`sans prix saisi, l option B ne dit pas « Preis fehlt » : ${JSON.stringify(s.option_b.preis_fehlt)}`);
      if (maengel.length) return { statut: "FAIL", lu, grund: maengel.join(" ; ") };
      lu.notes = [fn[0] && fn[0].ausgeschlossen.length ? "exclus lus avec leur motif" : "aucun exclu ce jour-là (la nuit est découverte par le nombre)",
        s.option_a && s.option_a.puces_rouges.length ? "option A : personne et vacation d origine nommées" : "option A : aucun candidat déplaçable (phrase « Niemand … » ou équivalent)"];
      return { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  mb-r2 · une source non lue ne rend pas « faisable »
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "mb-r2", async () => {
      // Une page NEUVE : les sources de la simulation ne sont pas encore dans
      // le cache des requêtes, et le réseau se coupe le temps du clic.
      const neu = await ankommen(page, o);
      if (!neu.ok) return { statut: "BLOCKED", grund: neu.grund };
      pr = await projektOeffnen(page, o);
      if (!pr.ok) return { statut: "BLOCKED", grund: `projet non rouvert : ${pr.grund}` };
      const f = await anfrageFuellen(page);
      if (!f.ok) return { statut: "BLOCKED", lu: f.lu, grund: f.grund };
      let s = null;
      try {
        await page.setOfflineMode(true);
        const p = await pruefen(page);
        if (!p.ok) return { statut: "BLOCKED", grund: `hors ligne : ${p.grund}` };
        await schlaf(600);
        s = await evaluateGeduldig(page, SIM_LESEN, SIM);
      } finally {
        await page.setOfflineMode(false);
      }
      const lu = { projet: pr.projekt, stand: s.stand, nicht_gelesen: s.nicht_gelesen, hinweis: s.hinweis,
        zeilen: s.zeilen.map((z) => ({ titel: z.titel, status: z.status, vorbehalt: z.vorbehalt })) };
      const maengel = [];
      if (!/Simulation — es wird nichts geschrieben\./.test(s.stand) && a.deutsch) maengel.push(`machbarkeit.stand ne dit pas « Simulation — es wird nichts geschrieben. » (lu : « ${s.stand} »)`);
      const gedecktTrotz = s.zeilen.filter((z) => z.vorbehalt && (a.deutsch ? z.status === "Gedeckt" : false));
      if (gedecktTrotz.length) maengel.push(`une ligne qui n a pas pu juger dit « Gedeckt » : ${JSON.stringify(gedecktTrotz.map((z) => z.titel))}`);
      if (maengel.length) return { statut: "FAIL", lu, grund: maengel.join(" ; ") };
      if (!s.nicht_gelesen.length) {
        return { statut: "BLOCKED", lu, grund: "même hors ligne, toutes les sources étaient déjà lues (cache de la session) : la précondition « source muette » n a pas pu être produite" };
      }
      if (a.deutsch && !s.zeilen.some((z) => z.status === "Nicht beurteilbar")) {
        lu.note = "aucune ligne « Nicht beurteilbar » : les sources muettes ne touchent peut-être aucune ligne de fonction";
      }
      return { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  mb-r3 · la variante est tracée, l'acceptation est un second geste
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "mb-r3", async () => {
      const lu = { projet: pr.projekt, projet_u310: !!pr.u310 };
      const s = await evaluateGeduldig(page, SIM_LESEN, SIM).catch(() => null);
      if (s) lu.formulaire_variante = s.variante;
      lu.varianten = await page.evaluate(() => { const v = document.querySelector('[data-anker="machbarkeit.varianten"]'); return v ? (v.textContent || "").replace(/\s+/g, " ").trim().slice(0, 400) : null; });
      if (s && s.variante && s.variante.speichern && !s.variante.speichern.disabled) {
        return { statut: "FAIL", lu, grund: "sans option ni motif, machbarkeit.variante.speichern est actif" };
      }
      if (process.env.JOSAN_U310_JETABLE === "1") return mb3Jetable(page, o, lu);
      return { statut: "BLOCKED", lu, grund: "« Variante speichern » et « Unter Bedingungen annehmen » écrivent au projet et au Verlauf sans retour (« Verwerfen » marque, n efface pas), et la cloche du Teamleiter se lit sous SON profil : semer un projet U310 et AUTORISER une variante et une acceptation à sens unique, avec un second profil (teamleiter) pour la cloche et une lecture du Wochenplan inchangé" };
    });

    restBlockiert(o, gespielt, "recette non jouée par la sonde (identifiant ajouté au registre après l écriture de la sonde ?)");
  },
};
