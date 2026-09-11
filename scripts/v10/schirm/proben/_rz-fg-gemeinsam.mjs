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
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  }, picto);
  await warten(1200);
  return ok;
}

/** Les Baustellen que le sélecteur propose ce jour-là (celles qui réunissent
 *  au moins deux hommes — `baustellenMitBedarf`). */
export const baustellenAngeboten = (page) => page.evaluate(() => {
  const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => /👷/.test(o.text)));
  return sel ? [...sel.options].map((o) => ({ value: o.value, text: String(o.text || "").replace(/\s+/g, " ").trim() })).filter((o) => o.value) : [];
});

/** L'état du bouton d'analyse : `🔄 …` au repos, « … » pendant le calcul
 *  (FgVorschlaege.jsx l.215 : `{laeuft ? "…" : "🔄 " + tt(…)}`, `disabled`
 *  tant que `laeuft`). Le pictogramme et les points de suspension ne se
 *  traduisent pas ; le libellé, si. */
const analyseKnopf = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const b = [...document.querySelectorAll(".sec-h button")].find((x) => /🔄|^…$/.test(n(x.innerText)));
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
export async function analysieren(page, name, { sekunden = 90 } = {}) {
  const gewaehlt = await page.evaluate((nom) => {
    const sel = [...document.querySelectorAll("select")].find((s) => [...s.options].some((o) => /👷/.test(o.text)));
    if (!sel) return false;
    const opt = [...sel.options].find((o) => String(o.text || "").trim().startsWith(nom));
    if (!opt) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, name);
  if (!gewaehlt) return { gewaehlt: false, lauf: false, grund: `la Baustelle « ${name} » n'est pas dans le sélecteur` };
  await warten(600);
  // ① attendre que le bouton soit disponible (une analyse précédente peut courir)
  const fin1 = Date.now() + sekunden * 1000;
  let k = await analyseKnopf(page);
  while (k.da && (k.laeuft || k.aus) && Date.now() < fin1) { await warten(700); k = await analyseKnopf(page); }
  if (!k.da) return { gewaehlt, lauf: false, grund: "aucun bouton d'analyse dans l'en-tête de section" };
  if (k.laeuft || k.aus) return { gewaehlt, lauf: false, grund: `le bouton d'analyse est resté indisponible ${sekunden} s (« ${k.text} »)` };
  // ② lancer
  const lauf = await page.evaluate(() => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const b = [...document.querySelectorAll(".sec-h button")].find((x) => /🔄/.test(n(x.innerText)));
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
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
 *  aurait une vraie heure de départ à poser). */
export async function bestaetigen(page, i, { treffpunkt, uhrzeit = null }) {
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
    b.scrollIntoView({ block: "center" }); b.click();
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
  const felder = await page.evaluate(({ tp, uz }) => {
    const setz = (el, v) => {
      if (!el) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      el.focus(); setter.call(el, v);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
      return true;
    };
    const zeitFeld = document.querySelector(".uk-akt input.w-zeit");
    return { tp: setz(document.querySelector(".uk-akt input.w-kurz"), tp),
      uz: uz ? setz(zeitFeld, uz) : false,
      abfahrt_vorgeschlagen: zeitFeld ? String(zeitFeld.value || "") : null };
  }, { tp: treffpunkt, uz: uhrzeit });
  await warten(500);
  const bestaetigt = await page.evaluate(() => {
    const b = [...document.querySelectorAll(".uk-akt button.btn-prim")][0];
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center" }); b.click(); return true;
  });
  await warten(2500);
  return { ok: true, felder, bestaetigt };
}

/** Les toasts encore à l'écran (le message d'une collision d'écriture s'y lit
 *  — REZEPTE §6 : ce n'est pas une erreur technique, c'est un refus honnête). */
export const toasts = (page) => page.evaluate(() => [...document.querySelectorAll("[data-testid=toast]")]
  .map((t) => ({ typ: t.getAttribute("data-typ") || "", text: String(t.innerText || "").replace(/\s+/g, " ").trim().slice(0, 240) })));

export const KOLLISION = /zwischenzeitlich geändert|neue Version/i;

// ------------------------------------------------------------
//  ② L'ÉCRAN DU MITARBEITER — sans un seul mot
// ------------------------------------------------------------

/** Position fixe du tabbar (App.jsx l.13169) : Plan, Stunden, Chat,
 *  Material, Anträge, Profil. « Meine Fahrgemeinschaft » vit dans Profil. */
export const MA_TAB_PROFIL = 5;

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
    b2.scrollIntoView({ block: "center" }); b2.click();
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
