// ============================================================
//  VT2609 · CE QUE LES GESTES LIBRES (frei, profil mitarbeiter) PARTAGENT.
//  11.09.2026 — écrit pour jouer à la main les 24 gestes « frei » du
//  profil mitarbeiter (REZEPTE.md §8, FREIE-GESTEN.md). Réutilise la
//  session Mitarbeiter et les portes de dépôt déjà lues par
//  _vt2609-antraege-gemeinsam.mjs (rz-ma-antrag) ; ajoute ce que ces
//  gestes-ci touchent en plus : le tabbar entier (Plan/Chat/Profil), la
//  carte du jour (.mday/.mcard), la boîte frage(), le Schicht-Tausch
//  (module antraege, écran dédié), le Chat par Schicht, Mon Unterkunft,
//  Mes Données (Startpunkt), et le brouillon Kraftstoff (localStorage).
//
//  MÊME DISCIPLINE QUE rz-ma-schicht : chaque mNN porte SA langue
//  (datensatz.json), donc AUCUN mot d'écran n'est jamais visé — seulement
//  les pictogrammes, les classes CSS structurelles et les data-testid.
// ============================================================
import { warten } from "./_vt2609-kampagne.mjs";
import { MA_TAB_IDS, maTabZiel } from "./_vt2609-antraege-gemeinsam.mjs";
export {
  sessionMitarbeiter, maTabZu, MA_TAB_ANTRAEGE, MA_TAB_IDS, maTabZiel, klickIcone,
  modalDatum, modalSenden, datumIso, ligneAntragMitarbeiter, bestaetigenBoite,
} from "./_vt2609-antraege-gemeinsam.mjs";

// 01.10.2026 (clause 310) : le rang de chaque onglet dans la barre d AUJOURD HUI
// (« Heute » est entre en tete le 30.09, App.jsx l.17086-17091). Les gestes
// visent l ancre `ma-tab-<id>` (voir `maTabZu`) ; ce rang n est que le repli.
export const MA_TAB = Object.fromEntries(MA_TAB_IDS.map((id, i) => [id, i]));

export async function maTab(page, idx) {
  const ok = await page.evaluate(({ id, idx }) => {
    const b = document.querySelector(`nav.tabbar button[data-anker="ma-tab-${id}"]`)
      || document.querySelectorAll("nav.tabbar button")[idx];
    if (!b) {
      // T2-a v20 : un onglet hors barre (antr, profil) s'ouvre par son adresse /ma/<id>.
      if (!id || !document.querySelector("nav.tabbar")) return false;
      history.pushState({}, "", "/ma/" + id);
      window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); return true;
    }
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, maTabZiel(idx));
  await warten(900);
  return ok;
}

const N = (s) => String(s || "").replace(/\s+/g, " ").trim();

// ---------- la modale AntragModal (urlaub/krank/gespraech/sonstige/vorschuss) ----------

/** Pose `wert` (la VALEUR de l'<option>, jamais son mot traduit) dans le
 *  n-ième <select> de la modale ouverte — App.jsx l.14804 : le <select>
 *  "Art" de la modale Urlaub (Urlaub/Unbezahlt frei/Fortbildung/Sonstiges). */
export async function modalSelect(page, nth, wert) {
  return page.evaluate(({ nth, wert }) => {
    const els = [...document.querySelectorAll(".modal select, .modal-bg select")];
    const el = els[nth];
    if (!el) return false;
    const opt = [...el.options].find((o) => o.value === wert);
    if (!opt) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
    setter.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { nth, wert });
}

/** Pose `texte` dans le n-ième <textarea> de la modale ouverte (Gespräch :
 *  Thema/Wunschtermin, App.jsx l.14828 ; Problem melden, l.14123). */
export async function modalTextarea(page, nth, texte) {
  return page.evaluate(({ nth, texte }) => {
    const els = [...document.querySelectorAll(".modal textarea, .modal-bg textarea")];
    const el = els[nth];
    if (!el) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    el.focus(); setter.call(el, texte);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { nth, texte });
}

/** Pose `texte` dans le champ portant `data-testid` (Sonstiger Antrag,
 *  App.jsx l.14836 : data-testid="sonstige-text"). */
export async function modalParTestId(page, testid, texte) {
  return page.evaluate(({ testid, texte }) => {
    const el = document.querySelector(`[data-testid="${testid}"]`);
    if (!el) return false;
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, texte);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { testid, texte });
}

/** Clique le bouton `data-testid` donné (antrag-senden — MaSonstigeAntraege
 *  l.267 : Tausch/Vorschuss). */
export async function klickTestId(page, testid) {
  return page.evaluate((testid) => {
    const b = document.querySelector(`[data-testid="${testid}"]`);
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  }, testid);
}

/** La modale AntragModal est-elle fermée (dépôt réussi ferme le modal côté
 *  appelant — App.jsx `submit`) ? */
export const modalFerme = (page) => page.evaluate(() => !document.querySelector(".modal-bg"));

// ---------- la boîte frage() (components/Bestaetigen.jsx) ----------

export const frageOuverte = (page) => page.evaluate(() => !!document.querySelector(".frage-box"));

/** Pose `texte` dans le champ de saisie de la boîte frage() ouverte
 *  (.frage-voll — input OU textarea, Bestaetigen.jsx l.99-107). */
export async function frageEingeben(page, texte) {
  return page.evaluate((texte) => {
    const el = document.querySelector(".frage-box .frage-voll");
    if (!el) return false;
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, texte);
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, texte);
}

export async function frageOk(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".frage-box .m-actions button.btn-prim");
    if (!b || b.disabled) return false;
    b.click(); return true;
  });
}

export async function frageAbbrechen(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".frage-box .m-actions button.btn-ghost");
    if (!b) return false;
    b.click(); return true;
  });
}

// ---------- le toast (App.jsx l.1826 : data-testid="toast") ----------

export const toastLire = (page) => page.evaluate(() =>
  [...document.querySelectorAll('[data-testid="toast"]')].map((t) => (t.innerText || "").trim()));

// ---------- la carte du jour (.mday/.mcard — même règle que rz-ma-schicht) ----------

/** Le quantième (jour du mois, sans zéro devant) — clef de `.mday-date b`. */
const quantiemeDe = (tag) => String(tag || "").slice(8, 10).replace(/^0/, "");

/** Lit la carte (Baustelle+heure) du jour `tag` : la pastille de
 *  Bestätigung, la présence, le PSA, les boutons Problem. */
export async function planCarteLesen(page, { tag, baustelle, von }) {
  return page.evaluate(({ tag, baustelle, von }) => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const quantieme = String(tag || "").slice(8, 10).replace(/^0/, "");
    const jours = [...document.querySelectorAll(".mday")];
    const jour = jours.find((j) => {
      const b = j.querySelector(".mday-date b");
      return b && n(b.textContent).replace(/^0/, "") === quantieme;
    }) || jours.find((j) => j.classList.contains("today")) || document;
    const cartes = [...jour.querySelectorAll(".mcard")];
    const vues = cartes.map((k) => {
      const b = k.querySelector(".mc-t b"); const t = k.querySelector(".mc-time");
      return `${b ? n(b.textContent) : "?"} · ${t ? n(t.textContent) : "?"}`;
    });
    const cible = cartes.find((k) => {
      const b = k.querySelector(".mc-t b"); const t = k.querySelector(".mc-time");
      return b && t && (!baustelle || n(b.textContent).includes(baustelle)) && (!von || n(t.textContent).includes(von));
    });
    if (!cible) return { gefunden: false, cartes_vues: vues };
    // 13.09.2026 — QUAND ON NE DIT NI LE CHANTIER NI L'HEURE, ON PREND LA
    // PREMIERE CARTE DU JOUR. C'est ce qu'il faut : l'homme n'a qu'une Schicht
    // par jour, et son ecran sait deja laquelle — lui redire ce qu'il affiche
    // obligerait a deriver le calendrier du monde, ecrit en SERIES et non jour
    // par jour. Mais le jour ou il en porte DEUX, ce choix devient un tirage,
    // et un tirage silencieux est la forme exacte du « clic sur l'emballage ».
    // On ne refuse rien ici — on NOMME l'ambiguite, et c'est a l'appelant de
    // decider s'il a le droit de choisir.
    const ambigu = !baustelle && !von && cartes.length > 1;
    const pill = cible.querySelector(".bst-pill");
    const psaAcc = [...cible.querySelectorAll(".mc-acc button.acc")].find((b) => (b.innerText || "").includes("🦺"));
    const psaOffen = !!(psaAcc && psaAcc.classList.contains("open"));
    const psaBox = cible.querySelector(".mc-acc input[type=checkbox]");
    const btnProblem = [...cible.querySelectorAll("button.btn-problem")];
    return {
      gefunden: true,
      cartes_du_jour: cartes.length, cartes_vues: vues, choix_ambigu: ambigu,
      baustelle_lu: n((cible.querySelector(".mc-t b") || {}).innerText),
      horaire_lu: n((cible.querySelector(".mc-time") || {}).innerText),
      bst_pill: pill ? n(pill.textContent) : null,
      psa_acc_present: !!psaAcc, psa_ouvert: psaOffen,
      psa_checked: psaBox ? !!psaBox.checked : null,
      boutons_problem: btnProblem.map((b) => n(b.innerText)),
    };
  }, { tag, baustelle, von });
}

/** Ouvre l'accordéon PSA (🦺) de la carte du jour, s'il n'est pas déjà ouvert. */
export async function planPsaOuvrir(page, { tag, baustelle, von }) {
  return page.evaluate(({ tag, baustelle, von }) => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const quantieme = String(tag || "").slice(8, 10).replace(/^0/, "");
    const jours = [...document.querySelectorAll(".mday")];
    const jour = jours.find((j) => { const b = j.querySelector(".mday-date b"); return b && n(b.textContent).replace(/^0/, "") === quantieme; })
      || jours.find((j) => j.classList.contains("today")) || document;
    const cartes = [...jour.querySelectorAll(".mcard")];
    const cible = cartes.find((k) => { const b = k.querySelector(".mc-t b"); const t = k.querySelector(".mc-time");
      return b && t && (!baustelle || n(b.textContent).includes(baustelle)) && (!von || n(t.textContent).includes(von)); });
    if (!cible) return { ok: false, grund: "carte introuvable" };
    const psaAcc = [...cible.querySelectorAll(".mc-acc button.acc")].find((b) => (b.innerText || "").includes("🦺"));
    if (!psaAcc) return { ok: false, grund: "accordéon PSA (🦺) absent de la carte" };
    if (!psaAcc.classList.contains("open")) { psaAcc.scrollIntoView({ block: "center", behavior: "instant" }); psaAcc.click(); }
    return { ok: true };
  }, { tag, baustelle, von });
}

/** Coche (ou décoche) la case « PSA vollständig » de la carte du jour —
 *  l'accordéon doit déjà être ouvert (planPsaOuvrir). */
export async function planPsaCocher(page, { tag, baustelle, von }, coche = true) {
  return page.evaluate(({ tag, baustelle, von, coche }) => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const quantieme = String(tag || "").slice(8, 10).replace(/^0/, "");
    const jours = [...document.querySelectorAll(".mday")];
    const jour = jours.find((j) => { const b = j.querySelector(".mday-date b"); return b && n(b.textContent).replace(/^0/, "") === quantieme; })
      || jours.find((j) => j.classList.contains("today")) || document;
    const cartes = [...jour.querySelectorAll(".mcard")];
    const cible = cartes.find((k) => { const b = k.querySelector(".mc-t b"); const t = k.querySelector(".mc-time");
      return b && t && (!baustelle || n(b.textContent).includes(baustelle)) && (!von || n(t.textContent).includes(von)); });
    if (!cible) return { ok: false, grund: "carte introuvable" };
    const box = cible.querySelector(".mc-acc input[type=checkbox]");
    if (!box) return { ok: false, grund: "case PSA absente (accordéon fermé ?)" };
    if (!!box.checked !== !!coche) { box.scrollIntoView({ block: "center", behavior: "instant" }); box.click(); }
    return { ok: true };
  }, { tag, baustelle, von, coche });
}

/** Clique le bouton « ⚠ Problem auf dieser Baustelle melden » (PREMIER
 *  .btn-problem de la carte — App.jsx l.14025 ; le second, ambré, est
 *  « ✋ Kann nicht »). Ouvre la modale `prob`. */
export async function planBaustelleProblemOeffnen(page, { tag, baustelle, von }) {
  return page.evaluate(({ tag, baustelle, von }) => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const quantieme = String(tag || "").slice(8, 10).replace(/^0/, "");
    const jours = [...document.querySelectorAll(".mday")];
    const jour = jours.find((j) => { const b = j.querySelector(".mday-date b"); return b && n(b.textContent).replace(/^0/, "") === quantieme; })
      || jours.find((j) => j.classList.contains("today")) || document;
    const cartes = [...jour.querySelectorAll(".mcard")];
    const cible = cartes.find((k) => { const b = k.querySelector(".mc-t b"); const t = k.querySelector(".mc-time");
      return b && t && (!baustelle || n(b.textContent).includes(baustelle)) && (!von || n(t.textContent).includes(von)); });
    if (!cible) return { ok: false, grund: "carte introuvable" };
    const btns = [...cible.querySelectorAll("button.btn-problem")];
    const btn = btns.find((b) => !b.getAttribute("style")); // le second porte un style inline ambré
    if (!btn) return { ok: false, grund: "bouton Problem absent", boutons: btns.map((b) => n(b.innerText)) };
    btn.scrollIntoView({ block: "center", behavior: "instant" }); btn.click();
    return { ok: true };
  }, { tag, baustelle, von });
}

/** Le bloc « Wochenplan bestätigen » (.cbar via App.jsx l.14077 — bouton
 *  .cbtn, ou déjà acquis .cok). Ne dépend pas de la carte du jour : rendu
 *  une fois pour la semaine SÉLECTIONNÉE (celle de l'horloge). */
export async function wocheBestaetigenLesen(page) {
  return page.evaluate(() => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const btn = document.querySelector("button.cbtn:not([disabled])");
    const btnVide = document.querySelector("button.cbtn[disabled]");
    const ok = document.querySelector(".cok");
    return {
      bouton_actif: btn ? n(btn.innerText) : null,
      bouton_vide: btnVide ? n(btnVide.innerText) : null,
      deja_confirme: !!ok, confirme_texte: ok ? n(ok.innerText) : null,
    };
  });
}

export async function wocheBestaetigenKlicken(page) {
  return page.evaluate(() => {
    const b = document.querySelector("button.cbtn:not([disabled])");
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
}

// ---------- le bloc Notfall (App.jsx l.14084-14099) ----------

export async function notfallLesen(page) {
  return page.evaluate(() => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const bloc = document.querySelector(".notfall");
    if (!bloc) return { present: false };
    const lien112 = bloc.querySelector('a[href="tel:112"]');
    const boutons = [...bloc.querySelectorAll("button")].map((b) => n(b.innerText));
    return { present: true, lien112_href: lien112 ? lien112.getAttribute("href") : null,
      lien112_texte: lien112 ? n(lien112.innerText) : null, boutons };
  });
}

/** Clique « 📍 Meinen Standort senden » — le SEUL bouton du bloc Notfall. */
export async function notfallStandortCliquer(page) {
  return page.evaluate(() => {
    const bloc = document.querySelector(".notfall");
    const b = bloc && bloc.querySelector("button");
    if (!b) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
}

/** Clique le lien "112" SANS suivre la navigation tel: (Chrome bloque déjà
 *  les protocoles étrangers ; on vérifie seulement que l'app reste stable). */
export async function notfall112Cliquer(page) {
  return page.evaluate(() => {
    const a = document.querySelector('.notfall a[href="tel:112"]');
    if (!a) return false;
    a.click(); return true;
  });
}

// ---------- Anträge / Anmerkungen : lecture générique de la liste ----------

export async function antrListeLire(page) {
  return page.evaluate(() => {
    const list = document.querySelector(".antr-list");
    if (!list) return { lignes: [] };
    return { lignes: [...list.querySelectorAll(".antr-item")].map((it) => (it.innerText || "").replace(/\s+/g, " ").trim()) };
  });
}

export async function antrBoutonsLire(page) {
  return page.evaluate(() => [...document.querySelectorAll(".antr-btns button")].map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));
}

// ---------- Schicht-Tausch (module antraege — MaSonstigeAntraege.jsx) ----------

/** Sélectionne, dans le <select> `sel`, la première option non vide et non
 *  désactivée (ou celle dont le texte contient `contient`). */
export async function selectPremiereOption(page, sel, contient = null) {
  return page.evaluate(({ sel, contient }) => {
    const el = document.querySelector(sel);
    if (!el) return { ok: false, grund: `select « ${sel} » absent` };
    const opts = [...el.options].filter((o) => o.value && !o.disabled);
    const opt = contient ? opts.find((o) => (o.text || "").includes(contient)) : opts[0];
    if (!opt) return { ok: false, grund: "aucune option utilisable", options: [...el.options].map((o) => o.text) };
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
    setter.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, texte: opt.text };
  }, { sel, contient });
}

/** Comme selectPremiereOption, mais vise le n-ième <select> qui correspond
 *  à `containerSel` (Tausch : le 1er est « Welche Schicht », le 2e
 *  « Tausch mit » — MaSonstigeAntraege.jsx l.196-217). */
export async function selectParIndex(page, containerSel, index, contient = null) {
  return page.evaluate(({ containerSel, index, contient }) => {
    const els = [...document.querySelectorAll(containerSel)];
    const el = els[index];
    if (!el) return { ok: false, grund: `select #${index} absent de « ${containerSel} » (${els.length} trouvé(s))` };
    const opts = [...el.options].filter((o) => o.value && !o.disabled);
    const opt = contient ? opts.find((o) => (o.text || "").includes(contient)) : opts[0];
    if (!opt) return { ok: false, grund: "aucune option utilisable", options: [...el.options].map((o) => o.text) };
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set;
    setter.call(el, opt.value);
    el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, texte: opt.text };
  }, { containerSel, index, contient });
}

export async function tauschFormLire(page) {
  return page.evaluate(() => {
    const sels = [...document.querySelectorAll(".fp-form select")];
    return { selects: sels.map((s) => ({ value: s.value, options: [...s.options].map((o) => o.text) })) };
  });
}

export async function tauschGrundEcrire(page, texte) {
  return page.evaluate((texte) => {
    const ta = document.querySelector(".fp-form textarea");
    if (!ta) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    ta.focus(); setter.call(ta, texte);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, texte);
}

/** Les Tausch-Anfragen adressées À MOI (kf-item orange, MaSonstigeAntraege
 *  l.365-390) : nom du collègue, Schicht visée, boutons .bst-ok/.bst-nein. */
export async function tauschAnMichLire(page) {
  return page.evaluate(() => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const cartes = [...document.querySelectorAll(".kf-item.orange")];
    return cartes.map((c) => ({ texte: n(c.innerText), aBstOk: !!c.querySelector(".bst-ok"), aBstNein: !!c.querySelector(".bst-nein") }));
  });
}

export async function tauschAnMichAccepter(page) {
  return page.evaluate(() => {
    const b = document.querySelector(".kf-item.orange .bst-ok");
    if (!b || b.disabled) return false;
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click(); return true;
  });
}

export async function meineTauschAntraegeLire(page) {
  return page.evaluate(() => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const cartes = [...document.querySelectorAll(".sec .kf-liste .kf-item")];
    return cartes.map((c) => n(c.innerText));
  });
}

// ---------- Chat par Schicht (module chat — MaChatSchichten.jsx) ----------

export async function chatSchichtCartesLire(page) {
  return page.evaluate(() => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    return [...document.querySelectorAll(".chat-schicht-karte")].map((c) => n(c.innerText));
  });
}

export async function chatSchichtOuvrir(page, contientBaustelle) {
  return page.evaluate((contient) => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const c = [...document.querySelectorAll(".chat-schicht-karte")].find((k) => !contient || n(k.innerText).includes(contient));
    if (!c) return false;
    c.scrollIntoView({ block: "center", behavior: "instant" }); c.click(); return true;
  }, contientBaustelle || null);
}

/** Ouvre le fil privé avec un coéquipier (chat-team-pill, ChatFil l.354-360)
 *  DEPUIS un fil de groupe déjà ouvert. */
export async function chatPriveOuvrir(page, contientNom) {
  return page.evaluate((contient) => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const p = [...document.querySelectorAll(".chat-team-pill")].find((b) => !contient || n(b.innerText).includes(contient));
    if (!p) return false;
    p.scrollIntoView({ block: "center", behavior: "instant" }); p.click(); return true;
  }, contientNom || null);
}

// 11.09.2026 (LAUF 2) — LA ZONE DE SAISIE VISIBLE, ET ELLE SEULE. Au passage
// d'un fil a l'autre (groupe vers prive), l'ancien fil reste monte un instant :
// `document.querySelector(".chat-ta")` rendait la zone du fil QUITTE, invisible,
// et le bouton d'envoi visible restait desactive. Mesure du 25.09 (M07 vers M14) :
// « prive ouvert=true envoye=false », et la recette relisait sa bulle de groupe.
// On vise donc la zone VISIBLE, et on laisse au rendu le temps d'activer le
// bouton (jusqu'a huit secondes) avant de renoncer.
// ============================================================
//  13.09.2026 — LE TEXTE ALLAIT DANS UN FIL, LE CLIC DANS L'AUTRE.
//
//  Cinq pas de la famille `chat` rendaient « groupe envoyé=false relu=false ;
//  prive ouvert=true envoyé=false » — et le fil était pourtant bien ouvert, son
//  titre relu (« VT2609-B04 Saarbrücken », « M13 Piotr Zieliński »). Seul
//  l'envoi echouait, toujours, et le verdict ne disait pas pourquoi.
//
//  La cause tient a deux `querySelectorAll` independants : le texte etait pose
//  dans le DERNIER `.chat-ta` visible, puis le clic partait sur le DERNIER
//  `.sendbtn` visible — sans que rien ne garantisse que les deux appartiennent
//  au MEME fil. Des que deux fils sont montes en meme temps (le groupe et le
//  prive), on ecrit dans l'un et l'on clique dans l'autre : le bouton vise
//  reste `disabled`, faute de texte, et la fonction rend `false` au bout de
//  huit secondes sans un mot sur ce qu'elle a vu.
//
//  On vise desormais le CONTENEUR : le textarea visible, puis le bouton
//  d'envoi DE SON PROPRE formulaire. Et l'on rend ce qu'on a mesure — combien
//  de fils etaient montes, si le bouton etait desactive, ce que le champ
//  portait — parce qu'un envoi qui echoue sans rien dire envoie chercher la
//  cause dans l'application, ou elle n'est pas.
// ============================================================
export async function chatEnvoyer(page, texte, { pieceJointe = null } = {}) {
  // ============================================================
  //  13.09.2026 — ON TAPAIT DANS UN COMPOSEUR ENCORE OCCUPE.
  //
  //  Le quatrieme envoi du geste `2026-09-24|mitarbeiter|18` rendait toujours
  //  `{poste:false, grund:"le bouton d'envoi de ce fil est inactif", champ:0}`.
  //  Preuve du depot (BEWEIS-2026-09-24.jsonl, cinq rejeux) : les bulles du fil
  //  montent de DEUX par tour, et le cinquieme acte passe par CE MEME appel
  //  dans le MEME tour, quelques secondes plus tard. La pose entre donc bien
  //  dans l'etat React : l'hypothese « le setter natif n'atteint pas React »
  //  est refutee par les chiffres du depot.
  //
  //  Ce qui restait : une COURSE, et elle vient de l'instrument. Le seul envoi
  //  assez long pour recouvrir le suivant est celui qui porte une piece jointe
  //  (prepFile puis saveFile AVANT senden). Quand il se conclut, le composeur
  //  se vide — et nous avions pose notre texte entre-temps.
  //
  //  Le temoin d'ecran de cet etat existe et n'etait jamais lu : le bouton
  //  d'envoi porte « … » pendant le vol, « ➤ » au repos. On l'attend.
  // ============================================================
  const finLibre = Date.now() + 30000;
  for (;;) {
    const occupe = await page.evaluate(() =>
      [...document.querySelectorAll(".sendbtn")]
        .filter((b) => b.getBoundingClientRect().height > 0)
        .some((b) => String(b.innerText || "").trim() === "…"));
    if (!occupe || Date.now() > finLibre) { chatEnvoyer.attenduLibre = !occupe; break; }
    await warten(300);
  }
  if (pieceJointe) {
    const input = await page.$('input[type=file][accept*="image"]');
    if (input) await input.uploadFile(pieceJointe);
    await warten(400);
  }
  const pose = await page.evaluate((texte) => {
    const vus = [...document.querySelectorAll(".chat-ta")].filter((t) => t.getBoundingClientRect().height > 0);
    const ta = vus[vus.length - 1] || document.querySelector(".chat-ta");
    if (!ta) return { ok: false, grund: "aucun champ de saisie (.chat-ta) visible", fils: vus.length };
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    ta.focus(); setter.call(ta, texte);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.dispatchEvent(new Event("change", { bubbles: true }));
    // Le conteneur du champ : c'est LUI qui porte le bouton d'envoi du fil.
    ta.dataset.josanCible = "1";
    return { ok: true, fils: vus.length, pose: ta.value.length };
  }, texte);
  if (!pose.ok) return false;
  // ============================================================
  //  13.09.2026 — LE CHAMP ETAIT VIDE AU MOMENT DU CLIC.
  //  Mesure : `{poste:false, grund:"le bouton d'envoi de ce fil est inactif",
  //  champ:0}` — la valeur avait bien ete posee, et React l'avait REECRASEE
  //  avant le clic (re-rendu apres l'envoi precedent, qui vide le champ). Le
  //  bouton restait donc `disabled`, faute de texte, et la bulle n'existait
  //  jamais. `frageValider` connait ce mal depuis le 11.09 et le traite de la
  //  meme facon : laisser la boucle d'evenements tourner POUR DE BON, puis
  //  reposer la valeur si elle n'a pas tenu. Un `await` entre les deux coute
  //  250 ms et leve le doute.
  // ============================================================
  await warten(250);
  await page.evaluate((texte) => {
    // La marque ne survit pas a un remontage de React : on reprend le champ
    // VISIBLE, comme a la pose, et on le remarque.
    const vus = [...document.querySelectorAll(".chat-ta")].filter((t) => t.getBoundingClientRect().height > 0);
    const ta = document.querySelector('.chat-ta[data-josan-cible="1"]') || vus[vus.length - 1];
    if (!ta) return;
    ta.dataset.josanCible = "1";
    if (ta.value === texte) return;
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    ta.focus(); setter.call(ta, texte);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    ta.dispatchEvent(new Event("change", { bubbles: true }));
  }, texte);
  const fin = Date.now() + 8000;
  let dernier = null;
  for (;;) {
    const envoye = await page.evaluate((texte) => {
      const ta = document.querySelector('.chat-ta[data-josan-cible="1"]');
      if (!ta) return { ok: false, grund: "le champ vise a disparu de l'ecran" };
      // On remonte jusqu'au premier ancetre qui porte AUSSI un bouton d'envoi :
      // c'est le formulaire de CE fil, et d'aucun autre.
      let n = ta.parentElement, b = null;
      for (let k = 0; k < 6 && n && !b; k++) { b = n.querySelector(".sendbtn"); if (!b) n = n.parentElement; }
      if (!b) return { ok: false, grund: "aucun bouton d'envoi dans le formulaire de ce fil" };
      // 13.09.2026 — CETTE BOUCLE REGARDAIT LE CHAMP SE VIDER SANS RIEN FAIRE.
      // La repose etait UNIQUE, a +250 ms, HORS de la boucle : un effacement
      // survenu a n'importe quel instant des huit secondes figeait `champ:0`
      // jusqu'au bout. Elle repose desormais a chaque tour, et le rapport
      // DISTINGUE les deux causes d'un bouton inactif : un envoi encore en vol
      // (« … », notre texte tient) ou un champ reellement vide.
      const enVol = String(b.innerText || "").trim() === "…";
      if (ta.value !== texte && !enVol) {
        const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
        ta.focus(); setter.call(ta, texte);
        ta.dispatchEvent(new Event("input", { bubbles: true }));
        ta.dispatchEvent(new Event("change", { bubbles: true }));
        return { ok: false, grund: "le champ avait ete vide, valeur reposee", champ: ta.value.length, repose: true };
      }
      if (b.disabled) {
        return { ok: false, champ: ta.value.length, enVol,
          grund: enVol ? "un envoi de ce fil est encore en vol" : "le bouton d'envoi de ce fil est inactif" };
      }
      b.click();
      return { ok: true };
    }, texte);
    dernier = envoye;
    if (envoye.ok) {
      await page.evaluate(() => {
        const ta = document.querySelector('.chat-ta[data-josan-cible="1"]');
        if (ta) delete ta.dataset.josanCible;
      });
      return true;
    }
    if (Date.now() > fin) {
      await page.evaluate(() => {
        const ta = document.querySelector('.chat-ta[data-josan-cible="1"]');
        if (ta) delete ta.dataset.josanCible;
      });
      chatEnvoyer.dernierEchec = { ...dernier, fils: pose.fils };
      return false;
    }
    await warten(400);
  }
}

export async function chatBullesLire(page) {
  return page.evaluate(() => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    return [...document.querySelectorAll(".bubbles .bub")].map((b) => ({
      texte: n(b.innerText), mine: b.classList.contains("me"),
      aPieceJointe: !!b.querySelector(".chat-anhang, .chat-datei"),
      aEditer: !!b.querySelector('button[title="Bearbeiten"]'),
      aSupprimer: !!b.querySelector('button[title="Löschen"]'),
    }));
  });
}

/** Édite la DERNIÈRE bulle « mine » (bouton title=Bearbeiten — universel,
 *  jamais traduit dans l'attribut ; ChatFil l.401-402 : le TITLE passe par
 *  tt(), donc on cible plutôt le ✎ par son texte visible, universel lui
 *  aussi). */
export async function chatDerniereBulleEditer(page, nouveauTexte) {
  const ouvert = await page.evaluate(() => {
    const bulles = [...document.querySelectorAll(".bubbles .bub.me")];
    const derniere = bulles[bulles.length - 1];
    if (!derniere) return false;
    const btn = [...derniere.querySelectorAll(".bub-akt button")].find((b) => (b.innerText || "").includes("✎"));
    if (!btn) return false;
    btn.click(); return true;
  });
  if (!ouvert) return { ok: false, grund: "bouton ✎ absent (fenêtre de 30 min ?)" };
  await warten(600);
  const saisieOk = await page.evaluate((texte) => {
    const ta = document.querySelector(".chat-ta-ed");
    if (!ta) return { ok: false };
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value").set;
    ta.focus(); setter.call(ta, texte);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true };
  }, nouveauTexte);
  if (!saisieOk.ok) return { ok: false, grund: "textarea .chat-ta-ed introuvable après le clic ✎" };
  await warten(300);
  const relu = await page.evaluate(() => { const ta = document.querySelector(".chat-ta-ed"); return ta ? ta.value : null; });
  if (relu !== nouveauTexte) return { ok: false, grund: `le textarea ne relit pas la saisie juste après (attendu « ${nouveauTexte} », lu « ${relu} »)` };
  const enregistre = await page.evaluate(() => {
    const btns = [...document.querySelectorAll(".bub-edit button.btn-ghost")];
    if (!btns.length) return false;
    btns[0].click(); return true;
  });
  if (!enregistre) return { ok: false, grund: "bouton Speichern (.bub-edit button.btn-ghost) absent" };
  // Attend que l'édition soit VRAIMENT partie (réseau réel, staging, parfois
  // lent — mesuré jusqu'à plusieurs secondes) : soit la boîte .bub-edit se
  // ferme (succès), soit un refus se lit (.chat-note[role=alert]).
  for (let i = 0; i < 40; i++) {
    await warten(500);
    const etat = await page.evaluate(() => ({
      editOuvert: !!document.querySelector(".bub-edit"),
      refus: (document.querySelector('.chat-note[role="alert"]') || {}).innerText || null,
    }));
    if (!etat.editOuvert) return { ok: true };
    if (etat.refus) return { ok: false, grund: `refus lu à l'écran : « ${etat.refus} »` };
  }
  return { ok: false, grund: "la boîte d'édition (.bub-edit) reste ouverte après 20 s — Speichern n'a rien conclu" };
}

/** Supprime (zurückziehen) la DERNIÈRE bulle « mine » — passe par frage(). */
export async function chatDerniereBulleSupprimer(page) {
  const ouvert = await page.evaluate(() => {
    const bulles = [...document.querySelectorAll(".bubbles .bub.me")];
    const derniere = bulles[bulles.length - 1];
    if (!derniere) return false;
    const btn = [...derniere.querySelectorAll(".bub-akt button")].find((b) => (b.innerText || "").includes("🗑"));
    if (!btn) return false;
    btn.click(); return true;
  });
  return { ok: ouvert };
}

// ---------- Mon Unterkunft (App.jsx MaUnterkunftPanel l.13246-13303) ----------

export async function unterkunftPanelLire(page) {
  return page.evaluate(() => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).textContent) === "🏠");
    if (!sec) return { present: false };
    const btn = [...sec.querySelectorAll("button")].find((b) => (b.innerText || "").includes("⚠"));
    return { present: true, texte: n(sec.innerText).slice(0, 260), aBoutonProblem: !!btn };
  });
}

export async function unterkunftProblemOuvrir(page) {
  return page.evaluate(() => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).textContent) === "🏠");
    if (!sec) return false;
    const btn = [...sec.querySelectorAll("button")].find((b) => (b.innerText || "").includes("⚠"));
    if (!btn) return false;
    btn.scrollIntoView({ block: "center", behavior: "instant" }); btn.click(); return true;
  });
}

// ---------- Mes Données — Startpunkt (App.jsx l.14522-14588, icône ☰) ----------

export async function startpunktLire(page) {
  return page.evaluate(() => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).textContent) === "☰");
    if (!sec) return { present: false };
    const input = sec.querySelector("input.inp");
    return { present: true, valeur: input ? input.value : null };
  });
}

export async function startpunktEcrire(page, valeur) {
  return page.evaluate((valeur) => {
    const n = (s) => (s || "").replace(/\s+/g, " ").trim();
    const sec = [...document.querySelectorAll("section.sec")].find((s) => n((s.querySelector(".sec-n") || {}).textContent) === "☰");
    if (!sec) return false;
    const input = sec.querySelector("input.inp");
    if (!input) return false;
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    input.focus(); setter.call(input, valeur);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.blur(); // onBlur écrit (App.jsx l.14588)
    return true;
  }, valeur);
}

// ---------- Kraftstoff — le brouillon localStorage (KraftstoffAnfrage.jsx) ----------

export const kraftstoffEntwurfLire = (page, maId) => page.evaluate((maId) => {
  try {
    const raw = localStorage.getItem("v2:kraftstoff:entwurf:" + maId);
    return raw ? JSON.parse(raw) : null;
  } catch { return undefined; }
}, maId);
