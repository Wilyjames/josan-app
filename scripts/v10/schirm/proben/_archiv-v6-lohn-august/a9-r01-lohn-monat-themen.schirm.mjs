// ============================================================
//  03.09.2026 (ronde 4, couloir A) — R01 · A9 : LE LOHN-MONAT DANS LES DEUX
//  THEMES, ET SON CADRE.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R01 : « ecran Lohn, onglet
//  Lohn-Monat, largeurs 360 / 768 / 1440 ET LES DEUX THEMES ; le tableau
//  defile dans son cadre .tbl-wrap, aucun montant tronque, la colonne
//  Auszahlung lisible entiere, et les bandeaux « Lohn-Freigabe gesperrt
//  (…) : » et « Lohn-Freigabe wartet auf Klärung : » visibles sans couper
//  leur texte. »
//
//  CE QUI EST DEJA TENU, ET QU'ON NE REMESURE PAS. `lohn-ecran-oeil` joue
//  DEJA cet ecran aux trois largeurs (375 / 768 / 1440) avec les trois lois
//  de l'Oeil, et `lohn-a1-freigabe-gesperrt` joue le bandeau de blocage sur
//  le fond. Ce qui n'a JAMAIS ete joue, c'est la SECONDE DIMENSION de la
//  rubrique — LE THEME. Un contraste ne se lit pas dans le theme clair : le
//  bandeau qui disparait dans le sombre, le montant que le fond avale, le
//  cadre qui perd sa bordure ne se voient qu'en basculant. Cette sonde
//  bascule (bouton « Hell / Dunkel »), remesure, et REND LE THEME AU CADRE.
//
//  CE QU'ELLE MESURE, PRECISEMENT, DANS CHAQUE THEME :
//    ① le tableau du mois defile DANS `.tbl-wrap` (le cadre nomme par la
//       rubrique existe, et c'est LUI qui porte le defilement) ;
//    ② aucun montant tronque dans sa boite (MESURE_TRONQUE du cadre) ;
//    ③ la colonne « Auszahlung » est lisible entiere — son en-tete ET sa
//       derniere cellule tiennent dans la fenetre, sans ellipse ;
//    ④ tout bandeau « Lohn-Freigabe … » present est visible et non coupe ;
//    ⑤ le contraste du texte sur son fond ne s'effondre pas (rapport WCAG
//       calcule, seuil 4.5 pour le texte courant) — la seule mesure qui
//       DEMANDE le theme sombre pour exister.
//
//  LE THEME REVIENT AU CADRE dans un `finally` : les sondes qui suivent
//  partagent ce navigateur et jugeraient un ecran qu'elles n'ont pas choisi.
// ============================================================
import { klickText } from "../../../gemeinsam.mjs";
import { assurerAdministrator, aufDerMaison, MESURE_TRONQUE } from "../_a9-navi.mjs";
import { monatMitZeileSuchen, monatFehlschlagSatz } from "../../lohn-monat-suchen.mjs";

const MA = "P-R01-VOLLZEIT";
const LARGEURS = [
  { nom: "handy360", largeur: 360, hauteur: 800 },
  { nom: "tablette768", largeur: 768, hauteur: 1024 },
  { nom: "arbeitsplatz1440", largeur: 1440, hauteur: 900 },
];

async function naviLohnAutomatisch(page, o) {
  const geste = async () => {
    await klickText(page, "Lohn");
    await o.attendre(1200);
    await klickText(page, "Lohn (automatisch)", { genau: true });
    for (let i = 0; i < 10; i++) {
      await o.attendre(600);
      const la = await page.evaluate(() => [...document.querySelectorAll("section.sec")]
        .some((s) => /LOHN-MONAT — AUTOMATISCH/.test((s.querySelector(".sec-t") || {}).innerText || "")));
      if (la) return true;
    }
    return false;
  };
  return (await geste()) || (await geste());
}

/** LE THEME COURANT, lu a la racine (jamais suppose au nombre de clics). */
const THEME_LU = () => {
  const r = document.documentElement;
  return { attribut: r.getAttribute("data-theme") || r.getAttribute("data-mode") || null,
    classe: String(r.className || "").slice(0, 60),
    fond: getComputedStyle(document.body).backgroundColor,
    encre: getComputedStyle(document.body).color };
};

/** LE CADRE, LA COLONNE, LES BANDEAUX ET LE CONTRASTE — une seule lecture,
 *  pour que le rapport dise l'etat COMPLET de l'ecran a cet instant. */
const MESURE_R01 = () => {
  const vis = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e);
    return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  const doc = document.scrollingElement || document.documentElement;

  // ① le cadre .tbl-wrap et le defilement.
  const cadres = [...document.querySelectorAll(".tbl-wrap")].filter(vis).map((w) => ({
    overflowX: getComputedStyle(w).overflowX,
    largeur: Math.round(w.clientWidth), contenu: Math.round(w.scrollWidth),
    defile: w.scrollWidth > w.clientWidth + 1,
  }));
  const tablesHorsCadre = [...document.querySelectorAll("table")].filter(vis)
    .filter((t) => t.scrollWidth > t.clientWidth + 1 && !t.closest(".tbl-wrap"))
    .map((t) => String(t.className || "").slice(0, 50));

  // ③ la colonne Auszahlung.
  let auszahlung = { entete: false, coupe_entete: null, cellules_coupees: [], derniere: null };
  const entetes = [...document.querySelectorAll("th")].filter(vis);
  const iAus = entetes.findIndex((t) => /auszahlung/i.test(t.innerText || ""));
  if (iAus >= 0) {
    const th = entetes[iAus];
    auszahlung.entete = true;
    auszahlung.coupe_entete = th.scrollWidth > th.clientWidth + 1;
    const tbl = th.closest("table");
    const col = tbl ? [...tbl.querySelectorAll("tbody tr")]
      .map((tr) => tr.children[iAus]).filter(Boolean).filter(vis) : [];
    auszahlung.cellules = col.length;
    auszahlung.derniere = col.length ? (col[col.length - 1].innerText || "").trim().slice(0, 30) : null;
    auszahlung.cellules_coupees = col.filter((c) => c.scrollWidth > c.clientWidth + 1)
      .map((c) => (c.innerText || "").trim().slice(0, 24)).slice(0, 6);
    const r = th.getBoundingClientRect();
    auszahlung.dans_la_fenetre = r.left >= -1 && r.right <= doc.clientWidth + 1;
  }

  // ④ les bandeaux « Lohn-Freigabe … ».
  const bandeaux = [...document.querySelectorAll("div, section, p, span")].filter(vis)
    .filter((e) => /Lohn-Freigabe/.test(e.innerText || ""))
    .filter((e) => ![...e.children].some((c) => /Lohn-Freigabe/.test(c.innerText || "")))
    .map((e) => ({ texte: (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 120),
      coupe: e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1,
      ellipse: getComputedStyle(e).textOverflow === "ellipsis" }))
    .slice(0, 6);

  // ⑤ le contraste du texte courant sur son fond.
  const rgb = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ""); if (!m) return null;
    const p = m[1].split(",").map(parseFloat); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  // 03.09.2026 (ronde 4, premier lauf de cette sonde) — UN FOND EN DEGRADE
  // N'EST PAS UN FOND LU. Cette remontee ne regardait que `backgroundColor` :
  // sur la barre laterale (fond en `background-image: linear-gradient(...)`,
  // `backgroundColor` = rgba(0,0,0,0)), elle traversait la barre et prenait la
  // creme du `body` — d'ou 174 « contrastes faibles » sur des textes clairs
  // poses sur du bleu nuit, un chiffre qui ne disait RIEN de l'ecran. Une
  // mesure qu'on ne sait pas faire ne se rend pas en rouge : quand un
  // degrade (ou une image) est rencontre en chemin, l'element est ECARTE et
  // COMPTE a part — le lecteur voit ce que l'instrument n'a pas su juger.
  const fondDe = (e) => { let a = e;
    while (a && a !== document.documentElement) {
      const s = getComputedStyle(a);
      if (s.backgroundImage && s.backgroundImage !== "none") return { degrade: true };
      const c = rgb(s.backgroundColor);
      if (c && c.a >= 0.9) return c;
      a = a.parentElement; }
    const corps = getComputedStyle(document.body);
    if (corps.backgroundImage && corps.backgroundImage !== "none") return { degrade: true };
    return rgb(corps.backgroundColor) || { r: 255, g: 255, b: 255, a: 1 }; };
  const faibles = [];
  let ecartes_degrade = 0;
  for (const e of [...document.querySelectorAll("td, th, .sec-t, label, p, span")].filter(vis).slice(0, 400)) {
    const t = (e.innerText || "").trim();
    if (!t || t.length > 60) continue;
    if ([...e.children].some((c) => (c.innerText || "").trim())) continue;
    const fg = rgb(getComputedStyle(e).color); if (!fg) continue;
    const bg = fondDe(e);
    if (bg.degrade) { ecartes_degrade += 1; continue; }
    const l1 = lum(fg), l2 = lum(bg);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
    if (ratio < 4.5) faibles.push({ texte: t.slice(0, 30), ratio: Math.round(ratio * 100) / 100,
      encre: [fg.r, fg.g, fg.b], fond: [bg.r, bg.g, bg.b] });
  }

  return { cadres, cadres_nb: cadres.length, tables_hors_cadre: tablesHorsCadre,
    page_defile: doc.scrollWidth > doc.clientWidth + 1,
    auszahlung, bandeaux, contraste_faibles: faibles.slice(0, 8), contraste_faibles_nb: faibles.length,
    contraste_ecartes_degrade: ecartes_degrade };
};

export const probe = {
  nom: "a9-r01-lohn-monat-themen",
  braucht: "sitzung",
  origine: "R01 · A9 — Lohn-Monat aux trois largeurs ET DANS LES DEUX THEMES : cadre .tbl-wrap, colonne Auszahlung, bandeaux Lohn-Freigabe, contraste",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role master est actif (l'ecran du Lohn lui est offert)");

    const pret = await naviLohnAutomatisch(page, o);
    o.ok(pret, "l'ecran « LOHN-MONAT — AUTOMATISCH » se rend");
    if (!pret) return;

    const recul = await monatMitZeileSuchen(page, o, MA);
    o.mesure("r01_choix_du_mois", recul);
    o.ok(recul.trouve, recul.trouve
      ? `le mois qui porte la ligne de ${MA} est ouvert avant toute lecture (${recul.mois}, ${recul.zeilen} ligne(s))`
      : monatFehlschlagSatz(MA, recul));

    const depart = await page.evaluate(THEME_LU);
    o.mesure("r01_theme_de_depart", depart);
    let bascule = 0;
    try {
      for (const theme of ["depart", "bascule"]) {
        if (theme === "bascule") {
          const clic = await page.evaluate(() => {
            const b = [...document.querySelectorAll("button")]
              .find((e) => /Hell \/ Dunkel/i.test(e.title || "") || /🌙|☀/.test(e.innerText || ""));
            if (!b) return false; b.click(); return true;
          });
          if (!clic) { o.mesure("r01_bascule_absente", "aucun bouton « Hell / Dunkel » a l'ecran — le second theme n'a pas pu se juger"); break; }
          bascule += 1;
          await o.attendre(1600);
        }
        const lu = await page.evaluate(THEME_LU);
        const nom = `${theme}(${lu.attribut || lu.classe || lu.fond})`;
        o.mesure(`r01_theme_${theme}`, lu);
        if (theme === "bascule") {
          o.ok(lu.fond !== depart.fond || lu.attribut !== depart.attribut,
            `le second theme est VRAIMENT un autre theme (fond ${depart.fond} → ${lu.fond})`);
        }
        for (const t of LARGEURS) {
          await page.setViewport({ width: t.largeur, height: t.hauteur, deviceScaleFactor: 1 });
          await o.attendre(1400);
          const m = await page.evaluate(MESURE_R01);
          const coupes = await page.evaluate(MESURE_TRONQUE);
          o.mesure(`r01_${theme}_${t.nom}`, { ...m, montants_coupes: coupes });

          o.ok(m.tables_hors_cadre.length === 0,
            `[${nom} @ ${t.nom}] tout tableau plus large que la fenetre defile dans son cadre .tbl-wrap`
            + ` — hors cadre : ${JSON.stringify(m.tables_hors_cadre)}`);
          o.ok(!m.page_defile,
            `[${nom} @ ${t.nom}] le corps de page ne defile pas horizontalement`);
          o.ok(coupes.length === 0,
            `[${nom} @ ${t.nom}] aucun montant tronque dans sa boite — fautifs : ${JSON.stringify(coupes.slice(0, 4))}`);
          if (m.auszahlung.entete) {
            o.ok(!m.auszahlung.coupe_entete && (m.auszahlung.cellules_coupees || []).length === 0,
              `[${nom} @ ${t.nom}] la colonne « Auszahlung » est lisible entiere`
              + ` (en-tete coupe : ${m.auszahlung.coupe_entete} ; cellules coupees : ${JSON.stringify(m.auszahlung.cellules_coupees)})`);
          }
          for (const b of m.bandeaux) {
            o.ok(!b.coupe, `[${nom} @ ${t.nom}] le bandeau « ${b.texte.slice(0, 48)}… » n'est pas coupe`);
          }
          o.ok(m.contraste_faibles_nb === 0,
            `[${nom} @ ${t.nom}] aucun texte sous le contraste 4.5:1`
            + ` — ${m.contraste_faibles_nb} fautif(s) sur fond PLEIN : ${JSON.stringify(m.contraste_faibles.slice(0, 4))}`
            + ` ; ${m.contraste_ecartes_degrade} texte(s) ecarte(s) faute de fond lisible (degrade ou image)`);
        }
      }
    } finally {
      // Le theme et le viewport reviennent au cadre : la sonde suivante
      // partage ce navigateur (lecon de matriceSurEcran, meme geste).
      await page.setViewport({ width: 1280, height: 900 });
      for (let i = 0; i < bascule; i++) {
        await page.evaluate(() => {
          const b = [...document.querySelectorAll("button")]
            .find((e) => /Hell \/ Dunkel/i.test(e.title || "") || /🌙|☀/.test(e.innerText || ""));
          if (b) b.click();
        });
        await o.attendre(900);
      }
    }
  },
};
