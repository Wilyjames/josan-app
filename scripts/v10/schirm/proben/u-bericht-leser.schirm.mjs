// ============================================================
//  01.10.2026 — CLAUSE 310 · U-SONDES, GROUPE 4 : LE BERICHT-LESER
//  (GESCHÄFTSFÜHRUNG > Berichte > un rapport).
//
//  Joue les quatre recettes de l'écran `bericht-leser` du registre et rend un
//  verdict par recette par `rezeptErgebnis` (./_u-beweis.mjs).
//
//  LU DANS LA SOURCE (01.10) :
//   · src/modules/koordination/components/BerichtLeser.jsx — les ancres
//     `bericht-leser*` ; `bericht-leser-gelesen` est une PASTILLE (pas un
//     geste) ; le geste d'un état est `bericht-leser-status-<état>` ;
//     `bericht-leser-aufgabe-unbekannt` dit « Die Aufgaben konnten nicht
//     gelesen werden » (la liste des tâches n'a pas été lue), PAS un lien
//     mort ; `bericht-leser-aufgabe-verweis` est le bouton « Verknüpfen »
//     (accrocher à une tâche existante) ; le champ de fichier caché `#blr-datei`
//     reçoit les pièces que `bericht-leser-anlage-waehlen` ouvre ;
//   · src/modules/koordination/components/GfCockpit.jsx (BerichteTab) — la
//     liste `.kf-liste > .kf-item`, la barre de filtres (`data-testid`
//     bericht-f-status / bericht-f-suche), et SURTOUT `lesen(b)` : ouvrir un
//     rapport POSE la marque de lecture (`berichtAlsGelesen`), un acte sans
//     retour, qui n'est un no-op que pour qui l'a déjà lu.
//
//  DONC LA SONDE N'OUVRE QUE DES RAPPORTS « U310 » (titre préfixé). bl-r1 à
//  bl-r3 prennent un rapport U310 DÉJÀ lu (filtre d'état « gelesen ») ; bl-r4,
//  dont l'objet est la première lecture, prend un rapport U310 « neu » et le
//  CONSOMME (il ne sera plus « jamais lu » au tour suivant : à ressemer).
//  La pièce de bl-r2 est déposée PUIS retirée par `bericht-leser-anlage-
//  entfernen`, sur le rapport U310 seulement.
//
//  Usage (l'intégratrice seule) :
//    JOSAN_V10_SCHIRM_RAPPORT=U-BERICHT-LESER.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master --filtre u-bericht-leser
// ============================================================
import { writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";
import { rezepteVon, rezeptErgebnis } from "./_u-beweis.mjs";
import { wahlSetzen } from "./_josan-wahl.mjs";

const SCHIRM = "bericht-leser";
// Lot H2 (08.10.2026) : dans le monde jetable (démo locale, JOSAN_U310_JETABLE=1), tout rapport du semis se joue.
const JETABLE = process.env.JOSAN_U310_JETABLE === "1";
const MARKE_SUCHE = JETABLE ? "" : "U310";
const istMarke = (x) => JETABLE || /^U310/i.test(x);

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

const FILTER = '[data-testid="bericht-filter"]';
const LESER = '[data-anker="gf-bericht-leser"] [data-anker="bericht-leser"]';
const KACHEL = ".kf-liste > .kf-item";

/** La liste des rapports telle que l'écran la montre (titres et position). */
const LISTE_LESEN = (sel) => ({
  titel: [...document.querySelectorAll(sel)].map((k) => ((k.querySelector(".kf-item-t") || {}).textContent || "").replace(/\s+/g, " ").replace(/^📄\s*/, "").trim()),
  suche: (document.querySelector('[data-testid="bericht-f-suche"]') || {}).value ?? null,
  status: (document.querySelector('[data-testid="bericht-f-status"]') || {}).value ?? null,
  scroll: Math.round((document.scrollingElement || document.documentElement).scrollTop),
});

/** Tout ce que le lecteur ouvert porte. */
const LESER_LESEN = (sel) => {
  const t = (e) => (e ? (e.textContent || "").replace(/\s+/g, " ").trim() : "");
  const l = document.querySelector(sel);
  if (!l) return null;
  const A = (a) => l.querySelector(`[data-anker="${a}"]`);
  const knopf = (a) => { const b = A(a); return b ? { disabled: !!b.disabled, title: b.getAttribute("title") || "" } : null; };
  const c = document.querySelector(".content");
  return {
    titel: t(l.querySelector(".blr-titel")),
    gelesen: t(A("bericht-leser-gelesen")), bearbeitet: t(A("bericht-leser-bearbeitet")),
    status: t(A("bericht-leser-status")), accuse: A("bericht-leser-accuse") ? t(A("bericht-leser-accuse")) : null,
    fehler: A("bericht-leser-fehler") ? t(A("bericht-leser-fehler")) : null,
    anlagen: [...l.querySelectorAll('[data-anker="bericht-leser-anlage"]')].map((x) => ({ texte: t(x),
      nachgereicht: x.querySelector('[data-anker="bericht-leser-anlage-nachgereicht"]') ? t(x.querySelector('[data-anker="bericht-leser-anlage-nachgereicht"]')) : null,
      entfernen: !!x.querySelector('[data-anker="bericht-leser-anlage-entfernen"]') })),
    entwurf: A("bericht-leser-anlage-entwurf") ? [...A("bericht-leser-anlage-entwurf").querySelectorAll("li")].map(t) : null,
    waehlen: knopf("bericht-leser-anlage-waehlen"), senden: knopf("bericht-leser-anlage-senden"),
    aufgabe_neu: knopf("bericht-leser-aufgabe-neu"), aufgabe_verweis: knopf("bericht-leser-aufgabe-verweis"),
    aufgabe_zeilen: [...l.querySelectorAll('[data-anker="bericht-leser-aufgabe-zeile"]')].map(t),
    aufgabe_unbekannt: A("bericht-leser-aufgabe-unbekannt") ? t(A("bericht-leser-aufgabe-unbekannt")) : null,
    befehle: [...l.querySelectorAll('[data-anker^="bericht-leser-status-"]')].map((b) => ({ a: b.getAttribute("data-anker"), disabled: !!b.disabled, title: b.getAttribute("title") || "" })),
    liste_sichtbar: !!document.querySelector(".kf-liste"), filtre_visible: !!document.querySelector('[data-testid="bericht-filter"]'),
    largeur: { leser: Math.round(l.getBoundingClientRect().width), content: c ? Math.round(c.getBoundingClientRect().width) : null },
  };
};

async function berichteOeffnen(page, o) {
  const nav = await zuView(page, o, "berichte");
  if (!nav.ok) return nav;
  const f = await ankerDa(page, FILTER, 40000);
  return f.ok ? { ok: true } : { ok: false, grund: "la barre de filtres des Berichte (data-testid bericht-filter) n est pas rendue en 40 s" };
}

/** Pose les deux filtres (deux gestes) et attend que la liste les reflète. */
async function filtern(page, status, suche) {
  // Lot H2 : le filtre de statut est une JosanWahl (clause 459) : on choisit l option par son libellé.
  const LABEL = { "": "alle Status", neu: "Neu", gelesen: "Gelesen", in_bearbeitung: "In Bearbeitung", erledigt: "Erledigt" };
  const s1 = await wahlSetzen(page, '[data-testid="bericht-f-status"]', LABEL[status] || status);
  if (!s1.ok) return s1;
  await schlaf(500);
  const s2 = await setzen(page, '[data-testid="bericht-f-suche"]', suche);
  if (!s2.ok) return s2;
  await warten(page, (v) => (document.querySelector('[data-testid="bericht-f-suche"]') || {}).value === v, [suche], 5000);
  await schlaf(400);
  return { ok: true, liste: await evaluateGeduldig(page, LISTE_LESEN, KACHEL) };
}

async function oeffnen(page, index) {
  const k = await klick(page, KACHEL, { index });
  if (!k.ok) return k;
  const da = await ankerDa(page, LESER, 15000);
  return da.ok ? { ok: true } : { ok: false, grund: "le lecteur (gf-bericht-leser) ne s est pas ouvert en 15 s" };
}

async function schliessen(page) {
  if (!(await page.evaluate((s) => !!document.querySelector(s), LESER))) return { ok: true };
  const k = await klick(page, '[data-anker="bericht-leser-schliessen"]');
  if (!k.ok) return k;
  const f = await ankerDa(page, FILTER, 10000);
  return f.ok ? { ok: true } : { ok: false, grund: "la liste ne revient pas après « Zurück zur Liste »" };
}

/** Un U310 déjà lu : le geste d'ouverture n'écrit plus rien pour ce lecteur. */
async function u310Gelesen(page) {
  const f = await filtern(page, "gelesen", MARKE_SUCHE);
  if (!f.ok) return { ok: false, grund: f.grund };
  const i = f.liste.titel.findIndex((x) => istMarke(x));
  return i >= 0 ? { ok: true, index: i, liste: f.liste } : { ok: false, liste: f.liste, grund: "aucun rapport U310 à l état « gelesen » : semer un rapport dont le titre commence par « U310 », l ouvrir une fois sous le master" };
}

/** Un PDF minimal, marqué U310, dans le dossier temporaire. */
function probePdf() {
  const pdf = "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n";
  const pfad = join(tmpdir(), `U310-probe-anhang-${Date.now()}.pdf`);
  writeFileSync(pfad, pdf, "latin1");
  return pfad;
}

export const probe = {
  nom: "u-bericht-leser",
  braucht: "sitzung",
  origine: "clause 310 — les quatre recettes de l'écran bericht-leser (registre schirme-nach-abbildung.json), jouées sur des rapports U310 du staging VT2609",
  joue: async (page, o) => {
    const gespielt = new Set();
    const a = await ankommen(page, o);
    if (!a.ok) { restBlockiert(o, gespielt, a.grund); return; }
    const nav = await berichteOeffnen(page, o);
    if (!nav.ok) { restBlockiert(o, gespielt, `Berichte non atteints : ${nav.grund}`); return; }

    // ---------------------------------------------------------------
    //  bl-r1 · le lecteur prend la page, et « Zurück » ne perd aucun filtre
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "bl-r1", async () => {
      const u = await u310Gelesen(page);
      if (!u.ok) return { statut: "BLOCKED", lu: u.liste ? { liste_filtree: u.liste } : undefined, grund: u.grund };
      // Lot H4 : la position de départ se lit APRÈS la mise en vue de la tuile (le clic de la sonde la centre
      // avant d'ouvrir) ; sinon on comparerait au retour une position que la sonde elle-même a changée.
      await page.evaluate((sel, i) => { const e = document.querySelectorAll(sel)[i]; if (e) e.scrollIntoView({ block: "center", behavior: "instant" }); }, KACHEL, u.index);
      await schlaf(400);
      const avant = { ...u.liste, scroll: (await evaluateGeduldig(page, LISTE_LESEN, KACHEL)).scroll };
      const auf = await oeffnen(page, u.index);
      if (!auf.ok) return { statut: "FAIL", lu: { avant }, grund: auf.grund };
      const l = await evaluateGeduldig(page, LESER_LESEN, LESER);
      const zu = await schliessen(page);
      const apres = await evaluateGeduldig(page, LISTE_LESEN, KACHEL);
      const lu = { avant, lecteur: { titel: l.titel, liste_visible: l.liste_sichtbar, filtre_visible: l.filtre_visible, largeur: l.largeur }, apres };
      const maengel = [];
      if (l.liste_sichtbar || l.filtre_visible) maengel.push("le lecteur ouvert laisse la liste ou la barre de filtres à l écran : il ne prend pas la page");
      if (l.largeur.content && l.largeur.leser < 0.5 * l.largeur.content) maengel.push(`le lecteur ne mesure que ${l.largeur.leser} px sur ${l.largeur.content}`);
      if (!zu.ok) maengel.push(`retour : ${zu.grund}`);
      if (apres.suche !== avant.suche || apres.status !== avant.status) maengel.push(`au retour les filtres ont changé (avant ${avant.status}/${avant.suche}, après ${apres.status}/${apres.suche})`);
      if (JSON.stringify(apres.titel) !== JSON.stringify(avant.titel)) maengel.push("au retour la liste n est plus la même");
      if (Math.abs(apres.scroll - avant.scroll) > 40) maengel.push(`au retour la position a changé (${avant.scroll} → ${apres.scroll} px)`);
      return maengel.length ? { statut: "FAIL", lu, grund: maengel.join(" ; ") } : { statut: "PASS", lu };
    });

    // ---------------------------------------------------------------
    //  bl-r2 · une pièce se joint, se relit et se retire (rapport U310)
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "bl-r2", async () => {
      const u = await u310Gelesen(page);
      if (!u.ok) return { statut: "BLOCKED", grund: u.grund };
      const auf = await oeffnen(page, u.index);
      if (!auf.ok) return { statut: "FAIL", grund: auf.grund };
      try {
        const l0 = await evaluateGeduldig(page, LESER_LESEN, LESER);
        const lu = { rapport: l0.titel, pieces_avant: l0.anlagen.length };
        if (!l0.waehlen || l0.waehlen.disabled) return { statut: "BLOCKED", lu, grund: `le dépôt d une pièce est fermé sur ce rapport : ${l0.waehlen ? l0.waehlen.title : "bericht-leser-anlage-waehlen absent"}` };
        const pfad = probePdf();
        const nom = pfad.split(/[\\/]/).pop();
        const champ = await page.$(`${LESER} input#blr-datei`);
        if (!champ) return { statut: "FAIL", lu, grund: "le champ de fichier #blr-datei du lecteur est absent" };
        await champ.uploadFile(pfad);
        await champ.dispose();
        const ent = await warten(page, (sel, n) => { const e = document.querySelector(`${sel} [data-anker="bericht-leser-anlage-entwurf"]`); return !!(e && (e.textContent || "").includes(n)); }, [LESER, nom], 8000);
        const l1 = await evaluateGeduldig(page, LESER_LESEN, LESER);
        lu.brouillon = l1.entwurf;
        lu.senden = l1.senden;
        if (!ent.ok) return { statut: "FAIL", lu, grund: "la pièce choisie n apparaît pas dans bericht-leser-anlage-entwurf avant l envoi" };
        const k = await klick(page, `${LESER} [data-anker="bericht-leser-anlage-senden"]`);
        if (!k.ok) return { statut: "FAIL", lu, grund: `bericht-leser-anlage-senden : ${k.grund}` };
        const da = await warten(page, (sel, n) => [...document.querySelectorAll(`${sel} [data-anker="bericht-leser-anlage"]`)].some((x) => (x.textContent || "").includes(n)) || (document.querySelector(`${sel} [data-anker="bericht-leser-fehler"]`) ? "fehler" : false), [LESER, nom], 30000);
        const l2 = await evaluateGeduldig(page, LESER_LESEN, LESER);
        const neu = l2.anlagen.find((x) => x.texte.includes(nom)) || null;
        lu.apres_envoi = { piece: neu, refus: l2.fehler };
        if (!da.ok || da.wert === "fehler" || !neu) return { statut: "FAIL", lu, grund: l2.fehler ? `l envoi a été refusé, et le refus est écrit dans bericht-leser-fehler : « ${l2.fehler} »` : "la pièce envoyée ne paraît pas dans la liste des pièces en 30 s" };
        // Le retrait, toujours tenté.
        let weg = { ok: false };
        if (neu.entfernen) {
          await page.evaluate((sel, n) => { const x = [...document.querySelectorAll(`${sel} [data-anker="bericht-leser-anlage"]`)].find((y) => (y.textContent || "").includes(n)); const b = x && x.querySelector('[data-anker="bericht-leser-anlage-entfernen"]'); if (b) { b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); } }, LESER, nom);
          weg = await warten(page, (sel, n) => ![...document.querySelectorAll(`${sel} [data-anker="bericht-leser-anlage"]`)].some((x) => (x.textContent || "").includes(n)), [LESER, nom], 20000);
        }
        lu.retrait = weg.ok;
        if (!weg.ok) return { statut: "FAIL", lu, grund: `la pièce « ${nom} » est restée sur le rapport ${l0.titel} (${neu.entfernen ? "le retrait n a pas abouti" : "aucun bouton bericht-leser-anlage-entfernen pour ce profil"}) : la retirer à la main` };
        const maengel = [];
        if (!neu.nachgereicht || !/\d{2}\.\d{2}/.test(neu.nachgereicht)) maengel.push(`après l envoi la pièce ne porte pas bericht-leser-anlage-nachgereicht avec sa date (lu : « ${neu.nachgereicht} »)`);
        lu.refus = l2.fehler || "aucun refus survenu (bericht-leser-fehler absent, l envoi a abouti)";
        return maengel.length ? { statut: "FAIL", lu, grund: maengel.join(" ; ") } : { statut: "PASS", lu };
      } finally {
        await schliessen(page);
      }
    });

    // ---------------------------------------------------------------
    //  bl-r3 · une tâche née du rapport garde son lien
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "bl-r3", async () => {
      const u = await u310Gelesen(page);
      const lu = {};
      if (u.ok) {
        const auf = await oeffnen(page, u.index);
        if (auf.ok) {
          const l = await evaluateGeduldig(page, LESER_LESEN, LESER);
          Object.assign(lu, { rapport: l.titel, aufgabe_neu: l.aufgabe_neu, aufgabe_verweis: l.aufgabe_verweis, taches_liees: l.aufgabe_zeilen, aufgabe_unbekannt: l.aufgabe_unbekannt });
          await schliessen(page);
        }
      }
      return { statut: "BLOCKED", lu, grund: "« Als Aufgabe übernehmen » crée une tâche qui ne s efface pas depuis cet écran (pas de porte de retour) : à autoriser sur un rapport U310. CONSTAT DU REGISTRE : bericht-leser-aufgabe-unbekannt dit « Die Aufgaben konnten nicht gelesen werden » (la liste des tâches n est pas lue), pas « référence perdue », et bericht-leser-aufgabe-verweis est « Verknüpfen » (accrocher à une tâche existante), pas l ouverture d un lien : la seconde moitié de la recette n a pas d objet dans la source" };
    });

    // ---------------------------------------------------------------
    //  bl-r4 · « Gelesen » est un accusé, pas un état inventé (U310 « neu », consommé)
    // ---------------------------------------------------------------
    await spielen(o, gespielt, "bl-r4", async () => {
      const f = await filtern(page, "neu", MARKE_SUCHE);
      if (!f.ok) return { statut: "BLOCKED", grund: f.grund };
      const i = f.liste.titel.findIndex((x) => istMarke(x));
      if (i < 0) return { statut: "BLOCKED", lu: { liste_filtree: f.liste }, grund: "aucun rapport U310 jamais ouvert (état « neu ») : en semer un (titre préfixé « U310 ») ; la recette le consomme, il faut le ressemer avant chaque tour" };
      const auf = await oeffnen(page, i);
      if (!auf.ok) return { statut: "FAIL", grund: auf.grund };
      try {
        const acc = await warten(page, (sel) => { const e = document.querySelector(`${sel} [data-anker="bericht-leser-accuse"]`); return e ? (e.textContent || "").replace(/\s+/g, " ").trim() : false; }, [LESER], 20000);
        const l = await evaluateGeduldig(page, LESER_LESEN, LESER);
        const lu = { rapport: l.titel, accuse: l.accuse, gelesen: l.gelesen, statut: l.status, bearbeitet: l.bearbeitet, gestes_d_etat: l.befehle.map((b) => b.a),
          note: "bericht-leser-gelesen est une pastille ; l accusé se pose à l ouverture (GfCockpit lesen → berichtAlsGelesen)" };
        const maengel = [];
        if (!acc.ok) maengel.push("à la première ouverture, bericht-leser-accuse n apparaît pas en 20 s");
        else if (!/\d{2}\.\d{2}\.\d{2,4}/.test(acc.wert)) maengel.push(`bericht-leser-accuse ne dit pas QUAND : « ${acc.wert} »`);
        if (a.deutsch && !/gelesen/i.test(l.status)) maengel.push(`bericht-leser-status dit « ${l.status} » et non « Gelesen »`);
        if (a.deutsch && !/Noch nicht bearbeitet/.test(l.bearbeitet)) maengel.push(`bericht-leser-bearbeitet dit « ${l.bearbeitet} » : un état « bearbeitet » est apparu sans geste`);
        return maengel.length ? { statut: "FAIL", lu, grund: maengel.join(" ; ") } : { statut: "PASS", lu };
      } finally {
        await schliessen(page);
        await filtern(page, "", "");
      }
    });

    restBlockiert(o, gespielt, "recette non jouée par la sonde (identifiant ajouté au registre après l écriture de la sonde ?)");
  },
};
