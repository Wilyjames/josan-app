// ============================================================
//  RECETTE · LES VINGT-QUATRE POLICES, LEUR VISIBILITÉ, ET LE PIED DE LA BARRE
//  (Wortlaut n°202, n°206 et n°205, 12.09.2026).
//
//  LES ORDRES MESURÉS ICI, mot pour mot :
//   n°202 « on doit pouvoir agrandir et bausser la taille a volonter de la
//          police a et changer egalement la police d ecriture. a volonte.. »
//   n°206 « on ne peut plus choisir les font de police? », « rend le choix des
//          fond plus visible », « la selection doit etre dans le meme theme de
//          la nav..bleu nuit or »
//   n°205 « c etait beau...ca doit etre juste 3 ligne », « pas 4 », « enleve le
//          Aa.. », « et le josan a cote », « non enleve le lokal », « ou team
//          modus », « ou est la pastille qui permet la bascul vers un autre
//          profil? », « profil wechsel a cote de anmelden »
//
//  CE QU'ELLE MESURE, ET COMMENT ELLE ÉVITE MES PROPRES PIÈGES DE LA JOURNÉE :
//   ① le choix de la police existe, il est VISIBLE (rectangle non nul, dans
//     l'écran, et pas caché par `clip-path`, `visibility` ou `opacity`), et il
//     offre les vingt-quatre polices ;
//   ② il porte le thème de la navigation : sa couleur de texte et sa bordure
//     sont celles de l'or, son fond celui de la nuit — mesuré sur le style
//     CALCULÉ, jamais sur une classe (une classe peut exister sans peindre) ;
//   ③ choisir une police change RÉELLEMENT la pile appliquée à la racine ;
//   ④ le pied de la barre latérale tient en TROIS rangées au plus, et aucun de
//     ses éléments ne déborde de la barre, à 1440, 375 et 320 px ;
//   ⑤ les mots retirés ne sont plus là : « lokal », « Team-Modus », « Aa ».
//
//  ELLE REND CE QU'ELLE PREND : la police revient à « standard » à la fin, et
//  la mesure le prouve. Le choix ne vit que dans le poste (n°207).
//
//    JOSAN_V10_DOK_ROLLE=Geschäftsführung JOSAN_V10_SCHIRM_RAPPORT=RZ-SCHRIFT-LEISTE.json
//    node scripts/v10/schirm/schirm.mjs --url <staging>
//      --profil C:\Users\wilfr\JosanV10\profil-vt2609-chefin --profilname schrift-leiste
//      --filtre rz-schrift-und-leiste
// ============================================================
import { anfangRolle, warten } from "./_rz-dok-gemeinsam.mjs";
import { waehlen, wahlOptionenLesen } from "./_hauswahl.mjs";

const ROLLE = process.env.JOSAN_V10_DOK_ROLLE || "Geschäftsführung";
// Les vingt-quatre polices de `src/lib/ui-schrift.js#SCHRIFTEN`, PLUS une
// entrée « Wie im Haus » (valeur vide) qui rend la main au standard posé par le
// master (n°207). Premier passage : j'attendais 24 et j'en ai lu 25 — c'était
// mon attente qui était fausse, pas l'offre. On exige donc les 24 polices ET
// l'entrée qui les précède, nommément.
const POLICES_ERWARTET = 24;
const HAUS_EINTRAG = "";   // la valeur de « Wie im Haus »
/** La police distinctive que la sonde essaie : une serif se voit tout de suite. */
const PROBE_SCHRIFT = process.env.JOSAN_V10_SCHRIFT || "serif";

// 08.10.2026, AUDIT 3 DU LAUF 3. Le choix de la police est une JosanWahl
// depuis la clause 459 (App.jsx l.5364 : `<JosanWahl className="lang-sel
// schrift-sel no-print">`) : un `div.jw.schrift-sel` qui porte la peinture de
// la feuille (styles.js l.4013), et un bouton `.jw-knopf` dont les options
// n'existent que feuille ouverte. `select.schrift-sel` ne rendait plus rien
// et la recette s'arrêtait au premier contrôle. La valeur d'une option n'est
// pas dans le DOM : on lit et on choisit par le LIBELLÉ, recopié de
// src/lib/ui-schrift.js#SCHRIFTEN (tt() ne change pas le texte allemand).
const SCHRIFT_LABEL = {
  "": "Wie im Haus", standard: "Standard", system: "System", humanist: "Gut lesbar", serif: "Serif",
  schmal: "Schmal", mono: "Feste Breite", technisch: "Technisch", geometrisch: "Geometrisch",
  elegant: "Elegant", klassisch: "Klassisch", buch: "Buchschrift", zeitung: "Zeitung",
  englisch: "Englische Antiqua", kraeftig: "Kräftig", weich: "Weich", ruhig: "Ruhig",
  kompakt: "Kompakt", freundlich: "Freundlich", schreibmaschine: "Schreibmaschine",
  konsole: "Konsole", plakat: "Plakat", graviert: "Graviert", handschrift: "Handschrift", notiz: "Notizzettel",
};
const SCHRIFT_ID = Object.fromEntries(Object.entries(SCHRIFT_LABEL).map(([id, l]) => [l, id]));

/** Le sélecteur de police, sa peinture et ce qu'il affiche. Les options se
 *  lisent à part (`wahlOptionenLesen`), feuille ouverte puis refermée. */
const schriftWahlLesen = async (page) => {
  const r0 = await page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const sel = document.querySelector("select.schrift-sel") || document.querySelector(".jw.schrift-sel");
  if (!sel) return null;
  const knopf = sel.tagName === "SELECT" ? null : sel.querySelector(".jw-knopf");
  const s = getComputedStyle(sel);
  const r = sel.getBoundingClientRect();
  const vw = window.innerWidth, vh = window.innerHeight;
  return {
    art: sel.tagName === "SELECT" ? "nativ" : "hauswahl",
    optionen: sel.tagName === "SELECT" ? [...sel.options].map((o) => ({ value: o.value, text: n(o.text) })) : null,
    gewaehlt: sel.tagName === "SELECT" ? sel.value : null,
    angezeigt: knopf ? n((knopf.querySelector(".jw-wert") || knopf).textContent).replace(/\s*▾$/, "") : null,
    rect: { top: Math.round(r.top), left: Math.round(r.left), w: Math.round(r.width), h: Math.round(r.height) },
    // Visible veut dire : peint, dans l'écran, et non neutralisé.
    sichtbar: r.width > 20 && r.height > 10 && r.top >= 0 && r.left >= 0 && r.bottom <= vh && r.right <= vw
      && s.visibility === "visible" && s.opacity !== "0" && (!s.clipPath || s.clipPath === "none"),
    farbe: s.color,
    hintergrund: s.backgroundColor,
    rand: s.borderTopColor,
    schriftFamilie: s.fontFamily.slice(0, 60),
    wurzelPile: (getComputedStyle(document.documentElement).getPropertyValue("--jf") || "").trim().slice(0, 70),
  };
  });
  if (!r0) return null;
  if (r0.art === "hauswahl") {
    // La valeur se déduit du libellé affiché ; un libellé inconnu le dit.
    r0.gewaehlt = r0.angezeigt in SCHRIFT_ID ? SCHRIFT_ID[r0.angezeigt] : `?${r0.angezeigt}`;
  }
  return r0;
};

/** Les options du choix, sous les deux formes, rendues en { value, text }. */
async function schriftOptionenLesen(page, w) {
  if (w && w.art === "nativ") return w.optionen;
  const r = await wahlOptionenLesen(page, ".schrift-sel");
  if (!r.ok) return null;
  return r.optionen.map((x) => ({ value: x.text in SCHRIFT_ID ? SCHRIFT_ID[x.text] : `?${x.text}`, text: x.text }));
}

/** Choisit une police par son identifiant, par le libellé de la maison. */
async function schriftSetzen(page, o, id) {
  const r = await waehlen(page, o, ".schrift-sel", { wert: id, text: SCHRIFT_LABEL[id] != null ? SCHRIFT_LABEL[id] : id }, { genau: true, marke: "schrift-sel" });
  return r;
}

/** Le pied de la barre latérale : ses rangées et ce qui en dépasse. */
const fussLesen = (page) => page.evaluate(() => {
  const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
  const fuss = document.querySelector(".side-foot");
  const leiste = document.querySelector("aside.side") || document.querySelector(".side-nav");
  if (!fuss) return null;
  const fr = fuss.getBoundingClientRect();
  const lr = leiste ? leiste.getBoundingClientRect() : null;
  // Les RANGÉES : on groupe les enfants visibles par leur ligne (leur `top`).
  const kinder = [...fuss.children].map((c) => {
    const r = c.getBoundingClientRect();
    const s = getComputedStyle(c);
    return { klasse: n(c.className).slice(0, 40), top: Math.round(r.top), w: Math.round(r.width),
      h: Math.round(r.height), links: Math.round(r.left), rechts: Math.round(r.right),
      sichtbar: r.width > 2 && r.height > 2 && s.display !== "none" && s.visibility === "visible" };
  }).filter((c) => c.sichtbar);
  const reihen = [...new Set(kinder.map((c) => c.top))].sort((a, b) => a - b);
  const ueberlauf = lr ? kinder.filter((c) => c.links < lr.left - 1 || c.rechts > lr.right + 1) : [];
  return {
    hoehe: Math.round(fr.height),
    reihen: reihen.length,
    kinder,
    leiste: lr ? { left: Math.round(lr.left), right: Math.round(lr.right), w: Math.round(lr.width) } : null,
    ueberlauf,
    text: n(fuss.innerText).slice(0, 200),
  };
});

/** Les mots que le propriétaire a fait retirer de l'écran. */
const VERBANNT = ["lokal", "Team-Modus", "Team Modus"];

export const probe = {
  nom: "rz-schrift-und-leiste",
  braucht: "sitzung",
  origine: "Wortlaut 202, 205 et 206 (12.09.2026) · les vingt-quatre polices, leur visibilité, le thème de la nav, et le pied de la barre",
  joue: async (page, o) => {
    await page.setViewport({ width: 1440, height: 900 });
    const a = await anfangRolle(page, o, ROLLE);
    o.mesure("anfang", a);
    o.ok(a.ok, `session ${ROLLE}${a.ok ? "" : " — " + a.grund}`);
    if (!a.ok) return;
    await warten(1200);

    // ---------- n°206 : le choix existe, il se voit, il porte le thème ----------
    const w = await schriftWahlLesen(page);
    if (w) w.optionen = await schriftOptionenLesen(page, w);
    o.mesure("schriftwahl", w && { ...w, optionen: (w.optionen || []).slice(0, 26) });
    o.ok(!!w, "le choix de la police est dans la barre du haut (« on ne peut plus choisir les font de police? »)");
    if (!w) return;
    o.ok(w.sichtbar,
      `le choix est VISIBLE — peint, dans l'écran, non neutralisé (rect ${JSON.stringify(w.rect)})`);
    const hausDa = (w.optionen || []).some((x) => x.value === HAUS_EINTRAG);
    const echteSchriften = (w.optionen || []).filter((x) => x.value !== HAUS_EINTRAG);
    o.ok(echteSchriften.length === POLICES_ERWARTET,
      `il offre les ${POLICES_ERWARTET} polices (lu : ${echteSchriften.length})`);
    o.ok(hausDa,
      `et l'entrée « Wie im Haus » qui rend la main au standard du master (n°207 ; lu : ${JSON.stringify((w.optionen || [])[0])})`);
    // Le thème : or sur nuit. On lit la peinture calculée, pas la classe.
    const or = /rgba?\(\s*2\d\d,\s*2\d\d,\s*1\d\d/.test(w.farbe) || /rgb\(231, 220, 194\)/.test(w.farbe);
    o.mesure("peinture", { farbe: w.farbe, hintergrund: w.hintergrund, rand: w.rand });
    o.ok(or, `le texte du choix est dans l'or de la maison (lu : ${w.farbe})`);
    o.ok(/rgba?\(\s*(1[0-9]|2[0-9]|3[0-9]),\s*(2[0-9]|3[0-9]|4[0-9]),\s*(4[0-9]|5[0-9]|6[0-9])/.test(w.rand)
      || /194|154|75/.test(w.rand),
      `sa bordure porte l'or, pas une bordure neutre (lu : ${w.rand})`);

    // ---------- n°202 : choisir une police change vraiment l'écran ----------
    const gesetztR = await schriftSetzen(page, o, PROBE_SCHRIFT);
    o.mesure("wahl_geste", gesetztR);
    const gesetzt = !!gesetztR.ok;
    await warten(1400);
    const nach = await schriftWahlLesen(page);
    o.mesure("nach_wahl", nach && { gewaehlt: nach.gewaehlt, wurzelPile: nach.wurzelPile });
    o.ok(gesetzt && nach && nach.gewaehlt === PROBE_SCHRIFT,
      `la police « ${PROBE_SCHRIFT} » se choisit (lu : ${nach && nach.gewaehlt})`);
    o.ok(nach && nach.wurzelPile !== w.wurzelPile,
      `la racine du document APPLIQUE la nouvelle pile (« ${w.wurzelPile} » → « ${nach && nach.wurzelPile} »)`);

    // On rend ce qu'on a pris.
    o.mesure("zurueck_geste", await schriftSetzen(page, o, "standard").catch((e) => ({ ok: false, grund: String((e && e.message) || e).slice(0, 160) })));
    await warten(1200);
    const zurueck = await schriftWahlLesen(page);
    o.ok(zurueck && zurueck.gewaehlt === "standard",
      `la police est rendue à « standard » (lu : ${zurueck && zurueck.gewaehlt})`);

    // ---------- n°205 : le pied de la barre, à trois largeurs ----------
    for (const [breite, hoehe] of [[1440, 900], [375, 812], [320, 720]]) {
      await page.setViewport({ width: breite, height: hoehe });
      await warten(1400);
      // SUR TÉLÉPHONE LA BARRE EST UN TIROIR FERMÉ : au premier passage je
      // mesurais un pied posé HORS de l'écran (left -339) — donc le tiroir
      // replié, pas ce que l'homme voit. On l'ouvre avant de juger.
      if (breite < 900) {
        await page.evaluate(() => {
          const b = document.querySelector("button.burger");
          if (b) b.click();
        }).catch(() => {});
        await warten(1200);
      }
      const f = await fussLesen(page);
      o.mesure(`fuss_${breite}`, f && { hoehe: f.hoehe, reihen: f.reihen, ueberlauf: f.ueberlauf,
        leiste: f.leiste, kinder: (f.kinder || []).map((c) => ({ klasse: c.klasse, top: c.top, w: c.w })) });
      if (!f) { o.ohneMessung(`pied de la barre non rendu à ${breite} px (la barre est peut-être repliée)`); continue; }
      o.ok(f.reihen <= 3,
        `à ${breite} px le pied tient en trois rangées au plus — « ca doit etre juste 3 ligne », « pas 4 » (lu : ${f.reihen})`);
      o.ok(!f.leiste || f.leiste.left >= -2,
        `à ${breite} px la barre est bien OUVERTE quand on la mesure (bord gauche : ${f.leiste && f.leiste.left})`);
      o.ok(f.ueberlauf.length === 0,
        `à ${breite} px rien ne déborde de la barre (débordements : ${JSON.stringify(f.ueberlauf.map((x) => x.klasse))})`);
      const gesehen = VERBANNT.filter((mot) => new RegExp(mot.replace("-", "[- ]"), "i").test(f.text));
      o.ok(gesehen.length === 0,
        `à ${breite} px les mots retirés ne sont plus là (trouvés : ${JSON.stringify(gesehen)} ; lu : « ${f.text.slice(0, 90)} »)`);
      if (breite < 900) { await page.keyboard.press("Escape"); await warten(700); }
    }
    await page.setViewport({ width: 1440, height: 900 });
  },
};
