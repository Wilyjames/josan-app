// ============================================================
//  VT2609 · RECETTE stat-umlage — coût propre réparti PAUSCHAL sur toutes
//  les Baustellen, sans cible unique (11.09.2026).
//
//  Le geste : le profil STATISTIKER saisit un coût (section « EIGENE KOSTEN
//  ERFASSEN », écran « Kostenmodell »,
//  src/modules/statistik/components/StatistikBereich.jsx#KostenTab, vue
//  `statkosten`) avec une Verteilung PAUSCHALE — une des quatre formes que
//  logic.js#KOSTEN_WIRKUNG nomme « pauschal_* » (nach Einsatztagen, nach
//  Umsatz, nach Schichten, gleichmäßig) — Baustelle laissée à « — Pauschal /
//  global — » : le coût ne vise AUCUNE Baustelle en particulier, il se
//  répartit sur toutes selon la règle choisie. C'est la lecture proposée de
//  « Umlage » parmi les formes nommées par le mandat (à distinguer de
//  « aufteilen », qui vise des Baustellen NOMMÉES à des % choisis).
//
//  Params proposés : { bezeichnung, betrag, modus, kategorie } où `modus`
//  est la valeur `regel` de logic.js#WIRKUNG_META (pro_kopf_tag,
//  umsatzanteil, schichtenanteil, gleichverteilung) — kategorie par défaut
//  "verwaltung" (un Gemeinkosten typique de cette forme).
//
//  AUDIT LOT 7 (08.10.2026). Kategorie et Verteilung sont des JosanWahl
//  depuis la clause 459 : `feld(page, "Kategorie", "verwaltung")` rendait
//  faux et le geste sortait FAIL « un champ n'a pas pu être posé ». Elles se
//  choisissent par `waehlen()` sur leur LIBELLÉ (la valeur brute n'existe
//  pas dans la feuille de la maison). La catégorie « verwaltung » s'écrit
//  « Verwaltung » à l'écran depuis le 11.09, la recette la cherchait en
//  minuscules. La relecture se fait dans la section « EIGENE KOSTEN » seule,
//  montant entier, date de la fenêtre du LAUF 3.
// ============================================================
import { gestenLesen, gesteErgebnis, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";
import { eigeneKostenErfassen, eigeneKostenLesen, STAT_KAT_LABEL, imLauf3 } from "./_rz-lot7-gemeinsam.mjs";

const MODUS_META = {
  pro_kopf_tag: { ic: "⚖", label: "Pauschal auf alle Baustellen (nach Einsatztagen)" },
  umsatzanteil: { ic: "📊", label: "Pauschal auf alle Baustellen (nach Umsatz)" },
  schichtenanteil: { ic: "🔢", label: "Pauschal auf alle Baustellen (nach Schichten)" },
  gleichverteilung: { ic: "🟰", label: "Pauschal auf alle Baustellen (gleichmäßig)" },
};
const eur = (b) => Number(b).toFixed(2).replace(".", ",");

export const probe = {
  nom: "rz-stat-umlage",
  braucht: "sitzung",
  origine: "VT2609 · forme « Umlage » (proposée, mandat) — écran Kostenmodell § EIGENE KOSTEN ERFASSEN, Verteilung pauschal_* (aucune Baustelle unique)",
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
    o.mesure("stat_umlage_depart", attendu);

    for (const g of gestenLesen()) {
      try {
        const p = g.params || {};
        const kategorie = p.kategorie || "verwaltung";
        const modus = MODUS_META[p.modus] ? p.modus : "pro_kopf_tag";
        const meta = MODUS_META[modus];
        const passt = (k) => k.titel === p.bezeichnung && new RegExp("^" + eur(p.betrag) + "\\s*€$").test(k.betrag)
          && k.kategorie === (STAT_KAT_LABEL[kategorie] || kategorie) && k.wirkung === `${meta.ic} ${meta.label}` && imLauf3(k.datum);
        const vorher = (await eigeneKostenLesen(page)).karten.filter(passt).length;

        const r = await eigeneKostenErfassen(page, o, { kategorie, bezeichnung: p.bezeichnung, betrag: p.betrag, regel: modus });
        o.mesure(`stat_umlage_remplir_${g.id}`, r);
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
          pass ? "" : `compteur EIGENE KOSTEN attendu ${attendu != null ? attendu + 1 : "?"}, lu ${lu.nb} ; cartes « ${p.bezeichnung} · ${eur(p.betrag)} € · ${meta.label} » de la fenêtre : ${treffer}, ${vorher + 1} attendue(s)`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
