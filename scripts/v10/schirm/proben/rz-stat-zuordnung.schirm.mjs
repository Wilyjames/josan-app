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
// ============================================================
import { gestenLesen, gesteErgebnis, warten, baustelleName } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

/** Clique « Manuell zuordnen » sur la PREMIÈRE carte encore ouverte
 *  (« Vorschlag offen ») qui porte bezeichnung + betrag. */
async function ouvrirManuel(page, { bezeichnung, betrag }) {
  return page.evaluate(({ bezeichnung, betrag }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const betragTxt = Number(betrag).toFixed(2).replace(".", ",");
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((el) => {
      const t = n(el.innerText);
      return t.includes(bezeichnung) && t.includes(betragTxt) && /Vorschlag offen/i.test(t);
    });
    if (!carte) {
      return { ok: false, motif: "aucune carte « Vorschlag offen » ne porte ce libellé et ce montant",
        candidates: cartes.filter((el) => n(el.innerText).includes(bezeichnung)).map((el) => n(el.innerText).slice(0, 120)) };
    }
    const bouton = [...carte.querySelectorAll("button")].find((b) => n(b.innerText) === "Manuell zuordnen");
    if (!bouton) return { ok: false, motif: "bouton « Manuell zuordnen » absent de la carte", carte: n(carte.innerText).slice(0, 200) };
    bouton.click();
    return { ok: true };
  }, { bezeichnung, betrag });
}

/** Dans la carte qui vient de basculer en mode manuel (bezeichnung + betrag
 *  + un <select> nu désormais présent), choisit la Baustelle et clique
 *  « Zuordnen ». */
async function choisirEtValider(page, { bezeichnung, betrag, baustelleVoll }) {
  return page.evaluate(({ bezeichnung, betrag, baustelleVoll }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const betragTxt = Number(betrag).toFixed(2).replace(".", ",");
    const cartes = [...document.querySelectorAll(".kf-item")];
    const carte = cartes.find((el) => n(el.innerText).includes(bezeichnung) && n(el.innerText).includes(betragTxt) && el.querySelector("select"));
    if (!carte) return { ok: false, motif: "aucune carte en mode manuel (select nu) ne porte ce libellé et ce montant" };
    const sel = carte.querySelector("select");
    const opt = [...sel.options].find((o) => n(o.value) === n(baustelleVoll) || n(o.textContent) === n(baustelleVoll));
    if (!opt) return { ok: false, motif: `Baustelle absente du choix — options : ${[...sel.options].map((o) => o.textContent).join(" | ")}` };
    const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    setter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    const bouton = [...carte.querySelectorAll("button")].find((b) => n(b.innerText) === "Zuordnen" && !b.disabled);
    if (!bouton) return { ok: false, motif: "bouton « Zuordnen » absent ou désactivé" };
    bouton.click();
    return { ok: true };
  }, { bezeichnung, betrag, baustelleVoll });
}

/** Relit « BEREITS ZUGEORDNET » : une carte doit porter bezeichnung, betrag,
 *  « manuell zugeordnet » et « → <baustelleVoll> » ENSEMBLE. */
async function relire(page, { bezeichnung, betrag, baustelleVoll }) {
  return page.evaluate(({ bezeichnung, betrag, baustelleVoll }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const betragTxt = Number(betrag).toFixed(2).replace(".", ",");
    const cartes = [...document.querySelectorAll(".kf-item")].map((el) => n(el.innerText));
    const carte = cartes.find((t) => t.includes(bezeichnung) && t.includes(betragTxt)
      && t.includes("manuell zugeordnet") && t.includes("→ " + baustelleVoll)) || null;
    return { carte, cartes_nb: cartes.length };
  }, { bezeichnung, betrag, baustelleVoll });
}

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

        const ouv = await ouvrirManuel(page, { bezeichnung: p.bezeichnung, betrag: p.betrag });
        o.mesure(`stat_zuordnung_ouvrir_${g.id}`, ouv);
        if (!ouv.ok) { gesteErgebnis(o, g, "BLOCKED", ouv, `Manuell zuordnen : ${ouv.motif}`); continue; }
        await warten(600);

        const choix = await choisirEtValider(page, { bezeichnung: p.bezeichnung, betrag: p.betrag, baustelleVoll });
        o.mesure(`stat_zuordnung_choisir_${g.id}`, choix);
        if (!choix.ok) { gesteErgebnis(o, g, "FAIL", choix, `Zuordnen : ${choix.motif}`); continue; }

        // L'écriture n'est pas toujours relue tout de suite (doctrine
        // « écriture échouée ») : on relit plusieurs fois avant de conclure.
        let lu = null;
        for (let essai = 0; essai < 6; essai++) {
          await warten(1000);
          lu = await relire(page, { bezeichnung: p.bezeichnung, betrag: p.betrag, baustelleVoll });
          if (lu.carte) break;
        }
        const pass = !!lu.carte;
        gesteErgebnis(o, g, pass ? "PASS" : "FAIL", lu, pass ? "" : `aucune carte « manuell zugeordnet » → ${baustelleVoll} avec ce libellé/montant`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
