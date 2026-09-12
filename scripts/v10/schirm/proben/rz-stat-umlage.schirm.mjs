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
// ============================================================
import { gestenLesen, gesteErgebnis, klick, feld, warten } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

const KAT_LABEL = {
  steuern: "Steuern & Versicherung (Kfz)", psa_kleidung: "PSA & Kleidung", verpflegung: "Verpflegung",
  ausbildung: "Ausbildung", leasing: "Leasing (Fahrzeuge)", unterkunft: "Unterkunft",
  material: "Material", fremdleistung: "fremdleistung", verwaltung: "verwaltung", frei: "Freie Kategorie",
};
// logic.js#WIRKUNG_META — icône + libellé affichés pour chaque mode pauschal.
const MODUS_META = {
  pro_kopf_tag: { ic: "⚖", label: "Pauschal auf alle Baustellen (nach Einsatztagen)" },
  umsatzanteil: { ic: "📊", label: "Pauschal auf alle Baustellen (nach Umsatz)" },
  schichtenanteil: { ic: "🔢", label: "Pauschal auf alle Baustellen (nach Schichten)" },
  gleichverteilung: { ic: "🟰", label: "Pauschal auf alle Baustellen (gleichmäßig)" },
};

async function relire(page, { katLabel, bezeichnung, betrag, modusLabel }) {
  return page.evaluate(({ katLabel, bezeichnung, betrag, modusLabel }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const betragTxt = Number(betrag).toFixed(2).replace(".", ",");
    const entete = document.body.innerText.match(/EIGENE KOSTEN\s*\((\d+)\)/);
    const nb = entete ? Number(entete[1]) : null;
    const cartes = [...document.querySelectorAll(".kf-item")].map((el) => n(el.innerText));
    const carte = cartes.find((t) => t.includes(bezeichnung) && t.includes(betragTxt) && t.includes(katLabel) && t.includes(modusLabel)) || null;
    return { nb, carte, cartes_nb: cartes.length };
  }, { katLabel, bezeichnung, betrag, modusLabel });
}

export const probe = {
  nom: "rz-stat-umlage",
  braucht: "sitzung",
  origine: "VT2609 · forme « Umlage » (proposée, mandat) — écran Kostenmodell § EIGENE KOSTEN ERFASSEN, Verteilung pauschal_* (aucune Baustelle unique)",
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
    o.ok(nav.ok, `écran « Kostenmodell » atteint${nav.ok ? "" : " — " + (nav.grund || nav.aktiv)}`);
    if (!nav.ok) {
      for (const g of gestenLesen()) gesteErgebnis(o, g, "BLOCKED", null, `écran Kostenmodell hors d'atteinte : ${nav.grund || nav.aktiv}`);
      return;
    }
    await warten(1800);

    let attendu = await page.evaluate(() => {
      const m = document.body.innerText.match(/EIGENE KOSTEN\s*\((\d+)\)/);
      return m ? Number(m[1]) : null;
    });
    o.mesure("stat_umlage_depart", attendu);

    for (const g of gestenLesen()) {
      try {
        const p = g.params || {};
        const kategorie = p.kategorie || "verwaltung";
        const modus = p.modus || "pro_kopf_tag";
        const meta = MODUS_META[modus] || MODUS_META.pro_kopf_tag;

        const okKat = await feld(page, "Kategorie", kategorie); await warten(400);
        const okBez = await feld(page, "Bezeichnung", p.bezeichnung); await warten(400);
        const okBet = await feld(page, "Betrag (€)", String(p.betrag)); await warten(400);
        // La Baustelle reste « — Pauschal / global — » : on n'y touche pas.
        const okVer = await feld(page, "Verteilung", modus); await warten(400);
        const detail = { okKat, okBez, okBet, okVer };
        o.mesure(`stat_umlage_remplir_${g.id}`, detail);
        if (!(okKat && okBez && okBet && okVer)) {
          gesteErgebnis(o, g, "FAIL", detail, "un champ du formulaire n'a pas pu être posé");
          continue;
        }

        await klick(page, "Speichern", { tag: "button" });
        let lu = null;
        for (let essai = 0; essai < 6; essai++) {
          await warten(1000);
          lu = await relire(page, { katLabel: KAT_LABEL[kategorie] || kategorie, bezeichnung: p.bezeichnung, betrag: p.betrag, modusLabel: meta.label });
          if (lu.carte && (attendu == null || lu.nb === attendu + 1)) break;
        }
        const compteurOk = attendu == null || lu.nb === attendu + 1;
        const pass = compteurOk && !!lu.carte;
        if (pass) attendu = lu.nb;
        gesteErgebnis(o, g, pass ? "PASS" : "FAIL", lu,
          pass ? "" : `compteur EIGENE KOSTEN attendu ${attendu != null ? attendu + 1 : "?"}, lu ${lu.nb} ; carte ${lu.carte ? "trouvée" : "absente"}`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
