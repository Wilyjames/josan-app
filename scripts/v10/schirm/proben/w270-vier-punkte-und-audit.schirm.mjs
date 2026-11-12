// ============================================================
//  01.10.2026 — WORTLAUT 270 ①②③ ET LA SECTION AUDIT-PROBE, MESUREES SUR
//  LE SOL DE STAGING.
//
//  POURQUOI CETTE SONDE EXISTE. Les quatre decisions que le propriétaire a prises le
//  30.09 au soir sur la revue premium, et la section « Audit-Probe » de la
//  mission S5, ont ete mesurees en DEMO LOCALE (`?dev=dispo`) : rectangles,
//  six langues, trois largeurs. Ce n est pas une preuve du sol. Le harnais de
//  demo est desactive au build de production, et l app de staging s ouvre sur
//  « Anmelden » : sans session, aucun de ces ecrans ne se voit. Cette sonde
//  est le chemin que la maison s est donne pour cela — le profil porte la
//  session sur son disque, et PERSONNE ne saisit de mot de passe.
//
//  CE QU ELLE MESURE, et pourquoi chaque point compte.
//    ① LES ONGLETS DES LEISTUNGSNACHWEISE sous 430 px : UNE rangee (un seul
//       `top` pour tous les onglets), qui DEFILE dans son cadre
//       (`scrollWidth > clientWidth`), et la page qui ne deborde pas. La
//       revue du 30.09 les avait photographies sur CINQ lignes avant le
//       moindre contenu.
//    ② LE CHAMP DE FICHIER DU BERICHT-LESER : le champ natif CACHE
//       (`display:none`) et le bouton de la maison visible, a sa largeur au
//       bureau et pleine largeur au telephone. Le champ cache se mesure par
//       son style calcule, jamais par son absence : un champ absent serait un
//       autre defaut.
//    ③ LES LIBELLES DE LA BARRE MOBILE : deux lignes au plus, la hauteur
//       RESERVEE (la barre garde sa hauteur quelle que soit la vue), aucun
//       point de suspension (`text-overflow` n est pas `ellipsis`), et la
//       coupure en `break-word` — jamais `anywhere`, qui ramenerait la
//       largeur minimale a un caractere (garde du 13.09).
//    ④ LA QM-FREIGABE DU MODELE DE KONTROLLE : l etat (« offen » ou le jour
//       et la main), le bouton de liberation avec SA version, et la phrase
//       qui dit le manque. Lecture seule.
//    ⑤ LA SECTION AUDIT-PROBE DE L AKTE : avant tout geste elle dit qu elle
//       n a rien lu ; apres le geste, SIX lignes, chacune avec sa pastille, et
//       le bilan qui compte les couverts, les ouverts et les NON EVALUES.
//
//  ELLE N ECRIT RIEN. Navigation, lecture, et UN SEUL geste qui ne touche
//  aucun magasin : « Audit-Probe », qui ne fait que lire et calculer en
//  memoire. Elle ne clique NI « Vorlage freigeben », NI « Nachweis-Paket
//  vorbereiten » (qui telechargerait un fichier), NI aucun envoi. Le geste
//  complet de la QM-Freigabe — liberer, puis retirer avec un motif — a ete
//  joue en demo locale, et il s y rejouera : sur un sol partage, une
//  ecriture definitive ne se prend pas sans un accord.
//
//  CE QU ELLE NE PEUT PAS PROUVER, et qu elle dit au lieu de le supposer :
//  que les donnees du sol peuplent ces ecrans. Une AKTE sans Kasten, un
//  Bericht sans rapport ou une semaine sans Schicht rendent des ecrans VIDES
//  qui sont justes. Chaque point porte donc son etat « rien a mesurer ici »
//  distinct d un rouge.
//
//  Usage :
//    JOSAN_V10_SCHIRM_RAPPORT=W270-STAGING.json node scripts/v10/schirm/schirm.mjs \
//      --url https://josan-app-staging.josan-cockpit.workers.dev \
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-master \
//      --filtre w270-vier-punkte
// ============================================================
import { assurerAdministrator, aufDerMaison, naviZu, evaluateGeduldig } from "./_a9-navi.mjs";

/** CE QU ON A VU, quand on n a pas trouve ce qu on cherchait. Lu sur le
 *  CONTENU et jamais sur le corps : le menu vient en premier dans le DOM, et
 *  un releve du corps rend le menu en croyant rendre l ecran (paye une fois le
 *  01.10). Les feuilles de style sont retirees : `textContent` sur le corps
 *  ramasse le CSS inline et noie le texte (piege releve par la fenetre 2 le
 *  meme matin). */
const VU = `(() => {
  const z = document.querySelector(".content") || document.querySelector("main") || document.body;
  const c = z.cloneNode(true);
  for (const e of c.querySelectorAll("style, script, noscript, .side, .side-nav, nav.mobbar")) e.remove();
  return {
    zone: z.className || z.tagName,
    boutons: z.querySelectorAll("button").length,
    titres: [...z.querySelectorAll("button[title]")].map((x) => x.getAttribute("title")).filter(Boolean).slice(0, 10),
    texte: (c.textContent || "").replace(/\s+/g, " ").trim().slice(0, 300),
  };
})()`;

const TEL = { width: 375, height: 812, deviceScaleFactor: 1 };
const BUREAU = { width: 1280, height: 900, deviceScaleFactor: 1 };

/** ① LA RANGEE DES ONGLETS. Un seul `top` = une seule ligne ; le defilement
 *  se lit sur le cadre, pas sur une classe. */
const MESURE_REITER = `(() => {
  const r = document.querySelector(".ln-reiter");
  if (!r) return { da: false };
  const cs = getComputedStyle(r);
  const bs = [...r.querySelectorAll("button")];
  const tops = [...new Set(bs.map((b) => Math.round(b.getBoundingClientRect().top)))];
  const on = r.querySelector("button.on");
  const l = r.getBoundingClientRect();
  const b = on ? on.getBoundingClientRect() : null;
  const de = document.documentElement;
  return {
    da: true,
    flexWrap: cs.flexWrap, overflowX: cs.overflowX, maxWidth: cs.maxWidth,
    nb: bs.length, lignes: tops.length,
    hauteur: Math.round(l.height),
    defile: r.scrollWidth > r.clientWidth,
    scrollW: r.scrollWidth, clientW: r.clientWidth,
    aktivImRahmen: b ? (b.left >= l.left - 1 && b.right <= l.right + 1) : null,
    pageDeborde: de.scrollWidth > de.clientWidth,
  };
})()`;

/** ② LE CHAMP DE FICHIER ET SON BOUTON. */
const MESURE_BLR = `(() => {
  const f = document.querySelector(".blr-datei-in");
  const k = document.querySelector('[data-anker="bericht-leser-anlage-waehlen"]');
  if (!f && !k) return { da: false };
  const kr = k ? k.getBoundingClientRect() : null;
  return {
    da: true,
    feldDa: !!f,
    feldDisplay: f ? getComputedStyle(f).display : null,
    knopfDa: !!k,
    knopfText: k ? (k.textContent || "").trim() : null,
    knopfAlign: k ? getComputedStyle(k).alignSelf : null,
    knopfBoite: kr ? { w: Math.round(kr.width), h: Math.round(kr.height) } : null,
    knopfGesperrt: k ? !!k.disabled : null,
    knopfGrund: k ? (k.getAttribute("title") || "") : null,
  };
})()`;

/** ③ LES LIBELLES DE LA BARRE MOBILE. Le nombre de lignes se compte par les
 *  rectangles du Range, jamais par la hauteur divisee : une interligne
 *  arrondie ferait croire a une ligne de plus. */
const MESURE_MOBBAR = `(() => {
  const bar = document.querySelector("nav.mobbar");
  if (!bar) return { da: false };
  const br = bar.getBoundingClientRect();
  const platz = document.querySelector(".mobbar-platz");
  const out = [];
  for (const b of bar.querySelectorAll("button")) {
    const s = b.querySelector("span:not(.mobbar-ic):not(.mobbar-n)") || b.querySelector("span");
    if (!s) continue;
    const cs = getComputedStyle(s);
    const rg = document.createRange();
    rg.selectNodeContents(s);
    const lignes = [...rg.getClientRects()].filter((x) => x.width > 0).length;
    out.push({
      texte: s.textContent, lignes,
      rogne: s.scrollHeight > s.clientHeight + 1,
      ow: cs.overflowWrap, hyphens: cs.hyphens, ws: cs.whiteSpace,
      textOverflow: cs.textOverflow, clamp: cs.webkitLineClamp,
      boutonL: Math.round(b.getBoundingClientRect().width),
      boutonMinW: getComputedStyle(b).minWidth, boutonFlex: getComputedStyle(b).flex,
    });
  }
  return {
    da: true,
    barreH: Math.round(br.height * 10) / 10,
    platzH: platz ? getComputedStyle(platz).height : null,
    lang: document.documentElement.lang,
    labels: out,
  };
})()`;

/** ④ LA QM-FREIGABE, LUE ET NON TOUCHEE. */
const MESURE_FREIGABE = `(() => {
  const st = document.querySelector('[data-testid="kvb-freigabe-stand"]');
  const fr = document.querySelector('[data-testid="kvb-freigeben"]');
  const zu = document.querySelector('[data-testid="kvb-freigabe-zurueckziehen"]');
  const wer = document.querySelector('[data-testid="kvb-freigabe-wer"]');
  const zone = document.querySelector('[data-anker="kontrolle.freigabe"]');
  if (!st && !zone && !wer) return { da: false };
  return {
    da: true,
    stand: st ? (st.textContent || "").trim() : null,
    standKlasse: st ? st.className : null,
    freigebenText: fr ? (fr.textContent || "").replace(/\\s+/g, " ").trim() : null,
    zurueckText: zu ? (zu.textContent || "").trim() : null,
    werText: wer ? (wer.textContent || "").replace(/\\s+/g, " ").trim() : null,
    zoneBoite: zone ? (() => { const r = zone.getBoundingClientRect();
      return { w: Math.round(r.width), h: Math.round(r.height) }; })() : null,
  };
})()`;

/** ⑤ LA SECTION AUDIT-PROBE. */
const MESURE_AUDIT = `(() => {
  const z = document.querySelector('[data-anker="akte.audit-schirm"]');
  if (!z) return { da: false };
  const t = z.querySelector('[data-anker="akte.audit-zeilen"]');
  const bilan = z.querySelector('[data-anker="akte.audit-bilanz"]');
  const depart = z.querySelector('[data-anker="akte.audit-noch-nicht"]');
  const r = z.getBoundingClientRect();
  return {
    da: true,
    hauteur: Math.round(r.height),
    departText: depart ? (depart.textContent || "").trim() : null,
    gesten: [...z.querySelectorAll('[data-anker^="akte.audit-"][data-anker$="-starten"], [data-anker="akte.audit-paket-vorbereiten"]')]
      .map((b) => ({ anker: b.dataset.anker, t: (b.textContent || "").trim(), dis: !!b.disabled })),
    zeilen: t ? [...t.querySelectorAll("tbody tr")].map((tr) => ({
      punkt: tr.dataset.punkt,
      bezeichnung: (tr.cells[0].textContent || "").trim(),
      stand: (tr.cells[1].textContent || "").trim(),
      ergebnis: (tr.cells[2].textContent || "").replace(/\\s+/g, " ").trim(),
    })) : null,
    bilanText: bilan ? (bilan.textContent || "").replace(/\\s+/g, " ").trim() : null,
    sagtVollstaendig: /\\bvollständig\\b/i.test(z.textContent || "") && !/nicht vollständig/i.test(z.textContent || ""),
  };
})()`;

/** ATTENDRE LE FAIT, JAMAIS UNE DUREE (REZEPTE §7.7).
 *
 *  Paye le 01.10 sur ce meme sol : trois ecrans de la phase C rendaient encore
 *  « Wird geladen … » quand la sonde cherchait son bouton, et elle a conclu
 *  trois fois « rien a mesurer sur ce sol » — un vide du sol la ou il n y avait
 *  qu une mesure prise trop tot. C est la quatrieme fois de la journee qu une
 *  mesure devance ce qu elle mesure : apres un deploiement, apres un
 *  redimensionnement, apres un changement de langue, et ici apres une
 *  navigation.
 *
 *  Rend `{ pret, s, texte }` : `pret: false` apres le plafond n est PAS un
 *  rouge, c est un ecran qui n a pas fini de se peindre, et la sonde le dit.
 */
async function inhaltAbwarten(page, o, sekunden = 20) {
  const fin = Date.now() + sekunden * 1000;
  let texte = "";
  for (;;) {
    texte = await page.evaluate(() => {
      const z = document.querySelector(".content") || document.querySelector("main");
      return z ? (z.textContent || "").replace(/\s+/g, " ").trim() : "";
    });
    const charge = /Wird geladen|Chargement|Loading|Yükleniyor|Wczytywanie|Se încarcă/i.test(texte);
    if ((texte && !charge) || Date.now() > fin) {
      return { pret: !!texte && !charge, s: Math.round((sekunden * 1000 - (fin - Date.now())) / 100) / 10,
        texte: texte.slice(0, 120) };
    }
    await o.attendre(500);
  }
}

/** Le premier bouton atteignable qui porte ce `data-anker`, clique a la
 *  FEUILLE : viser l emballage fait un clic qui ne touche rien
 *  ([[clic-sur-l-emballage]]). Rend le rectangle, pour qu un clic hors ecran
 *  ne passe jamais pour un geste ([[clic-hors-ecran-vert]]). */
async function klickAnker(page, anker) {
  return page.evaluate((a) => {
    const b = document.querySelector(`[data-anker="${a}"]`);
    if (!b) return { ok: false, grund: `aucun ${a} a l ecran` };
    b.scrollIntoView({ block: "center", behavior: "instant" });
    const r = b.getBoundingClientRect();
    const au = document.elementFromPoint(Math.round(r.left + r.width / 2), Math.round(r.top + r.height / 2));
    if (!au || !(au === b || b.contains(au) || au.contains(b))) {
      return { ok: false, grund: `le point du geste rend « ${au ? au.tagName : "null"} »` };
    }
    b.click();
    return { ok: true, boite: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } };
  }, anker);
}

export const probe = {
  nom: "w270-vier-punkte-und-audit",
  braucht: "sitzung",
  origine: "Wortlaut 270 ①②③ (revue premium du 30.09) et mission S5 (Audit-Probe, concept DB R16) — mesure d ecran sur staging, en lecture",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil arrive connecte${maison.ok ? ` (${maison.wo})` : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role Administrator est actif");

    // ---------------------------------------------------------------
    //  ① LES ONGLETS DES LEISTUNGSNACHWEISE
    // ---------------------------------------------------------------
    // LA VUE, ET PAS LE LIBELLE. `naviZu` apparie le libelle apres avoir retire
    // un badge NUMERIQUE en queue (`_a9-navi.mjs` l.233) — et seulement
    // numerique. Or une entree dont le compte n a pas ete mesure porte un
    // TIRET CADRATIN (`grp-alert-stumm`), et la comparaison echoue : la
    // fenetre 2 l a mesure ce matin sur « Unterkunft », et mon premier tour
    // sur « Berichte ». `data-view` est le seul nom unique du menu, et
    // `naviZu` le prefere des qu on le lui donne. Les trois identifiants
    // viennent de NAVG, lus et non devines.
    const versLn = await naviZu(page, o, "PLANUNG", "Leistungsnachweise", { vue: "ln" });
    o.mesure("w270_navi_ln", versLn);
    o.ok(versLn.ok, `① l ecran des Leistungsnachweise s ouvre${versLn.ok ? "" : ` — ${versLn.grund}`}`);
    if (versLn.ok) {
      await page.setViewport(BUREAU);
      await o.attendre(1200);
      const bureau = await evaluateGeduldig(page, MESURE_REITER);
      o.mesure("w270_reiter_1280", bureau);
      if (bureau.da) {
        o.ok(bureau.flexWrap === "wrap" && !bureau.defile,
          `① au bureau, la rangee revient a la ligne et ne defile pas (wrap : ${bureau.flexWrap}, defile : ${bureau.defile})`);
      }

      await page.setViewport(TEL);
      await o.attendre(1600);
      const tel = await evaluateGeduldig(page, MESURE_REITER);
      o.mesure("w270_reiter_375", tel);
      o.ok(tel.da, `① la rangee des onglets est a l ecran a 375 px${tel.da ? ` (${tel.nb} onglets)` : ""}`);
      if (tel.da) {
        o.ok(tel.lignes === 1,
          `① a 375 px, les ${tel.nb} onglets tiennent sur UNE ligne (lignes mesurees : ${tel.lignes})`);
        o.ok(tel.flexWrap === "nowrap" && tel.overflowX === "auto",
          `① la rangee ne revient pas a la ligne et defile dans son cadre (wrap : ${tel.flexWrap}, overflow-x : ${tel.overflowX})`);
        o.ok(tel.defile === true,
          `① elle defile vraiment : ${tel.scrollW} px de contenu pour ${tel.clientW} px de cadre`);
        o.ok(tel.pageDeborde === false,
          "① et la PAGE ne deborde pas : seule la rangee bouge");
        o.ok(tel.aktivImRahmen !== false,
          `① l onglet ouvert est dans le cadre (${tel.aktivImRahmen})`);
      }
    }

    // ---------------------------------------------------------------
    //  ③ LES LIBELLES DE LA BARRE MOBILE (on est deja a 375 px)
    // ---------------------------------------------------------------
    const mob = await evaluateGeduldig(page, MESURE_MOBBAR);
    o.mesure("w270_mobbar_375", mob);
    o.ok(mob.da, "③ la barre mobile est rendue a 375 px");
    if (mob.da && mob.labels.length) {
      const rognes = mob.labels.filter((l) => l.rogne).map((l) => l.texte);
      const ellipsis = mob.labels.filter((l) => l.textOverflow === "ellipsis").map((l) => l.texte);
      const anywhere = mob.labels.filter((l) => l.ow === "anywhere").map((l) => l.texte);
      const troisLignes = mob.labels.filter((l) => l.lignes > 2).map((l) => l.texte);
      o.ok(ellipsis.length === 0,
        `③ aucun libelle ne porte de points de suspension (fautifs : ${JSON.stringify(ellipsis)})`);
      o.ok(anywhere.length === 0,
        `③ la coupure est « break-word », jamais « anywhere » (fautifs : ${JSON.stringify(anywhere)})`);
      o.ok(troisLignes.length === 0,
        `③ aucun libelle ne depasse DEUX lignes rendues (fautifs : ${JSON.stringify(troisLignes)})`);
      o.ok(rognes.length === 0,
        `③ aucun libelle de la barre ne perd sa fin (fautifs : ${JSON.stringify(rognes)})`);
      o.ok(mob.barreH <= 64,
        `③ la barre tient dans les 64 px que .mobbar-platz lui reserve (mesure : ${mob.barreH} px, reserve : ${mob.platzH})`);
      o.ok(mob.labels.every((l) => l.boutonMinW === "0px"),
        "③ chaque bouton garde sa largeur minimale a 0 : le libelle ne pousse pas la barre");
    }
    await page.setViewport(BUREAU);
    await o.attendre(1200);

    // ---------------------------------------------------------------
    //  ② LE CHAMP DE FICHIER DU BERICHT-LESER
    // ---------------------------------------------------------------
    const versBer = await naviZu(page, o, "GESCHÄFTSFÜHRUNG", "Berichte", { vue: "berichte" });
    o.mesure("w270_navi_berichte", versBer);
    o.ok(versBer.ok, `② l ecran des Berichte s ouvre${versBer.ok ? "" : ` — ${versBer.grund}`}`);
    if (versBer.ok) {
      const pret = await inhaltAbwarten(page, o);
      o.mesure("w270_berichte_geladen", pret);
      o.ok(pret.pret, `② l ecran des Berichte a fini de se peindre en ${pret.s} s`
        + `${pret.pret ? "" : ` — il dit encore « ${pret.texte} »`}`);
      const ouvert = await page.evaluate(() => {
        const b = [...document.querySelectorAll("button")].find((x) => /📖/.test(x.textContent || ""));
        if (!b) {
          // CE QU ON A VU, et pas seulement ce qu on n a pas trouve : un
          // « rien a mesurer » muet ne se distingue pas d une sonde qui
          // cherche au mauvais endroit.
          return { ok: false, grund: "aucun rapport a lire sur ce sol" };
        }
        b.scrollIntoView({ block: "center", behavior: "instant" });
        b.click();
        return { ok: true };
      });
      o.mesure("w270_bericht_geoeffnet", ouvert);
      if (!ouvert.ok) {
        const vu = await evaluateGeduldig(page, VU);
        o.mesure("w270_berichte_vu", vu);
        o.ok(true, `② RIEN A MESURER ICI : ${ouvert.grund} — ce n est pas un defaut de l ecran`
          + ` (l ecran porte ${vu.boutons} boutons ; debut : « ${String(vu.texte).slice(0, 90)} »)`);
      } else {
        await o.attendre(2000);
        const blr = await evaluateGeduldig(page, MESURE_BLR);
        o.mesure("w270_blr_1280", blr);
        o.ok(blr.da, "② la zone de depot du Bericht-Leser est rendue");
        if (blr.da) {
          o.ok(blr.feldDa === true && blr.feldDisplay === "none",
            `② le champ natif EXISTE et reste cache (present : ${blr.feldDa}, display : ${blr.feldDisplay})`);
          o.ok(blr.knopfDa === true && !!blr.knopfText,
            `② le bouton de la maison est la, avec son texte (« ${blr.knopfText} »)`);
          o.ok(blr.knopfGesperrt !== true || !!blr.knopfGrund,
            "② un bouton ferme dit toujours son motif");
          o.ok(blr.knopfAlign === "flex-start",
            `② au bureau, le bouton garde sa largeur (align-self : ${blr.knopfAlign})`);

          await page.setViewport(TEL);
          await o.attendre(1600);
          const blrTel = await evaluateGeduldig(page, MESURE_BLR);
          o.mesure("w270_blr_375", blrTel);
          if (blrTel.da) {
            o.ok(blrTel.feldDisplay === "none", "② a 375 px le champ natif reste cache");
            o.ok(blrTel.knopfAlign === "stretch",
              `② a 375 px le bouton prend la largeur, sur la ligne au pouce (align-self : ${blrTel.knopfAlign})`);
            o.ok(blrTel.knopfBoite != null && blrTel.knopfBoite.h >= 44,
              `② et il garde la cible au pouce (hauteur : ${blrTel.knopfBoite && blrTel.knopfBoite.h} px)`);
          }
          await page.setViewport(BUREAU);
          await o.attendre(1200);
        }
      }
    }

    // ---------------------------------------------------------------
    //  ④ LA QM-FREIGABE ET ⑤ LA SECTION AUDIT-PROBE
    // ---------------------------------------------------------------
    const versPost = await naviZu(page, o, "PLANUNG", "Baustellen-Postfach", { vue: "postfach" });
    o.mesure("w270_navi_postfach", versPost);
    o.ok(versPost.ok, `④ le Baustellen-Postfach s ouvre${versPost.ok ? "" : ` — ${versPost.grund}`}`);
    if (!versPost.ok) return;

    // ④ — la Kontrolle, en LECTURE : on n appuie sur aucun bouton de liberation.
    const pretPost = await inhaltAbwarten(page, o);
    o.mesure("w270_postfach_geladen", pretPost);
    o.ok(pretPost.pret, `④ le Baustellen-Postfach a fini de se peindre en ${pretPost.s} s`
      + `${pretPost.pret ? "" : ` — il dit encore « ${pretPost.texte} »`}`);
    const versKon = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")]
        .find((x) => /Baustellenkontrolle für diese Baustelle vorbereiten/.test(x.getAttribute("title") || ""));
      if (!b) {
        return { ok: false, grund: "aucune Baustelle avec une Kontrolle a preparer sur ce sol" };
      }
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true };
    });
    o.mesure("w270_kontrolle_geoeffnet", versKon);
    if (!versKon.ok) {
      const vu = await evaluateGeduldig(page, VU);
      o.mesure("w270_kontrolle_vu", vu);
      o.ok(true, `④ RIEN A MESURER ICI : ${versKon.grund} — ce n est pas un defaut de l ecran`
        + ` (l ecran porte ${vu.boutons} boutons ; debut : « ${String(vu.texte).slice(0, 90)} »)`);
    } else {
      await o.attendre(2400);
      const fg = await evaluateGeduldig(page, MESURE_FREIGABE);
      o.mesure("w270_freigabe", fg);
      o.ok(fg.da, "④ l ecran de la Kontrolle porte la zone de la QM-Freigabe");
      if (fg.da) {
        o.ok(fg.stand !== null && fg.stand !== "",
          `④ l etat de la liberation est ECRIT, jamais vide (« ${fg.stand} »)`);
        o.ok(fg.stand !== "Wird gelesen …",
          "④ et il est LU : « Wird gelesen … » apres deux secondes serait une lecture qui n aboutit pas");
        o.ok(!!fg.freigebenText || !!fg.zurueckText || !!fg.werText,
          "④ l ecran propose le geste a qui en a le droit, ou NOMME qui l a");
        if (fg.freigebenText) {
          o.ok(/[0-9]/.test(fg.freigebenText),
            `④ le bouton de liberation porte SA version (« ${fg.freigebenText} »)`);
        }
      }
      // On referme la Kontrolle pour revenir au Postfach.
      await klickAnker(page, "kontrolle.schliessen");
      await o.attendre(1600);
    }

    // ⑤ — l AKTE et sa section Audit-Probe.
    const versAkte = await page.evaluate(() => {
      const b = [...document.querySelectorAll("button")]
        .find((x) => /Akte dieser Baustelle öffnen/.test(x.getAttribute("title") || ""));
      if (!b) {
        return { ok: false, grund: "aucune Baustelle avec une AKTE a ouvrir sur ce sol" };
      }
      b.scrollIntoView({ block: "center", behavior: "instant" });
      b.click();
      return { ok: true };
    });
    o.mesure("w270_akte_geoeffnet", versAkte);
    if (!versAkte.ok) {
      const vu = await evaluateGeduldig(page, VU);
      o.mesure("w270_akte_vu", vu);
      o.ok(true, `⑤ RIEN A MESURER ICI : ${versAkte.grund} — ce n est pas un defaut de l ecran`
        + ` (l ecran porte ${vu.boutons} boutons ; debut : « ${String(vu.texte).slice(0, 90)} »)`);
      return;
    }
    await o.attendre(2400);

    const avant = await evaluateGeduldig(page, MESURE_AUDIT);
    o.mesure("w270_audit_avant", avant);
    o.ok(avant.da, "⑤ l AKTE porte la section Audit-Probe");
    if (!avant.da) return;
    o.ok(avant.zeilen === null && !!avant.departText,
      `⑤ AVANT tout geste, elle dit qu elle n a rien lu, et ne montre AUCUNE ligne (« ${avant.departText} »)`);
    o.ok(avant.gesten.length === 2,
      `⑤ ses deux gestes sont la (${JSON.stringify(avant.gesten.map((g) => g.t))})`);

    const geste = await klickAnker(page, "akte.audit-probe-starten");
    o.mesure("w270_audit_geste", geste);
    o.ok(geste.ok, `⑤ le geste « Audit-Probe » est atteignable${geste.ok ? "" : ` — ${geste.grund}`}`);
    if (!geste.ok) return;
    await o.attendre(2000);

    const apres = await evaluateGeduldig(page, MESURE_AUDIT);
    o.mesure("w270_audit_apres", apres);
    o.ok(Array.isArray(apres.zeilen) && apres.zeilen.length === 6,
      `⑤ l examen rend SIX points, ceux du tableau du concept (lus : ${apres.zeilen ? apres.zeilen.length : "aucun"})`);
    if (Array.isArray(apres.zeilen)) {
      const sansStand = apres.zeilen.filter((z) => !z.stand).map((z) => z.punkt);
      const sansErgebnis = apres.zeilen.filter((z) => !z.ergebnis).map((z) => z.punkt);
      o.ok(sansStand.length === 0,
        `⑤ chaque ligne porte sa pastille (muettes : ${JSON.stringify(sansStand)})`);
      o.ok(sansErgebnis.length === 0,
        `⑤ chaque ligne porte son resultat (muettes : ${JSON.stringify(sansErgebnis)})`);
      // Les sources que CET ecran ne lit pas doivent se dire « non evaluees »
      // et NOMMER ce qui manque : un ecran qui rendrait six lignes vertes sans
      // avoir rien lu serait le defaut que tout ce travail ferme.
      const nonEvaluees = apres.zeilen.filter((z) => /nicht bewertet|non évalué|not assessed/i.test(z.stand));
      o.ok(nonEvaluees.every((z) => /nicht gelesen|wurden nicht|Eingangsdatum/i.test(z.ergebnis)),
        `⑤ chaque point NON EVALUE nomme la source qui manque (${JSON.stringify(nonEvaluees.map((z) => z.punkt))})`);
    }
    o.ok(!!apres.bilanText && /[0-9]/.test(apres.bilanText),
      `⑤ le bilan compte les couverts, les ouverts et les non evalues (« ${apres.bilanText} »)`);
    o.ok(apres.sagtVollstaendig === false,
      "⑤ et la section ne dit JAMAIS « vollständig » : un export reussi n est pas un dossier complet");
  },
};
