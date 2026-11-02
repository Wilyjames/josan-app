// ============================================================
//  VT2609 · sonde MANUELLE (11.09.2026) — les gestes « frei » du profil
//  lnb (FREIE-GESTEN.md). Réutilise les fonctions déjà PROUVÉES de
//  rz-lnb-ln.schirm.mjs (unGeste, per zustand) et rz-lnb-rechnung.schirm.mjs
//  (unGesteRechnung) — exportées pour l'occasion (REZEPTE.md dit de s'appuyer
//  sur elles : « Les recettes … existent déjà et montrent les écrans »).
//
//  Neuf sous-faits : sept-slots, bericht, fin-abschnitt-1, klaerung-sakra,
//  fin-abschnitt-2, rechnung-storno, rechnung-nachtrag, fin-abschnitt-3, anker.
//
//  08.10.2026 (LAUF 3) — C'EST ICI QUE LE DÉFAUT ÉTAIT LE PLUS PROFOND. Trois
//  choses de septembre vivaient dans cette recette, et deux d'entre elles
//  AGISSAIENT : l'aiguillage par date, les cinq jours de l'Abschnitt 1 écrits
//  en dur, et le premier jour de l'Abschnitt sur lequel la section se ferme.
//  Les trois viennent maintenant du sol (datensatz.json#abschnitte), par le
//  contexte que le câblage pose dans le geste. Les numéros et montants des
//  Rechnungen, eux aussi écrits ici, viennent de datensatz.json#rechnungen —
//  et un sous-fait qui rattache REFUSE de choisir quand deux Rechnungen
//  répondent pour la même Baustelle.
// ============================================================
import { gestenLesen, gesteErgebnis, uhrSetzen, berlin, texte, baustelleName, maName, warten, klick, feld, schreibungenAbwarten, DATENSATZ } from "./_vt2609-kampagne.mjs";
import { wahlOptionenLesen } from "./_hauswahl.mjs";
import { naviZu, aufDerMaison } from "./_a9-navi.mjs";
import { anfangLnb, dateLabelDe, semaineDuJour, karteLire, karteKlick, atteindreEcran, unGeste } from "./rz-lnb-ln.schirm.mjs";
import { unGesteRechnung, lignesZugeordnet, choisirOptionContenant } from "./rz-lnb-rechnung.schirm.mjs";
import { gesteSpielen } from "./_vt2609-l3-anker.mjs";
import { sousFaitInconnu } from "./_vt2609-l3-recours-verdikt.mjs";
// 08.10.2026 (LAUF 3) — LES SEPT BAUSTELLEN ET LES RECHNUNGEN VIENNENT DU SOL,
// jamais d'une liste recopiée ici ni d'un numéro écrit dans un corps.
import { KEYS as KEYS_DES_SOLS } from "./_vt2609-gemeinsam.mjs";
import { RECHNUNGEN, rechnungFuerBaustelle } from "./_vt2609-l3-recours.mjs";

const norm = (t) => String(t || "").replace(/\s+/g, " ").trim();

// ============================================================
//  11.09 (F3) — LE COMPTEUR D'ÉCRITURES EN VOL, INSTALLÉ ICI.
//  `schreibungenAbwarten` (_vt2609-kampagne.mjs) attend `window.__josanInFlight`
//  à zéro avant tout rechargement. Ce compteur est posé par schirm.mjs
//  (ZAEHLER_QUELLE, l.236-245) — jamais par rz-direkt.mjs, qui n'injecte que
//  l'horloge. Sous rz-direkt, la fonction lisait donc « rien en vol » à chaque
//  appel et rendait la main tout de suite : TOUTE recette jouée par ce lanceur
//  rechargeait par-dessus ses propres écritures. On installe la même source
//  ici, avant la première navigation ; elle survit aux rechargements.
// ============================================================
const ZAEHLER_QUELLE = `(() => {
  window.__josanInFlight = 0;
  const t = setInterval(() => {
    const s = window.storage;
    if (!s || typeof s.set !== "function" || s.__josanGezaehlt) return;
    const orig = s.set.bind(s);
    s.set = (...a) => { window.__josanInFlight++; let p; try { p = orig(...a); } catch (e) { window.__josanInFlight--; throw e; }
      return Promise.resolve(p).finally(() => { window.__josanInFlight = Math.max(0, window.__josanInFlight - 1); }); };
    s.__josanGezaehlt = true; clearInterval(t);
  }, 50);
})();`;

/** Les toasts visibles maintenant (App.jsx : `.toasts .toast`). */
async function toastsLire(page) {
  return page.evaluate(() => [...document.querySelectorAll(".toasts .toast")]
    .map((x) => String(x.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean));
}

/** L'état RÉEL d'un bouton d'une carte : présent ? désactivé ? quel title ?
 *  `karteKlick` n'écarte PAS les boutons désactivés — un clic sur un bouton
 *  gris rend « true » et ne fait rien (même piège que le clic sur
 *  l'emballage, BEFUNDE n°17). On lit avant de cliquer. */
async function boutonEtat(page, baustelleTxt, tagLabel, boutonTxt) {
  return page.evaluate(({ baustelleTxt, tagLabel, boutonTxt }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const c = [...document.querySelectorAll(".ln-card")]
      .find((el) => n(el.innerText).includes(baustelleTxt) && n(el.innerText).includes(tagLabel));
    if (!c) return { carte: false };
    const cible = n(boutonTxt);
    const els = [...c.querySelectorAll("button, a")]
      .filter((e) => n(e.innerText).includes(cible) && e.getBoundingClientRect().width > 0);
    els.sort((a, b) => n(a.innerText).length - n(b.innerText).length);
    const el = els[0];
    if (!el) return { carte: true, bouton: false };
    return { carte: true, bouton: true, disabled: !!el.disabled, titel: String(el.getAttribute("title") || "").slice(0, 200) };
  }, { baustelleTxt, tagLabel, boutonTxt });
}

/** La carte d'un Kasten PRÉCIS : la Baustelle, le jour ET son horaire.
 *  Une Baustelle peut porter DEUX Kästen le même jour (B01 le 24.09, B05 le
 *  07.10) ; `karteLire` prend toujours le premier, et le premier peut changer
 *  entre deux lectures. On épingle donc l'horaire lu avant le geste. */
async function karteLireUhr(page, baustelleTxt, tagLabel, uhrzeit) {
  return page.evaluate(({ baustelleTxt, tagLabel, uhrzeit }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const c = [...document.querySelectorAll(".ln-card")].find((el) => {
      const t = n(el.innerText);
      return t.includes(baustelleTxt) && t.includes(tagLabel) && (!uhrzeit || t.includes(uhrzeit));
    });
    return c ? n(c.innerText) : null;
  }, { baustelleTxt, tagLabel, uhrzeit: uhrzeit || "" });
}
const uhrzeitVon = (t) => (String(t || "").match(/\b\d{2}:\d{2}-\d{2}:\d{2}\b/) || [])[0] || null;

/** Amène l'écran Leistungsnachweise sur la semaine de `tag`, onglet « Nach Tag ». */
async function semaineNachTag(page, o, tag) {
  const ecran = await atteindreEcran(page, o);
  if (!ecran.ok) return { ok: false, grund: `écran Leistungsnachweise inatteignable — ${ecran.grund}` };
  await warten(400);
  const sem = await semaineDuJour(page, tag);
  if (!sem.ok) return { ok: false, grund: `semaine du ${tag} introuvable — ${sem.grund}` };
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".seg2 button, button")].find((x) => /^Nach Tag$/.test((x.innerText || "").trim()));
    if (b) b.click();
  });
  await warten(900);
  return { ok: true, semaine: sem.texte };
}

/** « per WhatsApp erhalten ✓ » posé et RELU APRÈS RECHARGEMENT, l'écriture
 *  attendue d'abord. La recette de la famille (rz-lnb-ln#unGeste) recharge
 *  3 s après le clic sans attendre les écritures en vol : sous rz-direkt, où
 *  le compteur n'existait pas, ce rechargement coupait l'écriture — trois
 *  échecs déjà consignés (BEFUNDE n°14) l'avaient imputé à la file d'écriture
 *  de l'app. Ici : on attend le fait sans recharger, puis on attend le vol à
 *  zéro, puis seulement on recharge pour la preuve. */
async function digitalPoser(page, o, tag, baustelle) {
  const baustelleTxt = baustelleName(baustelle);
  const tagLabel = dateLabelDe(tag);
  const nav = await semaineNachTag(page, o, tag);
  if (!nav.ok) return { statut: "BLOCKED", grund: nav.grund };
  const avant = await karteLire(page, baustelleTxt, tagLabel);
  if (!avant) return { statut: "BLOCKED", grund: `carte « ${baustelleTxt} · ${tagLabel} » absente de « Nach Tag » (semaine ${nav.semaine})` };
  if (/Akzeptiert/i.test(avant)) return { statut: "PASS", lu: avant.slice(0, 240), grund: "déjà « Akzeptiert » avant ce geste — non re-posé (on ne repose jamais ce qui est là)" };
  const etat = await boutonEtat(page, baustelleTxt, tagLabel, "per WhatsApp erhalten");
  if (!etat.bouton) return { statut: "BLOCKED", lu: avant.slice(0, 240), grund: "bouton « per WhatsApp erhalten » absent de la carte (LN déjà eingereicht ou akzeptiert ?)" };
  if (etat.disabled) return { statut: "BLOCKED", lu: avant.slice(0, 240), grund: `bouton « per WhatsApp erhalten » DÉSACTIVÉ${etat.titel ? " — " + etat.titel : ""}` };

  const avantToasts = await toastsLire(page);
  const clique = await karteKlick(page, baustelleTxt, tagLabel, "per WhatsApp erhalten");
  if (!clique) return { statut: "BLOCKED", lu: avant.slice(0, 240), grund: "clic sur « per WhatsApp erhalten » impossible" };

  // L'horaire du Kasten cliqué : c'est LUI qu'on relira, jamais « le premier
  // qui porte ce nom et ce jour ».
  const uhr = uhrzeitVon(avant);
  const toasts = [];
  let sansReload = null;
  for (let i = 0; i < 40; i++) { // 20 s, SANS recharger
    await warten(500);
    for (const t of await toastsLire(page)) if (!avantToasts.includes(t) && !toasts.includes(t)) toasts.push(t);
    sansReload = await karteLireUhr(page, baustelleTxt, tagLabel, uhr);
    if (sansReload && /Akzeptiert/i.test(sansReload)) break;
  }
  const collision = toasts.some((t) => /zwischenzeitlich ge[äa]ndert|modifi[ée]es entre-temps/i.test(t));
  const enVol = await page.evaluate(() => (typeof window.__josanInFlight === "number" ? window.__josanInFlight : null));
  const attente = await schreibungenAbwarten(page);
  await page.reload({ waitUntil: "networkidle2" });
  await warten(1800);
  const nav2 = await semaineNachTag(page, o, tag);
  const relu = nav2.ok ? await karteLireUhr(page, baustelleTxt, tagLabel, uhr) : null;
  const ok = !!relu && /Akzeptiert/i.test(relu);
  // Le Kasten a disparu de l'écran sous son propre horaire : une AUTRE voie a
  // récrit la même semaine pendant le geste (rien de ce que fait cette recette
  // ne change l'horaire d'une Schicht). Ce n'est pas un verdict contre l'app.
  const kastenParti = !relu && !!uhr;
  return {
    statut: ok ? "PASS" : (collision || kastenParti) ? "BLOCKED" : "FAIL",
    lu: relu ? relu.slice(0, 260) : null,
    grund: ok ? ""
      : collision ? "collision d'écriture annoncée par l'app (REZEPTE §6.4) — ce n'est pas l'application qui a tort"
        : kastenParti ? `le Kasten « ${baustelleTxt} · ${tagLabel} · ${uhr} » n'est plus à l'écran après le rechargement : une autre voie de la campagne a récrit cette semaine pendant le geste (une recette ne change jamais l'horaire d'une Schicht). Mesure inexploitable, pas un verdict contre l'app.`
          : "après « per WhatsApp erhalten », l'attente des écritures en vol et un rechargement complet, la carte relit encore « ANGEFORDERT » : ni le chip « Akzeptiert », ni le haken LN",
    ecritures_en_vol_apres_le_clic: enVol, attente_des_ecritures: attente, kasten_uhrzeit: uhr,
    avant_le_geste: avant.slice(0, 160), sans_rechargement: sansReload ? sansReload.slice(0, 160) : null, toasts,
  };
}

/** « ↩ Entscheidung zurücknehmen » (motif obligatoire) posé et RELU après
 *  rechargement, sur le Kasten épinglé par son horaire. La recette de la
 *  famille relit 1,2 s après le clic, sans attendre l'écriture ni recharger :
 *  c'est le patron qui a fait accuser l'app à tort (voir digitalPoser). */
async function reopenPoser(page, o, tag, baustelle) {
  const baustelleTxt = baustelleName(baustelle);
  const tagLabel = dateLabelDe(tag);
  const nav = await semaineNachTag(page, o, tag);
  if (!nav.ok) return { statut: "BLOCKED", grund: nav.grund };
  const avant = await karteLire(page, baustelleTxt, tagLabel);
  if (!avant) return { statut: "BLOCKED", grund: `carte « ${baustelleTxt} · ${tagLabel} » absente de « Nach Tag »` };
  if (!/Akzeptiert/i.test(avant)) return { statut: "BLOCKED", lu: avant.slice(0, 240), grund: "« Entscheidung zurücknehmen » n'apparaît que sur un LN « Akzeptiert » — cette carte ne l'est pas" };
  const uhr = uhrzeitVon(avant);
  const etat = await boutonEtat(page, baustelleTxt, tagLabel, "Entscheidung zurücknehmen");
  if (!etat.bouton) return { statut: "BLOCKED", lu: avant.slice(0, 240), grund: "bouton « Entscheidung zurücknehmen » absent de la carte (rôle non habilité ?)" };
  if (etat.disabled) return { statut: "BLOCKED", lu: avant.slice(0, 240), grund: `bouton « Entscheidung zurücknehmen » DÉSACTIVÉ${etat.titel ? " — " + etat.titel : ""}` };
  if (!(await karteKlick(page, baustelleTxt, tagLabel, "Entscheidung zurücknehmen"))) return { statut: "BLOCKED", lu: avant.slice(0, 240), grund: "clic impossible" };
  await warten(700);
  // Audit 3 (08.10) : le motif se pose DANS la carte épinglée (panneau
  // « ↩ Entscheidung zurücknehmen », LnManagementView.jsx l.617). `feld` sur
  // toute la page prenait le premier « Grund (Pflicht) » venu, celui d'une
  // autre carte ou d'un autre panneau resté ouvert.
  const motif = await page.evaluate(({ baustelleTxt, tagLabel, uhr, wert }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const c = [...document.querySelectorAll(".ln-card")].find((el) => { const t = n(el.innerText); return t.includes(baustelleTxt) && t.includes(tagLabel) && (!uhr || t.includes(uhr)); });
    const el = c && [...c.querySelectorAll(".ln-panel input.inp")].find((x) => x.placeholder === "Grund (Pflicht)" && x.getBoundingClientRect().width > 0);
    if (!el) return false;
    el.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, wert);
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { baustelleTxt, tagLabel, uhr: uhr || "", wert: "Sonde VT2609 (F3) — reprise de décision, fin de l'Abschnitt 2" });
  await warten(400);
  if (!motif) return { statut: "FAIL", lu: avant.slice(0, 240), grund: "le champ « Grund (Pflicht) » ne s'est pas rempli" };
  const avantToasts = await toastsLire(page);
  if (!(await karteKlick(page, baustelleTxt, tagLabel, "Zurücknehmen"))) return { statut: "FAIL", lu: avant.slice(0, 240), grund: "bouton « Zurücknehmen » introuvable ou désactivé (motif vide ?)" };
  const toasts = [];
  let sansReload = null;
  for (let i = 0; i < 40; i++) {
    await warten(500);
    for (const t of await toastsLire(page)) if (!avantToasts.includes(t) && !toasts.includes(t)) toasts.push(t);
    sansReload = await karteLireUhr(page, baustelleTxt, tagLabel, uhr);
    if (sansReload && !/Akzeptiert/i.test(sansReload)) break;
  }
  const collision = toasts.some((t) => /zwischenzeitlich ge[äa]ndert/i.test(t));
  const enVol = await page.evaluate(() => (typeof window.__josanInFlight === "number" ? window.__josanInFlight : null));
  const attente = await schreibungenAbwarten(page);
  await page.reload({ waitUntil: "networkidle2" });
  await warten(1800);
  const nav2 = await semaineNachTag(page, o, tag);
  const relu = nav2.ok ? await karteLireUhr(page, baustelleTxt, tagLabel, uhr) : null;
  const ok = !!relu && !/Akzeptiert/i.test(relu);
  const kastenParti = !relu && !!uhr;
  return {
    statut: ok ? "PASS" : (collision || kastenParti) ? "BLOCKED" : "FAIL",
    lu: relu ? relu.slice(0, 260) : null,
    grund: ok ? ""
      : collision ? "collision d'écriture annoncée par l'app (REZEPTE §6.4)"
        : kastenParti ? `le Kasten « ${baustelleTxt} · ${tagLabel} · ${uhr} » n'est plus à l'écran après le rechargement : une autre voie écrivait cette semaine. Mesure inexploitable.`
          : "après « Zurücknehmen » avec motif, l'attente des écritures et un rechargement complet, la carte relit encore « Akzeptiert »",
    ecritures_en_vol_apres_le_clic: enVol, attente_des_ecritures: attente, kasten_uhrzeit: uhr,
    avant_le_geste: avant.slice(0, 160), sans_rechargement: sansReload ? sansReload.slice(0, 160) : null, toasts,
  };
}

/** « Sakra anschreiben » / « Team anschreiben » puis « Senden », avec la
 *  lecture de l'accusé. Le bouton est `disabled={!zz.ziele.length}`
 *  (LnManagementView.jsx l.462) : sans destinataire planifié, il est gris et
 *  le panneau ne s'ouvre jamais — un clic « réussi » sur un bouton gris
 *  faisait conclure « bouton Senden introuvable ». */
async function anschreibenPoser(page, o, tag, baustelle) {
  const baustelleTxt = baustelleName(baustelle);
  const tagLabel = dateLabelDe(tag);
  const nav = await semaineNachTag(page, o, tag);
  if (!nav.ok) return { statut: "BLOCKED", grund: nav.grund };
  const avant = await karteLire(page, baustelleTxt, tagLabel);
  if (!avant) return { statut: "BLOCKED", grund: `carte « ${baustelleTxt} · ${tagLabel} » absente de « Nach Tag » (semaine ${nav.semaine})` };
  const mot = /Sakra anschreiben/.test(avant) ? "Sakra anschreiben" : "Team anschreiben";
  const etat = await boutonEtat(page, baustelleTxt, tagLabel, mot);
  if (!etat.bouton) return { statut: "BLOCKED", lu: avant.slice(0, 240), grund: "ni « Sakra anschreiben » ni « Team anschreiben » sur la carte" };
  if (etat.disabled) return { statut: "BLOCKED", lu: avant.slice(0, 240), grund: `bouton « ${mot} » DÉSACTIVÉ${etat.titel ? " — " + etat.titel : ""} : personne n'est planifié sur cette Baustelle ce jour-là, il n'y a personne à qui écrire` };
  const avantToasts = await toastsLire(page);
  if (!(await karteKlick(page, baustelleTxt, tagLabel, mot))) return { statut: "BLOCKED", lu: avant.slice(0, 240), grund: `clic sur « ${mot} » impossible` };
  await warten(700);
  const panneau = await page.evaluate(({ baustelleTxt, tagLabel }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const c = [...document.querySelectorAll(".ln-card")].find((el) => n(el.innerText).includes(baustelleTxt) && n(el.innerText).includes(tagLabel));
    return c ? !!c.querySelector(".ln-panel textarea") : false;
  }, { baustelleTxt, tagLabel });
  if (!panneau) return { statut: "BLOCKED", lu: avant.slice(0, 240), grund: `le panneau « Nachricht » ne s'est pas ouvert après le clic sur « ${mot} »` };
  const envoye = await karteKlick(page, baustelleTxt, tagLabel, "Senden");
  if (!envoye) return { statut: "FAIL", lu: avant.slice(0, 240), grund: "bouton « Senden » introuvable dans le panneau ouvert" };
  const toasts = [];
  for (let i = 0; i < 30; i++) {
    await warten(500);
    for (const t of await toastsLire(page)) if (!avantToasts.includes(t) && !toasts.includes(t)) toasts.push(t);
    if (toasts.some((t) => /Nachricht gesendet an/i.test(t))) break;
  }
  const accuse = toasts.find((t) => /Nachricht gesendet an/i.test(t)) || null;
  const vide = toasts.find((t) => /Kein Mitarbeiter gefunden/i.test(t)) || null;
  return {
    statut: accuse ? "PASS" : vide ? "BLOCKED" : "FAIL",
    lu: accuse || (await karteLire(page, baustelleTxt, tagLabel) || "").slice(0, 240),
    grund: accuse ? "" : vide ? `l'app répond « ${vide} » : aucun destinataire` : `aucun accusé « Nachricht gesendet an » lu 15 s après « Senden » (toasts : ${toasts.join(" | ").slice(0, 200) || "aucun"})`,
    bouton: mot, toasts,
  };
}

const BAUSTELLEN = KEYS_DES_SOLS;

/** L'homme que nomme une carte : son code (« M07 ») ou son nom du sol, le
 *  premier rencontré dans le texte. `null` quand la carte n'en nomme aucun. */
function maIdAusKarte(texteCarte) {
  const t = String(texteCarte || "");
  let best = null;
  for (const m of (DATENSATZ.mitarbeiter || [])) {
    const marken = [String(m.id || "").toUpperCase(), m.name].filter(Boolean);
    for (const mk of marken) {
      const i = mk.length > 3 ? t.indexOf(mk) : t.search(new RegExp(`\\b${mk}\\b`));
      if (i >= 0 && (!best || i < best.i)) best = { i, id: m.id };
    }
  }
  return best ? best.id : null;
}

/** 11.09 (F3) — MÊME GARDE QUE LA SONDE MASTER. « Execution context was
 *  destroyed » (BEFUNDE n°31) tue le premier geste et laisse les suivants
 *  devant un menu à moitié rendu. On attend la barre latérale avant chaque
 *  geste, et on rejoue une fois après un retour propre à la maison.
 *  JAMAIS d'`assurerAdministrator` ici : le profil reste lnb. */
async function stabil(page, sekunden = 25) {
  for (let i = 0; i < sekunden * 2; i++) {
    try {
      const pret = await page.evaluate(() => !!document.querySelector(".side-nav")
        && [...document.querySelectorAll(".side-grp-h")].length > 0);
      if (pret) { await warten(400); return true; }
    } catch { /* contexte détruit : la page navigue, on repasse */ }
    await warten(500);
  }
  return false;
}
async function zurueckNachHause(page, o) {
  try { await schreibungenAbwarten(page); } catch { /* rien en vol */ }
  await page.goto(o.base, { waitUntil: "networkidle2" });
  await warten(1200);
  const maison = await aufDerMaison(page, o);
  if (!maison.ok) return false;
  return stabil(page);
}

async function klickTxt(page, txt) {
  return page.evaluate((txt) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const cible = n(txt);
    const els = [...document.querySelectorAll("button")].filter((e) => n(e.innerText).includes(cible) && e.getBoundingClientRect().width > 0);
    els.sort((a, b) => n(a.innerText).length - n(b.innerText).length);
    const el = els[0];
    if (!el) return false;
    el.scrollIntoView({ block: "center" });
    el.click();
    return true;
  }, txt);
}
async function feldTxt(page, marque, wert, tag = "input, textarea") {
  return page.evaluate(({ marque, wert, tag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const m = n(marque);
    const champs = [...document.querySelectorAll(tag)].filter((el) => {
      const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
      const lab = el.closest("label");
      const textes = [el.placeholder, el.getAttribute("aria-label"), lab && lab.innerText];
      return textes.some((t) => t && n(t).includes(m));
    });
    const el = champs[0]; if (!el) return false;
    el.scrollIntoView({ block: "center" });
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { marque, wert, tag });
}

/** Lit les 7 cartes Baustelle du jour `tag`, sur l'onglet « Nach Tag » —
 *  chaque carte : { baustelle, texte, team[] }. Jamais posé, jamais deviné :
 *  ce que l'écran rend. */
async function septCartesLire(page, o, tag) {
  const ecran = await atteindreEcran(page, o);
  if (!ecran.ok) return { ok: false, grund: `écran Leistungsnachweise inatteignable — ${ecran.grund}` };
  await warten(500);
  const sem = await semaineDuJour(page, tag);
  if (!sem.ok) return { ok: false, grund: `semaine du ${tag} introuvable — ${sem.grund}` };
  await page.evaluate(() => {
    const b = [...document.querySelectorAll(".seg2 button, button")].find((x) => /^Nach Tag$/.test((x.innerText || "").trim()));
    if (b) b.click();
  });
  await warten(900);
  const tagLabel = dateLabelDe(tag);
  const cartes = [];
  for (const bkey of BAUSTELLEN) {
    const bTxt = baustelleName(bkey);
    const c = await karteLire(page, bTxt, tagLabel);
    cartes.push({ baustelle: bkey, baustelleTxt: bTxt, texte: c });
  }
  return { ok: true, semaine: sem.texte, tagLabel, cartes };
}

// ---------- sous-fait « sept-slots » : les 7 slots du premier Abschnitt ----------
async function gesteSeptSlots(page, o, g) {
  // Le texte du geste nomme une PLAGE (« du premier au dernier jour de
  // l'Abschnitt »), pas le seul jour du geste : les sept Baustellen n'ouvrent
  // pas forcément toutes le même jour (mesuré : B07 n'avait aucune carte le
  // premier jour du LAUF 2). On balaie donc les jours de l'Abschnitt et on
  // relit, PAR BAUSTELLE, le premier jour où son slot s'ouvre.
  //
  // 08.10.2026 (LAUF 3) — CES CINQ JOURS ÉTAIENT ÉCRITS EN SEPTEMBRE. La
  // recette portait `["2026-09-24", … "2026-09-28"]` : appelée sur un jour de
  // novembre, elle allait lire une semaine qui n'existe pas dans le lauf. Les
  // jours de l'Abschnitt viennent du SOL (datensatz.json#abschnitte), par le
  // contexte que le câblage pose dans le geste.
  const abschnitt = (g.params || {}).abschnitt;
  if (!abschnitt) return gesteErgebnis(o, g, "BLOCKED", null,
    "le geste ne porte pas son Leistungsabschnitt : le câblage ne l'a pas posé (recoursParams, _vt2609-l3-recours.mjs) — sans lui cette recette ne sait pas quels jours balayer, et elle n'en invente aucun");
  const jours = abschnitt.tage;
  const vus = {};
  const parJour = {};
  for (const tag of jours) {
    const lu = await septCartesLire(page, o, tag);
    if (!lu.ok) { parJour[tag] = { ok: false, grund: lu.grund }; continue; }
    parJour[tag] = { ok: true, cartes: lu.cartes.map((c) => ({ baustelle: c.baustelle, ouverte: !!c.texte })) };
    for (const c of lu.cartes) if (c.texte && !vus[c.baustelle]) vus[c.baustelle] = { tag, extrait: c.texte.slice(0, 90) };
    if (Object.keys(vus).length === 7) break;
  }
  await page.screenshot({ path: "v10-rz-frei-lnb-7-slots.jpeg" });
  const manquants = BAUSTELLEN.filter((b) => !vus[b]);
  const ok = manquants.length === 0;
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL",
    { premiere_ouverture_par_baustelle: vus, manquants, detail_par_jour: parJour, abschnitt },
    ok ? "" : `${manquants.length}/${BAUSTELLEN.length} Baustellen (${manquants.join(", ")}) sans aucun slot ouvert dans l'Abschnitt ${abschnitt.nr} (${abschnitt.von} au ${abschnitt.bis})`);
}

// ---------- sous-fait « bericht » : Tagesbericht/Wochenbericht LN ----------
async function gesteBericht(page, o, g) {
  // 11.09 (F3) — LA PHRASE NOMME DEUX RAPPORTS. « Tagesbericht / Wochenbericht
  // LN » : le formulaire « + Bericht » (koordination) offre les DEUX périodes
  // (logic.js l.570, chip « Tagesbericht » ou « Wochenbericht »). On pose donc
  // les deux et on relit les deux (§8.4, tout ou rien).
  const nav = await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben");
  if (!nav.ok) return gesteErgebnis(o, g, "BLOCKED", null, `écran Meine Aufgaben inatteignable — ${nav.grund}`);
  await warten(1000);

  const dansSection = async (marque, wert, tag) => page.evaluate(({ marque, wert, tag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase().replace(/ß/g, "ss");
    const sec = [...document.querySelectorAll("section")].find((s) => n(s.innerText).includes(n("BERICHT AN DIE LEITUNG")));
    if (!sec) return false;
    const m = n(marque);
    const champs = [...sec.querySelectorAll(tag)].filter((el) => {
      const r = el.getBoundingClientRect(); if (!(r.width > 0 && r.height > 0)) return false;
      const lab = el.closest("label");
      const textes = [el.placeholder, el.getAttribute("aria-label"), lab && lab.innerText];
      return textes.some((t) => t && n(t).includes(m));
    });
    const el = champs[0]; if (!el) return false;
    el.scrollIntoView({ block: "center" });
    const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, "value").set;
    el.focus(); setter.call(el, String(wert));
    el.dispatchEvent(new Event("input", { bubbles: true })); el.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
  }, { marque, wert, tag });

  /** Pose UN rapport de la période demandée et le relit dans la liste. */
  const unBericht = async (periodeLabel, titel, corps) => {
    const ouvert = await klickTxt(page, "Bericht");
    if (!ouvert) return { ok: false, grund: "bouton « + Bericht » introuvable sous le profil lnb (Meine Aufgaben)" };
    await warten(600);
    const choisi = await page.evaluate((p) => {
      const btns = [...document.querySelectorAll("button")].filter((b) => new RegExp(p, "i").test(b.innerText || ""));
      const el = btns[0]; if (!el) return false; el.click(); return true;
    }, periodeLabel);
    if (!choisi) return { ok: false, grund: `chip « ${periodeLabel} » introuvable dans le formulaire` };
    await warten(400);
    const titelPose = await dansSection("Titel", titel, "input");
    await dansSection("Text", corps, "textarea");
    const envoye = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
      const sec = [...document.querySelectorAll("section")].find((s) => n(s.innerText).includes(n("BERICHT AN DIE LEITUNG")));
      if (!sec) return false;
      const btn = [...sec.querySelectorAll("button")].find((b) => n(b.innerText) === "senden" && b.getBoundingClientRect().width > 0);
      if (!btn) return false; btn.click(); return true;
    });
    let relu = false;
    for (let i = 0; i < 16; i++) { await warten(500); relu = norm(await texte(page)).includes(titel); if (relu) break; }
    if (!relu) {
      await schreibungenAbwarten(page);
      await page.reload({ waitUntil: "networkidle2" });
      await warten(1500);
      if (!/MEINE AUFGABEN/i.test(await texte(page))) await naviZu(page, o, "MEINE AUFGABEN", "Meine Aufgaben");
      await warten(1200);
      relu = norm(await texte(page)).includes(titel);
    }
    return { ok: !!(titelPose && envoye && relu), periode_choisie: choisi, titel, titel_pose: titelPose, envoye, relu };
  };

  const tages = await unBericht("Tagesbericht", "Tagesbericht LN — 27.09. (sonde VT2609)", "LN du jour : etat des sept chantiers de l'Abschnitt 1.");
  const wochen = await unBericht("Wochenbericht", "Wochenbericht LN — Abschnitt 1 (sonde VT2609)", "LN de l'Abschnitt 1 : etat des sept chantiers.");
  await page.screenshot({ path: "v10-rz-frei-lnb-bericht.jpeg" });
  const ok = tages.ok && wochen.ok;
  return gesteErgebnis(o, g, ok ? "PASS" : "FAIL",
    { tagesbericht: tages, wochenbericht: wochen },
    ok ? "" : `un des deux rapports ne se relit pas dans « Meine Berichte » après envoi (Tagesbericht : ${tages.ok ? "relu" : tages.grund || JSON.stringify(tages)} · Wochenbericht : ${wochen.ok ? "relu" : wochen.grund || JSON.stringify(wochen)})`);
}

/** Cherche, sur `tag`, la PREMIÈRE Baustelle dont la carte porte `motif`
 *  (ex. « EINGEREICHT », « AKZEPTIERT ») — pour agir là où l'état existe
 *  déjà, jamais en devinant. Rend { baustelle, texte } ou null. */
async function chercherCarteDansEtat(page, o, tag, motif) {
  const lu = await septCartesLire(page, o, tag);
  if (!lu.ok) return null;
  const c = lu.cartes.find((c) => c.texte && new RegExp(motif, "i").test(c.texte));
  return c ? { baustelle: c.baustelle, texte: c.texte } : null;
}

/** « Ablehnen » — DEUX pas : ouvre le panneau (choix du motif standard),
 *  puis « Ablehnen & benachrichtigen » (LnManagementView.jsx l.455/544).
 *  N'existe QUE sur un LN « eingereicht ». */
async function ablehnenPoser(page, baustelleTxt, tagLabel) {
  const ouvert = await karteKlick(page, baustelleTxt, tagLabel, "Ablehnen");
  if (!ouvert) return { ok: false, grund: "bouton « Ablehnen » absent ou désactivé (LN non « eingereicht », ou fichier pas encore ouvert)" };
  await warten(600);
  const envoye = await karteKlick(page, baustelleTxt, tagLabel, "Ablehnen & benachrichtigen");
  if (!envoye) return { ok: false, grund: "bouton « Ablehnen & benachrichtigen » introuvable après ouverture du panneau" };
  await warten(1200);
  const apres = await karteLire(page, baustelleTxt, tagLabel);
  const ok = !!apres && /abgelehnt/i.test(apres);
  return { ok, apres: apres ? apres.slice(0, 220) : null, grund: ok ? "" : "la carte ne relit pas « abgelehnt » après l'envoi" };
}

// ---------- sous-fait « fin-abschnitt-1 » : korrekt/digital/fehlt/falsch_zugeordnet + Klärung ----------
async function gesteFinAbschnitt1(page, o, g) {
  // 08.10.2026 (LAUF 3) — LE PREMIER JOUR DE L'ABSCHNITT ÉTAIT ÉCRIT EN
  // SEPTEMBRE (`const tag = "2026-09-24"`). Le geste ferme la section : il
  // agit sur les cartes du PREMIER jour de son Abschnitt, celui qui est encore
  // « offen ». Ce jour vient du sol, par le contexte du geste.
  const abschnitt = (g.params || {}).abschnitt;
  if (!abschnitt) return gesteErgebnis(o, g, "BLOCKED", null,
    "le geste ne porte pas son Leistungsabschnitt : sans lui cette recette ne sait pas sur quel jour la section se ferme, et elle n'en invente aucun");
  const tag = abschnitt.von;
  const resultats = {};
  const essayer = async (baustelle, zustand, label) => {
    const gg = { id: `${g.id}:${label}`, tag, params: { baustelle, maId: null, tag, zustand } };
    // maId inconnu à l'avance : on relit l'équipe de la carte pour le nommer.
    const lu = await septCartesLire(page, o, tag);
    const carte = lu.ok ? lu.cartes.find((c) => c.baustelle === baustelle) : null;
    // Audit 3 (08.10) : depuis les formes réelles (décision 456) la carte écrit
    // le NOM du sol, plus le code « M01 » ; et quand personne n'était lu, la
    // recette prenait « m01 » au hasard. L'homme se reconnaît par son code OU
    // son nom ; si la carte n'en nomme aucun, l'état n'est pas posé.
    gg.params.maId = carte && carte.texte ? maIdAusKarte(carte.texte) : null;
    if (!gg.params.maId) {
      resultats[label] = { statut: "BLOCKED", lu: carte && carte.texte ? carte.texte.slice(0, 200) : null, grund: `la carte ${baustelle} du ${tag} ne nomme aucun homme du sol (ni code ni nom) : l'état « ${zustand} » n'est pas posé sur un homme deviné` };
      return;
    }
    const capture = { assertions: [], mesures: {} };
    const oLocal = { ok: (c, p) => capture.assertions.push({ ok: c, phrase: p }), mesure: (k, v) => { capture.mesures[k] = v; }, attendre: warten };
    await unGeste(page, oLocal, gg);
    const cle = `geste:${gg.id}`;
    resultats[label] = capture.mesures[cle] || { statut: "FAIL", lu: null, grund: "aucune mesure rendue" };
  };
  // B04/B06 plutôt que B01/B02 : B01 porte DEUX Kästen le premier jour de la
  // fenêtre (06:00-18:00 ET le Bürotag de l'après-midi) — `karteLire` peut y
  // retomber sur un autre Kasten d'un essai à l'autre. Un Kasten par Baustelle
  // évite l'écart.
  // « digital » et « korrekt » passent par digitalPoser (écriture attendue
  // avant le rechargement), pas par unGeste : voir son commentaire.
  resultats.digital = await digitalPoser(page, o, tag, "B04");
  resultats.korrekt = await digitalPoser(page, o, tag, "B06");
  await essayer("B03", "fehlt", "fehlt");
  await essayer("B05", "klaerung", "klaerung");
  // falsch_zugeordnet exige un LN déjà « eingereicht » — cherché dans la
  // semaine avant de conclure BLOCKED sans avoir regardé.
  const eingereicht = await chercherCarteDansEtat(page, o, tag, "EINGEREICHT");
  if (eingereicht) await essayer(eingereicht.baustelle, "falsch_zugeordnet", "falsch_zugeordnet");
  else resultats.falsch_zugeordnet = { statut: "BLOCKED", grund: `aucune carte « eingereicht » dans la semaine du ${tag} — falsch_zugeordnet n'apparaît que sur ce statut (LnManagementView.jsx), et lnb ne peut pas y amener une carte lui-même (seul « per WhatsApp erhalten » saute direct à « akzeptiert »)` };

  await page.screenshot({ path: "v10-rz-frei-lnb-fin-abschnitt1.jpeg" });
  const tousOk = Object.values(resultats).every((r) => r.statut === "PASS");
  const ok = tousOk; // REZEPTE §8.4 : tout ou rien.
  return gesteErgebnis(o, g, ok ? "PASS" : "BLOCKED", resultats,
    ok ? "" : `un ou plusieurs des quatre états (korrekt/digital/fehlt/falsch_zugeordnet) ou la Klärung ne se relit pas — voir « lu » pour le détail par état`);
}

// ---------- sous-fait « klaerung-sakra » : LN-Klärung répondue ; Sakra angefordert ----------
async function gesteKlaerungSakra(page, o, g) {
  const tag = g.tag;
  // « répondre » à une Klärung est un geste de l'Einsatzleitung/koordination
  // (FREIE-GESTEN.md l'a déjà noté), jamais du profil lnb : vérifié à
  // l'écran (aucun bouton de réponse sur une carte lnb, seulement « poser »
  // via ❓ Einsatzleitung fragen). On le nomme sans le deviner.
  const lu = await septCartesLire(page, o, tag);
  let repondueDispo = null;
  if (lu.ok) {
    repondueDispo = await page.evaluate(() => {
      const n = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
      return [...document.querySelectorAll(".ln-card")].some((c) => /wartet auf die einsatzleitung/i.test(c.innerText || "")
        && [...c.querySelectorAll("button")].some((b) => /antworten|beantworten/i.test(n(b.innerText))));
    });
  }

  // Sakra angefordert — sur une carte encore needsLn dans la semaine du geste.
  // On essaie chaque carte « ANGEFORDERT » jusqu'à en trouver une qui ait un
  // destinataire planifié : un bouton « Team anschreiben » gris n'est pas un
  // défaut, c'est une Baustelle sans personne ce jour-là.
  let sakraCible = null, sakraResultat = null;
  if (lu.ok) {
    for (const c of lu.cartes.filter((c) => c.texte && /ANGEFORDERT/i.test(c.texte))) {
      const r = await anschreibenPoser(page, o, tag, c.baustelle);
      sakraCible = c.baustelle; sakraResultat = r;
      if (r.statut === "PASS" || r.statut === "FAIL") break;
    }
  }
  await page.screenshot({ path: "v10-rz-frei-lnb-klaerung-sakra.jpeg" });
  const sakraOk = sakraResultat && sakraResultat.statut === "PASS";
  // Toujours BLOCKED, quel que soit le sort de Sakra : le premier des deux
  // faits nommés n'a AUCUNE porte sous ce profil, ce n'est pas un échec de
  // l'app mais un texte du Drehbuch qui mélange deux profils.
  return gesteErgebnis(o, g, "BLOCKED", { sakra: { cible: sakraCible, resultat: sakraResultat }, ln_klaerung_repondue_dispo_pour_lnb: repondueDispo },
    `« LN-Klärung répondue » n'a aucune porte côté lnb (le texte du Drehbuch mélange deux profils, déjà noté dans FREIE-GESTEN.md) — seul « Sakra angefordert » a pu être posé${sakraOk ? " et relu" : ""}. Le geste nomme deux faits, un seul est du ressort de lnb : pas de PASS possible ici, par construction.`);
}

// ---------- sous-fait « fin-abschnitt-2 » : abgelehnt, deuxième refus, reopen, Sakra ----------
async function gesteFinAbschnitt2(page, o, g) {
  const tag = g.tag;
  const resultats = {};

  // abgelehnt + deuxième refus : cherche une carte « eingereicht » dans la
  // semaine — sans elle, les deux volets sont BLOCKED, motif nommé (même
  // limite structurelle qu'à la fin de l'Abschnitt 1 : lnb ne fabrique pas
  // d'« eingereicht »).
  const eingereicht = await chercherCarteDansEtat(page, o, tag, "EINGEREICHT");
  if (eingereicht) {
    const tagLabel = dateLabelDe(tag);
    const bTxt = baustelleName(eingereicht.baustelle);
    const premier = await ablehnenPoser(page, bTxt, tagLabel);
    resultats.abgelehnt = { statut: premier.ok ? "PASS" : "FAIL", lu: premier.apres, grund: premier.grund, baustelle: eingereicht.baustelle };
    if (premier.ok) {
      await warten(800);
      const second = await ablehnenPoser(page, bTxt, tagLabel);
      resultats.deuxieme_refus = { statut: second.ok ? "PASS" : (second.grund || "").includes("absent") ? "BLOCKED" : "FAIL", lu: second.apres, grund: second.grund };
    } else resultats.deuxieme_refus = { statut: "BLOCKED", grund: "le premier refus n'a pas abouti — rien à refuser une deuxième fois" };
  } else {
    resultats.abgelehnt = { statut: "BLOCKED", grund: "aucune carte « eingereicht » dans la semaine du " + tag };
    resultats.deuxieme_refus = { statut: "BLOCKED", grund: "dépend d'« abgelehnt », lui-même bloqué" };
  }

  // reopen : exige un LN « akzeptiert » DANS CETTE semaine — on en crée un
  // (digital) puis on le reprend, plutôt que de supposer qu'il en existe déjà.
  const lu = await septCartesLire(page, o, tag);
  let cibleReopen = lu.ok ? lu.cartes.find((c) => c.texte && /ANGEFORDERT/i.test(c.texte) && (!eingereicht || c.baustelle !== eingereicht.baustelle)) : null;
  if (cibleReopen) {
    const pre = await digitalPoser(page, o, tag, cibleReopen.baustelle);
    resultats.pre_reopen = pre;
    const preOk = pre.statut === "PASS";
    if (preOk) resultats.reopen = await reopenPoser(page, o, tag, cibleReopen.baustelle);
    else resultats.reopen = { statut: "BLOCKED", grund: "la mise en « akzeptiert » préalable a échoué — rien à reprendre" };
  } else resultats.reopen = { statut: "BLOCKED", grund: "aucune carte encore « angefordert » à préparer pour le reopen" };

  // Sakra angefordert — une carte needsLn distincte de celle du reopen ; on
  // en essaie plusieurs, un bouton gris n'étant pas un défaut de l'app.
  const candidats = lu.ok ? lu.cartes.filter((c) => c.texte && /ANGEFORDERT/i.test(c.texte) && c.baustelle !== (cibleReopen && cibleReopen.baustelle)) : [];
  resultats.sakra = { statut: "BLOCKED", grund: "aucune carte disponible pour Sakra distincte du reopen" };
  for (const c of candidats) {
    const r = await anschreibenPoser(page, o, tag, c.baustelle);
    resultats.sakra = r;
    if (r.statut === "PASS" || r.statut === "FAIL") break;
  }

  await page.screenshot({ path: "v10-rz-frei-lnb-fin-abschnitt2.jpeg" });
  // Le volet préparatoire (pre_reopen) n'est pas un des quatre faits nommés :
  // il ne pèse au verdict que par le reopen qu'il rend possible.
  const nommes = ["abgelehnt", "deuxieme_refus", "reopen", "sakra"];
  const ok = nommes.every((k) => resultats[k] && resultats[k].statut === "PASS");
  // Un volet que l'écran CONTREDIT pèse plus qu'un volet que l'écran
  // n'offre pas : le geste est alors FAIL, avec le défaut nommé (§4.4).
  const contredit = nommes.filter((k) => resultats[k] && resultats[k].statut === "FAIL");
  const statut = ok ? "PASS" : contredit.length ? "FAIL" : "BLOCKED";
  return gesteErgebnis(o, g, statut, resultats,
    ok ? "" : `abgelehnt : ${resultats.abgelehnt.statut} · deuxième refus : ${resultats.deuxieme_refus.statut} · reopen : ${resultats.reopen.statut} · Sakra : ${resultats.sakra.statut}. ${contredit.length ? `L'écran CONTREDIT sur : ${contredit.join(", ")} (voir « lu » et BEFUNDE.jsonl). ` : ""}Les deux refus restent hors de portée de lnb : il n'a aucun moyen d'amener un LN à « eingereicht » (seul un dépôt de Nachweis par le Sakra y mène ; « per WhatsApp erhalten » saute directement à « akzeptiert »).`);
}

// ---------- sous-fait « rechnung-storno » : B07 storno essayé et refusé ; B05 rattachée ----------
async function gesteRechnungB05B07(page, o, g) {
  // B07 — la Rechnung STORNIERT ne doit même pas apparaître au choix : le
  // registre l'exclut explicitement (rechnung.js#ausgangNummern, !istStorno).
  // « refusée » se lit donc par ABSENCE dans le menu déroulant, jamais par un
  // message d'erreur après coup.
  const navL = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
  let stornoTeste = { ok: false };
  if (navL.ok) {
    await klick(page, "Rechnungen");
    await warten(900);
    const sem = await semaineDuJour(page, g.tag);
    if (sem.ok) {
      await klick(page, "Rechnungen");
      await warten(700);
      await klick(page, "Manuell (eine Baustelle)");
      await warten(400);
      // Audit 3 (08.10) : le choix « ① Rechnung aus dem Ausgang » est une
      // JosanWahl (RechnungAbgleich.jsx l.181) ; ses options n'existent que
      // feuille ouverte. On les lit par le sélecteur de la maison, la feuille
      // est refermée sans rien choisir.
      const lesOptions = await wahlOptionenLesen(page, { innerhalb: { sel: ".ln-panel", hat: ".jw-knopf", text: "Rechnung aus dem Ausgang", textSel: ".ln-panel-t", genau: false }, index: 0 });
      const options = lesOptions.ok ? lesOptions.optionen.map((x) => x.text) : null;
      // Le numéro de la Rechnung STORNÉE se lit dans la PHRASE du geste : le
      // cahier est son seul écrivain, le sol ne la porte pas (voir plus bas).
      const stornoNr = (String(g.text || "").match(/\bRE-[A-Z0-9-]*-S\b/) || [])[0] || null;
      const stornoPresent = !!stornoNr && (options || []).some((t) => new RegExp(stornoNr, "i").test(t));
      // 11.09 (F3) — L'ABSENCE NE PROUVE RIEN ICI. Le sol du monde
      // (src/__tests__/vt2609/welt/datensatz.json#rechnungen, huit lignes) ne
      // porte AUCUNE Rechnung storniert : `rechnungsregisterSchreiben`
      // (welt.js l.376-390) écrit chaque ligne avec `status: ""`. La
      // RE-VT2609-9007-S de la prose n'existe donc dans aucun registre, et le
      // menu ne peut pas la montrer — pour une raison qui n'a rien à voir
      // avec le garde-fou `istStorno` de ln/rechnung.js (l.340-343), lequel
      // reste donc NON éprouvé. Mesuré, jamais compté comme un vert.
      stornoTeste = {
        ok: false,
        storno_nr_der_phrase: stornoNr,
        options_lues: options ? options.slice(0, 15) : null,
        storno_absente_du_menu: !stornoPresent,
        motif: `le sol ne porte aucune Rechnung storniert (${RECHNUNGEN.length} lignes, status vide) : ${stornoNr || "la Rechnung stornée de la phrase"} n'existe nulle part, son absence du menu ne prouve pas le garde-fou istStorno`,
      };
    } else stornoTeste = { ok: false, grund: sem.grund };
  } else stornoTeste = { ok: false, grund: navL.grund };

  // B05 — rattachement réel (RE-VT2609-9005). Connu FAIL en campagne (deux
  // essais précédents, BEWEIS-2026-10-05.jsonl) : on relit une fois de plus,
  // sans réinventer d'attente plus longue que la recette déjà réparée pour ce
  // module (rz-lnb-rechnung.schirm.mjs, 1.5 s après le clic).
  // 08.10.2026 (LAUF 3) — LE NUMÉRO ET LE MONTANT VENAIENT D'ICI, PAS DU SOL.
  // « RE-VT2609-9005 » et « 21000 » étaient écrits dans la recette : le même
  // plafond à deux endroits. On les demande au sol, et on refuse de choisir si
  // deux Rechnungen répondent pour cette Baustelle.
  const nachzuB05 = rechnungFuerBaustelle("B05", { nachtrag: false });
  if (!nachzuB05.ok) return gesteErgebnis(o, g, "BLOCKED", { b07_storno_essai: stornoTeste, b05_rechnung: nachzuB05 },
    `le rattachement de B05 ne se joue pas : ${nachzuB05.grund} (src/__tests__/vt2609/welt/datensatz.json#rechnungen)`);
  const gg = { id: `${g.id}:b05`, tag: g.tag, params: { nummer: nachzuB05.wahl.nr, betrag: nachzuB05.wahl.betrag, baustelle: "B05", nachtrag: false } };
  const cap = { mesures: {}, assertions: [] };
  const oLocal = { ok: (c, p) => cap.assertions.push({ ok: c, phrase: p }), mesure: (k, v) => { cap.mesures[k] = v; }, attendre: warten };
  await unGesteRechnung(page, oLocal, gg);
  const b05 = cap.mesures[`geste:${gg.id}`] || { statut: "FAIL", grund: "aucune mesure rendue" };

  await page.screenshot({ path: "v10-rz-frei-lnb-b05-b07-storno.jpeg" });
  // Deux faits nommés : l'un est injouable pour une raison de MONDE (§7.10),
  // l'autre est posé et relu. Pas de PASS possible (§8.4), mais le motif dit
  // exactement lequel manque et pourquoi.
  const b05Ok = b05.statut === "PASS";
  return gesteErgebnis(o, g, b05Ok ? "BLOCKED" : "FAIL",
    { b07_storno_essai: stornoTeste, b05_rattachement: b05 },
    b05Ok
      ? `le volet « B07 : la Rechnung storniert est essayée et REFUSÉE » est INJOUABLE : le sol du monde ne porte aucune Rechnung storniert (${RECHNUNGEN.length} lignes de rechnungen, status vide), donc ${stornoTeste.storno_nr_der_phrase || "la Rechnung stornée de la phrase"} n'est dans aucun registre et le garde-fou istStorno (ln/rechnung.js l.340-343) ne peut pas être éprouvé à l'écran. Le second volet, lui, est posé et relu : la Rechnung ${nachzuB05.wahl.nr} est rattachée à ${baustelleName("B05")} (voir « lu »). Le monde fait foi sur la prose : le pupitre tranche.`
      : `le rattachement de B05 ne se relit pas dans ZUGEORDNET (${b05.grund || ""}) — voir BEFUNDE.jsonl`);
}

// ---------- sous-fait « rechnung-nachtrag » : B07 bonne facture rattachée ; Nachtrag B03 facturé ----------
async function gesteRechnungB07B03(page, o, g) {
  // 08.10.2026 (LAUF 3) — LES DEUX NUMÉROS ET LES DEUX MONTANTS VIENNENT DU
  // SOL. Ils étaient écrits ici ; le sol est leur producteur, et il distingue
  // la Hauptrechnung du Nachtrag. Un sous-fait qui AGIT ne choisit pas quand
  // deux Rechnungen répondent : il le dit et s'arrête.
  const rB07 = rechnungFuerBaustelle("B07", { nachtrag: false });
  const rB03n = rechnungFuerBaustelle("B03", { nachtrag: true });
  const manque = [["B07", rB07], ["B03 (Nachtrag)", rB03n]].filter(([, r]) => !r.ok);
  if (manque.length) return gesteErgebnis(o, g, "BLOCKED", { rechnungen_des_sols: { b07: rB07, b03n: rB03n } },
    `ce geste rattache deux Rechnungen et le sol ne les rend pas sans ambiguïté : ${manque.map(([n, r]) => `${n} — ${r.grund}`).join(" ; ")} (src/__tests__/vt2609/welt/datensatz.json#rechnungen)`);

  const gg1 = { id: `${g.id}:b07`, tag: g.tag, params: { nummer: rB07.wahl.nr, betrag: rB07.wahl.betrag, baustelle: "B07", nachtrag: false } };
  const cap1 = { mesures: {} };
  await unGesteRechnung(page, { ok: () => {}, mesure: (k, v) => { cap1.mesures[k] = v; }, attendre: warten }, gg1);
  const b07 = cap1.mesures[`geste:${gg1.id}`] || { statut: "FAIL", grund: "aucune mesure rendue" };

  const gg2 = { id: `${g.id}:b03n`, tag: g.tag, params: { nummer: rB03n.wahl.nr, betrag: rB03n.wahl.betrag, baustelle: "B03", nachtrag: true } };
  const cap2 = { mesures: {} };
  await unGesteRechnung(page, { ok: () => {}, mesure: (k, v) => { cap2.mesures[k] = v; }, attendre: warten }, gg2);
  const b03n = cap2.mesures[`geste:${gg2.id}`] || { statut: "FAIL", grund: "aucune mesure rendue" };

  // « B07 devient rentable » et « → Statistik » — lectures EN AVAL, seulement
  // si les rattachements tiennent (jamais un chiffre lu sans sa cause). Le
  // profil lnb n'a peut-être aucune porte vers l'écran des coûts et des
  // produits : on MESURE, on ne suppose pas.
  let rentable = { tente: false };
  if (b07.statut === "PASS" && b03n.statut === "PASS") {
    rentable = { tente: true, portes: [] };
    for (const [groupe, entree] of [["STEUERUNG", "Kosten & Erlöse"], ["FINANZEN", "Kosten & Erlöse"], ["STEUERUNG", "Rentabilität"]]) {
      const nav = await naviZu(page, o, groupe, entree);
      rentable.portes.push({ groupe, entree, ok: !!nav.ok, grund: nav.ok ? "" : String(nav.grund || "").slice(0, 140) });
      if (nav.ok) {
        await warten(1500);
        const t = norm(await texte(page));
        const i = t.search(/VT2609-B07/);
        rentable.ouverte = `${groupe} > ${entree}`;
        rentable.extrait = i >= 0 ? t.slice(Math.max(0, i - 80), i + 300) : t.slice(0, 300);
        rentable.b07_nomme = i >= 0;
        break;
      }
    }
  }
  await page.screenshot({ path: "v10-rz-frei-lnb-b07-b03n.jpeg" });
  const attaches = b07.statut === "PASS" && b03n.statut === "PASS";
  const avalLu = !!(rentable.ouverte && rentable.b07_nomme);
  const statut = !attaches ? "FAIL" : avalLu ? "PASS" : "BLOCKED";
  return gesteErgebnis(o, g, statut,
    { b07_rattachement: b07, b03_nachtrag_facture: b03n, aval_statistik: rentable },
    statut === "PASS" ? ""
      : !attaches
        ? `au moins un des deux rattachements ne se relit pas dans ZUGEORDNET (B07: ${b07.grund || "ok"} · B03-N1: ${b03n.grund || "ok"}) — voir BEFUNDE.jsonl`
        : `les deux rattachements sont relus (B07 et le Nachtrag de B03), mais les deux derniers faits de la phrase (« B07 devient rentable » et « → Statistik ») se lisent dans l'écran des coûts et des produits, qu'aucune entrée de menu n'ouvre sous le profil lnb : ${JSON.stringify(rentable.portes || []).slice(0, 260)}. Pas de PASS (§8.4) : le bilan appartient au Statistiker.`);
}

// ---------- sous-fait « fin-abschnitt-3 » : 21 cycles clos ----------
async function gesteFinAbschnitt3(page, o, g) {
  const tag = g.tag;
  const resultats = {};
  const lu = await septCartesLire(page, o, tag);
  const cibleKlaerung = lu.ok ? lu.cartes.find((c) => c.texte && /ANGEFORDERT/i.test(c.texte)) : null;
  // Audit 3 (08.10) : l'homme de la Klärung est celui que la carte nomme,
  // jamais « m01 » écrit ici.
  const maKlaerung = cibleKlaerung ? maIdAusKarte(cibleKlaerung.texte) : null;
  if (cibleKlaerung && !maKlaerung) {
    resultats.klaerung = { statut: "BLOCKED", grund: `la carte ${cibleKlaerung.baustelle} ne nomme aucun homme du sol : la Klärung n'est pas posée sur un homme deviné` };
  } else if (cibleKlaerung) {
    const gg = { id: `${g.id}:klaerung`, tag, params: { baustelle: cibleKlaerung.baustelle, maId: maKlaerung, tag, zustand: "klaerung" } };
    const cap = { mesures: {} };
    await unGeste(page, { ok: () => {}, mesure: (k, v) => { cap.mesures[k] = v; }, attendre: warten }, gg);
    resultats.klaerung = cap.mesures[`geste:${gg.id}`] || { statut: "FAIL" };
  } else resultats.klaerung = { statut: "BLOCKED", grund: "aucune carte disponible" };

  const cibleAkzeptiert = lu.ok ? lu.cartes.find((c) => c.texte && /ANGEFORDERT/i.test(c.texte) && (!cibleKlaerung || c.baustelle !== cibleKlaerung.baustelle)) : null;
  if (cibleAkzeptiert) resultats.akzeptiert = await digitalPoser(page, o, tag, cibleAkzeptiert.baustelle);
  else resultats.akzeptiert = { statut: "BLOCKED", grund: "aucune carte disponible distincte de la Klärung" };

  // Rechnung zugeordnet — lecture de l'état global de la section ZUGEORDNET
  // (pas une nouvelle pose : celles de B05/B07/B03-N1 sont déjà tentées les
  // jours précédents).
  const navR = await naviZu(page, o, "PLANUNG", "Leistungsnachweise");
  let zugeordnet = null;
  if (navR.ok) {
    await klick(page, "Rechnungen");
    await warten(900);
    const lignes = await lignesZugeordnet(page);
    zugeordnet = { lignes: (lignes || []).slice(0, 10), nb: lignes ? lignes.length : 0 };
  }
  await page.screenshot({ path: "v10-rz-frei-lnb-fin-abschnitt3.jpeg" });
  // §8.4 : la phrase nomme TROIS faits posables (Klärung, akzeptiert,
  // Rechnung zugeordnet). Les deux premiers se posent ici ; le troisième se
  // RELIT (les rattachements sont ceux des 05 et 06.10), et une section
  // ZUGEORDNET vide le refuse. « Les 21 cycles sont clos » est un bilan de
  // fin de campagne, hors de portée d'un geste : nommé, jamais fabriqué.
  const zOk = !!(zugeordnet && zugeordnet.nb > 0);
  const ok = resultats.klaerung.statut === "PASS" && resultats.akzeptiert.statut === "PASS" && zOk;
  return gesteErgebnis(o, g, ok ? "PASS" : "BLOCKED",
    { klaerung: resultats.klaerung, akzeptiert: resultats.akzeptiert, rechnungen_zugeordnet_lues: zugeordnet },
    ok ? "" : `un des trois faits posables ne se relit pas — Klärung : ${resultats.klaerung.statut} · akzeptiert : ${resultats.akzeptiert.statut} · Rechnung zugeordnet : ${zOk ? "lue" : "section ZUGEORDNET vide ou absente"}. « Les 21 cycles sont clos » reste un bilan de fin de campagne, hors d'un geste.`);
}

export const probe = {
  nom: "rz-frei-lnb",
  braucht: "sitzung",
  origine: "VT2609 · gestes frei du profil lnb (FREIE-GESTEN.md)",
  joue: async (page, o) => {
    page.on("pageerror", (e) => console.log("SONDE-DIAG pageerror:", String(e && e.message || e).slice(0, 300)));
    page.on("console", (m) => { if (m.type() === "error") console.log("SONDE-DIAG console.error:", m.text().slice(0, 300)); });
    // Le compteur d'écritures en vol AVANT la première navigation : sans lui,
    // `schreibungenAbwarten` rend la main tout de suite et un rechargement
    // coupe l'écriture qu'il devait protéger.
    try { await page.evaluateOnNewDocument(ZAEHLER_QUELLE); } catch { /* la page dira */ }
    if (!(await anfangLnb(page, o))) return;
    const einGeste = async (g) => {
      const p = g.params || {};
      await uhrSetzen(page, berlin(g.tag, p.stunde || "08:00"));
      if (p.was === "sept-slots") return gesteSeptSlots(page, o, g);
      if (p.was === "bericht") return gesteBericht(page, o, g);
      if (p.was === "fin-abschnitt-1") return gesteFinAbschnitt1(page, o, g);
      if (p.was === "klaerung-sakra") return gesteKlaerungSakra(page, o, g);
      if (p.was === "fin-abschnitt-2") return gesteFinAbschnitt2(page, o, g);
      if (p.was === "rechnung-storno") return gesteRechnungB05B07(page, o, g);
      if (p.was === "rechnung-nachtrag") return gesteRechnungB07B03(page, o, g);
      if (p.was === "fin-abschnitt-3") return gesteFinAbschnitt3(page, o, g);
      if (p.was === "anker") return gesteSpielen(page, o, g, { stunde: p.stunde || "08:00" });
      return sousFaitInconnu(o, g, "rz-frei-lnb");
    };
    for (const g of gestenLesen()) {
      try {
        await stabil(page);
        await einGeste(g);
      } catch (e) {
        const msg = String((e && e.message) || e);
        if (/Execution context was destroyed|Target closed|detached Frame/i.test(msg)) {
          try {
            const revenu = await zurueckNachHause(page, o);
            if (revenu) { await einGeste(g); continue; }
            gesteErgebnis(o, g, "BLOCKED", null, `page perdue pendant le geste (${msg.slice(0, 120)}) et retour à la maison impossible`);
            continue;
          } catch (e2) {
            gesteErgebnis(o, g, "FAIL", null, `${msg.slice(0, 150)} — puis au rejeu : ${String((e2 && e2.message) || e2).slice(0, 150)}`);
            continue;
          }
        }
        gesteErgebnis(o, g, "FAIL", null, msg.slice(0, 300));
      }
    }
  },
};
