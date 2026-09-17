// ============================================================
//  03.09.2026 — COULOIR A, RONDE 3 · L'OUTIL PARTAGE DES SONDES « A9 ».
//
//  POURQUOI IL EXISTE. Les 27 rubriques `am_schirm` du balayage des 26
//  Reviere disent toutes la meme chose : « aucun composant ne se rend en
//  memoire (ni jsdom ni @testing-library au depot), CE QUI RESTE EST A
//  L'ECRAN ». Chacune nomme un ECRAN, un PROFIL, un GESTE et un ATTENDU.
//  Huit d'entre elles se jouent sans rien semer ni detruire — c'est la
//  regle du cadre SCHIRM (« une sonde ne SEME rien ») — et elles
//  partagent toutes le meme prealable : ATTEINDRE l'ecran nomme.
//
//  CE QUE LE MENU EST VRAIMENT (lu dans src/legacy/App.jsx l.2041-2051,
//  jamais suppose) : `nav.side-nav` porte des GROUPES `button.side-grp-h`
//  et, sous chacun, `div.side-grp-items > button` ; l'entree courante
//  porte la classe `on` (l.2051). UN SEUL groupe est ouvert a la fois
//  (`setOpenGrp(gopen?null:grp)`) : cliquer l'entree sans avoir ouvert
//  son groupe vise un bouton non rendu. D'ou `naviZu` : le groupe
//  D'ABORD, l'entree ENSUITE, et le verdict lu sur `.on` — pas sur un
//  titre de section, qui varie d'un ecran a l'autre.
//
//  LA LARGEUR SE CHANGE APRES LA NAVIGATION, JAMAIS AVANT : sous 900 px
//  la barre laterale se replie derriere `setMenuOpen` et l'entree n'est
//  plus atteignable. Les sondes naviguent a 1280, puis mesurent au
//  telephone. (Lecon de lohn-ecran-oeil, meme geste.)
// ============================================================
import { klickText } from "../../gemeinsam.mjs";
import { MESURE_ECRAN } from "./_lohn-ecran-mesure.mjs";
import { l2Urteil } from "./_a9-daumen.mjs";

/** Le role master/Administrator, actif — copie du geste de
 *  `lohn-ecran-oeil` (le groupe PROTOKOLL n'existe que pour lui). */
export async function assurerAdministrator(page, o) {
  const aProtokoll = () => page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
    .some((b) => /PROTOKOLL/.test((b.innerText || "").trim())));
  if (await aProtokoll()) return true;
  const surChoix = await page.evaluate(() => !document.querySelector(".side-nav"));
  if (!surChoix) {
    const bascule = await klickText(page, "Profil wechseln");
    if (!bascule) { o.mesure("a9_diag_profil_bascule_absente", true); return false; }
    await o.attendre(1200);
  }
  await klickText(page, "Administrator");
  await o.attendre(1500);
  return aProtokoll();
}

/** Ouvre le groupe `gruppe` du menu, clique l'entree `eintrag`, et rend
 *  ce que le menu DIT ensuite (l'entree active). Aucun titre d'ecran
 *  n'est ecrit ici : chaque sonde lit le sien. */
export async function naviZu(page, o, gruppe, eintrag, opts = {}) {
  const ouvrirGroupe = () => evaluateGeduldig(page, (g) => {
    const h = [...document.querySelectorAll(".side-grp-h")]
      .find((b) => (b.innerText || "").replace(/\s+/g, " ").trim().toUpperCase().includes(g.toUpperCase()));
    if (!h) return false;
    const deja = h.nextElementSibling && h.nextElementSibling.querySelector("button")
      && h.nextElementSibling.querySelector("button").getClientRects().length > 0;
    if (!deja) { h.scrollIntoView({ block: "center", behavior: "instant" }); h.click(); }
    return true;
  }, gruppe);

  const groupeLa = await ouvrirGroupe();
  //  10.09.2026 — LE GROUPE PEUT AVOIR CHANGE DE NOM, L'ENTREE EST TOUJOURS LA.
  //  Le menu du master range desormais Lohn-Monat sous « VERWALTUNG » ; une
  //  vingtaine de sondes nomment encore « LOHN ». Un groupe absent n'est plus
  //  un verdict : on ouvre tous les groupes et on laisse le repli 3 (menu
  //  entier) trouver l'entree — le chemin emprunte reste mesure (`wo`).
  if (!groupeLa) {
    await page.evaluate(() => {
      for (const h of document.querySelectorAll(".side-grp:not(.mvs-grp) .side-grp-h")) {
        const items = h.nextElementSibling && h.nextElementSibling.querySelector("button");
        if (!items || items.getClientRects().length === 0) h.click();
      }
    });
    if (o && typeof o.mesure === "function") o.mesure(`navi_gruppe_fehlt_${String(gruppe).toLowerCase()}`, await groupes(page));
  }
  await o.attendre(700);

  //  04.09 — UNE ENTREE QUI COMPTE SES AFFAIRES OUVERTES PORTE SON CHIFFRE
  //  DANS SON PROPRE TEXTE. L'egalite stricte sur `innerText` ratait quatre
  //  entrees d'un coup au lauf de la ronde 5 : le menu rendait « Kraftstoff 1 »,
  //  « Leistungsnachweise 4 », « Mitteilungen 1 », « Anträge 1 » — le badge
  //  `grp-alert` du bouton (App.jsx l.2051) entre dans innerText. Quatre
  //  sondes neuves rendaient « entree absente du groupe » sur un menu qui la
  //  portait : un ROUGE d'INSTRUMENT, jamais un defaut de l'app. On compare
  //  donc sur le LIBELLE, badge de compte retire — et seulement en queue de
  //  chaine, pour ne pas manger un chiffre qui appartient au nom.
  //  06.09.2026 · S02 (KONF2) — DEUX ENTREES DE CE MENU PORTENT LE MEME NOM.
  //  « Bestätigungen » existe DEUX FOIS, a la lettre (App.jsx : `unbest` sous
  //  KOMMUNIKATION — le board « wer hat nicht bestätigt » — et `bestaetigungen`
  //  sous PERSONAL & KOSTEN — la Personalakte). Cette recherche balayait TOUT
  //  le menu, groupe demande compris ou non : le clic retombait sur la
  //  PREMIERE des deux, celle de KOMMUNIKATION, souvent DEJA active. La sonde
  //  de S02 a ainsi rendu « ecran non atteint » sur un ecran parfaitement sain
  //  (VerwaltungBereich cable, BestaetigungenTab sans aucune garde) : un ROUGE
  //  D'INSTRUMENT, non un defaut de l'app.
  //
  //  ON PREFERE, DANS CET ORDRE :
  //   1. `data-view` — l'ID de la vue, seul nom UNIQUE du menu (pose dans
  //      App.jsx le 06.09). Absent du build servi ce soir : liste vide, on
  //      passe au 2 sans bruit — la reparation ne DEPEND pas du redeploiement.
  //   2. le groupe NOMME par l'appelante — le geste qu'un humain fait.
  //   3. le menu entier, comme avant : une vingtaine de sondes nomment
  //      aujourd'hui un groupe qui n'est pas celui de l'entree (« LOHN » pour
  //      Lohn-Monat, « SYSTEM » pour le Verlauf, « DATENCENTER » pour
  //      Stammdaten) et marchent par ce repli. On ne casse personne.
  //  DANS TOUS LES CAS on exclut `.mvs-grp` : le groupe « Mitarbeiter-Ansicht »
  //  emprunte la MEME classe `.side-grp-items`, et ses entrees sont des NOMS DE
  //  SALARIES — jamais une entree de navigation.
  const clique = await evaluateGeduldig(page, (e, g, vue) => {
    // 17.09.2026 — LE BADGE EST COLLE AU LIBELLE, SANS ESPACE. Premier tour
    // des 469 : l ecran rendait « Ohne LN (Zeitraum)52 », « Rechnungen52 »,
    // et ce helper, par lequel TOUTES les recettes atteignent leurs ecrans,
    // ne retirait le compteur que precede d un espace. Une entree de menu qui
    // porte un badge se lisait alors « absente », et tout le profil rendait
    // « ecran non atteint » — un rouge de cadre pris pour une session tombee.
    // Aucun libelle de menu ne finit par un chiffre : \s* retire le badge
    // dans les deux cas.
    const nu = (s) => String(s || "").replace(/\s+/g, " ").trim().replace(/\s*\d+$/, "");
    const enTete = (d) => { const h = d.querySelector(".side-grp-h"); return h ? nu(h.innerText).toUpperCase() : ""; };
    const grpEl = [...document.querySelectorAll(".side-grp:not(.mvs-grp)")]
      .find((d) => enTete(d).includes(String(g || "").toUpperCase()));
    const parVue = vue ? [...document.querySelectorAll(`.side-grp:not(.mvs-grp) .side-grp-items button[data-view="${vue}"]`)] : [];
    const dansGruppe = grpEl ? [...grpEl.querySelectorAll(".side-grp-items button")] : [];
    const ueberall = [...document.querySelectorAll(".side-grp:not(.mvs-grp) .side-grp-items button")];
    const waehle = (liste) => liste
      .filter((x) => nu(x.innerText) === nu(e))
      .sort((a, b2) => (b2.getClientRects().length - a.getClientRects().length))[0];
    const b = parVue[0] || waehle(dansGruppe) || waehle(ueberall);
    if (!b) return false;
    const wo = parVue[0] ? "data-view" : (grpEl && dansGruppe.includes(b) ? "gruppe" : "menu-global");
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { wo, imGruppe: dansGruppe.length, imMenu: ueberall.length };
  }, eintrag, gruppe, opts.vue || null);
  if (!clique) {
    return { ok: false, grund: `entree « ${eintrag} » absente du groupe « ${gruppe} »`, eintraege: await eintraege(page) };
  }
  //  Le verdict final reste l'egalite de libelle sur `.on` (banc S37) : le
  //  CHEMIN emprunte, lui, se mesure ici — sans lui, deux entrees homonymes
  //  rendent le meme « ok » et personne ne sait laquelle a ete ouverte.
  if (o && typeof o.mesure === "function")
    o.mesure(`navi_wahl_${String(gruppe)}_${String(eintrag)}`.toLowerCase().replace(/[^a-z0-9]+/g, "_"), clique);
  // ============================================================
  //  13.09.2026 — DEUX SECONDES ET DEMIE N'ETAIT PAS UNE CONDITION, C'ETAIT UN
  //  PARI, ET IL A COUTE UNE CASCADE.
  //
  //  MESURE DU SOIR. Trois profils ont rendu « aucune entree n'est active apres
  //  le clic » : teamleiter, einsatzleiter, projektmanager. Or le MEME ecran du
  //  MEME profil (projektmanager) avait REUSSI trois heures plus tot. Ce n'est
  //  donc pas un ecran casse, c'est une course — et la correlation avec la
  //  duree est franche : 72 s quand le lancement passe, 323 a 336 s quand il
  //  echoue. La barre laterale n'est pas absente, elle n'est PAS ENCORE PRETE.
  //  Le meme soir, la machine est descendue a 369 Mo libres sur 7 384 : sous
  //  cette barre, tout ralentit et le pari de 2 500 ms devient perdant.
  //
  //  ET LE PRIX N'EST PAS QUE LE ROUGE LUI-MEME. Le geste
  //  `2026-10-06|gf|3` a echoue parce qu'aucun Nachtrag n'avait ete depose :
  //  c'est le geste du projektmanager, perdu sur ce clic trop tot, qui aurait
  //  du les deposer. Un clic premature peint en rouge des gestes sains.
  //
  //  ON ATTEND DONC LE FAIT. L'entree visee devient-elle active ? Jusqu'a
  //  vingt secondes, en relisant, au lieu de regarder une fois apres un delai
  //  devine. Quand elle devient active en 300 ms, on repart en 300 ms : cette
  //  attente ne coute rien au cas qui va bien, elle ne paie que pour le cas
  //  qui peine. C'est la regle de la maison — attendre le FAIT, jamais une
  //  duree (REZEPTE §7.7).
  // ============================================================
  // 17.09.2026 — meme correction que `nu` plus haut : le badge est colle.
  const sansBadge = (s) => String(s || "").replace(/\s+/g, " ").trim().replace(/\s*\d+$/, "");
  const lireAktiv = () => page.evaluate(() => {
    const b = document.querySelector(".side-grp-items button.on");
    return b ? (b.innerText || "").replace(/\s+/g, " ").trim() : null;
  });
  let aktiv = null, ok = false;
  const finAktiv = Date.now() + 20000;
  for (;;) {
    aktiv = await lireAktiv();
    ok = sansBadge(aktiv) === sansBadge(eintrag);
    if (ok || Date.now() > finAktiv) break;
    await o.attendre(400);
  }
  // ============================================================
  //  13.09.2026 — CE REFUS N'AVAIT PAS DE MOTIF, ET SES APPELANTS ECRIVAIENT
  //  « undefined » DANS LE REGISTRE.
  //
  //  Les deux sorties d'echec plus haut portent un `grund` ; celle-ci, la plus
  //  frequente, n'en avait aucun. Mesure du 13.09, geste
  //  `2026-09-24|einsatzleiter|21` : « le plan se relit (Kasten 06:00-18:00)
  //  mais l'ecran Bestaetigungen n'est pas atteint : undefined ». Le lecteur
  //  apprend qu'un ecran manque et RIEN sur la raison — il va donc chercher
  //  dans l'application une cause qui n'y est peut-etre pas.
  //
  //  « Un refus exige son motif » est la regle de cette maison depuis le 09.08.
  //  Elle vaut aussi pour les outils qui la mesurent. On nomme donc les deux
  //  faits qui tranchent : ce qu'on voulait, et ce qui est actif a la place —
  //  `aktiv: null` disant « aucune entree n'est active », ce qui n'est pas le
  //  meme defaut qu'une entree active qui n'est pas la bonne.
  // ============================================================
  const grund = ok ? undefined
    : aktiv === null
      ? `aucune entree n'est active dans la barre laterale apres le clic (attendu « ${eintrag} »)`
      : `l'entree active est « ${aktiv} », pas « ${eintrag} »`;
  return { ok, aktiv, gewollt: eintrag, ...(grund ? { grund } : {}) };
}

export const groupes = (page) => page.evaluate(() => [...document.querySelectorAll(".side-grp-h")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()));

export const eintraege = (page) => page.evaluate(() => [...document.querySelectorAll(".side-grp-items button")]
  .map((b) => (b.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 60));

/** LA SESSION EST VIVANTE — le prealable de toute sonde authentifiee.
 *
 *  03.09 (ronde 3, corrige au premier lauf) : ce geste exigeait la BARRE
 *  LATERALE, et rendait donc ROUGE un ecran parfaitement sain. Apres la
 *  connexion, l'app pose « Profil wählen » (Q06/Q41) : la session EST
 *  vivante, mais aucun `.side-nav` n'existe encore — c'est `assurerAdministrator`
 *  qui choisit le role juste apres. Le prealable est donc : AUCUN formulaire
 *  de mot de passe, et l'un des deux ecrans du connecte (la barre, ou la
 *  porte du choix de profil). Confondre « pas encore de role » avec « pas
 *  de session » aurait coute six sondes rouges pour un defaut inexistant. */
/** 11.09.2026 — LAUF 2, jour 6 (Verwaltung « Schulung », Fuhrpark « Ereignis ») :
 *  le premier `evaluate` d'une recette a couru pendant une navigation de la page
 *  (« Execution context was destroyed ») et la recette entière est morte sans
 *  verdict après 327 s. Une page qui se recharge n'est pas un défaut de l'app :
 *  on relit après un demi-second, six fois au plus, puis l'erreur reprend son
 *  cours. Les autres erreurs passent telles quelles. */
const NAVIGATIONS_FEHLER = /Execution context was destroyed|Cannot find context with specified id|Inspected target navigated or closed|Execution context is not available/i;
export async function evaluateGeduldig(page, fn, ...args) {
  let letzter = null;
  for (let i = 0; i < 6; i++) {
    try { return await page.evaluate(fn, ...args); }
    catch (e) {
      if (!NAVIGATIONS_FEHLER.test(String((e && e.message) || e))) throw e;
      letzter = e;
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  throw letzter;
}

export async function aufDerMaison(page, o, sekunden = 25) {
  for (let i = 0; i < sekunden * 2; i++) {
    const etat = await evaluateGeduldig(page, () => ({
      form: !!document.querySelector("input[type=password]"),
      nav: !!document.querySelector(".side-nav"),
      // 11.09.2026 (campagne VT2609) — LA COQUILLE DU MITARBEITER. Un compte
      // `mitarbeiter` connecte ne rend ni barre laterale ni « Profil wählen » :
      // il rend `.maapp` et sa `nav.tabbar`. Sans cette lecture, chaque recette
      // qui passe par ici declarait la session morte sur les quinze comptes de
      // la campagne. Meme correction que `schirmDeutung` (gemeinsam.mjs), qui
      // ne l'avait pas recue ici.
      maApp: !!document.querySelector(".maapp") || !!document.querySelector("nav.tabbar"),
      wahl: /Profil w[äa]hlen/i.test((document.body || {}).innerText || ""),
    }));
    if (etat.form) return { ok: false, grund: "formulaire de connexion — la session du couloir n'est pas vivante" };
    if (etat.nav) return { ok: true, wo: "barre laterale" };
    if (etat.maApp) return { ok: true, wo: "coquille du Mitarbeiter (.maapp / nav.tabbar)" };
    if (etat.wahl) return { ok: true, wo: "porte « Profil wählen » — le role se choisit juste apres" };
    await o.attendre(500);
  }
  const dernier = await page.evaluate(() => (document.body ? document.body.innerText : "").replace(/\s+/g, " ").slice(0, 160));
  return { ok: false, grund: `aucune barre de travail en ${sekunden}s — dernier ecran lu : « ${dernier} »` };
}

/** LES MOTS COUPES. Un montant tronque est un fait mesurable : la boite
 *  qui le porte defile alors qu'elle ne le devrait pas (scrollWidth au
 *  dela du clientWidth) OU son style dit `text-overflow: ellipsis` et le
 *  texte deborde. On rend les fautifs NOMMES — jamais un compte seul. */
export const MESURE_TRONQUE = `(() => {
  const out = [];
  const argent = /(\\d[\\d .]*,\\d{2}\\s*€)|(€\\s*\\d)/;
  for (const e of document.querySelectorAll("td, th, .kpi, .chip, .wchip, .fakt, .uk-name, div, span")) {
    const t = (e.innerText || "").trim();
    if (!t || t.length > 80 || !argent.test(t)) continue;
    if (e.querySelector("td, th, div, span")) continue;   // seulement la feuille qui PORTE le texte
    const r = e.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    const s = getComputedStyle(e);
    const coupe = e.scrollWidth > e.clientWidth + 1;
    if (!coupe) continue;
    out.push({ texte: t.slice(0, 40), classe: String(e.className || "").slice(0, 50),
      w: Math.round(r.width), scrollW: e.scrollWidth, ellipsis: s.textOverflow });
  }
  return out.slice(0, 12);
})()`;

/** LA MATRICE DE L'OEIL SUR UN ECRAN DEJA ATTEINT — les trois lois du
 *  cadre (MESURE_ECRAN, importee de `lohn-ecran-oeil` : deux copies
 *  deriveraient) plus la lecture des montants coupes. Rien n'est
 *  navigue ici : chaque sonde atteint SON ecran, ce geste-la lui
 *  appartient. Rend le detail mesure, pour qu'un rouge nomme le fautif.
 *  Le viewport est rendu au cadre (1280x900) dans un `finally`. */
export async function matriceSurEcran(page, o, cle, tailles, opts = {}) {
  const lus = {};
  // K-1928 : combien de cibles la sonde ATTEND sur cet ecran. Un ecran de
  // travail rendu au telephone en porte toujours au moins une (la bascule
  // du menu) ; une sonde qui en attend davantage le dit ici.
  const zieleErwartet = Number.isFinite(opts.zieleErwartet) && opts.zieleErwartet > 0 ? opts.zieleErwartet : 1;
  try {
    for (const t of tailles) {
      await page.setViewport({ width: t.largeur, height: t.hauteur, deviceScaleFactor: 1 });
      await o.attendre(1400);
      const m = await page.evaluate(MESURE_ECRAN(!!t.mobile));
      const coupes = await page.evaluate(MESURE_TRONQUE);
      lus[t.nom] = { ...m, montants_coupes: coupes };
      o.mesure(`${cle}_${t.nom}`, lus[t.nom]);

      o.ok(m.L1, `${cle} @ ${t.nom} (${t.largeur}px) — L1 : aucun defilement horizontal du corps de page`);
      o.ok(m.L3.verdict, `${cle} @ ${t.nom} — L3 : tout tableau plus large que son cadre defile dans un ancetre`
        + ` a overflow-x (fautifs : ${JSON.stringify(m.L3.fautifs.slice(0, 5))})`);
      if (t.mobile) {
        // K-1928 : trois etats. Un « 0 fautif sur 0 brut » ne rend plus OUI,
        // il rend SANS MESURE et dit combien de cibles il attendait.
        const u2 = l2Urteil(m.L2, { erwartetMindestens: zieleErwartet });
        lus[t.nom].L2_urteil = { zustand: u2.zustand, ziele: u2.ziele, grund: u2.grund };
        o.mesure(`${cle}_${t.nom}_L2_urteil`, lus[t.nom].L2_urteil);
        o.ok(u2.ok, `${cle} @ ${t.nom} — ${u2.phrase}`);
      }
      o.ok(coupes.length === 0, `${cle} @ ${t.nom} — aucun montant tronque dans sa boite`
        + ` (fautifs : ${JSON.stringify(coupes.slice(0, 5))})`);
    }
  } finally {
    await page.setViewport({ width: 1280, height: 900 });
  }
  return lus;
}

export const HANDY = { nom: "handy390", largeur: 390, hauteur: 844, mobile: true };
export const HANDY360 = { nom: "handy360", largeur: 360, hauteur: 800, mobile: true };
export const ARBEITSPLATZ = { nom: "arbeitsplatz1280", largeur: 1280, hauteur: 800, mobile: false };
