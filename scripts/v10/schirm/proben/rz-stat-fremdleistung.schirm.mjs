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
//  PIÈGE ÉVITÉ ICI (contrairement à rz-fp-kfzkosten/ereignis) : ce
//  formulaire est TOUJOURS affiché (pas de bouton « ＋ » à chercher), et
//  chaque champ vit dans un <label> au texte unique sur cet écran
//  (aucun doublon comme le « Filter Fahrzeug » des Ereignisse) — les
//  auxiliaires génériques `feld`/`klick` suffisent, pas besoin d'un
//  `page.evaluate` sur mesure.
// ============================================================
import { gestenLesen, gesteErgebnis, klick, feld, warten, baustelleName } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

// 11.09.2026 — MESURÉ À L'ÉCRAN, PAS RECOPIÉ DE kostenKategorien.js#KAT_LABEL.
// StatistikBereich.jsx#KostenTab importe `kostenKategorieLabel` depuis
// src/modules/verwaltung/logic.js — une fonction JUMELLE de KAT_LABEL, mais
// à la liste plus courte : `fremdleistung` et `verwaltung` (EIGEN_KATEGORIEN)
// y retombent sur `default: return k` et s'affichent en CLÉ BRUTE minuscule
// (« fremdleistung », pas « Fremdleistung »). Un essai avec la bezeichnung
// « ESSAI Fremdleistung Testauftrag » a d'abord donné un FAUX PASS : le mot
// « Fremdleistung » attendu se lisait bien à l'écran, mais venu de la
// BEZEICHNUNG elle-même, pas de l'étiquette de catégorie — jamais mesurée
// avec une bezeichnung qui ne contient pas déjà le nom de la catégorie.
// Consigné dans BEFUNDE.jsonl : les deux fonctions divergent, la maison n'en
// a qu'une à jour (kostenKategorien.js), l'écran Kostenmodell lit l'autre.
const KAT_LABEL = {
  steuern: "Steuern & Versicherung (Kfz)", psa_kleidung: "PSA & Kleidung", verpflegung: "Verpflegung",
  ausbildung: "Ausbildung", leasing: "Leasing (Fahrzeuge)", unterkunft: "Unterkunft",
  material: "Material", fremdleistung: "fremdleistung", verwaltung: "verwaltung", frei: "Freie Kategorie",
};

async function relire(page, { katLabel, bezeichnung, betrag, baustelleVoll }) {
  return page.evaluate(({ katLabel, bezeichnung, betrag, baustelleVoll }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const betragTxt = Number(betrag).toFixed(2).replace(".", ",");
    const entete = document.body.innerText.match(/EIGENE KOSTEN\s*\((\d+)\)/);
    const nb = entete ? Number(entete[1]) : null;
    const cartes = [...document.querySelectorAll(".kf-item")].map((el) => n(el.innerText));
    const carte = cartes.find((t) => t.includes(bezeichnung) && t.includes(betragTxt) && t.includes(katLabel) && t.includes("🎯 " + baustelleVoll)) || null;
    return { nb, carte, cartes_nb: cartes.length };
  }, { katLabel, bezeichnung, betrag, baustelleVoll });
}

export const probe = {
  nom: "rz-stat-fremdleistung",
  braucht: "sitzung",
  origine: "VT2609 · forme « Fremdleistung directe » (proposée, mandat) — écran Kostenmodell § EIGENE KOSTEN ERFASSEN (StatistikBereich.jsx#KostenTab), Verteilung direkt",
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
    o.mesure("stat_fremdleistung_depart", attendu);

    for (const g of gestenLesen()) {
      try {
        const p = g.params || {};
        const kategorie = p.kategorie || "fremdleistung";
        const baustelleVoll = baustelleName(p.baustelle);

        // 11.09.2026 — mesuré à l'écran : un <label> qui enveloppe un
        // <select> porte dans son innerText le texte de TOUTES ses options,
        // pas seulement celle qui est choisie. Le <select> « Kostenart »
        // (Fester Betrag / Satz) porte donc le mot « Betrag » dans SON
        // label, et vient AVANT le vrai champ dans le DOM — `feld(page,
        // "Betrag", …)` retombait dessus (nth=0) et échouait à y poser un
        // montant. On vise donc le libellé complet « Betrag (€) », que le
        // select-là ne porte pas.
        const okKat = await feld(page, "Kategorie", kategorie); await warten(400);
        const okBez = await feld(page, "Bezeichnung", p.bezeichnung); await warten(400);
        const okBet = await feld(page, "Betrag (€)", String(p.betrag)); await warten(400);
        const okBau = await feld(page, "Baustelle", baustelleVoll); await warten(400);
        const okVer = await feld(page, "Verteilung", "direkt"); await warten(400);
        const detail = { okKat, okBez, okBet, okBau, okVer };
        o.mesure(`stat_fremdleistung_remplir_${g.id}`, detail);
        if (!(okKat && okBez && okBet && okBau && okVer)) {
          gesteErgebnis(o, g, okBau ? "FAIL" : "BLOCKED", detail,
            okBau ? "un champ du formulaire n'a pas pu être posé" : `Baustelle « ${baustelleVoll} » absente du choix (aucun Einsatz encore planifié pour elle sur staging)`);
          continue;
        }

        await klick(page, "Speichern", { tag: "button" });
        // 11.09.2026 — mesuré à l'écran : l'écriture n'est pas toujours
        // relue dans les 1,5 s (doctrine « écriture échouée » — la file
        // convergeait après ~6 s dans un cas mesuré). On relit donc PLUSIEURS
        // fois avant de conclure, comme le formulaire lui-même s'accorde
        // 6000 ms avant de dire « pas encore répondu » (FuhrparkBereich.jsx,
        // ANTWORT_FRIST_MS).
        let lu = null;
        for (let essai = 0; essai < 6; essai++) {
          await warten(1000);
          lu = await relire(page, { katLabel: KAT_LABEL[kategorie] || kategorie, bezeichnung: p.bezeichnung, betrag: p.betrag, baustelleVoll });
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
