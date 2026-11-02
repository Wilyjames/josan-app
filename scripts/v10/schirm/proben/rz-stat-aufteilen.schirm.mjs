// ============================================================
//  VT2609 · RECETTE stat-aufteilen — coût propre réparti sur PLUSIEURS
//  Baustellen, en pourcentages à quatre décimales (11.09.2026).
//
//  Le geste : le profil STATISTIKER saisit un coût (section « EIGENE KOSTEN
//  ERFASSEN », écran « Kostenmodell »,
//  src/modules/statistik/components/StatistikBereich.jsx#KostenTab, vue
//  `statkosten`) avec Verteilung « Auf mehrere Baustellen verteilen (%) »
//  (logic.js#KOSTEN_WIRKUNG, regel "aufteilen") — un tableau
//  { baustelle, prozent } dont la somme doit faire 100 (logic.js#aufteilungFehler,
//  tolérance 0,01). Origine du mandat : le seul geste narratif du 01.10
//  (« Umlage du Statistiker saisie en « aufteilen » à quatre décimales ; les
//  sept modes KOSTEN_WIRKUNG passés en revue ») — aucun chiffre concret dans
//  le Drehbuch, la forme est mise au point ici par un geste d'essai.
//
//  Params proposés : { bezeichnung, betrag, teile: [{ baustelle, prozent }],
//  kategorie } (kategorie par défaut "material" ; teile[].baustelle est une
//  clé courte du monde, teile[].prozent une CHAÎNE avec jusqu'à quatre
//  décimales, ex. "63.4127" — POINT décimal : le champ est un
//  <input type="number">, comme le Betrag).
//
//  Champ retrouvé par POSITION dans sa ligne : chaque ligne « Baustelle · % »
//  ajoutée par le bouton « + Baustelle » vit dans un <div class="st-aufteilung-z">
//  sans <label> — le <select> et l'<input> de la DERNIÈRE ligne ajoutée sont
//  donc ceux qu'on vient de poser.
//
//  AUDIT LOT 7 (08.10.2026). Toutes les listes de ce formulaire, y compris
//  la Baustelle de chaque ligne d'aufteilung, sont des JosanWahl depuis la
//  clause 459 : la ligne cherchait `zeile.querySelector("select")` et sortait
//  « select ou input manquant », Kategorie et Verteilung rendaient faux par
//  `feld`. Le bouton « + Baustelle » se cliquait par sous-chaîne dans toute
//  la page (`klick(page, "Baustelle")`) ; il se vise dans `.st-aufteilung`,
//  texte exact. Le formulaire se remplit par `eigeneKostenErfassen`
//  (_rz-lot7-gemeinsam.mjs), qui relit chaque valeur. La relecture se fait
//  dans la section « EIGENE KOSTEN » seule, montant entier, date de la
//  fenêtre du LAUF 3, et chaque part « <Baustelle> <n>% » de la ligne ✂.
// ============================================================
import { gestenLesen, gesteErgebnis, warten, baustelleName } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { eigeneKostenErfassen, eigeneKostenLesen, STAT_KAT_LABEL, imLauf3 } from "./_rz-lot7-gemeinsam.mjs";

const eur = (b) => Number(b).toFixed(2).replace(".", ",");

export const probe = {
  nom: "rz-stat-aufteilen",
  braucht: "sitzung",
  origine: "VT2609 · forme « Kostenposition répartie sur plusieurs Baustellen à quatre décimales » (proposée, mandat ; geste narratif du 01.10 sans chiffres) — écran Kostenmodell § EIGENE KOSTEN ERFASSEN, Verteilung aufteilen",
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
    const nav = await naviZu(page, o, "STATISTIK", "Kostenmodell");
    o.ok(nav.ok, `écran « Kostenmodell » atteint${nav.ok ? "" : " : " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, `écran Kostenmodell hors d'atteinte : ${nav.grund || nav.aktiv}`);
      return;
    }
    await warten(1800);

    let attendu = (await eigeneKostenLesen(page)).nb;
    o.mesure("stat_aufteilen_depart", attendu);

    for (const g of gestenLesen()) {
      try {
        const p = g.params || {};
        const kategorie = p.kategorie || "material";
        const teile = (p.teile || []).map((t) => ({ ...t, baustelleVoll: baustelleName(t.baustelle) }));
        // La part se relit sous sa forme écrite (« 63.4127% ») ou sous sa
        // forme nombre (« 50% » pour « 50.0000 ») : la porte peut ranger un
        // nombre, et l'écran l'écrit alors sans ses zéros.
        const teilDa = (w, t) => w.includes(`${t.baustelleVoll} ${t.prozent}%`) || w.includes(`${t.baustelleVoll} ${Number(t.prozent)}%`);
        const passt = (k) => k.titel === p.bezeichnung && new RegExp("^" + eur(p.betrag) + "\\s*€$").test(k.betrag)
          && k.kategorie === (STAT_KAT_LABEL[kategorie] || kategorie) && k.wirkung.startsWith("✂ ")
          && teile.every((t) => teilDa(k.wirkung, t)) && imLauf3(k.datum);
        const vorher = (await eigeneKostenLesen(page)).karten.filter(passt).length;

        const r = await eigeneKostenErfassen(page, o, { kategorie, bezeichnung: p.bezeichnung, betrag: p.betrag, regel: "aufteilen", teile });
        o.mesure(`stat_aufteilen_remplir_${g.id}`, r);
        if (!r.ok) { gesteErgebnis(o, g, "FAIL", r.detail, r.grund); continue; }

        let lu = null, treffer = 0;
        for (let essai = 0; essai < 10; essai++) {
          await warten(1000);
          lu = await eigeneKostenLesen(page);
          treffer = lu.karten.filter(passt).length;
          if (treffer === vorher + 1 && (attendu == null || lu.nb === attendu + 1)) break;
        }
        const pass = treffer === vorher + 1 && (attendu == null || lu.nb === attendu + 1);
        if (pass) attendu = lu.nb;
        gesteErgebnis(o, g, pass ? "PASS" : "FAIL", { nb: lu.nb, treffer, vorher },
          pass ? "" : `compteur EIGENE KOSTEN attendu ${attendu != null ? attendu + 1 : "?"}, lu ${lu.nb} ; cartes réparties ${teile.map((t) => t.baustelleVoll + " " + t.prozent + "%").join(" · ")} de la fenêtre : ${treffer}, ${vorher + 1} attendue(s) (somme des % refusée si différente de 100 à 0,01 près)`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
