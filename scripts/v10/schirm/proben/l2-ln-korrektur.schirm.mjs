// ============================================================
//  01.10.2026 — L2 · LE LN-MANAGER CORRIGE LE LEISTUNGSNACHWEIS CELLULE
//  PAR CELLULE, MESURE A L ECRAN. Sonde prise par la fenetre 2 pour la
//  fenetre 1 pendant qu elle tient le navigateur du staging : une seule
//  session, toutes les preuves ([[deux-navigateurs-tuent-la-session]]).
//
//  LE CHEMIN, LU DANS LE CODE ET NON DEVINE. Vue « ln » (Leistungsnachweise,
//  LnManagementView) → volet « LNW-Vorbereitung » (LnwTab) → une Baustelle
//  choisie → un document de la liste ouvert, ce qui envoie a l ecran
//  DOKUMENT de la Phase C (PhaseCSchirme l.705) — le SEUL hote qui passe
//  `onKorrigieren` et `onZurueckAnManager` (l.738 et l.741) → bouton
//  « Bearbeiten » → LnwBearbeiten, la saisie cellule par cellule.
//
//  CE QU ELLE PROUVE :
//    ① l ecran de correction s ouvre pour un Leistungsnachweis, et pour lui
//       seul (korrekturOffen exige `istLnw`).
//    ② une cellule prend une valeur et la GARDE : la valeur tapee se relit
//       dans le champ, le compteur des changements ouverts la compte, et le
//       bouton « ↺ » de remise a « zu ergänzen » apparait sur cette cellule.
//    ③ « Änderungen speichern » reste DESACTIVE tant que rien n a change, et
//       devient actif une fois la cellule changee — avec son motif dit dans
//       les deux etats ([[refus-motif-obligatoire]]).
//    ④ le retour au manager (Wortlaut 263 ⑥) est OFFERT sur cet ecran :
//       `dokument.zurueck-an-manager` existe, avec sa boite.
//
//  ELLE N ECRIT RIEN, ET C EST VERIFIABLE DANS LE CODE. La saisie d une
//  cellule ne touche que l etat local `entwurf` (une Map de React,
//  LnwBearbeiten.jsx `zelleAendern`) ; RIEN ne part avant
//  « Änderungen speichern », qui seul appelle `onKorrigieren` et donc la
//  porte `dokumentAblage.korrigieren`. La sonde tape, mesure, puis clique
//  « Verwerfen », qui vide la Map. « Änderungen speichern », « Senden »,
//  « Zurück an Manager » et les telechargements ne sont JAMAIS cliques.
//
//  CE QU ELLE NE JUGE PAS. Cinq points de L2 sont des decisions de le propriétaire
//  et ne se tranchent pas a l ecran : le mot « konform », la Blockschrift de
//  l Auftraggeber, l Ablage hors Gate Sweep, le fil M1, le n° 12. Si la
//  sonde les croise, elle les RELEVE en mesure et ne rend aucun verdict.
//
//  Usage :
//    JOSAN_V10_SCHIRM_RAPPORT=L2-STAGING.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master \
//      --filtre l2-ln-korrektur
// ============================================================
import { assurerAdministrator, aufDerMaison, menuAbwarten, evaluateGeduldig } from "./_a9-navi.mjs";

/** Va a un ecran par son `data-view` (le seul nom unique du menu). */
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
      if (!b) return { ok: false, vues: [...document.querySelectorAll(".side-nav [data-view]")].map((x) => x.getAttribute("data-view")) };
    }
    b.scrollIntoView({ block: "center", behavior: "instant" });
    b.click();
    return { ok: true, libelle: (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) };
  }, view);
  if (r.ok) await o.attendre(2600);
  return r;
}

/** Clique un bouton par le TEXTE qu il porte, apres l avoir amene dans la
 *  fenetre et verifie que son point le rend. Le texte est donne en plusieurs
 *  langues : l app en parle six, et une sonde qui ne connait que l allemand
 *  juge la langue de la fenetre et non l ecran. */
async function klickTextSicher(page, o, motifs, dans = null) {
  const r = await evaluateGeduldig(page, (m, sel) => {
    const racine = sel ? document.querySelector(sel) : document;
    if (!racine) return { ok: false, grund: `conteneur « ${sel} » absent` };
    const re = new RegExp(m, "i");
    const b = [...racine.querySelectorAll("button, summary")]
      .find((x) => re.test((x.textContent || "").replace(/\s+/g, " ").trim()) && !x.disabled);
    if (!b) return { ok: false, grund: `aucun bouton actif qui porte ${m}`,
      vus: [...racine.querySelectorAll("button, summary")]
        .map((x) => ((x.textContent || "").replace(/\s+/g, " ").trim().slice(0, 28) + (x.disabled ? " [off]" : "")))
        .filter(Boolean).slice(0, 24) };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const q = b.getBoundingClientRect();
    const au = document.elementFromPoint(Math.round(q.left + q.width / 2), Math.round(q.top + q.height / 2));
    if (!au || !(au === b || b.contains(au) || au.contains(b))) {
      return { ok: false, grund: `le point du bouton rend « ${au ? au.tagName : "null"} » : il est recouvert ou hors ecran` };
    }
    b.click();
    return { ok: true, texte: (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40),
      boite: { x: Math.round(q.left), y: Math.round(q.top), w: Math.round(q.width), h: Math.round(q.height) } };
  }, motifs, dans);
  if (r.ok) await o.attendre(2000);
  return r;
}

/** L etat du volet LNW-Vorbereitung : la Baustelle choisie et la liste des
 *  documents qu il propose. */
const MESURE_LNW = `(() => {
  const boite = (el) => { const r = el.getBoundingClientRect();
    return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const sel = document.querySelector('[data-anker="lnw.baustelle-waehlen"]');
  return {
    schirm_la: !!document.querySelector('[data-anker="lnw.schirm"]'),
    wahl_la: !!sel,
    options: sel ? [...sel.options].map((o) => ({ v: o.value, t: (o.textContent || "").trim().slice(0, 60) })) : null,
    choisie: sel ? sel.value : null,
    leer: [...document.querySelectorAll('[data-anker="lnw.leer"]')]
      .map((e) => (e.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 160)),
    vorlagen: document.querySelectorAll('[data-anker="lnwv.vorlage"]').length,
    boutons: [...document.querySelectorAll('[data-anker="lnw.schirm"] button')]
      .map((b) => ({ t: (b.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 34), off: !!b.disabled, b: boite(b) }))
      .filter((x) => x.t).slice(0, 24),
  };
})()`;

/** L etat de l ecran de correction : ses cellules, ses champs, ses portes. */
const MESURE_KORREKTUR = `(() => {
  const boite = (el) => { const r = el.getBoundingClientRect();
    return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const sec = document.querySelector('[data-anker="lnw-bearbeiten"]');
  const zellen = [...document.querySelectorAll('[data-anker="lnw-bearbeiten.zelle"]')]
    .map((i, k) => ({ k, valeur: i.value, etiquette: i.getAttribute("aria-label"),
      place: i.getAttribute("placeholder"), off: !!i.disabled, boite: boite(i) }));
  const sp = document.querySelector('[data-anker="lnw-bearbeiten.speichern"]');
  const vw = document.querySelector('[data-anker="lnw-bearbeiten.verwerfen"]');
  const doc = document.scrollingElement || document.documentElement;
  return {
    korrektur_la: !!sec, gesperrt_la: !!document.querySelector('[data-anker="lnw-bearbeiten.gesperrt"]'),
    refus: (() => { const r = document.querySelector('[data-anker="lnw-bearbeiten.refus"]');
      return r ? (r.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 200) : null; })(),
    zellen_nb: zellen.length, zellen: zellen.slice(0, 6),
    felder_nb: document.querySelectorAll('[data-anker="lnw-bearbeiten.feld"]').length,
    zeilen_nb: document.querySelectorAll('[data-anker="lnw-bearbeiten.zeile"]').length,
    tabellen_nb: document.querySelectorAll('[data-anker="lnw-bearbeiten.tabelle-oeffnen"]').length,
    zuruecksetzen_nb: document.querySelectorAll('[data-anker="lnw-bearbeiten.zelle-zuruecksetzen"]').length,
    speichern: sp ? { texte: (sp.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 60),
      off: !!sp.disabled, titre: (sp.getAttribute("title") || "").slice(0, 200), boite: boite(sp) } : null,
    verwerfen: vw ? { off: !!vw.disabled, titre: (vw.getAttribute("title") || "").slice(0, 200) } : null,
    zurueck_an_manager: [...document.querySelectorAll('[data-anker="dokument.zurueck-an-manager"]')]
      .map((b) => ({ texte: (b.textContent || "").replace(/\\s+/g, " ").trim().slice(0, 50),
        off: !!b.disabled, titre: (b.getAttribute("title") || "").slice(0, 160), boite: boite(b) })),
    // Les cinq points qui appartiennent a le propriétaire : releves, jamais juges.
    decisions_de_proprietaire: {
      konform: /konform/i.test(document.body.textContent || ""),
      blockschrift: /Blockschrift/i.test(document.body.textContent || ""),
    },
    page_scrollWidth: doc.scrollWidth, page_clientWidth: doc.clientWidth,
  };
})()`;

export const probe = {
  nom: "l2-ln-korrektur",
  braucht: "sitzung",
  origine: "L2 (Wortlaut 263 ② et ⑥) — le LN-Manager corrige le Leistungsnachweis cellule par cellule, et le renvoi au manager est offert",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? ` (${maison.wo})` : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif (l ecran des Leistungsnachweise lui est offert)");

    const nav = await zuView(page, o, "ln");
    o.mesure("l2_navi", nav);
    o.ok(nav.ok, `l ecran « Leistungsnachweise » se rend${nav.ok ? ` (entree « ${nav.libelle} »)` : ` — ${JSON.stringify(nav.vues || nav.grund)}`}`);
    if (!nav.ok) return;

    // Le volet « LNW-Vorbereitung » : il porte LnwTab, le seul chemin vers
    // l ecran DOKUMENT de la Phase C qui offre la correction.
    const volet = await klickTextSicher(page, o, "LNW-Vorbereitung|LNW preparation|Préparation LNW");
    o.mesure("l2_volet", volet);
    o.ok(volet.ok, `le volet « LNW-Vorbereitung » s ouvre${volet.ok ? "" : ` — ${volet.grund} ; vus : ${JSON.stringify(volet.vus)}`}`);
    if (!volet.ok) return;
    await o.attendre(2200);

    const l = await page.evaluate(MESURE_LNW);
    o.mesure("l2_lnw", l);
    o.ok(l.schirm_la, `le volet LNW-Vorbereitung est rendu (ecran : ${l.schirm_la}, choix de Baustelle : ${l.wahl_la})`);

    // ---------------------------------------------------------------
    //  OUVRIR UN DOCUMENT. On essaie les Baustellen proposees dans l ordre
    //  jusqu a trouver un document ouvrable. Chaque essai est mesure : le
    //  tour dit ou il a cherche, et ne conclut pas sur la premiere.
    // ---------------------------------------------------------------
    const options = (l.options || []).filter((x) => x.v);
    const essais = [];
    let ouvert = false;
    for (const opt of options.slice(0, 10)) {
      const mis = await page.evaluate((v) => {
        const s = document.querySelector('[data-anker="lnw.baustelle-waehlen"]');
        if (!s) return false;
        s.value = v;
        s.dispatchEvent(new Event("change", { bubbles: true }));
        return true;
      }, opt.v);
      if (!mis) { essais.push({ baustelle: opt.t, grund: "le choix de Baustelle a disparu" }); break; }
      await o.attendre(2200);
      const etat = await page.evaluate(MESURE_LNW);
      const oeffnen = await klickTextSicher(page, o, "^Öffnen$|^Ouvrir$|^Open$", '[data-anker="lnw.schirm"]');
      essais.push({ baustelle: opt.t, vorlagen: etat.vorlagen, leer: etat.leer,
        ouvre: oeffnen.ok ? oeffnen.texte : oeffnen.grund,
        // Les boutons que la Vorbereitung offre VRAIMENT : sans eux, le motif
        // « aucun Öffnen » ne dit pas si le document manque ou si le bouton a
        // change de nom. Un refus doit nommer ce qu il a vu.
        boutons_vus: oeffnen.ok ? null : oeffnen.vus });
      if (oeffnen.ok) { ouvert = true; break; }
    }
    o.mesure("l2_essais_baustellen", { nb_options: options.length, essais });

    if (!ouvert) {
      o.ok(false, "SANS MESURE — aucune des Baustellen proposees n offre un document a ouvrir depuis le volet"
        + " LNW-Vorbereitung : l ecran de correction cellule par cellule (263 ②) et le renvoi au manager"
        + ` (263 ⑥) n ont pas d objet a l ecran. Ce n est pas un vert. (essais : ${JSON.stringify(essais)})`);
      return;
    }
    await o.attendre(2600);

    // ---------------------------------------------------------------
    //  ① L ECRAN DE CORRECTION S OUVRE
    // ---------------------------------------------------------------
    const avant = await page.evaluate(MESURE_KORREKTUR);
    o.mesure("l2_avant_bearbeiten", { korrektur_la: avant.korrektur_la,
      zurueck_an_manager: avant.zurueck_an_manager });
    const bearb = await page.evaluate(() => {
      const b = document.querySelector('[data-anker="dokument.bearbeiten"]');
      if (!b) return { ok: false, grund: "aucun bouton dokument.bearbeiten sur l ecran du document" };
      b.scrollIntoView({ block: "center", behavior: "instant" });
      if (b.disabled) return { ok: false, grund: `« ${(b.textContent || "").trim()} » est desactive — motif : « ${b.getAttribute("title") || ""} »` };
      b.click();
      return { ok: true, texte: (b.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40) };
    });
    o.mesure("l2_bearbeiten", bearb);
    o.ok(bearb.ok, `① l ecran de correction s ouvre par « Bearbeiten »${bearb.ok ? "" : ` — ${bearb.grund}`}`);
    if (!bearb.ok) return;
    await o.attendre(2200);

    const k = await page.evaluate(MESURE_KORREKTUR);
    o.mesure("l2_korrektur", k);
    o.ok(k.korrektur_la === true,
      `① la saisie cellule par cellule est rendue (section : ${k.korrektur_la}, verrouillee : ${k.gesperrt_la},`
      + ` refus : ${JSON.stringify(k.refus)})`);
    o.ok(k.zellen_nb > 0 || k.felder_nb > 0,
      `① l ecran de correction porte des champs a corriger (cellules : ${k.zellen_nb}, champs : ${k.felder_nb},`
      + ` lignes : ${k.zeilen_nb}, tableaux : ${k.tabellen_nb})`);
    o.ok(k.page_scrollWidth <= k.page_clientWidth + 1,
      `l ecran de correction ne deborde pas en largeur (${k.page_scrollWidth} vs ${k.page_clientWidth})`);

    // ---------------------------------------------------------------
    //  ③ LA PORTE AVANT LE CHANGEMENT : rien a enregistrer, et c est dit
    // ---------------------------------------------------------------
    o.ok(k.speichern != null && k.speichern.off === true && k.speichern.titre.length > 0,
      `③ avant tout changement, « Änderungen speichern » est DESACTIVE et dit son motif`
      + ` (lu : ${JSON.stringify(k.speichern)})`);
    o.ok(k.verwerfen != null && k.verwerfen.off === true,
      `③ avant tout changement, « Verwerfen » est desactive : il n y a rien a jeter (lu : ${JSON.stringify(k.verwerfen)})`);

    // ---------------------------------------------------------------
    //  ② UNE CELLULE PREND UNE VALEUR ET LA GARDE
    //
    //  Un geste par appel ([[sonde-react-un-geste]]) : on tape, PUIS on lit.
    //  La valeur est un marqueur inoffensif, et rien n est enregistre.
    //  Aucune donnee personnelle : « Muster ».
    // ---------------------------------------------------------------
    const cible = (k.zellen_nb > 0 ? "lnw-bearbeiten.zelle" : "lnw-bearbeiten.feld");
    const MARQUE = "Muster-Probe 01.10";
    const tape = await page.evaluate((anker, val) => {
      const i = document.querySelector(`[data-anker="${anker}"]`);
      if (!i) return { ok: false, grund: `aucun champ [data-anker="${anker}"]` };
      i.scrollIntoView({ block: "center", behavior: "instant" });
      if (i.disabled) return { ok: false, grund: "le champ est desactive" };
      const avant = i.value;
      // React ecoute `input` : on pose la valeur par le setter natif pour que
      // sa fibre la voie, sinon le champ se remet tout seul au rendu suivant.
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
      setter.call(i, val);
      i.dispatchEvent(new Event("input", { bubbles: true }));
      return { ok: true, avant, etiquette: i.getAttribute("aria-label") };
    }, cible, MARQUE);
    o.mesure("l2_saisie", { cible, ...tape });
    o.ok(tape.ok, `② une cellule accepte la saisie${tape.ok ? ` (${JSON.stringify(tape.etiquette)})` : ` — ${tape.grund}`}`);
    if (tape.ok) {
      await o.attendre(1200);
      const apres = await page.evaluate(MESURE_KORREKTUR);
      o.mesure("l2_apres_saisie", { zellen: apres.zellen, speichern: apres.speichern,
        verwerfen: apres.verwerfen, zuruecksetzen_nb: apres.zuruecksetzen_nb });
      const porte = (apres.zellen || []).concat(apres.zellen_nb ? [] : []);
      o.ok(porte.some((z) => z.valeur === MARQUE)
        || (apres.zellen[0] && apres.zellen[0].valeur === MARQUE),
        `② la valeur corrigee TIENT dans son champ apres le rendu de React`
        + ` (lu : ${JSON.stringify((apres.zellen || []).slice(0, 3).map((z) => z.valeur))})`);
      o.ok(apres.speichern != null && apres.speichern.off === false,
        `③ apres le changement, « Änderungen speichern » devient actif et compte les changements ouverts`
        + ` (lu : ${JSON.stringify(apres.speichern)})`);
      o.ok(apres.zuruecksetzen_nb > avant.zuruecksetzen_nb || apres.zuruecksetzen_nb > 0,
        `② la cellule changee offre son « ↺ » de remise a « zu ergänzen »`
        + ` (avant : ${avant.zuruecksetzen_nb}, apres : ${apres.zuruecksetzen_nb})`);

      // ON JETTE. Rien de ce que la sonde a tape ne doit survivre a son
      // passage : « Verwerfen » vide la Map locale, et aucune ecriture n a
      // eu lieu puisque « speichern » n a jamais ete clique.
      const jette = await page.evaluate(() => {
        const b = document.querySelector('[data-anker="lnw-bearbeiten.verwerfen"]');
        if (!b || b.disabled) return { ok: false, grund: b ? "Verwerfen est desactive" : "Verwerfen absent" };
        b.click();
        return { ok: true };
      });
      await o.attendre(1200);
      const net = await page.evaluate(MESURE_KORREKTUR);
      o.mesure("l2_verworfen", { jette, speichern: net.speichern,
        zellen: (net.zellen || []).slice(0, 3).map((z) => z.valeur) });
      o.ok(jette.ok && net.speichern != null && net.speichern.off === true,
        `la sonde a JETE sa saisie : « Änderungen speichern » est de nouveau desactive, rien n a ete ecrit`
        + ` (lu : ${JSON.stringify(net.speichern)})`);
      o.ok((net.zellen || []).every((z) => z.valeur !== MARQUE),
        `la marque de la sonde ne reste dans aucune cellule`
        + ` (lu : ${JSON.stringify((net.zellen || []).slice(0, 3).map((z) => z.valeur))})`);
    }

    // ---------------------------------------------------------------
    //  ④ LE RETOUR AU MANAGER EST OFFERT (Wortlaut 263 ⑥)
    //
    //  Mesure de sa PRESENCE et de sa boite. Il n est pas clique : il renvoie
    //  un document a quelqu un.
    // ---------------------------------------------------------------
    const fin = await page.evaluate(MESURE_KORREKTUR);
    o.mesure("l2_zurueck_an_manager", fin.zurueck_an_manager);
    if (fin.zurueck_an_manager.length > 0) {
      o.ok(fin.zurueck_an_manager.every((b) => b.boite.w >= 8 && b.boite.h >= 8),
        `④ Wortlaut 263 ⑥ — le renvoi au manager est offert sur cet ecran, avec sa boite`
        + ` (lu : ${JSON.stringify(fin.zurueck_an_manager)})`);
    } else {
      o.ok(false, "SANS MESURE — le renvoi au manager (dokument.zurueck-an-manager) n est pas a l ecran sur ce"
        + " document : 263 ⑥ n a pas d objet ici. Ce n est pas un vert — il se peut que ce document ne soit pas"
        + " dans l etat qui l offre, et c est ce qu il faut aller voir.");
    }
    // Les cinq points de le propriétaire : releves, jamais juges.
    o.mesure("l2_decisions_de_proprietaire", fin.decisions_de_proprietaire);
  },
};
