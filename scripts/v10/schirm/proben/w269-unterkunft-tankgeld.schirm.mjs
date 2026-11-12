// ============================================================
//  01.10.2026 — FENETRE 2 · LA PREUVE D ECRAN DES CLAUSES 269 A 273,
//  SUR LE STAGING. « Un banc n est pas un navigateur » : les 1 415 cas des
//  bancs Unterkunft et Kraftstoff sont verts depuis le 01.10 au matin, et
//  aucun d eux ne monte un ecran. Cette sonde mesure ce qu un rendu en
//  chaine de caracteres ne peut pas voir : la GEOMETRIE (rectangles dans
//  la fenetre, debordement, troncature, taille des cibles) et la PRESENCE
//  des reperes aux endroits ou l humain les cherche.
//
//  CE QU ELLE N ECRIT PAS. Rien. Aucun bouton d ecriture n est touche :
//  ni « Entscheidung festhalten », ni « Annehmen & senden », ni
//  « Kandidat eintragen », ni « Rückblick speichern ». Seuls des onglets,
//  des entrees de menu et le depliant des parametres sont cliques — aucun
//  des trois ne touche un magasin. Interdits §4 des REZEPTE respectes :
//  staging seulement, aucun semis, aucun mot de passe.
//
//  CE QU ELLE MESURE, CLAUSE PAR CLAUSE.
//    269 ① l alerte      : le repere « Tankgeld oder Unterkunft prüfen » du
//                          Leitstand Kraftstoff, et son compte en tete de liste.
//    269 ② la comparaison: « Unterkunft lohnt sich bis … € » dans le dossier.
//    269 ③ le moment     : le contrôle est OBLIGATOIRE la ou l argent part —
//                          un « Annehmen & senden » desactive dit son motif ;
//                          le Wochenplan, lui, previent sans bloquer (273 ③).
//    269 ④ le repos      : la « Fahrbelastung » s affiche A PART du montant.
//    269 ⑤ pas seulement : la phrase « Nicht nur die Chefin » est a l ecran
//                          du Kraftstoff-Manager qui libere.
//    271 ④ la memoire    : « Bekannte Unterkünfte in der Nähe ».
//    271 ⑤ le bilan      : le bandeau de bilan et sa phrase de prudence.
//    272               : aucun coût de salaire dans la comparaison — la
//                          Fahrbelastung se dit en km et en heures, jamais en €.
//    273 ①             : les QUATRE seuils du Tankgeld sans la marque
//                          « Vorschlag » (les seuils de la clause 224, jamais
//                          tranches, gardent la leur : deux familles, deux
//                          verdicts, jamais melanges).
//    273 ②             : « Fahrtregel: Tankgeld mit den Werten aus
//                          Kraftstoff », UNE SEULE FOIS a l ecran (le defaut
//                          du 30.09 etait un repere double).
//    273 ④             : « kein fester Deckel » au panneau des parametres.
//
//  CE QU ELLE NE PEUT PAS MESURER SUR CE BUILD, ET LE DIT. Le repere ⛽ du
//  Wochenplan (`wochenplan.unterkunft-pruefen`, wochenplanSignal) est entre
//  dans v2-socle en 16bcff1c ; le staging sert 98efbcb1, son ANCETRE.
//  L assertion ne juge donc pas son absence : elle RELEVE l etat servi et
//  nomme le commit qui l apporte. Un vert ici serait un faux vert
//  ([[un-pass-qui-commente-le-desastre]]).
//
//  DEUX LECONS DU PREMIER TOUR, GARDEES ICI.
//    · UN LIBELLE NE SE LIT PAS SUR innerText, ET JAMAIS SUR SON MOT
//      ALLEMAND. Le premier tour rendait « 0 Fahrbelastung » sur 28
//      dossiers qui en portent chacune une : l app parle six langues
//      (« Charge de conduite » en francais, i18n.auto.js) et innerText
//      depend de la mise en page. Les blocs se designent par leur ANCRE
//      et se lisent sur textContent.
//    · UN ELEMENT SOUS LA LIGNE DE FLOTTAISON N EST PAS HORS ECRAN. Le
//      premier tour criait « hors de la fenetre » sur un repere a
//      y = 1287 dans une page de 900 px de haut qui DEFILE. La preuve de
//      [[clic-hors-ecran-vert]] est autre : on amene l element dans la
//      fenetre (defilement INSTANTANE, [[defilement-anime-trompe-la-mesure]])
//      et on mesure ALORS son rectangle et ce que son point rend.
//
//  Usage :
//    JOSAN_V10_SCHIRM_RAPPORT=W269-STAGING.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master \
//      --filtre w269-unterkunft-tankgeld
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, matriceSurEcran,
  evaluateGeduldig, HANDY, ARBEITSPLATZ } from "./_a9-navi.mjs";

/** Le commit qui apporte le repere ⛽ du Wochenplan : ce que la sonde
 *  nomme quand le build servi ne le porte pas encore. */
const COMMIT_WOCHENPLAN_REPERE = "16bcff1c";

/** Va a un ecran par son `data-view` — le seul nom unique du menu
 *  (App.jsx, S02/KONF2 : deux entrees portent le meme libelle). Le groupe
 *  est ouvert d abord, parce qu un seul l est a la fois et qu un bouton
 *  non rendu ne se clique pas. */
async function zuView(page, o, view) {
  const bereit = await menuAbwarten(page, o);
  if (!bereit.ok) return { ok: false, grund: bereit.grund };
  const r = await evaluateGeduldig(page, (v) => {
    const b = document.querySelector(`.side-nav [data-view="${v}"]`);
    if (!b) {
      // Le groupe qui le porte est peut-etre replie : on les ouvre tous,
      // puis on redemande. Aucun libelle n est devine.
      for (const h of document.querySelectorAll(".side-nav .side-grp:not(.mvs-grp) .side-grp-h")) {
        const items = h.nextElementSibling && h.nextElementSibling.querySelector("button");
        if (!items || items.getClientRects().length === 0) h.click();
      }
      return { phase: "groupes-ouverts" };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const box = b.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return { phase: "bouton-sans-boite", w: Math.round(box.width), h: Math.round(box.height) };
    b.click();
    return { phase: "clique", libelle: (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) };
  }, view);
  if (r.phase === "groupes-ouverts") {
    await o.attendre(700);
    const r2 = await evaluateGeduldig(page, (v) => {
      const b = document.querySelector(`.side-nav [data-view="${v}"]`);
      if (!b) return { phase: "absent", vues: [...document.querySelectorAll(".side-nav [data-view]")].map((x) => x.getAttribute("data-view")) };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { phase: "clique", libelle: (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) };
    }, view);
    if (r2.phase !== "clique") return { ok: false, grund: `aucune entree data-view="${view}" dans la barre rendue`, vues: r2.vues };
    await o.attendre(2200);
    return { ok: true, libelle: r2.libelle, wo: "apres ouverture de tous les groupes" };
  }
  if (r.phase !== "clique") return { ok: false, grund: `entree data-view="${view}" : ${r.phase}`, ...r };
  await o.attendre(2200);
  return { ok: true, libelle: r.libelle };
}

/** Clique un element par son `data-anker`, apres l avoir amene DANS la
 *  fenetre et verifie que son point le rend bien : un clic programmatique
 *  ne franchit aucune des barrieres d un humain ([[clic-hors-ecran-vert]],
 *  [[clic-sur-l-emballage]]). */
async function zuAnker(page, o, anker) {
  const r = await evaluateGeduldig(page, (a) => {
    const b = document.querySelector(`[data-anker="${a}"]`);
    if (!b) return { ok: false, grund: `aucun element [data-anker="${a}"]` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const box = b.getBoundingClientRect();
    if (box.width < 1 || box.height < 1) return { ok: false, grund: `[data-anker="${a}"] sans boite (${Math.round(box.width)}x${Math.round(box.height)})` };
    const x = Math.round(box.left + box.width / 2), y = Math.round(box.top + box.height / 2);
    const au = document.elementFromPoint(x, y);
    const atteint = !!au && (au === b || b.contains(au) || au.contains(b));
    if (!atteint) return { ok: false, grund: `le point (${x},${y}) de [data-anker="${a}"] repond `
      + `« ${au ? (au.tagName + "." + String(au.className || "").slice(0, 30)) : "null"} » : l element est recouvert ou hors ecran` };
    b.click();
    return { ok: true, boite: { x: Math.round(box.left), y: Math.round(box.top), w: Math.round(box.width), h: Math.round(box.height) } };
  }, anker);
  if (r.ok) await o.attendre(2000);
  return r;
}

/** Amene chaque element d une ancre dans la fenetre, un par un, et rend
 *  pour chacun son rectangle APRES defilement et ce que son point rend.
 *  C est la seule mesure qui separe « je dois defiler » de « personne ne
 *  peut l atteindre ». */
async function sichtbarkeitVon(page, anker) {
  const n = await page.evaluate((a) => document.querySelectorAll(`[data-anker="${a}"]`).length, anker);
  const lus = [];
  for (let i = 0; i < Math.min(n, 6); i++) {
    lus.push(await page.evaluate((a, k) => {
      const e = document.querySelectorAll(`[data-anker="${a}"]`)[k];
      if (!e) return { i: k, absent: true };
      e.scrollIntoView({ block: "center", behavior: "instant" });
      const r = e.getBoundingClientRect();
      const b = { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
      const x = Math.round(r.left + r.width / 2), y = Math.round(r.top + Math.min(r.height / 2, 20));
      const au = document.elementFromPoint(x, y);
      return { i: k, boite: b,
        dans_la_fenetre: b.y >= 0 && b.y + b.h <= window.innerHeight + 1 && b.x >= 0 && b.x + b.w <= window.innerWidth + 1,
        point_rend: au ? (au.tagName + "." + String(au.className || "").slice(0, 30)) : null,
        point_a_nous: !!au && (au === e || e.contains(au) || au.contains(e)),
        texte: (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 120) };
    }, anker, i));
  }
  return { compte: n, lus };
}

/** 269 ③ — LA PORTE DE LA FREIGABE, MESUREE SANS RIEN ENVOYER.
 *
 *  Sur la carte QUI PORTE le repere Unterkunft (jamais une autre), ouvre le
 *  formulaire d acceptation par « ✓ Annehmen » — un mode local du composant
 *  (setModus, LeitstandAnfragen.jsx l.409), aucune ecriture —, lit le
 *  controle obligatoire et l etat de « ✓ Annehmen & senden », puis referme
 *  par « Abbrechen ». Le bouton qui libere l argent n est jamais clique.
 *
 *  Un geste par appel ([[sonde-react-un-geste]]) : ouvrir, LIRE, refermer. */
async function porteDerFreigabe(page, o) {
  const ouvre = await page.evaluate(() => {
    const rep = document.querySelector('[data-anker="kraftstoff.anfrage.unterkunft-pruefung"]');
    if (!rep) return { ouvert: false, grund: "aucun repere Unterkunft sur l ecran" };
    const carte = rep.closest(".kf-item") || rep.closest(".kf-karte") || rep.parentElement;
    if (!carte) return { ouvert: false, grund: "le repere n a pas de carte de demande autour de lui" };
    carte.scrollIntoView({ block: "center", behavior: "instant" });
    const b = [...carte.querySelectorAll("button")]
      .find((x) => /^✓/.test((x.textContent || "").trim()) && !/senden/i.test(x.textContent || ""));
    if (!b) return { ouvert: false, grund: "aucun bouton « ✓ Annehmen » sur cette carte" };
    if (b.disabled) return { ouvert: false,
      grund: `« ${(b.textContent || "").trim()} » est desactive — motif rendu : « ${b.getAttribute("title") || ""} »` };
    b.click();
    return { ouvert: true, par: (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) };
  });
  if (!ouvre.ouvert) return ouvre;
  await o.attendre(1200);
  const lu = await page.evaluate(() => {
    const rep = document.querySelector('[data-anker="kraftstoff.anfrage.unterkunft-pruefung"]');
    const carte = rep ? (rep.closest(".kf-item") || rep.closest(".kf-karte")) : null;
    const dans = carte || document;
    const w = dans.querySelector('[data-anker="kraftstoff.anfrage.unterkunft-pruefung.wahl"]');
    const boite = (el) => { const r = el.getBoundingClientRect();
      return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
    return {
      wahl: w ? { legende: (() => { const l = w.querySelector("legend"); return l ? (l.textContent || "").trim() : null; })(),
        choix: w.querySelectorAll("input[type=radio]").length,
        reponses: [...w.querySelectorAll("label")].map((l) => (l.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60)),
        boite: boite(w) } : null,
      senden: [...dans.querySelectorAll("button")]
        .filter((b) => /senden/i.test(b.textContent || "") && /^✓/.test((b.textContent || "").trim()))
        .map((b) => ({ texte: (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60),
          desactive: !!b.disabled, titre: (b.getAttribute("title") || "").slice(0, 200), boite: boite(b) })),
    };
  });
  // On referme : le formulaire reste ouvert sinon, et la mesure suivante
  // (le Wochenplan) se jouerait sur un ecran que la sonde a mis de travers.
  const ferme = await page.evaluate(() => {
    const rep = document.querySelector('[data-anker="kraftstoff.anfrage.unterkunft-pruefung"]');
    const carte = rep ? (rep.closest(".kf-item") || rep.closest(".kf-karte")) : null;
    const b = [...(carte || document).querySelectorAll("button")]
      .find((x) => /Abbrechen|Annuler|Cancel/i.test(x.textContent || "") && !x.disabled);
    if (!b) return false;
    b.click();
    return true;
  });
  await o.attendre(900);
  return { ouvert: true, par: ouvre.par, ...lu, ferme };
}

/** Ce que l ecran Unterkunft-Entscheidung DIT, mesure en une passe. Les
 *  blocs se designent par leur ANCRE (l app parle six langues) et se
 *  lisent sur textContent (innerText depend de la mise en page). */
const MESURE_ENTSCHEIDUNG = `(() => {
  // Les QUATRE seuils tranches par le propriétaire le 30.09 (Wortlaut 273 ①). Les
  // noms viennent de TANK_PRUEFUNG_STANDARD (tankgeld.js) : si l un d eux
  // change de nom, la sonde ne le trouve plus et le dit, au lieu de rendre
  // vert sur une liste vide.
  const TANK_FELDER = ["tankAufmerksamkeitAbEuro", "tankAufmerksamkeitAbTagen",
    "tankHochAbEuro", "ruheHinweisAbTagenInFolge"];
  const txt = ((() => {
    const src = document.querySelector(".content") || document.body;
    const c = src.cloneNode(true);
    c.querySelectorAll("style, script, noscript").forEach((x) => x.remove());
    return c.textContent || ""; })()).replace(/\\s+/g, " ");
  const boite = (el) => { const r = el.getBoundingClientRect();
    return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const titre = [...document.querySelectorAll(".uke-titel")].map((e) => ({
    texte: (e.textContent || "").trim(), boite: boite(e) }));
  // 273 ② — le repere de la regle de trajet : UNE SEULE FOIS. Le defaut du
  // 30.09 etait precisement un repere double. Lu par son ancre, pas par son mot.
  const regleNb = document.querySelectorAll('[data-anker="unterkunft-entscheidung.regel-kraftstoff"]').length;
  const regleTexte = [...document.querySelectorAll('[data-anker="unterkunft-entscheidung.regel-kraftstoff"]')]
    .map((e) => (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 200));
  // 271 ⑤ — le bilan. Le bandeau n existe QUE si un sejour est termine
  // (bilanzGesamt rend 0 dossier sinon, le bloc rend null) : son absence est
  // une absence de MATIERE, pas un defaut. Les deux faits se relevent a part
  // pour que le verdict ne les confonde pas.
  const bilanzBloc = [...document.querySelectorAll('[data-anker="unterkunft-entscheidung.bilanz"]')]
    .map((e) => ({ texte: (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 240), boite: boite(e) }));
  // Le panneau des parametres : chaque ligne porte son CHAMP dans son ancre
  // et sa marque dans sa pastille.
  const paramKopf = (() => { const b = document.querySelector(".uke-param-auf");
    return b ? { texte: (b.textContent || "").replace(/\\s+/g, " ").trim(),
      ouvert: b.getAttribute("aria-expanded") === "true" } : null; })();
  const paramZeilen = [...document.querySelectorAll('[data-anker^="unterkunft-entscheidung.parameter."]')]
    .map((li) => ({ feld: (li.getAttribute("data-anker") || "").split(".").pop(),
      wert: (() => { const w = li.querySelector(".uke-param-wert"); return w ? (w.textContent || "").trim().slice(0, 120) : null; })(),
      marke: (() => { const c = li.querySelector(".wchip"); return c ? (c.textContent || "").trim().slice(0, 90) : null; })(),
      pastille: (() => { const c = li.querySelector(".wchip"); return c ? String(c.className || "") : null; })() }));
  // 269 ④ et 272 — la Fahrbelastung, bloc par bloc, par son ancre.
  const dtLus = [...document.querySelectorAll(".uke-fakten dt")]
    .map((d) => (d.textContent || "").replace(/\\s+/g, " ").trim()).slice(0, 14);
  const fahrLast = [...document.querySelectorAll('[data-anker="unterkunft-entscheidung.fall.fahrlast"]')]
    .map((bloc) => { const dd = bloc.querySelector("dd"); const dt = bloc.querySelector("dt");
      const t = dd ? (dd.textContent || "").replace(/\\s+/g, " ").trim() : "";
      return { libelle: dt ? (dt.textContent || "").trim() : null,
        texte: t.slice(0, 160), euro_dedans: /€/.test(t), boite: dd ? boite(dd) : null }; });
  // 269 ② — « Unterkunft lohnt sich bis … € », compte par l ancre du fait Tank.
  const tankBloecke = [...document.querySelectorAll('[data-anker="unterkunft-entscheidung.fall.tankgeld"]')]
    .map((e) => (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 200));
  const lohnt = tankBloecke.filter((t) => /lohnt sich bis|vaut la peine|worth|rentable/i.test(t)).length;
  // 271 ④ — la memoire des bons logements.
  const bekannteBloecke = document.querySelectorAll('[data-anker="unterkunft-entscheidung.fall.bekannt"]').length;
  // 01.10.2026 — LES DEUX REPERES NEUFS DU PALIER DU JOUR : d ou part la
  // route quand l homme dort ailleurs, et le sejour qui court sur plusieurs
  // chantiers proches. Leur absence n est pas un defaut (elle depend du sol :
  // il faut un lit rattache ailleurs, ou deux chantiers voisins avec leurs
  // adresses) ; elle se RELEVE, et ce qui s affiche se mesure.
  const startUnterkunft = [...document.querySelectorAll('[data-anker="unterkunft-entscheidung.fall.start-unterkunft"]')]
    .map((e) => ({ texte: (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 160),
      boite: boite(e), coupe: e.scrollWidth > e.clientWidth + 1 }));
  const verbund = [...document.querySelectorAll('[data-anker="unterkunft-entscheidung.fall.verbund"]')]
    .map((e) => ({ texte: (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 200),
      boite: boite(e), coupe: e.scrollWidth > e.clientWidth + 1 }));
  // 269 — les ancres de recherche externe SANS SOULIGNEMENT, et aucune
  // personne dans un lien (ni nom, ni adresse privee).
  const ancres = [...document.querySelectorAll(".uke-fall a[href]")]
    .map((a) => ({ hote: (() => { try { return new URL(a.href).host; } catch { return "?"; } })(),
      deco: getComputedStyle(a).textDecorationLine,
      q: (() => { try { return [...new URL(a.href).searchParams.keys()].join(","); } catch { return ""; } })(),
      val: (() => { try { return [...new URL(a.href).searchParams.values()].join(" | ").slice(0, 160); } catch { return ""; } })(),
      boite: boite(a) }));
  // 273 ④ — aucun plafond fixe par nuit (la ligne du plafond le dit elle-meme).
  const keinDeckel = paramZeilen.some((z) => /kein fester Deckel|aucun plafond fixe|no fixed cap/i.test(z.wert || ""));
  const dossiers = document.querySelectorAll('[data-anker="unterkunft-entscheidung.fall"]').length;
  const filtres = [...document.querySelectorAll(".uke-filter button, .uke-filter [role=radio]")]
    .map((b) => ({ texte: (b.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 40), boite: boite(b) }));
  const doc = document.scrollingElement || document.documentElement;
  return { titre, regleNb, regleTexte, bilanzBloc, paramKopf, paramZeilen,
    tank_zeilen: paramZeilen.filter((z) => TANK_FELDER.includes(z.feld)),
    tank_vorschlag: paramZeilen.filter((z) => TANK_FELDER.includes(z.feld) && /Vorschlag/i.test(z.marke || "")),
    autres_vorschlag: paramZeilen.filter((z) => !TANK_FELDER.includes(z.feld) && /Vorschlag/i.test(z.marke || "")).map((z) => z.feld),
    dtLus, fahrLast, tankBloecke: tankBloecke.slice(0, 4), lohnt, bekannteBloecke,
    startUnterkunft, verbund,
    ancres, keinDeckel, dossiers, filtres,
    page_scrollWidth: doc.scrollWidth, page_clientWidth: doc.clientWidth,
    corps: txt.slice(0, 300) };
})()`;

/** Ce que le Leitstand Kraftstoff DIT du controle obligatoire. */
const MESURE_FREIGABE = `(() => {
  const txt = ((() => {
    const src = document.querySelector(".content") || document.body;
    const c = src.cloneNode(true);
    c.querySelectorAll("style, script, noscript").forEach((x) => x.remove());
    return c.textContent || ""; })()).replace(/\\s+/g, " ");
  const boite = (el) => { const r = el.getBoundingClientRect();
    return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const reperes = [...document.querySelectorAll('[data-anker="kraftstoff.anfrage.unterkunft-pruefung"]')]
    .map((e) => ({ texte: (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 240), boite: boite(e) }));
  const chip = [...document.querySelectorAll('[data-anker="kraftstoff.anfragen.unterkunft-hinweise"]')]
    .map((e) => ({ texte: (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 80), boite: boite(e) }));
  const wahl = [...document.querySelectorAll('[data-anker="kraftstoff.anfrage.unterkunft-pruefung.wahl"]')]
    .map((e) => ({ legende: (() => { const l = e.querySelector("legend"); return l ? (l.textContent || "").trim() : null; })(),
      choix: [...e.querySelectorAll("input, button, label")].length, boite: boite(e) }));
  // 269 ③ — la porte : « Annehmen & senden » desactive tant que la reponse
  // manque. On lit son etat desactive ET son title, parce qu un refus doit
  // dire son motif ([[refus-motif-obligatoire]]).
  const senden = [...document.querySelectorAll("button")]
    .filter((b) => /Annehmen & senden|Accepter & envoyer|Accept & send/i.test(b.textContent || ""))
    .map((b) => ({ texte: (b.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 60),
      desactive: !!b.disabled, titre: (b.getAttribute("title") || "").slice(0, 200), boite: boite(b) }));
  const mission = [...document.querySelectorAll('[data-anker="kraftstoff.anfrage.mission"]')]
    .map((e) => (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 200));
  const geprueft = [...document.querySelectorAll('[data-anker="kraftstoff.anfrage.unterkunft-pruefung.geprueft"]')]
    .map((e) => (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 160));
  // 01.10.2026, APRES LA BASCULE — LE REPROCHE FAUX, ET SA DISPARITION.
  // Sur l ancien paquet, un lit rattache a une AUTRE Baustelle comptait comme
  // un lit ici : la carte ecrivait « Unterkunft vorhanden (X), trotzdem Tank
  // fur n Tage » a un homme qui n en a pas. Deux faits se relevent donc a
  // part, et ils ne se confondent pas : le nombre de « trotzdem Tank » encore
  // ecrits, et le nombre de lits d ailleurs desormais NOMMES comme tels.
  const trotzdem = (txt.match(/trotzdem Tank/g) || []).length;
  const andereBaustelle = [...document.querySelectorAll('[data-anker="kraftstoff.anfrage.unterkunft-pruefung.andere-baustelle"]')]
    .map((e) => ({ texte: (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 240), boite: boite(e) }));
  return { reperes, chip, wahl, senden, mission, geprueft, trotzdem, andereBaustelle,
    nicht_nur_die_chefin: /Nicht nur die Chefin|Pas seulement la|Not only the/i.test(txt),
    cartes: document.querySelectorAll(".kf-item, .kf-karte").length,
    corps: txt.slice(0, 300) };
})()`;

/** Ce que le Wochenplan DIT : il previent, il ne bloque pas (273 ③). */
const MESURE_WOCHENPLAN = `(() => {
  const txt = ((() => {
    const src = document.querySelector(".content") || document.body;
    const c = src.cloneNode(true);
    c.querySelectorAll("style, script, noscript").forEach((x) => x.remove());
    return c.textContent || ""; })()).replace(/\\s+/g, " ");
  const boite = (el) => { const r = el.getBoundingClientRect();
    return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const banniere = [...document.querySelectorAll(".geld-banner")]
    .filter((e) => /Unterkunft-Fälle|Cas Unterkunft|Accommodation cases/i.test(e.textContent || ""))
    .map((e) => ({ texte: (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 240), boite: boite(e) }));
  const repereTank = document.querySelectorAll('[data-anker="wochenplan.unterkunft-pruefen"]').length;
  // La publication n est pas bloquee : on lit TOUS les boutons de publication
  // et leur etat ; le jugement se fait dehors, sur ces faits.
  const publier = [...document.querySelectorAll("button")]
    // Le geste qui PUBLIE le planning, dans l app telle qu elle est :
    // « Plan an alle senden » (App.jsx l.10120). Il n est jamais clique —
    // il part des messages. On lit son existence et son etat, rien de plus.
    .filter((b) => /Plan an alle senden|Plan à tous|Send plan to all|ffentlichen|Woche freigeben/i.test(b.textContent || ""))
    .map((b) => ({ texte: (b.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 60),
      desactive: !!b.disabled, titre: (b.getAttribute("title") || "").slice(0, 200) }));
  // 01.10.2026 — POURQUOI LE REPERE ⛽ COMPTE ZERO. Le tour precedent rendait
  // « 0 » sans que je puisse distinguer « aucun homme n atteint les seuils sur
  // cette semaine » de « la table n est pas rendue » ou « mon selecteur la
  // rate ». Trois faits se relevent donc : la table existe-t-elle, porte-t-elle
  // des pastilles, et quelle semaine est a l ecran. Un zero explique n est plus
  // un zero muet.
  // Le diagnostic se borne au CONTENU : le menu vient en premier dans le DOM
  // et un compte pris sur le corps entier compte ses pastilles aussi. Et il
  // ne demande plus « le premier select de la page » — c etait le selecteur
  // de POLICE de l en-tete, un releve qui ne disait rien de la semaine.
  const C = document.querySelector(".content") || document.body;
  const diagnostic = {
    tables: C.querySelectorAll("table").length,
    zellen: C.querySelectorAll("td").length,
    chips: C.querySelectorAll(".wchip").length,
    // Les conteneurs de la table d equipe, nommes par leurs classes de
    // production : s ils manquent, les cellules qui portent le repere ⛽ ne
    // sont pas dans le DOM, et le zero du repere ne parle pas de lui.
    teamwrap: C.querySelectorAll(".k2-teamwrap").length,
    k2_in: C.querySelectorAll(".k2-in").length,
    k2_logi: C.querySelectorAll(".k2-logi").length,
    zusatz: C.querySelectorAll('[data-anker="wochenplan.zelle.zusatz"]').length,
    // 01.10.2026, CINQUIEME PIEGE — J AI LU UNE LIGNE TROP BAS. App.jsx
    // l.8099, JUSTE AU-DESSUS de la condition que j avais citee, rend deja la
    // phrase du vide : « Oben die Tage wählen — dann Mitarbeiter, Material und
    // Status planen », avec son pictogramme, et elle dit meme quoi faire. Le
    // Wochenplan n est pas muet. Trois comptes tranchent donc entre deux faits
    // tout differents : ou aucun Kasten ne se rend (bcard 0 ET empty 0), ou
    // l ecran disait son motif et c est mon releve qui l a mange (empty >= 1).
    bcard: C.querySelectorAll(".bcard.k2").length,
    k2_empty: C.querySelectorAll(".k2-empty").length,
    k2_day: C.querySelectorAll(".k2-day").length,
    k2_days: C.querySelectorAll(".k2-days").length,
    // Et le texte de la phrase, s il est la : on ne demande pas a un compte de
    // dire ce qu une phrase dit elle-meme.
    empty_texte: [...C.querySelectorAll(".k2-empty")]
      .map((e) => (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 120)),
    // La page defile-t-elle (les blocs seraient plus bas) ou tient-elle
    // entiere (ils ne sont pas rendus) ?
    hauteur: { scroll: C.scrollHeight, client: C.clientHeight },
    // Les classes des premiers enfants du contenu : de quoi lire la forme de
    // l ecran sans la deviner.
    enfants: [...C.children].slice(0, 10).map((e) => e.tagName + "." + String(e.className || "").slice(0, 40)),
  };
  return { banniere, repereTank, publier,
    colonneHaus: document.querySelectorAll("td .wchip").length,
    diagnostic, corps: txt.slice(0, 300) };
})()`;

export const probe = {
  nom: "w269-unterkunft-tankgeld",
  braucht: "sitzung",
  origine: "Wortlaut 269 a 273 — la preuve d ecran du module Unterkunft lie au Kraftstoff (fenetre 2, 01.10.2026)",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? ` (${maison.wo})` : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    const admin = await assurerAdministrator(page, o);
    o.ok(admin, "le role Administrator est actif (les trois ecrans lui sont offerts)");
    if (!admin) return;

    // Le build SERVI, dit par la page elle-meme : le nom du chunk, jamais le
    // sw.js ni une supposition. [[verification-navigateur-piege]]
    const build = await page.evaluate(() => ({
      chunks: [...document.querySelectorAll("script[src]")].map((x) => x.src.split("/").pop()).slice(0, 6),
      langue: document.documentElement.getAttribute("lang") || null,
    }));
    o.mesure("w269_build_servi", build);

    // ---------------------------------------------------------------
    //  A · UNTERKUNFT → 🧭 ENTSCHEIDUNG
    // ---------------------------------------------------------------
    const navUk = await zuView(page, o, "unterkunft");
    o.mesure("w269_navi_unterkunft", navUk);
    o.ok(navUk.ok, `l ecran Unterkunft se rend${navUk.ok ? ` (entree « ${navUk.libelle} »)` : ` — ${navUk.grund}`}`);
    if (navUk.ok) {
      const ongl = await zuAnker(page, o, "unterkunft.seg-entscheidung");
      o.mesure("w269_onglet_entscheidung", ongl);
      o.ok(ongl.ok, `l onglet 🧭 Entscheidung s atteint et se clique${ongl.ok ? "" : ` — ${ongl.grund}`}`);
      if (ongl.ok) {
        // Le panneau des parametres se deplie : sans lui, 273 ① et 273 ④ ne
        // se lisent que sur la pastille du bandeau, qui melange les deux
        // familles de seuils. Un depliant ne touche aucun magasin.
        const param = await zuAnker(page, o, "unterkunft-entscheidung.parameter");
        if (param.ok) {
          await page.evaluate(() => { const b = document.querySelector(".uke-param-auf");
            if (b && b.getAttribute("aria-expanded") !== "true") b.click(); });
          await o.attendre(900);
        }

        const e = await page.evaluate(MESURE_ENTSCHEIDUNG);
        o.mesure("w269_entscheidung", e);

        o.ok(e.titre.length === 1 && e.titre[0].texte.length > 0,
          `le titre de l ecran est rendu une seule fois (lu : ${JSON.stringify(e.titre.map((t) => t.texte))})`);
        o.ok(e.regleNb === 1,
          `273 ② — le repere de la regle de trajet (Tankgeld avec les valeurs de Kraftstoff) est a l ecran`
          + ` UNE SEULE FOIS (compte : ${e.regleNb} ; lu : ${JSON.stringify(e.regleTexte)})`);
        o.ok(e.paramKopf && e.paramKopf.ouvert === true,
          `le panneau des parametres est deplie, ses lignes sont lisibles (lu : ${JSON.stringify(e.paramKopf)})`);
        o.ok(e.tank_zeilen.length === 4,
          `les QUATRE seuils du Tankgeld sont rendus au panneau des parametres`
          + ` (lu : ${JSON.stringify(e.tank_zeilen.map((z) => [z.feld, z.wert]))})`);
        o.ok(e.tank_vorschlag.length === 0,
          `273 ① — aucun des quatre seuils du Tankgeld ne porte la marque « Vorschlag »`
          + ` (fautifs : ${JSON.stringify(e.tank_vorschlag)} ; marques lues : ${JSON.stringify(e.tank_zeilen.map((z) => z.marke))})`);
        o.mesure("w269_param_autres_vorschlag", e.autres_vorschlag);
        o.ok(e.keinDeckel === true,
          `273 ④ — le panneau des parametres dit « kein fester Deckel » : la limite suit la rentabilite`
          + ` (lignes lues : ${JSON.stringify(e.paramZeilen.map((z) => z.feld))})`);
        o.ok(e.page_scrollWidth <= e.page_clientWidth + 1,
          `aucun defilement horizontal du corps (${e.page_scrollWidth} vs ${e.page_clientWidth})`);
        o.ok(e.filtres.length > 0,
          `les filtres de la liste « Unterkunft-Bedarf prüfen » sont rendus avec leur compte`
          + ` (lu : ${JSON.stringify(e.filtres.map((f) => f.texte))})`);

        // Les dossiers : s il n y en a aucun, l ecran n a pas de matiere a
        // juger, et un vert sur zero objet n est pas une preuve (K-1928).
        if (e.dossiers > 0) {
          o.ok(e.lohnt > 0,
            `269 ② — « Unterkunft lohnt sich bis … € » est rendu dans au moins un des ${e.dossiers} dossier(s)`
            + ` (compte : ${e.lohnt} ; echantillon : ${JSON.stringify(e.tankBloecke.slice(0, 2))})`);
          o.ok(e.fahrLast.length === e.dossiers,
            `269 ④ — chacun des ${e.dossiers} dossiers porte sa « Fahrbelastung » dans son propre bloc,`
            + ` a part du montant (compte : ${e.fahrLast.length} ; libelles <dt> lus : ${JSON.stringify(e.dtLus.slice(0, 7))})`);
          o.ok(e.fahrLast.every((f) => !f.euro_dedans),
            `272 — la « Fahrbelastung » se dit en km et en heures, jamais en € : le temps de volant n est pas`
            + ` un coût (fautifs : ${JSON.stringify(e.fahrLast.filter((f) => f.euro_dedans).map((f) => f.texte))})`);
          o.ok(e.ancres.every((a) => a.deco === "none"),
            `269 — les ancres de recherche ne sont pas soulignees`
            + ` (lu : ${JSON.stringify([...new Set(e.ancres.map((a) => a.hote + ":" + a.deco))])})`);
          o.ok(e.ancres.every((a) => /^(www\.)?(booking\.com|airbnb\.[a-z.]+)$/.test(a.hote)),
            `269 — seuls Booking et Airbnb sont proposes en lien externe`
            + ` (hotes lus : ${JSON.stringify([...new Set(e.ancres.map((a) => a.hote))])})`);
          o.ok(e.ancres.every((a) => !/name|nachname|vorname|adresse|strasse|street|privat/i.test(a.q)),
            `269 — aucun champ de personne dans un lien externe`
            + ` (parametres lus : ${JSON.stringify([...new Set(e.ancres.map((a) => a.q))])})`);
        } else {
          o.mesure("w269_entscheidung_sans_dossier", { filtres: e.filtres.map((f) => f.texte), corps: e.corps });
          o.ok(false, "SANS MESURE — l onglet Entscheidung ne porte AUCUN dossier sur ce sol de staging :"
            + " 269 ② et 269 ④ n ont pas d objet a l ecran. Ce n est pas un vert.");
        }

        // 271 ④ et ⑤ : la memoire des logements et le bilan n existent qu une
        // fois des sejours TERMINES. Le sol de staging n en porte peut-etre
        // aucun : l absence se RELEVE, elle ne se juge pas comme un defaut —
        // et elle ne se compte pas comme un vert non plus.
        o.mesure("w269_271_matiere", { bilanz_bloc: e.bilanzBloc, bekannte_bloecke: e.bekannteBloecke });

        // LES DEUX REPERES DU PALIER DU 01.10. Leur absence depend du sol (il
        // faut un lit rattache ailleurs, ou deux chantiers voisins AVEC leurs
        // adresses) : elle se releve. Ce qui s affiche, en revanche, se mesure
        // comme tout le reste — dans la fenetre, sans coupure.
        o.mesure("w269_palier_01_10", { start_unterkunft: e.startUnterkunft, verbund: e.verbund });
        for (const [nom, liste] of [["le depart depuis le logement", e.startUnterkunft],
          ["le sejour sur plusieurs chantiers", e.verbund]]) {
          if (!liste.length) continue;
          o.ok(liste.every((x) => x.boite.w >= 8 && x.boite.h >= 8 && !x.coupe),
            `01.10 — ${nom} est rendu dans sa boite, sans coupure`
            + ` (${liste.length} lu(s) : ${JSON.stringify(liste.map((x) => [x.texte.slice(0, 70), x.boite]))})`);
        }
        if (e.bilanzBloc.length > 0) {
          o.ok(/Schwellen|seuils|thresholds|progi|eşik/i.test(e.bilanzBloc[0].texte),
            `271 ⑤ — le bilan porte sa phrase de prudence : les seuils ne changent pas d eux-memes`
            + ` (lu : « ${e.bilanzBloc[0].texte} »)`);
          o.ok(e.bilanzBloc[0].boite.w > 0 && e.bilanzBloc[0].boite.h > 0,
            `271 ⑤ — le bandeau du bilan a une boite (lu : ${JSON.stringify(e.bilanzBloc[0].boite)})`);
        }

        // La geometrie aux deux tailles : debordement, tableaux, loi du
        // pouce, montants tronques. La largeur se change APRES la navigation.
        await matriceSurEcran(page, o, "w269-entscheidung", [ARBEITSPLATZ, HANDY], { zieleErwartet: 3 });
      }
    }

    // ---------------------------------------------------------------
    //  B · KRAFTSTOFF → LE CONTROLE LA OU L ARGENT PART (269 ③)
    // ---------------------------------------------------------------
    const navKs = await zuView(page, o, "fuel");
    o.mesure("w269_navi_kraftstoff", navKs);
    o.ok(navKs.ok, `l ecran Kraftstoff se rend${navKs.ok ? ` (entree « ${navKs.libelle} »)` : ` — ${navKs.grund}`}`);
    if (navKs.ok) {
      await o.attendre(2500);
      const f = await page.evaluate(MESURE_FREIGABE);
      o.mesure("w269_freigabe", f);
      o.ok(f.nicht_nur_die_chefin === true,
        "269 ⑤ — « Nicht nur die Chefin : diese Prüfung macht, wer freigibt » est a l ecran de celui qui libere");
      if (f.reperes.length > 0) {
        const vu = await sichtbarkeitVon(page, "kraftstoff.anfrage.unterkunft-pruefung");
        o.mesure("w269_freigabe_sichtbarkeit", vu);
        o.ok(vu.lus.every((l) => l.boite && l.boite.w >= 8 && l.boite.h >= 8 && l.dans_la_fenetre),
          `269 ① — chaque repere « Tankgeld oder Unterkunft prüfen » (${vu.compte} lu(s)) s amene DANS la fenetre`
          + ` et y tient tout entier (lu : ${JSON.stringify(vu.lus.map((l) => l.boite))})`);
        o.ok(vu.lus.every((l) => l.point_a_nous),
          `269 ① — rien ne recouvre le repere : son point le rend lui-meme`
          + ` (lu : ${JSON.stringify(vu.lus.map((l) => l.point_rend))})`);
        // 269 ③ — LA PORTE, MESUREE POUR DE VRAI. Le premier tour rendait
        // vert sur une liste VIDE : « Annehmen & senden » n existe qu une
        // fois le formulaire d acceptation ouvert, et un vert sur zero
        // bouton n est pas une preuve ([[un-pass-qui-commente-le-desastre]]).
        // Le formulaire s ouvre par « ✓ Annehmen » (un mode local, aucune
        // ecriture), se mesure, puis se referme par « Abbrechen ». Le bouton
        // qui envoie l argent n est JAMAIS clique.
        const porte = await porteDerFreigabe(page, o);
        o.mesure("w269_freigabe_porte", porte);
        if (porte.ouvert) {
          o.ok(porte.wahl !== null && porte.wahl.choix >= 4,
            `269 ③ — le controle « Unterkunft-Prüfung (Pflicht vor dem Senden) » est dans le formulaire`
            + ` d acceptation, avec ses reponses (lu : ${JSON.stringify(porte.wahl)})`);
          o.ok(porte.senden.length > 0 && porte.senden.every((s) => s.desactive && s.titre.length > 0),
            `269 ③ — tant que la reponse manque, « Annehmen & senden » est DESACTIVE et dit son motif :`
            + ` le controle est fait avant que l argent parte (lu : ${JSON.stringify(porte.senden)})`);
          o.ok(porte.ferme === true,
            `la sonde a referme le formulaire sans rien envoyer (lu : ${JSON.stringify(porte.ferme)})`);
        } else {
          o.ok(false, "SANS MESURE — le formulaire d acceptation ne s est pas ouvert sur la demande signalee :"
            + ` 269 ③ (la porte qui attend la reponse) n a pas d objet a l ecran. Ce n est pas un vert. (${porte.grund})`);
        }
        o.mesure("w269_freigabe_mission", f.mission);

        // ---------------------------------------------------------------
        //  LE REPROCHE FAUX : A-T-IL EXISTE EN LIGNE, ET A-T-IL DISPARU ?
        //
        //  Les deux faits se relevent a part. Un « trotzdem Tank » qui RESTE
        //  n est pas forcement un defaut : il est JUSTE quand l homme a bien
        //  un lit POUR CETTE Baustelle et roule quand meme. Ce qui serait le
        //  defaut, c est un « trotzdem Tank » sur la MEME carte qu un lit
        //  d ailleurs : les deux ne peuvent pas etre vrais ensemble, puisque
        //  `bettFuerBaustelle` range un lit soit ici, soit ailleurs.
        //  La sonde ne conclut donc pas sur un compte : elle verifie qu aucune
        //  carte ne porte les DEUX phrases.
        // ---------------------------------------------------------------
        o.mesure("w269_reproche", { trotzdem: f.trotzdem,
          andere_baustelle: f.andereBaustelle, servi: build.chunks });
        const melange = await page.evaluate(() => [...document.querySelectorAll(".kf-item, .kf-karte")]
          .map((c) => ({
            trotzdem: /trotzdem Tank/.test(c.textContent || ""),
            andere: !!c.querySelector('[data-anker="kraftstoff.anfrage.unterkunft-pruefung.andere-baustelle"]'),
          }))
          .filter((x) => x.trotzdem && x.andere).length);
        o.ok(melange === 0,
          "le lit d ailleurs et le reproche « trotzdem Tank » ne se trouvent JAMAIS sur la meme carte :"
          + " un lit est rangé soit ici, soit ailleurs, jamais les deux"
          + ` (cartes fautives : ${melange} ; « trotzdem Tank » lus : ${f.trotzdem} ;`
          + ` lits d ailleurs nommes : ${f.andereBaustelle.length})`);
        if (f.andereBaustelle.length > 0)
          o.ok(f.andereBaustelle.every((a) => /kein Vorwurf|pas un reproche|not a reproach/i.test(a.texte)),
            "269 — le lit d un autre chantier porte sa phrase de prudence : ce n est pas un reproche"
            + ` (lu : ${JSON.stringify(f.andereBaustelle.map((a) => a.texte))})`);
      } else {
        o.mesure("w269_freigabe_sans_signal", { cartes: f.cartes, chip: f.chip, corps: f.corps });
        o.ok(false, "SANS MESURE — aucune demande du Leitstand ne porte de signal Unterkunft sur ce sol de staging :"
          + ` 269 ① et 269 ③ n ont pas d objet a l ecran. Ce n est pas un vert. (cartes de demande lues : ${f.cartes})`);
      }
    }

    // ---------------------------------------------------------------
    //  C · WOCHENPLAN : IL PREVIENT, IL NE BLOQUE PAS (273 ③)
    // ---------------------------------------------------------------
    const navWp = await zuView(page, o, "plan");
    o.mesure("w269_navi_wochenplan", navWp);
    if (!navWp.ok) {
      o.mesure("w269_wochenplan_vues", navWp.vues || null);
      o.ok(false, `l ecran du Wochenplan ne s atteint pas — ${navWp.grund}`);
    } else {
      // 01.10.2026, SECOND REGARD — ON ATTEND LE FAIT, PAS UNE DUREE.
      //
      // Le tour precedent rendait « zero <table>, zero <td> » apres trois
      // secondes et j en ai conclu que la table du plan ne se rendait pas.
      // C etait peut-etre vrai, et peut-etre pas : trois secondes n est pas
      // une mesure, c est un pari. Ses donnees viennent de requetes, et un
      // ecran qui dit encore « se charge » n a pas encore de table a montrer.
      // On attend donc que la table EXISTE, par element, jusqu a 40 s, et le
      // resultat de l attente se rend dans la mesure : s il n y a toujours
      // rien au bout, c est un FAIT mesure et non une impatience.
      const attente = await (async () => {
        const t0 = Date.now();
        for (;;) {
          const etat = await page.evaluate(() => {
            const c = document.querySelector(".content");
            return { contenu: !!c,
              tables: c ? c.querySelectorAll("table").length : 0,
              zellen: c ? c.querySelectorAll("td").length : 0,
              laedt: /Wird geladen|se charge|loading/i.test(c ? (c.textContent || "") : "") };
          });
          if (etat.tables > 0 && etat.zellen > 0) return { ok: true, s: Math.round((Date.now() - t0) / 100) / 10, ...etat };
          if (Date.now() - t0 > 40000) return { ok: false, s: Math.round((Date.now() - t0) / 100) / 10, ...etat };
          await new Promise((r) => setTimeout(r, 700));
        }
      })();
      o.mesure("w269_wochenplan_attente", attente);

      // ---------------------------------------------------------------
      //  01.10.2026 — IL FALLAIT OUVRIR UNE BAUSTELLE, et c est la seule
      //  raison pour laquelle je n avais jamais mesure le repere ⛽.
      //
      //  App.jsx l.9914 : `{openBi!=null && week.blocks[openBi] &&
      //  <div className="k2-detail">{renderKasten(...)}</div>}`. Un Kasten ne
      //  se rend QUE s il est ouvert. Aucun ne l est au depart : la semaine
      //  montre sa mosaique de tuiles, et le detail — les cartes de jour, la
      //  table d equipe, et les cellules qui portent le repere — n existe
      //  qu apres un clic. D ou mes zeros, et d ou l absence de la phrase du
      //  vide (l.8099), qui vit elle aussi DANS renderKasten.
      //
      //  La tuile est `.wm-card` (role=button, WochenboardGrid l.5388) et le
      //  clic appelle `openKasten`. C est une navigation : rien ne s ecrit.
      // ---------------------------------------------------------------
      const ouvreKasten = await page.evaluate(() => {
        if (document.querySelector(".k2-detail")) return { ok: true, deja: true };
        const t = document.querySelector(".wm-card");
        if (!t) return { ok: false, grund: "aucune tuile .wm-card dans la mosaique",
          tuiles: document.querySelectorAll(".wm-card").length };
        t.scrollIntoView({ block: "center", behavior: "instant" });
        const r = t.getBoundingClientRect();
        const au = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
        if (!au || !(au === t || t.contains(au) || au.contains(t)))
          return { ok: false, grund: `le point de la tuile rend « ${au ? au.tagName : "null"} » : elle est recouverte` };
        t.click();
        return { ok: true, texte: (t.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60) };
      });
      o.mesure("w269_wochenplan_ouvre_kasten", ouvreKasten);
      if (ouvreKasten.ok) {
        // On attend le FAIT : la table d equipe du Kasten ouvert, ou sa phrase
        // du vide. L une des deux doit venir — sinon c est ca qu il faut dire.
        const venu = await (async () => {
          const t0 = Date.now();
          for (;;) {
            const e = await page.evaluate(() => {
              const d = document.querySelector(".k2-detail");
              return { detail: !!d,
                teamwrap: d ? d.querySelectorAll(".k2-teamwrap").length : 0,
                vide: d ? d.querySelectorAll(".k2-empty").length : 0 };
            });
            if (e.detail && (e.teamwrap > 0 || e.vide > 0)) return { ok: true, s: Math.round((Date.now() - t0) / 100) / 10, ...e };
            if (Date.now() - t0 > 30000) return { ok: false, s: Math.round((Date.now() - t0) / 100) / 10, ...e };
            await new Promise((r) => setTimeout(r, 600));
          }
        })();
        o.mesure("w269_wochenplan_kasten_venu", venu);
        o.ok(venu.ok, `le detail d une Baustelle s ouvre et rend soit sa table d equipe soit sa phrase du vide`
          + ` (lu : ${JSON.stringify(venu)})`);
      }

      const w = await page.evaluate(MESURE_WOCHENPLAN);
      o.mesure("w269_wochenplan", w);
      o.mesure("w269_wochenplan_publier_ici", w.publier);
      // Le repere ⛽ : il n est PAS dans ce build. La sonde le releve, elle ne
      // le juge pas — et elle nomme le commit qui l apporte.
      o.mesure("w269_wochenplan_repere_tank", { compte: w.repereTank,
        apporte_par: COMMIT_WOCHENPLAN_REPERE, servi: build.chunks });
      if (w.repereTank > 0) {
        const vu = await sichtbarkeitVon(page, "wochenplan.unterkunft-pruefen");
        o.mesure("w269_wochenplan_repere_sichtbarkeit", vu);
        o.ok(vu.lus.every((l) => l.boite && l.boite.w >= 8 && l.boite.h >= 8),
          `269 ③ — le repere ⛽ « Unterkunft prüfen » du Wochenplan a une boite visible`
          + ` (lu : ${JSON.stringify(vu.lus.map((l) => [l.texte, l.boite]))})`);
      }
      if (w.banniere.length > 0) {
        o.ok(w.banniere.every((b) => b.boite.w > 0 && b.boite.h > 0),
          `273 ③ — la banniere « Unterkunft-Fälle » previent a l ecran, dans sa boite`
          + ` (lu : ${JSON.stringify(w.banniere.map((b) => b.boite))})`);
      } else {
        o.mesure("w269_wochenplan_sans_banniere", { corps: w.corps, colonneHaus: w.colonneHaus });
      }
    }

    // ---------------------------------------------------------------
    //  D · LA PUBLICATION DU PLANNING N EST PAS BLOQUEE (273 ③)
    //
    //  Le geste qui publie ne vit PAS dans le Wochenplan : c est « Plan an
    //  alle senden » de l export WhatsApp (App.jsx l.10120, composant
    //  WhatsAppExport, vue « wa »). Le premier tour cherchait ce bouton sur
    //  le Wochenplan et rendait vert sur une liste vide — un vert sans objet.
    //  Il n est JAMAIS clique : il envoie des messages a des gens.
    // ---------------------------------------------------------------
    const navWa = await zuView(page, o, "wa");
    o.mesure("w269_navi_wa", navWa);
    o.ok(navWa.ok, `l ecran de l export WhatsApp se rend${navWa.ok ? ` (entree « ${navWa.libelle} »)` : ` — ${navWa.grund}`}`);
    if (navWa.ok) {
      await o.attendre(2500);
      // La page garde le defilement de l ecran precedent : sans ce retour en
      // haut, le rectangle se lit a y negatif et la mesure raconte le
      // defilement au lieu du bouton. Defilement INSTANTANE
      // ([[defilement-anime-trompe-la-mesure]]).
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
      await o.attendre(600);
      const p = await page.evaluate(() => {
        const boite = (el) => { const r = el.getBoundingClientRect();
          return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
        return [...document.querySelectorAll(".wax-bar button, button")]
          .filter((b) => /Plan an alle senden|Plan à tous|Send plan to all/i.test(b.textContent || ""))
          .map((b) => ({ texte: (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 60),
            desactive: !!b.disabled, titre: (b.getAttribute("title") || "").slice(0, 200), boite: boite(b) }));
      });
      o.mesure("w269_publication", p);
      if (p.length > 0) {
        o.ok(p.every((b) => !b.desactive),
          `273 ③ — « Plan an alle senden » n est PAS desactive : le planning previent, il ne bloque pas ;`
          + ` le controle obligatoire reste a la Freigabe, la ou l argent part (lu : ${JSON.stringify(p)})`);
        o.ok(p.every((b) => !/Unterkunft|Tankgeld/i.test(b.titre)),
          `273 ③ — aucun motif de refus de la publication ne parle d Unterkunft ni de Tankgeld`
          + ` (titres lus : ${JSON.stringify(p.map((b) => b.titre))})`);
      } else {
        o.ok(false, "SANS MESURE — aucun bouton « Plan an alle senden » sur cet ecran :"
          + " 273 ③ (la publication qui n est pas bloquee) n a pas d objet a mesurer. Ce n est pas un vert.");
      }
    }
  },
};
