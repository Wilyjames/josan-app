// ============================================================
//  VT2609 · LE MONATSABSCHLUSS DE SEPTEMBRE — outils partagés (11.09.2026).
//
//  Le geste libre « 2026-10-04|lohn|0 » (Drehbuch : « Monatsabschluss
//  septembre : fermer ; corrections tentées sur Ist, Büro, Lohnabzug,
//  Statistik Kosten, Rechnung Zeitraum, Unterkunft, Fuhrpark → 0 changement,
//  0 faux Verlauf, 0 notification ; rouvrir avec motif ; corriger ; recalcul ;
//  Nachweise ; DATEV ; Statistik ; refermer ») se joue en PLUSIEURS sondes,
//  chacune sous le profil Chrome du compte qui pose le geste (contrat §1.3) :
//    · rz-lohn-monatsabschluss (lohn)   — phases « schliessen », « sperren », « wieder »
//    · rz-abschluss-sperre (statistiker) — portes « statistik » et « rechnung »
//    · rz-uk-monatssperre (unterkunft)   — la porte Unterkunft, recette déjà écrite
//  Un orchestrateur les enchaîne et prend, entre deux, des instantanés du sol
//  (journal, cloches, données) en lecture seule ; l'inscription au registre
//  se fait ensuite d'un seul trait (scripts/v10/kampagne/abschluss-eintragen.mjs).
//
//  CE QUE CES OUTILS SAVENT FAIRE : lire la boîte de question de la maison
//  (Bestaetigen.jsx : mot à taper, saisie libre, bouton OK), lire les toasts,
//  lire le panneau MONATSABSCHLUSS et la section BÜRO-STUNDEN, choisir le
//  segment de l'écran Lohn, aller à septembre 2026 dans la barre des mois.
//  Le mot à taper (« SCHLIESSEN ») se lit dans le placeholder du champ, jamais
//  deviné ; le bouton OK se clique par son libellé exact et seulement s'il
//  n'est plus désactivé (wortStimmt).
// ============================================================
import { klick, warten, texte } from "./_vt2609-kampagne.mjs";
import { aufDerMaison, naviZu } from "./_a9-navi.mjs";
import { monatSuchenNachLabel } from "../lohn-monat-suchen.mjs";

/** Septembre 2026 dans la barre des mois, quelle que soit la langue du profil. */
export const SEPT_2026 = /(September|septembre|Eylül|wrzesie[nń]|septembrie)\s*\.?\s*2026/i;

export const n = (s) => String(s || "").replace(/\s+/g, " ").trim();

/** Le début, SOUS LE COMPTE DU LOHN (comme rz-lohn-buero). */
export async function anfangLohn(page, o) {
  await page.goto(o.base, { waitUntil: "networkidle2" });
  const maison = await aufDerMaison(page, o);
  o.ok(maison.ok, `session connectée${maison.ok ? "" : " — " + maison.grund}`);
  if (!maison.ok) return false;
  const surChoix = await page.evaluate(() => /Profil w[äa]hlen/i.test((document.body || {}).innerText || ""));
  if (surChoix) { await klick(page, "Lohnbuchhaltung"); await warten(1500); }
  return true;
}

/** Un segment de la barre de l'écran Lohn (« Lohn-Monat », « Büro », « Nachweis », « Abzüge »). */
export async function segment(page, label) {
  const ok = await page.evaluate((label) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const btn = [...document.querySelectorAll(".plan-toolbar .seg2 button")].find((b) => n(b.innerText) === n(label));
    if (!btn) return false;
    btn.scrollIntoView({ block: "center", behavior: "instant" }); btn.click(); return true;
  }, label);
  await warten(1200);
  return ok;
}

/** L'écran Lohn (automatisch), segment Lohn-Monat, barre des mois sur septembre 2026. */
export async function zumLohnMonatSeptember(page, o) {
  const nav = await naviZu(page, o, "VERWALTUNG", "Lohn (automatisch)");
  if (!nav.ok) return { ok: false, grund: `écran Lohn (automatisch) inatteignable — ${nav.grund || nav.aktiv}` };
  await warten(1500);
  const seg = await segment(page, "Lohn-Monat");
  if (!seg) return { ok: false, grund: "segment « Lohn-Monat » introuvable (profil en suivi seul ?)" };
  const mois = await monatSuchenNachLabel(page, o, SEPT_2026);
  if (!mois.trouve) return { ok: false, grund: `septembre 2026 introuvable dans la barre des mois — visités : ${(mois.visites || []).join(" | ")}${mois.fehler ? " — " + mois.fehler : ""}`, mois };
  await warten(1200);
  return { ok: true, mois: mois.mois };
}

/** Le segment Büro a SA PROPRE barre des mois (mesuré le 11.09 : Lohn-Monat sur septembre,
 *  BÜRO-STUNDEN encore sur « Oktober 2026 ») : on la pousse sur septembre et on relit le titre. */
export async function zumBueroSeptember(page, o) {
  const seg = await segment(page, "Büro");
  if (!seg) return { ok: false, grund: "segment « Büro » introuvable" };
  const titel = () => page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")].find((x) => /BÜRO-STUNDEN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    return sec ? String((sec.querySelector(".sec-t") || {}).innerText || "").replace(/\s+/g, " ").trim() : null;
  });
  let t = await titel();
  if (t && SEPT_2026.test(t)) return { ok: true, titel: t };
  // Mesuré le 11.09 (second coup d'œil) : pas de barre `.mp` ici — BueroTab.jsx l.410 porte un
  // <input type="month"> (`monat`, par défaut le mois de l'horloge). On le pose sur 2026-09.
  const pose = await page.evaluate(() => {
    const sec = [...document.querySelectorAll("section.sec")].find((x) => /BÜRO-STUNDEN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
    const inp = (sec || document).querySelector('input[type="month"]');
    if (!inp) return { ok: false, grund: "input[type=month] absent de la section BÜRO-STUNDEN" };
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
    inp.focus(); setter.call(inp, "2026-09");
    inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, vorher: inp.defaultValue || null };
  });
  if (!pose.ok) return { ok: false, grund: pose.grund, titel: t };
  const fin = Date.now() + 15000;
  for (;;) {
    await warten(600);
    t = await titel();
    if (t && SEPT_2026.test(t)) return { ok: true, titel: t, pose };
    if (Date.now() > fin) break;
  }
  return { ok: false, grund: `la section BÜRO-STUNDEN n'est pas passée sur septembre 2026 après la pose du mois (titre lu : ${JSON.stringify(t)})`, pose };
}

/** Pose une valeur dans le champ dont le <label> porte EXACTEMENT ce texte direct (page entière). */
export async function labelFeld(page, marqueExact, wert) {
  return page.evaluate(({ marqueExact, wert }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const direct = (el) => [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join(" ");
    const lab = [...document.querySelectorAll("label")].find((l) => n(direct(l)) === n(marqueExact) && l.getBoundingClientRect().height > 0 && l.querySelector("input, select, textarea"));
    if (!lab) return { ok: false, grund: `label « ${marqueExact} » absent` };
    const el = lab.querySelector("input, select, textarea");
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    if (el.tagName === "SELECT") {
      const opt = [...el.options].find((o) => o.value === String(wert) || n(o.text) === n(wert) || n(o.text).includes(n(wert)));
      if (!opt) return { ok: false, grund: `option « ${wert} » absente`, options: [...el.options].map((o) => o.value + "=" + o.text) };
      setter.call(el, opt.value); el.dispatchEvent(new Event("change", { bubbles: true })); return { ok: true, value: opt.value };
    }
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, type: el.type || el.tagName };
  }, { marqueExact, wert });
}

/** Les toasts visibles (le dernier du DOM est le plus récent). */
export const toastsLesen = (page) => page.evaluate(() => [...document.querySelectorAll(".toast")]
  .map((t) => ({ texte: (t.innerText || "").replace(/\s+/g, " ").trim(), typ: /\berr\b/.test(t.className) ? "err" : /\bwarn\b/.test(t.className) ? "warn" : "ok" })));

/** Guette les toasts jusqu'à `sekunden` : rend TOUS ceux vus, et le premier qui matche `muster`. */
export async function toastsAbwarten(page, muster, sekunden = 10) {
  const fin = Date.now() + sekunden * 1000;
  const vus = new Map();
  let treffer = null;
  for (;;) {
    let l = [];
    try { l = await toastsLesen(page); } catch { l = []; }
    for (const t of l) { vus.set(t.typ + "|" + t.texte, t); if (!treffer && muster && muster.test(t.texte)) treffer = t; }
    if (treffer || Date.now() > fin) break;
    await warten(300);
  }
  return { alle: [...vus.values()], treffer };
}

/** La boîte de question de la maison (Bestaetigen.jsx), telle qu'elle est. */
export const frageLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const boite = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".modal-bg .frage-box") || document.querySelector(".modal-bg");
  if (!boite) return { da: false };
  const boutons = [...boite.querySelectorAll("button")].map((b) => ({ text: n(b.innerText), disabled: !!b.disabled }));
  const wortInput = [...boite.querySelectorAll("input")].find((i) => i.placeholder && /^[A-ZÄÖÜ]{4,}$/.test(i.placeholder));
  return {
    da: true, texte: n(boite.innerText).slice(0, 600),
    wort: wortInput ? wortInput.placeholder : null,
    // 08.10.2026, audit 3 : le champ du mot à taper porte AUSSI la classe
    // `frage-voll` (Bestaetigen.jsx l.127). Une boîte qui ne demande qu'un mot
    // passait pour une boîte à motif, et le motif s'écrivait dans le champ du
    // mot. La saisie libre est la `frage-voll` qui n'est pas ce champ-là.
    eingabe: [...boite.querySelectorAll(".frage-voll")].some((i) => i !== wortInput),
    boutons,
  };
});

/** Pose le mot à taper (s'il y en a un) et la saisie libre (s'il y en a une), PUIS clique OK.
 *  Deux pas séparés (la boucle d'événements doit tourner entre la pose et le clic). */
export async function frageBeantworten(page, { wort = null, eingabe = null, okMuster }) {
  const avant = await frageLesen(page);
  if (!avant.da) return { ok: false, grund: "aucune boîte de question à l'écran", avant };
  if (wort || eingabe != null) {
    await page.evaluate(({ wort, eingabe }) => {
      const boite = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".modal-bg .frage-box") || document.querySelector(".modal-bg");
      const setzen = (el, wert) => {
        const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
        const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
        el.focus(); setter.call(el, wert);
        el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
      };
      if (wort) { const i = [...boite.querySelectorAll("input")].find((x) => x.placeholder === wort); if (i) setzen(i, wort); }
      // La saisie libre, jamais le champ du mot (même classe `frage-voll`).
      if (eingabe != null) { const c = [...boite.querySelectorAll(".frage-voll")].find((x) => !(wort && x.placeholder === wort) && x.getAttribute("autocapitalize") !== "characters"); if (c) setzen(c, eingabe); }
    }, { wort, eingabe });
    await warten(500);
  }
  const zwischen = await frageLesen(page);
  const clic = await page.evaluate(({ okQuelle, okFlags }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const re = new RegExp(okQuelle, okFlags);
    const boite = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".modal-bg .frage-box") || document.querySelector(".modal-bg");
    if (!boite) return { ok: false, grund: "boîte disparue" };
    const b = [...boite.querySelectorAll("button")].find((x) => re.test(n(x.innerText)) && !/Abbrechen|Annuler|Cancel/i.test(n(x.innerText)));
    if (!b) return { ok: false, grund: `bouton OK /${okQuelle}/ absent` };
    if (b.disabled) return { ok: false, grund: `bouton « ${n(b.innerText)} » encore désactivé (mot ou saisie non acceptés)` };
    b.click(); return { ok: true, text: n(b.innerText) };
  }, { okQuelle: okMuster.source, okFlags: okMuster.flags });
  return { ...clic, avant, zwischen };
}

/** Ferme la boîte sans agir. */
export async function frageAbbrechen(page) {
  return page.evaluate(() => {
    const boite = document.querySelector(".modal-bg .modal.frage-box") || document.querySelector(".modal-bg .frage-box") || document.querySelector(".modal-bg");
    if (!boite) return false;
    const b = [...boite.querySelectorAll("button")].find((x) => /Abbrechen|Annuler|Cancel/i.test((x.innerText || "").trim()));
    if (!b) return false;
    b.click(); return true;
  });
}

/** Le panneau MONATSABSCHLUSS (MonatsAbschluss.jsx) tel qu'il se lit. */
export const abschlussLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const s = [...document.querySelectorAll("section.sec")].find((x) => /MONATSABSCHLUSS/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!s) return { da: false };
  const t = n(s.innerText);
  const boutons = [...s.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => n(b.innerText));
  const photo = s.querySelector(".kf-lt-betraege");
  return {
    da: true,
    titre: n((s.querySelector(".sec-t") || {}).innerText),
    chip: n((s.querySelector(".sec-h .wchip") || {}).innerText) || null,
    geschlossen: /Monat geschlossen|✓ geschlossen/i.test(t) && !boutons.some((b) => /schließen/i.test(b) && !/wieder/i.test(b)),
    boutons,
    photo: photo ? n(photo.innerText).slice(0, 300) : null,
    wiederOeffnenAngeboten: boutons.some((b) => /wieder öffnen/i.test(b)),
    verlaufZeile: (t.match(/\d+ Einträge im Verlauf[^·]*(· [^·]{0,120})?/) || [null])[0],
    texte: t.slice(0, 500),
  };
});

/** La section BÜRO-STUNDEN (BueroTab.jsx) : verrou, carte de saisie, lignes du mois. */
export const bueroLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sec = [...document.querySelectorAll("section.sec")].find((x) => /BÜRO-STUNDEN/.test((x.querySelector(".sec-t") || {}).innerText || ""));
  if (!sec) return { da: false };
  const t = n(sec.innerText);
  const boutons = [...sec.querySelectorAll("button")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => n(b.innerText));
  const karteErfassen = [...sec.querySelectorAll(".uk-karte .uk-name")].some((h) => /Büro-Tag erfassen/.test(h.innerText || ""));
  const table = [...sec.querySelectorAll("table")].find((tb) => /Validiert/i.test((tb.querySelector("thead") || {}).innerText || ""));
  const zeilen = table ? [...table.querySelectorAll("tbody tr")].map((tr) => {
    const tds = [...tr.querySelectorAll("td")].map((td) => n(td.innerText));
    return { tds, knoepfe: [...tr.querySelectorAll("button")].map((b) => n(b.innerText)), valide: !!tr.querySelector(".wchip.green") };
  }).filter((z) => z.tds.length >= 4) : [];
  return {
    da: true,
    chipGeschlossen: [...sec.querySelectorAll(".wchip")].some((c) => /Monat geschlossen/i.test(c.innerText || "")),
    karteGeschlossen: /🔒 Monat geschlossen/.test(t),
    karteErfassen,
    boutons,
    zeilen,
    summe: (t.match(/Summe[^\n]{0,160}/) || [null])[0],
    texte: t.slice(0, 400),
  };
});

/** Clique un bouton par son libellé DANS une section nommée par son titre. */
export async function sektionKlick(page, titelMuster, buttonMuster) {
  return page.evaluate(({ titelQuelle, buttonQuelle, buttonFlags }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const reT = new RegExp(titelQuelle); const reB = new RegExp(buttonQuelle, buttonFlags);
    const s = [...document.querySelectorAll("section.sec")].find((x) => reT.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return { ok: false, grund: `section /${titelQuelle}/ absente` };
    const b = [...s.querySelectorAll("button")].find((x) => reB.test(n(x.innerText)) && x.getBoundingClientRect().width > 0);
    if (!b) return { ok: false, grund: `bouton /${buttonQuelle}/ absent de la section`, boutons: [...s.querySelectorAll("button")].map((x) => n(x.innerText)).slice(0, 30) };
    if (b.disabled) return { ok: false, grund: `bouton « ${n(b.innerText)} » désactivé` };
    b.scrollIntoView({ block: "center", behavior: "instant" }); b.click();
    return { ok: true, text: n(b.innerText) };
  }, { titelQuelle: titelMuster.source, buttonQuelle: buttonMuster.source, buttonFlags: buttonMuster.flags });
}

/** Pose une valeur dans un champ DE la section (label direct ou placeholder), sans quitter la section. */
export async function sektionFeld(page, titelMuster, marque, wert) {
  return page.evaluate(({ titelQuelle, marque, wert }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
    const reT = new RegExp(titelQuelle);
    const s = [...document.querySelectorAll("section.sec")].find((x) => reT.test((x.querySelector(".sec-t") || {}).innerText || ""));
    if (!s) return { ok: false, grund: `section /${titelQuelle}/ absente` };
    const m = n(marque);
    const direct = (el) => [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join(" ");
    const champs = [...s.querySelectorAll("input, textarea, select")].filter((el) => {
      const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
      const parent = el.closest("label");
      const textes = [el.placeholder, el.getAttribute("aria-label"), parent && direct(parent), parent && parent.innerText];
      return textes.some((t) => t && n(t).includes(m));
    });
    const el = champs[0];
    if (!el) return { ok: false, grund: `champ « ${marque} » absent de la section` };
    // CLAUSE 459 — une JosanWahl est un BOUTON : le setter de
    // HTMLInputElement y poserait une propriete "value" que personne ne lit,
    // et ce poseur rendrait VRAI pour un geste qui n a rien fait. On LEVE,
    // avec le motif et le bon outil (_hauswahl.mjs).
    if (el.classList && (el.classList.contains("jw-knopf") || el.classList.contains("jw"))) {
      throw new Error("CLAUSE 459 : l element vise est une liste de choix de la maison (JosanWahl), pas un champ. "
        + "Sa valeur ne se pose pas par un setter : il faut ouvrir sa feuille et cliquer une option. "
        + "Appeler waehlen()/lireWahl() de scripts/v10/schirm/proben/_hauswahl.mjs.");
    }
    const proto = el.tagName === "SELECT" ? HTMLSelectElement.prototype : el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    if (el.tagName === "SELECT") {
      const opt = [...el.options].find((o) => n(o.text) === n(wert) || o.value === String(wert) || n(o.text).includes(n(wert)));
      if (!opt) return { ok: false, grund: `option « ${wert} » absente`, options: [...el.options].map((o) => o.text) };
      setter.call(el, opt.value); el.dispatchEvent(new Event("change", { bubbles: true })); return { ok: true };
    }
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true, tag: el.tagName, type: el.type || null };
  }, { titelQuelle: titelMuster.source, marque, wert });
}

/** Attend qu'une lecture rende vrai, jusqu'à `sekunden` ; rend la dernière lecture. */
export async function bisWahr(lire, pruefen, sekunden = 30, schritt = 500) {
  const fin = Date.now() + sekunden * 1000;
  let lu = null;
  for (;;) {
    try { lu = await lire(); } catch (e) { lu = { fehler: String((e && e.message) || e).slice(0, 120) }; }
    if (lu && pruefen(lu)) return { ok: true, lu };
    if (Date.now() > fin) return { ok: false, lu };
    await warten(schritt);
  }
}

export { texte, naviZu, warten };
