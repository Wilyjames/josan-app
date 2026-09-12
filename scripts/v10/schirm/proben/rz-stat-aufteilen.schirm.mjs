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
// ============================================================
import { gestenLesen, gesteErgebnis, klick, feld, warten, baustelleName } from "./_vt2609-kampagne.mjs";
import { anfang } from "./_vt2609-gemeinsam.mjs";
import { naviZu } from "./_a9-navi.mjs";

async function ligneAjouterEtRemplir(page, { baustelleVoll, prozent }) {
  const ajoute = await klick(page, "Baustelle", { tag: "button" }); // « + Baustelle »
  if (!ajoute) return { ok: false, motif: "bouton « + Baustelle » introuvable" };
  await warten(400);
  return page.evaluate(({ baustelleVoll, prozent }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const zeilen = [...document.querySelectorAll(".st-aufteilung-z")];
    const zeile = zeilen[zeilen.length - 1];
    if (!zeile) return { ok: false, motif: "aucune ligne d'aufteilung dans le DOM après ajout" };
    const sel = zeile.querySelector("select");
    const inp = zeile.querySelector("input");
    if (!sel || !inp) return { ok: false, motif: "select ou input manquant dans la ligne ajoutée" };
    const opt = [...sel.options].find((o) => o.value === String(baustelleVoll) || n(o.textContent) === n(baustelleVoll));
    if (!opt) return { ok: false, motif: `Baustelle absente du choix — options : ${[...sel.options].map((o) => o.textContent).join(" | ")}` };
    const selSetter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, "value").set;
    selSetter.call(sel, opt.value);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
    const inpSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    inp.focus();
    inpSetter.call(inp, String(prozent));
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));
    return { ok: true };
  }, { baustelleVoll, prozent });
}

async function relire(page, { katLabel, bezeichnung, betrag, teilesAttendus }) {
  return page.evaluate(({ katLabel, bezeichnung, betrag, teilesAttendus }) => {
    const n = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const betragTxt = Number(betrag).toFixed(2).replace(".", ",");
    const entete = document.body.innerText.match(/EIGENE KOSTEN\s*\((\d+)\)/);
    const nb = entete ? Number(entete[1]) : null;
    const cartes = [...document.querySelectorAll(".kf-item")].map((el) => n(el.innerText));
    const carte = cartes.find((t) => t.includes(bezeichnung) && t.includes(betragTxt) && t.includes(katLabel)
      && teilesAttendus.every((tz) => t.includes(tz))) || null;
    return { nb, carte, cartes_nb: cartes.length };
  }, { katLabel, bezeichnung, betrag, teilesAttendus });
}

const KAT_LABEL = {
  steuern: "Steuern & Versicherung (Kfz)", psa_kleidung: "PSA & Kleidung", verpflegung: "Verpflegung",
  ausbildung: "Ausbildung", leasing: "Leasing (Fahrzeuge)", unterkunft: "Unterkunft",
  material: "Material", fremdleistung: "fremdleistung", verwaltung: "verwaltung", frei: "Freie Kategorie",
};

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
    o.mesure("stat_aufteilen_depart", attendu);

    for (const g of gestenLesen()) {
      try {
        const p = g.params || {};
        const kategorie = p.kategorie || "material";
        const teiles = (p.teile || []).map((t) => ({ ...t, baustelleVoll: baustelleName(t.baustelle) }));

        const okKat = await feld(page, "Kategorie", kategorie); await warten(400);
        const okBez = await feld(page, "Bezeichnung", p.bezeichnung); await warten(400);
        const okBet = await feld(page, "Betrag (€)", String(p.betrag)); await warten(400);
        const okVer = await feld(page, "Verteilung", "aufteilen"); await warten(600);

        const lignes = [];
        for (const t of teiles) {
          const r = await ligneAjouterEtRemplir(page, { baustelleVoll: t.baustelleVoll, prozent: t.prozent });
          lignes.push(r);
          await warten(400);
        }
        const okLignes = lignes.every((r) => r.ok);
        o.mesure(`stat_aufteilen_remplir_${g.id}`, { okKat, okBez, okBet, okVer, lignes });
        if (!(okKat && okBez && okBet && okVer && okLignes)) {
          gesteErgebnis(o, g, "FAIL", { okKat, okBez, okBet, okVer, lignes }, "un champ (ou une ligne d'aufteilung) n'a pas pu être posé");
          continue;
        }

        await klick(page, "Speichern", { tag: "button" });
        const teilesAttendus = teiles.map((t) => `${t.baustelleVoll} ${t.prozent}%`);
        let lu = null;
        for (let essai = 0; essai < 6; essai++) {
          await warten(1000);
          lu = await relire(page, { katLabel: KAT_LABEL[kategorie] || kategorie, bezeichnung: p.bezeichnung, betrag: p.betrag, teilesAttendus });
          if (lu.carte && (attendu == null || lu.nb === attendu + 1)) break;
        }
        const compteurOk = attendu == null || lu.nb === attendu + 1;
        const pass = compteurOk && !!lu.carte;
        if (pass) attendu = lu.nb;
        gesteErgebnis(o, g, pass ? "PASS" : "FAIL", lu,
          pass ? "" : `compteur EIGENE KOSTEN attendu ${attendu != null ? attendu + 1 : "?"}, lu ${lu.nb} ; carte ${lu.carte ? "trouvée" : "absente"} (somme des % refusée si ≠ 100 ± 0,01)`);
      } catch (e) {
        gesteErgebnis(o, g, "FAIL", null, String((e && e.message) || e).slice(0, 200));
      }
    }
  },
};
