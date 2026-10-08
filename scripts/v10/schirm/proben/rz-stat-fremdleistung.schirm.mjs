// ============================================================
//  VT2609 · RECETTE stat-fremdleistung — coût propre « Fremdleistung »
//  affecté directement à UNE Baustelle (11.09.2026).
//
//  Le geste : le profil STATISTIKER saisit lui-même un coût (section « EIGENE
//  KOSTEN ERFASSEN », écran « Kostenmodell »,
//  src/modules/statistik/components/StatistikBereich.jsx#KostenTab, vue
//  `statkosten`, groupe de menu STATISTIK) — catégorie « Fremdleistung »
//  (logic.js#EIGEN_KATEGORIEN), Verteilung « Direkt auf EINE Baustelle »
//  (logic.js#KOSTEN_WIRKUNG, regel "direkt"). Cette forme n'a PAS de
//  correspondance littérale dans le texte du Drehbuch (les 26 gestes du
//  profil statistiker n'écrivent que des « Affecte … manuell » et trois
//  gestes narratifs) ; le mandat la nomme explicitement (« Fremdleistung
//  directe ») comme une des formes que l'écran du Statistiker doit couvrir
//  — mise au point ici par un geste d'essai, aucune entrée FAMILIEN réelle
//  ne l'a encore consommée.
//
//  Params proposés : { bezeichnung, betrag, baustelle, kategorie }
//  (kategorie par défaut "fremdleistung" ; toute clé d'EIGEN_KATEGORIEN
//  reste valide — la recette est réutilisable pour un coût propre « direkt »
//  de n'importe quelle catégorie).
//
//  AUDIT LOT 7 (08.10.2026). L'en-tête disait « les auxiliaires génériques
//  feld/klick suffisent » : plus depuis la clause 459. Kategorie, Baustelle
//  et Verteilung sont des JosanWahl ; `feld` ne voit que input, textarea et
//  select, rendait faux, et le geste sortait BLOCKED « Baustelle absente du
//  choix » quand c'était l'instrument qui ne savait pas choisir. Le
//  formulaire se remplit par `eigeneKostenErfassen` (_rz-lot7-gemeinsam.mjs),
//  étiquettes exactes et `waehlen()`. La catégorie se relisait en minuscules
//  (« fremdleistung ») alors que l'écran écrit « Fremdleistung » depuis le
//  11.09 : la carte n'était jamais retrouvée. La relecture compare le titre,
//  la pastille du montant (entière), la catégorie, la cible 🎯 et une date
//  de la fenêtre du LAUF 3, dans la section « EIGENE KOSTEN » seule.
// ============================================================
import { gestenLesen, gesteErgebnis, warten, baustelleName } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { eigeneKostenErfassen, eigeneKostenLesen, STAT_KAT_LABEL, imLauf3 } from "./_rz-lot7-gemeinsam.mjs";

const eur = (b) => Number(b).toFixed(2).replace(".", ",");

export const probe = {
  nom: "rz-stat-fremdleistung",
  braucht: "sitzung",
  origine: "VT2609 · forme « Fremdleistung directe » (proposée, mandat) — écran Kostenmodell § EIGENE KOSTEN ERFASSEN (StatistikBereich.jsx#KostenTab), Verteilung direkt",
  joue: async (page, o) => {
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
    o.mesure("stat_fremdleistung_depart", attendu);

    for (const g of gestenLesen()) {
      try {
        const p = g.params || {};
        const kategorie = p.kategorie || "fremdleistung";
        const baustelleVoll = baustelleName(p.baustelle);
        const passt = (k) => k.titel === p.bezeichnung && new RegExp("^" + eur(p.betrag) + "\\s*€$").test(k.betrag)
          && k.kategorie === (STAT_KAT_LABEL[kategorie] || kategorie) && k.wirkung === "🎯 " + baustelleVoll && imLauf3(k.datum);
        const vorher = (await eigeneKostenLesen(page)).karten.filter(passt).length;

        const r = await eigeneKostenErfassen(page, o, { kategorie, bezeichnung: p.bezeichnung, betrag: p.betrag, baustelleVoll, regel: "direkt" });
        o.mesure(`stat_fremdleistung_remplir_${g.id}`, r);
        if (!r.ok) {
          gesteErgebnis(o, g, r.baustelleFehlt ? "BLOCKED" : "FAIL", r.detail, r.grund);
          continue;
        }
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
          pass ? "" : `compteur EIGENE KOSTEN attendu ${attendu != null ? attendu + 1 : "?"}, lu ${lu.nb} ; cartes « ${p.bezeichnung} · ${eur(p.betrag)} € · 🎯 ${baustelleVoll} » de la fenêtre : ${treffer}, ${vorher + 1} attendue(s)`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
