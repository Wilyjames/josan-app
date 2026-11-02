// ============================================================
//  VT2609 · RECETTE stat-zuordnung — Kosten-Zuordnung du Statistiker (11.09.2026).
//
//  Le geste : le profil STATISTIKER affecte MANUELLEMENT une position de
//  coût remontée d'un autre module (ici toujours le Fuhrpark : Kfz-Kosten)
//  à UNE Baustelle (écran « Kosten-Zuordnung »,
//  src/modules/statistik/components/StatistikBereich.jsx#ZuordnungTab, vue
//  `statzuord`, groupe de menu STATISTIK). C'est la forme dominante des 26
//  gestes du profil statistiker sur les 14 jours : 23 occurrences du texte
//  « Affecte la position « <bezeichnung> » (<betrag> €) à <baustelle>,
//  manuell » — exactement les 23 Kfz-Kosten du sol
//  (src/__tests__/vt2609/welt/datensatz.json#kfzKosten).
//
//  Params proposés (aucune entrée FAMILIEN n'existe encore pour cette
//  famille — proposition dans le rapport) : { bezeichnung, betrag, baustelle }
//  où `baustelle` est la clé courte du monde (« B05 »), traduite en nom
//  complet par `baustelleName()` (« VT2609-B05 Darmstadt ») — le texte que
//  le <select> de cet écran affiche RÉELLEMENT (logic.js ne connaît QUE le
//  nom complet, jamais la clé courte, cf. StatistikBereich.jsx#baustellenNamen).
//
//  DOUBLONS : plusieurs positions du sol partagent EXACTEMENT le même
//  couple (bezeichnung, betrag) — par exemple trois « Kfz-Steuer » à 50 €
//  affectées chacune à une Baustelle différente le 30.09. L'écran ne montre
//  ni le véhicule ni le kennzeichen sur cette carte (logic.js#kostenPositionLabel
//  ne rend que la bezeichnung) : la recette prend donc, à chaque geste, la
//  PREMIÈRE carte ENCORE OUVERTE (« Vorschlag offen ») qui porte ce couple —
//  une fois affectée, elle quitte la liste « offen » et le geste suivant
//  attrape la suivante. Rejouer les gestes d'un jour DANS L'ORDRE DU
//  DREHBUCH est donc une condition de cette recette, pas un détail.
//
//  PIÈGE DE CHAMP : le <select> de la Baustelle manuelle et le bouton
//  « Zuordnen » ne sont PAS enveloppés dans un <label> (aucun texte à
//  chercher) — ils vivent nus dans `.st-actions`, à l'intérieur de la carte
//  `.kf-item` qui vient de basculer en mode manuel. On les retrouve donc
//  par LA CARTE (bezeichnung + betrag), jamais par un label.
//
//  AUDIT LOT 7 (08.10.2026) · CINQ FAUTES DE L'INSTRUMENT, AUCUNE DU GESTE.
//  (1) Le choix de la Baustelle cherchait `carte.querySelector("select")` :
//      c'est une JosanWahl depuis la clause 459. « aucune carte en mode
//      manuel (select nu) » sortait FAIL à chaque geste. Le choix passe par
//      `waehlen()` (_hauswahl.mjs), dans la carte marquée, et se relit.
//  (2) La carte se cherchait par `innerText.includes("50,00")` : une carte
//      à 150,00 € la contient. Le montant se compare ENTIER, dans sa case.
//  (3) La bezeichnung se cherchait par sous-chaîne dans toute la carte : le
//      titre (`.kf-item-t`, « 💶 Kfz-Steuer », suivi d'une source entre
//      crochets pour une position dérivée) se compare lui-même.
//  (4) Le staging garde les Kfz-Kosten du LAUF 2 (septembre, octobre) : une
//      carte encore ouverte de ce temps-là, au même libellé et au même
//      montant, pouvait recevoir l'affectation du LAUF 3, et une carte déjà
//      « manuell zugeordnet → B01 » du LAUF 2 suffisait au PASS. Seules les
//      positions DATÉES dans la fenêtre du LAUF 3 (📅 26.11 au 09.12, écrit
//      « 30.11.26 » par `dateLabel`) sont visées et relues.
//  (5) Le PASS se juge par un COMPTE : le nombre de cartes « manuell
//      zugeordnet → <Baustelle> » de ce libellé, de ce montant et de la
//      fenêtre doit monter d'une unité ; une carte qui existait avant ne
//      prouve plus le geste.
// ============================================================
import { gestenLesen, gesteErgebnis, warten, baustelleName } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { selWaehlen, knopfIn, LAUF3_VON, LAUF3_BIS } from "./_rz-lot7-gemeinsam.mjs";

/** Les cartes de la position (libellé, montant, date dans la fenêtre), avec
 *  leur statut lu dans la pastille et leur cible (« → … »). Rend aussi le
 *  sélecteur de la PREMIÈRE carte ouverte, marquée `data-sonde`. */
async function positionen(page, { bezeichnung, betrag, von, bis }) {
  return page.evaluate(({ bezeichnung, betrag, von, bis }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const betragTxt = Number(betrag).toFixed(2).replace(".", ",");
    for (const x of document.querySelectorAll('[data-sonde="lot7-zuord"]')) x.removeAttribute("data-sonde");
    const iso = (t) => { const m = /(\d{2})\.(\d{2})\.(\d{2,4})/.exec(t || ""); return m ? `${m[3].length === 2 ? "20" + m[3] : m[3]}-${m[2]}-${m[1]}` : null; };
    const karten = [...document.querySelectorAll(".kf-item")].map((el) => {
      const titel = n((el.querySelector(".kf-item-t") || {}).innerText).replace(/^💶\s*/, "");
      const spans = [...el.querySelectorAll(".kf-item-z > span")].map((s) => n(s.innerText));
      const datum = iso((spans.find((s) => s.startsWith("📅")) || ""));
      return {
        el, titel, betrag: spans[0] || "", datum,
        status: n((el.querySelector(".kf-chip") || {}).innerText).toLowerCase(),
        ziel: n((el.querySelector(".kf-item-g") || {}).innerText),
      };
    });
    const passt = (k) => (k.titel === bezeichnung || k.titel.startsWith(bezeichnung + " ["))
      && new RegExp("^" + betragTxt + "\\s*€$").test(k.betrag)
      && !!k.datum && k.datum >= von && k.datum <= bis;
    const meine = karten.filter(passt);
    const offen = meine.filter((k) => k.status === "vorschlag offen");
    if (offen[0]) offen[0].el.setAttribute("data-sonde", "lot7-zuord");
    return {
      offen: offen.length,
      manuell: meine.filter((k) => k.status === "manuell zugeordnet").map((k) => k.ziel),
      sel: offen[0] ? '[data-sonde="lot7-zuord"]' : null,
      ausserhalb: karten.filter((k) => (k.titel === bezeichnung || k.titel.startsWith(bezeichnung + " [")) && new RegExp("^" + betragTxt + "\\s*€$").test(k.betrag) && !passt(k)).length,
    };
  }, { bezeichnung, betrag, von, bis });
}

/** Combien de cartes de la position, dans la fenêtre, sont « manuell
 *  zugeordnet » vers `baustelleVoll` (le « → <nom> » de la ligne 🎯). */
const zaehleZiel = (lage, baustelleVoll) => lage.manuell.filter((z) => z.includes("→ " + baustelleVoll)).length;

export const probe = {
  nom: "rz-stat-zuordnung",
  braucht: "sitzung",
  origine: "VT2609 · forme « Zuordnung d'une Kfz-Kostenposition à une Baustelle » (26 gestes statistiker, 23 occurrences) — écran Kosten-Zuordnung (StatistikBereich.jsx#ZuordnungTab)",
  joue: async (page, o) => {
    // 12.09.2026 — SORTIR MUET LAISSAIT LE GESTE « SANS VERDICT ». Le joueur
    // de campagne l'inscrivait alors « OHNE, la recette n'a pas rendu de
    // verdict », ce qui est vrai mais ne dit pas POURQUOI. Le motif est
    // pourtant connu ici : la porte d'entree n'a pas rendu la main.
    if (!(await anfang(page, o))) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null,
        "session non atteinte : la porte d'entree n'a pas rendu la main");
      return;
    }
    const nav = await naviZu(page, o, "STATISTIK", "Kosten-Zuordnung");
    o.ok(nav.ok, `écran « Kosten-Zuordnung » atteint${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, `écran Kosten-Zuordnung hors d'atteinte : ${nav.grund || nav.aktiv}`);
      return;
    }
    await warten(1800);

    for (const g of gestenLesen()) {
      try {
        const p = g.params || {};
        const baustelleVoll = baustelleName(p.baustelle);
        const suche = { bezeichnung: p.bezeichnung, betrag: p.betrag, von: LAUF3_VON, bis: LAUF3_BIS };

        const avant = await positionen(page, suche);
        o.mesure(`stat_zuordnung_avant_${g.id}`, { ...avant, sel: undefined });
        if (!avant.sel) {
          gesteErgebnis(o, g, "BLOCKED", avant, `aucune carte « Vorschlag offen » « ${p.bezeichnung} » à ${Number(p.betrag).toFixed(2).replace(".", ",")} € datée dans la fenêtre du LAUF 3 (${avant.ausserhalb} carte(s) du même libellé et du même montant hors de la fenêtre, laissées intactes)`);
          continue;
        }
        const ziel0 = zaehleZiel(avant, baustelleVoll);

        const ouv = await knopfIn(page, avant.sel, "Manuell zuordnen", { genau: true });
        o.mesure(`stat_zuordnung_ouvrir_${g.id}`, ouv);
        if (!ouv.ok) { gesteErgebnis(o, g, "BLOCKED", ouv, `Manuell zuordnen : ${ouv.grund}`); continue; }
        await warten(600);

        const choix = await selWaehlen(page, o, `${avant.sel} .st-actions .jw-knopf`, baustelleVoll, { marke: "stat-zuord-baustelle" });
        o.mesure(`stat_zuordnung_choisir_${g.id}`, choix);
        if (!choix.ok) { await knopfIn(page, avant.sel, "Abbrechen", { genau: true }); gesteErgebnis(o, g, "FAIL", choix, `Baustelle « ${baustelleVoll} » : ${choix.grund}`); continue; }
        if (choix.relu !== baustelleVoll) { await knopfIn(page, avant.sel, "Abbrechen", { genau: true }); gesteErgebnis(o, g, "FAIL", choix, `la liste affiche « ${choix.relu} » et non « ${baustelleVoll} » : rien n'est affecté`); continue; }

        const zu = await knopfIn(page, avant.sel, "Zuordnen", { genau: true });
        if (!zu.ok) { gesteErgebnis(o, g, "FAIL", zu, `Zuordnen : ${zu.grund}`); continue; }

        // L'écriture n'est pas toujours relue tout de suite (doctrine
        // « écriture échouée ») : on relit plusieurs fois avant de conclure.
        let lu = null;
        for (let essai = 0; essai < 10; essai++) {
          await warten(1000);
          lu = await positionen(page, suche);
          if (zaehleZiel(lu, baustelleVoll) === ziel0 + 1) break;
        }
        const pass = zaehleZiel(lu, baustelleVoll) === ziel0 + 1;
        gesteErgebnis(o, g, pass ? "PASS" : "FAIL", { ...lu, sel: undefined, avant: ziel0 }, pass ? "" : `les cartes « manuell zugeordnet → ${baustelleVoll} » de ce libellé et de ce montant (fenêtre du LAUF 3) restent ${zaehleZiel(lu, baustelleVoll)}, ${ziel0 + 1} attendue(s)`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
