// ============================================================
//  03.09.2026 (ronde 4, couloir A) — R22 · A9 : LE DATENCENTER A L'ECRAN.
//
//  D'OU VIENT LE SOLL. Rubrique `am_schirm` de R22 : « Tout ce qui se
//  mesure en logique l'est (badge, bandeau KPI, corbeille, colonnes, tri,
//  recherche). Ce que la ronde doit sonder : ECRAN Datencenter, PROFIL GF
//  (droit de regard global) ; GESTE : poser la meme Rechnungs-Nr sur deux
//  Kaesten de deux semaines, puis ouvrir le bouton PRUEFUNG ; ATTENDU : un
//  bouton « ⧉ n Dubletten », un groupe ORANGE (jamais rouge : le module
//  rapproche, il ne tranche pas) portant « gleicher Lieferant und gleiche
//  Belegnummer », le montant dans le titre, un lien « ansehen » par piece. »
//
//  CE QUE CETTE SONDE MESURE, ET CE QU'ELLE NE MESURE PAS. Le cadre SCHIRM
//  interdit de SEMER (« une sonde ne SEME rien et ne detruit rien ») : poser
//  deux Rechnungen jumelles sur deux Kaesten est une ECRITURE, donc hors de
//  cette sonde — la part « dublette fabriquee » part en `sans_mesure`, dite
//  comme telle, jamais deguisee en vert. Ce qui reste, et qui n'a jamais ete
//  vu a l'ecran, se mesure ici :
//    ① l'ecran Datencenter se REND pour le profil au droit de regard global ;
//    ② le bouton de PRUEFUNG existe, se nomme, et s'OUVRE (l'ecran de
//       rapprochement est atteignable — c'est le prealable de tout le reste) ;
//    ③ le panneau ouvert ne CRIE pas : aucune de ses boites ne porte la
//       couleur du refus (rouge) — le module rapproche, il ne tranche pas ;
//       si une dublette REELLE est deja au dossier, son groupe est ORANGE et
//       porte son motif, et la sonde le lit alors pour de bon ;
//    ④ les trois lois de l'Oeil sur cet ecran (poste, telephone 390 et 360).
//
//  LA COULEUR SE LIT EN PIXELS, PAS EN CLASSE. Un nom de classe se renomme ;
//  la teinte que l'oeil recoit, non. On lit `getComputedStyle` de chaque
//  boite du panneau et on classe la teinte par sa dominante (rouge franc =
//  r nettement au-dessus de g et b ; orange = r haut, g moyen, b bas).
// ============================================================
import { assurerAdministrator, naviZu, aufDerMaison, matriceSurEcran, HANDY, HANDY360, ARBEITSPLATZ } from "./_a9-navi.mjs";

/** Ouvre le rapprochement : le bouton porte la loupe et/ou le mot
 *  « Pruefung ». On rend CE QU'ON A VU (les libelles lus), pour qu'un
 *  rouge nomme l'ecran au lieu de dire « bouton absent ». */
const CHERCHE_PRUEFUNG = () => {
  const vus = [...document.querySelectorAll("button, [role=button], a")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; })
    .map((e) => ({ t: (e.innerText || e.getAttribute("aria-label") || "").replace(/\s+/g, " ").trim().slice(0, 40) }))
    .filter((x) => x.t);
  // 05.09 : depuis S68 (nuit des 100 scenarios) CHAQUE ligne du Datencenter porte
  // un bouton « 🔍 Prüfen » (DokumentPruefDialog) — la loupe seule ne designe
  // plus le rapprochement. Le panneau, c'est la SECTION dont le titre est
  // « PRÜFUNG » (DokumentPruefung.jsx) ; on ouvre son onglet « Dubletten » s'il
  // existe, sinon son premier onglet.
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  const sektion = [...document.querySelectorAll("section.sec")]
    .find((s) => /^pr[üu]fung$/i.test(((s.querySelector(".sec-t") || {}).innerText || "").replace(/\s+/g, " ").trim()));
  const onglets = sektion ? [...sektion.querySelectorAll(".sec-h button")].filter(sichtbar) : [];
  const cible = onglets.find((e) => /dubletten/i.test(e.innerText || "")) || onglets[0]
    || [...document.querySelectorAll("button, [role=button]")].filter(sichtbar)
      .find((e) => /pr[üu]fung/i.test(e.innerText || "") && !/pr[üu]fen/i.test(e.innerText || ""));
  if (cible) { cible.scrollIntoView({ block: "center" }); cible.click(); }
  return { ouvert: !!cible, libelle: cible ? (cible.innerText || "").replace(/\s+/g, " ").trim() : null,
    boutons_lus: vus.slice(0, 40) };
};

/** LA TEINTE DES BOITES DU PANNEAU. Rouge franc : r >= 150 et r - g >= 60
 *  et r - b >= 60 avec g bas (< 110). Orange : r >= 170, g entre 90 et 190,
 *  b < 110. Les deux bornes sont ecrites une fois, ici, et le detail brut
 *  part au rapport : un verdict de couleur doit pouvoir se relire. */
const MESURE_TEINTES = () => {
  const rgb = (s) => { const m = /rgba?\(([^)]+)\)/.exec(s || ""); if (!m) return null;
    const p = m[1].split(",").map((x) => parseFloat(x)); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const boites = [...document.querySelectorAll("div, section, li, tr, span")]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 40 && r.height > 14; })
    .slice(0, 900);
  const out = { rouges: [], oranges: [], lus: 0 };
  for (const e of boites) {
    const s = getComputedStyle(e);
    for (const [quoi, val] of [["fond", s.backgroundColor], ["bord", s.borderTopColor], ["texte", s.color]]) {
      const c = rgb(val);
      if (!c || c.a < 0.2) continue;
      out.lus += 1;
      const t = (e.innerText || "").replace(/\s+/g, " ").trim().slice(0, 60);
      if (!t) continue;
      if (c.r >= 150 && c.r - c.g >= 60 && c.r - c.b >= 60 && c.g < 110)
        out.rouges.push({ quoi, rgb: [c.r, c.g, c.b], texte: t });
      // 10.09.2026 — l'orange de la maison est l'AMBRE du chip « SEHR WAHRSCHEINLICH » :
      // texte rgb(138, 81, 25) sur fond rgb(248, 239, 227). La borne d'avant (r >= 170,
      // g >= 90) ne le voyait pas ; celle-ci le voit sans confondre le rouge (g < 60).
      else if (c.r >= 120 && c.g >= 60 && c.r - c.g >= 40 && c.g - c.b >= 30 && c.b < 110)
        out.oranges.push({ quoi, rgb: [c.r, c.g, c.b], texte: t });
    }
  }
  out.rouges = out.rouges.slice(0, 10);
  out.oranges = out.oranges.slice(0, 10);
  return out;
};

const MESURE_DUBLETTE = () => {
  const corps = (document.body.innerText || "").replace(/\s+/g, " ");
  return {
    mot_dubletten: /Dublette/i.test(corps),
    // 10.09.2026 — LES QUATRE MOTIFS DE `dubletten()` (qualitaet.js), pas le seul
    // ②. Sur staging les Dubletten sont les traces d'export du Lohn-Monat (④ :
    // « gleicher Name, gleiche Zuordnung, gleicher Tag ») ; exiger ② rougissait l'instrument.
    mot_motif: /identische Datei \(Prüfsumme\)|gleicher Lieferant und gleiche Belegnummer|gleicher Lieferant, gleicher Betrag, gleicher Tag|gleicher Name, gleiche Zuordnung, gleicher Tag/i.test(corps),
    liens_ansehen: [...document.querySelectorAll("button, a")]
      .filter((e) => /ansehen/i.test(e.innerText || "")).length,
    extrait: corps.slice(0, 400),
  };
};

export const probe = {
  nom: "a9-r22-datencenter-oeil",
  braucht: "sitzung",
  origine: "R22 · A9 — Datencenter : le rapprochement s'ouvre, ne crie pas en rouge, et l'ecran tient les trois lois de l'Oeil",
  joue: async (page, o) => {
    await page.goto(o.base, { waitUntil: "networkidle2" });
    const maison = await aufDerMaison(page, o);
    o.ok(maison.ok, `le profil V10 arrive connecte${maison.ok ? "" : ` — ${maison.grund}`}`);
    if (!maison.ok) return;
    o.ok(await assurerAdministrator(page, o), "le role au droit de regard global est actif (le Datencenter lui est offert)");

    const nav = await naviZu(page, o, "PLANUNG", "Datencenter");
    o.mesure("r22_navigation", nav);
    o.ok(nav.ok, `l'ecran « Datencenter » se rend${nav.ok ? "" : ` — ${nav.grund || `actif : ${nav.aktiv}`}`}`);
    if (!nav.ok) return;
    await o.attendre(2500);

    // ④ les trois lois de l'Oeil AVANT d'ouvrir le panneau : l'ecran de
    //    travail se juge dans son etat ordinaire, pas dans un tiroir ouvert.
    await matriceSurEcran(page, o, "r22-datencenter", [ARBEITSPLATZ, HANDY, HANDY360]);

    // ② le rapprochement s'ouvre.
    const p = await page.evaluate(CHERCHE_PRUEFUNG);
    o.mesure("r22_pruefung", p);
    if (!p.ouvert) {
      // 03.09.2026 (ronde 4) — L'ABSENCE DU PANNEAU N'EST PAS UN DEFAUT, ET
      // L'ASSERTION QUI LE DISAIT ETAIT LA MIENNE. Le premier lauf de cette
      // sonde a rendu ROUGE sur « le rapprochement est offert » : le panneau
      // PRÜFUNG ne se monte QUE s'il a quelque chose a dire (aucune dublette,
      // aucune piece incomplete, aucun defaut, rien d'expire →
      // DokumentPruefung.jsx l.123 rend `null`). Sur le sol de demonstration,
      // rien de tout cela n'existe : exiger le panneau, c'est exiger un
      // desordre. Le fait est donc MESURE, et la sonde ne juge que ce qui est
      // rendu — fabriquer la dublette serait une ECRITURE, hors du cadre.
      o.mesure("r22_pruefung_absente",
        "le panneau PRÜFUNG n'est pas monte : l'ecran n'a AUCUNE dublette, piece incomplete, defaut ni document expire a signaler."
        + " Le geste qui le ferait naitre (deux Rechnungen jumelles sur deux Kaesten) est une ECRITURE — sans_mesure.");
      return;
    }
    o.ok(p.ouvert, `le rapprochement (« PRÜFUNG », loupe) est offert et s'ouvre — libelle lu : ${JSON.stringify(p.libelle)}`);
    await o.attendre(2200);
    // 10.09.2026 — SANS DUBLETTE, PAS D'ONGLET « DUBLETTEN » (DokumentPruefung.jsx :
    // `doppelt.length > 0 &&`). Le panneau s'ouvre alors sur son premier onglet —
    // « Qualität » — dont les pièces « nicht verwendbar » sont ROUGES par
    // construction (une pièce inutilisable se dit en rouge). La loi « aucune
    // boîte rouge » est celle du RAPPROCHEMENT, pas de la qualité : elle ne se
    // juge que sur l'onglet Dubletten. Depuis le fix du 10.09 (les versions
    // archivées d'un export ne sont plus des doublons), staging n'a plus de
    // Dublette : le fait est DIT, il ne se maquille ni en vert ni en rouge.
    if (!/dubletten/i.test(p.libelle || "")) {
      o.mesure("r22_dubletten_absentes",
        `le panneau PRÜFUNG n'offre pas d'onglet « Dubletten » (ouvert : ${JSON.stringify(p.libelle)}) — aucune dublette au dossier ; la loi du rapprochement (ni rouge, motif, orange) est sans mesure`);
      return;
    }

    // ③ le panneau ne crie pas.
    const teintes = await page.evaluate(MESURE_TEINTES);
    const dub = await page.evaluate(MESURE_DUBLETTE);
    // 10.09.2026 — CE QUE LE PANNEAU REND VRAIMENT : chaque `.kf-item` de la
    // section PRÜFUNG, sa classe, son texte et ses couleurs calculées. Un
    // verdict de couleur ou de motif doit pouvoir se relire sur ce brut.
    const brut = await page.evaluate(() => {
      const sek = [...document.querySelectorAll("section.sec")]
        .find((x) => /^pr[üu]fung$/i.test(((x.querySelector(".sec-t") || {}).innerText || "").replace(/\s+/g, " ").trim()));
      if (!sek) return { section: false };
      const items = [...sek.querySelectorAll(".kf-item")].slice(0, 8).map((e) => {
        const s = getComputedStyle(e); const chip = e.querySelector(".kf-chip"); const cs = chip ? getComputedStyle(chip) : null;
        return { klasse: e.className, fond: s.backgroundColor, bord: s.borderTopColor, farbe: s.color,
          chip: chip ? { klasse: chip.className, fond: cs.backgroundColor, farbe: cs.color, text: chip.innerText.trim() } : null,
          text: (e.innerText || "").replace(/\s+/g, " ").slice(0, 200) };
      });
      const tabs = [...sek.querySelectorAll(".sec-h button")].map((b) => ({ t: (b.innerText || "").trim(), on: b.className.includes("on"), pressed: b.getAttribute("aria-pressed") }));
      return { section: true, tabs, items, text: (sek.innerText || "").replace(/\s+/g, " ").slice(0, 600) };
    });
    o.mesure("r22_panneau_brut", brut);
    o.mesure("r22_teintes_du_panneau", teintes);
    o.mesure("r22_dublette_au_dossier", dub);
    o.ok(teintes.rouges.length === 0,
      "le panneau de rapprochement ne porte AUCUNE boite rouge (le module rapproche, il ne tranche pas)"
      + ` — fautifs : ${JSON.stringify(teintes.rouges)}`);
    if (dub.mot_dubletten) {
      o.ok(dub.mot_motif, "une dublette REELLE est au dossier : son groupe porte l'un des quatre motifs de qualitaet.js (Prüfsumme · Lieferant+Belegnummer · Lieferant+Betrag+Tag · Name+Zuordnung+Tag)");
      o.ok(teintes.oranges.length > 0, `une dublette REELLE est au dossier : son groupe est ORANGE (oranges lus : ${teintes.oranges.length})`);
      o.ok(dub.liens_ansehen > 0, `une dublette REELLE est au dossier : chaque piece porte son « ansehen » (liens lus : ${dub.liens_ansehen})`);
    } else {
      // Aucune dublette au sol : le fait est DIT, il ne se maquille pas en vert.
      o.mesure("r22_dublette_absente", "aucune dublette au dossier de demonstration — la part « fabriquer la dublette » est une ECRITURE, hors du cadre SCHIRM (sans_mesure)");
    }
  },
};
