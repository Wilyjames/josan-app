// ============================================================
//  VT2609 · CE QUE LES DEUX RECETTES DU COVOITURAGE PARTAGENT (11.09.2026).
//
//  DEUX ÉCRANS, DEUX LANGUES.
//  ① Le profil `fahrgemeinschaft` (compte de bureau, allemand — aucun des 14
//     profils du sol ne porte de langue) travaille dans
//     `FahrgemeinschaftBereich.jsx` : cinq segments, un champ de jour, et
//     l'onglet Vorschläge qui porte l'analyse (§6), la confirmation avec
//     Treffpunkt (§12) et la section des FG DÉCIDÉES du jour (§11).
//  ② Les quinze Mitarbeiter portent CHACUN sa langue (datensatz.json :
//     de/tr/fr/en/ro/pl). Du côté du Mitarbeiter on ne lit donc AUCUN mot :
//     pictogrammes (universels, posés par le code), classes de la maison
//     (`kf-item`, `kf-chip blau|rot`), position fixe du tabbar.
//
//  LES REPÈRES, LUS DANS LE CODE AVANT D'ÊTRE ÉCRITS ICI :
//   · segments du Bereich : `.seg2.wide button`, chacun préfixé de son
//     pictogramme — 🎯 Vorschläge, 🚗 Fahrten, 🧐 Nicht optimiert,
//     ⚠ Probleme, 📊 Statistik (FahrgemeinschaftBereich.jsx l.258-266).
//   · les DEUX sections de l'onglet Vorschläge se distinguent par leur
//     `.sec-n` : « 🎯 » pour les propositions, « ✓ » pour les FG décidées du
//     jour (FgVorschlaege.jsx l.203 et l.373). Aucun titre traduit n'est lu.
//   · la carte d'une proposition et celle d'une FG décidée sont toutes deux
//     des `.uk-karte` ; le STATUT se lit à la COULEUR de sa `.wchip`
//     (STATUS_FARBE : Bestätigt → `green`, Abgelehnt → `red`…), jamais au mot.
//   · côté Mitarbeiter : `MaFahrgemeinschaftPanel` (App.jsx l.13309) rend une
//     `.kf-item.blau` par FG, titrée « 🚗 <Baustelle> · <date ISO> », avec sa
//     `.kf-chip` (`blau` = à jour, `rot` = Problem) et ses boutons préfixés
//     ✓ (Ich komme), ↩ (Zusage zurückziehen), ⚠ (Problem melden),
//     ✗ (Kann nicht mitfahren — passager seulement).
// ============================================================
import { warten, DATENSATZ } from "./_vt2609-kampagne.mjs";

const N = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Les adresses privées des quinze — ce qui NE DOIT PAS apparaître sur une
 *  Fahrgemeinschaft confirmée (§12 : le Treffpunkt remplace les domiciles). */
export const PRIVATADRESSEN = (DATENSATZ.mitarbeiter || [])
  .map((m) => String(m.startpunkt || "").split(",")[0].trim()).filter(Boolean);

// ------------------------------------------------------------
//  ① L'ÉCRAN DU PROFIL fahrgemeinschaft
// ------------------------------------------------------------

/** Le champ de jour du Bereich (`.kf-lt-akt input[type=date]`, le premier de
 *  l'écran) — posé par la valeur ISO, jamais par frappe. */
export async function tagSetzen(page, iso) {
  const ok = await page.evaluate((d) => {
    const el = document.querySelector(".kf-lt-akt input[type=date]") || document.querySelector("input[type=date]");
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    el.focus(); setter.call(el, d);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    el.blur();
    return el.value === d;
  }, iso);
  await warten(1400);
  return ok;
}

/** Le segment dont le libellé COMMENCE par ce pictogramme (jamais son mot). */
export async function segmentZu(page, picto) {
  const ok = await page.evaluate((p) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".fg-bereich .seg2.wide button, .seg2.wide button")]
      .find((x) => n(x.innerText).startsWith(p));
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, picto);
  await warten(1200);
  return ok;
}

// ------------------------------------------------------------
//  08.10.2026, audit du lot 5 (LAUF 3). LE SÉLECTEUR N'EST PLUS UN <select>.
//  Clause 459 : FgVorschlaege.jsx rend le choix de la Baustelle par une
//  JosanWahl (ancre `fg.baustelle-wahl` posée sur le BOUTON `.jw-knopf`) ;
//  ses lignes n'existent dans le DOM que feuille ouverte, dans le corps du
//  document (`.jw-blatt .jw-zeile .jw-zeile-t`, createPortal). Les deux
//  helpers ci-dessous cherchaient `select` avec une option « 👷 » : sur la
//  JosanWahl ils rendaient « aucune Baustelle ne réunit deux hommes » et
//  « la Baustelle n'est pas dans le sélecteur », deux BLOCKED d'instrument
//  qui accusaient le plan du jour. Ils lisent maintenant la liste de la
//  maison, et servent encore un <select> natif comme avant.
// ------------------------------------------------------------
const WAHL = '[data-anker="fg.baustelle-wahl"]';

/** Ouvre la feuille de la JosanWahl (si ce n'est pas un <select> natif) et
 *  rend ses lignes ; `waehle` (texte de début) clique la ligne qui commence
 *  par lui. Rend { art: "nativ"|"jw"|null, opts:[{value,text}], gewaehlt }. */
async function wahlLesenOderSetzen(page, waehle = null) {
  const nativ = await page.evaluate(({ sel, nom }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    let e = document.querySelector(sel);
    if (!e || e.tagName !== "SELECT") {
      // Repli : l'ancien <select> sans ancre, reconnu à ses options « 👷 ».
      const s = [...document.querySelectorAll("select")].find((x) => [...x.options].some((o) => /👷/.test(o.text)));
      if (s) e = s; else if (e) return null; else return { art: null, opts: [] };
    }
    const opts = [...e.options].map((o) => ({ value: o.value, text: n(o.text) })).filter((o) => o.value);
    if (nom == null) return { art: "nativ", opts };
    const opt = [...e.options].find((o) => n(o.text).startsWith(nom));
    if (!opt) return { art: "nativ", opts, gewaehlt: false };
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(e, opt.value);
    e.dispatchEvent(new Event("change", { bubbles: true }));
    return { art: "nativ", opts, gewaehlt: true };
  }, { sel: WAHL, nom: waehle });
  if (nativ) return nativ;
  const auf = await page.evaluate((sel) => {
    const k = document.querySelector(sel);
    if (!k || k.disabled) return false;
    if (k.getAttribute("aria-expanded") !== "true") { k.scrollIntoView({ block: "center", behavior: "instant" }); k.click(); }
    return true;
  }, WAHL);
  if (!auf) return { art: "jw", opts: [], gewaehlt: false };
  let r = null;
  for (let i = 0; i < 8; i++) {
    await warten(250);
    r = await page.evaluate((nom) => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
      const zeilen = [...document.querySelectorAll(".jw-blatt .jw-zeile")];
      if (!zeilen.length) return null;
      // Seules les lignes « (n 👷) » sont des Baustellen ; « — an diesem Tag
      // niemand zu zweit — » est la ligne d'attente, sans valeur.
      const opts = zeilen.map((z) => ({ value: null, text: n((z.querySelector(".jw-zeile-t") || z).textContent) }))
        .filter((o) => /👷/.test(o.text)).map((o) => ({ ...o, value: o.text.replace(/\s*\(\d+\s*👷\)\s*$/, "") }));
      if (nom == null) return { opts };
      const z = zeilen.find((x) => n((x.querySelector(".jw-zeile-t") || x).textContent).startsWith(nom));
      if (!z || z.disabled) return { opts, gewaehlt: false };
      z.click();
      return { opts, gewaehlt: true };
    }, waehle);
    if (r) break;
  }
  if (!r) r = { opts: [], gewaehlt: false };
  // Une feuille qui reste ouverte (lecture seule, ou ligne absente) se referme.
  if (waehle == null || !r.gewaehlt) {
    await page.evaluate((sel) => { const k = document.querySelector(sel); if (k && k.getAttribute("aria-expanded") === "true") k.click(); }, WAHL).catch(() => null);
    await warten(150);
  }
  return { art: "jw", ...r };
}

/** Les Baustellen que le sélecteur propose ce jour-là (celles qui réunissent
 *  au moins deux hommes — `baustellenMitBedarf`). */
export const baustellenAngeboten = async (page) => (await wahlLesenOderSetzen(page, null)).opts || [];

/** L'état du bouton d'analyse : `🔄 …` au repos, « … » pendant le calcul
 *  (FgVorschlaege.jsx l.215 : `{laeuft ? "…" : "🔄 " + tt(…)}`, `disabled`
 *  tant que `laeuft`). Le pictogramme et les points de suspension ne se
 *  traduisent pas ; le libellé, si. */
const analyseKnopf = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  // L'ancre `fg.analyse` d'abord : l'en-tête porte aussi le bouton de la JosanWahl.
  const b = document.querySelector('[data-anker="fg.analyse"]') || [...document.querySelectorAll(".sec-h button")].find((x) => /🔄|^…$/.test(n(x.innerText)));
  if (!b) return { da: false };
  return { da: true, aus: !!b.disabled, text: n(b.innerText), laeuft: n(b.innerText) === "…" };
});

/** Choisit la Baustelle dont le libellé commence par `name`, lance l'analyse
 *  (bouton 🔄 de l'en-tête de section — jamais son mot), ET ATTEND QU'ELLE
 *  SOIT FINIE.
 *
 *  11.09.2026 — CE HELPER ATTENDAIT 3,5 s ET LISAIT. L'analyse géocode les
 *  adresses en réseau : sur le 25.09 elle a mis plus longtemps, et la recette
 *  a lu un écran encore vide pour B04 (« 0 proposition ») puis trouvé le
 *  bouton DÉSACTIVÉ pour B06 — la seconde analyse n'a jamais été lancée, et
 *  deux équipages parfaitement possibles sont sortis BLOCKED. Un rouge
 *  d'instrument, pas un défaut de l'application (la proposition de B04 était
 *  bien là au geste suivant). On attend donc le bouton : il redevient « 🔄 »
 *  et cliquable quand `laeuft` retombe. */
//  11.09.2026, second tour — 90 s NE SUFFISAIENT PAS. La campagne LAUF 2
//  tourne dans un autre profil pendant que la recette joue : le géocodage du
//  25.09 a mis plus de 90 s sur B05, et la recette a rendu BLOCKED sur un
//  équipage que l'écran a proposé au geste suivant. Le plafond monte ; ce
//  n'est pas une attente à vide, on rend la main dès que le bouton revient.
export async function analysieren(page, name, { sekunden = 150 } = {}) {
  const wahl = await wahlLesenOderSetzen(page, name);
  const gewaehlt = !!wahl.gewaehlt;
  if (!gewaehlt) return { gewaehlt: false, lauf: false, grund: `la Baustelle « ${name} » n'est pas dans le sélecteur (${wahl.art || "aucun sélecteur"} : ${(wahl.opts || []).map((x) => x.text).join(", ") || "rien"})` };
  await warten(600);
  // La valeur prise se relit sur le bouton de la liste, jamais supposée.
  const pris = await page.evaluate((sel) => { const k = document.querySelector(sel); if (!k) return null; const w = k.querySelector(".jw-wert"); return String((w || k).textContent || "").replace(/\s+/g, " ").trim(); }, WAHL).catch(() => null);
  if (wahl.art === "jw" && pris != null && !pris.startsWith(name)) return { gewaehlt: false, lauf: false, grund: `la liste montre « ${pris} » après le choix de « ${name} »` };
  // ① attendre que le bouton soit disponible (une analyse précédente peut courir)
  const fin1 = Date.now() + sekunden * 1000;
  let k = await analyseKnopf(page);
  while (k.da && (k.laeuft || k.aus) && Date.now() < fin1) { await warten(700); k = await analyseKnopf(page); }
  if (!k.da) return { gewaehlt, lauf: false, grund: "aucun bouton d'analyse dans l'en-tête de section" };
  if (k.laeuft || k.aus) return { gewaehlt, lauf: false, grund: `le bouton d'analyse est resté indisponible ${sekunden} s (« ${k.text} »)` };
  // ② lancer
  const lauf = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = document.querySelector('[data-anker="fg.analyse"]') || [...document.querySelectorAll(".sec-h button")].find((x) => /🔄/.test(n(x.innerText)));
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
  if (!lauf) return { gewaehlt, lauf: false, grund: "le bouton d'analyse a refusé le clic" };
  // ③ attendre la FIN (le bouton revient de « … » à « 🔄 »). Une analyse
  //    très rapide peut ne jamais être VUE en cours : on ne guette l'état
  //    « … » que quatre secondes, puis on se contente d'un bouton au repos.
  const t0 = Date.now();
  const fin2 = t0 + sekunden * 1000;
  let gesehen = false;
  for (;;) {
    k = await analyseKnopf(page);
    if (k.laeuft || k.aus) gesehen = true;
    else if (gesehen || Date.now() - t0 > 4000) break;
    if (Date.now() > fin2) return { gewaehlt, lauf: true, fertig: false, grund: `l'analyse tournait encore après ${sekunden} s` };
    await warten(500);
  }
  await warten(1800);   // la liste des Vorschläge se refait après l'écriture
  return { gewaehlt, lauf: true, fertig: true, gesehen };
}

/** Les cartes d'une des deux sections de l'onglet Vorschläge, repérée par le
 *  pictogramme de son `.sec-n` : « 🎯 » (propositions) ou « ✓ » (décidées). */
export const kartenDerSektion = (page, picto) => page.evaluate((p) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")]
    .find((s) => n((s.querySelector(".sec-n") || {}).innerText) === p);
  if (!sec) return null;
  return [...sec.querySelectorAll(".uk-karte")].map((c, i) => ({
    i,
    name: n((c.querySelector(".uk-name") || {}).innerText),
    chips: [...c.querySelectorAll(".uk-kopf .wchip")].map((x) => ({ klasse: String(x.className || ""), text: n(x.innerText) })),
    fakten: [...c.querySelectorAll(".uk-fakten > span")].map((x) => n(x.innerText)),
    knoepfe: [...c.querySelectorAll(".uk-akt button")].map((x) => ({ klasse: String(x.className || ""), text: n(x.innerText), aus: !!x.disabled })),
    texte: n(c.innerText).slice(0, 500),
  }));
}, picto);

/** Pourquoi l'analyse n'a rien proposé : le panneau « Nicht vorgeschlagen —
 *  et pourquoi » (§5) et l'état vide. Rendu tel quel, jamais interprété. */
export const warumNichts = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const panel = document.querySelector(".ln-panel");
  const vide = document.querySelector(".fg-empty");
  return { panel: panel ? n(panel.innerText).slice(0, 700) : null, vide: vide ? n(vide.innerText).slice(0, 240) : null };
});

/** Ouvre le formulaire de confirmation de la i-ème carte de la section 🎯
 *  (bouton `.btn-dark`), pose le Treffpunkt, puis valide (`.btn-prim`).
 *  Rend chaque pas séparément : un refus se nomme.
 *
 *  L'HEURE DE DÉPART N'EST PAS ÉCRASÉE. Le formulaire l'ouvre sur
 *  `abfahrtEmpfohlen` — le départ que l'app CALCULE (§12 : début de Schicht
 *  moins le trajet estimé moins 15 min). L'heure que le Drehbuch nomme est
 *  celle du DÉBUT DE SCHICHT, pas celle du départ : la poser ici ferait
 *  partir l'équipage à l'heure où il doit être arrivé, et détruirait un
 *  calcul que l'oracle et l'écran du Mitarbeiter lisent. On la LIT donc,
 *  on ne la remplace pas (`uhrzeit` reste possible pour un appelant qui
 *  aurait une vraie heure de départ à poser).
 *
 *  ============================================================
 *  11.09.2026 — « LE CLIC DE CONFIRMATION EST UN NO-OP À PARTIR DU TROISIÈME
 *  ÉQUIPAGE ». CE QUI ÉTAIT MESURÉ, ET CE QUI CHANGE.
 *
 *  CE QUI ÉTAIT MESURÉ. Le pas rendait `{ok:true, felder:{tp:true},
 *  bestaetigt:true}` — c'est-à-dire : un champ existait quelque part dans le
 *  document, un bouton existait quelque part dans le document, et on l'a
 *  cliqué. Puis il attendait 2 500 ms et rendait la main. Trois choses lui
 *  manquaient, et les trois étaient nécessaires :
 *   · où tombait le clic. `.uk-akt button.btn-prim` et `.uk-akt input.w-kurz`
 *     étaient pris « le premier du document ». Avec une seule proposition à
 *     l'écran cela revient au même ; avec six, plus rien ne disait que le
 *     champ rempli et le bouton cliqué appartenaient à la carte VISÉE ;
 *   · ce que l'application répondait. Les toasts étaient lus UNE fois, 2,5 s
 *     après le clic, et un toast « ok » ne vit que 2 600 ms (App.jsx
 *     TOAST_MS) : le rapport porte « toasts: [] » aussi bien sur les gestes
 *     réussis que sur les perdus, donc il ne prouvait rien du tout ;
 *   · et surtout, si l'écriture avait EU LIEU. 2 500 ms, puis le geste
 *     suivant, puis le rechargement du pas ② — qui emporte ce qui n'est pas
 *     parti. Mesuré ensuite au chronomètre sur le staging de la campagne :
 *     une confirmation met couramment PLUS DE DIX SECONDES à rendre sa carte
 *     (l'écriture, le Vorschlag retiré de sa file, les cloches de chacun des
 *     membres, tout à la suite). B06 du 26.09, dernier de sa liste, n'avait
 *     rien derrière lui pour lui laisser le temps : le rechargement arrivait
 *     avant l'écriture, à chaque lauf, avec un clic pourtant arrivé jusqu'à
 *     React (`react:onClick`) et pas un seul toast.
 *
 *  CE QUI CHANGE. ① Le champ et le bouton sont pris dans la rangée du
 *  formulaire OUVERT (il n'y en a qu'un : `bestForm` est un seul état,
 *  FgVorschlaege.jsx l.43), et la carte qui le porte est NOMMÉE dans la
 *  mesure. ② Le clic est armé avant d'être posé (`window.__diagKlick`) :
 *  on lit où il tombe (`dom:…`), si React prend le geste (`react:onClick`)
 *  et comment le gestionnaire finit — un clic perdu et un refus muet ne se
 *  ressemblent plus. ③ On attend LE FAIT : la carte du jour dans la section
 *  « ✓ », jusqu'à `sekunden`, en relevant les toasts toutes les 400 ms au
 *  passage, et on rend la durée. Rien n'est conclu, et surtout rien n'est
 *  rechargé, tant que l'application n'a pas fini.
 *  ============================================================ */
export async function bestaetigen(page, i, { treffpunkt, uhrzeit = null, beweis = null, sekunden = 75 }) {
  //  UN FORMULAIRE RESTÉ OUVERT APPARTIENT À LA CARTE PRÉCÉDENTE. Quand une
  //  confirmation est refusée (toast d'erreur), `bestForm` reste posé sur SA
  //  carte ; le geste suivant écrirait alors son Treffpunkt dans le champ de
  //  l'autre. On referme d'abord (le « Abbrechen » du formulaire, seul
  //  `.btn-ghost` de cette rangée quand le champ est là).
  await page.evaluate(() => {
    if (!document.querySelector(".uk-akt input.w-kurz")) return;
    const rangee = document.querySelector(".uk-akt input.w-kurz").closest(".uk-akt");
    const abbrechen = rangee && rangee.querySelector("button.btn-ghost");
    if (abbrechen) abbrechen.click();
  });
  await warten(400);
  const geoeffnet = await page.evaluate((idx) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯");
    const c = sec && [...sec.querySelectorAll(".uk-karte")][idx];
    const b = c && c.querySelector(".uk-akt button.btn-dark");
    if (!b) return { ok: false, grund: "aucun bouton de confirmation sur la carte" };
    if (b.disabled) return { ok: false, grund: "bouton de confirmation DÉSACTIVÉ : " + (b.getAttribute("title") || "sans titre") };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true };
  }, i);
  if (!geoeffnet.ok) return { ...geoeffnet, felder: false, bestaetigt: false };
  //  ATTENDRE LE FORMULAIRE, NE PAS LE SUPPOSER. Mesuré le 11.09 sur B06 du
  //  25.09 : neuf cents millisecondes après le clic, le champ Treffpunkt
  //  n'était pas encore monté, et la recette a rendu BLOCKED sur un geste que
  //  l'écran offrait. On guette le champ jusqu'à huit secondes, et on rejoue
  //  le clic une fois avant de conclure.
  let da = false;
  for (let essai = 0; essai < 2 && !da; essai++) {
    const fin = Date.now() + 8000;
    while (Date.now() < fin) {
      da = await page.evaluate(() => !!document.querySelector(".uk-akt input.w-kurz"));
      if (da) break;
      await warten(400);
    }
    if (!da && essai === 0) {
      await page.evaluate((idx) => {
        const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
        const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "🎯");
        const c = sec && [...sec.querySelectorAll(".uk-karte")][idx];
        const b = c && c.querySelector(".uk-akt button.btn-dark");
        if (b && !b.disabled) b.click();
      }, i);
    }
  }
  if (!da) return { ok: true, formular: false, felder: false, bestaetigt: false,
    grund: "le formulaire Treffpunkt ne s'est pas monté après deux clics sur « Bestätigen » (8 s chacun)" };
  //  LE CHAMP ET LE BOUTON APPARTIENNENT À LA MÊME CARTE. Les deux étaient
  //  pris « le premier du document » (`.uk-akt input.w-kurz`, `.uk-akt
  //  button.btn-prim`) : tant qu'une seule proposition était à l'écran, cela
  //  revenait au même ; dès qu'il y en a deux, plus rien ne garantissait que
  //  le champ rempli et le bouton cliqué soient ceux de la carte VISÉE. On
  //  part donc du FORMULAIRE OUVERT (il n'y en a qu'un : `bestForm` est un
  //  seul état, FgVorschlaege.jsx l.43), on remonte à sa carte, et on ne
  //  travaille plus que dans cette rangée-là — en DISANT quelle carte c'est.
  const felder = await page.evaluate(({ tp, uz }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const setz = (el, v) => {
      if (!el) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      el.focus(); setter.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    };
    const feld = document.querySelector(".uk-akt input.w-kurz");
    const rangee = feld && feld.closest(".uk-akt");
    const karte = feld && feld.closest(".uk-karte");
    const zeitFeld = rangee ? rangee.querySelector("input.w-zeit") : null;
    return { tp: setz(feld, tp), uz: uz ? setz(zeitFeld, uz) : false,
      abfahrt_vorgeschlagen: zeitFeld ? String(zeitFeld.value || "") : null,
      karte_des_formulars: karte ? n((karte.querySelector(".uk-name") || {}).innerText) : null };
  }, { tp: treffpunkt, uz: uhrzeit });
  // 12.09.2026 — UN DELAI FIXE N'EST PAS UNE ATTENTE. Le champ etait rempli,
  // puis relu 500 ms plus tard dans un AUTRE evaluate ; deux fois (01.10 et
  // 04.10) il n'y etait plus, et la recette rendait « le formulaire Treffpunkt
  // a quitte l'ecran avant la validation » sans dire ce qui l'avait remplace.
  // React refait la rangee apres la saisie : on attend qu'elle soit LA, jusqu'a
  // dix secondes, au lieu de parier sur une demi-seconde.
  let revenu = false;
  for (let i = 0; i < 20 && !revenu; i++) {
    revenu = await page.evaluate(() => !!document.querySelector(".uk-akt input.w-kurz"));
    if (!revenu) await warten(500);
  }
  //  ARMER ET CLIQUER DANS LE MÊME BLOC, LIRE APRÈS. Le diagnostic dit où
  //  tombe le clic (`dom:…`), si React appelle son gestionnaire
  //  (`react:onClick`) et comment celui-ci finit (`resolved` / `rejected` /
  //  `threw`). Sans lui, un clic perdu et un refus muet se ressemblent.
  const klick = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const props = (el) => { const k = el && Object.keys(el).find((x) => x.startsWith("__reactProps")); return (k && el[k]) || {}; };
    const feld = document.querySelector(".uk-akt input.w-kurz");
    if (!feld) {
      // Le rouge dit ce qu'il VOIT a la place, sinon il n'apprend rien.
      const cartes = [...document.querySelectorAll(".uk-karte")].map((k) => n((k.querySelector(".uk-name") || {}).innerText)).slice(0, 6);
      return { ok: false, grund: `le formulaire Treffpunkt a quitté l'écran avant la validation — ${document.querySelectorAll(".uk-akt").length} rangée(s) « .uk-akt » et ${cartes.length} carte(s) à l'écran [${cartes.join(" | ")}]` };
    }
    const rangee = feld.closest(".uk-akt");
    const karte = feld.closest(".uk-karte");
    const b = rangee && rangee.querySelector("button.btn-prim");
    if (!b) return { ok: false, grund: "aucun bouton de validation dans la rangée du formulaire" };
    if (b.disabled) return { ok: false, grund: "bouton de validation DÉSACTIVÉ" };
    const zeit = rangee.querySelector("input.w-zeit");
    // Ce que REACT tient pour vrai, à côté de ce que le DOM montre : un champ
    // dont la valeur DOM a changé sans que l'état suive fait écrire l'ancienne.
    const vorher = {
      karte: karte ? n((karte.querySelector(".uk-name") || {}).innerText) : null,
      treffpunkt_dom: String(feld.value || ""), treffpunkt_react: String(props(feld).value || ""),
      abfahrt_dom: zeit ? String(zeit.value || "") : null,
      prim_im_dokument: document.querySelectorAll(".uk-akt button.btn-prim").length,
      knopf: n(b.innerText).slice(0, 40),
    };
    window.__diagKlick = [];
    // Un seul écouteur pour toute la session : posé à chaque geste, il comptait
    // le MÊME clic autant de fois qu'il y avait eu de gestes avant.
    if (!window.__diagKlickAb) {
      window.__diagKlickAb = true;
      document.addEventListener("click", (e) => {
        try { window.__diagKlick.push("dom:" + e.target.tagName + "." + String(e.target.className || "").slice(0, 30) + ":" + n(e.target.innerText).slice(0, 40)); } catch { /* nœud parti */ }
      }, true);
    }
    //  CE QUE LE MAGASIN DIT DE SON ÉCRITURE. `sSet` (lib/storage.js) met en
    //  FILE ce qu'un réseau tombé n'a pas pu envoyer et REND SANS ERREUR :
    //  l'écran affiche alors « bestätigt ✓ » pour une écriture qui n'est
    //  jamais partie. La cause se lit dans les avertissements « [storage] … »
    //  et dans la file « ausstand:schreiben ». On relève les deux.
    if (!window.__diagWarn) {
      window.__diagWarn = [];
      const orig = console.warn;
      console.warn = (...a) => { try { const t = a.map((x) => String(x)).join(" "); if (/\[storage\]|\[fahrgemeinschaft\]/.test(t)) window.__diagWarn.push(t.slice(0, 200)); } catch { /* rien */ } return orig.apply(console, a); };
    }
    window.__diagWarn.length = 0;
    const pb = props(b);
    if (typeof pb.onClick === "function") {
      const orig = pb.onClick;
      pb.onClick = (...a) => {
        window.__diagKlick.push("react:onClick");
        try {
          const r = orig(...a);
          if (r && typeof r.then === "function") r.then(() => window.__diagKlick.push("react:resolved"), (err) => window.__diagKlick.push("react:rejected:" + String((err && err.message) || err).slice(0, 160)));
          return r;
        } catch (err) { window.__diagKlick.push("react:threw:" + String((err && err.message) || err).slice(0, 160)); throw err; }
      };
    } else window.__diagKlick.push("react:onClick ABSENT");
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, vorher };
  });
  if (!klick.ok) return { ok: true, felder, bestaetigt: false, klick, toasts: [], bewiesen: false, grund: klick.grund };
  //  ATTENDRE LE FAIT, RELEVER LES TOASTS EN CHEMIN. Un toast « ok » ne vit
  //  que 2 600 ms (App.jsx TOAST_MS) : la lecture unique faite 2,5 s après le
  //  clic les manquait TOUS — le rapport du 11.09 porte « toasts: [] » aussi
  //  bien sur les deux gestes réussis que sur les quatre perdus, donc il ne
  //  prouvait rien. On relève toutes les 400 ms, et on s'arrête dès que la
  //  Fahrgemeinschaft paraît dans la section « ✓ ».
  const vus = new Map();
  let bewiesen = false;
  const t0 = Date.now();
  const fin = t0 + sekunden * 1000;
  for (;;) {
    try { for (const t of await toasts(page)) if (t && t.text) vus.set(t.typ + "|" + t.text, t); } catch { /* page occupée */ }
    if (beweis && beweis.name) {
      try {
        bewiesen = await page.evaluate(({ nm, tp }) => {
          const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
          const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).innerText) === "✓");
          if (!sec) return false;
          return [...sec.querySelectorAll(".uk-karte")].some((c) => n((c.querySelector(".uk-name") || {}).innerText).includes(nm) && (!tp || n(c.innerText).includes(tp)));
        }, { nm: beweis.name, tp: beweis.treffpunkt || "" });
      } catch { bewiesen = false; }
    }
    if (bewiesen || Date.now() > fin) break;
    await warten(400);
  }
  const dauer_ms = Date.now() - t0;
  // Le toast de succès et la carte « ✓ » paraissent au même instant : sortir
  // de la boucle sur la carte faisait manquer le toast. Une dernière lecture.
  try { for (const t of await toasts(page)) if (t && t.text) vus.set(t.typ + "|" + t.text, t); } catch { /* page occupée */ }
  const magasin = await page.evaluate(() => {
    let file = null;
    try { const v = localStorage.getItem("ausstand:schreiben"); const o = v ? JSON.parse(v) : {}; file = Object.keys(o || {}); } catch { file = null; }
    return { warnungen: (window.__diagWarn || []).slice(0, 8), warteschlange: file };
  }).catch(() => ({ warnungen: [], warteschlange: null }));
  return { ok: true, felder, bestaetigt: true, klick: await page.evaluate(() => window.__diagKlick || null),
    knopf: klick.vorher, toasts: [...vus.values()], bewiesen, dauer_ms, magasin };
}

/** Les toasts encore à l'écran (le message d'une collision d'écriture s'y lit
 *  — REZEPTE §6 : ce n'est pas une erreur technique, c'est un refus honnête). */
export const toasts = (page) => page.evaluate(() => [...document.querySelectorAll("[data-testid=toast]")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: String(t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240) })));

export const KOLLISION = /zwischenzeitlich geändert|neue Version/i;

// ------------------------------------------------------------
//  ② L'ÉCRAN DU MITARBEITER — sans un seul mot
// ------------------------------------------------------------

/** L onglet Profil du tabbar, par son ID : `maTabZu` le vise par l ancre
 *  `data-anker="ma-tab-profil"` (App.jsx l.17086-17091). « Meine
 *  Fahrgemeinschaft » vit dans Profil. 01.10.2026 (clause 310) : la
 *  « position fixe » 5 ouvrait les Anträge depuis que « Heute » est entre en
 *  tete de la barre le 30.09. */
export const MA_TAB_PROFIL = "profil";

/** La carte « 🚗 <Baustelle> · <jour ISO> » du panneau MEINE FAHRGEMEINSCHAFT.
 *  Repérée par son TITRE (pictogramme + nom de chantier + date ISO) : ni le
 *  titre de section (traduit), ni l'ordre (deux panneaux portent « 🚗 »). */
export const maFgKarte = (page, { baustelle, datum, privatadressen = [] }) => page.evaluate(({ b, d, adr }) => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const items = [...document.querySelectorAll(".kf-item")];
  const alle = items.map((c) => ({ c, t: n((c.querySelector(".kf-item-t") || {}).innerText) }));
  const treffer = alle.find((x) => x.t.includes("🚗") && x.t.includes(b) && x.t.includes(d));
  if (!treffer) return { gefunden: false, titel: alle.map((x) => x.t).filter(Boolean).slice(0, 8) };
  const c = treffer.c;
  const texte = n(c.innerText);
  return {
    gefunden: true,
    titel: treffer.t,
    chip: (() => { const x = c.querySelector(".kf-item-h .kf-chip"); return x ? { klasse: String(x.className || ""), text: n(x.innerText) } : null; })(),
    fakten: [...c.querySelectorAll(".uk-fakten > span")].map((x) => n(x.innerText)),
    knoepfe: [...c.querySelectorAll(".kf-lt-akt button")].map((x) => ({ picto: n(x.innerText).slice(0, 1), text: n(x.innerText), aus: !!x.disabled })),
    // §12 : aucune adresse privée ne doit survivre à la confirmation.
    privatadressen: adr.filter((a) => a && texte.includes(a)),
    texte: texte.slice(0, 500),
  };
}, { b: baustelle, d: datum, adr: privatadressen });

/** Clique, dans la carte de cette Fahrgemeinschaft, le bouton qui COMMENCE
 *  par ce pictogramme (✓ / ↩ / ⚠ / ✗). */
export async function maFgKnopf(page, { baustelle, datum }, picto) {
  const r = await page.evaluate(({ b, d, p }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const items = [...document.querySelectorAll(".kf-item")];
    const c = items.find((x) => { const t = n((x.querySelector(".kf-item-t") || {}).innerText); return t.includes("🚗") && t.includes(b) && t.includes(d); });
    if (!c) return { ok: false, grund: "carte absente" };
    const btns = [...c.querySelectorAll(".kf-lt-akt button")];
    const b2 = btns.find((x) => n(x.innerText).startsWith(p));
    if (!b2) return { ok: false, grund: `aucun bouton « ${p} »`, knoepfe: btns.map((x) => n(x.innerText).slice(0, 1)) };
    if (b2.disabled) return { ok: false, grund: `bouton « ${p} » désactivé` };
    b2.scrollIntoView({ block: "center", behavior: "instant" }); b2.click();
    return { ok: true };
  }, { b: baustelle, d: datum, p: picto });
  await warten(900);
  return r;
}

/** La boîte `frage()` de la maison : pose le motif obligatoire et valide.
 *  (components/Bestaetigen.jsx : `.frage-box`, `textarea.frage-voll`,
 *  `.m-actions button.btn-prim` — le libellé du bouton est traduit, sa
 *  place ne l'est pas.) */
export async function frageBoxAusfuellen(page, grund) {
  const r = await page.evaluate((g) => {
    const box = document.querySelector(".frage-box");
    if (!box) return { ok: false, grund: "aucune boîte de question ouverte" };
    const feld = box.querySelector("textarea.frage-voll, input.frage-voll");
    if (feld) {
      const proto = feld.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
      feld.focus(); setter.call(feld, g);
      feld.dispatchEvent(new Event("input", { bubbles: true }));
      feld.dispatchEvent(new Event("change", { bubbles: true }));
    }
    return { ok: true, feld: !!feld };
  }, grund);
  if (!r.ok) return r;
  await warten(400);
  const valide = await page.evaluate(() => {
    const b = document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.click(); return true;
  });
  await warten(2200);
  return { ...r, valide };
}

export { N };
